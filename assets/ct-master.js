/* Owner-only tools (58b): ClaimTract dashboard button in the FAB sheet, Face ID enrol, Face ID sign-in.
   Nothing shows for anyone the server does not confirm as the owner (/api/app/owner/me answers 404 to everyone else). */
(function(){
  var H={'Content-Type':'application/json','X-CT-App':'1'};
  var OWN=null,asked=false,busy=false;
  var PK_OK=!!(window.PublicKeyCredential&&navigator.credentials)&&location.hostname==='claimtract.app';
  function post(u,b,xh){var h=Object.assign({},H,xh||{});return fetch(u,{method:'POST',credentials:'same-origin',headers:h,body:JSON.stringify(b||{})}).then(function(r){return r.json().catch(function(){return {}}).then(function(j){j.__s=r.status;return j})})}
  function b2u(s){s=String(s).replace(/-/g,'+').replace(/_/g,'/');while(s.length%4)s+='=';var b=atob(s),u=new Uint8Array(b.length);for(var i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u.buffer}
  function u2b(buf){var u=new Uint8Array(buf),s='';for(var i=0;i<u.length;i++)s+=String.fromCharCode(u[i]);return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')}
  function say(t,d){if(typeof window.toast==='function')window.toast(t,d||'')}
  function devId(){var k='bsb_cap_device',v='';try{v=localStorage.getItem(k)||''}catch(e){}if(!/^[0-9a-f]{32}$/.test(v)){var a=new Uint8Array(16);crypto.getRandomValues(a);v=Array.prototype.map.call(a,function(x){return ('0'+x.toString(16)).slice(-2)}).join('');try{localStorage.setItem(k,v)}catch(e){}}return v}

  function check(){if(asked)return;if(typeof ME==='undefined'||!ME)return;asked=true;
    fetch('/api/app/owner/me',{credentials:'same-origin',headers:{'X-CT-App':'1'}}).then(function(r){return r.status===200?r.json():null}).then(function(j){if(j&&j.owner){OWN=j;try{localStorage.setItem('ct_owner_pk',j.passkeys>0?'1':'0')}catch(e){}inject()}}).catch(function(){asked=false})}
  setInterval(check,3000);

  function inject(){if(!OWN)return;var bx=document.querySelector('#wrs .bx');if(!bx||bx.querySelector('.ct-own'))return;
    var d=document.createElement('div');d.className='ct-own';d.style.cssText='display:flex;flex-direction:column;gap:8px;margin:0 0 12px';
    d.innerHTML='<button type="button" data-own="dash" class="xpr" style="margin:0;justify-content:center;background:#F5A524;color:#111;border-color:#F5A524;font-weight:800">Open ClaimTract dashboard</button>'+
      (PK_OK&&OWN.passkey_prompt?'<button type="button" data-own="fid" class="xpr" style="margin:0;justify-content:center">Turn on Face ID for this phone</button>':'');
    var h=bx.querySelector('h2');if(h&&h.nextSibling)bx.insertBefore(d,h.nextSibling);else bx.insertBefore(d,bx.firstChild)}
  function watch(){var bx=document.querySelector('#wrs .bx');if(!bx){setTimeout(watch,800);return}new MutationObserver(function(){if(OWN)inject()}).observe(bx,{childList:true})}
  watch();

  document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-own]');if(!b||busy)return;e.preventDefault();e.stopPropagation();
    if(b.dataset.own==='dash')openDash(b);else if(b.dataset.own==='fid')enrol(b)},true);

  function openDash(b){busy=true;b.textContent='Opening your dashboard...';
    post('/api/app/owner/dashboard-ticket',{}).then(function(j){if(!j.ticket)throw 0;return post('/api/owner/app-bridge',{ticket:j.ticket},{'x-captain-device':devId()})}).then(function(j){if(!j||!j.signed_in)throw 0;location.href='/dashboard'}).catch(function(){busy=false;b.textContent='Open ClaimTract dashboard';say('Dashboard didn\'t open','Try again in a moment.')})}

  function enrol(b){busy=true;b.textContent='Waiting for Face ID...';
    post('/api/app/owner/passkey/register-options',{}).then(function(o){if(!o.publicKey)throw 0;var pk=o.publicKey;pk.challenge=b2u(pk.challenge);pk.user.id=b2u(pk.user.id);(pk.excludeCredentials||[]).forEach(function(c){c.id=b2u(c.id)});
      return navigator.credentials.create({publicKey:pk}).then(function(c){return post('/api/app/owner/passkey/register-verify',{challenge_id:o.challenge_id,id:c.id,label:/iPhone/.test(navigator.userAgent)?'iPhone':(/iPad/.test(navigator.userAgent)?'iPad':'This device'),response:{clientDataJSON:u2b(c.response.clientDataJSON),attestationObject:u2b(c.response.attestationObject)}})})})
    .then(function(j){busy=false;if(!j.ok)throw 0;OWN.passkey_prompt=false;OWN.passkeys=(OWN.passkeys||0)+1;try{localStorage.setItem('ct_owner_pk','1')}catch(e){}b.remove();say('Face ID is on','Next time, open the app and look at your phone.')})
    .catch(function(){busy=false;b.textContent='Turn on Face ID for this phone';say('Face ID wasn\'t turned on','Try again when you\'re ready.')})}

  /* Sign-in screen: only on a device where the owner already turned on Face ID */
  function addLogin(){var g=document.getElementById('gsi');if(!g||document.getElementById('ct-fid'))return;var on='0';try{on=localStorage.getItem('ct_owner_pk')||'0'}catch(e){}if(on!=='1'||!PK_OK)return;
    var a=document.createElement('button');a.id='ct-fid';a.type='button';a.textContent='Use Face ID';a.style.cssText='display:block;margin:10px auto 0;width:270px;height:40px;border-radius:99px;border:1px solid #6B6F78;background:transparent;color:inherit;font:700 14px Inter,system-ui;cursor:pointer';
    g.parentNode.insertBefore(a,g.nextSibling);
    a.addEventListener('click',function(){if(busy)return;busy=true;a.textContent='Waiting for Face ID...';
      post('/api/app/owner/passkey/login-options',{}).then(function(o){if(!o.publicKey)throw 0;var pk=o.publicKey;pk.challenge=b2u(pk.challenge);(pk.allowCredentials||[]).forEach(function(c){c.id=b2u(c.id)});
        return navigator.credentials.get({publicKey:pk}).then(function(c){return post('/api/app/owner/passkey/login-verify',{challenge_id:o.challenge_id,id:c.id,response:{clientDataJSON:u2b(c.response.clientDataJSON),authenticatorData:u2b(c.response.authenticatorData),signature:u2b(c.response.signature)}})})})
      .then(function(j){if(!j.ok)throw 0;location.reload()})
      .catch(function(){busy=false;a.textContent='Use Face ID';var m=document.getElementById('gsim');if(m)m.textContent='Face ID didn\'t sign you in. Use Google instead.'})})}
  setInterval(addLogin,1500);
})();
