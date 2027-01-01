(function(){
var K='ctt_seen',seen=[];try{seen=JSON.parse(localStorage.getItem(K)||'[]')}catch(e){}
var cur=document.body.getAttribute('data-slug');
if(cur&&seen.indexOf(cur)<0){seen.push(cur);try{localStorage.setItem(K,JSON.stringify(seen))}catch(e){}}
function mark(){[].forEach.call(document.querySelectorAll('[data-door]'),function(a){var s=seen.indexOf(a.getAttribute('data-door'))>=0;a.classList.toggle('is-seen',s)});
 var n=0;[].forEach.call(document.querySelectorAll('.tile'),function(a){if(seen.indexOf(a.getAttribute('data-door'))>=0)n++});
 [].forEach.call(document.querySelectorAll('[data-count]'),function(c){c.textContent=n+' of '+c.getAttribute('data-count')+' doors opened'})}
mark();
/* tile screens: the real sample page, shrunk to the card's width */
function fit(){[].forEach.call(document.querySelectorAll('.home .tile iframe'),function(f){f.style.transform='scale('+(f.parentNode.clientWidth/390)+')'})}
/* the tile screens start past the app's opening logo */
if(document.body.classList.contains('home'))try{localStorage.setItem('ct_spl_done',String(Date.now()));sessionStorage.setItem('ct_sx_once','1')}catch(e){}
else try{sessionStorage.removeItem('ct_sx_once')}catch(e){} /* door demos still play the welcome */
/* and never show the logo or welcome video over a tile screen */
[].forEach.call(document.querySelectorAll('.home .tile iframe'),function(f){f.addEventListener('load',function(){try{var d=f.contentDocument,st=d.createElement('style');st.textContent='#spl,#sgx,#tapgo{display:none!important}';d.head.appendChild(st)}catch(e){}})});
fit();window.addEventListener('resize',fit);window.addEventListener('load',fit);
var io='IntersectionObserver' in window?new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.12}):null;
[].forEach.call(document.querySelectorAll('.tile,.rv'),function(el){io?io.observe(el):el.classList.add('in')});
var lz='IntersectionObserver' in window?new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){var f=e.target;if(!f.src)f.src=f.getAttribute('data-src');lz.unobserve(f)}})},{rootMargin:'400px'}):null;
[].forEach.call(document.querySelectorAll('iframe[data-src]'),function(f){lz?lz.observe(f):f.src=f.getAttribute('data-src')});
[].forEach.call(document.querySelectorAll('.steps button'),function(b){b.addEventListener('click',function(){var w=b.closest('.steps');[].forEach.call(w.querySelectorAll('button'),function(x){x.setAttribute('aria-pressed','false')});b.setAttribute('aria-pressed','true');var f=document.getElementById(w.getAttribute('data-for'));if(f)f.src=b.getAttribute('data-src')})});
[].forEach.call(document.querySelectorAll('[data-reset]'),function(b){b.addEventListener('click',function(){var f=document.getElementById(b.getAttribute('data-reset'));if(f){var s=f.src;f.src='about:blank';setTimeout(function(){f.src=s},50)}})});
window.addEventListener('pageshow',function(){try{seen=JSON.parse(localStorage.getItem(K)||'[]')}catch(e){}mark()});
/* The Visitors list reads the page recorder (ct-tap.js), so load it here and hand it the same events. Video play and end are
   not handed over: ct-tap.js records every video by itself. */
var Q=[];function rec(ev,f){if(window.ctLog)window.ctLog(ev,f);else Q.push([ev,f])}
if(!window.ctLog){var sc=document.createElement('script');sc.src='/assets/ct-tap.js';sc.onload=function(){Q.splice(0).forEach(function(a){if(window.ctLog)window.ctLog(a[0],a[1])})};document.head.appendChild(sc)}
function tr(ev,st){try{if(window.ctTrack)window.ctTrack(ev,st)}catch(e){}if(ev.indexOf('video_')!==0){try{rec(ev,{what:st})}catch(e){}}}
var t0=Date.now(),slug=cur||'home';
tr('door_view',slug);
[].forEach.call(document.querySelectorAll('[data-door]'),function(a){a.addEventListener('click',function(){tr('door_tap',a.getAttribute('data-door'))})});
[].forEach.call(document.querySelectorAll('.steps button'),function(b){b.addEventListener('click',function(){tr('demo_step',slug+':'+b.textContent.trim().slice(0,30))})});
[].forEach.call(document.querySelectorAll('[data-reset]'),function(b){b.addEventListener('click',function(){tr('demo_reset',slug)})});
var ds=0;function tried(){if(!ds){ds=Date.now();tr('demo_touch',slug)}}
[].forEach.call(document.querySelectorAll('.phone'),function(ph){ph.addEventListener('pointerdown',tried);var fr=ph.querySelector('iframe');if(fr){var hook=function(){try{fr.contentDocument.addEventListener('pointerdown',tried,{capture:true,passive:true})}catch(e){}};fr.addEventListener('load',hook);hook()}});
window.addEventListener('blur',function(){var a=document.activeElement;if(a&&a.tagName==='IFRAME'&&a.closest('.phone'))tried()});
[].forEach.call(document.querySelectorAll('.steps button'),function(b){b.addEventListener('click',tried)});
/* time in the demo, sent as it runs (visible seconds since the first touch, at most 30 min). One stored row per page load, only raised. */
var acc=0,lt=0,was=0;function tick(){var n=Date.now();if(ds&&lt)acc=Math.min(18e5,acc+Math.min(2000,n-lt));lt=document.hidden?0:n}
function demoSend(fin){var s=Math.round(acc/1000);if(ds&&s>=1&&(fin||s!==was)){was=s;rec('dwell',{what:'demo-time',val:s,secs:1,href:'ct-t900',tag:fin?'':'beat'})}}
setInterval(tick,1000);setInterval(function(){if(!document.hidden){tick();demoSend()}},12000);
window.addEventListener('pagehide',function(){tick();demoSend(1)});document.addEventListener('visibilitychange',function(){if(document.hidden){tick();demoSend(1);lt=0}else lt=Date.now()});
var vv=document.querySelector('.vid video');if(vv){vv.addEventListener('play',function(){tr('video_play','attention-homeowner')});vv.addEventListener('ended',function(){tr('video_end','attention-homeowner')})}
var sent=0;function bye(){if(sent)return;sent=1;tr('door_time',slug+':'+Math.round((Date.now()-t0)/1000)+'s');if(ds)tr('demo_time',slug+':'+Math.round((Date.now()-ds)/1000)+'s')}
window.addEventListener('pagehide',bye);document.addEventListener('visibilitychange',function(){if(document.visibilityState==='hidden')bye()});
})();
