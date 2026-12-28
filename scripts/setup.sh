#!/usr/bin/env bash
# Prepares the repository on macOS and Linux. Safe to run again at any time.
set -euo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")/.."

fail() {
  echo "Error: $1" >&2
  exit 1
}

command -v node >/dev/null || fail "Node.js is not installed. See .nvmrc for the version."
command -v npm >/dev/null || fail "npm is not installed."
node -e '
  const [major, minor, patch] = process.versions.node.split(".").map(Number);
  const ok = (major === 22 && (minor > 22 || (minor === 22 && patch >= 2))) ||
    (major === 24 && minor >= 15) || major > 24;
  process.exit(ok ? 0 : 1);
' || fail "Node.js 22.22.2+ or 24.15+ is required. Found $(node --version)."

# PYTHON=/path/to/python make install overrides the search.
python=""
for candidate in ${PYTHON:+"$PYTHON"} python3 python3.14 python3.13 python3.12; do
  if "$candidate" -c 'import sys; sys.exit(sys.version_info < (3, 12))' 2>/dev/null; then
    python="$candidate"
    break
  fi
done
[ -n "$python" ] || fail "Python 3.12 or later is required."

echo "==> Installing the backend with $("$python" --version)"
venv=apps/backend/.venv
[ -x "$venv/bin/python" ] || "$python" -m venv "$venv"
"$venv/bin/python" -m pip install --quiet --disable-pip-version-check -r apps/backend/requirements-dev.txt

echo "==> Installing the frontend with Node.js $(node --version)"
npm ci --no-audit --no-fund

if [ ! -f .env ]; then
  cp .env.example .env
  echo "==> Created .env from .env.example"
fi

echo "==> Ready. Start both applications with: make dev"
