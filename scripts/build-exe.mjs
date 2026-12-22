// Builds release/Voxa.exe: vite build → embed dist/ into the C# launcher → compile
// with the csc.exe that ships with Windows (.NET Framework 4). No extra installs.
//   node scripts/build-exe.mjs [--skip-build]
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildIco, logoPng } from './icons.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
const outDir = path.join(root, 'release');
const work = path.join(root, 'desktop', 'build');

if (!process.argv.includes('--skip-build')) {
  console.log('• vite build');
  execFileSync(process.platform === 'win32' ? 'npm.cmd' : 'npm', ['run', 'build'], { cwd: root, stdio: 'inherit', shell: true });
}
if (!fs.existsSync(path.join(dist, 'index.html'))) throw new Error('dist/index.html missing — build failed?');

const winDir = process.env.WINDIR || 'C:\\Windows';
const csc = [
  path.join(winDir, 'Microsoft.NET', 'Framework64', 'v4.0.30319', 'csc.exe'),
  path.join(winDir, 'Microsoft.NET', 'Framework', 'v4.0.30319', 'csc.exe'),
].find((p) => fs.existsSync(p));
if (!csc) throw new Error('csc.exe (.NET Framework 4) not found');

fs.mkdirSync(work, { recursive: true });
fs.mkdirSync(outDir, { recursive: true });
const ico = path.join(work, 'voxa.ico');
fs.writeFileSync(ico, buildIco());
fs.writeFileSync(path.join(outDir, 'voxa-icon.png'), logoPng(512));

const files = [];
(function walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p);
    else files.push(p);
  }
})(dist);

// csc reads options from a response file — avoids command-line length limits.
const rsp = [
  '/nologo',
  '/target:winexe',
  '/optimize+',
  '/platform:anycpu',
  `/out:"${path.join(outDir, 'Voxa.exe')}"`,
  `/win32icon:"${ico}"`,
  '/r:System.Windows.Forms.dll',
  ...files.map((f) => `/resource:"${f}",app/${path.relative(dist, f).split(path.sep).join('/')}`),
  `"${path.join(root, 'desktop', 'VoxaLauncher.cs')}"`,
].join('\n');
const rspFile = path.join(work, 'build.rsp');
fs.writeFileSync(rspFile, rsp);

console.log(`• compiling with ${csc} (${files.length} embedded files)`);
execFileSync(csc, [`@${rspFile}`], { stdio: 'inherit' });
const size = fs.statSync(path.join(outDir, 'Voxa.exe')).size;
console.log(`✓ release/Voxa.exe (${(size / 1024 / 1024).toFixed(2)} MB)`);
