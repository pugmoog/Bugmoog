const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');

// GitHub Pages otherwise omits the underscore directories used by both runtimes.
assert(fs.existsSync(path.join(root, '.nojekyll')), 'Publish the shared runtimes with .nojekyll');
let loaders = 0, rufflePlayers = 0;
function inspect(dir) {
  for (const item of fs.readdirSync(dir, { withFileTypes: true })) {
    const file = path.join(dir, item.name);
    if (item.isDirectory()) { inspect(file); continue; }
    if (!file.endsWith('.html')) continue;
    const html = fs.readFileSync(file, 'utf8');
    for (const match of html.matchAll(/<script\b[^>]*\bsrc=["']([^"']+)["']/gi)) {
      const src = match[1];
      assert(!/^https?:\/\/.*(?:@ruffle-rs\/ruffle|\/ruffle(?:\.min)?\.js)/i.test(src), `${file}: external Ruffle runtime`);
      if (!/(?:_shared\/loading|_ruffle\/ruffle)\.js/.test(src)) continue;
      assert(fs.existsSync(path.resolve(path.dirname(file), src.split('?')[0])), `${file}: missing ${src}`);
      if (src.includes('_shared')) loaders++;
      else rufflePlayers++;
    }
  }
}
inspect(path.join(root, 'games'));
const ruffle = fs.readFileSync(path.join(root, 'games/_ruffle/ruffle.js'), 'utf8');
const wasmFiles = [...ruffle.matchAll(/ruffle_web[\w.-]+\.wasm/g)].map(m => m[0]);
assert(wasmFiles.length > 0, 'Ruffle must reference its bundled WebAssembly');
for (const file of new Set(wasmFiles)) {
  assert(fs.existsSync(path.join(root, 'games/_ruffle', file)), `Missing Ruffle WebAssembly: ${file}`);
}
assert(loaders > 0 && rufflePlayers > 0);
console.log(`Runtime assets verified: ${loaders} loading-script references, ${rufflePlayers} shared Ruffle references.`);
