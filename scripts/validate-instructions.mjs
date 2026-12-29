/**
 * Checks that the Claude Code configuration is well formed and that instructions
 * and documentation refer to things that exist.
 *
 * Claude Code ignores most of these mistakes silently: a misspelled frontmatter
 * field or a glob that matches nothing never produces an error.
 */
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { basename, dirname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import picomatch from 'picomatch';
import { parse } from 'yaml';

process.chdir(join(dirname(fileURLToPath(import.meta.url)), '..'));

const MAX_CLAUDE_MD_LINES = 200;
const MAX_SKILL_LINES = 500;
const MAX_SKILL_DESCRIPTION = 1536;

// Fields from https://code.claude.com/docs/en/skills and /sub-agents.
const SKILL_FIELDS = new Set(
  `name description when_to_use argument-hint arguments disable-model-invocation user-invocable
   allowed-tools disallowed-tools model effort context agent background hooks paths shell metadata
   license compatibility`.split(/\s+/),
);
const AGENT_FIELDS = new Set(
  `name description tools disallowedTools model permissionMode maxTurns autoCompactWindow skills
   mcpServers hooks memory background omitClaudeMd effort isolation color initialPrompt
   experimental`.split(/\s+/),
);
// Claude Code reads only `paths`. This repository also allows `description`, for human readers.
const RULE_FIELDS = new Set(['paths', 'description']);

const SKILL_SECTIONS = [
  'Purpose',
  'When to use',
  'Prerequisites',
  'Steps',
  'Repository conventions',
  'Validation',
  'Expected output',
  'Example',
];
const AGENT_SECTIONS = [
  'Role',
  'Responsibilities',
  'Project context',
  'Tools',
  'Boundaries',
  'Deliverables',
];

const errors = [];
const fail = (file, message) => errors.push(`${file}: ${message}`);

const files = execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard'], {
  encoding: 'utf8',
})
  .split('\n')
  .filter((file) => file && existsSync(file))
  // Generated skills, and archived changes: history may mention files that no longer exist.
  .filter((file) => !/^(\.agents|openspec\/changes\/archive)\//.test(file));
const matching = (pattern) => files.filter((file) => pattern.test(file));
const read = (file) => readFileSync(file, 'utf8');

function readFrontmatter(file) {
  const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n/.exec(read(file));
  if (!match) return undefined;
  try {
    return parse(match[1]) ?? {};
  } catch (error) {
    fail(file, `frontmatter is not valid YAML: ${error.message}`);
    return undefined;
  }
}

function checkFields(file, frontmatter, allowed) {
  for (const field of Object.keys(frontmatter)) {
    if (!allowed.has(field)) fail(file, `unknown frontmatter field "${field}"`);
  }
}

function checkSections(file, sections) {
  const headings = new Set([...read(file).matchAll(/^## (.+)$/gm)].map((match) => match[1]));
  for (const section of sections) {
    if (!headings.has(section)) fail(file, `missing section "## ${section}"`);
  }
}

function checkRules() {
  for (const file of matching(/^\.claude\/rules\/.+\.md$/)) {
    const frontmatter = readFrontmatter(file);
    if (!frontmatter) continue; // Without frontmatter, a rule loads in every session.
    checkFields(file, frontmatter, RULE_FIELDS);
    if (!Array.isArray(frontmatter.paths) || frontmatter.paths.length === 0) {
      fail(file, '"paths" must be a list of globs. Remove the frontmatter to load it always');
      continue;
    }
    for (const pattern of frontmatter.paths) {
      const matches = picomatch(pattern, { dot: true });
      if (!files.some((path) => matches(path))) fail(file, `"${pattern}" matches no file`);
    }
  }
}

function checkSkills() {
  const names = new Set();
  for (const file of matching(/^\.claude\/skills\/[^/]+\/SKILL\.md$/)) {
    const directory = basename(dirname(file));
    names.add(directory);
    const frontmatter = readFrontmatter(file);
    if (!frontmatter) {
      fail(file, 'missing frontmatter');
      continue;
    }
    checkFields(file, frontmatter, SKILL_FIELDS);
    if (frontmatter.name !== directory) fail(file, `name must be "${directory}"`);
    const { description = '' } = frontmatter;
    if (!description) fail(file, 'missing description');
    if (description.length > MAX_SKILL_DESCRIPTION) fail(file, 'description would be truncated');
    if (read(file).split('\n').length > MAX_SKILL_LINES) fail(file, 'move detail to references/');
    checkSections(file, SKILL_SECTIONS);
  }
  return names;
}

function checkAgents(skillNames) {
  for (const file of matching(/^\.claude\/agents\/.+\.md$/)) {
    const frontmatter = readFrontmatter(file);
    if (!frontmatter) {
      fail(file, 'missing frontmatter');
      continue;
    }
    checkFields(file, frontmatter, AGENT_FIELDS);
    if (frontmatter.name !== basename(file, '.md')) fail(file, 'name must match the file name');
    if (!frontmatter.description) fail(file, 'missing description');
    for (const skill of frontmatter.skills ?? []) {
      if (!skillNames.has(skill)) fail(file, `unknown skill "${skill}"`);
    }
    checkSections(file, AGENT_SECTIONS);
  }
}

function checkCommands(skillNames) {
  const allowed = new Set([...SKILL_FIELDS].filter((field) => !['name', 'paths'].includes(field)));
  for (const file of matching(/^\.claude\/commands\/.+\.md$/)) {
    const frontmatter = readFrontmatter(file);
    if (!frontmatter?.description) fail(file, 'missing description');
    checkFields(file, frontmatter ?? {}, allowed);
    if (skillNames.has(basename(file, '.md'))) fail(file, 'a skill with this name hides it');
  }
}

/** Remove fenced code, where links and headings are only examples. */
const withoutFences = (text) => text.replace(/^( *)(`{3,})[^\n]*\n[\s\S]*?^\1\2 *$/gm, '');

const slugs = (file) =>
  new Set(
    [...withoutFences(read(file)).matchAll(/^#+ (.+)$/gm)].map((match) =>
      match[1]
        .toLowerCase()
        .replace(/[^\p{L}\p{N}\s_-]/gu, '')
        .replace(/\s/g, '-'),
    ),
  );

function checkLinks() {
  for (const file of matching(/\.md$/)) {
    const text = withoutFences(read(file)).replace(/`[^`\n]*`/g, '');
    for (const [, target] of text.matchAll(/\]\(([^)\s]+)\)/g)) {
      if (/^[a-z]+:/i.test(target)) continue;
      const [path, anchor] = target.split('#');
      const resolved = path ? normalize(join(dirname(file), path)) : file;
      if (!existsSync(resolved)) fail(file, `broken link: ${target}`);
      else if (anchor && resolved.endsWith('.md') && !slugs(resolved).has(anchor)) {
        fail(file, `broken anchor: ${target}`);
      }
    }
  }
}

function checkCommandsExist() {
  const targets = new Set([...read('Makefile').matchAll(/^([a-z-]+):/gm)].map((m) => m[1]));
  const scripts = new Set(
    matching(/(^|\/)package\.json$/).flatMap((file) =>
      Object.keys(JSON.parse(read(file)).scripts ?? {}),
    ),
  );
  for (const file of matching(/\.md$/)) {
    // A `markdown` fence shows a sample file, which may describe a hypothetical project.
    const text = read(file).replace(/^```markdown\n[\s\S]*?^```$/gm, '');
    // Only code: a line in a fence, or an inline span. Prose may say "make changes".
    for (const [, target] of text.matchAll(/(?:^ *|`)make ([a-z][a-z-]*)(?=`|\s*$|\s+#)/gm)) {
      if (!targets.has(target)) fail(file, `unknown command: make ${target}`);
    }
    for (const [, script] of text.matchAll(/npm run (?:--silent )?([a-z][a-z:-]*)/g)) {
      if (!scripts.has(script)) fail(file, `unknown command: npm run ${script}`);
    }
  }
}

function checkInstructionPaths() {
  for (const file of matching(/(^|\/)CLAUDE\.md$|^\.claude\/.+\.md$|^README\.md$/)) {
    for (const [, path] of read(file).matchAll(
      /`((?:apps|packages|docs|scripts|\.claude)\/[^`\s]*)`/g,
    )) {
      if (!/[<>*{}…]/.test(path) && !existsSync(path)) fail(file, `path does not exist: ${path}`);
    }
  }
  for (const file of matching(/(^|\/)CLAUDE\.md$/)) {
    const lines = read(file).split('\n').length;
    if (lines > MAX_CLAUDE_MD_LINES) fail(file, `${lines} lines. Keep it under 200`);
  }
}

function checkSettings() {
  const file = '.claude/settings.json';
  try {
    JSON.parse(read(file));
  } catch (error) {
    fail(file, `not valid JSON: ${error.message}`);
  }
}

checkSettings();
checkRules();
const skillNames = checkSkills();
checkAgents(skillNames);
checkCommands(skillNames);
checkLinks();
checkCommandsExist();
checkInstructionPaths();

if (errors.length > 0) {
  console.error(errors.map((error) => `  ✗ ${error}`).join('\n'));
  process.exit(1);
}
