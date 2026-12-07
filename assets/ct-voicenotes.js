/* Item 56 on the adjuster's open claim binder: record a voice note (Share or Keep private, from the Keep private box),
   and play hers once. The play is spent only on a real tap; then only the words remain. */
(function(){
  'use strict';
  var V={},stamp={},rec=null,chunks=[],busy=false;
  function get(u){return fetch(u,{credentials:'same-origin',headers:{'X-CT-App':'1'}}).then(function(r){return r.status===200?r.json():null}).catch(function(){return null})}
  function esc(x){return String(x==null?'':x).replace(/[&<>"]/g,function(c){return '&#'+c.charCodeAt(0)+';'})}
  function say(t,d){if(typeof window.toast==='function')window.toast(t,d||'')}
  var css=document.createElement('style');css.textContent='.cvn{margin:12px 0}.cvn h4{font:800 13px Inter,system-ui;margin:0 0 6px}.cvn .vn{display:flex;gap:8px;align-items:center;padding:7px 2px;border-top:1px solid rgba(127,127,127,.2);font-size:13px}.cvn .vn div{flex:1;min-width:0}.cvn .vn small{display:block;opacity:.7}.cvn button{min-height:34px;border-radius:10px;border:1px solid rgba(127,127,127,.4);background:transparent;color:inherit;font:700 12px Inter,system-ui;padding:0 10px;cursor:pointer}.cvn .rec{border-color:#F5A524}.cvn .rec.on{background:#EF4444;border-color:#EF4444;color:#fff}';document.head.appendChild(css);
  function idOf(d){var r=d.previousElementSibling;return r&&r.dataset&&r.dataset.cb}
  function base(id){return '/api/app/claim-binders/'+encodeURIComponent(id)}
  function load(id,force){if(!force&&stamp[id]&&Date.now()-stamp[id]<20000)return Promise.resolve(V[id]);stamp[id]=Date.now();return get(base(id)+'.json').then(function(j){if(j&&j.ok)V[id]=j.voice_notes||[];return V[id]})}
  function render(d,id){var box=d.querySelector('.cvn');if(!box){box=document.createElement('div');box.className='cvn';d.appendChild(box)}box.dataset.claim=id;var L=V[id]||[];
    var h='<h4>Voice notes</h4>'+L.slice(-10).map(function(n){var who=n.who==='adjuster'?'You':'Her';var st=n.state==='private'?'Private memo':n.state==='played'?'Played':'New';
      var words=n.words?'“'+esc(n.words)+'”':(n.words_pending?'Words coming soon':'');
      return '<div class="vn"><div><b>'+who+'</b> · '+st+'<small>'+words+'</small></div>'+(n.can_play&&n.url?'<button type="button" data-cvplay="'+esc(n.url)+'">'+(n.state==='private'?'Play':'Play once')+'</button>':'')+'</div>'}).join('');
    h+='<div style="margin-top:8px"><button type="button" class="rec" data-cvrec>Record a voice note</button></div>';box.innerHTML=h}
  document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('.cvn [data-cvplay],.cvn [data-cvrec]');if(!b)return;var box=b.closest('.cvn'),id=box.dataset.claim;
    if(b.dataset.cvplay){var a=new Audio();a.preload='none';a.src=b.dataset.cvplay;a.play().catch(function(){say('Couldn\'t play it','The words stay on the claim.')});b.textContent='Playing…';b.disabled=true;a.onended=function(){load(id,true).then(function(){render(box.closest('[data-cbd]'),id)})};return}
    if(rec){rec.stop();return}
    if(!navigator.mediaDevices||!window.MediaRecorder){say('Recording isn\'t supported here','Try Safari or Chrome on your phone.');return}
    navigator.mediaDevices.getUserMedia({audio:true}).then(function(st){chunks=[];rec=new MediaRecorder(st);rec.ondataavailable=function(ev){if(ev.data&&ev.data.size)chunks.push(ev.data)};
      rec.onstop=function(){st.getTracks().forEach(function(t){t.stop()});var type=rec.mimeType||'audio/webm';rec=null;b.classList.remove('on');b.textContent='Sending…';
        var blob=new Blob(chunks,{type:type}),priv=!!((document.querySelector('[data-cbpriv]')||{}).checked);
        fetch(base(id)+'/file?voice=1&share='+(priv?'0':'1')+'&name=voice.'+(/mp4|m4a/.test(type)?'m4a':'webm'),{method:'POST',credentials:'same-origin',headers:{'X-CT-App':'1','Content-Type':type},body:blob})
          .then(function(r){return r.json().catch(function(){return {}}).then(function(j){j.__s=r.status;return j})})
          .then(function(j){say(j.ok?(priv?'Saved as your private memo':'Sent. She can play it once.'):'Not sent',j.ok?'':(j.error||'Try again.'));load(id,true).then(function(){render(box.closest('[data-cbd]'),id)})})
          .catch(function(){say('Not sent','Check your connection.');b.textContent='Record a voice note'})};
      rec.start();b.classList.add('on');b.textContent='Recording… tap to stop'}).catch(function(){say('Microphone blocked','Allow the microphone to record.')})});
  setInterval(function(){if(rec)return;var d=document.querySelector('[data-cbd]');if(!d)return;var id=idOf(d);if(!id)return;var box=d.querySelector('.cvn');
    if(box&&box.dataset.claim===id&&stamp[id]&&Date.now()-stamp[id]<20000)return;load(id).then(function(){if(document.body.contains(d))render(d,id)})},1800);
})();
