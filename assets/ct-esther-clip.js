/* captions on for every spoken video and Esther voice (Dec 11): assets/ct-captions.js */
(function(){[window,window.parent].forEach(function(w){try{var d=w.document;if(w.__ctCap||d.getElementById('ctcap-js'))return;var s=d.createElement('script');s.id='ctcap-js';s.src='/assets/ct-captions.js?v=1211sq';(d.head||d.documentElement).appendChild(s)}catch(e){}})})();
/* Esther toast (Dec 11): a clip declared in ct-esthertoast.js plays as a voice + talking-face toast instead of a video */
(function(){try{if(window.ctEstherToast||document.getElementById('cetst-js'))return;var s=document.createElement('script');s.id='cetst-js';s.src='/assets/ct-esthertoast.js?v=2';(document.head||document.documentElement).appendChild(s)}catch(e){}})();
/* Corner Esther: a green-screen clip keyed live on a canvas, standing in the lower-right corner.
   Works on every phone (no alpha-video support needed). Ezekiel 11/29.
   ctEstherClip({src, poster, host, id, onEnd}) -> element; el.stop() removes it. */
(function(){
 var CSS='.ctx-e{position:absolute;right:0;bottom:0;width:44%;max-width:260px;aspect-ratio:1/1;z-index:440;pointer-events:auto;transition:opacity .45s,transform .45s;-webkit-tap-highlight-color:transparent}'+
  '.ctx-e.out{opacity:0;transform:translateY(12px);pointer-events:none}'+
  '.ctx-e canvas{width:100%;height:100%;display:block;-webkit-mask-image:linear-gradient(to bottom,#000 78%,transparent 100%);mask-image:linear-gradient(to bottom,#000 78%,transparent 100%)}'+
  '.ctx-e .x{position:absolute!important;top:6%;right:16%;flex:none!important;width:26px!important;height:26px!important;min-height:0!important;border:0;border-radius:50%!important;background:rgba(0,0,0,.6)!important;color:#fff!important;font:700 15px/26px Inter,sans-serif!important;text-align:center;cursor:pointer;padding:0!important}'+
  '.ctx-e .snd{position:absolute;left:50%;bottom:10px;transform:translateX(-50%);display:none;align-items:center;gap:5px;background:rgba(0,0,0,.7);color:#fff;font:700 11.5px Inter,sans-serif;border-radius:14px;padding:6px 10px;white-space:nowrap}'+
  '.ctx-e.muted .snd{display:flex}'+
  '.ctx-e.paused canvas{opacity:.75}'+
  '.ctx-e.lft{left:0;right:auto;max-width:200px}.ctx-e.lft .x{right:auto;left:16%}.ctx-e .x::after{content:"";position:absolute;inset:-7px}'+
  '@media (min-width:700px){.ctx-e{width:30%}}';
 function css(){if(document.getElementById('ctx-e-css'))return;var s=document.createElement('style');s.id='ctx-e-css';s.textContent=CSS;document.head.appendChild(s)}

 function key(ctx,w,h){
  var im=ctx.getImageData(0,0,w,h),d=im.data,i,r,g,b,m,s,a;
  for(i=0;i<d.length;i+=4){
   r=d[i];g=d[i+1];b=d[i+2];m=r>b?r:b;s=g-m;
   if(s>14&&g>60){a=1-(s-14)/34;if(a<0)a=0;d[i+3]=a*a*255|0}
   if(g>m)d[i+1]=m;   /* take the green tint off her edges */
  }
  ctx.putImageData(im,0,0);
 }

 window.ctEstherClip=function(o){
  o=o||{};
  /* toast switch: o.toast = {audio, vtt, title}, or the clip is listed in ct-esthertoast.js (loaded with the page) */
  var T=window.ctEstherToast,sp=o.toast||(T&&T.lookup(o.src));if(sp&&T){if(o.id){var o0=document.getElementById(o.id);if(o0&&o0.stop)o0.stop()}var te=T.play({audio:sp.audio,vtt:sp.vtt,title:sp.title,onEnd:o.onEnd,onClose:o.onClose});if(te&&o.id)te.id=o.id;return te||document.createElement('div')}
  css();var host=o.host||document.getElementById('app')||document.body;
  if(o.id){var old=document.getElementById(o.id);if(old&&old.stop)old.stop()}
  var CW=o.cw||360,CH=o.ch||360;var el=document.createElement('div');el.className='ctx-e'+(o.side==='left'?' lft':'');if(o.id)el.id=o.id;if(o.bottom)el.style.bottom=o.bottom;if(o.width)el.style.width=o.width;el.style.aspectRatio=CW+'/'+CH;
  var who=o.who||'Esther';el.innerHTML='<canvas width="'+CW+'" height="'+CH+'" aria-label="'+who+'"></canvas><button class="x" type="button" aria-label="Close">&times;</button><div class="snd">&#128264; Tap to hear '+who+'</div>';
  var cv=el.querySelector('canvas'),ctx=cv.getContext('2d',{willReadFrequently:true}),v=document.createElement('video'),raf=0,done=false;
  v.src=o.src;v.playsInline=true;v.setAttribute('playsinline','');v.setAttribute('webkit-playsinline','');v.preload='auto';v.crossOrigin='anonymous';
  if(o.poster){var p=new Image();p.onload=function(){if(v.currentTime===0){ctx.drawImage(p,0,0,CW,CH);key(ctx,CW,CH)}};p.src=o.poster}
  function draw(){if(done)return;if(v.readyState>=2){ctx.clearRect(0,0,CW,CH);ctx.drawImage(v,0,0,CW,CH);key(ctx,CW,CH)}raf=requestAnimationFrame(draw)}
  function stop(){if(done)return;done=true;cancelAnimationFrame(raf);try{v.pause()}catch(_){}el.classList.add('out');setTimeout(function(){el.remove()},480)}
  el.stop=stop;
  function go(muted){v.muted=!!muted;el.classList.toggle('muted',!!muted);return v.play()}
  v.addEventListener('playing',function(){el.classList.remove('paused')});
  v.addEventListener('pause',function(){if(!v.ended)el.classList.add('paused')});
  v.addEventListener('ended',function(){if(o.onEnd)try{o.onEnd()}catch(_){}stop()});
  v.addEventListener('error',function(){stop()});
  el.addEventListener('click',function(e){
   e.stopPropagation();
   if(e.target.closest('.x')){try{window.track&&track('esther_clip_close',{at:Math.round(v.currentTime)})}catch(_){}stop();return}
   if(v.muted){v.muted=false;el.classList.remove('muted');if(v.paused)v.play().catch(function(){});return}
   if(v.paused)v.play().catch(function(){});else v.pause();
  });
  host.appendChild(el);draw();
  if(o.muted)go(true).catch(function(){});else go(false).catch(function(){go(true).catch(function(){})});
  return el;
 };
})();

/* one voice at a time: tell the parent page when Esther is on, so Ezekiel's full-size avatar steps aside (Ezekiel Dec 9) */
(function(){if(window.__ctTW)return;window.__ctTW=1;var SEL='.cte,.ctl-fe,.ctx-e:not(.out)',last=null,q=0;
function chk(){q=0;var on=document.documentElement.classList.contains('ct-esther-talk')||!!document.querySelector(SEL);if(on===last)return;last=on;try{if(window.parent!==window)window.parent.postMessage({ct:'esther-talk',on:on},'*')}catch(e){}}
function sch(){if(!q){q=1;requestAnimationFrame(chk)}}
try{new MutationObserver(sch).observe(document.documentElement,{subtree:true,childList:true,attributes:true,attributeFilter:['class']})}catch(e){}})();
