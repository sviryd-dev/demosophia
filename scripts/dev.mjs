import { spawn } from 'node:child_process';

const children = [
  spawn('npx wrangler dev', {
    stdio: 'inherit',
    shell: true,
  }),
  spawn('npx vite --config web/vite.config.ts', {
    stdio: 'inherit',
    shell: true,
  }),
];

function shutdown(code = 0) {
  for (const child of children) {
    if (!child.killed) child.kill('SIGTERM');
  }
  process.exit(code);
}

for (const child of children) {
  child.on('exit', (code) => {
    shutdown(code ?? 0);
  });
}

process.on('SIGINT', () => shutdown(0));
process.on('SIGTERM', () => shutdown(0));
