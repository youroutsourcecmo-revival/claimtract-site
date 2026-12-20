/* Adjuster-to-adjuster card: send a colleague a card from Your referrals.
   Stays completely hidden until the back end answers 200 (it answers 503 while its switch is off). */
(function(){
  'use strict';
  var H={'X-CT-App':'1','Content-Type':'application/json'},on=false,cards=[],checked=false,seeded=false;
  function get(u){return fetch(u,{credentials:'same-origin',headers:{'X-CT-App':'1'}}).then(function(r){return r.json().catch(function(){return {}}).then(function(j){j.__s=r.status;return j})}).catch(function(){return {__s:0}})}
  function post(u,b){return fetch(u,{method:'POST',credentials:'same-origin',headers:H,body:JSON.stringify(b||{})}).then(function(r){return r.json().catch(function(){return {}}).then(function(j){j.__s=r.status;return j})}).catch(function(){return {__s:0}})}
  function esc(x){return String(x==null?'':x).replace(/[&<>"']/g,function(c){return '&#'+c.charCodeAt(0)+';'})}
  var ST={sent:'Sent',opened:'Opened it',collected:'Filled in',signed_up:'Signed up',paying:'Paying',stopped:'Stopped'};
  var css=document.createElement('style');css.textContent=
   '.a2a{margin:0 0 10px;padding:12px;border:1px solid #2c4a37;background:#122119;border-radius:16px}.a2a b{display:block;font:800 15px/1.25 Inter,system-ui}.a2a small{display:block;font:500 13px/1.35 Inter,system-ui;color:#A9AEB7;margin-top:3px}'+
   '.a2a .go{width:100%;min-height:44px;margin-top:10px;border:0;border-radius:13px;background:#F5A524;color:#111;font:800 14px Inter,system-ui;cursor:pointer}'+
   '.a2a .rw{display:flex;gap:9px;align-items:center;min-height:44px;border-top:1px solid #2A2E36;margin-top:6px;padding-top:6px}.a2a .rw div{flex:1;min-width:0}.a2a .rw span{font:700 13px Inter,system-ui;color:#5BD48A;text-align:right}'+
   '.a2s{position:fixed;inset:0;z-index:320;background:rgba(0,0,0,.6);display:flex;align-items:flex-end;justify-content:center}.a2s .bx{width:min(480px,100%);max-height:90vh;overflow:auto;background:#1A1C21;color:#fff;border-radius:18px 18px 0 0;padding:14px 14px 22px;box-sizing:border-box;font-family:Inter,system-ui}'+
   '.a2s h3{margin:0 0 4px;font:800 17px Inter,system-ui}.a2s p{margin:0 0 10px;font:500 13px/1.4 Inter,system-ui;color:#A9AEB7}'+
   '.a2s input{width:100%;min-height:44px;box-sizing:border-box;border-radius:10px;border:1px solid #3a3f49;background:transparent;color:inherit;padding:0 12px;font:500 16px Inter,system-ui;margin-bottom:8px}'+
   '.a2s .pk{display:block;width:100%;min-height:48px;text-align:left;border:0;border-top:1px solid #2A2E36;background:transparent;color:inherit;padding:6px 2px;font:600 14px/1.3 Inter,system-ui;cursor:pointer}.a2s .pk small{display:block;font:500 13px Inter,system-ui;color:#A9AEB7}'+
   '.a2s .bt{width:100%;min-height:44px;border:0;border-radius:12px;background:#F5A524;color:#111;font:800 14px Inter,system-ui;cursor:pointer;margin-top:4px;display:flex;align-items:center;justify-content:center;text-decoration:none}.a2s .bt.g{background:#20232A;color:#fff;border:1px solid #2A2E36}'+
   '.a2s .x{float:right;min-width:44px;min-height:44px;border:0;background:transparent;color:#A9AEB7;font:700 22px Inter,system-ui;cursor:pointer}.a2s .er{color:#E5484D;font:600 13px Inter,system-ui;margin:4px 0}';
  document.head.appendChild(css);
  function say(t,d){if(typeof window.toast==='function')window.toast(t,d||'')}
  function block(){
    var h='<b>Send a colleague a card</b><small>You earn $25 a month for as long as they keep paying.</small>';
    cards.slice(0,6).forEach(function(c){h+='<div class="rw"><div><b style="font-size:14px">'+esc(c.label||'Colleague')+'</b></div><span>'+esc(ST[c.state]||'Sent')+'</span></div>'});
    return h+'<button type="button" class="go" data-a2a="open">Send a card</button>';
  }
  function mount(){
    if(!on)return;
    var hs=document.querySelectorAll('.top.tsub h1'),scr=null;
    for(var i=0;i<hs.length;i++){if(/^\s*Your referrals\s*$/i.test(hs[i].textContent)){var t=hs[i].closest('.top');scr=t&&t.nextElementSibling;break}}
    if(!scr||!scr.classList.contains('scr'))return;
    var b=scr.querySelector(':scope>.a2a');
    if(!b){b=document.createElement('div');b.className='a2a';scr.insertBefore(b,scr.firstChild)}
    b.innerHTML=block();
  }
  function refresh(){return get('/api/app/a2a/cards').then(function(j){if(j.__s===200&&j.ok){on=true;cards=j.cards||[];mount()}else{on=false}})}
  function smsFor(phone,link){var p=String(phone||'').replace(/[^\d+]/g,'');return 'sms:'+p+'?&body='+encodeURIComponent(link)}
  function sheet(){
    var s=document.createElement('div');s.className='a2s';
    s.innerHTML='<div class="bx"><button type="button" class="x" data-x aria-label="Close">&times;</button><h3>Send a colleague a card</h3><p>Pick them from the licensed list, or add them yourself.</p><div data-body></div></div>';
    document.body.appendChild(s);var body=s.querySelector('[data-body]');
    function pick(){
      var h='';
      if(seeded)h+='<input data-q placeholder="Search by name" autocomplete="off"><div data-res></div><p style="margin-top:10px">Not on the list?</p>';
      h+='<input data-n placeholder="Name"><input data-p placeholder="Cell number" inputmode="tel"><div class="er" data-er></div><button type="button" class="bt" data-add>Make their card</button>';
      body.innerHTML=h;
    }
    function done(c,phone){
      var link=c.link||'';
      body.innerHTML='<p>Their card is ready. Send it from your own phone.</p><a class="bt" href="'+esc(smsFor(phone,link))+'">Text it</a><button type="button" class="bt g" data-copy style="margin-top:8px">Copy the link</button><button type="button" class="bt g" data-x style="margin-top:8px">Done</button>';
      body.querySelector('[data-copy]').onclick=function(){try{navigator.clipboard.writeText(link);say('Copied','')}catch(e){}};
      refresh();
    }
    function send(payload,phone){
      var er=body.querySelector('[data-er]');if(er)er.textContent='';
      post('/api/app/a2a/send',payload).then(function(j){
        if(j.__s===200&&j.ok&&j.card){if(j.candidates&&j.candidates.length&&!payload.license_number){cand(j.candidates,payload,phone);return}done(j.card,phone);return}
        var m=j.error||'That did not go through. Try again.';if(er)er.textContent=m;else body.insertAdjacentHTML('afterbegin','<div class="er">'+esc(m)+'</div>')});
    }
    function cand(list,payload,phone){
      body.innerHTML='<p>Is it one of these?</p>'+list.map(function(c){return '<button type="button" class="pk" data-lic="'+esc(c.license_number)+'">'+esc(c.name)+'<small>'+esc(c.city||'')+'</small></button>'}).join('')+'<button type="button" class="bt g" data-none style="margin-top:8px">None of these</button>';
      body.onclick=function(e){var b=e.target.closest('button');if(!b)return;if(b.dataset.lic){send({license_number:b.dataset.lic},phone)}else if(b.hasAttribute('data-none')){send({name:payload.name,phone:payload.phone,none_of_these:true},phone)}};
    }
    var tm;
    s.addEventListener('input',function(e){if(!e.target.hasAttribute('data-q'))return;clearTimeout(tm);var q=e.target.value.trim(),R=body.querySelector('[data-res]');if(q.length<3){R.innerHTML='';return}
      tm=setTimeout(function(){get('/api/app/directory/adjusters?q='+encodeURIComponent(q)+'&state=FL&limit=8').then(function(j){var a=(j&&j.adjusters)||[];R.innerHTML=a.length?a.map(function(x){return '<button type="button" class="pk" data-lic="'+esc(x.license_number)+'">'+esc(x.name)+'<small>'+esc((x.city||'')+(x.city?', ':'')+(x.state||'')+' · '+(x.license_type||''))+'</small></button>'}).join(''):'<p>No one by that name on the list.</p>'})},250)});
    s.addEventListener('click',function(e){
      var b=e.target.closest('button');if(e.target===s||(b&&b.hasAttribute('data-x'))){s.remove();return}if(!b)return;
      if(b.dataset.lic&&b.classList.contains('pk')){send({license_number:b.dataset.lic},'');return}
      if(b.hasAttribute('data-add')){var n=body.querySelector('[data-n]').value.trim(),p=body.querySelector('[data-p]').value.trim(),er=body.querySelector('[data-er]');
        if(!n){er.textContent='Add their name.';return}if(p.replace(/\D/g,'').length<10){er.textContent='Add their 10-digit cell number.';return}
        send({name:n,phone:p},p)}});
    get('/api/app/directory').then(function(j){seeded=!!(j&&j.adjusters&&j.adjusters.seeded);pick()});
  }
  document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-a2a="open"]');if(b){e.preventDefault();sheet()}});
  new MutationObserver(function(){if(on&&!document.querySelector('.a2a'))mount()}).observe(document.documentElement,{childList:true,subtree:true});
  refresh();
})();
