/* CT-APPPREVIEW (North Star 9bz, 9cb): the app card and the full-screen app preview. STAGED, not on the site.
   ctAppPreview.card(host)  adds the card (last card of the post carousel). When it comes into view a short sound plays.
   ctAppPreview.open()      real app on its logo screen + "Tap here"; tap = Sophia video over the app, then the benefits list.
   ctAppPreview.close()     back to the article, scroll position untouched. One sound at a time.
   The sound effect is a short chime made in code (1815: source or make a short one). */
(function(){try{if(window.ctEstherToast||document.getElementById('cetst-js'))return;var s=document.createElement('script');s.id='cetst-js';s.src='/assets/ct-esthertoast.js?v=2';(document.head||document.documentElement).appendChild(s)}catch(e){}})();
(function(){
var VID='/assets/sophia-tools-v8-sp.mp4?v=1',APP='/free/app/?tap=1&id=preview',WALL='/assets/ct-wall.js?v=1210sys',
 AT=6.4 /* s: where the live app starts the same list; her "Watch this" is just before it (Esther's toast: 5.8 s) */;
var S=window.ctAppPreview={log:[]},ac=null,osc=[],o=null,v=null,raf=0,mo=null,prevOv='';
function lg(x){S.log.push(x)}
function el(t,c,h){var e=document.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e}
function css(){if(document.getElementById('apv-css'))return;var s=el('style');s.id='apv-css';s.textContent=
'.apv-card{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;width:100%;box-sizing:border-box;min-height:200px;padding:16px;border:1px solid #E5E7EB;border-radius:16px;background:#fff;color:#111;font:700 15px/1.35 Inter,system-ui,sans-serif;cursor:pointer}'+
'.apv-card img{width:160px;max-width:70%;height:auto}'+
'#apv{position:fixed;inset:0;z-index:2147483000;background:#000;overflow:hidden;font-family:Inter,system-ui,sans-serif}'+
'#apv iframe{position:absolute;inset:0;width:100%;height:100%;border:0;background:#000;pointer-events:none}'+
'#apv .apv-x{position:absolute;top:8px;right:8px;z-index:6;width:40px;height:40px;border-radius:50%;border:0;background:rgba(15,17,21,.85);color:#fff;font:400 15px/1 Inter,system-ui;cursor:pointer}'+
'#apv .apv-tap{position:absolute;left:50%;bottom:18%;transform:translateX(-50%);z-index:5;border:0;cursor:pointer;white-space:nowrap;background:#F5A524;color:#111;font:800 15px/40px Inter,system-ui;height:40px;padding:0 24px;border-radius:99px}'+
'#apv.dim iframe{filter:brightness(.3)}'+ /* 1815: the app is dimmed behind Sophia */
'#apv canvas{position:absolute;right:0;bottom:0;width:100%;height:100%;object-fit:contain;object-position:bottom right;z-index:3;pointer-events:none;transition:width .6s,height .6s}'+
'#apv.corner canvas{width:52%;height:30%}'+
'#apv .apv-list{position:absolute;left:0;right:0;top:0;bottom:30%;z-index:2;overflow-y:auto;background:#fff;display:none}'+
'#apv.corner .apv-list{display:block}'+
/* the live benefits wall, held to 13px or more */
'#apv .ctw{position:static;padding:0;font-size:13px!important}#apv .ctw-p{background:#fff;border:0;box-shadow:none;border-radius:0;padding:0 12px 8px;backdrop-filter:none}'+
'#apv .ctw-h{position:sticky;top:0;z-index:1;background:#fff;margin:0;padding:8px 52px 8px 0;min-height:40px;align-items:center}'+
'#apv .ctw-n{font-size:16px}#apv .ctw-t{font-size:16px}#apv .ctw-gl{font-size:13px;margin:8px 0;letter-spacing:normal;text-transform:none}#apv .ctw-i{font-size:13px;margin:0 4px 4px 0}#apv .ctw-i s{font-size:13px;letter-spacing:normal}'+
'#apv .ctw-n.done:after{content:"+"}';
document.head.appendChild(s)}
function chime(){try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();var go=function(){stopChime();var t=ac.currentTime;[[660,0],[990,.12]].forEach(function(n){var a=ac.createOscillator(),g=ac.createGain();a.frequency.value=n[0];g.gain.setValueAtTime(.18,t+n[1]);g.gain.exponentialRampToValueAtTime(.001,t+n[1]+.4);a.connect(g);g.connect(ac.destination);a.start(t+n[1]);a.stop(t+n[1]+.42);osc.push(a)});lg('chime')};
 if(ac.state==='running')go();else{lg('chime-waiting-for-gesture');var p=ac.resume(),late=Date.now();p.then(function(){if(Date.now()-late<500)go()},function(){})}}catch(e){lg('chime-failed')}}
function stopChime(){osc.forEach(function(a){try{a.stop()}catch(e){}});osc=[]}
S.card=function(host){css();var b=el('button','apv-card','<img src="/assets/brand/ct-lockup-sm.png" alt="ClaimTract"><span>These posts run from here. Tap to see.</span>');b.type='button';host.appendChild(b);
 var inView=false;if(window.IntersectionObserver)new IntersectionObserver(function(es){es.forEach(function(e){if(e.intersectionRatio>=.6){if(!inView){inView=true;lg('card-seen');chime()}}else if(e.intersectionRatio<.2)inView=false})},{threshold:[0,.2,.6]}).observe(b);
 b.addEventListener('click',S.open);return b};
function comp(c,off){var w=v.videoWidth,h=v.videoHeight>>1;if(!w)return;if(off.width!==w){off.width=w;off.height=h*2;c.width=w;c.height=h}
 var ox=off.getContext('2d',{willReadFrequently:true});ox.drawImage(v,0,0);var top=ox.getImageData(0,0,w,h),m=ox.getImageData(0,h,w,h),a=top.data,b=m.data;
 for(var i=0;i<a.length;i+=4)a[i+3]=b[i];c.getContext('2d').putImageData(top,0,0)}
function wall(cb){if(window.ctWall)return cb();var s=el('script');s.src=WALL;s.onload=cb;s.onerror=function(){lg('wall-failed')};document.head.appendChild(s)}
function runList(){if(!o||o.classList.contains('corner'))return;o.classList.add('corner');lg('list-start');var box=o.querySelector('.apv-list');
 wall(function(){if(!o)return;var w=window.ctWall(box,{step:180});var t=box.querySelector('.ctw-t'),n=box.querySelector('.ctw-n');t.textContent='benefits';
  mo=new MutationObserver(function(ms){ms.forEach(function(r){var x=r.target;if(x.classList&&x.classList.contains('ctw-i')&&x.classList.contains('in')){var over=x.getBoundingClientRect().bottom+8-box.getBoundingClientRect().bottom;if(over>0)box.scrollTop+=over}});
   if(+n.textContent===window.ctWall.count&&!n.classList.contains('done')){n.classList.add('done');lg('list-done')}});
  mo.observe(box,{subtree:true,attributes:true,attributeFilter:['class'],childList:true,characterData:true});w.show()})}
function appReady(fr){try{var d=fr.contentDocument,g=d.getElementById('tapgo');if(g)g.remove();var s=d.getElementById('spl');if(s){s.classList.add('off');s.style.display='none';var sv=d.getElementById('splv');if(sv)sv.pause()}}catch(e){lg('app-unreachable')}}
/* DENSITY-LAW: the framed app has text under 13px; inside the preview only, lift it to 13px, now and as screens change */
var fo=null;
function lift(d){var w=d.defaultView;Array.prototype.forEach.call(d.querySelectorAll('body *'),function(e){var f=parseFloat(w.getComputedStyle(e).fontSize);if(f&&f<13)e.style.setProperty('font-size','13px','important')})}
function floorText(fr){try{var d=fr.contentDocument;lift(d);fo=new MutationObserver(function(){lift(d)});fo.observe(d.body,{subtree:true,childList:true,attributes:true,attributeFilter:['class']})}catch(e){lg('app-unreachable')}}
function play(){stopChime();var tap=o.querySelector('.apv-tap'),fr=o.querySelector('iframe');tap.remove();appReady(fr);floorText(fr);o.classList.add('dim');
 /* Dec 11 (founder): Esther's "Welcome to your app" in the corner toast replaces Sophia's video; the list starts at her "Watch this" */
 var TT=window.ctEstherToast,ts=TT&&TT.lookup(VID);if(ts){o.classList.add('tst');S.te=TT.play({audio:ts.audio,vtt:ts.vtt,title:ts.title,onEnd:function(){S.te=null;lg('toast-ended');runList()},onClose:function(){S.te=null;runList()}});
  var au=S.te&&S.te.audio;if(au)au.addEventListener('timeupdate',function(){if(au.currentTime>=AT)runList()});else runList();lg('toast-playing');return}
 var c=el('canvas');c.setAttribute('aria-hidden','true');o.appendChild(c);var off=document.createElement('canvas');
 v=document.createElement('video');v.playsInline=true;v.setAttribute('playsinline','');v.preload='auto';v.src=VID;
 v.addEventListener('playing',function(){lg('video-playing')},{once:true});v.addEventListener('timeupdate',function(){if(v&&v.currentTime>=AT)runList()});
 v.addEventListener('ended',function(){lg('video-ended');runList()});v.addEventListener('error',function(){lg('video-failed');runList()});
 (function draw(){if(!o)return;comp(c,off);raf=requestAnimationFrame(draw)})();
 var p=v.play();if(p&&p.catch)p.catch(function(){lg('video-blocked');runList()})}
S.open=function(){if(o)return;css();stopChime();lg('open');prevOv=document.documentElement.style.overflow;document.documentElement.style.overflow='hidden';
 o=el('div','');o.id='apv';o.setAttribute('role','dialog');o.setAttribute('aria-label','Your app');
 o.innerHTML='<iframe title="Your ClaimTract app" src="'+APP+'" tabindex="-1"></iframe><div class="apv-list"></div><button type="button" class="apv-tap">Tap here</button><button type="button" class="apv-x" aria-label="Close">&#10005;</button>';
 document.body.appendChild(o);o.querySelector('.apv-tap').addEventListener('click',play);o.querySelector('.apv-x').addEventListener('click',S.close)};
S.close=function(){if(!o)return;stopChime();if(S.te){var t=S.te;S.te=null;try{t.stop()}catch(e){}}cancelAnimationFrame(raf);if(mo){mo.disconnect();mo=null}if(fo){fo.disconnect();fo=null}if(v){try{v.pause();v.removeAttribute('src');v.load()}catch(e){}v=null}o.remove();o=null;document.documentElement.style.overflow=prevOv;lg('closed')};
})();
