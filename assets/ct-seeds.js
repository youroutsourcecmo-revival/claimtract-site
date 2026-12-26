/* Seeds of inspiration (founder, Dec 11): the gold button on Home opens a bottom sheet of questions homeowners are searching right now
   (/free/app/seeds-pa.json, ranked strongest first; t = title with {city}, cities = number of cities it was seen in).
   {city} becomes the adjuster's own city (real account: profile city; sample: a known visitor's own city (ctVisitorCity), else Jacksonville, the sample adjuster's city).
   Tapping a seed closes the sheet and goes to Sophia with it (window.ctSophiaOffice): her walkthrough with the seed shown at its top, or,
   in the owner's office preview, her office straight into Harvest listening (assets/ct-sophiachat.js).
   Ways out: the X, a tap on the dimmed backdrop, swiping the sheet down, or the phone's Escape key.
   Dec 11 (owner, later): only a visitor who came on Ezekiel's tracking link, or a real account, sees Seeds at all (window.ctLinked,
   index.html hides the button for everyone else). No teaser, no lock: the list is never fetched or opened for anyone else. */
(function(){
'use strict';
function C(){return window.__ct||null}
function st(){try{return C().state()||{}}catch(e){return {}}}
function real(){var s=st();return !!(s.R&&s.ME)&&!/[?&]demo=/.test(location.search)}
function city(){if(!real())return (window.ctVisitorCity&&window.ctVisitorCity())||'Jacksonville';var M=st().ME||{},p=M.profile||{},a=M.adjuster||{};
 var c=p.city||a.city||p.area||'';if(!c&&p.service_area)c=String(p.service_area).split(/[,;]/)[0];c=String(c||'').trim();return c||'your city'}
function esc(x){return String(x==null?'':x).replace(/[&<>"]/g,function(c){return '&#'+c.charCodeAt(0)+';'})}
var DATA=null,LOADING=null;
function load(){if(DATA)return Promise.resolve(DATA);if(LOADING)return LOADING;
 LOADING=fetch('/free/app/seeds-pa.json',{credentials:'same-origin'}).then(function(r){return r.ok?r.json():null}).then(function(j){LOADING=null;DATA=(j&&j.seeds)||null;return DATA}).catch(function(){LOADING=null;return null});return LOADING}
function ok(){try{return typeof window.ctLinked==='function'?!!window.ctLinked():real()}catch(e){return false}}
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
'.ctsd .em{padding:18px 14px;font-size:13px;color:#5C6170;text-align:center}';
document.head.appendChild(css);

function row(t,n,i){return '<button type="button" class="sr" data-sdi="'+i+'"><span><b>'+esc(t)+'</b><small>Seen in '+n+' cit'+(n===1?'y':'ies')+'</small></span>'+CH+'</button>'}
var CH='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>';
function open(){if(!ok())return;var host=document.getElementById('app')||document.body,old=host.querySelector('.ctsd');if(old)old.remove();
 var o=document.createElement('div');o.className='ctsd';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');o.setAttribute('aria-label','Seeds of inspiration');
 o.innerHTML='<div class="b"><div class="hd"><i class="g"></i><div class="r1"><b>Seeds of inspiration</b>'+(window.ctInfo?ctInfo('Seeds of inspiration','Questions homeowners are searching right now. Tap one and tell Sophia what you know.'):'<span></span>')+'<button type="button" class="x" data-sdx aria-label="Close">&times;</button></div></div><div class="ls"><p class="em">Loading…</p></div></div>';
 host.appendChild(o);requestAnimationFrame(function(){o.classList.add('in')});
 var b=o.querySelector('.b'),ls=o.querySelector('.ls'),c=city(),gone=false;
 function cl(then){if(gone)return;gone=true;document.removeEventListener('keydown',kd);o.classList.remove('in');b.style.transform='';setTimeout(function(){o.remove();if(then)then()},260)}
 function kd(e){if(e.key==='Escape')cl()}document.addEventListener('keydown',kd);
 function full(){load().then(function(L){if(gone)return;if(!L||!L.length){ls.innerHTML='<p class="em">Couldn’t load the seeds just now. Close this and try again in a moment.</p>';return}
  ls.innerHTML=L.map(function(s,i){return row(fill(s.t,c),+s.cities||0,i)}).join('')})}
 full();
 o.addEventListener('click',function(e){if(e.target===o)return cl();if(e.target.closest('[data-sdx]'))return cl();var r=e.target.closest('[data-sdi]');if(!r||!DATA)return;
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
function veil(){var o=document.getElementById('ctveil');if(o){o.remove()}
 o=document.createElement('div');o.id='ctveil';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');
 o.style.cssText='position:fixed;inset:0;z-index:2147483000;display:flex;align-items:flex-end;justify-content:center;background:rgba(8,12,20,.6)';
 o.innerHTML='<div style="width:100%;max-width:520px;background:linear-gradient(160deg,#141a26,#0b0f17);color:#d9dee7;border-radius:18px 18px 0 0;padding:20px 18px calc(18px + env(safe-area-inset-bottom,0px));box-shadow:0 -10px 40px rgba(0,0,0,.5);font-family:Inter,system-ui,sans-serif">'+
 '<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:10px"><b style="font-size:17px;color:#F5A524;letter-spacing:.3px">Seeds of inspiration</b><button type="button" class="vx" aria-label="Close" style="width:36px;height:36px;border-radius:50%;border:0;background:rgba(255,255,255,.08);color:#fff;font-size:20px">&times;</button></div>'+
 '<div aria-hidden="true" style="filter:blur(4px);opacity:.55;user-select:none;margin:4px 0 12px;font-size:14px;line-height:1.5">How does a hail and wind roof claim work in&hellip;<br>Basement flooded, what do I&hellip;<br>Will insurance replace electronics after&hellip;<br>What water damage does insurance not&hellip;</div>'+
 '<p style="margin:0 0 6px;font-size:15px;line-height:1.45">Not everyone sees this list.</p>'+
 '<p style="margin:0 0 14px;font-size:14px;line-height:1.45;color:#aab2c0">What homeowners in hundreds of cities are typing tonight, ranked by how many cities ask. It opens for public adjusters inside ClaimTract.</p>'+
 '<div style="display:flex;gap:10px;align-items:center"><a class="vgo" href="/#rail" target="_top" style="flex:1;text-align:center;min-height:46px;line-height:46px;border-radius:999px;background:#F5A524;color:#111;font-weight:800;text-decoration:none">Start my $1 trial</a><button type="button" class="vx" style="min-height:46px;padding:0 16px;border-radius:999px;border:0;background:transparent;color:#cfd6e0;font-weight:700">Not now</button></div></div>';
 document.body.appendChild(o);
 function cls(){o.remove();document.removeEventListener('keydown',kd)} function kd(e){if(e.key==='Escape')cls()}
 o.addEventListener('click',function(e){if(e.target===o||e.target.closest('.vx'))cls()});document.addEventListener('keydown',kd);
 try{if(typeof track==='function')track('seeds_veil',{})}catch(_){}}
document.addEventListener('click',function(e){var t=e.target.closest&&e.target.closest('[data-seeds]');if(!t)return;e.preventDefault();e.stopPropagation();if(!document.documentElement.classList.contains('ct-linked')){veil();return}open()},true);
if(ok())load();document.addEventListener('ctpa',function(){if(ok())load()});
})();
