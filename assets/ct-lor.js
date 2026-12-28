/* Items 16, 16b, 30b on the adjuster's open claim folder: letter of representation.
   Upload his letter once, Sophia pre-fills from the declarations, finger signature face to face with the story checkbox,
   signed copy locked forever, carrier copy saved as a draft only (nothing is sent). */
(function(){
  'use strict';
  var H={'X-CT-App':'1','Content-Type':'application/json'},L={},stamp={},busy=false;
  var STORY="It's okay to share this claim's chain of events, name and address removed, to teach others how claims should be run.";
  function get(u){return fetch(u,{credentials:'same-origin',headers:{'X-CT-App':'1'}}).then(function(r){return r.status===200?r.json():null}).catch(function(){return null})}
  function post(u,b){return fetch(u,{method:'POST',credentials:'same-origin',headers:H,body:JSON.stringify(b||{})}).then(function(r){return r.json().catch(function(){return {}}).then(function(j){j.__s=r.status;return j})})}
  function esc(x){return String(x==null?'':x).replace(/[&<>"]/g,function(c){return '&#'+c.charCodeAt(0)+';'})}
  function say(t,d){if(window.__ct&&typeof window.__ct.toast==='function')window.__ct.toast(t,d||'')} /* the app exposes its pop-up note here; window.toast is only the #toast element */
  var css=document.createElement('style');css.textContent='.clr{margin:12px 0}.clr h4{font:800 13px Inter,system-ui;margin:0 0 6px}.clr p{margin:4px 0;font-size:13px}.clr .bt{display:flex;gap:8px;flex-wrap:wrap;margin-top:8px}.clr input{width:100%;height:40px;box-sizing:border-box;margin-top:6px;border:1px solid rgba(127,127,127,.4);border-radius:10px;padding:0 8px;background:transparent;color:inherit;font:16px Inter,system-ui}.clr button{min-height:36px;border-radius:10px;border:1px solid rgba(127,127,127,.4);background:transparent;color:inherit;font:700 13px Inter,system-ui;padding:0 12px;cursor:pointer}.clr .go{background:#F5A524;color:#111;border-color:#F5A524}'+
   '.cls{position:fixed;inset:0;z-index:310;background:#fff;color:#111;display:flex;flex-direction:column;font:15px Inter,system-ui}.cls .hd{padding:calc(14px + env(safe-area-inset-top,0px)) 16px 14px;font:800 16px Inter,system-ui;border-bottom:1px solid #eee}.cls pre{white-space:pre-wrap;font:14px/1.45 Inter,system-ui;background:#fafafa;border:1px solid #ddd;border-radius:10px;padding:8px;margin:0 0 8px}.cls .bd{flex:1;overflow:auto;padding:12px 16px}.cls input[type=text]{width:100%;height:40px;box-sizing:border-box;border:1px solid #ccc;border-radius:10px;padding:0 10px;font:16px Inter,system-ui}.cls label input{width:24px;height:24px;margin:0;flex:none}.cls canvas{width:100%;height:140px;border:2px dashed #bbb;border-radius:12px;touch-action:none;background:#fafafa;margin-top:8px}.cls label{display:flex;gap:8px;align-items:flex-start;margin:10px 0;font-size:14px}.cls .ft{display:flex;gap:8px;padding:12px 16px calc(12px + env(safe-area-inset-bottom,0px));border-top:1px solid #eee}.cls .ft button{flex:1;height:40px;border-radius:12px;border:1px solid #ccc;background:#fff;font:800 15px Inter,system-ui}.cls .ft .go{background:#F5A524;border-color:#F5A524}';
  document.head.appendChild(css);
  function idOf(d){var r=d.previousElementSibling;return r&&r.dataset&&r.dataset.cb}
  function base(id){return '/api/app/claim-binders/'+encodeURIComponent(id)}
  function load(id,force){if(!force&&stamp[id]&&Date.now()-stamp[id]<20000)return Promise.resolve(L[id]);stamp[id]=Date.now();return get(base(id)+'/lor.json').then(function(j){if(j)L[id]=j;return L[id]})}
  function render(d,id){var j=L[id];if(!j)return;var box=d.querySelector('.clr');if(!box){box=document.createElement('div');box.className='clr';d.appendChild(box)}box.dataset.claim=id;
    var signed=j.signed||(j.lor&&j.lor.signed),miss=j.missing||[],confirm=j.to_confirm||[],rq=j.request;
    if(box.dataset.dirty===id)return; /* never wipe what he is typing */
    var h='<h4>Letter of representation</h4>';
    if(signed){h+='<p>Signed'+(j.signed&&j.signed.signed_at?' '+esc(new Date(j.signed.signed_at).toLocaleDateString()):'')+'. Locked forever; the homeowner has their copy.</p>'+((j.drafts||[]).length?'<p>Carrier copy saved as a draft. It goes only when you send it yourself.</p>':'')+'<div class="bt"><button type="button" data-lrdraft>'+((j.drafts||[]).length?'Make another carrier draft':'Make the carrier draft')+'</button></div>'}
    else if(!j.template){h+='<p>Upload your own letter once. Sophia fills it in for every claim after that.</p><div class="bt"><button type="button" class="go" data-lrup>Upload my letter</button><input type="file" data-lrfile hidden accept=".txt,.pdf,.docx,image/*,.heic,.heif"></div>'}
    else{if(rq)h+='<p data-lrstatus>Signature request: <b>'+esc(rq.label)+'</b></p>';
      if(j.ready)h+='<p>Ready to sign.</p><div class="bt"><button type="button" class="go" data-lrsign>Sign with a finger</button><button type="button" class="go" data-lrsend>'+(rq?'Send again':'Send for signature')+'</button></div>';
      else{var ask=miss.concat(confirm.filter(function(k){return miss.indexOf(k)<0}));
        h+='<p>'+(miss.length?'Still missing: '+esc(miss.map(label).join(', '))+'.':confirm.length?'Check these against their page.':'Check the details and save them.')+'</p>'+
          (ask.length?ask:NEEDED).map(function(k){return '<input data-lrfield="'+esc(k)+'" aria-label="'+esc(label(k))+'" placeholder="'+esc(label(k))+'" value="'+esc(String((j.fields||{})[k]||'').replace(/\s*\(to confirm\)\s*$/,''))+'">'}).join('')+
          '<div class="bt"><button type="button" class="go" data-lrsave>Save details</button><button type="button" data-lrpre>Fill in from their declarations page</button></div>'}}
    box.innerHTML=h}
  var NEEDED=['name','address','policy_no','carrier'],LABEL={name:'Their name',address:'Property address',policy_no:'Policy number',carrier:'Insurance company'};
  function label(k){return LABEL[k]||k.replace(/_/g,' ')}
  document.addEventListener('input',function(e){var i=e.target;if(i.matches&&i.matches('.clr [data-lrfield]'))i.closest('.clr').dataset.dirty=i.closest('.clr').dataset.claim});
  function paper(j){var v=j.doc,t='<pre data-user data-lrletter>'+esc(j.preview||'')+'</pre>';if(!v)return t;
    if(v.word)return t+'<a data-user href="'+esc(v.file)+'">'+esc(v.name)+'</a>';
    return '<div data-lrletter>'+v.pages.map(function(u,i){return '<img src="'+esc(u)+'" alt="'+esc(v.name+' '+(i+1))+'" style="display:block;width:100%;border:1px solid #ddd;margin:0 0 8px">'}).join('')+'</div>'}
  function signSheet(id){var j=L[id]||{};var s=document.createElement('div');s.className='cls';
    s.innerHTML='<div class="hd">Letter of representation</div><div class="bd"><p style="margin:0 0 8px;font-size:13px;color:#555">Hand over the phone. The homeowner reads the letter, types their name and signs with a finger.</p>'+paper(j)+'<input type="text" data-lrname placeholder="Their full name" autocomplete="name"><canvas data-lrpad></canvas><button type="button" data-lrclear style="margin-top:6px;border:0;background:none;color:#555;font:600 13px Inter,system-ui">Clear signature</button><label><input type="checkbox" data-lrstory> <span>'+esc(STORY)+'</span></label><label><input type="checkbox" data-lrface> <span>I am with the homeowner in person.</span></label></div><div class="ft"><button type="button" data-lrx>Cancel</button><button type="button" class="go" data-lrdo>Sign</button></div>';
    document.body.appendChild(s);var c=s.querySelector('canvas'),ctx,draw=false,inked=false;
    function size(){var r=c.getBoundingClientRect(),k=window.devicePixelRatio||1;c.width=r.width*k;c.height=r.height*k;ctx=c.getContext('2d');ctx.scale(k,k);ctx.lineWidth=2.4;ctx.lineCap='round';ctx.strokeStyle='#111'}size();
    function pt(e){var r=c.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]}
    c.addEventListener('pointerdown',function(e){draw=true;inked=true;var p=pt(e);ctx.beginPath();ctx.moveTo(p[0],p[1]);c.setPointerCapture(e.pointerId)});
    c.addEventListener('pointermove',function(e){if(!draw)return;var p=pt(e);ctx.lineTo(p[0],p[1]);ctx.stroke()});
    c.addEventListener('pointerup',function(){draw=false});
    s.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;
      if(b.hasAttribute('data-lrx')){s.remove();return}
      if(b.hasAttribute('data-lrclear')){ctx.clearRect(0,0,c.width,c.height);inked=false;return}
      if(b.hasAttribute('data-lrdo')){var nm=s.querySelector('[data-lrname]').value.trim(),face=s.querySelector('[data-lrface]').checked;
        if(!nm||!inked||!face){say('Almost there','Their name, their signature, and the "in person" box.');return}
        if(busy)return;busy=true;b.textContent='Signing…';
        post(base(id)+'/lor/sign',{signature:c.toDataURL('image/png'),signer_name:nm,face_to_face:true,story_ok:s.querySelector('[data-lrstory]').checked}).then(function(r){busy=false;if(r.__s===200&&r.ok!==false){s.remove();say('Signed and locked','Their copy is in their binder.');load(id,true).then(function(){var d=document.querySelector('[data-cbd]');if(d)render(d,id)})}else{b.textContent='Sign';say('Not signed',r.error||'Try again.')}})}})}
  document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('.clr button');if(!b)return;var box=b.closest('.clr'),id=box.dataset.claim,d=box.closest('[data-cbd]');
    if(b.hasAttribute('data-lrup')){box.querySelector('[data-lrfile]').click();return}
    if(b.hasAttribute('data-lrsign')){load(id,true).then(function(j){if(j&&j.preview)signSheet(id);else say('Not ready','Fill in the letter first.')});return}
    if(busy)return;busy=true;var t=b.textContent;b.textContent='Working…';
    if(b.hasAttribute('data-lrsave')||b.hasAttribute('data-lrsend')){var f={};box.querySelectorAll('[data-lrfield]').forEach(function(i){f[i.dataset.lrfield]=i.value.trim()});
      var send=b.hasAttribute('data-lrsend');post(base(id)+(send?'/lor/send':'/lor/fields'),send?{}:{fields:f}).then(function(r){busy=false;b.textContent=t;if(r.__s===200&&r.ok!==false){delete box.dataset.dirty;say(send?'Signature request':'Saved',send?r.request.label:'Their letter is filled in.');load(id,true).then(function(){render(d,id)})}else say(send?'Not sent':'Not saved',r.error||'Try again.')});return}
    var p=b.hasAttribute('data-lrpre')?post(base(id)+'/lor/prefill',{}):post(base(id)+'/lor/carrier-draft',{});
    p.then(function(r){busy=false;b.textContent=t;if(r.__s===200&&r.ok!==false){delete box.dataset.dirty;say(b.hasAttribute('data-lrpre')?'Filled in':'Draft saved',b.hasAttribute('data-lrpre')?((r.needs&&r.needs.filter(function(k){return NEEDED.indexOf(k)>=0}).length)?'Still missing: '+r.needs.filter(function(k){return NEEDED.indexOf(k)>=0}).map(label).join(', '):'Check the card.'):'It goes to the carrier only when you send it.');load(id,true).then(function(){render(d,id)})}else say('Not done',r.error||'Try again.')})});
  document.addEventListener('change',function(e){var i=e.target;if(!i.matches||!i.matches('.clr [data-lrfile]')||!i.files||!i.files[0])return;var f=i.files[0],box=i.closest('.clr'),id=box.dataset.claim;
    fetch('/api/app/lor/template',{method:'POST',credentials:'same-origin',headers:{'X-CT-App':'1','Content-Type':f.type||'application/octet-stream','x-file-name':f.name},body:f}).then(function(r){return r.json().catch(function(){return {}}).then(function(j){j.__s=r.status;return j})}).then(function(j){if(j.__s===200&&j.sample)say('Nothing was saved','This is a sample screen.');else if(j.__s===200&&j.ok!==false){say('Your letter is saved','Sophia fills it in from now on.');load(id,true).then(function(){render(box.closest('[data-cbd]'),id)})}else say('Not saved',j.error||'Try again.')})});
  setInterval(function(){var d=document.querySelector('[data-cbd]');if(!d)return;var id=idOf(d);if(!id)return;var box=d.querySelector('.clr');if(document.querySelector('.cls'))return;
    if(box&&box.dataset.claim===id&&stamp[id]&&Date.now()-stamp[id]<20000)return;load(id).then(function(){if(document.body.contains(d))render(d,id)})},1900);

  /* Claim folders screen: one place to put your letter of representation, before any claim folder exists. Same upload as inside a claim folder. */
  function topCard(){var sc=document.getElementById('cbscr');if(!sc||sc.querySelector('.clt'))return;var c=document.createElement('div');c.className='clt';c.style.cssText='margin:0 0 10px;padding:12px;border:1px solid rgba(127,127,127,.4);border-radius:14px';
    c.innerHTML='<h4 style="font:800 15px Inter,system-ui;margin:0 0 6px">Letter of representation</h4><p style="margin:0 0 8px;font-size:14px;line-height:1.4">Upload your letter once. Sophia fills it in for every claim. When you sit with the homeowner, they sign it with a finger inside their claim folder, and every signed letter counts as a claim taken.</p><button type="button" data-lttop style="height:40px;border-radius:10px;border:1px solid #F5A524;background:#F5A524;color:#111;font:800 14px Inter,system-ui;padding:0 14px;cursor:pointer">Upload my letter</button><input type="file" data-ltfile hidden accept=".txt,.pdf,.docx,image/*,.heic,.heif">';
    sc.insertBefore(c,sc.firstChild)}
  document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-lttop]');if(!b)return;var f=b.parentNode.querySelector('[data-ltfile]');if(f)f.click()});
  document.addEventListener('change',function(e){var i=e.target;if(!i.matches||!i.matches('[data-ltfile]')||!i.files||!i.files[0])return;var f=i.files[0];
    fetch('/api/app/lor/template',{method:'POST',credentials:'same-origin',headers:{'X-CT-App':'1','Content-Type':f.type||'application/octet-stream','x-file-name':f.name},body:f}).then(function(r){return r.json().catch(function(){return {}}).then(function(j){j.__s=r.status;return j})}).then(function(j){if(j.__s===200&&j.sample)say('Nothing was saved','This is a sample screen.');else if(j.__s===200&&j.ok!==false)say('Your letter is saved','Sophia fills it in from now on.');else say('Not saved',j.error||'Try again.')}).catch(function(){say('Not saved','Try again.')})});
  setInterval(topCard,1200);
})();
