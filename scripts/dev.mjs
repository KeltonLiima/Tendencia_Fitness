import { spawn } from 'node:child_process';

const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm';
const services = [
  { name: 'API', cwd: 'backend', args: ['run', 'start:dev'] },
  { name: 'Frontend', cwd: 'frontend', args: ['run', 'dev'] },
];

let stopping = false;
const children = services.map(({ name, cwd, args }) => {
  const child = spawn(npm, args, { cwd, stdio: 'inherit', shell: process.platform === 'win32' });
  child.on('exit', (code) => {
    if (!stopping && code && code !== 0) {
      console.error(`${name} encerrou com código ${code}.`);
      stopAll(code);
    }
  });
  return child;
});

function stopAll(code = 0) {
  if (stopping) return;
  stopping = true;
  for (const child of children) if (!child.killed) child.kill();
  process.exitCode = code;
}

process.on('SIGINT', () => stopAll());
process.on('SIGTERM', () => stopAll());
