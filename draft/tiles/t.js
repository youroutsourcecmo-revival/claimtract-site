(function(){
var K='ctt_seen',seen=[];try{seen=JSON.parse(localStorage.getItem(K)||'[]')}catch(e){}
var cur=document.body.getAttribute('data-slug');
if(cur&&seen.indexOf(cur)<0){seen.push(cur);try{localStorage.setItem(K,JSON.stringify(seen))}catch(e){}}
function mark(){[].forEach.call(document.querySelectorAll('[data-door]'),function(a){var s=seen.indexOf(a.getAttribute('data-door'))>=0;a.classList.toggle('is-seen',s)});
 var n=0;[].forEach.call(document.querySelectorAll('.tile'),function(a){if(seen.indexOf(a.getAttribute('data-door'))>=0)n++});
 [].forEach.call(document.querySelectorAll('[data-count]'),function(c){c.textContent=n+' of '+c.getAttribute('data-count')+' doors opened'})}
mark();
var io='IntersectionObserver' in window?new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.12}):null;
[].forEach.call(document.querySelectorAll('.tile,.rv'),function(el){io?io.observe(el):el.classList.add('in')});
var lz='IntersectionObserver' in window?new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){var f=e.target;if(!f.src)f.src=f.getAttribute('data-src');lz.unobserve(f)}})},{rootMargin:'400px'}):null;
[].forEach.call(document.querySelectorAll('iframe[data-src]'),function(f){lz?lz.observe(f):f.src=f.getAttribute('data-src')});
[].forEach.call(document.querySelectorAll('.steps button'),function(b){b.addEventListener('click',function(){var w=b.closest('.steps');[].forEach.call(w.querySelectorAll('button'),function(x){x.setAttribute('aria-pressed','false')});b.setAttribute('aria-pressed','true');var f=document.getElementById(w.getAttribute('data-for'));if(f)f.src=b.getAttribute('data-src')})});
[].forEach.call(document.querySelectorAll('[data-reset]'),function(b){b.addEventListener('click',function(){var f=document.getElementById(b.getAttribute('data-reset'));if(f){var s=f.src;f.src='about:blank';setTimeout(function(){f.src=s},50)}})});
window.addEventListener('pageshow',function(){try{seen=JSON.parse(localStorage.getItem(K)||'[]')}catch(e){}mark()});
function tr(ev,st){try{if(window.ctTrack)window.ctTrack(ev,st)}catch(e){}}
var t0=Date.now(),slug=cur||'home';
tr('door_view',slug);
[].forEach.call(document.querySelectorAll('[data-door]'),function(a){a.addEventListener('click',function(){tr('door_tap',a.getAttribute('data-door'))})});
[].forEach.call(document.querySelectorAll('.steps button'),function(b){b.addEventListener('click',function(){tr('demo_step',slug+':'+b.textContent.trim().slice(0,30))})});
[].forEach.call(document.querySelectorAll('[data-reset]'),function(b){b.addEventListener('click',function(){tr('demo_reset',slug)})});
var ph=document.querySelector('.phone'),ds=0;if(ph){ph.addEventListener('pointerdown',function(){if(!ds){ds=Date.now();tr('demo_touch',slug)}});window.addEventListener('blur',function(){if(document.activeElement&&document.activeElement.tagName==='IFRAME'&&!ds){ds=Date.now();tr('demo_touch',slug)}})}
var vv=document.querySelector('.vid video');if(vv){vv.addEventListener('play',function(){tr('video_play','attention-homeowner')});vv.addEventListener('ended',function(){tr('video_end','attention-homeowner')})}
var sent=0;function bye(){if(sent)return;sent=1;tr('door_time',slug+':'+Math.round((Date.now()-t0)/1000)+'s');if(ds)tr('demo_time',slug+':'+Math.round((Date.now()-ds)/1000)+'s')}
window.addEventListener('pagehide',bye);document.addEventListener('visibilitychange',function(){if(document.visibilityState==='hidden')bye()});
})();
