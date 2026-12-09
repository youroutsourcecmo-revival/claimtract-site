/* Record-with-teleprompter (Ezekiel, Dec 7): pick a script, front camera full screen,
   the words scroll in a light band right under the lens so the adjuster looks the homeowner in the eye.
   ctPrompter.open({scripts:[{t,words}], first, city, onDone:function(blob,mime,scriptTitle){}})
   direct:true skips the pick screen and opens the camera on scripts[0]; its back button then closes.
   wide:true (Dec 9, the intro pieces): record LANDSCAPE. The camera asks for 1280x720, and while the phone is upright a gold
   "Turn your phone sideways" pill shows over the camera and in the title. */
(function(){
 var CSS='#ctp{position:fixed;inset:0;z-index:9999;background:#0b0b0c;color:#fff;font:15px/1.45 Inter,system-ui,sans-serif;display:flex;flex-direction:column}'+
 '#ctp .cp-top{display:flex;align-items:center;gap:8px;padding:10px 12px;padding-top:max(10px,env(safe-area-inset-top))}#ctp .cp-top b{flex:1;font-size:16px}'+
 '#ctp button{font:700 15px Inter,system-ui;border:0;border-radius:99px;min-height:44px;padding:0 18px;cursor:pointer}'+
 '#ctp .cp-x{background:rgba(255,255,255,.12);color:#fff;min-width:44px;padding:0}'+
 '#ctp .cp-pick{flex:1;overflow:auto;padding:4px 14px 20px}#ctp .cp-card{background:#18181b;border:1px solid #2a2a2e;border-radius:14px;padding:12px 14px;margin:0 0 10px;cursor:pointer}'+
 '#ctp .cp-card h4{margin:0 0 4px;font-size:15px;color:#F5A524}#ctp .cp-card p{margin:0;font-size:14px;color:#d4d4d8}'+
 '#ctp .cp-stage{position:relative;flex:1;overflow:hidden;background:#000}#ctp video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}#ctp video.cp-me{transform:scaleX(-1);inset:auto;right:10px;bottom:10px;width:84px;height:112px;border-radius:12px;border:2px solid rgba(255,255,255,.5);z-index:3}#ctp .cp-mefc{position:absolute;right:10px;bottom:10px;width:84px;height:112px;z-index:4;pointer-events:none;box-sizing:border-box}#ctp .cp-mefc:after{content:"";position:absolute;left:50%;top:44%;width:44px;height:58px;transform:translate(-50%,-50%);border:2px dashed rgba(255,255,255,.75);border-radius:50%}'+
 '#ctp .cp-band{position:absolute;left:0;right:0;top:0;bottom:0;background:#0b0b0c;color:#fff;overflow:hidden;-webkit-mask-image:linear-gradient(transparent 0,#000 8%,#000 55%,transparent 80%);mask-image:linear-gradient(transparent 0,#000 8%,#000 55%,transparent 80%)}'+
 '#ctp .cp-band .cp-tx{padding:6vh 22px 0;font:600 30px/1.45 Inter,system-ui;text-align:center;will-change:transform}#ctp .cp-spd{display:flex;gap:6px;align-items:center;color:#a1a1aa;font:600 12px Inter}#ctp .cp-spd button{min-height:40px;min-width:40px;padding:0;background:rgba(255,255,255,.12);color:#fff}'+
 '#ctp .cp-cnt{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font:800 90px Inter;text-shadow:0 4px 20px rgba(0,0,0,.6);pointer-events:none}'+
 '#ctp .cp-bar{display:flex;gap:10px;justify-content:center;align-items:center;padding:12px;padding-bottom:max(12px,env(safe-area-inset-bottom))}'+
 '#ctp .cp-rec{background:#e11d48;color:#fff}#ctp .cp-go{background:#F5A524;color:#111}#ctp .cp-gh{background:rgba(255,255,255,.12);color:#fff}#ctp .cp-tm{font:700 14px Inter;min-width:52px;text-align:center;color:#fca5a5}'+
 '#ctp .cp-note{padding:0 16px 10px;color:#a1a1aa;font-size:13px}'+
 '#ctp.cp-wide video.cp-me,#ctp.cp-wide .cp-mefc{width:128px;height:72px}#ctp.cp-wide .cp-mefc:after{width:34px;height:46px}#ctp .cp-turn{display:none}#ctp.cp-wide.cp-port .cp-turn{display:block;position:absolute;left:50%;top:12px;transform:translateX(-50%);z-index:5;background:#F5A524;color:#111;font:800 15px/1.2 Inter,system-ui;padding:10px 16px;border-radius:99px;white-space:nowrap;pointer-events:none}#ctp.cp-wide.cp-port .cp-band .cp-tx{padding-top:76px}';
 function el(h){var d=document.createElement('div');d.innerHTML=h;return d.firstChild}
 function fill(t,o){return t.replace(/\{first\}/g,o.first||'your adjuster').replace(/\{city\}/g,o.city||'your area')}
 window.ctPrompter={open:function(o){
  if(!document.getElementById('ctpcss')){var st=document.createElement('style');st.id='ctpcss';st.textContent=CSS;document.head.appendChild(st)}
  var root=el('<div id="ctp" role="dialog" aria-label="Record your video"></div>');document.body.appendChild(root);document.documentElement.style.overflow='hidden';
  if(o.wide)root.classList.add('cp-wide');
  function orient(){var p=innerHeight>innerWidth;root.classList.toggle('cp-port',p);var b=root.querySelector('.cp-top b[data-rd]');if(b)b.textContent=p?'Turn your phone sideways':'Get ready'}
  if(o.wide){addEventListener('resize',orient);orient()}
  var stream=null,rec=null,chunks=[],raf=null,timer=null,blob=null,mime='',script=null;
  function stopCam(){if(stream){stream.getTracks().forEach(function(t){t.stop()});stream=null}}
  function close(){stopCam();if(raf)cancelAnimationFrame(raf);clearInterval(timer);removeEventListener('resize',orient);root.remove();document.documentElement.style.overflow=''}
  function pick(){root.innerHTML='<div class="cp-top"><b>Pick what you\'ll say</b><button class="cp-x" aria-label="Close">&times;</button></div><div class="cp-note" style="display:flex;gap:10px;align-items:flex-start;background:#18181b;border:1px solid #2a2a2e;border-radius:14px;padding:10px 12px;margin:0 14px 10px;color:#e4e4e7"><img src="/assets/esther-face.png" alt="" style="width:34px;height:34px;border-radius:50%;flex:none"><div style="flex:1"><span data-et>Being on camera makes a lot of people nervous, and that\'s normal. Record it as many times as you like until it feels right. The words roll up the screen right under your camera, so you can read them and look at the homeowner at the same time. Nobody sees it until you tap Use this. Keep your face in the middle of the circle.</span><br><button type="button" data-ep style="margin-top:6px;min-height:34px;padding:0 12px;background:rgba(255,255,255,.12);color:#fff;font:700 13px Inter;border-radius:99px">&#9654; Play</button></div></div><div class="cp-pick"></div>';
   root.querySelector('.cp-x').onclick=close;var pk=root.querySelector('.cp-pick');
   var ep=root.querySelector('[data-ep]'),ea=null;ep.onclick=function(){if(ea){ea.pause();ea=null;ep.innerHTML='&#9654; Play';return}ea=new Audio('/assets/esther/prompter-intro.mp3');ea.onended=function(){ep.innerHTML='&#9654; Play';ea=null};ea.onerror=function(){ep.textContent='Audio coming soon';ea=null};ea.play().then(function(){ep.innerHTML='&#10074;&#10074; Pause'}).catch(function(){ep.textContent='Audio coming soon'})};
   o.scripts.forEach(function(s,i){var c=el('<div class="cp-card" role="button" tabindex="0"><h4></h4><p></p></div>');c.querySelector('h4').textContent=s.t;c.querySelector('p').textContent=fill(s.words,o);c.onclick=function(){script=s;cam()};pk.appendChild(c)})}
  function cam(){root.innerHTML='<div class="cp-top"><b data-rd>'+'Get ready'+'</b><button class="cp-x" aria-label="Close">&times;</button></div><div class="cp-stage"><video class="cp-me" playsinline autoplay muted></video><i class="cp-mefc" aria-hidden="true"></i><div class="cp-band"><div class="cp-tx"></div></div><span class="cp-turn">&#8635; Turn your phone sideways</span></div><div class="cp-bar"><button class="cp-gh" data-a="back">'+(o.direct?'Cancel':'Scripts')+'</button><button class="cp-rec" data-a="rec">&#9679; Record</button></div>';
   root.querySelector('.cp-x').onclick=close;var v=root.querySelector('video'),tx=root.querySelector('.cp-tx');tx.textContent=fill(script.words,o);if(o.wide)orient();
   root.querySelector('[data-a=back]').onclick=function(){if(o.direct)return close();stopCam();pick()};root.querySelector('[data-a=rec]').onclick=function(){count(v,tx)};
   if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){tx.textContent='This browser can\'t open the camera. Try Safari or Chrome on your phone.';return}
   navigator.mediaDevices.getUserMedia({video:o.wide?{facingMode:'user',width:{ideal:1280},height:{ideal:720},aspectRatio:{ideal:16/9}}:{facingMode:'user',width:{ideal:1280},height:{ideal:720}},audio:true}).then(function(s){stream=s;v.srcObject=s}).catch(function(){tx.textContent='We need your camera and microphone. Allow them in your browser settings, then tap '+(o.direct?'Cancel':'Scripts')+' and try again.'})}
  function count(v,tx){if(!stream)return;var st=root.querySelector('.cp-stage'),c=el('<div class="cp-cnt">3</div>');st.appendChild(c);root.querySelector('.cp-bar').style.visibility='hidden';var n=3;
   var t=setInterval(function(){n--;if(n>0){c.textContent=n}else{clearInterval(t);c.remove();go(v,tx)}},800)}
  function go(v,tx){var bar=root.querySelector('.cp-bar');bar.style.visibility='visible';bar.innerHTML='<div class="cp-spd"><button data-a="slow" aria-label="Slower">&minus;</button>Speed<button data-a="fast" aria-label="Faster">+</button></div><span class="cp-tm">0:00</span><button class="cp-rec" data-a="stop">&#9632; Stop</button>';
   root.querySelector('.cp-top b').textContent='Recording';
   var types=['video/mp4;codecs=avc1','video/mp4','video/webm;codecs=vp9,opus','video/webm'];mime='';for(var i=0;i<types.length;i++){if(window.MediaRecorder&&MediaRecorder.isTypeSupported&&MediaRecorder.isTypeSupported(types[i])){mime=types[i];break}}
   chunks=[];try{rec=mime?new MediaRecorder(stream,{mimeType:mime,videoBitsPerSecond:1500000}):new MediaRecorder(stream)}catch(e){rec=new MediaRecorder(stream)}mime=rec.mimeType||mime||'video/mp4';
   rec.ondataavailable=function(e){if(e.data&&e.data.size)chunks.push(e.data)};rec.onstop=function(){blob=new Blob(chunks,{type:mime.split(';')[0]});review()};rec.start(1000);
   var words=fill(script.words,o).split(/\s+/).length,band=root.querySelector('.cp-band'),wps=2.0,pos=0,last=performance.now(),paused=false;
   var lh=parseFloat(getComputedStyle(tx).lineHeight)||43,textH=tx.scrollHeight;
   function pxps(){var lines=Math.max(1,textH/lh);return textH/(words/wps)}
   function step(now){var dt=(now-last)/1000;last=now;if(!paused){pos=Math.min(textH-lh*1.5,pos+pxps()*dt);tx.style.transform='translateY('+(-pos)+'px)'}raf=requestAnimationFrame(step)}
   setTimeout(function(){last=performance.now();raf=requestAnimationFrame(step)},1200);
   var s0=Date.now(),tm=root.querySelector('.cp-tm');timer=setInterval(function(){var s=Math.floor((Date.now()-s0)/1000);tm.textContent=Math.floor(s/60)+':'+('0'+s%60).slice(-2);if(s>=90)stop()},250);
   root.querySelector('[data-a=slow]').onclick=function(){wps=Math.max(1.2,wps-0.3)};
   root.querySelector('[data-a=fast]').onclick=function(){wps=Math.min(3.4,wps+0.3)};
   band.onclick=function(){paused=!paused};
   function stop(){clearInterval(timer);if(raf)cancelAnimationFrame(raf);if(rec&&rec.state!=='inactive')rec.stop();stopCam()}
   root.querySelector('[data-a=stop]').onclick=stop}
  function review(){var u=URL.createObjectURL(blob);root.innerHTML='<div class="cp-top"><b>How does it look?</b><button class="cp-x" aria-label="Close">&times;</button></div><div class="cp-stage"><video playsinline controls></video></div><div class="cp-bar"><button class="cp-gh" data-a="again">Record again</button><button class="cp-go" data-a="use">Use this</button></div>';
   root.querySelector('.cp-x').onclick=close;var v=root.querySelector('video');v.src=u;
   root.querySelector('[data-a=again]').onclick=function(){URL.revokeObjectURL(u);cam()};
   root.querySelector('[data-a=use]').onclick=function(){var b=blob,m=mime,t=script.t;close();o.onDone&&o.onDone(b,m,t)}}
  if(o.direct&&o.scripts&&o.scripts[0]){script=o.scripts[0];cam()}else pick();
 }};
})();
