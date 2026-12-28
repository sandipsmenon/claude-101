# Prepares the repository on Windows. Safe to run again at any time.
#
#   powershell -ExecutionPolicy Bypass -File scripts/setup.ps1
$ErrorActionPreference = 'Stop'
Set-Location (Join-Path $PSScriptRoot '..')

# Native commands do not throw on failure, so check each exit code.
function Invoke-Checked {
    param([string]$Command, [string[]]$Arguments)
    & $Command @Arguments
    if ($LASTEXITCODE -ne 0) { throw "'$Command $Arguments' failed with exit code $LASTEXITCODE." }
}

if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
    throw 'Node.js is not installed. See .nvmrc for the version.'
}
$node = [version](node --version).TrimStart('v')
$nodeOk = ($node.Major -eq 22 -and $node -ge [version]'22.22.2') -or ($node -ge [version]'24.15.0')
if (-not $nodeOk) { throw "Node.js 22.22.2+ or 24.15+ is required. Found $node." }

if (-not (Get-Command python -ErrorAction SilentlyContinue)) {
    throw 'Python is not installed. Version 3.12 or later is required.'
}
$python = [version](python -c 'import platform; print(platform.python_version())')
if ($python -lt [version]'3.12') { throw "Python 3.12 or later is required. Found $python." }

Write-Host "==> Installing the backend with Python $python"
$venvPython = 'apps/backend/.venv/Scripts/python.exe'
if (-not (Test-Path $venvPython)) { Invoke-Checked python @('-m', 'venv', 'apps/backend/.venv') }
Invoke-Checked $venvPython @('-m', 'pip', 'install', '--quiet', '--disable-pip-version-check',
    '-r', 'apps/backend/requirements-dev.txt')

Write-Host "==> Installing the frontend with Node.js $node"
Invoke-Checked npm @('ci', '--no-audit', '--no-fund')

if (-not (Test-Path '.env')) {
    Copy-Item '.env.example' '.env'
    Write-Host '==> Created .env from .env.example'
}

Write-Host '==> Ready. Start both applications with: npm run dev'
