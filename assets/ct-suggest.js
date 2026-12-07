/* "Suggest better words" (Ezekiel, Dec 7): Pro members and founders help shape ClaimTract.
   window.ctSuggest(key, label, currentWords). Also adds a link under each row of "Your message videos". */
(function(){
 'use strict';
 function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
 function isPro(){try{return !(typeof plan==='undefined'||plan==='free'||plan==='trial')||!!(window.ME&&ME.adjuster&&ME.adjuster.founder)}catch(e){return false}}
 function sheet(html){var o=document.createElement('div');o.className='ctsg';o.style.cssText='position:fixed;inset:0;z-index:9000;background:rgba(0,0,0,.45);display:flex;align-items:flex-end;justify-content:center';
  o.innerHTML='<div style="background:#fff;color:#111;width:100%;max-width:480px;border-radius:18px 18px 0 0;padding:16px 16px max(16px,env(safe-area-inset-bottom));font:14px/1.45 Inter,system-ui;max-height:85vh;overflow:auto">'+html+'</div>';
  o.addEventListener('click',function(e){if(e.target===o||e.target.closest('[data-x]'))o.remove()});document.body.appendChild(o);return o}
 window.ctSuggest=function(key,label,cur){
  if(!isPro()){var u=sheet('<div style="display:flex;align-items:center;gap:8px"><b style="flex:1;font-size:16px">&#128081; Help shape ClaimTract</b><button data-x style="border:0;background:none;font-size:22px;min-width:40px;min-height:40px">&times;</button></div><p style="margin:6px 0 12px">Pro members and founders suggest better words for scripts like this one. When we use yours, every adjuster sees your name under it.</p><button data-up style="width:100%;min-height:44px;border:0;border-radius:99px;background:#F5A524;font:700 15px Inter">See Pro</button>');
   u.querySelector('[data-up]').onclick=function(){u.remove();try{if(typeof go==='function')go('plans');else location.hash='plans'}catch(e){}};return}
  var o=sheet('<div style="display:flex;align-items:center;gap:8px"><b style="flex:1;font-size:16px">Suggest better words</b><button data-x style="border:0;background:none;font-size:22px;min-width:40px;min-height:40px">&times;</button></div>'+
   '<small style="color:#666">'+esc(label||key)+'</small>'+(cur?'<p style="margin:8px 0;padding:8px 10px;background:#f6f4ef;border-radius:10px;font-size:13px">'+esc(cur)+'</p>':'')+
   '<textarea data-t rows="5" style="width:100%;box-sizing:border-box;border:1px solid #ddd;border-radius:10px;padding:10px;font:14px Inter" placeholder="How would you say it to a homeowner?"></textarea>'+
   '<div style="display:flex;gap:8px;margin-top:10px"><button data-v style="flex:1;min-height:44px;border:1px solid #ddd;background:#fff;border-radius:99px;font:600 14px Inter">&#127908; Say it</button><button data-s style="flex:1;min-height:44px;border:0;background:#111;color:#fff;border-radius:99px;font:700 14px Inter">Send to Ezekiel</button></div><small data-m style="display:block;margin-top:8px;color:#666">Ezekiel reads every one.</small>');
  var rec=null,chunks=[],voice=null,vb=o.querySelector('[data-v]'),msg=o.querySelector('[data-m]');
  vb.onclick=function(){if(rec&&rec.state==='recording'){rec.stop();return}
   if(!navigator.mediaDevices){msg.textContent='Voice isn\'t available in this browser. Type it instead.';return}
   navigator.mediaDevices.getUserMedia({audio:true}).then(function(st){chunks=[];rec=new MediaRecorder(st);rec.ondataavailable=function(e){if(e.data.size)chunks.push(e.data)};rec.onstop=function(){st.getTracks().forEach(function(t){t.stop()});voice=new Blob(chunks,{type:rec.mimeType||'audio/webm'});vb.innerHTML='&#10003; Voice note ready';};rec.start();vb.textContent='■ Stop'}).catch(function(){msg.textContent='Allow the microphone, or type it instead.'})};
  o.querySelector('[data-s]').onclick=function(){var t=o.querySelector('[data-t]').value.trim();if(!t&&!voice){msg.textContent='Type it or say it first.';return}
   var b=this;b.disabled=true;b.textContent='Sending...';
   var fd=new FormData();fd.append('key',key);fd.append('label',label||'');fd.append('text',t);if(voice)fd.append('voice',voice,'suggest.webm');
   fetch('/api/app/suggest',{method:'POST',credentials:'same-origin',headers:{'X-CT-App':'1'},body:fd}).then(function(r){return r.json().catch(function(){return{ok:r.ok}}).then(function(j){j._s=r.status;return j})}).then(function(j){
    if(j.ok){o.querySelector('div').innerHTML='<b style="font-size:16px">Thank you.</b><p>Ezekiel has it. If we use your words, your name goes under them for every adjuster.</p><button data-x style="width:100%;min-height:44px;border:0;border-radius:99px;background:#111;color:#fff;font:700 15px Inter">Done</button>'}
    else{b.disabled=false;b.textContent='Send to Ezekiel';msg.textContent=j._s===402?'This is a Pro feature.':'That didn\'t send. Try again.'}}).catch(function(){b.disabled=false;b.textContent='Send to Ezekiel';msg.textContent='That didn\'t send. Check your connection.'})}};
 /* credit line under a script: ctSuggestCredit(key, el) */
 window.ctSuggestCredit=function(key,el){fetch('/api/app/suggest/credits?key='+encodeURIComponent(key),{credentials:'same-origin'}).then(function(r){return r.json()}).then(function(j){if(j&&j.by){var s=document.createElement('small');s.style.cssText='display:block;color:#8a7a52;font-size:12px;margin-top:2px';s.textContent='Words by '+j.by+(j.founder?', Founder':'');el.parentNode.insertBefore(s,el.nextSibling)}}).catch(function(){})};
 /* hook the "Your message videos" sheet */
 new MutationObserver(function(){var c=document.getElementById('cvs');if(!c||c.__sg)return;c.__sg=1;
  c.querySelectorAll('[data-cvi]').forEach(function(r){var k=r.getAttribute('data-cvi'),t=(r.querySelector('b')||{}).textContent||k,a=document.createElement('button');a.type='button';a.textContent=(isPro()?'':'👑 ')+'Suggest better words';
   a.style.cssText='display:block;margin:2px 0 8px 2px;border:0;background:none;color:#b27a00;font:600 12px Inter;min-height:32px;cursor:pointer;padding:0';
   a.onclick=function(e){e.stopPropagation();window.ctSuggest('card:'+k,t)};r.parentNode.insertBefore(a,r.nextSibling);window.ctSuggestCredit('card:'+k,a)})}).observe(document.body,{childList:true,subtree:true});
})();
