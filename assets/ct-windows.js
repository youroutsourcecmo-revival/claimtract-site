/* Sample Adjuster back office, desktop Full view only (Dec 19): every sheet and conversation opens as a floating window you can drag, resize, stack and close. Below 900px wide nothing changes. One small script; it adopts the existing sheets, it does not rewrite them. */
(function(){
if(!/^\/backoffice\/sampleadjuster/.test(location.pathname))return;
try{if(window.top!==window.self)return}catch(e){return}
var H=document.documentElement,MQ=matchMedia('(min-width:900px)'),SK='ct_win_pos',Z=120,N=0,POS={},W=[],tapT=0;
try{POS=JSON.parse(localStorage.getItem(SK)||'{}')||{}}catch(e){POS={}}
function on(){return MQ.matches&&H.classList.contains('ctfull')}
function save(){try{localStorage.setItem(SK,JSON.stringify(POS))}catch(e){}}
function clamp(w,l,t,wd,ht){var vw=innerWidth,vh=innerHeight;wd=Math.max(Math.min(320,vw-16),Math.min(wd,vw-16));ht=Math.max(Math.min(w&&w.mn?44:(w&&w.fit?120:400),vh-16),Math.min(ht,vh-16));l=Math.min(Math.max(8,l),vw-wd-(vw>=760?56:8));t=Math.min(Math.max(8,t),vh-ht-8);return{l:l,t:t,w:wd,h:ht}}
function put(w,r){r=clamp(w,r.l,r.t,r.w,r.h);w.r=r;var s=w.p.style;[['left',r.l],['top',r.t],['width',r.w],['height',r.h]].forEach(function(a){s.setProperty(a[0],Math.round(a[1])+'px','important')})}
function front(w){w.p.style.setProperty('z-index',String(++Z),'important')}
function slug(t){return (t||'window').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,40)||'window'}
function mkWin(p,kind,title,closeFn,handle,own){
 var w={p:p,kind:kind,close:closeFn,own:own};W.push(w);p.classList.add('ctwp');
 var h=handle;
 if(!h){h=document.createElement('div');h.className='ctwh ctwmine';h.innerHTML='<b></b><button type="button" class="ctwx" aria-label="Close window">&times;</button>';h.querySelector('b').textContent=title;p.insertBefore(h,p.firstChild);h.querySelector('.ctwx').addEventListener('click',function(e){e.stopPropagation();closeFn()})}
 h.classList.add('ctwh');w.h=h;
 var rz=document.createElement('div');rz.className='ctwr';rz.setAttribute('aria-label','Resize window');rz.title='Resize';p.appendChild(rz);
 var sv=POS[kind],c=N++%8,vw=innerWidth,vh=innerHeight,L=Math.min((parseInt(getComputedStyle(H).getPropertyValue('--ctcw'))||430)+40+c*28,vw-360),def={l:L,t:70+c*28,w:Math.min(460,vw-L-60),h:Math.min(660,vh-70-c*28-100)};
 put(w,sv?{l:sv.l,t:sv.t,w:sv.w,h:sv.h}:def);front(w);
 p.addEventListener('pointerdown',function(){front(w)},true);
 function drag(e,mode){if(e.button!==undefined&&e.button!==0)return;if(mode==='m'&&e.target.closest('button,a,input,select,textarea'))return;e.preventDefault();front(w);var r0=w.r,x0=e.clientX,y0=e.clientY,tg=e.currentTarget;try{tg.setPointerCapture(e.pointerId)}catch(x){}
  function mv(ev){var dx=ev.clientX-x0,dy=ev.clientY-y0;put(w,mode==='m'?{l:r0.l+dx,t:r0.t+dy,w:r0.w,h:r0.h}:{l:r0.l,t:r0.t,w:r0.w+dx,h:r0.h+dy})}
  function up(){tg.removeEventListener('pointermove',mv);tg.removeEventListener('pointerup',up);tg.removeEventListener('pointercancel',up);POS[kind]=w.r;save()}
  tg.addEventListener('pointermove',mv);tg.addEventListener('pointerup',up);tg.addEventListener('pointercancel',up)}
 h.addEventListener('pointerdown',function(e){drag(e,'m')});rz.addEventListener('pointerdown',function(e){drag(e,'r')});
 return w}
function drop(w){var i=W.indexOf(w);if(i>=0)W.splice(i,1)}
/* adopt a sheet that has a dim backdrop (.ssh / .avsh) */
function adoptSheet(el){
 if(el.__ctw||!on())return;var b=el.querySelector(':scope>.b');if(!b)return;el.__ctw=1;
 var t=(b.querySelector('.t')||{}).textContent||'Window';t=t.replace(/\s+/g,' ').trim().slice(0,40);
 var home=el.parentNode;if(el.parentNode!==document.body)document.body.appendChild(el);
 el.classList.add('ctwk');
 var w=mkWin(b,'s-'+slug(t),t,function(){el.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true}))},null,el);
 if(!POS['s-'+slug(t)]){w.fit=1;requestAnimationFrame(function(){b.style.removeProperty('height');var hh=b.scrollHeight;put(w,{l:w.r.l,t:w.r.t,w:w.r.w,h:Math.min(w.r.h,hh+2)})})}
 new MutationObserver(function(){if(!document.body.contains(el)){drop(w);this.disconnect()}}).observe(document.body,{childList:true,subtree:false})}
