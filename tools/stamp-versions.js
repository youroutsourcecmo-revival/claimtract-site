/* Stamps every local script and style address in the back office page with a version taken from the file itself (a short fingerprint of its contents),
   so the version changes automatically whenever a file changes and never needs hand-bumping.
   node tools/stamp-versions.js          rewrite the addresses
   node tools/stamp-versions.js --check  change nothing; exit 1 and list every address whose version is out of date (used before every push) */
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const root = path.join(__dirname, '..');
const PAGES = ['free/app/index.html'];
const check = process.argv.includes('--check');
let bad = [];
for (const rel of PAGES) {
  const pf = path.join(root, rel); let h = fs.readFileSync(pf, 'utf8');
  const out = h.replace(/((?:src=|href=|\.src=)["'])(\/assets\/[^"'?#]+\.(?:js|css))\?v=([^"']*)(["'])/g, (m, a, url, v, z) => {
    const f = path.join(root, url); if (!fs.existsSync(f)) return m;
    const want = crypto.createHash('sha1').update(fs.readFileSync(f)).digest('hex').slice(0, 8);
    if (v !== want) bad.push(rel + ': ' + url + ' has ' + v + ', should be ' + want);
    return a + url + '?v=' + want + z;
  });
  if (!check && out !== h) fs.writeFileSync(pf, out);
}
if (check) { if (bad.length) { console.error('STALE VERSIONS (run: node tools/stamp-versions.js)\n' + bad.join('\n')); process.exit(1); } console.log('versions ok'); }
else console.log('stamped' + (bad.length ? ' ' + bad.length + ' addresses' : ': nothing to change'));
