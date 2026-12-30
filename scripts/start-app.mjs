// Starts the app under test. It listens on every interface, so the emulator reaches it.
import { spawn } from 'node:child_process';
import { appDir, appEnv } from './app-dir.mjs';

const app = spawn('npm start', {
  cwd: appDir,
  env: { ...process.env, ...appEnv },
  stdio: 'inherit',
  shell: true,
});
app.on('exit', (code) => process.exit(code ?? 1));