function adoptTysh(el){
 if(el.__ctw||!on())return;el.__ctw=1;var hd=el.querySelector('.hd'),x=el.querySelector('.x'),t=(el.querySelector('.hd b')||{}).textContent||'Message';
 var w=mkWin(el,'t-'+slug(t),t,function(){if(x)x.click();else el.remove()},hd,null);
 new MutationObserver(function(){if(!document.body.contains(el)){drop(w);this.disconnect()}}).observe(document.body,{childList:true,subtree:false})}
/* a whole-panel overlay that redraws itself (#shpv card preview, #ltcad settings sheets): wrap it in a window, leave it alone */
function adoptWrap(el,kind,title,closeFn){
 if(el.__ctw||!on())return;el.__ctw=1;
 var p=document.createElement('div');p.className='ctpw';document.body.appendChild(p);p.appendChild(el);el.classList.add('ctwin');
 var w=mkWin(p,kind,title,closeFn,null,null);
 new MutationObserver(function(){if(el.parentNode!==p||!document.body.contains(p)){this.disconnect();drop(w);if(p.parentNode)p.remove()}}).observe(p,{childList:true});
 new MutationObserver(function(){if(!document.body.contains(el)){this.disconnect();drop(w);p.remove()}}).observe(document.body,{childList:true,subtree:true})}
