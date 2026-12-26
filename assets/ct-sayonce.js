/* Say it once (roadmap 73): drafts from the adjuster's dictated notes, on the open claim folder. Nothing is sent here:
   the tap opens his own mail or text app with the words filled in, and he presses Send there. Draws nothing while the server switch is off. */
(function(){
  'use strict';
  var V={},stamp={},edit={},to={},off=0;
  function esc(x){return String(x==null?'':x).replace(/[&<>"']/g,function(c){return '&#'+c.charCodeAt(0)+';'})}
  var css=document.createElement('style');
  css.textContent='.cso{margin:12px 0;font:13px/1.35 Inter,system-ui}.cso h4{font:800 13px Inter,system-ui;margin:0 0 4px}.cso .d{padding:6px 0;border-top:1px solid rgba(127,127,127,.25)}.cso small{font-size:13px;opacity:.7}'+
    '.cbw .cbd .cso textarea,.cso textarea{display:block;width:100%;box-sizing:border-box;height:64px;margin:4px 0;padding:6px 8px;border:1px solid rgba(127,127,127,.4);border-radius:8px;font:16px/1.3 Inter,system-ui;background:transparent;color:inherit}'+
    '.cso .r{display:flex;gap:6px;align-items:center}.cso select{flex:1;min-width:0;height:36px;font:13px Inter,system-ui;border-radius:8px}.cso .w{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}'+
    '.cso button{height:36px;padding:0 12px;border:0;border-radius:8px;background:#111;color:#fff;font:700 14px Inter,system-ui}.cso button[disabled]{opacity:.4}';
  document.head.appendChild(css);
  function open(u){if(typeof window.ctSayOnceOpen==='function')window.ctSayOnceOpen(u);else window.location.href=u}
  function link(d,who,body){return d.kind==='email'?'mailto:'+encodeURIComponent(who).replace('%40','@')+'?subject='+encodeURIComponent(d.subject||'')+'&body='+encodeURIComponent(body)
    :'sms:'+who.replace(/[^\d+]/g,'')+'?&body='+encodeURIComponent(body)}
  function load(id){if(stamp[id]&&Date.now()-stamp[id]<20000)return Promise.resolve(V[id]);stamp[id]=Date.now();
    return fetch('/api/app/say-once?claim='+encodeURIComponent(id),{credentials:'same-origin',headers:{'X-CT-App':'1'}}).then(function(r){return r.status===200?r.json():null}).catch(function(){return null})
      .then(function(j){if(j&&j.ok){if(!j.on)off=1;else V[id]=j}return V[id]})}
  function chosen(d){return d.choices.length===1?d.choices[0].to:(to[d.key]||'')}
  function card(d){var k=esc(d.key),who=chosen(d),h='<div class="d" data-so="'+k+'"><b>'+(d.kind==='email'?'Email':'Text')+': <span data-user>'+esc(d.to_label)+'</span></b>'+(d.private?' <small>private memo</small>':'')+
      '<textarea data-user aria-label="Words to send">'+esc(edit[d.key]!=null?edit[d.key]:d.body)+'</textarea><div class="r">';
    if(d.choices.length>1)h+='<select data-user aria-label="Who gets it"><option value="">Pick who</option>'+d.choices.map(function(c){return '<option value="'+esc(c.to)+'"'+(c.to===who?' selected':'')+'>'+esc(c.name)+'</option>'}).join('')+'</select>';
    else h+='<span class="w"'+(d.choices.length?' data-user':'')+'>'+esc(d.choices.length?d.choices[0].name+' · '+d.choices[0].to:d.missing)+'</span>';
    return h+'<button type="button" data-sogo'+(who?'':' disabled')+'>'+(d.kind==='email'?'Open email':'Open text')+'</button></div></div>'}
  function render(host,id){var j=V[id],box=host.querySelector('.cso');if(!j||!j.drafts.length){if(box)box.remove();return}
    var h='<h4>To approve</h4>'+j.drafts.map(card).join('')+(j.more?'<small>'+j.more+' older not shown</small>':''),sig=id+'|'+j.drafts.map(function(d){return d.key+':'+d.choices.length}).join(',')+'|'+j.more;
    if(box&&box.__sig===sig)return;
    if(box&&box.contains(document.activeElement))return;
    if(!box){box=document.createElement('div');box.className='cso';host.appendChild(box)}box.dataset.claim=id;box.innerHTML=h;box.__sig=sig}
  function find(el){var box=el.closest('.cso'),row=el.closest('[data-so]');if(!box||!row||!V[box.dataset.claim])return null;var d=V[box.dataset.claim].drafts.filter(function(x){return x.key===row.getAttribute('data-so')})[0];return d?{d:d,row:row}:null}
  document.addEventListener('input',function(e){if(!e.target.closest||!e.target.closest('.cso textarea'))return;var f=find(e.target);if(f)edit[f.d.key]=e.target.value});
  document.addEventListener('change',function(e){if(!e.target.closest||!e.target.closest('.cso select'))return;var f=find(e.target);if(!f)return;to[f.d.key]=e.target.value;f.row.querySelector('[data-sogo]').disabled=!e.target.value});
  document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('.cso [data-sogo]');if(!b)return;var f=find(b);if(!f)return;var who=chosen(f.d),body=f.row.querySelector('textarea').value.trim();if(who&&body)open(link(f.d,who,body))});
  setInterval(function(){if(off)return;var d=document.querySelector('[data-cbd]');if(!d)return;var r=d.previousElementSibling,id=r&&r.dataset&&r.dataset.cb;if(!id||!/^cb_/.test(id))return;load(id).then(function(){if(document.body.contains(d))render(d,id)})},1800);
})();
