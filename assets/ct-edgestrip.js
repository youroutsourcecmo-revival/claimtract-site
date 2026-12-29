/* Dec 24 (Ezekiel 04:14, 04:16): quick sends slide in from the right edge with a thumb swipe, from any screen.
   Bare icons in a column: scan code first, then the quick texts. Tap an icon, edit if needed, pick who, send.
   The scan code takes over the screen: black, one big code on a white tile so cameras read it. Same code as the shield card. */
(function(){
var SIDE='r';try{SIDE=localStorage.getItem('ct_qs_side')==='l'?'l':'r'}catch(e){}
var app=document.getElementById('app');if(!app)return;
function on(){try{var v=app.querySelectorAll('[data-v]'),c=v.length?v[v.length-1].dataset.v:'';var sp=document.getElementById('spl');if(sp&&sp.offsetParent!==null&&!sp.classList.contains('off'))return false;return !!c&&c!=='signin'}catch(e){return false}}
var css=document.createElement('style');css.id='ctqs-css';
css.textContent='#ctqs{position:absolute;inset:0;z-index:2000;display:none;background:rgba(0,0,0,.45)}#ctqs.on{display:flex;align-items:center}#ctqs.r{justify-content:flex-end}#ctqs.l{justify-content:flex-start}'+
'#ctqs .col{display:flex;flex-direction:column;background:#14161B;padding:6px 0;box-shadow:0 10px 40px rgba(0,0,0,.5)}#ctqs.r .col{border-radius:18px 0 0 18px;animation:ctqsr .16s ease-out}#ctqs.l .col{border-radius:0 18px 18px 0;animation:ctqsl .16s ease-out}'+
'@keyframes ctqsr{from{transform:translateX(100%)}}@keyframes ctqsl{from{transform:translateX(-100%)}}'+
'#ctqs button{appearance:none;border:0;background:transparent;color:#F5A524;width:60px;min-height:52px;padding:0;display:flex;align-items:center;justify-content:center;cursor:pointer;-webkit-tap-highlight-color:transparent}#ctqs button:active{background:rgba(255,255,255,.1)}#ctqs button.sw{color:#8A8F99;min-height:44px}'+
'#ctqt{position:absolute;top:46%;width:12px;height:54px;z-index:140;background:rgba(245,165,36,.9);display:none}#ctqt.r{right:0;border-radius:8px 0 0 8px}#ctqt.l{left:0;border-radius:0 8px 8px 0}#ctqt.on{display:block}'+
'#ctqf{position:absolute;inset:0;z-index:2100;background:#000;display:none;flex-direction:column;align-items:center;justify-content:center;color:#fff;font-family:Inter,system-ui,sans-serif;text-align:center}#ctqf.on{display:flex}'+
'#ctqf .x{position:absolute;top:10px;right:10px;width:48px;height:48px;border:0;background:none;color:#fff;font:400 32px Inter;cursor:pointer}#ctqf .t{background:#fff;border-radius:22px;padding:18px;width:min(82%,340px);aspect-ratio:1/1;box-sizing:border-box}#ctqf .t{position:relative}#ctqf .t svg{width:100%;height:100%;display:block}#ctqf .t .fc{position:absolute;left:50%;top:50%;width:21%;aspect-ratio:1/1;transform:translate(-50%,-50%);border-radius:50%;background:#fff url(/assets/ezekiel-sample-head.jpg) center 20%/cover;border:4px solid #fff;box-sizing:border-box;pointer-events:none}'+
'#ctqf b{display:block;font:800 20px Inter,system-ui;margin-top:18px}#ctqf small{display:block;font:600 14px Inter,system-ui;opacity:.75;margin-top:6px}';
document.head.appendChild(css);var hid=document.createElement('style');hid.textContent='body.ctqs-open #ctox2,body.ctqs-open .dlv-pop{display:none!important}';document.head.appendChild(hid);
function flag(){document.body.classList.toggle('ctqs-open',st.classList.contains('on')||fs.classList.contains('on'))}
var tab=document.createElement('div');tab.id='ctqt';tab.setAttribute('aria-hidden','true');app.appendChild(tab);
var st=document.createElement('div');st.id='ctqs';st.setAttribute('role','dialog');st.setAttribute('aria-label','Quick sends');app.appendChild(st);
var fs=document.createElement('div');fs.id='ctqf';fs.innerHTML='<button class="x" type="button" aria-label="Close">&times;</button><div class="t" id="ctqfq"></div><b id="ctqfn"></b><small>Point your camera at the code</small>';app.appendChild(fs);
var ICON=function(p){return '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+p+'</svg>'};
var SCAN='<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 14h3v3h-3zM20 14v3M14 20h3M20 20h1"/>';
var HAT='<path d="M3 18h18"/><path d="M5 18v-2a7 7 0 0 1 14 0v2"/><path d="M12 9v4"/>';
var MEET='<circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.4 2.7-6 6-6s6 2.6 6 6"/><path d="M17 5v6M14 8h6"/>';
var SWAP='<path d="M7 7h13l-3-3M17 17H4l3 3"/>';
function build(){var Q=window.ctQT||[];
 st.className=(st.classList.contains('on')?'on ':'')+SIDE;tab.className=(tab.classList.contains('on')?'on ':'')+SIDE;
 st.innerHTML='<div class="col">'+'<button type="button" data-qs="scan" aria-label="Show my scan code" title="Scan code">'+ICON(SCAN)+'</button>'+
  '<button type="button" data-qs="trade" aria-label="Show my contractor code" title="Contractor code">'+ICON(HAT)+'</button>'+
  '<button type="button" data-qs="meet" aria-label="Nice to meet you" title="Nice to meet you">'+ICON(MEET)+'</button>'+
  Q.map(function(q){return '<button type="button" data-shr="'+q[0]+'" data-ch="text" aria-label="'+q[2]+'" title="'+q[2]+'">'+ICON(q[3])+'</button>'}).join('')+
  '<button type="button" class="sw" data-qs="side" aria-label="Move this strip to the other side" title="Other side">'+ICON(SWAP)+'</button></div>'}
function open(){if(!on())return;build();st.classList.add('on');flag()}
function close(){st.classList.remove('on');flag()}
/* CT-CSCAN 20261229 begin: what the Contractor code button encodes. Signed in: this adjuster's own contractor address (GET /api/app/contractor-scan.json), so a scan lands a
   contractor on his join page. Sample, signed out, or no code to give (not Pro, no name yet, no connection): the address the button already used. Sends nothing. */
var kN=0;
function kOwn(plain,draw){var n=++kN,s=null;try{s=window.__ct.state()}catch(e){}
 if(!s||!s.R||!s.ME){draw(plain);return}
 window.__ct.apiRaw('GET','/api/app/contractor-scan.json').then(function(j){if(n===kN)draw(j&&j.ok&&j.url?j.url:plain)}).catch(function(){if(n===kN)draw(plain)})}
/* CT-CSCAN end */
function showCode(kind){close();var T=kind==='trade';
 var u='';try{u=(typeof qmBase==='function'?qmBase():'https://claimtract.app/cedric-moore/').split('?')[0]}catch(e){u='https://claimtract.app/cedric-moore/'}
 var video=true;try{if(window.ctIntroOk&&!window.ctIntroOk())video=false}catch(e){}
 if(video)u+=T?'?watch=video&s=trade':'?watch=video&s=shield';
 var el=document.getElementById('ctqfq');
 var draw=function(u){try{var q=qrcode(0,'H');q.addData(u);q.make();el.innerHTML=q.createSvgTag({cellSize:4,margin:0,scalable:true})+'<i class="fc"></i>'}catch(e){el.innerHTML='<div style="color:#333;font:700 14px Inter;padding:30% 8%">The code could not be drawn. Reload and try again.</div>'}window.ctOwnFace&&window.ctOwnFace(el)};
 kN++;if(T){el.innerHTML='';kOwn(u,draw)}else draw(u);
 var n='';try{var nb=document.querySelector('#qm .qmc>b');n=nb?nb.textContent:''}catch(e){}
 try{var s0=window.__ct.state();if(s0&&s0.R&&s0.ME)n=window.__ct.fullName()||n}catch(e){}
 document.getElementById('ctqfn').textContent=(T?'Contractor code':n);var sm=fs.querySelector('small');if(sm)sm.textContent=T?'A contractor points a camera at it, and sees you':'Point your camera at the code';fs.classList.add('on');flag();if(!T)setTimeout(function(){try{if(fs.classList.contains('on')&&window.ctFoundToast)window.ctFoundToast.open('QR')}catch(e){}},500)}
st.addEventListener('click',function(e){var b=e.target.closest('[data-qs]');
 if(b){e.stopPropagation();if(b.dataset.qs==='scan')showCode();else if(b.dataset.qs==='trade')showCode('trade');else if(b.dataset.qs==='meet'){close();if(window.ctMeet)window.ctMeet.open()}else{SIDE=SIDE==='r'?'l':'r';try{localStorage.setItem('ct_qs_side',SIDE)}catch(x){}tab.className=(tab.className.indexOf('on')>-1?'on ':'')+SIDE;build()}return}
 if(e.target.closest('[data-shr]')){close();return}/* the app's own tap handler sends it on */
 if(e.target===st)close()});
document.addEventListener('click',function(e){if(e.target.closest&&e.target.closest('#ctqs [data-shr]'))close()},true);/* the app's own tap handler stops the click, so close first */
fs.addEventListener('click',function(){fs.classList.remove('on');flag();try{window.ctFoundToast&&window.ctFoundToast.close()}catch(e){}});
tab.addEventListener('click',open);
document.addEventListener('keydown',function(e){if(e.key==='Escape'){close();fs.classList.remove('on');flag()}});
/* thumb swipe from the chosen edge, any screen */
var sx=null,sy=0,zone=26,need=34;
function edge(x){var r=app.getBoundingClientRect();return SIDE==='r'?(x>=r.right-zone&&x<=r.right+4):(x<=r.left+zone&&x>=r.left-4)}
function down(x,y){sx=edge(x)?x:null;sy=y}
function move(x,y){if(sx==null)return;var dx=x-sx;if(Math.abs(y-sy)>Math.abs(dx)*1.2&&Math.abs(dx)<need){return}
 if((SIDE==='r'&&dx<-need)||(SIDE==='l'&&dx>need)){sx=null;open()}}
app.addEventListener('touchstart',function(e){var t=e.touches[0];down(t.clientX,t.clientY)},{passive:true});
app.addEventListener('touchmove',function(e){var t=e.touches[0];move(t.clientX,t.clientY)},{passive:true});
app.addEventListener('touchend',function(){sx=null},{passive:true});
app.addEventListener('mousedown',function(e){down(e.clientX,e.clientY)});
app.addEventListener('mousemove',function(e){if(e.buttons)move(e.clientX,e.clientY)});
app.addEventListener('mouseup',function(){sx=null});
st.addEventListener('touchstart',function(e){var t=e.touches[0];st._x=t.clientX},{passive:true});
st.addEventListener('touchend',function(e){var t=e.changedTouches[0],d=t.clientX-(st._x||t.clientX);if((SIDE==='r'&&d>50)||(SIDE==='l'&&d<-50))close()},{passive:true});
/* the little tab shows only when signed in or in the sample, and never over the strip */
setInterval(function(){tab.classList.toggle('on',on()&&!st.classList.contains('on'))},800);
window.ctQuickStrip={open:open,close:close,code:showCode};
})();