function btnClose(el,sel){return function(){var b=sel&&el.querySelector(sel);if(!b)[].some.call(el.querySelectorAll('button'),function(x){if(/^(close|back)$/i.test(x.textContent.trim())){b=x;return true}});if(b)b.click();else el.remove()}}
function scan(n){if(n.nodeType!==1)return;if(n.id==='tysh')adoptTysh(n);else if(n.id==='shpv')adoptWrap(n,'w-card',(function(){var t=((n.querySelector('.hx')||{}).textContent||'Card').split('\u00b7')[0].trim().toLowerCase();return t.replace(/(^|\s)(\w)/g,function(m,a,b){return a+b.toUpperCase()})})(),btnClose(n,'.xx'));else if(n.id==='ltcad')adoptWrap(n,'w-'+slug((n.querySelector('.ltcbh b')||{}).textContent||'sheet'),((n.querySelector('.ltcbh b')||{}).textContent||'Settings').slice(0,40),btnClose(n,'[data-cadx]'));else if(n.classList&&(n.classList.contains('ssh')||n.classList.contains('avsh')))adoptSheet(n);else if(n.querySelectorAll)[].forEach.call(n.querySelectorAll('.ssh,.avsh,#tysh,#shpv,#ltcad'),scan)}
/* a conversation opens as its own window: the same app, one conversation in it */
var TH={};
/* Dec 21: the other-side phones (ct-otherside.js) ask which conversation windows are open; the last one is the one in use, and its own window holds the live chat */
window.ctThreadWins=function(){return Object.keys(TH).filter(function(k){return TH[k]&&document.body.contains(TH[k].p)}).map(function(k){var f=TH[k].p.querySelector('iframe'),w=null;try{w=f&&f.contentWindow}catch(e){}return {id:k,win:w}})};
function openThreadWin(id){
 var ex=TH[id];if(ex&&document.body.contains(ex.p)){front(ex);return}
 var f=document.createElement('iframe');f.title='Conversation';f.setAttribute('allow','microphone; clipboard-write');
 var box=document.createElement('div');box.className='ctthw';box.appendChild(f);document.body.appendChild(box);
 var w=mkWin(box,'thread',(window.__ctMsg&&window.__ctMsg.name&&window.__ctMsg.name())||'Conversation',function(){box.remove();drop(w);delete TH[id]},null,null);TH[id]=w;
 f.src=location.pathname.replace(/[^\/]*$/,'')+'?stage=1&b=1213s';
 var iv=setInterval(function(){if(!document.body.contains(box)){clearInterval(iv);return}try{var c=f.contentWindow;if(c&&c.__ct&&c.__ct.cur&&c.__ct.cur()==='home'&&c.__ctMsg&&c.__ctMsg.openThread)c.__ctMsg.openThread(id)}catch(e){}},900);
 var n=0;(function ready(){var c=f.contentWindow;try{if(c&&c.__ct&&c.__ct.cur&&c.__ct.cur()&&c.__ctMsg){c.__ctMsg.openThread(id);try{var nm=c.__ctMsg.name&&c.__ctMsg.name();if(nm)w.h.querySelector('b').textContent=nm}catch(e){}return}}catch(e){}if(n++<80)setTimeout(ready,250)})()}
function hook(){var M=window.__ctMsg;if(!M||!M.openThread||M.openThread._cw)return;var o=M.openThread,g=function(id){if(on()&&Date.now()-tapT<2500&&id){openThreadWin(id);return}return o.apply(this,arguments)};g._cw=1;M.openThread=g}
setInterval(hook,700);
setInterval(function(){try{var c=window.__ct,M=window.__ctMsg;if(!c||!M||!on()||Date.now()-tapT>2500)return;if(c.cur()==='thread'){var id=M.cur&&M.cur();if(id){openThreadWin(id);tapT=0;if(c.back)c.back()}}}catch(e){}},250);
document.addEventListener('pointerdown',function(){tapT=Date.now()},true);

