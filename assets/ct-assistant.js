/* Decision 63o: "Your assistant". The adjuster renames Esther and picks her face (4 presets or his own picture), with a live preview.
   Every name and picture spot reads GET /api/app/assistant. Her explainer videos keep the original look. */
(function(){
  'use strict';
  if(typeof V==='undefined'||typeof api!=='function')return;
  var A={d:null,name:'',face:null,custom:null,busy:false};
  function esc(x){return String(x==null?'':x).replace(/[&<>"]/g,function(c){return '&#'+c.charCodeAt(0)+';'})}
  function say(t,d){if(typeof toast==='function')toast(t,d||'')}
  function rel(u){return String(u||'').replace(/^https:\/\/claimtract\.(com|app)/,'')}
  var css=document.createElement('style');css.textContent=
   '.asx .pv{display:flex;align-items:center;gap:12px;padding:14px}.asx .pv img{width:64px;height:64px;border-radius:50%;object-fit:cover;background:#2a2e36}.asx .pv b{font-size:18px}.asx .pv small{display:block;color:var(--mu,#A9AEB7);font-size:12px}'+
   '.asx .fc{display:grid;grid-template-columns:repeat(5,1fr);gap:8px;margin-top:8px}.asx .fc button{border:2px solid transparent;background:none;padding:0;border-radius:14px;cursor:pointer;color:inherit;font:600 10px Inter}.asx .fc button.on{border-color:#F5A524}.asx .fc img,.asx .fc span.up{display:block;width:100%;aspect-ratio:1;border-radius:12px;object-fit:cover;background:#2a2e36}'+
   '.asx .fc span.up{display:grid;place-items:center;font-size:22px}.asx input{width:100%;box-sizing:border-box;border:1px solid var(--ln,#2A2E36);background:transparent;color:inherit;border-radius:10px;padding:10px;font:15px Inter;margin-top:6px}'+
   '.asx .bt{width:100%;margin-top:12px;min-height:44px;border-radius:12px;border:0;background:#F5A524;color:#111;font:800 14px Inter;cursor:pointer}.asx .nt{font-size:11px;color:var(--mu,#A9AEB7);margin:8px 2px}@media(min-width:760px){.asx{max-width:520px}}';
  document.head.appendChild(css);
  function curFace(){if(A.custom)return A.custom;var k=A.face||(A.d&&A.d.face&&A.d.face.key);var p=(A.d&&A.d.presets||[]).filter(function(x){return x.key===k})[0];return p?rel(p.url):(A.d&&A.d.face?rel(A.d.face.url):'/assets/esther-face.png')}
  function body(){if(!A.d)return '<p class="nt">Loading...</p>';var nm=A.name||A.d.name||'Esther',k=A.custom?'upload':(A.face||(A.d.face&&A.d.face.kind==='preset'?A.d.face.key:'upload'));
    return '<div class="card pv"><img alt="" src="'+esc(curFace())+'"><div><b>'+esc(nm)+'</b><small>How she shows up in your chats, your contact list and your website</small></div></div>'+
      '<div class="card" style="padding:12px;margin-top:10px"><b style="font-size:13px">Her name</b><input data-asn maxlength="20" value="'+esc(nm)+'" placeholder="Esther"><b style="font-size:13px;display:block;margin-top:12px">Her face</b><div class="fc">'+
      (A.d.presets||[]).map(function(p){return '<button type="button" data-asf="'+esc(p.key)+'" class="'+(k===p.key?'on':'')+'"><img alt="" src="'+esc(rel(p.url))+'">'+esc(p.label)+'</button>'}).join('')+
      '<button type="button" data-asup class="'+(k==='upload'?'on':'')+'">'+(A.custom||(A.d.face&&A.d.face.kind!=='preset')?'<img alt="" src="'+esc(A.custom||rel(A.d.face.url))+'">':'<span class="up">+</span>')+'Upload</button></div>'+
      '<button type="button" class="bt" data-assave>'+(A.busy?'Saving...':'Save')+'</button><p class="nt">'+esc(A.d.name_rules||'1 to 20 letters.')+' Her explainer videos keep the original look.</p></div>'}
  function paint(){if(typeof cur!=='undefined'&&cur&&cur.dataset.v==='assistant'){var s=cur.querySelector('.asx');if(s)s.innerHTML=body()}}
  function load(){return api('GET','/api/app/assistant').then(function(j){if(j&&j.ok){A.d=j;window.CT_ASSISTANT=j;paint()}})}
  V.assistant=function(){A.name='';A.face=null;A.custom=null;load();return top('Your assistant')+'<div class="scr"><div class="asx">'+body()+'</div></div>'};
  function wrapEdit(){var o=V.edit;if(!o||o.__as)return;V.edit=function(){var h=o.apply(this,arguments);return h.replace('<div class="scr">','<div class="scr"><div class="card" data-go="assistant" role="button" style="display:flex;align-items:center;gap:10px;padding:12px;margin-bottom:10px;cursor:pointer"><b style="flex:1;font-size:14px">Your assistant</b><small style="color:var(--mu)">Her name and face</small><span style="color:var(--mu)">›</span></div>')};V.edit.__as=1}
  wrapEdit();setTimeout(wrapEdit,2000);setTimeout(load,3000);

  document.addEventListener('input',function(e){if(e.target.matches&&e.target.matches('.asx [data-asn]')){A.name=e.target.value;var b=document.querySelector('.asx .pv b');if(b)b.textContent=A.name||'Esther'}});
  document.addEventListener('click',function(e){var t=e.target.closest&&e.target.closest('.asx [data-asf],.asx [data-asup],.asx [data-assave]');if(!t||A.busy)return;
    if(t.dataset.asf){A.face=t.dataset.asf;A.custom=null;A.file=null;paint();return}
    if(t.hasAttribute('data-asup')){var i=document.createElement('input');i.type='file';i.accept='image/jpeg,image/png,image/webp';i.onchange=function(){var f=i.files&&i.files[0];if(!f)return;if(f.size>5242880){say('That picture is too big','Pick one under 5 MB.');return}A.file=f;A.custom=URL.createObjectURL(f);A.face=null;paint()};i.click();return}
    if(t.hasAttribute('data-assave')){var nm=(A.name||(A.d&&A.d.name)||'Esther').trim();A.busy=true;paint();
      var up=A.file?api('POST','/api/app/assistant/upload',A.file,true,A.file.type):Promise.resolve(null);
      up.then(function(u){if(u&&!u.ok)throw new Error(u.error||'The picture didn\'t upload.');var b={name:nm,assistant_name:nm};if(!A.file&&A.face){b.face=A.face;b.assistant_face=A.face}return api('POST','/api/app/assistant',b)})
        .then(function(j){A.busy=false;if(j&&j.ok){A.file=null;say('Saved','Your assistant is now '+(j.name||nm)+'.');A.name='';A.face=null;A.custom=null;load()}else{say('Not saved',(j&&j.error)||'Try again.');paint()}})
        .catch(function(err){A.busy=false;say('Not saved',err.message||'Try again.');paint()})}
  });
})();
