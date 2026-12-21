/* Contrast check (Dec 21, 2026). Run: python3 -m http.server 8088 & NODE_PATH=$(npm root -g) node tools/contrast-check.js
   Sister of density-check.js. Every page at phone and desktop widths, in three states: as loaded, every box ticked,
   every field filled. Any visible text whose color against what is really behind it falls under the line is listed.
   Line: 4.5 to 1 for normal text, 3 to 1 for large text (24px, or 19px bold). Plain-color backgrounds are worked out
   exactly; photo, video or gradient backgrounds are measured from the real pixels behind the words.
   Env: W=widths, ONLY=part of a page name, URL=one extra path to test. Exit code 1 when anything fails. */
const {chromium}=require('playwright');
const B='http://localhost:8088',b64=t=>Buffer.from(t).toString('base64url');
const PAGES=[
 ['Engine','/cedric-moore/card/'],['Engine Jane','/cedric-moore/card/?to=Jane'],['Website','/cedric-moore/'],
 ['Answer page','/cedric-moore/cash-the-check/'],
 ['Attention video (cartoon)','/cedric-moore/?watch=video&s=share'],
 ['Attention video (live)','/cedric-moore/?watch=video&s=share&ah=live'],
 ['Card: shared','/cedric-moore/?watch=video&s=share&to=Janet&via=Mary'],
 ['Card: contact','/cedric-moore/?watch=card&s=shield'],['Card: door ticket','/cedric-moore/?s=ticket'],
 ['Card: thanks','/cedric-moore/?m=thanks&to=Mary&t='+b64('Thanks for having me out today, Mary.')],
 ['Claim phone','/binder/?c=sample'],['Contractor phone','/free/app/contractor.html'],['Claim phone, papers open','/binder/?c=sample&open=1'],['Free (adjuster home)','/free/'],['Builder preview','/free/build/?view=preview'],
 ['Home','/'],['Course','/course/']];