/* notifications stay toasts on desktop: they rise from the bottom into the dark area beside the phone column */
function lift(){var app=document.getElementById('app');if(!app)return;['toast','ltdrop'].forEach(function(id){var e=document.getElementById(id);if(!e)return;var to=on()?document.body:app;if(e.parentNode!==to)to.appendChild(e)})}
setInterval(lift,500);
function boot(){new MutationObserver(function(ms){ms.forEach(function(m){m.addedNodes.forEach(scan)})}).observe(document.body,{childList:true,subtree:true});[].forEach.call(document.querySelectorAll('.ssh,.avsh,#tysh,#shpv,#ltcad'),scan)}
if(document.body)boot();else document.addEventListener('DOMContentLoaded',boot);
function refit(){W.slice().forEach(function(w){if(!on()){try{w.close()}catch(e){}return}put(w,w.r)})}
addEventListener('resize',refit);if(MQ.addEventListener)MQ.addEventListener('change',refit);
new MutationObserver(function(){if(!on())refit()}).observe(H,{attributes:true,attributeFilter:['class']});
/* Dec 21: search results (and anything else that opens a screen) open it as a window on the workspace, in Full and in Phone frame view, with the phone visible or hidden. Phone widths still go to the phone. */
var SW={},SN={messages:'Front Desk',people:'Prospects',clients:'Clients',live:'Live now',mypage:'My website',share:'Share',qr:'QR code',doors:'Direct marketing',articles:'Articles',book:'Bookings',tools:'Homeowner tools',insights:"What's working",letters:'Text a homeowner',card:'Contact card',earn:'Referrals',plans:'Your system',logo:'Your logo',hours:'Working hours',edit:'Settings',asst:'Your assistant',found:'Get found on Google',activity:'Activity',photo:'Your photo',vids:'Your videos',setup:'Set up',inbox:'Inbox'};
function scOK(){return MQ.matches&&(H.classList.contains('ctfull')||H.classList.contains('ctframe'))}
function scBase(){return location.pathname.replace(/[^\/]*$/,'')+'?stage=1&b=1221r'+(new URLSearchParams(location.search).has('demo')?'&demo=1':'')}
function scKey(sp){return sp.k==='th'?'th-'+sp.v:sp.k==='su'?'su':(sp.k==='ms'||sp.k==='mf'||sp.v==='messages')?'messages':sp.v}
function scTitle(sp){return sp.k==='th'?'Conversation':sp.k==='mf'?(SN[sp.v]||'Front Desk'):sp.k==='ms'?'Front Desk':sp.k==='su'?'Set up':(SN[sp.v]||(sp.v||'Window').replace(/^./,function(c){return c.toUpperCase()}))}
function scAct(w,sp){var c=w.__ct,M=w.__ctMsg;if(!c)return;try{
 if(sp.k==='th'){if(M&&M.openThread){M.openThread(sp.v);try{var nm=M.name&&M.name();if(nm)return nm}catch(e){}}return}
 if(sp.k==='su'){if(w.__ctSetup)w.__ctSetup.open(sp.v);return}
 if(sp.k==='ms'||sp.k==='mf'||sp.v==='messages'){if(M&&M.clear)M.clear();c.go('messages');if(sp.k==='mf'&&M&&M.filter)M.filter(sp.v);else if(sp.k==='ms'&&M&&M.search)M.search(sp.x);return}
 if(sp.k==='tab')c.tab(sp.v);else c.go(sp.v)}catch(e){}}
function openScreen(sp){
 var key=scKey(sp),ex=SW[key];
 if(ex&&document.body.contains(ex.p)){if(ex.mn)ex.min(false);front(ex);var f0=ex.p.querySelector('iframe'),t0=scTitle(sp);if(sp.k!=='th'){ex.h.querySelector('b').textContent=t0}try{var r0=scAct(f0.contentWindow,sp);if(r0)ex.h.querySelector('b').textContent=r0}catch(e){}return}
 var box=document.createElement('div');box.className='ctsw';
 var hd=document.createElement('div');hd.className='ctswh';
 var IC={min:'<svg width="14" height="14" viewBox="0 0 14 14"><path d="M2 10h10" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',max:'<svg width="14" height="14" viewBox="0 0 14 14"><rect x="2.5" y="2.5" width="9" height="9" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>',x:'<svg width="14" height="14" viewBox="0 0 14 14"><path d="M3 3l8 8M11 3l-8 8" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>'};
 hd.innerHTML='<b></b><button type="button" data-w="min" aria-label="Minimize" title="Minimize">'+IC.min+'</button><button type="button" data-w="max" aria-label="Maximize or restore" title="Maximize or restore">'+IC.max+'</button><button type="button" data-w="x" aria-label="Close" title="Close">'+IC.x+'</button>';
 hd.querySelector('b').textContent=scTitle(sp);
 var f=document.createElement('iframe');f.title=scTitle(sp);f.setAttribute('allow','microphone; clipboard-write');
 box.appendChild(hd);box.appendChild(f);document.body.appendChild(box);
 var w=mkWin(box,'sc-'+key,scTitle(sp),function(){},hd,null);SW[key]=w;
 function shut(){try{box.remove()}catch(e){}drop(w);delete SW[key]}
 w.min=function(on){if(on===undefined)on=!w.mn;if(on){if(w.mx){w.mx=0;put(w,w.rs)}w.rs=w.r;w.mn=1;box.classList.add('ctswmin');put(w,{l:w.r.l,t:w.r.t,w:w.r.w,h:44})}else{w.mn=0;box.classList.remove('ctswmin');put(w,w.rs||w.r)}};
 w.max=function(){if(w.mn)w.min(false);if(w.mx){w.mx=0;put(w,w.rs)}else{w.rs=w.r;w.mx=1;put(w,{l:8,t:8,w:innerWidth-72,h:innerHeight-16})}};
 hd.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;var k=b.getAttribute('data-w');if(k==='x')shut();else if(k==='min')w.min();else if(k==='max')w.max()});
 new MutationObserver(function(){if(!document.body.contains(box)){drop(w);delete SW[key];this.disconnect()}}).observe(document.body,{childList:true});
 if(!POS['sc-'+key]){var a=document.getElementById('app'),ar=a&&getComputedStyle(a).display!=='none'&&a.getBoundingClientRect().width>0?a.getBoundingClientRect():null,vw=innerWidth,vh=innerHeight,c=Object.keys(SW).length-1,wd=Math.min(460,vw-120),L=ar?Math.round(ar.right+28):Math.round(Math.min(vw*.12,160));if(L+wd>vw-72)L=Math.max(12,vw-72-wd);put(w,{l:L+c*28,t:70+c*28,w:wd,h:Math.min(660,vh-100-c*28)})}
 f.src=scBase()+(sp.k==='th'||sp.k==='su'?'':'#'+(sp.k==='ms'||sp.k==='mf'?'messages':sp.v));
 var n=0;(function ready(){var c=null;try{c=f.contentWindow}catch(e){}try{if(c&&c.__ct&&c.__ct.cur&&c.__ct.cur()&&c.__ctMsg){var t=scAct(c,sp);if(t)hd.querySelector('b').textContent=t;setTimeout(function(){try{if(c.__ct.cur()==='home'&&sp.k!=='su'&&sp.k!=='th')scAct(c,sp)}catch(e){}},1200);return}}catch(e){}if(n++<80&&document.body.contains(box))setTimeout(ready,250)})()}
