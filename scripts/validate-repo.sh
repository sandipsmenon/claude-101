#!/usr/bin/env bash
# Checks that the repository is complete, holds no obvious secrets, and that its
# instructions and documentation match the files that exist.
set -euo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")/.."

failures=0
report() {
  echo "  ✗ $1" >&2
  failures=$((failures + 1))
}

echo "==> Required files"
required=(
  CLAUDE.md README.md CONTRIBUTING.md Makefile package.json .gitignore .env.example
  .claude/settings.json
  .claude/{rules,skills,agents,commands}
  apps/frontend/{CLAUDE.md,package.json,vite.config.ts,tsconfig.json,index.html}
  apps/backend/{CLAUDE.md,pyproject.toml,requirements.txt,app/main.py}
  packages/{shared-config,api-contracts}
  docs/{architecture,guides,examples,claude-code,adr}
  scripts/{setup.sh,setup.ps1}
  .github/workflows/{frontend-ci.yml,backend-ci.yml}
)
for path in "${required[@]}"; do
  [ -e "$path" ] || report "Missing: $path"
done

echo "==> Secrets"
# Tracked files plus new files that Git would add.
files() { git ls-files -z --cached --others --exclude-standard; }

while IFS= read -r -d '' file; do
  case "$file" in
    .env | */.env | *.env.local | *.pem | *.key) report "Must not be committed: $file" ;;
  esac
done < <(files)

secret_pattern='AKIA[0-9A-Z]{16}|gh[pousr]_[A-Za-z0-9]{36}|sk-ant-[A-Za-z0-9_-]{20}|xox[baprs]-[A-Za-z0-9-]{10}|-----BEGIN [A-Z ]*PRIVATE KEY-----'
while IFS= read -r file; do
  report "Looks like a secret: $file"
done < <(files | xargs -0 grep -lIE -e "$secret_pattern" -- 2>/dev/null | grep -v '^scripts/validate-repo.sh$' || true)

echo "==> Instructions and documentation"
node scripts/validate-instructions.mjs || failures=$((failures + 1))

echo "==> OpenSpec changes and specs"
OPENSPEC_TELEMETRY=0 npx --no-install openspec validate --all --strict --no-interactive ||
  failures=$((failures + 1))

if [ "$failures" -gt 0 ]; then
  echo "Validation failed." >&2
  exit 1
fi
echo "Validation passed."
