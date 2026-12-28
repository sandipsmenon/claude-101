---
description: Security requirements for code, configuration, and automation
paths:
  - 'apps/**/*.{py,ts,tsx}'
  - '**/Dockerfile'
  - 'docker-compose.yml'
  - '.github/workflows/**'
  - '.claude/settings.json'
  - '.env.example'
---

# Security requirements

- `.env.example` holds names and harmless local values only. Real secrets come from the deployment
  environment.
- Never read, print, or copy a `.env` file. Ask the user for the setting you need to know about.
- Validate input at the boundary with a Pydantic schema or a typed parser. Do not trust a cast.
- Error messages and logs never include credentials, tokens, stack traces, or file system paths.
- List exact CORS origins, methods, and headers. Never use `*`.
- Do not use `dangerouslySetInnerHTML`, `eval`, or a shell command built from input.
- Containers run as a non-root user.
- Workflows declare least-privilege `permissions`. Do not place untrusted event values, such as a pull
  request title, inside a `run` script.
- Do not widen `permissions.allow` or remove a `deny` entry in `.claude/settings.json` unless the user
  asks for exactly that.
