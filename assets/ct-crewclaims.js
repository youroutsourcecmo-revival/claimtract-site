/* 62b crew seats on the Claim binders card.
   Licensee: a crew chip on each claim, "Assign to" in the open claim, and "Join the video" when crew asks him into a signing.
   Crew seat: "Bring in the licensee" in the open claim (a video link on the licensee's calendar). Shows nothing to anyone without crew. */
(function(){
  'use strict';
  var H={'X-CT-App':'1','Content-Type':'application/json'};
  var ROLE=null,CREW=[],ROWS={},busy=false,lastLoad=0;
  function get(u){return fetch(u,{credentials:'same-origin',headers:{'X-CT-App':'1'}}).then(function(r){return r.status===200?r.json():null}).catch(function(){return null})}
  function post(u,b){return fetch(u,{method:'POST',credentials:'same-origin',headers:H,body:JSON.stringify(b||{})}).then(function(r){return r.json().catch(function(){return {}}).then(function(j){j.__s=r.status;return j})})}
  function esc(x){return String(x==null?'':x).replace(/[&<>"]/g,function(c){return '&#'+c.charCodeAt(0)+';'})}
  function say(t,d){if(typeof window.toast==='function')window.toast(t,d||'')}
  var css=document.createElement('style');css.textContent='.crw{display:inline-block;margin-left:6px;padding:2px 7px;border-radius:99px;font:700 10px Inter,system-ui;background:rgba(245,165,36,.18);color:#F5A524;white-space:nowrap}.crb{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:8px 0}.crb select,.crb button,.crb a{min-height:36px;border-radius:10px;border:1px solid rgba(127,127,127,.4);background:transparent;color:inherit;font:700 13px Inter,system-ui;padding:0 12px;text-decoration:none;display:inline-flex;align-items:center}.crb .go{background:#F5A524;color:#111;border-color:#F5A524}';document.head.appendChild(css);

  function load(){if(Date.now()-lastLoad<20000)return Promise.resolve();lastLoad=Date.now();
    return get('/api/app/team').then(function(T){if(!T){ROLE='solo';return}
      if(T.login&&!T.logins)ROLE='crew';
      else{CREW=(T.logins||[]).filter(function(l){return l.role==='member'&&l.state!=='invited'}).map(function(l){return {id:l.id,name:l.name||l.email||'Crew'}});ROLE=CREW.length?'licensee':'solo'}
      if(ROLE==='solo')return;
      return get('/api/app/crew/claims').then(function(c){var rows=c&&(c.claims||c.rows||c);if(!Array.isArray(rows))return;ROWS={};rows.forEach(function(r){ROWS[r.id]=r})})})}

  function paint(){if(!ROLE||ROLE==='solo')return;
    document.querySelectorAll('.cbr[data-cb]').forEach(function(el){var r=ROWS[el.dataset.cb];if(ROLE!=='licensee'||!r||!r.crew||!r.crew.name||el.querySelector('.crw'))return;var b=el.querySelector('.cbx b');if(b)b.insertAdjacentHTML('beforeend','<span class="crw">'+esc(r.crew.name)+'</span>')});
    var d=document.querySelector('[data-cbd]');if(!d||d.querySelector('.crb'))return;var row=d.previousElementSibling;var id=row&&row.dataset&&row.dataset.cb;if(!id)return;var r=ROWS[id]||{};var sg=r.signing||{};
    var h='<div class="crb">';
    if(ROLE==='licensee'){h+='<label style="font:700 12px Inter,system-ui">Assign to <select data-crasg="'+esc(id)+'"><option value="0">Me</option>'+CREW.map(function(m){return '<option value="'+esc(m.id)+'"'+(r.crew&&String(r.crew.login_id)===String(m.id)?' selected':'')+'>'+esc(m.name)+'</option>'}).join('')+'</select></label>';
      if(sg.offered&&sg.meet_url&&!sg.licensee_joined_at)h+='<a class="go" href="'+esc(sg.meet_url)+'" target="_blank" rel="noopener" data-crjoin="'+esc(id)+'">Join the signing video</a>';
      else if(sg.licensee_present)h+='<span style="font-size:12px;opacity:.8">You joined the signing</span>'}
    else if(ROLE==='crew'){h+=sg.meet_url?'<a class="go" href="'+esc(sg.meet_url)+'" target="_blank" rel="noopener">Open the signing video</a>':'<button type="button" class="go" data-croffer="'+esc(id)+'">Bring in the licensee</button>'}
    h+='</div>';d.insertAdjacentHTML('afterbegin',h)}

  document.addEventListener('change',function(e){var s=e.target.closest&&e.target.closest('[data-crasg]');if(!s||busy)return;busy=true;
    post('/api/app/crew/claims/'+encodeURIComponent(s.dataset.crasg)+'/assign',{login_id:+s.value||0}).then(function(j){busy=false;if(j.__s===200&&j.ok!==false){var m=CREW.filter(function(x){return String(x.id)===s.value})[0];ROWS[s.dataset.crasg]=Object.assign(ROWS[s.dataset.crasg]||{},{crew:m?{login_id:m.id,name:m.name}:null});var c=document.querySelector('.cbr[data-cb="'+s.dataset.crasg+'"] .crw');if(c)c.remove();paint();say(m?'Assigned to '+m.name:'Back with you','')}else say('Not assigned',j.error||'Try again.')}).catch(function(){busy=false;say('Not assigned','Check your connection.')})});

  document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-croffer],[data-crjoin]');if(!b)return;
    if(b.dataset.crjoin){post('/api/app/crew/claims/'+encodeURIComponent(b.dataset.crjoin)+'/signing/joined',{});return}
    if(busy)return;busy=true;b.textContent='Asking the licensee...';
    post('/api/app/crew/claims/'+encodeURIComponent(b.dataset.croffer)+'/signing/offer',{}).then(function(j){busy=false;var u=j.meet_url||(j.signing&&j.signing.meet_url);if(j.__s===200&&j.ok!==false){var id=b.dataset.croffer;ROWS[id]=ROWS[id]||{};ROWS[id].signing=Object.assign(ROWS[id].signing||{},{offered:true,meet_url:u});
      if(u){b.outerHTML='<a class="go" href="'+esc(u)+'" target="_blank" rel="noopener">Open the signing video</a>'}else b.textContent='Licensee alerted';say('Licensee alerted','The video link is on the licensee\'s calendar.')}else{b.textContent='Bring in the licensee';say('Not sent',j.error||'Try again.')}}).catch(function(){busy=false;b.textContent='Bring in the licensee';say('Not sent','Check your connection.')})});

  function tick(){if(!document.querySelector('.cbr[data-cb]'))return;load().then(paint)}
  setInterval(tick,2000);
})();
