/* Esther toast (Dec 11): a clip declared in ct-esthertoast.js plays as a voice + talking-face toast instead of a video */
(function(){try{if(window.ctEstherToast||document.getElementById('cetst-js'))return;var s=document.createElement('script');s.id='cetst-js';s.src='/assets/ct-esthertoast.js?v=3';(document.head||document.documentElement).appendChild(s)}catch(e){}})();
/* Homeowner binder: Esther explains each button once, ever (server-tracked). Text card until her video exists. */
(function(){
 'use strict';
 var Q=new URLSearchParams(location.search),C=Q.get('c')||'',K=Q.get('k')||'';if(!C||!K)return;
 var QS='c='+encodeURIComponent(C)+'&k='+encodeURIComponent(K),CL={},SEEN={},queue=[],busy=false;
 var MAP={call:'ho_call',cbk:'ho_callback',vcall:'ho_video',cam:'ho_photo',clip:'ho_file',scan:'ho_scan',perm:'ho_story',voice:'ho_voice',ask:'ho_ask',grab:'ho_binder',shr:'ho_share'};
 function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
 function mark(k){SEEN[k]=1;return fetch('/api/binder/claim/explainer-seen?'+QS,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({key:k})}).then(function(r){return r.json()}).catch(function(){return{first:true}})}
 var HB={};
 function hbUrl(id){return fetch('https://humanchat.net/campaign/pub/'+encodeURIComponent(id)).then(function(r){return r.json()}).then(function(c){c=c.campaign||c;var m=c.media||{};if(!m.filename||!m.userId)return null;var f=String(m.filename);return 'https://humanchat.net/uploads/media/'+m.userId+'/'+f.slice(0,2)+'/'+f.slice(2,4)+'/'+f}).catch(function(){return null})}
 function hasVideo(k){return HB[k]?hbUrl(HB[k]):Promise.resolve(null)}
 function card(k){
  var c=CL[k];if(!c)return Promise.resolve();
  return mark(k).then(function(j){if(j&&j.first===false)return;
   /* toast switch: an entry in esther-clips.json with "audio" (and "vtt") plays as the Esther toast */
   var TT=window.ctEstherToast,TS=TT&&(c.audio?{audio:c.audio,vtt:c.vtt,title:c.caption}:TT.lookup(c.video));
   if(TS)return new Promise(function(done){var el=TT.play({audio:TS.audio,vtt:TS.vtt,title:TS.title||c.caption,onEnd:done,onClose:done});if(!el)done()});
   return hasVideo(k).then(function(v){return new Promise(function(done){
   var el=document.createElement('div');el.id='hoe';el.setAttribute('role','dialog');el.setAttribute('aria-label','Esther: '+c.caption);
   el.style.cssText='position:fixed;left:50%;transform:translateX(-50%);bottom:calc(var(--mbh,48px) + 36px);z-index:60;width:min(360px,calc(100vw - 24px));background:#111827;color:#fff;border-radius:16px;padding:10px;box-shadow:0 10px 30px rgba(0,0,0,.35);font:14px/1.4 Inter,system-ui';
   el.innerHTML='<div style="display:flex;align-items:center;gap:8px;margin-bottom:6px"><img src="/assets/esther-face.png" alt="" style="width:32px;height:32px;border-radius:50%"><b style="flex:1">'+esc(c.caption)+'</b><button type="button" data-x aria-label="Close" style="background:none;border:0;color:#fff;font-size:20px;min-width:40px;min-height:40px;cursor:pointer">&times;</button></div>'+
    (v?'<div data-v></div>':'<p style="margin:0">'+esc(c.words)+'</p>');
   document.body.appendChild(el);
   function close(){el.remove();done()}
   el.querySelector('[data-x]').onclick=close;
   var slot=el.querySelector('[data-v]'),pl=null;if(slot){var start=function(){pl=window.ctHbAlpha(v,slot,{height:'40vh',onEnd:function(){setTimeout(close,600)}})};if(window.ctHbAlpha)start();else{var sc=document.createElement('script');sc.src='/assets/ct-hbalpha.js?v=1';sc.onload=start;document.head.appendChild(sc)}}
   var cl0=close;close=function(){if(pl)pl.stop();cl0()};el.querySelector('[data-x]').onclick=close;
  })})})
 }
 function run(){if(busy||!queue.length)return;busy=true;var k=queue.shift();card(k).then(function(){busy=false;run()})}
 function want(k){if(SEEN[k]||!CL[k]||queue.indexOf(k)>=0)return;queue.push(k);run()}
 document.addEventListener('click',function(e){
  if(e.target.closest('#hoe'))return;
  var b=e.target.closest('button,[id]');while(b&&!MAP[b.id])b=b.parentElement&&b.parentElement.closest('[id]');
  if(b&&MAP[b.id])want(MAP[b.id]);
 },true);
 Promise.all([fetch('/assets/esther-clips.json').then(function(r){return r.json()}),fetch('/api/binder/claim?'+QS).then(function(r){return r.json()}),fetch('/assets/esther-hb.json').then(function(r){return r.json()}).catch(function(){return{}})]).then(function(a){
  CL=a[0]||{};HB=a[2]||{};(a[1]&&a[1].explainers_seen||[]).forEach(function(k){SEEN[k]=1});
  want('ho_intro');want('ho_sophia');
 }).catch(function(){});
})();
