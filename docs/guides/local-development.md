# Local development

How to install, run, and troubleshoot the applications on macOS, Linux, and Windows.

## Prerequisites

| Tool    | Version                | Check                    |
| ------- | ---------------------- | ------------------------ |
| Node.js | 22.22.2+ or 24.15+     | `node --version`         |
| Python  | 3.12+                  | `python3 --version`      |
| Git     | Any recent version     | `git --version`          |
| Make    | Any; optional          | `make --version`         |
| Docker  | With Compose; optional | `docker compose version` |

- **macOS**: `brew install node@22 python@3.13`. Make comes with the Xcode command-line tools.
- **Linux**: install Python and its `venv` module, for example `sudo apt install python3 python3-venv make`,
  and Node.js from [nodejs.org](https://nodejs.org/en/download) or a version manager.
- **Windows**: `winget install OpenJS.NodeJS.LTS Python.Python.3.13 Git.Git`. WSL also works; there, follow the
  Linux steps.

## Install

macOS and Linux:

```bash
make install
```

Windows PowerShell:

```powershell
powershell -ExecutionPolicy Bypass -File scripts/setup.ps1
```

Both create `apps/backend/.venv`, install all dependencies, and copy `.env.example` to `.env` if it does not
exist. You can run them again safely. To choose an interpreter, use `PYTHON=/path/to/python3.13 make install`.

## Run

| Goal          | With Make       | With npm               | Address                      |
| ------------- | --------------- | ---------------------- | ---------------------------- |
| Both          | `make dev`      | `npm run dev`          |                              |
| Frontend only | `make frontend` | `npm run dev:frontend` | <http://localhost:5173>      |
| Backend only  | `make backend`  | `npm run dev:backend`  | <http://localhost:8000/docs> |

Both reload when you save a file. Stop them with Ctrl+C.

Check the backend from another terminal:

```bash
curl http://localhost:8000/api/v1/health
```

```json
{ "status": "healthy", "service": "backend", "version": "1.0.0" }
```

If only the frontend runs, each panel shows an error with a "Try again" button. That is a convenient way to
see the error state.

## Environment variables

Edit `.env` in the repository root and restart the applications.

```bash
BACKEND_CORS_ORIGINS=["http://localhost:5173"]
BACKEND_LOG_LEVEL=INFO
VITE_API_BASE_URL=http://localhost:8000
```

Variables that start with `VITE_` become part of the browser bundle, so never put a secret in one.

The ports are fixed on purpose. To change the backend's port, edit `dev:backend` in `package.json` and
`VITE_API_BASE_URL`. To change the frontend's, edit `apps/frontend/vite.config.ts` and
`BACKEND_CORS_ORIGINS`.

## Docker

Stop `make dev` first, because the containers use the same ports.

```bash
make docker-up
```

```bash
make docker-down
```

This runs production builds without reloading. Use it to check the images, not for daily work.

## Before you push

```bash
make format
```

```bash
make check
```

## Problems

| Symptom                                      | Cause and solution                                                                           |
| -------------------------------------------- | -------------------------------------------------------------------------------------------- |
| "Could not reach the API", but `/docs` works | CORS. `BACKEND_CORS_ORIGINS` must contain the exact origin. Use `localhost`, not `127.0.0.1` |
| "VITE_API_BASE_URL is not set"               | `.env` is missing. Run `make install`, then restart the frontend                             |
| "Port 5173 is already in use"                | Another Vite server is running. Stop it                                                      |
| "address already in use" for port 8000       | Another process uses the port. On macOS or Linux, find it with `lsof -i :8000`               |
| "No virtual environment at …"                | Run the install step                                                                         |
| `ensurepip is not available`                 | On Debian or Ubuntu, install `python3-venv`                                                  |
| The contract test fails                      | The API changed. Run `make contracts` and commit the result                                  |