window.ctWinScreen={ok:scOK,open:openScreen};
var scs=document.createElement('style');scs.textContent='@media (min-width:900px){.ctsw{position:fixed;display:flex;flex-direction:column;background:#0f1013;border-radius:14px;overflow:hidden;box-shadow:0 18px 60px rgba(0,0,0,.55),0 0 0 1px rgba(255,255,255,.14);max-width:none}.ctswh{display:flex;align-items:center;min-height:44px;padding:0 0 0 14px;background:#1a1c21;color:#fff;cursor:grab;touch-action:none;user-select:none;flex:none}.ctswh:active{cursor:grabbing}.ctswh b{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font:800 14px Inter,system-ui}.ctswh button{flex:none;width:44px;height:44px;padding:0;border:0;background:transparent;color:#fff;cursor:pointer;display:grid;place-items:center}.ctswh button:hover,.ctswh button:focus-visible{color:#F5A524;outline:0}.ctsw iframe{flex:1;min-height:0;width:100%;border:0;background:#0b0c0e}.ctsw .ctwr{position:absolute;right:0;bottom:0;width:28px;height:28px;cursor:nwse-resize;touch-action:none;z-index:6;background:linear-gradient(135deg,transparent 55%,rgba(245,165,36,.9) 56%,rgba(245,165,36,.9) 62%,transparent 63%,transparent 72%,rgba(245,165,36,.9) 73%,rgba(245,165,36,.9) 79%,transparent 80%)}.ctswmin iframe,.ctswmin .ctwr{display:none}}';document.head.appendChild(scs);
var st=document.createElement('style');
st.textContent='@media (min-width:900px){'+
'html.ctfull .ssh.ctwk{background:transparent!important;pointer-events:none!important;position:fixed!important;inset:0!important;z-index:110!important}'+
'html.ctfull .ctwp{position:fixed!important;right:auto!important;bottom:auto!important;margin:0!important;max-width:none!important;max-height:none!important;transform:none!important;border-radius:14px!important;box-shadow:0 18px 60px rgba(0,0,0,.55),0 0 0 1px rgba(255,255,255,.14)!important;pointer-events:auto!important;overflow:hidden;display:flex;flex-direction:column}'+
'html.ctfull .ssh.ctwk>.b.ctwp{overflow:auto;display:block}html.ctfull .ssh.ctwk>.b>.t{display:none!important}'+
'html.ctfull .ctwh{display:flex;align-items:center;justify-content:space-between;gap:8px;min-height:44px;padding:0 4px 0 14px;cursor:grab;touch-action:none;user-select:none;flex:none}'+
'html.ctfull .ctwh:active{cursor:grabbing}'+
'html.ctfull .ctwmine{position:sticky;top:0;z-index:5;background:#14161A;color:#fff;margin:-10px -16px 8px;border-radius:14px 14px 0 0;font:800 14px Inter,system-ui}'+
'html.ctfull .ctwmine b{font:800 14px Inter,system-ui;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}'+
'html.ctfull .ctwx{width:44px;height:44px;border:0;background:transparent;color:#fff;font:400 26px/1 Inter,system-ui;cursor:pointer;border-radius:10px}'+
'html.ctfull .ctwp>.g{display:none}'+
'html.ctfull .ctwr{position:absolute;right:0;bottom:0;width:28px;height:28px;cursor:nwse-resize;touch-action:none;z-index:6;background:linear-gradient(135deg,transparent 55%,rgba(245,165,36,.9) 56%,rgba(245,165,36,.9) 62%,transparent 63%,transparent 72%,rgba(245,165,36,.9) 73%,rgba(245,165,36,.9) 79%,transparent 80%)}'+
'html.ctfull .ctpw #shpv .xx,html.ctfull .ctpw #shpv .hx{display:none!important}html.ctfull .ctpw{background:#14161A;display:flex;flex-direction:column}html.ctfull .ctpw .ctwmine{position:static;margin:0;border-radius:0;background:#1a1c21}'+
'html.ctfull .ctpw>.ctwin{position:relative!important;inset:auto!important;top:auto!important;left:auto!important;right:auto!important;bottom:auto!important;flex:1;min-height:0;overflow:auto;z-index:auto!important;background:transparent!important;display:block!important;width:100%!important;height:auto!important;max-width:none!important;transform:none!important;padding:0!important;margin:0!important}'+
'html.ctfull .ctpw .ltcbh{display:none}html.ctfull .ctpw .ltcb{width:100%!important;max-width:none!important;max-height:none!important;border-radius:0!important;border:0!important;box-shadow:none!important}'+
'html.ctfull #ltdrop,html.ctfull #toast{position:fixed!important;top:auto!important;right:auto!important;left:calc(var(--ctcw,430px) + (100vw - var(--ctcw,430px))/2)!important;bottom:24px!important;width:min(340px,calc(100vw - 600px))!important;transform:translate(-50%,160%)!important;z-index:2147482000!important;border-radius:14px!important;transition:transform .35s cubic-bezier(.2,.9,.3,1)!important}'+
'html.ctfull #toast{bottom:176px!important}html.ctfull #ltdrop .ltth,.cttr .ltth{flex:none;width:44px;height:44px;border-radius:8px;object-fit:cover;margin-left:6px;border:1px solid rgba(255,255,255,.4)}'+
'html.ctfull #ltdrop.on,html.ctfull #toast.on{transform:translate(-50%,0)!important}html.ctfull #toast b,html.ctfull #ltdrop b{font-size:14px!important}html.ctfull #toast small,html.ctfull #toast time,html.ctfull #ltdrop em{font-size:13px!important}'+
'html.ctfull .ctthw{background:#0f1013;border-radius:14px}html.ctfull .ctthw .ctwh{background:#1a1c21;color:#fff;font:800 14px Inter,system-ui}html.ctfull .ctthw iframe{flex:1;border:0;width:100%;background:#fff;min-height:0}'+
'html.ctfull .ctthw .ctwmine{position:static;margin:0;border-radius:0}html.ctfull .ctwk .ssx{display:none!important}'+
'html.ctfull .ctthw .ctwh b{font:800 14px Inter,system-ui;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}'+
'}';
document.head.appendChild(st);
})();

