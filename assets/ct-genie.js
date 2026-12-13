/* CT-GENIE: after the logo splash, Sophia's welcome + tools video plays on every visit, then pours (Mac Genie) into the
   Sophia tab. Tapping Sophia pours her back out of the tab before the walk opens. */
(function(){
var SRC='/assets/sophia-tools-v8-sp.mp4?v=1' /* stacked: color on top, Sophia cutout mask below (11/29); v6 '50 tools ... freemium' (12/1) */,Q=new URLSearchParams(location.search),
 ID=Q.get('id')||Q.get('uid')||Q.get('c')||'anon',K='ct_sx_tools_'+ID,app=document.getElementById('app');
if(!app)return;
var st=document.createElement('style');st.textContent='#sgx{position:absolute;inset:0;z-index:94;pointer-events:none}#sgx canvas{position:absolute;inset:0;width:100%;height:100%}#sgx .gb{position:absolute;z-index:3;right:10px;top:max(34px,calc(env(safe-area-inset-top,0px) + 6px));display:flex;gap:6px;pointer-events:auto}#sgx .gb button{border:0;border-radius:99px;background:rgba(11,31,58,.82);color:#fff;font:700 13px Inter;padding:0 14px;min-height:40px;cursor:pointer}[data-tab=sophia].gpul svg,[data-tab=sophia].gpul i:first-child{animation:gpul .45s 2}@keyframes gpul{50%{transform:scale(1.55)}}';document.head.appendChild(st);
function seen(){try{return sessionStorage.getItem('ct_sx_once')==='1'}catch(e){return false}} /* once per visit, never twice in one visit (Ezekiel 12/5) */
function mark(){try{localStorage.setItem(K,'1')}catch(e){}}
function tabEl(){var a=document.querySelectorAll('[data-tab="sophia"]'),b=null;for(var i=0;i<a.length;i++){var r=a[i].getBoundingClientRect();if(r.width>0&&r.height>0)b=a[i]}return b}
function navH(){var t=tabEl(),n=t&&t.closest('.nav'),A=app.getBoundingClientRect();return n?Math.max(40,A.bottom-n.getBoundingClientRect().top):58}
var ease=function(t){return t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2},cl=function(t){return Math.max(0,Math.min(1,t))};
function mk(){var d=document.createElement('div');d.id='sgx';d.innerHTML='<canvas></canvas>';app.appendChild(d);var c=d.firstChild,A=app.getBoundingClientRect(),k=Math.min(2,window.devicePixelRatio||1);c.width=Math.round(A.width*k);c.height=Math.round(A.height*k);return{d:d,c:c,x:c.getContext('2d'),k:k,A:A}}
function cover(src){var sw=src.videoWidth||src.naturalWidth||src.width,sh=src.videoHeight||src.naturalHeight||src.height;return{sw:sw,sh:sh}}
function full(o,src,Hv){var W=o.c.width,s=cover(src),r=W/Hv,cw=Math.min(s.sw,s.sh*r),ch=cw/r,sx=(s.sw-cw)/2,sy=Math.max(0,(s.sh-ch)*.35);return{sx:sx,sy:sy,cw:cw,ch:ch}}
function genie(o,src,p){var x=o.x,W=o.c.width,H=o.c.height,Hv=H-navH()*o.k,t=tabEl(),T={x:W*.9,y:H-20*o.k,w:20*o.k};
 if(t){var r=t.getBoundingClientRect(),i=t.querySelector('svg')||t;var ri=i.getBoundingClientRect();T={x:(ri.left+ri.width/2-o.A.left)*o.k,y:(ri.top+ri.height/2-o.A.top)*o.k,w:Math.max(14,ri.width)*o.k}}
 var g=full(o,src,Hv),S=110;x.clearRect(0,0,W,H);
 var q=function(f){return cl(p*1.7-(1-f)*.7)},Y=function(f){var e=ease(q(f));return f*Hv+(T.y-f*Hv)*e};
 for(var i=0;i<S;i++){var f=i/S,y1=Y(f),y2=Y((i+1)/S);if(y2-y1<.2)continue;var e=ease(cl(q(f)*1.25)),w=W+(T.w-W)*e,cx=W/2+(T.x-W/2)*e;
  x.drawImage(src,g.sx,g.sy+f*g.ch,g.cw,g.ch/S+1,cx-w/2,y1,w,y2-y1+1)}}
function pour(o,src,rev,ms,done){var t0=null;function f(ts){if(!t0)t0=ts;var p=cl((ts-t0)/ms);genie(o,src,rev?1-p:p);if(p<1)requestAnimationFrame(f);else done()}requestAnimationFrame(f)}
function pulse(){var t=tabEl();if(!t)return;t.classList.remove('gpul');void t.offsetWidth;t.classList.add('gpul');setTimeout(function(){t.classList.remove('gpul')},1000)}
var busy=false;
/* Dec 9 (founder): inside the sample claim binder (the sample page's Claim binder tile) the photoreal intro never plays; cartoon Esther speaks there instead (ct-messages.js) */
function inBinder(){try{var f=window.frameElement;return !!(f&&f.title==='Claim binder')}catch(e){return false}}
function intro(){if(busy||seen()||document.getElementById('sgx'))return;if(/[?&]stage=/.test(location.search))return;if(inBinder())return;busy=true;/* Dec 12: plays for every plan (the old free-plan gate never matched once plans changed) */try{sessionStorage.setItem('ct_sx_once','1')}catch(e){}
 /* Dec 11 (founder): Esther's "Welcome to your app" plays in the corner toast (ct-esthertoast.js) instead of Sophia's video.
    At her "Watch this" the benefits wall fills the app, and when she's done it folds away and the Sophia tab pulses. */
 /* Dec 12 (founder): Sophia's own welcome, full screen, then the genie (Esther's toast version kept below, switched off) */
 var TT=window.ctEstherToast,ts=null;if(ts){var g=null,gw=null,te=null,fin=false,
   wall=function(){if(g||fin)return;g=mk();var h=Math.round(g.A.height-navH()),b=document.createElement('div');b.style.cssText='position:absolute;left:0;right:0;top:0;height:'+h+'px;background:#fff;z-index:0';g.d.insertBefore(b,g.c);
    var w=document.createElement('div');w.style.cssText='position:absolute;left:0;right:0;top:0;height:'+h+'px;z-index:1;overflow:hidden';g.d.insertBefore(w,g.c);if(window.ctWall){gw=ctWall(w,{behind:1,fill:1,wrap:1,step:300});gw.show()}},
   end=function(){if(fin)return;fin=true;mark();var rm=function(){if(g&&g.d.parentNode)g.d.remove();busy=false;pulse()};if(gw){try{gw.hide(rm)}catch(e){rm()}setTimeout(rm,1500)}else rm()};
  te=TT.play({audio:ts.audio,vtt:ts.vtt,title:ts.title,onEnd:end,onClose:end});
  var au=te&&te.audio;if(!au){busy=false;return}
  au.addEventListener('timeupdate',function(){if(au.currentTime>=5.9)wall()});
  try{window.ctLog&&window.ctLog('video_play',{what:'welcome-app toast'})}catch(e){}
  return}
 var o=mk(),v=document.createElement('video');v.src=SRC;v.playsInline=true;v.setAttribute('playsinline','');v.preload='auto';
 var bar=document.createElement('div');bar.className='gb';bar.innerHTML='<button data-g="snd" style="display:none">Tap for sound</button><button data-g="skip">Skip</button>';o.d.appendChild(bar);
 var raf=null,gone=false,fc=document.createElement('canvas'),fx=fc.getContext('2d'),off=document.createElement('canvas'),ox=off.getContext('2d',{willReadFrequently:true}),W8=null;
 var A0=o.A,hv0=Math.round(A0.height-navH()),bg=document.createElement('div');bg.style.cssText='position:absolute;left:0;right:0;top:0;height:'+hv0+'px;background:#fff;z-index:0';o.d.insertBefore(bg,o.c);
 var wh=document.createElement('div');wh.style.cssText='position:absolute;left:0;right:0;top:0;height:'+hv0+'px;z-index:1;overflow:hidden';o.d.insertBefore(wh,o.c);o.c.style.zIndex='2';
 function comp(){var w=v.videoWidth,h=v.videoHeight>>1;if(!w)return false;if(off.width!==w){off.width=w;off.height=h*2;fc.width=w;fc.height=h}ox.drawImage(v,0,0);var c=ox.getImageData(0,0,w,h),m=ox.getImageData(0,h,w,h),a=c.data,b=m.data;for(var i=0;i<a.length;i+=4)a[i+3]=b[i];fx.putImageData(c,0,0);return true}
 function draw(){if(gone)return;var H=o.c.height,Hv=H-navH()*o.k;o.x.clearRect(0,0,o.c.width,H);if(comp()){var g=full(o,fc,Hv);o.x.drawImage(fc,g.sx,g.sy,g.cw,g.ch,0,0,o.c.width,Hv)}
  /* Dec 12: only her welcome for now ("...This is where you run it."), then she pours into the Sophia tab; the benefits part is tabled */
  if(v.currentTime>=4.2){out();return}raf=requestAnimationFrame(draw)}
 function out(){if(gone)return;gone=true;cancelAnimationFrame(raf);mark();bar.remove();try{v.pause()}catch(e){}var pc=document.createElement('canvas');pc.width=fc.width||540;pc.height=fc.height||960;var px=pc.getContext('2d');px.fillStyle='#fff';px.fillRect(0,0,pc.width,pc.height);try{px.drawImage(fc,0,0)}catch(e){}var did=0,go2=function(){if(did)return;did=1;try{bg.remove();wh.remove()}catch(e){}try{pour(o,pc,false,1000,function(){o.d.remove();busy=false;pulse()})}catch(e){o.d.remove();busy=false}};setTimeout(go2,900);setTimeout(function(){if(o.d.parentNode){o.d.remove();busy=false}},2600);if(W8){try{W8.hide(go2)}catch(e){go2()}}else go2()}
 bar.addEventListener('click',function(e){var b=e.target.closest('[data-g]');if(!b)return;e.stopPropagation();if(b.dataset.g==='snd'){v.muted=false;b.style.display='none'}else{lg('video_skip');out()}});
 function lg(n){try{window.ctLog&&window.ctLog(n,{what:'sophia-tools intro',val:Math.round(v.currentTime)})}catch(e){}}v.addEventListener('playing',function(){lg('video_play')},{once:true});v.addEventListener('ended',function(){lg('video_end')});v.addEventListener('ended',out);v.addEventListener('playing',function(){if(!raf)draw()});
 v.muted=false;var pr=v.play();if(pr&&pr.catch)pr.catch(function(){v.muted=true;bar.querySelector('[data-g=snd]').style.display='';v.play().catch(out)})}
/* reverse: pour Sophia out of the tab, then open the walk */
var still=null;function prep(){if(still)return;still=new Image();still.src='/assets/sophia-back.jpg'}
var pass=false;
function hook(){document.addEventListener('click',function(e){var t=e.target.closest&&e.target.closest('[data-tab="sophia"]');
 if(!t||pass||busy||!t.classList.contains('nup')||document.getElementById('wlk')||!still||!still.complete||!still.naturalWidth)return;
 e.preventDefault();e.stopImmediatePropagation();busy=true;var o=mk();
 pour(o,still,true,650,function(){busy=false;pass=true;try{t.click()}finally{pass=false}var w=document.getElementById('wlk'),dn=false,rm=function(){if(dn)return;dn=true;setTimeout(function(){o.d.remove()},250)};if(w)w.addEventListener('load',function(){setTimeout(rm,500)});setTimeout(rm,2500)})},true)}
function tapWait(){var c=document.createElement('div');c.id='tapgo';c.style.cssText='position:absolute;inset:0;z-index:510;cursor:pointer;background:transparent';c.setAttribute('data-track','Tap to start (phone)');c.innerHTML='<span style="position:absolute;left:50%;bottom:16%;transform:translateX(-50%);display:inline-flex;align-items:center;gap:8px;padding:14px 22px;border-radius:999px;background:#0B0F17;color:#fff;font:800 16px/1 Inter,system-ui,sans-serif;box-shadow:0 0 0 3px rgba(245,165,36,.85),0 10px 24px rgba(0,0,0,.4);white-space:nowrap;animation:tapgo 1.6s ease-in-out infinite">&#9654;&nbsp;Tap here to start</span><style>@keyframes tapgo{50%{transform:translateX(-50%) scale(1.06)}}</style>';app.appendChild(c);
 function go(){if(!c.parentNode)return;c.remove();try{parent.postMessage({ct:'started'},'*')}catch(e){}window.__ctTapped=1;var sp=document.getElementById('spl');if(sp&&!sp.classList.contains('off')&&typeof window.ctSplashTap==='function'){window.ctSplashTap(intro)}else if(sp&&!sp.classList.contains('off')&&typeof window.ctSplashEnd==='function'){window.ctSplashEnd();setTimeout(intro,500)}else intro()}
 c.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();go()});
 addEventListener('message',function(e){if(e.data&&e.data.ct==='start')go()})}
function start(){prep();hook();
 if(Q.has('tap')){tapWait();return} /* home-page phone: nothing plays until tapped (Ezekiel 11/26) */
 var spl=document.getElementById('spl');
 if(spl&&!spl.classList.contains('off')){var mo=new MutationObserver(function(){if(spl.classList.contains('off')){mo.disconnect();setTimeout(intro,450)}});mo.observe(spl,{attributes:true,attributeFilter:['class']})}
 else setTimeout(intro,600)}
window.ctGenieBack=function(done){prep();if(busy||!still||!still.complete||!still.naturalWidth||document.getElementById('sgx')){done();return}busy=true;var o=mk();genie(o,still,0);done();pour(o,still,false,800,function(){o.d.remove();busy=false;pulse()})};
window.ctGenieReplay=function(){try{localStorage.removeItem(K)}catch(e){}intro()};
start();
})();
