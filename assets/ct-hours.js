/* Item 6: office hours form for the adjuster (Pro). A small "Office hours" line under the Claim binders header opens the form.
   During the hours homeowner messages just notify him; after hours Sophia covers from the claim file. */
(function(){
  'use strict';
  var H={'X-CT-App':'1','Content-Type':'application/json'},OH=null,last=0;
  function get(u){return fetch(u,{credentials:'same-origin',headers:{'X-CT-App':'1'}}).then(function(r){return r.status===200?r.json():null}).catch(function(){return null})}
  function esc(x){return String(x==null?'':x).replace(/[&<>"]/g,function(c){return '&#'+c.charCodeAt(0)+';'})}
  function say(t,d){if(typeof window.toast==='function')window.toast(t,d||'')}
  var css=document.createElement('style');css.textContent='.ohl{display:flex;align-items:center;gap:8px;margin:2px 0 8px;font:600 12px Inter,system-ui;cursor:pointer;background:none;border:0;color:inherit;padding:0}.ohl i{width:8px;height:8px;border-radius:50%;background:#22C55E;display:inline-block}.ohl i.br{animation:ohb 3.2s ease-in-out infinite}@keyframes ohb{50%{opacity:.25}}'+
   '.ohs{position:fixed;inset:0;z-index:300;background:rgba(0,0,0,.55);display:flex;align-items:flex-end;justify-content:center}.ohs .bx{width:min(480px,100%);max-height:90vh;overflow:auto;background:var(--cd,#1b1d22);color:inherit;border-radius:18px 18px 0 0;padding:16px;font:14px Inter,system-ui}'+
   '.ohs h3{margin:0 0 4px;font:800 17px Inter,system-ui}.ohs p{margin:0 0 12px;font-size:12px;opacity:.75}.ohs .r{display:flex;align-items:center;gap:8px;padding:6px 0;border-top:1px solid rgba(127,127,127,.2)}.ohs .r label{width:56px;font-weight:700}.ohs input[type=time],.ohs select{height:34px;border-radius:8px;border:1px solid rgba(127,127,127,.4);background:transparent;color:inherit;font:14px Inter,system-ui;padding:0 6px}'+
   '.ohs .ft{display:flex;gap:8px;margin-top:14px}.ohs .ft button{flex:1;min-height:42px;border-radius:12px;border:1px solid rgba(127,127,127,.4);background:transparent;color:inherit;font:800 14px Inter,system-ui}.ohs .ft .go{background:#F5A524;color:#111;border-color:#F5A524}';
  document.head.appendChild(css);
  function load(){if(Date.now()-last<60000)return Promise.resolve(OH);last=Date.now();return get('/api/app/office-hours').then(function(j){if(j&&j.office_hours)OH=j.office_hours;return OH})}
  function line(){var hd=document.querySelector('#cbind .cbh');if(!hd||!OH)return;var b=hd.parentNode.querySelector('.ohl');var n=OH.now||{};
    var txt=!OH.configured||!OH.enabled?'Office hours: not set (you\'re always on the clock)':(n.on_clock?'On the clock':'Sophia is covering'+(n.back_label?' · '+n.back_label:''));
    var html='<i class="'+(OH.enabled&&n.covering?'br':'')+'"></i>'+esc(txt)+' ›';
    if(!b){b=document.createElement('button');b.type='button';b.className='ohl';hd.insertAdjacentElement('afterend',b);b.onclick=form}
    if(b.innerHTML!==html)b.innerHTML=html}
  function form(){var o=OH||{days:[]};var tz=o.tz||(Intl.DateTimeFormat().resolvedOptions().timeZone)||'America/New_York';
    var zones=['America/New_York','America/Chicago','America/Denver','America/Phoenix','America/Los_Angeles','America/Anchorage','Pacific/Honolulu'];if(zones.indexOf(tz)<0)zones.unshift(tz);
    var days=(o.days&&o.days.length===7)?o.days:['mon','tue','wed','thu','fri','sat','sun'].map(function(d,i){return {day:d,label:['Mon','Tue','Wed','Thu','Fri','Sat','Sun'][i],on:i<5,start:'08:00',end:'17:00'}});
    var s=document.createElement('div');s.className='ohs';
    s.innerHTML='<div class="bx"><h3>Office hours</h3><p>During your hours, homeowner messages just come to you. After hours, Sophia answers from the claim file and tells them when you\'re back.</p>'+
      '<label style="display:flex;gap:8px;align-items:center;font-weight:700;margin-bottom:8px"><input type="checkbox" data-ohen'+(o.enabled!==false&&o.configured?' checked':(!o.configured?' checked':''))+'> Use office hours</label>'+
      '<div class="r"><label>Zone</label><select data-ohtz>'+zones.map(function(z){return '<option'+(z===tz?' selected':'')+'>'+esc(z)+'</option>'}).join('')+'</select></div>'+
      days.map(function(d){return '<div class="r" data-ohd="'+esc(d.day)+'"><label><input type="checkbox" data-on'+(d.on?' checked':'')+'> '+esc(d.label||d.day)+'</label><input type="time" data-st value="'+esc(d.start||'08:00')+'"> to <input type="time" data-en value="'+esc(d.end||'17:00')+'"></div>'}).join('')+
      '<div class="ft"><button type="button" data-ohx>Cancel</button><button type="button" class="go" data-ohsave>Save</button></div></div>';
    document.body.appendChild(s);
    s.addEventListener('click',function(e){if(e.target===s||e.target.closest('[data-ohx]')){s.remove();return}if(!e.target.closest('[data-ohsave]'))return;
      var body={enabled:s.querySelector('[data-ohen]').checked,tz:s.querySelector('[data-ohtz]').value,days:[].map.call(s.querySelectorAll('[data-ohd]'),function(r){return {day:r.dataset.ohd,on:r.querySelector('[data-on]').checked,start:r.querySelector('[data-st]').value,end:r.querySelector('[data-en]').value}})};
      fetch('/api/app/office-hours',{method:'POST',credentials:'same-origin',headers:H,body:JSON.stringify(body)}).then(function(r){return r.json().catch(function(){return {}}).then(function(j){j.__s=r.status;return j})}).then(function(j){
        if(j.__s===200){if(j.office_hours)OH=j.office_hours;last=0;s.remove();say('Office hours saved','');load().then(line)}else say('Not saved',j.error||'Check the times: end after start.')})})}
  setInterval(function(){if(!document.querySelector('#cbind .cbh'))return;load().then(line)},2000);
})();
