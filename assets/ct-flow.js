/* "The share mechanics" section (founder, Dec 19). Two real phones side by side:
   left  = the real homeowner card (/cedric-moore/ in sample mode, embed=1), right = the real app (/free/app/ in sample mode) behind a lock screen.
   The card tells this page when the video starts and when a box is ticked (postMessage from ct-attn.js); the lock screen then shows the
   adjuster's notifications, and the real app's Messages > Live now holds a conversation that plays out on its own until the adjuster joins.
   Nothing is sent anywhere: the app frame is guarded the same way as the page's other app preview. */
(function(){
'use strict';
var how=document.getElementById('how');if(!how||document.getElementById('flow'))return;
var CARD='/cedric-moore/?fn=Sample&ln=Adjuster&ph=9045550142&city=Jacksonville&st=FL&lic=W123456&watch=video&embed=1',APP='/free/app/?demo=1';
var css=document.createElement('style');css.textContent=
'#flow{padding:56px 16px}#flow .fl-w{max-width:980px;margin:0 auto}#flow .fl-eb{font:800 13px/1.2 Inter,sans-serif;letter-spacing:.12em;text-transform:uppercase;color:#F5A524;margin:0 0 10px}'+
'#flow h2{font:800 30px/1.15 Inter,sans-serif;margin:0 0 12px;color:#fff}#flow .fl-p{font:500 16px/1.5 Inter,sans-serif;color:#D6DCE6;margin:0 0 8px;max-width:620px}#flow .fl-q{font:700 16px/1.45 Inter,sans-serif;color:#F5A524;margin:10px 0 26px;max-width:620px}'+
'#flow .fl-ph2{display:flex;flex-wrap:wrap;gap:28px 36px;justify-content:center;align-items:flex-start}#flow .fl-col{display:flex;flex-direction:column;align-items:center;gap:8px;width:min(360px,calc(100vw - 32px))}'+
'#flow .fl-cap{font:700 13px/1.3 Inter,sans-serif;color:#B8C2D2;margin:0;text-align:center}#flow .fl-fr{width:100%;box-sizing:border-box;padding:9px;border-radius:38px;background:#0B0B0D;box-shadow:0 24px 50px rgba(0,0,0,.4),inset 0 0 0 2px #3A3A3C}'+
'#flow .fl-sc{position:relative;overflow:hidden;border-radius:30px;background:#fff;height:min(640px,calc(100vh - 150px));min-height:520px}#flow .fl-sc iframe{position:absolute;inset:0;width:100%;height:100%;border:0;background:#fff}'+
'#flow .fl-lock{position:absolute;inset:0;z-index:5;display:flex;flex-direction:column;background:linear-gradient(165deg,#16243d,#0b1220 70%);color:#fff;transition:transform .5s cubic-bezier(.4,0,.2,1)}#flow .fl-lock.fl-off{transform:translateY(-104%);pointer-events:none}'+
'#flow .fl-clk{text-align:center;padding:34px 0 10px}#flow .fl-clk b{display:block;font:700 56px/1 Inter,sans-serif;letter-spacing:-.02em}#flow .fl-clk span{display:block;font:600 15px/1.4 Inter,sans-serif;color:#C5CFDF;margin-top:6px}'+
'#flow .fl-ns{flex:1;overflow:auto;padding:8px 10px;display:flex;flex-direction:column;gap:8px}#flow .fl-n{display:flex;gap:10px;text-align:left;width:100%;min-height:56px;border:0;border-radius:16px;padding:10px 12px;background:rgba(255,255,255,.94);color:#111;cursor:pointer;font-family:Inter,sans-serif;animation:flIn .45s ease both}'+
'@keyframes flIn{from{opacity:0;transform:translateY(-14px) scale(.97)}to{opacity:1;transform:none}}#flow .fl-n img.fl-ic{flex:none;width:36px;height:36px;border-radius:9px}'+
'#flow .fl-n b{display:flex;justify-content:space-between;gap:8px;font:700 14px/1.3 Inter,sans-serif}#flow .fl-n b i{font:500 13px/1.3 Inter,sans-serif;color:#667;font-style:normal;flex:none}#flow .fl-n span{display:block;font:500 14px/1.35 Inter,sans-serif;color:#222;margin-top:1px}#flow .fl-n u{display:block;font:700 13px/1.4 Inter,sans-serif;color:#0E7C5A;text-decoration:none;margin-top:3px}'+
'#flow .fl-th{display:flex;gap:6px;margin-top:6px}#flow .fl-th img{width:56px;height:56px;border-radius:8px;object-fit:cover}#flow .fl-wt{margin:auto;text-align:center;font:600 14px/1.45 Inter,sans-serif;color:#B8C2D2;padding:0 24px}'+
'#flow .fl-op{margin:6px 10px 12px;min-height:44px;border:0;border-radius:22px;background:rgba(255,255,255,.16);color:#fff;font:700 14px/1 Inter,sans-serif;cursor:pointer}'+
'#flow .fl-bt{display:flex;gap:8px;flex-wrap:wrap;justify-content:center}#flow .fl-bt button{min-height:40px;padding:0 14px;border-radius:20px;border:1.5px solid #3C4A63;background:transparent;color:#E6ECF5;font:700 13px/1 Inter,sans-serif;cursor:pointer}#flow .fl-bt button:hover{border-color:#F5A524;color:#F5A524}'+
'@media (max-width:700px){#flow h2{font-size:26px}#flow .fl-fr{padding:0;background:none;box-shadow:none;border-radius:0}#flow .fl-sc{border-radius:18px;border:1.5px solid #3C4A63;box-sizing:border-box}#flow .fl-col{width:min(360px,calc(100vw - 32px))}}';
document.head.appendChild(css);
var sec=document.createElement('section');sec.className='s dk';sec.id='flow';
sec.innerHTML='<div class="fl-w"><p class="fl-eb">The share mechanics</p><h2>Someone watches. Your phone tells you.</h2>'+
'<p class="fl-p">Every article is a door. Every box a homeowner ticks is a conversation, and every share sends your assistant out to bring one back.</p>'+
'<p class="fl-q">Would you rather find out tomorrow, or while they are still there?</p>'+
'<div class="fl-ph2"><div class="fl-col"><div class="fl-fr"><div class="fl-sc"><iframe id="flC" title="The homeowner\'s card" allow="autoplay;clipboard-write;web-share"></iframe></div></div><p class="fl-cap">1. The homeowner. Press play, then tick a box.</p><div class="fl-bt"><button type="button" id="flJ">Jump to the boxes</button></div></div>'+
'<div class="fl-col"><div class="fl-fr"><div class="fl-sc"><iframe id="flA" title="Your ClaimTract app" ></iframe><div class="fl-lock" id="flL"><div class="fl-clk"><b>9:41</b><span>Saturday</span></div><div class="fl-ns" id="flN"><p class="fl-wt" id="flW">Waiting for someone to watch your video.</p></div><button type="button" class="fl-op" id="flO">Open the app</button></div></div></div><p class="fl-cap">2. You. This is the real app. Tap in any time.</p><div class="fl-bt"><button type="button" id="flK">Lock screen</button><button type="button" id="flR">Start over</button></div></div></div></div>';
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
var HAD=null;function load(){if(loadedA)return;loadedA=true;try{localStorage.setItem('ct_spl_done',String(Date.now()));HAD=sessionStorage.getItem('ct_sx_once');sessionStorage.setItem('ct_sx_once','1')}catch(e){}fc.src=CARD;fa.src=APP;fa.addEventListener('load',function(){setTimeout(function(){try{if(HAD!=='1')sessionStorage.removeItem('ct_sx_once')}catch(e){}},5000);var w=aw(),n=0,iv=setInterval(function(){n++;if(w&&w.__ct&&w.__ct.go||n>80){clearInterval(iv);guard(w)}},100)})}
if('IntersectionObserver' in window){var io=new IntersectionObserver(function(es){if(es.some(function(e){return e.isIntersecting})){load();io.disconnect()}},{rootMargin:'700px 0px'});io.observe(sec)}else load();
function esc(x){return String(x).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function notify(title,body,tap,thumbs,go){var w=$('flW');if(w)w.remove();var b=document.createElement('button');b.type='button';b.className='fl-n';
 b.innerHTML='<img class="fl-ic" src="/assets/app-192.png" alt=""><div style="flex:1;min-width:0"><b><em style="font-style:normal">'+esc(title)+'</em><i>now</i></b><span>'+esc(body)+'</span>'+(thumbs?'<div class="fl-th">'+thumbs.map(function(u){return'<img src="'+esc(u)+'" alt="">'}).join('')+'</div>':'')+(tap?'<u>'+esc(tap)+'</u>':'')+'</div>';
 b.onclick=function(){go&&go();unlock()};nl.insertBefore(b,nl.firstChild)}
function unlock(){lock.classList.add('fl-off')}function relock(){lock.classList.remove('fl-off')}
function later(f,ms){st.timers.push(setTimeout(f,ms))}
function openLive(i){var w=aw();try{w.ctLiveTab.open(i<0?null:'s'+i)}catch(e){try{w.__ct.go('messages')}catch(x){}}}
function mkConv(msgs,name,topic,cb){var n=0;(function tryit(){var w=aw();if(w&&w.__lcPool&&w.__lcS&&w.ctLiveTab){var P=w.__lcPool;
  P.push({n:name,c:'Jacksonville',t:topic,s:'Sent 2 photos',k:'#E07A1F',asst:'Alex',m:msgs});var i=P.length-1;try{w.__lcS.rows.unshift({i:i,a:0})}catch(e){}
  w.ctLiveSay=function(t){try{fc.contentWindow.postMessage({ctflow:'adjuster',text:t},location.origin)}catch(e){}};cb(i);return}
  if(++n<50)setTimeout(tryit,200)})()}
function reset(){st.timers.forEach(clearTimeout);st.timers=[];st.n=0;st.idx=-1;st.buf=[];st.label='';st.mk=0;nl.innerHTML='<p class="fl-wt" id="flW">Waiting for someone to watch your video.</p>';relock();loadedA=false;fc.src='about:blank';fa.src='about:blank';load()}
window.addEventListener('message',function(e){if(e.origin!==location.origin||!e.data||!e.data.ctflow)return;var m=e.data;
 if(m.ctflow==='play'&&st.n<1){st.n=1;notify('Someone is watching','Your Attention Homeowner video is playing.','',null,function(){openLive(-1)})}
 if(m.ctflow==='pick'&&st.n<2){st.n=2;st.label=String(m.label||'a box');notify('Someone chose a box',st.label,'',null,function(){openLive(-1)})}
 var w=aw();
 if(m.ctflow==='chat'){
  if(st.idx<0){st.buf=st.buf||[];st.buf.push(m);if(m.role==='h'&&!st.mk&&st.buf.some(function(x){return x.role==='a'})){st.mk=1;var nm=String(m.text||'Sample').split(/\s+/)[0].slice(0,20)||'Sample',ms=st.buf.map(function(x){return[x.role==='h'?'h':'a',String(x.text||'')]}),tp=String((st.buf[0]||{}).text||st.label||'').replace(/\.\s*/g,' ').trim().toLowerCase().slice(0,60);
    mkConv(ms,nm,tp,function(i){st.idx=i;st.n=3;notify('Sample is speaking with your assistant','Your assistant is talking with '+nm+' now.','Tap to monitor',null,function(){openLive(i)})})}}
  else if(w&&w.ctLiveTab&&(m.role==='h'||!w.ctLiveTab.joined(st.idx))){w.ctLiveTab.push(st.idx,[m.role==='h'?'h':'a',String(m.text||'')])}}
 if(m.ctflow==='photos'&&st.idx>=0&&w&&w.ctLiveTab){var ph=m.urls||[];w.ctLiveTab.push(st.idx,['p','Sent '+ph.length+' photos',ph]);notify('Sample uploaded '+ph.length+' photos','Sample sent photos to your assistant.','Tap to view the photos',ph,function(){openLive(st.idx)})}});
$('flO').onclick=unlock;$('flK').onclick=relock;$('flR').onclick=reset;
$('flJ').onclick=function(){try{var v=fc.contentWindow.document.querySelector('.cth-wv video');if(v){v.currentTime=21;v.play()}}catch(e){}};
})();
