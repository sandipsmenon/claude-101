/**
 * Runs the backend's virtual-environment Python from apps/backend, on any OS.
 *
 *   node scripts/backend-python.mjs -m pytest
 */
import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const backendDir = join(dirname(fileURLToPath(import.meta.url)), '..', 'apps', 'backend');
const python =
  process.platform === 'win32'
    ? join(backendDir, '.venv', 'Scripts', 'python.exe')
    : join(backendDir, '.venv', 'bin', 'python');

if (!existsSync(python)) {
  console.error(
    `No virtual environment at ${python}.\nRun "make install" (macOS, Linux) or "scripts/setup.ps1" (Windows) first.`,
  );
  process.exit(1);
}

const child = spawn(python, process.argv.slice(2), { cwd: backendDir, stdio: 'inherit' });

child.on('error', (error) => {
  console.error(`Could not start ${python}: ${error.message}`);
  process.exit(1);
});
child.on('exit', (code) => process.exit(code ?? 1));

// The terminal sends Ctrl+C to the child as well. Forwarding it would deliver it twice, which makes
// Uvicorn skip its graceful shutdown. So only wait for the child to finish.
process.on('SIGINT', () => {});
process.on('SIGTERM', () => child.kill('SIGTERM'));
