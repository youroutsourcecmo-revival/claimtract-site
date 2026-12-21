/* Strip lines check (Dec 21, 2026). Run: node tools/strip-lines-check.js
   Every button in a phone's icon strip must have a line in the app's one list (assets/esther-strip.json), which Esther's toast reads.
   Fails (exit 1) when a strip button has no line, or a line points at a button that is not there. Also fails on a banned word. */
const fs=require('fs');
const APPS=[['homeowner','binder/index.html','strip']];
const list=JSON.parse(fs.readFileSync('assets/esther-strip.json','utf8'));let bad=0;
for(const [app,file,nav] of APPS){
 const html=fs.readFileSync(file,'utf8');
 const m=html.match(new RegExp('<nav[^>]*id="'+nav+'"[^>]*>([\\s\\S]*?)</nav>'));
 if(!m){console.log('FAIL',app,'strip not found in',file);bad++;continue}
 const ids=[...m[1].matchAll(/<button[^>]*\sid="([^"]+)"/g)].map(x=>x[1]);
 const lines=(list[app]||{}).lines||[],have=new Set(lines.map(l=>l.id));
 for(const id of ids)if(!have.has(id)){console.log('FAIL',app,'icon has no line:',id);bad++}
 for(const l of lines){if(!ids.includes(l.id)){console.log('FAIL',app,'line has no icon:',l.id);bad++}
  if(!l.text||/\b(binder|portal|free|freemium|mold)\b/i.test(l.text+' '+(l.label||''))){console.log('FAIL',app,'bad words in line:',l.id);bad++}}
 if(!bad)console.log('ok',app,ids.length,'icons, all have a line');
}
process.exit(bad?1:0);
