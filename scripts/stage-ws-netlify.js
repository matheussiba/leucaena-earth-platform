/**
 * Copy the Vite build (base /ws/) into the Netlify publish directory.
 * Express keeps serving deleteme/ws; this folder is only the static Netlify output.
 */
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const src = path.join(root, 'deleteme', 'ws');
const destRoot = path.join(root, 'netlify-publish');
const dest = path.join(destRoot, 'ws');

if (!fs.existsSync(path.join(src, 'index.html'))) {
  console.error('Missing deleteme/ws/index.html. Build cmq-workstations first.');
  process.exit(1);
}

fs.rmSync(destRoot, { recursive: true, force: true });
fs.mkdirSync(dest, { recursive: true });
fs.cpSync(src, dest, { recursive: true });
console.log('Staged Netlify publish at netlify-publish/ws');
