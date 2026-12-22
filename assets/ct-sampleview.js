/* Sample Adjuster back office only (Dec 19): the app fills the window like a phone's Chrome (Full, the default); a small switch on desktop screens flips to the phone-frame view and back. Choice remembered; ?view=phone / ?view=full for links. Never loaded for real adjusters or homeowner pages. */
(function(){
if(!/^\/backoffice\/sampleadjuster/.test(location.pathname))return;
var H=document.documentElement,K='ct_sa_view',v='full';
try{var q=new URLSearchParams(location.search).get('view');if(q==='phone'||q==='full'){v=q;try{localStorage.setItem(K,q)}catch(e){}}else{var s=localStorage.getItem(K);if(s==='phone'||s==='full')v=s}}catch(e){}
function apply(){H.classList.toggle('ctfull',v==='full');H.classList.toggle('ctframe',v==='phone');var b=document.querySelectorAll('#ctview button');for(var i=0;i<b.length;i++){if(b[i].getAttribute('data-wr')||b[i].getAttribute('data-tray')||b[i].getAttribute('data-os')||b[i].getAttribute('data-hide'))continue;var on=b[i].getAttribute('data-v')===v;b[i].setAttribute('aria-pressed',on?'true':'false')}}
H.classList.add('ctfull');
var st=document.createElement('style');
st.textContent='#ctview{display:none}'+
'@media (min-width:760px){'+
'html.ctfull #deskx,html.ctfull #ctnt,html.ctfull .dlv-qr,html.ctfull .sb,html.ctfull body>p{display:none!important}'+
'html.ctfull.ctdt body #app.app{position:fixed!important;top:0!important;bottom:0!important;left:0!important;right:auto!important;width:min(var(--ctcw,430px),100vw)!important;height:100%!important;transform:translateZ(0)!important;zoom:1!important;border-radius:0!important;box-shadow:6px 0 30px rgba(0,0,0,.45)!important;transition:none!important}'+
'html.ctfull,html.ctfull body{background:#0b0c0e!important}'+
'html.ctfull #esb,html.ctfull #esc{left:auto!important;right:64px!important}'+
'html.ctfull.ctdt #tysh{left:0!important;right:auto!important;top:auto!important;bottom:0!important;width:min(var(--ctcw,430px),100vw)!important;max-width:none!important;max-height:86%!important;border-radius:16px 16px 0 0!important;margin:0!important}'+
'#ctcol{position:fixed;top:0;bottom:0;left:calc(min(var(--ctcw,430px),100vw) - 9px);width:18px;z-index:2147482900;cursor:col-resize;touch-action:none;display:none}html.ctfull #ctcol{display:block}#ctcol:before{content:"";position:absolute;left:7px;top:50%;width:4px;height:44px;margin-top:-22px;border-radius:2px;background:rgba(255,255,255,.4)}#ctcol:hover:before,#ctcol:focus-visible:before,#ctcol.dr:before{background:#F5A524}#ctcol:focus-visible{outline:none}'+
'#wr{display:none!important}.mti,html .app.thr .view[data-v=thread] .mti{padding-left:8px!important}#ctview{display:flex;flex-direction:column;position:fixed;right:4px;top:40%;z-index:2147483000;width:44px;border-radius:14px;background:rgba(20,22,26,.92);border:1px solid rgba(255,255,255,.18);box-shadow:0 6px 20px rgba(0,0,0,.35);overflow:hidden}'+
'#ctview button{width:44px;height:44px;min-width:44px;min-height:44px;padding:0;margin:0;border:0;background:transparent;color:#C9CDD3;cursor:pointer;display:grid;place-items:center}'+
'#ctview button+button{border-top:1px solid rgba(255,255,255,.14)}'+
'#ctview button[aria-pressed=true]{background:#F5A524;color:#111}'+
'#ctview button:focus-visible{outline:2px solid #fff;outline-offset:-3px}'+
'#ctview button[data-hide][aria-pressed=true]{background:transparent;color:#F5A524}'+
'html.cthidea #app.app,html.cthidea body #app.app{display:none!important}html.cthidea #ctcol,html.cthidea #esb{display:none!important}'+
'#ctview svg{width:22px;height:22px;display:block}'+
'}'+
'@media (min-width:760px){html.ctframe #ctws{display:none!important}html.ctframe #ctnt{right:64px!important;left:auto!important}html.ctframe #esb{right:92px!important}#ctnt .ctbg{flex:none;min-width:24px;height:24px;line-height:24px;padding:0 7px;border-radius:12px;background:#fff;color:#111;font:800 13px/24px Inter,system-ui,sans-serif;text-align:center;text-decoration:none}}'+
'@media (min-width:760px){html.ctframe #ltcad{align-items:center!important}html.ctframe #ltcad .ltcb{max-width:380px!important;width:380px;border-radius:18px!important;max-height:80%!important}}'+
'@media (min-width:760px) and (max-width:1099px){html.ctframe.ctdt body #app.app{right:56px!important}}';
document.head.appendChild(st);
var EYE0='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>',EYE1='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.9 17.9A10.7 10.7 0 0 1 12 20C5 20 1 12 1 12a18.5 18.5 0 0 1 5.1-5.9M9.9 4.2A10.4 10.4 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.2 3.2M14.1 14.1a3 3 0 1 1-4.2-4.2M1 1l22 22"/></svg>';
function hideA(b){var h=!H.classList.contains('cthidea');H.classList.toggle('cthidea',h);b.setAttribute('aria-pressed',h?'true':'false');var t=h?"Show the adjuster phone":"Hide the adjuster phone";b.setAttribute('aria-label',t);b.title=t;b.innerHTML=h?EYE1:EYE0}
function mk(){if(document.getElementById('ctview'))return;var d=document.createElement('div');d.id='ctview';d.setAttribute('role','group');d.setAttribute('aria-label','Phone view');
d.innerHTML='<button type="button" data-v="full" aria-label="Phone view: Full" title="Phone view: Full"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 8h18"/></svg></button><button type="button" data-v="phone" aria-label="Phone view: Phone frame" title="Phone view: Phone frame"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18.5h2"/></svg></button><button type="button" data-tray="1" aria-label="Waiting notices" title="Waiting notices"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M4 5h16v11H9l-5 4z"/></svg><s></s></button><button type="button" data-hide="1" aria-pressed="false" aria-label="Hide the adjuster phone" title="Hide the adjuster phone"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg></button><button type="button" data-wr="1" aria-label="Report a problem or send an idea" title="Report a problem or send an idea"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18v3h3l6.3-6.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.4-.6-.6-2.4z"/></svg></button>';
d.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;e.stopPropagation();if(b.getAttribute('data-os'))return;if(b.getAttribute('data-tray')){if(window.ctTray)window.ctTray.open();return}if(b.getAttribute('data-hide')){hideA(b);return}if(b.getAttribute('data-wr')){var w=document.getElementById('wr');if(w)w.click();return}v=b.getAttribute('data-v');try{localStorage.setItem(K,v)}catch(x){}apply()});
document.body.appendChild(d);apply()}
var CK='ct_sa_cw',cw=430;try{var c0=parseInt(localStorage.getItem(CK));if(c0)cw=c0}catch(e){}
function setCw(n,save){cw=Math.max(360,Math.min(720,Math.round(n)));H.style.setProperty('--ctcw',cw+'px');if(save){try{localStorage.setItem(CK,cw)}catch(e){}}}
setCw(cw,0);
function mkCol(){if(document.getElementById('ctcol'))return;var g=document.createElement('div');g.id='ctcol';g.setAttribute('role','separator');g.setAttribute('aria-orientation','vertical');g.setAttribute('aria-label','Resize phone column');g.tabIndex=0;
g.addEventListener('pointerdown',function(e){e.preventDefault();try{g.setPointerCapture(e.pointerId)}catch(x){}g.classList.add('dr');function mv(ev){setCw(ev.clientX,0)}function up(){g.classList.remove('dr');g.removeEventListener('pointermove',mv);g.removeEventListener('pointerup',up);g.removeEventListener('pointercancel',up);setCw(cw,1)}g.addEventListener('pointermove',mv);g.addEventListener('pointerup',up);g.addEventListener('pointercancel',up)});
g.addEventListener('keydown',function(e){var d=e.key==='ArrowLeft'?-16:e.key==='ArrowRight'?16:0;if(d){e.preventDefault();setCw(cw+d,1)}});
g.addEventListener('dblclick',function(){setCw(430,1)});
document.body.appendChild(g)}
apply();
if(document.body){mk();mkCol()}else document.addEventListener('DOMContentLoaded',function(){mk();mkCol()});
})();