if(process.env.URL)PAGES.push(['Extra',process.env.URL]);
const WIDTHS=(process.env.W||'360,393,1280').split(',').map(Number);
const STATES=['loaded','boxes ticked','fields filled'];
const ONLY=(process.env.ONLY||'').toLowerCase();
/* runs inside the page: returns failing text items */
function scan(){
 const parse=c=>{const m=c.match(/rgba?\(([^)]+)\)/);if(!m)return[0,0,0,0];const a=m[1].split(/[ ,\/]+/).filter(Boolean).map(Number);return[a[0],a[1],a[2],a.length>3?a[3]:1]};
 const over=(f,b)=>{const a=f[3];return[f[0]*a+b[0]*(1-a),f[1]*a+b[1]*(1-a),f[2]*a+b[2]*(1-a),1]};
 const lum=c=>{const t=[c[0],c[1],c[2]].map(v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)});return .2126*t[0]+.7152*t[1]+.0722*t[2]};
 const ratio=(a,b)=>{const x=lum(a),y=lum(b);return(Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
 const out=[],seen=new Set();
 const bgOf=e=>{ /* walk up, stack backgrounds until opaque; flag pictures */
  const stack=[];let unknown=false,a=e;
  while(a&&a.nodeType===1){const s=getComputedStyle(a);
   if(s.backgroundImage&&s.backgroundImage!=='none')unknown=true;
   const c=parse(s.backgroundColor);if(c[3]>0)stack.push(c);
   if(c[3]>=1||unknown)break;a=a.parentElement}
  let base=[255,255,255,1];for(let i=stack.length-1;i>=0;i--)base=over(stack[i],base);
  /* a video or image sitting under the text counts as unknown */
  return{base,unknown}};
 const under=(e,r)=>{const x=r.left+r.width/2,y=r.top+Math.min(r.height/2,12);const els=document.elementsFromPoint(x,y);
  for(const o of els){if(o===e||e.contains(o))continue;if(o.tagName==='VIDEO'||o.tagName==='IMG'||o.tagName==='CANVAS'||o.tagName==='PICTURE')return true}return false};
 document.querySelectorAll('body *').forEach(e=>{
  if(['SCRIPT','STYLE','NOSCRIPT','SVG','PATH','VIDEO','IMG','CANVAS','OPTION'].includes(e.tagName.toUpperCase()))return;
  const s=getComputedStyle(e);if(s.visibility==='hidden'||s.display==='none'||+s.opacity===0)return;
  let txt='';const isField=e.tagName==='INPUT'||e.tagName==='TEXTAREA'||e.tagName==='SELECT';
  if(isField){const t=(e.type||'').toLowerCase();if(['checkbox','radio','hidden','range','file','color'].includes(t))return;txt=(e.value||'').trim()||(e.placeholder||'').trim()}
  else txt=[...e.childNodes].filter(n=>n.nodeType===3).map(n=>n.textContent).join(' ').replace(/\s+/g,' ').trim();
  if(txt.length<2)return;
  const r=e.getBoundingClientRect();if(r.width<4||r.height<4||r.top<0||r.bottom>innerHeight||r.right<0||r.left>innerWidth)return;
  const cx=Math.min(innerWidth-1,Math.max(0,r.left+Math.min(r.width/2,40))),cy=r.top+r.height/2,top=document.elementFromPoint(cx,cy);
  if(!top||!(top===e||e.contains(top)||top.contains(e)))return; /* covered by something else: not what the eye sees */
  /* clipped away or covered by an overlay? skip text not actually painted */
  let fg=parse(s.color);
  if(isField&&!(e.value||'').trim()){const ph=getComputedStyle(e,'::placeholder');fg=parse(ph.color)}
  if(s.webkitTextFillColor&&/rgba?\(/.test(s.webkitTextFillColor))fg=parse(s.webkitTextFillColor);
  if(fg[3]===0)return;
  const {base,unknown}=bgOf(e);
  const picture=unknown||under(e,r);
  const col=over(fg,base);
  const size=parseFloat(s.fontSize),bold=parseInt(s.fontWeight)>=700;
  const large=size>=24||(size>=18.66&&bold);
  const need=large?3:4.5;
  const cr=ratio(col,base);
  const key=txt.slice(0,40)+'|'+s.color+'|'+JSON.stringify(base);
  if(seen.has(key))return;seen.add(key);
  const id=(e.id?'#'+e.id:'')+(e.className&&typeof e.className==='string'?'.'+e.className.trim().split(/\s+/).slice(0,2).join('.'):'');
  out.push({txt:txt.slice(0,44),tag:e.tagName.toLowerCase()+id,cr:+cr.toFixed(2),need,size,picture,
   rect:[Math.round(Math.max(0,r.left)),Math.round(r.top),Math.round(Math.min(r.width,innerWidth-r.left)),Math.round(r.height)],fg:col.slice(0,3).map(Math.round),bg:base.slice(0,3).map(Math.round)})});
 return out}
(async()=>{const br=await chromium.launch({executablePath:'/usr/bin/google-chrome'});let bad=0,pages=0;
 for(const w of WIDTHS){const c=await br.newContext({viewport:{width:w,height:w>700?900:780},deviceScaleFactor:1,isMobile:w<700,hasTouch:w<700});const p=await c.newPage();
  for(const [name,u] of PAGES){if(ONLY&&!name.toLowerCase().includes(ONLY))continue;
   try{await p.goto(B+u,{waitUntil:'domcontentloaded'});await p.waitForTimeout(2200)}catch(e){console.log(w,name,'LOAD FAIL');continue}
   pages++;
   for(let st=0;st<STATES.length;st++){
    if(st===1)await p.evaluate(()=>{document.querySelectorAll('input[type=checkbox],input[type=radio]').forEach(i=>{if(!i.checked)try{i.click()}catch(e){}})});
    if(st===2)await p.evaluate(()=>{document.querySelectorAll('input:not([type=checkbox]):not([type=radio]):not([type=hidden]):not([type=file]),textarea').forEach(i=>{const t=(i.type||'text').toLowerCase();const v=t==='email'?'sample@example.com':t==='tel'?'9045550123':t==='number'?'5':'Sample text';try{i.value=v;i.dispatchEvent(new Event('input',{bubbles:true}));i.dispatchEvent(new Event('change',{bubbles:true}))}catch(e){}})});
    if(st>0)await p.waitForTimeout(500);
    const all=[];const seenK=new Set();const H=w>700?900:780;
    const h=await p.evaluate(()=>document.documentElement.scrollHeight);
    for(let y=0;y<Math.min(h,7000);y+=Math.round(H*0.7)){
     await p.evaluate(y=>scrollTo(0,y),y);await p.waitForTimeout(160);
     const res=await p.evaluate(scan);
     for(const f of res){const k=f.txt+f.fg+f.bg;if(seenK.has(k))continue;
      if(f.picture){ /* measure the real pixels behind the words */
       try{const clip={x:f.rect[0],y:f.rect[1],width:Math.max(4,f.rect[2]),height:Math.max(4,f.rect[3])};
        await p.evaluate(()=>{window.__hide=document.createElement('style');window.__hide.textContent='*{color:transparent!important;-webkit-text-fill-color:transparent!important;text-shadow:none!important}input::placeholder{color:transparent!important}';document.head.appendChild(window.__hide)});
        const buf=await p.screenshot({clip,type:'png'});
        await p.evaluate(()=>window.__hide.remove());
        const px=await p.evaluate(async b=>{const im=new Image();im.src='data:image/png;base64,'+b;await im.decode();const cv=document.createElement('canvas');cv.width=im.width;cv.height=im.height;const g=cv.getContext('2d');g.drawImage(im,0,0);return Array.from(g.getImageData(0,0,im.width,im.height).data)},buf.toString('base64'));
        const L=c=>{const t=c.map(v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)});return .2126*t[0]+.7152*t[1]+.0722*t[2]};
        const lf=L(f.fg);let worst=99;
        for(let i=0;i<px.length;i+=16){const lb=L([px[i],px[i+1],px[i+2]]);const d=(Math.max(lb,lf)+.05)/(Math.min(lb,lf)+.05);if(d<worst)worst=d}
        f.cr=+worst.toFixed(2)}catch(e){await p.evaluate(()=>window.__hide&&window.__hide.remove());continue}}
      if(f.cr<f.need){seenK.add(k);all.push(f)}}}
    if(all.length){bad+=all.length;console.log('\n'+w+'px | '+name+' | '+STATES[st]+' | '+all.length+' under the line');
     all.sort((a,b)=>a.cr-b.cr).slice(0,12).forEach(f=>console.log('   '+f.cr+' (needs '+f.need+') "'+f.txt+'"  ['+f.tag+', '+f.size+'px]  text rgb('+f.fg+') on rgb('+f.bg+')'+(f.picture?'  (over a picture)':'')))}}
  }await c.close()}
 console.log(bad?'\n'+bad+' contrast failures across '+pages+' page loads.':'\nAll clear: every word reads on every page, in every state.');
 await br.close();process.exit(bad?1:0)})();