/* tray of waiting toasts (desktop Full): the messages button in the switch stack shows them again as a list */
(function(){
var Q=[],box=null;
function badge(){var b=document.querySelector('#ctview [data-tray] s');if(!b)return;b.textContent=Q.length>9?'9+':Q.length;b.style.display=Q.length?'block':'none'}
function esc(t){return String(t==null?'':t).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function draw(){if(!box)return;if(!Q.length){close();return}
box.innerHTML=Q.map(function(q,i){return '<button type="button" class="cttr lv-'+q.lv+'" data-i="'+i+'"><span><b>'+esc(q.a)+'</b><em>'+esc(q.b)+'</em></span>'+(q.im||[]).map(function(u){return '<img class="ltth" alt="" src="'+esc(u)+'">'}).join('')+(q.n>1?'<s>'+q.n+'</s>':'')+'</button>'}).join('');}
function close(){if(!box)return;var b=box;box=null;Q=Q.filter(function(){return false});badge();b.classList.remove('on');setTimeout(function(){b.remove()},350);document.removeEventListener('pointerdown',away,true);document.removeEventListener('keydown',key,true)}
function away(e){if(box&&!box.contains(e.target)&&!e.target.closest('#ctview'))close()}
function key(e){if(e.key==='Escape')close()}
function open(){if(box){close();return}if(!Q.length)return;box=document.createElement('div');box.id='cttray';box.setAttribute('role','list');document.body.appendChild(box);draw();setTimeout(function(){if(box)box.classList.add('on')},20);
box.addEventListener('click',function(e){var t=e.target.closest('.cttr');if(!t)return;var q=Q[+t.getAttribute('data-i')];Q.splice(+t.getAttribute('data-i'),1);badge();draw();if(q&&q.id){try{window.ctLiveTab.open(q.id)}catch(x){}}});
document.addEventListener('pointerdown',away,true);document.addEventListener('keydown',key,true)}
window.ctTray={add:function(o){for(var i=0;i<Q.length;i++)if(Q[i].key===o.key){Q.splice(i,1);break}Q.push(o);if(Q.length>12)Q.shift();badge();if(box)draw()},open:open,count:function(){return Q.length}};
var st=document.createElement('style');
st.textContent='@media (min-width:900px){#cttray{position:fixed;left:calc(var(--ctcw,430px) + (100vw - var(--ctcw,430px))/2);bottom:24px;width:min(340px,calc(100vw - 600px));max-height:70vh;overflow:auto;z-index:2147482500;display:flex;flex-direction:column;gap:8px;transform:translate(-50%,120%);transition:transform .35s cubic-bezier(.2,.9,.3,1)}#cttray.on{transform:translate(-50%,0)}'+
'.cttr{display:flex;align-items:center;gap:10px;min-height:56px;padding:10px 14px;border-radius:14px;border:0;border-left:6px solid #fff;background:#14161A;color:#fff;text-align:left;cursor:pointer;font:inherit}'+
'.cttr.lv-b{border-left-color:#3B82F6;background:linear-gradient(90deg,rgba(59,130,246,.32),#14161A 75%)}.cttr.lv-g{border-left-color:#F5A524;background:linear-gradient(90deg,rgba(245,165,36,.34),#14161A 75%)}'+
'.cttr span{flex:1;min-width:0;display:flex;flex-direction:column}.cttr b{font:800 14px Inter,system-ui}.cttr em{font:13px Inter,system-ui;font-style:normal;color:#C9CDD3}.cttr s{min-width:24px;height:24px;line-height:24px;border-radius:12px;background:#fff;color:#111;font:800 13px/24px Inter,system-ui;text-align:center;text-decoration:none}}'+
'#ctview button[data-tray]{position:relative}#ctview [data-tray] s{position:absolute;top:3px;right:3px;min-width:18px;height:18px;line-height:18px;padding:0 4px;border-radius:9px;background:#F5A524;color:#111;font:800 12px/18px Inter,system-ui;text-align:center;text-decoration:none;display:none}';
document.head.appendChild(st);
})();
