/* HumanBot clips are stacked videos: picture on top, see-through mask below.
   ctHbAlpha(url, host, opts) draws Esther cut out on a canvas (same method as the app's explainer player).
   Returns {el, video, stop()}. opts: {height:'220px', onEnd:fn} */
(function(){
 window.ctHbAlpha=function(url,host,o){o=o||{};
  var wrap=document.createElement('div');wrap.style.cssText='position:relative;display:flex;justify-content:center;align-items:flex-end;height:'+(o.height||'220px');
  var c=document.createElement('canvas');c.style.cssText='height:100%;max-width:100%;display:block';var x=c.getContext('2d');
  var off=document.createElement('canvas'),ox=off.getContext('2d',{willReadFrequently:true});
  var v=document.createElement('video');v.playsInline=true;v.setAttribute('playsinline','');v.crossOrigin='anonymous';v.preload='auto';v.style.display='none';v.src=url;
  var tap=document.createElement('button');tap.type='button';tap.textContent='▶ Tap to hear Esther';tap.style.cssText='position:absolute;left:50%;bottom:8px;transform:translateX(-50%);display:none;border:0;border-radius:99px;background:rgba(17,24,39,.85);color:#fff;font:700 13px Inter,system-ui;padding:8px 14px;min-height:40px;cursor:pointer';
  wrap.appendChild(c);wrap.appendChild(v);wrap.appendChild(tap);host.appendChild(wrap);
  var raf=null,crop=null,n=0;
  function draw(){var W=v.videoWidth,H=v.videoHeight>>1;if(!W||!H)return;if(off.width!==W||off.height!==H*2){off.width=W;off.height=H*2;crop=null}
   ox.drawImage(v,0,0);var rgb=ox.getImageData(0,0,W,H),a=ox.getImageData(0,H,W,H),p=rgb.data,q=a.data,need=!crop||n%30===0,x0=W,x1=0;
   for(var i=0;i<p.length;i+=4){var al=q[i];p[i+3]=al;if(need&&al>40){var xx=(i>>2)%W;if(xx<x0)x0=xx;if(xx>x1)x1=xx}}
   if(need&&x1>x0){var a0=Math.max(0,x0-6),a1=Math.min(W-1,x1+6);crop=crop?{x0:Math.min(crop.x0,a0),x1:Math.max(crop.x1,a1)}:{x0:a0,x1:a1}}
   var cc=crop||{x0:0,x1:W-1},cw=cc.x1-cc.x0+1;ox.putImageData(rgb,0,0);if(c.width!==cw||c.height!==H){c.width=cw;c.height=H}x.clearRect(0,0,cw,H);x.drawImage(off,cc.x0,0,cw,H,0,0,cw,H);n++}
  function loop(){if(v.paused||v.ended){raf=null;return}try{draw()}catch(e){}raf=requestAnimationFrame(loop)}
  function go(){var pr=v.play();if(pr&&pr.then)pr.then(function(){tap.style.display='none';if(!raf)loop()}).catch(function(){v.muted=true;v.play().then(function(){tap.style.display='block';if(!raf)loop()}).catch(function(){tap.style.display='block'})})}
  tap.onclick=function(){v.muted=false;try{v.currentTime=0}catch(e){}v.play().then(function(){tap.style.display='none';if(!raf)loop()}).catch(function(){})};
  v.addEventListener('loadeddata',function(){try{draw()}catch(e){}});
  v.addEventListener('ended',function(){if(o.onEnd)o.onEnd()});
  go();
  return {el:wrap,video:v,stop:function(){try{v.pause()}catch(e){}if(raf)cancelAnimationFrame(raf);wrap.remove()}};
 };
})();
