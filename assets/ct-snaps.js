/* ClaimTract card snapshots: each "Questions homeowners ask me" card gets a still from the page's own hero video,
   every card from a different moment. Falls back to the hero poster with a different crop per card; no image if neither. */
(function(){
if(window.__ctSnaps)return;window.__ctSnaps=1;
function go(){
 var cards=[].slice.call(document.querySelectorAll('.rel .rc'));if(!cards.length)return;
 var hero=document.querySelector('.hero2')||document.querySelector('.hero');
 var hv=hero&&hero.querySelector('video'),src='',poster='';
 if(hv){var s=hv.querySelector('source');src=(s&&s.getAttribute('src'))||hv.getAttribute('src')||'';poster=hv.getAttribute('poster')||''}
 if(!poster&&hero){var bg=getComputedStyle(hero).backgroundImage||'',m=bg.match(/url\(["']?([^"')]+)["']?\)/);if(m)poster=m[1]}
 if(src){try{if(new URL(src,location.href).origin!==location.origin)src=''}catch(e){src=''}}
 if(!src&&!poster)return;
 var st=document.createElement('style');st.textContent='.pv .rc{overflow:hidden}.pv .rc .rsn{position:relative;display:flex;flex-direction:column;justify-content:flex-end;gap:4px;margin:-18px -18px 4px;width:calc(100% + 36px);aspect-ratio:100/54;flex:0 0 auto;box-sizing:border-box;padding:10px 14px 12px;border-radius:var(--p-r,14px) var(--p-r,14px) 0 0;background:#2a2d33 center/cover no-repeat;overflow:hidden}.pv .rc .rsn:before{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,0) 15%,rgba(0,0,0,.45) 50%,rgba(0,0,0,.85) 100%)}.pv .rc .rsn>*{position:relative;margin:0}.pv .rc .rsn .rl{color:#4ADE80;text-shadow:0 1px 2px rgba(0,0,0,.6)}.pv .rc .rsn h3{color:#fff;font-size:15.5px;line-height:1.25;font-weight:800;text-shadow:0 1px 3px rgba(0,0,0,.55);display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}';document.head.appendChild(st);
 var n=cards.length,boxes=cards.map(function(c){var b=c.querySelector('.rsn');if(!b){b=document.createElement('span');b.className='rsn';c.insertBefore(b,c.firstChild);var rl=c.querySelector(':scope>.rl'),h=c.querySelector(':scope>h3');if(rl)b.appendChild(rl);if(h)b.appendChild(h)}return b});
 function unbox(b){while(b.firstChild)b.parentNode.insertBefore(b.firstChild,b);b.remove()}
 function fallback(){if(!poster){boxes.forEach(function(b){if(!b.dataset.ok)unbox(b)});return}
  boxes.forEach(function(b,i){if(b.dataset.ok)return;var f=n>1?i/(n-1):.5;b.style.backgroundImage='url("'+poster.replace(/"/g,'%22')+'")';b.style.backgroundSize=(130+(i%3)*12)+'%';b.style.backgroundPosition=Math.round(f*100)+'% '+[30,55,45,65][i%4]+'%'})}
 function put(i,url){var b=boxes[i];b.style.backgroundImage='url("'+url+'")';b.style.backgroundSize='cover';b.style.backgroundPosition='center';b.dataset.ok=1}
 var K='ct_snap|'+src+'|',todo=[];
 for(var i=0;i<n;i++){var c=null;try{c=src&&sessionStorage.getItem(K+i+'/'+n)}catch(e){}if(c)put(i,c);else todo.push(i)}
 if(!todo.length)return;
 if(!src){fallback();return}
 var started=0;function start(){if(started)return;started=1;capture()}
 var sec=cards[0].closest('.rel')||cards[0];
 if('IntersectionObserver' in window){var io=new IntersectionObserver(function(es){if(es.some(function(e){return e.isIntersecting})){io.disconnect();start()}},{rootMargin:'600px 0px'});io.observe(sec)}else start();
 function capture(){
  var v=document.createElement('video'),cv=document.createElement('canvas'),W=480,H=270,done=0,timer;
  cv.width=W;cv.height=H;var cx=cv.getContext('2d');
  v.muted=true;v.defaultMuted=true;v.playsInline=true;v.setAttribute('playsinline','');v.setAttribute('muted','');v.preload='metadata';
  v.style.cssText='position:fixed;left:-9999px;top:0;width:2px;height:2px;opacity:0;pointer-events:none';
  function finish(ok){if(done)return;done=1;clearTimeout(timer);if(!ok)fallback();try{v.removeAttribute('src');v.load()}catch(e){}v.remove()}
  function arm(){clearTimeout(timer);timer=setTimeout(function(){finish(false)},6000)}
  v.addEventListener('error',function(){finish(false)});
  var q=todo.slice(),cur=-1;
  function next(){if(!q.length){finish(true);return}cur=q.shift();var d=v.duration;if(!isFinite(d)||d<=0){finish(false);return}
   var t=d*(0.12+0.76*(n>1?cur/(n-1):.5));arm();
   if(Math.abs(v.currentTime-t)<0.01){draw()}else v.currentTime=t}
  function draw(){if(done)return;try{var vw=v.videoWidth,vh=v.videoHeight;if(!vw||!vh)throw 0;var r=Math.max(W/vw,H/vh),dw=vw*r,dh=vh*r;cx.drawImage(v,(W-dw)/2,(H-dh)/2,dw,dh);var u=cv.toDataURL('image/jpeg',0.72);put(cur,u);try{sessionStorage.setItem(K+cur+'/'+n,u)}catch(e){}}catch(e){finish(false);return}next()}
  v.addEventListener('seeked',function(){/* give the decoder a frame before drawing */if(v.requestVideoFrameCallback){var called=0;v.requestVideoFrameCallback(function(){if(!called){called=1;draw()}});setTimeout(function(){if(!called){called=1;draw()}},250)}else setTimeout(draw,60)});
  v.addEventListener('loadedmetadata',function(){next()},{once:true});
  arm();document.body.appendChild(v);v.src=src;try{v.load()}catch(e){}
 }
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',go);else go();
})();
