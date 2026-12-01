const { execSync, spawn } = require('child_process');
const path = require('path');

const args = process.argv.slice(2);

if (args.length === 0) {
  const prismaDir = path.resolve('/app/packages/prisma');
  console.log(`[api-entrypoint] Applying database migrations from: ${prismaDir}`);
  try {
    execSync('pnpm run db:deploy', {
      cwd: prismaDir,
      stdio: 'inherit',
      env: process.env,
    });
    console.log('[api-entrypoint] Database migrations applied successfully.');
  } catch (error) {
    console.error('[api-entrypoint] Database migration error:', error.message || error);
    process.exit(1);
  }
}

let child;
if (args.length > 0) {
  const [cmd, ...cmdArgs] = args;
  child = spawn(cmd, cmdArgs, { cwd: __dirname, stdio: 'inherit', env: process.env });
} else {
  console.log(`[api-entrypoint] Starting NestJS API server on port ${process.env.PORT || 4000}...`);
  child = spawn('node', ['dist/main.js'], { cwd: __dirname, stdio: 'inherit', env: process.env });
}

for (const signal of ['SIGTERM', 'SIGINT']) {
  process.on(signal, () => {
    if (child && !child.killed) {
      child.kill(signal);
    }
  });
}

child.on('exit', (code, signal) => {
  if (signal) {
    process.kill(process.pid, signal);
    return;
  }
  if (code !== 0) {
    console.error(`[api-entrypoint] Process exited with code ${code}`);
  }
  process.exit(code || 0);
});
