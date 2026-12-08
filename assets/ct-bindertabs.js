/* Items 11 + 14 on the adjuster's Claim binders card: claim tabs (Master + one per loss), document cards,
   a safe viewer (picture inline, text as text, everything else download), Share, Show in chat, Sophia's "where does this go?" asks. */
(function(){
  'use strict';
  var H={'X-CT-App':'1','Content-Type':'application/json'};
  var DATA={},cur=null,busy=false,stamp={};
  function get(u){return fetch(u,{credentials:'same-origin',headers:{'X-CT-App':'1'}}).then(function(r){return r.status===200?r.json():null}).catch(function(){return null})}
  function post(u,b){return fetch(u,{method:'POST',credentials:'same-origin',headers:H,body:JSON.stringify(b||{})}).then(function(r){return r.json().catch(function(){return {}}).then(function(j){j.__s=r.status;return j})})}
  function esc(x){return String(x==null?'':x).replace(/[&<>"]/g,function(c){return '&#'+c.charCodeAt(0)+';'})}
  function say(t,d){if(typeof window.toast==='function')window.toast(t,d||'')}
  var css=document.createElement('style');css.textContent=
   '.btb{margin:10px 0}.btb .tl{display:flex;gap:6px;overflow-x:auto;padding-bottom:4px}.btb .tl button{flex:none;border:1px solid rgba(127,127,127,.35);background:transparent;color:inherit;border-radius:99px;padding:6px 12px;font:700 12px Inter,system-ui;cursor:pointer}.btb .tl button.on{background:#F5A524;color:#111;border-color:#F5A524}'+
   '.btb .dc{display:flex;align-items:center;gap:10px;padding:8px 2px;border-top:1px solid rgba(127,127,127,.2);cursor:pointer;font-size:13px}.btb .dc b{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:600}.btb .dc small{opacity:.7;white-space:nowrap}'+
   '.btb .ask{background:rgba(245,165,36,.12);border-radius:10px;padding:8px;margin:8px 0;font-size:12px}.btb .ask button{margin:4px 4px 0 0;border:1px solid #F5A524;background:transparent;color:inherit;border-radius:99px;padding:4px 10px;font:700 11px Inter,system-ui;cursor:pointer}'+
   '.btb .nt{display:flex;gap:6px;margin-top:8px}.btb .nt input{flex:1;min-width:0;height:34px;border-radius:10px;border:1px solid rgba(127,127,127,.4);background:transparent;color:inherit;padding:0 10px;font:14px Inter,system-ui}.btb .nt button{height:34px;border-radius:10px;border:1px solid rgba(127,127,127,.4);background:transparent;color:inherit;font:700 12px Inter,system-ui;padding:0 10px}'+
   '.btv{position:fixed;inset:0;z-index:300;background:rgba(0,0,0,.85);display:flex;flex-direction:column;color:#fff;font:14px Inter,system-ui}.btv .hd{display:flex;align-items:center;gap:8px;padding:calc(12px + env(safe-area-inset-top,0px)) calc(12px + env(safe-area-inset-right,0px)) 12px calc(12px + env(safe-area-inset-left,0px))}.btv .hd button{min-height:40px;min-width:40px;justify-content:center}.btv .hd b{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.btv .hd button,.btv .ft button,.btv .ft a{border:1px solid rgba(255,255,255,.35);background:transparent;color:#fff;border-radius:10px;min-height:36px;padding:0 12px;font:700 13px Inter,system-ui;text-decoration:none;display:inline-flex;align-items:center}'+
   '.btv .bd{flex:1;overflow:auto;display:flex;align-items:center;justify-content:center;padding:0 12px}.btv .bd img{max-width:100%;max-height:100%}.btv .bd pre{white-space:pre-wrap;background:#111;padding:12px;border-radius:10px;max-width:100%;align-self:flex-start;font:13px/1.5 ui-monospace,monospace}.btv .ft{display:flex;gap:8px;flex-wrap:wrap;padding:12px 12px calc(12px + env(safe-area-inset-bottom,0px));justify-content:center}';
  document.head.appendChild(css);

  function idOf(d){var r=d.previousElementSibling;return r&&r.dataset&&r.dataset.cb}
  function load(id,force){if(!force&&stamp[id]&&Date.now()-stamp[id]<15000)return Promise.resolve(DATA[id]);stamp[id]=Date.now();
    return get('/api/app/claim-binders/'+encodeURIComponent(id)+'/tabs').then(function(t){if(t&&(t.master||t.tabs)){DATA[id]=t.tabs||t}return DATA[id]})}
  function cards(list){return (list||[]).map(function(c){return '<div class="dc" data-btopen="'+esc(c.id)+'"><span>'+esc(c.icon||'📄')+'</span><b>'+esc(c.name)+'</b><small>'+(c.private?'Private · ':'')+esc(c.size_label||'')+'</small></div>'}).join('')||'<div style="font-size:12px;opacity:.7;padding:6px 2px">Nothing here yet.</div>'}
  function render(d,id){var t=DATA[id];if(!t)return;var box=d.querySelector('.btb');if(!box){box=document.createElement('div');box.className='btb';d.appendChild(box)}
    var tabs=[{k:'master',n:(t.master&&t.master.name)||'Master',docs:t.master&&t.master.documents}].concat((t.losses||[]).map(function(l){return {k:String(l.id),n:l.name,docs:l.documents}}));
    if(t.unsorted&&t.unsorted.documents&&t.unsorted.documents.length)tabs.push({k:'unsorted',n:'Unsorted',docs:t.unsorted.documents});
    if(!cur||!tabs.some(function(x){return x.k===cur}))cur='master';var on=tabs.filter(function(x){return x.k===cur})[0];
    var h='<div style="font:800 13px Inter,system-ui;margin-bottom:6px">Documents</div><div class="tl">'+tabs.map(function(x){return '<button type="button" data-bttab="'+esc(x.k)+'" class="'+(x.k===cur?'on':'')+'">'+esc(x.n)+' '+((x.docs||[]).length||'')+'</button>'}).join('')+'</div>';
    (t.asks||[]).forEach(function(a){h+='<div class="ask"><b>Sophia:</b> where does “'+esc(a.name)+'” go?<br>'+(a.options||[]).map(function(o){return '<button type="button" data-btask="'+esc(a.id)+'" data-btitem="'+esc(a.item||'file')+'" data-bttgt="'+esc(o.tab)+'">'+esc(o.name)+'</button>'}).join('')+'</div>'});
    h+=cards(on&&on.docs)+'<div class="nt"><input data-btnew maxlength="30" placeholder="Add a loss tab (Wind, Kitchen…)"><button type="button" data-btadd>Add</button></div>';
    box.innerHTML=h;box.dataset.claim=id}
  function find(id,fid){var t=DATA[id];if(!t)return null;var all=[].concat(t.master&&t.master.documents||[],t.unsorted&&t.unsorted.documents||[]);(t.losses||[]).forEach(function(l){all=all.concat(l.documents||[])});return all.filter(function(c){return String(c.id)===String(fid)})[0]}

  function viewer(id,c){var v=document.createElement('div');v.className='btv';var mode=c.view&&c.view.mode,url=c.view&&c.view.url,dl=c.download_url;
    v.innerHTML='<div class="hd"><b>'+esc(c.name)+'</b><button type="button" data-btx>Close</button></div><div class="bd">'+(mode==='image'?'<img alt="">':mode==='text'?'<pre>Loading…</pre>':'<div style="text-align:center"><div style="font-size:40px">'+esc(c.icon||'📄')+'</div><p>'+esc(c.size_label||'')+'</p></div>')+'</div>'+
      '<div class="ft">'+(dl?'<a href="'+esc(dl)+'" download>Download</a>':'')+(c.actions&&c.actions.share&&c.private?'<button type="button" data-btshare>Share with her</button>':'')+(c.actions&&c.actions.show_in_chat?'<button type="button" data-btchat>Show in chat</button>':'')+'</div>';
    document.body.appendChild(v);
    if(mode==='image'&&url)v.querySelector('img').src=url;
    if(mode==='text'&&url)get(url).then(function(j){var p=v.querySelector('pre');if(p)p.textContent=j?(j.text+(j.truncated?'\n…':'')):'Couldn\'t open this file.'});
    v.addEventListener('click',function(e){var b=e.target.closest('button');if(e.target===v||(b&&b.hasAttribute('data-btx'))){v.remove();return}if(!b||busy)return;
      var base='/api/app/claim-binders/'+encodeURIComponent(id)+'/file/'+encodeURIComponent(c.id);
      if(b.hasAttribute('data-btshare')){busy=true;post(base+'/share',{}).then(function(j){busy=false;if(j.__s===200){b.remove();c.private=false;say('Shared','She sees it in her binder now.');load(id,true)}else say('Not shared',j.error||'Try again.')})}
      if(b.hasAttribute('data-btchat')){busy=true;post(base+'/chat',{}).then(function(j){busy=false;say(j.__s===200?'In the chat':'Not added',j.__s===200?(j.shared?'She sees it there too.':'Private: share it first so she sees it.'):(j.error||'Try again.'))})}})}

  document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('.btb [data-bttab],.btb [data-btopen],.btb [data-btask],.btb [data-btadd]');if(!b)return;var box=b.closest('.btb'),id=box.dataset.claim,d=box.closest('[data-cbd]');
    if(b.dataset.bttab){cur=b.dataset.bttab;render(d,id);return}
    if(b.dataset.btopen){var c=find(id,b.dataset.btopen);if(c)viewer(id,c);return}
    if(busy)return;
    if(b.dataset.btask){busy=true;post('/api/app/claim-binders/'+encodeURIComponent(id)+'/tabs/assign',{item:b.dataset.btitem,id:b.dataset.btask,tab:b.dataset.bttgt}).then(function(j){busy=false;if(j.__s===200)load(id,true).then(function(){render(d,id)});else say('Not saved',j.error||'Try again.')});return}
    if(b.hasAttribute('data-btadd')){var inp=box.querySelector('[data-btnew]'),n=(inp.value||'').trim();if(!n)return;busy=true;post('/api/app/claim-binders/'+encodeURIComponent(id)+'/tabs',{name:n}).then(function(j){busy=false;if(j.__s===200){cur=String(j.id);load(id,true).then(function(){render(d,id)})}else say('Tab not added',j.__s===409?'That tab already exists.':(j.error||'Try again.'))})}});

  setInterval(function(){var d=document.querySelector('[data-cbd]');if(!d)return;var id=idOf(d);if(!id)return;
    if(d.querySelector('.btb')&&d.querySelector('.btb').dataset.claim===id&&stamp[id]&&Date.now()-stamp[id]<15000)return;
    var a=document.activeElement;if(a&&a.matches&&a.matches('[data-btnew]'))return;
    load(id).then(function(){if(document.body.contains(d))render(d,id)})},1500);
})();
