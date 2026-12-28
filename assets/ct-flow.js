/* "The share mechanics" section (founder, Dec 19). Two real phones side by side:
   left  = the real homeowner card (/cedric-moore/ in sample mode, embed=1), right = the real app (/free/app/ in sample mode) behind a lock screen.
   The card tells this page when the video starts and when a box is ticked (postMessage from ct-attn.js); the lock screen then shows the
   adjuster's notifications, and the real app's Messages > Live now holds a conversation that plays out on its own until the adjuster joins.
   Nothing is sent anywhere: the app frame is guarded the same way as the page's other app preview. */
(function(){
'use strict';
var how=document.getElementById('how');if(!how||document.getElementById('flow'))return;
var CARD='/cedric-moore/?fn=Sample&ln=Adjuster&ph=9045550142&city=Jacksonville&st=FL&lic=W123456&watch=video&embed=1&flow=1',APP='/free/app/?demo=1';
var css=document.createElement('style');css.textContent=
'#flow{padding:56px 16px}#flow .fl-w{max-width:980px;margin:0 auto}#flow .fl-eb{font:800 13px/1.2 Inter,sans-serif;letter-spacing:.12em;text-transform:uppercase;color:#F5A524;margin:0 0 10px}'+
'#flow h2{font:800 30px/1.15 Inter,sans-serif;margin:0 0 12px;color:#fff}#flow .fl-p{font:500 16px/1.5 Inter,sans-serif;color:#D6DCE6;margin:0 0 8px;max-width:620px}#flow .fl-q{font:700 16px/1.45 Inter,sans-serif;color:#F5A524;margin:10px 0 26px;max-width:620px}'+
'#flow .fl-ph2{display:flex;flex-wrap:wrap;gap:28px 36px;justify-content:center;align-items:flex-start}#flow .fl-col{display:flex;flex-direction:column;align-items:center;gap:8px;width:min(360px,calc(100vw - 32px))}'+
'#flow .fl-many{font:800 18px/1.35 Inter,sans-serif;color:#fff;text-align:center;max-width:560px;margin:22px auto 0;padding:0 14px}.fl-cap{font:700 13px/1.3 Inter,sans-serif;color:#B8C2D2;margin:0;text-align:center}#flow .fl-fr{width:100%;box-sizing:border-box;padding:9px;border-radius:38px;background:#0B0B0D;box-shadow:0 24px 50px rgba(0,0,0,.4),inset 0 0 0 2px #3A3A3C}'+
'#flow .fl-sc{position:relative;overflow:hidden;border-radius:30px;background:#fff;height:min(640px,calc(100vh - 150px));min-height:520px}#flow .fl-sc iframe{position:absolute;inset:0;width:100%;height:100%;border:0;background:#fff}'+
'#flow .fl-lock{position:absolute;inset:0;z-index:5;display:flex;flex-direction:column;background:linear-gradient(165deg,#16243d,#0b1220 70%);color:#fff;transition:transform .5s cubic-bezier(.4,0,.2,1)}#flow .fl-lock.fl-off{transform:translateY(-104%);pointer-events:none}'+
'#flow .fl-clk{text-align:center;padding:34px 0 10px}#flow .fl-clk b{display:block;font:700 56px/1 Inter,sans-serif;letter-spacing:-.02em}#flow .fl-clk span{display:block;font:600 15px/1.4 Inter,sans-serif;color:#C5CFDF;margin-top:6px}'+
'#flow .fl-ns{flex:1;overflow:auto;padding:8px 10px;display:flex;flex-direction:column;gap:8px}#flow .fl-n{display:flex;gap:10px;text-align:left;width:100%;min-height:56px;border:0;border-radius:16px;padding:10px 12px;background:rgba(255,255,255,.94);color:#111;cursor:pointer;font-family:Inter,sans-serif;animation:flIn .45s ease both}'+
'@keyframes flIn{from{opacity:0;transform:translateY(-14px) scale(.97)}to{opacity:1;transform:none}}#flow .fl-n.lv-b{box-shadow:inset 6px 0 0 #3B82F6;background:rgba(222,234,255,.96)}.fl-n.lv-w{box-shadow:inset 6px 0 0 #D5D8DE}.fl-n{position:relative;flex:none}.fl-n:has(.fl-bd){padding-right:48px}.fl-bd{position:absolute;right:12px;bottom:10px;min-width:24px;height:24px;padding:0 7px;border-radius:12px;background:#111;color:#fff;font:800 13px/24px Inter,system-ui,sans-serif;text-align:center;text-decoration:none}.fl-n.lv-g{box-shadow:inset 6px 0 0 #F5A524;background:rgba(255,242,208,.97)}.fl-n img.fl-ic{flex:none;width:36px;height:36px;border-radius:9px}'+
'#flow .fl-n b{display:flex;justify-content:space-between;gap:8px;font:700 14px/1.3 Inter,sans-serif}#flow .fl-n b i{font:500 13px/1.3 Inter,sans-serif;color:#667;font-style:normal;flex:none}#flow .fl-n span{display:block;font:500 14px/1.35 Inter,sans-serif;color:#222;margin-top:1px}#flow .fl-n u{display:block;font:700 13px/1.4 Inter,sans-serif;color:#0E7C5A;text-decoration:none;margin-top:3px}'+
'#flow .fl-th{display:flex;gap:6px;margin-top:6px}#flow .fl-th img{width:56px;height:56px;border-radius:8px;object-fit:cover}#flow .fl-wt{margin:auto;text-align:center;font:600 14px/1.45 Inter,sans-serif;color:#B8C2D2;padding:0 24px}'+
'#flow .fl-op{margin:6px 10px 12px;min-height:44px;border:0;border-radius:22px;background:rgba(255,255,255,.16);color:#fff;font:700 14px/1 Inter,sans-serif;cursor:pointer}'+
'#flow .fl-bt{display:flex;gap:8px;flex-wrap:wrap;justify-content:center}#flow .fl-bt button{min-height:40px;padding:0 14px;border-radius:20px;border:1.5px solid #3C4A63;background:transparent;color:#E6ECF5;font:700 13px/1 Inter,sans-serif;cursor:pointer}#flow .fl-bt button:hover{border-color:#F5A524;color:#F5A524}'+
'.fl-ar{position:absolute;width:30px;height:30px;z-index:9;pointer-events:none;display:none;filter:drop-shadow(0 2px 3px rgba(0,0,0,.45))}.fl-ar svg{display:block;width:30px;height:30px;animation:flBob .8s ease-in-out infinite alternate}@keyframes flBob{from{transform:translateY(0)}to{transform:translateY(-8px)}}'+
'.fl-im{position:fixed;right:74px;bottom:8px;z-index:2147483000;width:min(340px,calc(100vw - 86px));box-sizing:border-box;display:flex;gap:10px;align-items:center;padding:12px 8px 12px 12px;border-radius:18px;background:#0F1A2E;color:#fff;box-shadow:0 14px 40px rgba(0,0,0,.5),0 0 0 1.5px #F5A524;font-family:Inter,sans-serif;opacity:0;transform:translateY(14px);transition:opacity .3s,transform .3s}.fl-im.in{opacity:1;transform:none}'+
'.fl-im img{flex:none;width:56px;height:56px;border-radius:50%;object-fit:cover;background:#2a2e36}.fl-im b{display:block;font:800 13px/1.3 Inter,sans-serif;color:#F5A524}.fl-im p{margin:2px 0 0;font:600 15px/1.4 Inter,sans-serif;min-height:42px}.fl-im .fl-x{flex:none;width:44px;height:44px;border:0;border-radius:50%;background:rgba(255,255,255,.1);color:#fff;font:700 22px/1 Inter,sans-serif;cursor:pointer}'+
'@media (max-width:700px){#flow h2{font-size:26px}#flow .fl-fr{padding:0;background:none;box-shadow:none;border-radius:0}#flow .fl-sc{border-radius:18px;border:1.5px solid #3C4A63;box-sizing:border-box}#flow .fl-col{width:min(360px,calc(100vw - 32px))}}'+
'@media (max-width:759px){#flow{overflow:visible;overflow-x:clip}#flow .fl-ph2{display:block}#flow .fl-c1{width:min(360px,calc(100vw - 32px));margin:0 auto}#flow .fl-st{display:flex;position:sticky;top:var(--fl-top,10px);z-index:20;width:100%;box-sizing:border-box;min-height:56px;margin:0 0 10px;padding:8px 12px;gap:10px;align-items:center;text-align:left;border-radius:16px;border:1.5px solid #3C4A63;background:#0F1A2E;color:#D6DCE6;font:500 14px/1.35 Inter,sans-serif;cursor:pointer;transition:border-color .3s,background .3s,box-shadow .3s}#flow .fl-st svg{flex:none;color:#9AA6BA}#flow .fl-st u{flex:none;margin-left:auto;text-decoration:none;font:700 24px/1 Inter,sans-serif;color:#9AA6BA}#flow .fl-stt{flex:1;min-width:0;display:block}#flow .fl-stt b{font:800 14px/1.35 Inter,sans-serif;color:#fff}#flow .fl-stt em{font-style:normal}#flow .fl-st.on{border-color:#F5A524;background:#2A1E08;box-shadow:0 0 0 2px rgba(245,165,36,.35),0 8px 24px rgba(0,0,0,.4)}#flow .fl-st.on svg,#flow .fl-st.on u{color:#F5A524}#flow .fl-stt i{display:block;font:600 14px/1.35 Inter,sans-serif;font-style:normal;color:#fff}#flow .fl-stt i+i{color:#E9D6AE}#flow .fl-c2{position:fixed;left:-10000px;top:0;width:360px;margin:0}#flow .fl-c2 .fl-bk{display:none}#flow .fl-c2.fl-ov{left:0;right:0;bottom:0;width:auto;z-index:2147482000;background:#0B1220;padding:max(8px,env(safe-area-inset-top)) 14px calc(12px + env(safe-area-inset-bottom,0px));display:flex;flex-direction:column;align-items:center;overflow:auto}#flow .fl-c2.fl-ov .fl-bk{display:block;align-self:stretch;min-height:44px;margin:0 0 8px;border:0;background:none;color:#F5A524;font:700 16px/1 Inter,sans-serif;text-align:left;cursor:pointer}#flow .fl-c2.fl-ov .fl-fr{width:min(360px,100%)}#flow .fl-c2.fl-ov .fl-sc{height:calc(100vh - 190px);height:calc(100dvh - 190px);min-height:380px}}@media (min-width:760px){#flow .fl-st,#flow .fl-bk{display:none}}';
document.head.appendChild(css);
var sec=document.createElement('section');sec.className='s dk';sec.id='flow';
sec.innerHTML='<div class="fl-w"><p class="fl-eb">Try it. Watch your phone.</p><h2>Tap the card. Watch your phone light up.</h2>'+
'<p class="fl-p">Press play, tick a box, share it. ClaimTract tells you the moment a homeowner raises a hand.</p>'+
'<p class="fl-q">Would you rather find out tomorrow, or while they are still there?</p>'+
'<div class="fl-ph2"><div class="fl-col fl-c1"><button type="button" class="fl-st" id="flS" aria-label="Your phone. Tap to open the app."><svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="7" y="2.5" width="10" height="19" rx="2.4"/><path d="M11 18.5h2"/></svg><span class="fl-stt" id="flST"><b>Your phone.</b> <em>Waiting for someone to watch your video.</em></span><u aria-hidden="true">\u203A</u></button><div class="fl-fr"><div class="fl-sc"><iframe id="flC" title="The homeowner\'s card" allow="autoplay;clipboard-write;web-share"></iframe></div></div><p class="fl-cap">1. The homeowner. Press play, then tick a box.</p><div class="fl-bt"><button type="button" id="flJ">Jump to the boxes</button></div></div>'+
'<div class="fl-col fl-c2" id="flC2"><button type="button" class="fl-bk" id="flBK">\u2039 Back to the card</button><div class="fl-fr"><div class="fl-sc"><iframe id="flA" title="Your ClaimTract app" ></iframe><div class="fl-lock" id="flL"><div class="fl-clk"><b>9:41</b><span>Saturday</span></div><div class="fl-ns" id="flN"><p class="fl-wt" id="flW">Waiting for someone to watch your video.</p></div><button type="button" class="fl-op" id="flO">Open the app</button></div></div></div><p class="fl-cap">2. Your phone. It lights up the moment they do.</p><div class="fl-bt"><button type="button" id="flK">Lock screen</button><button type="button" id="flR">Start over</button></div></div></div></div>';
how.parentNode.insertBefore(sec,how.nextSibling);
var $=function(i){return document.getElementById(i)},fc=$('flC'),fa=$('flA'),lock=$('flL'),nl=$('flN');
var st={n:0,idx:-1,timers:[]},loadedA=false;
function aw(){try{return fa.contentWindow}catch(e){return null}}
function guard(w){if(!w||w.__flg)return;w.__flg=1;var d=w.document;
 w.open=function(){return null};try{Object.defineProperty(w.navigator,'share',{configurable:true,value:function(){return Promise.resolve()}})}catch(e){}
 try{w.navigator.sendBeacon=function(){return true}}catch(e){}
 var of=w.fetch&&w.fetch.bind(w);if(of)w.fetch=function(u,o){var m=String((o&&o.method)||(u&&u.method)||'GET').toUpperCase();if(m!=='GET'&&m!=='HEAD')return Promise.resolve(new w.Response(JSON.stringify({ok:false,preview:true}),{status:200,headers:{'Content-Type':'application/json'}}));return of(u,o)};
 var XO=w.XMLHttpRequest.prototype.open,XS=w.XMLHttpRequest.prototype.send;w.XMLHttpRequest.prototype.open=function(m){this.__m=String(m||'GET').toUpperCase();return XO.apply(this,arguments)};w.XMLHttpRequest.prototype.send=function(){if(this.__m&&this.__m!=='GET'&&this.__m!=='HEAD')return;return XS.apply(this,arguments)};
 d.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[href]');if(!a)return;var h=a.getAttribute('href')||'';if(/^#|^javascript:/i.test(h))return;var u;try{u=new URL(h,w.location.href)}catch(x){return}if(!/^https?:$/.test(u.protocol)||u.origin!==w.location.origin||a.target==='_blank'||!/^\/free\/app\//.test(u.pathname)){e.preventDefault();e.stopImmediatePropagation()}},true);
 d.addEventListener('submit',function(e){e.preventDefault()},true)}
function rename(w){try{var d=w.document;function fx(t){return t.replace(/Cedric Moore/g,'Sample Adjuster').replace(/\bCedric\b/g,'Sample')}function walk(n){if(n.nodeType===3){if(/Cedric/.test(n.nodeValue))n.nodeValue=fx(n.nodeValue);return}if(n.nodeType!==1||/^(SCRIPT|STYLE)$/.test(n.nodeName))return;for(var c=n.firstChild;c;c=c.nextSibling)walk(c)}walk(d.body);new w.MutationObserver(function(ms){ms.forEach(function(m){if(m.type==='characterData')walk(m.target);m.addedNodes.forEach(walk)})}).observe(d.body,{childList:true,subtree:true,characterData:true})}catch(e){}}var HAD=null;function load(){if(loadedA)return;loadedA=true;try{localStorage.setItem('ct_spl_done',String(Date.now()));HAD=sessionStorage.getItem('ct_sx_once');sessionStorage.setItem('ct_sx_once','1')}catch(e){}fc.src=CARD;fa.src=APP;fa.addEventListener('load',function(){setTimeout(function(){try{if(HAD!=='1')sessionStorage.removeItem('ct_sx_once')}catch(e){}},5000);var w=aw(),n=0,iv=setInterval(function(){n++;if(w&&w.__ct&&w.__ct.go||n>80){clearInterval(iv);guard(w);rename(w)}},100)})}
if('IntersectionObserver' in window){var io=new IntersectionObserver(function(es){if(es.some(function(e){return e.isIntersecting})){load();io.disconnect()}},{rootMargin:'700px 0px'});io.observe(sec)}else load();
/* ---------- the adjuster's phone in miniature (mobile): lights up with the same events that drive the lock screen ---------- */
var STR={L:[]};
function stripPush(t,b){var el=$('flS'),tx=$('flST');if(!el||!tx)return;var line=String(t||'').slice(0,60);if(STR.L.length&&STR.L[0]===line)return;STR.L=[line].concat(STR.L.filter(function(x){return x!==line})).slice(0,3);
 tx.innerHTML='<b>Your phone.</b> '+STR.L.map(function(x){return'<i>'+esc(x)+'</i>'}).join('');el.classList.add('on');el.setAttribute('aria-label','Your phone, '+STR.L.length+' alert'+(STR.L.length>1?'s':'')+'. Tap to open the app.')}
function stripReset(){STR.L=[];var el=$('flS'),tx=$('flST');if(!el||!tx)return;el.classList.remove('on');tx.innerHTML='<b>Your phone.</b> <em>Waiting for someone to watch your video.</em>';el.setAttribute('aria-label','Your phone. Tap to open the app.')}
var c2=$('flC2'),sbody=null;
function ovOpen(){if(!c2||c2.classList.contains('fl-ov'))return;c2.classList.add('fl-ov');sbody=document.body.style.overflow;document.body.style.overflow='hidden';try{c2.scrollTop=0}catch(e){}}
function ovClose(){if(!c2||!c2.classList.contains('fl-ov'))return;c2.classList.remove('fl-ov');document.body.style.overflow=sbody||'';try{$('flS').focus()}catch(e){}}
$('flS').onclick=ovOpen;$('flBK').onclick=ovClose;
document.addEventListener('keydown',function(e){if(e.key==='Escape')ovClose()});
window.addEventListener('resize',function(){if(window.innerWidth>=760)ovClose()});
(function(){/* keep the strip clear of a fixed site header, if one shows at the top */var t=0;function fix(){var h=0;[].forEach.call(document.querySelectorAll('body > *'),function(e){if(e===sec||e.contains(sec))return;var s=getComputedStyle(e);if((s.position==='fixed'||s.position==='sticky')&&e.id!=='flow'){var r=e.getBoundingClientRect();if(r.top<=2&&r.height>20&&r.height<140&&r.width>window.innerWidth*.5)h=Math.max(h,r.bottom)}});sec.style.setProperty('--fl-top',(Math.round(h)+8)+'px')}fix();window.addEventListener('resize',fix);setInterval(fix,2000)})();
/* share on the real card: the card's own Share button, its share list, or the phone's share sheet */
var SHN=/^(\u2197\s*)?(share|facebook|x|whatsapp|messenger|linkedin|nextdoor|reddit|pinterest|telegram|threads|email|text|copy link|copy)$/i,shT=0;
function shared(){var n=Date.now();if(n-shT<2500)return;shT=n;adv(1);notify('Someone shared your card','A neighbor may see it next.','',null,function(){openLive(-1)},null)}
function hookCard(){try{var cw=fc.contentWindow,cd=cw.document;if(!cd||cd.__flsh||!cd.body)return;cd.__flsh=1;
 try{var ns=cw.navigator.share;if(ns&&!ns.__fl){var o2=ns.bind(cw.navigator);var w2=function(){shared();return o2.apply(null,arguments)};w2.__fl=1;Object.defineProperty(cw.navigator,'share',{configurable:true,value:w2})}}catch(e){}
 cd.addEventListener('click',function(e){var t=e.target.closest&&e.target.closest('button,a');if(!t)return;var tx=(t.textContent||'').replace(/\s+/g,' ').trim();if(SHN.test(tx)||/cth-shi/.test(t.className||''))shared()},true)}catch(e){}}
fc.addEventListener('load',function(){hookCard();setTimeout(hookCard,800)});
function esc(x){return String(x).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function nOn(k){try{var o=JSON.parse(localStorage.getItem('ct_nsw_demo_f')||'null');return !o||!o.on||o.on.indexOf(k)>=0}catch(e){return true}}
function lvOf(k){try{return aw().ctLiveTab.nLv(k)}catch(e){return 'w'}}
var GKS={watch:1,typing:1,photos:1},GTS={watch:['People are watching','Your Attention video is playing.'],typing:['People are typing','Nothing to do.'],photos:['People sent photos','Tap to look.']};
function pid(){return st.idx>=0?'s'+st.idx:'D'}
function notify(title,body,tap,thumbs,go,kind,gi,who,nid){if(kind&&!nOn(kind))return;var w=$('flW');if(w)w.remove();stripPush(title,body);
 var flowOwn=!gi;
 if(kind&&flowOwn&&!/^(talking|other)$/.test(kind)){try{gi=aw().ctLiveTab.note(kind,nid||pid(),who||'Someone',title,body)}catch(e){}}
 var K=gi&&gi.k||null,lv=gi?gi.lv:(kind?lvOf(kind):'w'),n=gi?gi.n:1,grp=K&&n>1,ttl=grp?GTS[K][0]:title,bd=grp?GTS[K][1]:body,showing=!lock.classList.contains('fl-off');
 var ex=K?nl.querySelector('.fl-n[data-g="'+K+'"]'):null;
 function open(){var s=null;if(K){try{s=aw().ctLiveTab.stage(K)}catch(e){}}if(s&&s.n>1){unlock();try{aw().ctLiveTab.group(K)}catch(e){}return}if(kind==='talking'||kind==='name')adv(3);if(kind==='photos')adv(4);go&&go();unlock()}
 if(ex){ex.className='fl-n lv-'+lv;ex.querySelector('em').textContent=ttl;ex.querySelector('span').textContent=bd;var bg=ex.querySelector('.fl-bd');if(grp){if(!bg){bg=document.createElement('s');bg.className='fl-bd';ex.appendChild(bg)}bg.textContent=n}else if(bg)bg.remove();ex.onclick=open;nl.insertBefore(ex,nl.firstChild)}
 else{var b=document.createElement('button');b.type='button';b.className='fl-n lv-'+lv;if(K)b.setAttribute('data-g',K);
  b.innerHTML='<img class="fl-ic" src="/assets/app-192.png" alt=""><div style="flex:1;min-width:0"><b><em style="font-style:normal">'+esc(ttl)+'</em><i>now</i></b><span>'+esc(bd)+'</span>'+(thumbs?'<div class="fl-th">'+thumbs.map(function(u){return'<img src="'+esc(u)+'" alt="">'}).join('')+'</div>':'')+(tap?'<u>'+esc(tap)+'</u>':'')+'</div>'+(grp?'<s class="fl-bd">'+n+'</s>':'');
  b.onclick=open;nl.insertBefore(b,nl.firstChild)}
 if(showing){try{aw().ctLiveTab.snd(lv)}catch(e){}}else{try{aw().ctLiveTab.banner(title,body,nid||null,kind,who,nid||pid(),gi?1:2)}catch(e){}}}
/* the lock list follows the live head counts: a stage that empties quietly disappears, a stage of one shows that person's own line */
function syncGroups(){var w=aw();if(!w||!w.ctLiveTab||!w.ctLiveTab.stage)return;Object.keys(GKS).forEach(function(K){var el=nl.querySelector('.fl-n[data-g="'+K+'"]');if(!el)return;var s=w.ctLiveTab.stage(K),bg=el.querySelector('.fl-bd');if(!s.n){el.remove();return}
 if(s.n===1){el.querySelector('em').textContent=s.mem[0].a||el.querySelector('em').textContent;el.querySelector('span').textContent=s.mem[0].b||el.querySelector('span').textContent;if(bg)bg.remove()}
 else{el.querySelector('em').textContent=GTS[K][0];el.querySelector('span').textContent=GTS[K][1];if(!bg){bg=document.createElement('s');bg.className='fl-bd';el.appendChild(bg)}bg.textContent=s.n}})}
function lockHook(a,b,id,kind,gi){if(lock.classList.contains('fl-off'))return false;notify(a,b,'',null,function(){try{aw().ctLiveTab.open(id)}catch(e){}},kind,gi||null);return true}
setInterval(function(){var w=aw();if(w&&w.ctLiveTab&&w.ctLockNotify!==lockHook)w.ctLockNotify=lockHook;syncGroups()},200);
function unlock(){lock.classList.add('fl-off')}function relock(){lock.classList.remove('fl-off')}
function later(f,ms){st.timers.push(setTimeout(f,ms))}
function openLive(i){var w=aw();try{w.ctLiveTab.open(i<0?null:'s'+i)}catch(e){try{w.__ct.go('messages')}catch(x){}}}
function mkConv(msgs,name,topic,cb){var n=0;(function tryit(){var w=aw();if(w&&w.__lcPool&&w.__lcS&&w.ctLiveTab){var P=w.__lcPool;
  P.push({n:name,c:'Jacksonville',t:topic,s:'Sent 2 photos',k:'#E07A1F',asst:'Your assistant',m:msgs});var i=P.length-1;try{w.__lcS.rows.unshift({i:i,a:0})}catch(e){}
  w.ctLiveSay=function(t,cid){if(cid&&cid!=='s'+i)return;try{fc.contentWindow.postMessage({ctflow:'adjuster',text:t},location.origin)}catch(e){}};w.ctLiveTimes=function(sl,cid,by,win,bk){if(cid&&cid!=='s'+i)return false;try{fc.contentWindow.postMessage({ctflow:'times',slots:sl,by:by||'',win:!!win,bk:!!bk},location.origin)}catch(e){}autoOn(bk?5:by?2:1);return true};w.ctLiveCall=function(cid){if(cid!=='s'+i)return false;try{fc.contentWindow.postMessage({ctflow:'callme'},location.origin)}catch(e){}autoOn(3);return true};w.ctLiveEsther=function(t,sl,cid,win){if(cid!=='s'+i)return false;try{fc.contentWindow.postMessage({ctflow:'esther',text:t,slots:sl,win:!!win},location.origin)}catch(e){}if(sl&&sl.length)autoOn(4);return true};w.ctLiveBooked=function(cid){if(cid==='s'+i)st.autoStep=-1};cb(i);return}
  if(++n<50)setTimeout(tryit,200)})()}
/* the run plays itself after Send times: the sample homeowner taps None once, then negotiates by typing, then picks. A visitor who taps or types on the card takes over. */
st.autoStep=0;st.exp=0;st.at=[];
function autoStop(){st.autoStep=-1;st.at.forEach(clearTimeout);st.at=[]}
function autoOp(op,text,ms){st.at.push(setTimeout(function(){if(st.autoStep<0)return;st.exp++;try{fc.contentWindow.postMessage({ctflow:'auto',op:op,text:text||''},location.origin)}catch(e){}},ms))}
function autoOn(k){if(st.autoStep<0)return;if(k===1&&st.autoStep===0){st.autoStep=1;autoOp('none','',3800)}
 else if(k===2&&st.autoStep===1){st.autoStep=2;autoOp('none','',4200)}
 else if(k===3&&st.autoStep===2){st.autoStep=3;autoOp('say','Thursday afternoon?',4600)}
 else if(k===4&&st.autoStep===3){st.autoStep=4;autoOp('tap','',3800)}
 else if(k===5&&st.autoStep===0){st.autoStep=4;autoOp('tap','',3800)}}
function reset(){try{localStorage.removeItem("ct_attn_seen")}catch(e){}try{sessionStorage.removeItem("ct_attn_seen")}catch(e){}st.autoStep=0;st.exp=0;(st.at||[]).forEach(clearTimeout);st.at=[];st.timers.forEach(clearTimeout);st.timers=[];st.n=0;st.arr=0;st.idx=-1;st.buf=[];st.label='';st.mk=0;nl.innerHTML='<p class="fl-wt" id="flW">Waiting for someone to watch your video.</p>';relock();stripReset();ovClose();loadedA=false;fc.src='about:blank';fa.src='about:blank';load()}
window.addEventListener('message',function(e){if(e.origin!==location.origin||!e.data||!e.data.ctflow)return;var m=e.data;
 if(m.ctflow==='sampleend'){alexToast(m.tr)}
 if(m.ctflow==='play'){adv(0)}
 if(m.ctflow==='play'&&st.n<1){st.n=1;notify('Someone is watching','Your Attention Homeowner video is playing.','',null,function(){openLive(-1)},'watch')}
 if((m.ctflow==='time')||(m.ctflow==='chat'&&m.role==='h')){if(st.exp>0)st.exp--;else if(st.autoStep>0)autoStop()}
 if(m.ctflow==='typing'&&st.idx>=0){var wt=aw();try{wt.ctLiveTab.typing(st.idx)}catch(e){}}
 if(m.ctflow==='pick'){adv(1)}
 if(m.ctflow==='pick'&&st.n<2){st.n=2;st.label=String(m.label||'a box');notify('Someone chose a box',st.label,'',null,function(){openLive(-1)},'box')}
 var w=aw();
 if(m.ctflow==='chat'){adv(2);
  if(st.idx<0){st.buf=st.buf||[];st.buf.push(m);if(m.role==='h'&&!st.mk&&st.buf.some(function(x){return x.role==='a'})){st.mk=1;var nm=String(m.text||'Sample').split(/\s+/)[0].slice(0,20)||'Sample',ms=st.buf.map(function(x){return[x.role==='h'?'h':'a',String(x.text||'')]}),tp=String((st.buf[0]||{}).text||st.label||'').replace(/\.\s*/g,' ').trim().toLowerCase().slice(0,60);
    mkConv(ms,nm,tp,function(i){st.idx=i;st.n=3;try{w.ctLiveTab.rename('D','s'+i,nm)}catch(e){}notify('Name: '+nm,'Your assistant has it.','Tap to open',null,function(){openLive(i)},'name',null,nm,'s'+i);setTimeout(function(){try{w.ctLiveTab.binderSaved('s'+i)}catch(e){}},4500)})}}
  else if(w&&w.ctLiveTab&&(m.role==='h'||!w.ctLiveTab.joined(st.idx))){w.ctLiveTab.push(st.idx,[m.role==='h'?'h':'a',String(m.text||'')])}}
 if(m.ctflow==='time'&&st.idx>=0&&w&&w.ctLiveTab){if(m.none)w.ctLiveTab.timesNone(st.idx);else if(m.slot)w.ctLiveTab.timeChosen(st.idx,m.slot)}
 if(m.ctflow==='photos'&&st.idx>=0&&w&&w.ctLiveTab){var ph=m.urls||[];w.ctLiveTab.push(st.idx,['p','Sent '+ph.length+' photos',ph]);notify('Someone uploaded '+ph.length+' photos','Your assistant has them.','Tap to view the photos',ph,function(){openLive(st.idx)},'photos',null,'Someone','s'+st.idx)}});

/* ---------- red arrows: one at a time, what to tap next (founder, Dec 19) ---------- */
var ARS=[0,1].map(function(k){var d=document.createElement('div');d.className='fl-ar';d.setAttribute('aria-hidden','true');d.innerHTML='<svg viewBox="0 0 30 30"><path d="M15 2 27 17h-8v11H11V17H3z" fill="#E11D2E" stroke="#fff" stroke-width="2" stroke-linejoin="round"/></svg>';($(k?'flA':'flC').parentNode).appendChild(d);return d});
var ROT={up:0,right:90,down:180,left:270};st.arr=0;
function adv(k){if(st.arr<=k)st.arr=k+1}
function cdoc(){try{return fc.contentDocument}catch(e){return null}}function adoc(){try{return fa.contentDocument}catch(e){return null}}
function vis(el){if(!el)return null;var r=el.getBoundingClientRect();return r.width>4&&r.height>4?r:null}
function fromFrame(fr,el){var r=vis(el);if(!r)return null;var f=fr.getBoundingClientRect();return{left:f.left+r.left,right:f.left+r.right,top:f.top+r.top,bottom:f.top+r.bottom,width:r.width,height:r.height}}
function noticeEl(t){if(lock.classList.contains('fl-off'))return null;var L=[].slice.call(nl.querySelectorAll('.fl-n')).filter(function(b){return b.textContent.indexOf(t)>-1}),e=L[0]||null;if(e){var nr=nl.getBoundingClientRect(),er=e.getBoundingClientRect();if(er.top<nr.top||er.bottom>nr.bottom){nl.scrollTop+=er.top-nr.top-4;return null}}return e}
/* each step returns {w:0|1 (card or app side), x,y: where the tip points (viewport), d: direction} or null */
function tgt(k){var c=cdoc(),a=adoc(),r;
 if(k===0&&c){r=fromFrame(fc,c.querySelector('.cth-wv'));var v=c.querySelector('.cth-wv video');if(r&&v&&v.paused&&v.currentTime<1)return{w:0,x:r.left+r.width*.9,y:r.top+r.height*.72-26,d:'down'}}
 if(k===1&&c){var lis=[].slice.call(c.querySelectorAll('ul.cta-list li')),vh=c.defaultView.innerHeight,pick=null,any=lis.length>0,i,q,t;
  for(i=0;i<lis.length&&!pick;i++){q=lis[i].getBoundingClientRect();if(q.height<4||q.top<0||q.bottom>vh)continue;if(lis[i].querySelector('input:checked,.on,.cta-on'))continue;t=c.elementFromPoint(q.right-40,q.top+q.height/2);if(t&&lis[i].contains(t))pick=lis[i]}
  if(pick){r=fromFrame(fc,pick);if(r)return{w:0,x:r.right-24,y:r.top+r.height/2,d:'left'}}
  if(any){var f=fc.getBoundingClientRect();return{w:0,x:f.left+f.width/2,y:f.bottom-70,d:'up'}}}
 if(k===2&&c){r=fromFrame(fc,c.querySelector('.cta-alex'));if(r)return{w:0,x:r.left+r.width*.8,y:r.top-2,d:'down'}}
 if(k===3){var n=noticeEl('Name: ');r=vis(n);if(r)return{w:1,x:r.left+r.width/2,y:r.top-4,d:'down'}}
 if(k===4){var n2=noticeEl('uploaded');r=vis(n2);if(r)return{w:1,x:r.left+r.width/2,y:r.top-4,d:'down'}}
 if(k===5&&a){var im=a.querySelectorAll('.ltph img');r=fromFrame(fa,im[im.length-1]);if(r&&lock.classList.contains('fl-off'))return{w:1,x:r.right+6,y:r.top+r.height/2,d:'left'}}
 if(k===6&&a){r=fromFrame(fa,a.querySelector('[data-ltjoin]'));if(r&&lock.classList.contains('fl-off'))return{w:1,x:r.right-52,y:r.top+r.height/2,d:'left'}}
 return null}
function arrowTick(){var a=adoc(),w=aw();
 if(a&&a.getElementById('ctlbx')&&st.arr<=5){adv(5);imagine()}
 try{if(st.idx>=0&&w&&w.ctLiveTab&&w.ctLiveTab.joined(st.idx))adv(6)}catch(e){}
 var hit=null,k;for(k=st.arr;k<=6;k++){hit=tgt(k);if(hit)break}
 ARS.forEach(function(el){el.style.display='none'});
 if(a&&a.getElementById('ctlbx'))return;
 if(!hit||st.arr>6)return;
 if(a&&a.querySelector('.lthint'))return;var el=ARS[hit.w],cr=el.parentNode.getBoundingClientRect(),L=0,T=0;
 if(hit.d==='down'){L=hit.x-15;T=hit.y-30}else if(hit.d==='up'){L=hit.x-15;T=hit.y}else if(hit.d==='left'){L=hit.x;T=hit.y-15}else{L=hit.x-30;T=hit.y-15}
 L-=cr.left;T-=cr.top;if(L<2||T<2||L>cr.width-32||T>cr.height-32)return;
 el.style.left=L+'px';el.style.top=T+'px';el.style.transform='rotate('+ROT[hit.d]+'deg)';el.style.display='block'}
setInterval(arrowTick,250);

/* ---------- Alex's 'imagine' line (she speaks to the adjuster), lower right of the page, once per visit ---------- */
var IMG_LINE=['Now imagine this.','What would your business look like if every claim started like this?','It\u2019s a dollar to try.'];
function imagine(){try{if(sessionStorage.getItem('ct_flow_imagine'))return;sessionStorage.setItem('ct_flow_imagine','1')}catch(e){}
 fetch('/assets/alex/imagine.mp3',{method:'HEAD'}).then(function(r){return r.ok&&/audio/.test(r.headers.get('content-type')||'')}).catch(function(){return false}).then(function(has){
  var t=document.createElement('div');t.className='fl-im';t.setAttribute('role','status');t.setAttribute('aria-label','Alex');
  t.innerHTML='<img src="/assets/alex-headshot.jpg" alt=""><div style="flex:1;min-width:0"><b>Alex</b><p></p></div><button type="button" class="fl-x" aria-label="Close">&times;</button>';
  document.body.appendChild(t);requestAnimationFrame(function(){t.classList.add('in')});
  var p=t.querySelector('p'),i=0,tm=0,au=null;function close(){clearTimeout(tm);try{au&&au.pause()}catch(e){}t.classList.remove('in');setTimeout(function(){t.remove()},320)}
  t.querySelector('.fl-x').onclick=close;
  function step(ms){if(!t.isConnected)return;p.textContent=IMG_LINE.slice(0,i+1).join(' ');i++;tm=setTimeout(i<IMG_LINE.length?function(){step(ms)}:close,i<IMG_LINE.length?ms:9000)}
  function ts(x){var m=/(?:(\d+):)?(\d+):(\d+)[.,](\d+)/.exec(x);return m?(+(m[1]||0))*3600+(+m[2])*60+(+m[3])+(+('0.'+m[4])):0}
  function cues(txt){var out=[];String(txt||'').split(/\r?\n\r?\n/).forEach(function(bl){var m=/([\d:.,]+)\s*-->\s*([\d:.,]+)[^\n]*\n([\s\S]+)/.exec(bl);if(m)out.push({s:ts(m[1]),e:ts(m[2]),t:m[3].replace(/\s*\n\s*/g,' ').trim()})});return out}
  if(has){fetch('/assets/alex/imagine.vtt').then(function(r){return r.ok?r.text():''}).catch(function(){return ''}).then(function(v){
   var cs=cues(v);au=new Audio('/assets/alex/imagine.mp3?v=1');
   if(cs.length){var k=-1;function show(n){if(n===k||!t.isConnected)return;k=n;p.textContent=cs.slice(0,n+1).map(function(c){return c.t}).join(' ')}
    au.ontimeupdate=function(){var c=au.currentTime,n=-1;cs.forEach(function(x,j){if(c>=x.s-0.05)n=j});if(n>=0)show(n)};
    au.onended=function(){show(cs.length-1);tm=setTimeout(close,6000)};show(0)}
   else{au.onloadedmetadata=function(){step(Math.max(1500,au.duration*1000/IMG_LINE.length))}}
   au.play().catch(function(){if(!cs.length)step(2300);else{show(0);tm=setTimeout(close,9000)}})})}
  else step(2300)})}
$('flO').onclick=unlock;$('flK').onclick=relock;$('flR').onclick=reset;
$('flJ').onclick=function(){try{var v=fc.contentWindow.document.querySelector('.cth-wv video');if(v){v.currentTime=21;v.play()}}catch(e){}};
})();

/* ---------- Alex toast: after the sample Esther chat ends (Tue 0315-B). X-only dismiss; audio only on tap. ---------- */
(function(){
var CLIP='/assets/toon/alex-meet.m4a',TX="I'm Alex, the front desk. Esther is your chief of staff. I'll take it from here.",el=null,au=null;
var css=document.createElement('style');css.textContent='.alt{position:fixed;left:50%;bottom:calc(14px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);z-index:2147483000;width:min(94vw,430px);box-sizing:border-box;display:flex;align-items:center;gap:10px;padding:12px 8px 12px 12px;background:#10161f;color:#fff;border-radius:18px;box-shadow:0 12px 40px rgba(0,0,0,.45);font:500 15px/1.35 Inter,system-ui,sans-serif}.alt img{width:44px;height:44px;border-radius:50%;object-fit:cover;flex:none}.alt p{margin:0;flex:1;min-width:0}.alt b{display:block;font-weight:800}.alt button{border:0;background:none;color:inherit;cursor:pointer;font:inherit}.alt .alt-go{flex:none;min-height:44px;padding:0 14px;border-radius:24px;background:#F5A524;color:#111;font-weight:800;font-size:15px}.alt .alt-ic{flex:none;width:44px;height:44px;display:none;align-items:center;justify-content:center}.alt .alt-ic.on{display:flex}.alt .alt-x{flex:none;width:44px;height:44px;display:flex;align-items:center;justify-content:center;opacity:.8}.alt svg{width:22px;height:22px}';document.head.appendChild(css);
window.alexToast=function(tr){if(el)return;el=document.createElement('div');el.className='alt';el.setAttribute('role','status');
 el.innerHTML='<img src="/assets/alex-headshot.jpg" alt=""><p><b>Alex</b>'+TX+'</p><button type="button" class="alt-ic" aria-label="Listen to Alex"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M16.5 8.5a5 5 0 0 1 0 7"/></svg></button><button type="button" class="alt-go">Meet Alex</button><button type="button" class="alt-x" aria-label="Close"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button>';
 document.body.appendChild(el);
 var ic=el.querySelector('.alt-ic');au=new Audio();au.preload='metadata';au.addEventListener('loadedmetadata',function(){ic.classList.add('on')});au.src=CLIP;
 ic.onclick=function(){try{au.currentTime=0;au.playbackRate=1.1;au.play()}catch(e){}};
 el.querySelector('.alt-x').onclick=function(){try{au.pause()}catch(e){}el.remove();el=null};
 el.querySelector('.alt-go').onclick=function(){try{au.pause()}catch(e){}el.remove();el=null;if(window.ctAlexHandoff)window.ctAlexHandoff(tr);else if(window.ctAlexOpen)window.ctAlexOpen()}};
})();
