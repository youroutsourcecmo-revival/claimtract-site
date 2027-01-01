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
})();
