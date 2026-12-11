/* Seeds of inspiration (founder, Dec 11): the gold button on Home opens a bottom sheet of questions homeowners are searching right now
   (/free/app/seeds-pa.json, ranked strongest first; t = title with {city}, cities = number of cities it was seen in).
   {city} becomes the adjuster's own city (real account: profile city; sample: Jacksonville, the sample adjuster's city).
   Tapping a seed closes the sheet and opens Sophia's office straight into Harvest listening with that seed (assets/ct-sophiachat.js).
   Ways out: the X, a tap on the dimmed backdrop, swiping the sheet down, or the phone's Escape key.
   Dec 11 (founder): a crown jewel. The full list opens only for a verified public adjuster (window.ctPA, index.html). Anyone else sees
   the top 3 titles (carried here, so the list itself is never fetched for them), the rest blurred, and "Verify my license" (window.ctVerify).
   Verifying while the sheet is open (the 'ctpa' event) turns it into the full list. */
(function(){
'use strict';
function C(){return window.__ct||null}
function st(){try{return C().state()||{}}catch(e){return {}}}
function real(){var s=st();return !!(s.R&&s.ME)&&!/[?&]demo=/.test(location.search)}
function city(){if(!real())return 'Jacksonville';var M=st().ME||{},p=M.profile||{},a=M.adjuster||{};
 var c=p.city||a.city||p.area||'';if(!c&&p.service_area)c=String(p.service_area).split(/[,;]/)[0];c=String(c||'').trim();return c||'your city'}
function esc(x){return String(x==null?'':x).replace(/[&<>"]/g,function(c){return '&#'+c.charCodeAt(0)+';'})}
var DATA=null,LOADING=null;
function load(){if(DATA)return Promise.resolve(DATA);if(LOADING)return LOADING;
 LOADING=fetch('/free/app/seeds-pa.json',{credentials:'same-origin'}).then(function(r){return r.ok?r.json():null}).then(function(j){LOADING=null;DATA=(j&&j.seeds)||null;return DATA}).catch(function(){LOADING=null;return null});return LOADING}
function ok(){try{return typeof window.ctPA==='function'?!!window.ctPA():real()}catch(e){return false}}
var TOP3=[['How does a hail and wind roof insurance claim work in {city}',343],['Will insurance replace electronics damaged in a house fire in {city}',174],['Basement flooded in {city} what do I do first',160]];
var LOCKT='Seeds of inspiration open for licensed public adjusters. 116 questions homeowners are searching, ranked by how many cities search them.';
function fill(t,c){return String(t||'').replace(/\{city\}/g,c)}

var css=document.createElement('style');css.textContent=
'.ctsd{position:absolute;inset:0;z-index:300;background:rgba(0,0,0,0);display:flex;align-items:flex-end;transition:background .25s;font-family:Inter,system-ui,sans-serif}'+
'.ctsd.in{background:rgba(0,0,0,.45)}'+
'.ctsd .b{width:100%;height:82%;display:flex;flex-direction:column;background:#fff;color:#111;border-radius:18px 18px 0 0;transform:translateY(100%);transition:transform .28s cubic-bezier(.2,.9,.3,1);overflow:hidden}'+
'.ctsd.in .b{transform:none}.ctsd .b.drag{transition:none}'+
'.ctsd .hd{display:block;flex:none;padding:8px 8px 8px 14px;border-bottom:1px solid #eee;touch-action:none}'+
'.ctsd .g{display:block;position:static;width:36px;height:4px;border-radius:2px;background:#D6D9DE;margin:0 auto 6px}'+
'.ctsd .r1{display:flex;align-items:center;gap:6px}.ctsd .r1 b{flex:1;font:800 16px/1.2 Inter,system-ui}'+
'.ctsd .x{width:44px;height:44px;flex:none;border:0;border-radius:50%;background:#F2F3F5;color:#333;font:400 24px/44px Inter,system-ui;cursor:pointer;padding:0;margin:-4px 0}'+
'.ctsd .sub{margin:0 44px 0 0;padding:0;text-indent:0;font-size:12.5px;line-height:1.35;color:#5C6170}'+
'.ctsd .ls{flex:1;min-height:0;overflow-y:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;padding:0 0 env(safe-area-inset-bottom,0px)}'+
'.ctsd .sr{display:flex;align-items:center;gap:8px;width:100%;min-height:48px;padding:6px 10px 6px 14px;border:0;border-bottom:1px solid #F0F0F0;background:#fff;color:#111;text-align:left;cursor:pointer;font-family:inherit}'+
'.ctsd .sr:active{background:#FFF8E6}.ctsd .sr span{flex:1;min-width:0}'+
'.ctsd .sr b{display:block;font:600 14px/1.3 Inter,system-ui;overflow-wrap:anywhere}.ctsd .sr small{display:block;margin-top:1px;font:500 12px/1.2 Inter,system-ui;color:#8A8F98}'+
'.ctsd .sr svg{flex:none;width:16px;height:16px;stroke:#B9BDC4;fill:none;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}'+
'.ctsd .em{padding:18px 14px;font-size:13px;color:#5C6170;text-align:center}'+
'.ctsd .sr.ro{cursor:default}.ctsd .sr.ro:active{background:#fff}'+
'.ctsd .sdlk{position:relative;overflow:hidden}'+
'.ctsd .sdlk .sdbl{filter:blur(5px);opacity:.55;pointer-events:none;user-select:none;-webkit-mask-image:linear-gradient(#000 20%,transparent 95%);mask-image:linear-gradient(#000 20%,transparent 95%)}'+
'.ctsd .sdlk .sdbl i{display:block;height:12px;border-radius:6px;background:#C9CDD4;margin:3px 0}.ctsd .sdlk .sdbl i+i{width:38%;height:9px;background:#E1E3E7}'+
'.ctsd .sdlc{position:absolute;left:12px;right:12px;top:14px;padding:14px 14px 12px;border-radius:16px;background:#fff;border:1px solid #F0DDB0;box-shadow:0 10px 30px rgba(0,0,0,.16);text-align:center}'+
'.ctsd .sdlc svg{width:26px;height:26px;stroke:#9A6200;fill:none;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;display:block;margin:0 auto 6px}'+
'.ctsd .sdlc p{margin:0 0 10px;font:600 13.5px/1.4 Inter,system-ui;color:#2A2D33}'+
'.ctsd .sdlc button{width:100%;min-height:46px;border:0;border-radius:23px;background:#F5A524;color:#111;font:800 15px Inter,system-ui;cursor:pointer}';
document.head.appendChild(css);

var LKI='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>';
function row(t,n,i){return '<button type="button" class="sr" data-sdi="'+i+'"><span><b>'+esc(t)+'</b><small>Seen in '+n+' cit'+(n===1?'y':'ies')+'</small></span>'+CH+'</button>'}
function lockedHtml(c){var h=TOP3.map(function(s){return '<div class="sr ro"><span><b>'+esc(fill(s[0],c))+'</b><small>Seen in '+s[1]+' cities</small></span></div>'}).join('');
 var b='';for(var i=0;i<9;i++)b+='<div class="sr ro"><span><i style="width:'+(62+((i*37)%30))+'%"></i><i></i></span></div>';
 return h+'<div class="sdlk"><div class="sdbl" aria-hidden="true">'+b+'</div><div class="sdlc" role="note">'+LKI+'<p>'+LOCKT+'</p><button type="button" data-sdv>Verify my license</button></div></div>'}
var CH='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>';
function open(){var host=document.getElementById('app')||document.body,old=host.querySelector('.ctsd');if(old)old.remove();
 var o=document.createElement('div');o.className='ctsd';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');o.setAttribute('aria-label','Seeds of inspiration');
 o.innerHTML='<div class="b"><div class="hd"><i class="g"></i><div class="r1"><b>Seeds of inspiration</b><button type="button" class="x" data-sdx aria-label="Close">&times;</button></div>'+
  '<p class="sub">Questions homeowners are searching right now. Tap one and tell Sophia what you know.</p></div><div class="ls"><p class="em">Loading…</p></div></div>';
 host.appendChild(o);requestAnimationFrame(function(){o.classList.add('in')});
 var b=o.querySelector('.b'),ls=o.querySelector('.ls'),c=city(),gone=false;
 function cl(then){if(gone)return;gone=true;document.removeEventListener('keydown',kd);document.removeEventListener('ctpa',onPA);o.classList.remove('in');b.style.transform='';setTimeout(function(){o.remove();if(then)then()},260)}
 function kd(e){if(e.key==='Escape')cl()}document.addEventListener('keydown',kd);
 function full(){load().then(function(L){if(gone)return;if(!L||!L.length){ls.innerHTML='<p class="em">Couldn’t load the seeds just now. Close this and try again in a moment.</p>';return}
  ls.innerHTML=L.map(function(s,i){return row(fill(s.t,c),+s.cities||0,i)}).join('')})}
 var SUB='Questions homeowners are searching right now. Tap one and tell Sophia what you know.',sub=o.querySelector('.sub');
 function fillLocked(){ls.innerHTML=lockedHtml(c);sub.textContent='Questions homeowners are searching right now.'}
 function onPA(){if(!gone&&o.dataset.lk){delete o.dataset.lk;sub.textContent=SUB;ls.innerHTML='<p class="em">Loading…</p>';full()}}
 if(ok())full();else{o.dataset.lk='1';fillLocked();document.addEventListener('ctpa',onPA)}
 o.addEventListener('click',function(e){if(e.target===o)return cl();if(e.target.closest('[data-sdx]'))return cl();if(e.target.closest('[data-sdv]')){try{if(typeof track==='function')track('seeds_verify',{})}catch(_){}return cl(function(){if(typeof window.ctVerify==='function')window.ctVerify()})}var r=e.target.closest('[data-sdi]');if(!r||!DATA)return;
  var s=DATA[+r.dataset.sdi];if(!s)return;var title=fill(s.t,c);try{if(typeof track==='function')track('seed_tap',{id:s.id})}catch(_){}
  cl(function(){if(typeof window.ctSophiaOffice==='function')window.ctSophiaOffice({seed:title})})});
 /* swipe down closes: from the header always, from the list only when it is scrolled to the top */
 var y0=null,dy=0,fromList=false;
 function ts(e){var t=e.touches&&e.touches[0];if(!t)return;fromList=!!e.target.closest('.ls');if(fromList&&ls.scrollTop>0){y0=null;return}y0=t.clientY;dy=0}
 function tm(e){if(y0==null)return;var t=e.touches[0];dy=t.clientY-y0;if(dy<=0){if(fromList){y0=null;b.classList.remove('drag');b.style.transform=''}return}if(fromList&&ls.scrollTop>0){y0=null;return}
  b.classList.add('drag');b.style.transform='translateY('+dy+'px)';if(e.cancelable)e.preventDefault()}
 function te(){if(y0==null)return;y0=null;b.classList.remove('drag');if(dy>90)cl();else b.style.transform='';dy=0}
 b.addEventListener('touchstart',ts,{passive:true});b.addEventListener('touchmove',tm,{passive:false});b.addEventListener('touchend',te);b.addEventListener('touchcancel',te);
 try{if(typeof track==='function')track('seeds_open',{})}catch(_){}}
window.ctSeeds=open;
document.addEventListener('click',function(e){var t=e.target.closest&&e.target.closest('[data-seeds]');if(!t)return;e.preventDefault();e.stopPropagation();open()},true);
if(ok())load();document.addEventListener('ctpa',function(){load()});
})();
