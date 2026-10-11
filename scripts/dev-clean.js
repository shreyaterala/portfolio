const { renameSync, rmSync, existsSync, readdirSync } = require('fs');
const { spawn } = require('child_process');

// Sweep any leftover .next-old-* temp dirs from prior runs that were killed
// before their cleanup ran (e.g. hard exit or a OneDrive lock at delete time).
for (const entry of readdirSync('.')) {
  if (entry.startsWith('.next-old-')) {
    try {
      rmSync(entry, { recursive: true, force: true });
      console.log(`Removed leftover temp dir ${entry}`);
    } catch (err) {
      console.warn(`Could not remove leftover ${entry}:`, err.message);
    }
  }
}

let tempDir = null;

if (existsSync('.next')) {
  tempDir = `.next-old-${Date.now()}`;
  console.log(`Atomically renaming .next to ${tempDir} to avoid OneDrive lockouts...`);
  try {
    renameSync('.next', tempDir);
  } catch (err) {
    console.warn('Could not rename .next, falling back to direct clean:', err.message);
    try {
      rmSync('.next', { recursive: true, force: true });
    } catch (rmErr) {
      console.error('Direct clean failed:', rmErr.message);
    }
  }
}

console.log('Starting next dev...');
const nextDev = spawn('npx', ['next', 'dev'], { stdio: 'inherit', shell: true });
nextDev.on('close', (code) => {
  if (tempDir && existsSync(tempDir)) {
    console.log('Cleaning old build files after dev completion...');
    try {
      rmSync(tempDir, { recursive: true, force: true });
      console.log('Old build files cleaned successfully.');
    } catch (err) {
      console.warn('Could not clean old build files:', err.message);
    }
  }
  process.exit(code);
});
