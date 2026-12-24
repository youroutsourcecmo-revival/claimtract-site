/* Dec 24 (Ezekiel 04:01-04:14): "Nice to meet you". The adjuster meets someone out and about, types the number, one tap.
   Real mode: POST /api/app/people/quick-text makes the person from the number (source "met in person"), then the phone's own text opens
   with the page link (video first). The link goes out alone, no pre-written words; the preview card does the talking.
   Sample mode: nothing is sent to the server; it shows what happens with a sample person. */
(function(){
var app=document.getElementById('app');if(!app)return;
function isSample(){try{return typeof R==='undefined'||!R}catch(e){return true}}
var css=document.createElement('style');css.id='ctmt-css';
css.textContent='#ctmt{position:absolute;inset:0;z-index:2200;background:#0B0D10;color:#fff;font-family:Inter,system-ui,sans-serif;display:none;flex-direction:column;overflow:auto}#ctmt.on{display:flex}'+
'#ctmt .hd{display:flex;align-items:center;justify-content:space-between;padding:14px 16px 6px}#ctmt h2{font:800 22px Inter,system-ui;margin:0}'+
'#ctmt .x{appearance:none;border:0;background:none;color:#fff;font:400 32px Inter;width:48px;height:48px;cursor:pointer}'+
'#ctmt .bd{padding:6px 16px 24px;max-width:480px;width:100%;margin:0 auto;box-sizing:border-box}#ctmt p{font:500 15px/1.45 Inter,system-ui;color:#C9CED6;margin:6px 0 14px}'+
'#ctmt input{box-sizing:border-box;width:100%;height:56px;border-radius:14px;border:1.5px solid #3A3F49;background:#14161B;color:#fff;font:700 22px Inter,system-ui;letter-spacing:.5px;padding:0 16px}#ctmt input:focus{outline:2px solid #F5A524;border-color:#F5A524}'+
'#ctmt .opt{display:flex;gap:8px;margin-top:10px}#ctmt .opt input,#ctmt .nt{height:48px;font:600 16px Inter,system-ui;letter-spacing:0;min-width:0;flex:1}#ctmt .nt{box-sizing:border-box;width:100%;margin-top:8px;border-radius:14px;border:1.5px solid #3A3F49;background:#14161B;color:#fff;padding:0 16px}#ctmt .nt:focus{outline:2px solid #F5A524;border-color:#F5A524}#ctmt .row b{font:700 15px Inter,system-ui;display:block}#ctmt .row i{font:500 13px/1.3 Inter,system-ui;color:#9AA1AC;font-style:normal;display:block}'+
'#ctmt .go{appearance:none;border:0;width:100%;min-height:54px;margin-top:12px;border-radius:14px;background:#F5A524;color:#111;font:800 18px Inter,system-ui;cursor:pointer}#ctmt .go[disabled]{opacity:.5}'+
'#ctmt .msg{font:600 15px/1.4 Inter,system-ui;margin-top:12px;min-height:22px}#ctmt .msg.bad{color:#FF8A80}#ctmt .msg.ok{color:#7EE2A0}'+
'#ctmt .res{margin-top:10px;background:#14161B;border-radius:14px;padding:12px 14px;font:600 15px/1.4 Inter,system-ui;display:none}#ctmt .res.on{display:block}'+
'#ctmt .res a,#ctmt .res button{appearance:none;border:0;background:none;color:#F5A524;font:800 15px Inter,system-ui;min-height:44px;padding:0 4px;cursor:pointer;text-decoration:underline}'+
'#ctmt h3{font:800 16px Inter,system-ui;margin:22px 0 6px;color:#fff}#ctmt .row{display:flex;justify-content:space-between;gap:10px;padding:12px 0;border-top:1px solid #23262D;font:600 15px Inter,system-ui;min-height:44px;box-sizing:border-box;align-items:center}'+
'#ctmt .row small{color:#9AA1AC;font:600 13px Inter,system-ui;text-align:right}';
document.head.appendChild(css);
var el=document.createElement('div');el.id='ctmt';el.setAttribute('role','dialog');el.setAttribute('aria-label','Nice to meet you');
el.innerHTML='<div class="hd"><h2>Nice to meet you</h2><button class="x" type="button" aria-label="Close">&times;</button></div>'+
 '<div class="bd"><p>Type the number. One tap opens your text with your page link, video first. They land in My People.</p>'+
 '<input id="ctmtn" type="tel" inputmode="tel" autocomplete="off" placeholder="Phone number" aria-label="Phone number">'+
 '<div class="opt"><input id="ctmtname" type="text" autocomplete="off" placeholder="Name (optional)" aria-label="Name, optional"><input id="ctmtwhere" type="text" autocomplete="off" placeholder="Where you met" aria-label="Where you met, optional"></div>'+
 '<input class="nt" id="ctmtnote" type="text" autocomplete="off" maxlength="140" placeholder="A tiny note (optional)" aria-label="A tiny note, optional">'+
 '<button class="go" type="button" id="ctmtg">Send</button><div class="msg" id="ctmtm" role="status"></div><div class="res" id="ctmtr"></div>'+
 '<h3>Met in person</h3><div id="ctmtl"><div class="row"><span>Nobody yet</span></div></div></div>';
app.appendChild(el);
var nm=el.querySelector('#ctmtname'),wh=el.querySelector('#ctmtwhere'),nt=el.querySelector('#ctmtnote'),inp=el.querySelector('#ctmtn'),go=el.querySelector('#ctmtg'),msg=el.querySelector('#ctmtm'),res=el.querySelector('#ctmtr'),list=el.querySelector('#ctmtl');
var met=[];/* sample mode keeps its own short list in memory only */
function say(t,c){msg.className='msg'+(c?' '+c:'');msg.textContent=t||''}
function digits(v){var d=String(v||'').replace(/\D/g,'');if(d.length===11&&d[0]==='1')d=d.slice(1);return d}
function show(v){var d=digits(v);return d.length===10?'('+d.slice(0,3)+') '+d.slice(3,6)+'-'+d.slice(6):v}
function when(s){try{var t=new Date(s);if(isNaN(t))return '';return t.toLocaleDateString(undefined,{month:'short',day:'numeric'})}catch(e){return ''}}
function paint(){list.textContent='';if(!met.length){var r=document.createElement('div');r.className='row';var s=document.createElement('span');s.textContent='Nobody yet';r.appendChild(s);list.appendChild(r);return}
 met.forEach(function(p){var r=document.createElement('div');r.className='row';var a=document.createElement('span');var nb=document.createElement('b');nb.textContent=p.name||p.display||p.phone||'';a.appendChild(nb);var sub=[];if(p.name&&(p.display||p.phone))sub.push(p.display||show(p.phone));if(p.where)sub.push(p.where);if(sub.length){var si=document.createElement('i');si.textContent=sub.join(' \u00B7 ');a.appendChild(si)}if(p.note){var ni=document.createElement('i');ni.textContent=p.note;a.appendChild(ni)}var b=document.createElement('small');
  var ac=p.activity||{};var bits=[];if(ac.scans)bits.push(ac.scans+' scan'+(ac.scans>1?'s':''));if(ac.views)bits.push('watched');if(ac.calls)bits.push('called');if(ac.bookings)bits.push('booked');
  b.textContent=(bits.length?bits.join(' · ')+' · ':'')+when(p.created_at);r.appendChild(a);r.appendChild(b);list.appendChild(r)})}
function api(path,opt){opt=opt||{};opt.credentials='same-origin';opt.headers=Object.assign({'X-CT-App':'1'},opt.headers||{});return fetch(path,opt).then(function(r){return r.json().catch(function(){return {}}).then(function(j){return {s:r.status,j:j}})})}
function signIn(){say('Sign in again, then tap Send. Your number is still here.','bad');try{if(typeof go2==='function')return}catch(e){}}
function loadList(){if(isSample()){paint();return}
 api('/api/app/people/met').then(function(o){if(o.s===401){signIn();return}if(o.j&&o.j.ok){met=o.j.people||[];paint()}}).catch(function(){})}
function open(){el.classList.add('on');say('');res.className='res';res.textContent='';loadList();setTimeout(function(){try{if(window.ctFoundToast)window.ctFoundToast.open('MEET')}catch(e){}},350)}
function close(){el.classList.remove('on')}
function done(p,link,smsUrl,already){res.textContent='';res.className='res on';
 var t=document.createElement('div');t.textContent=already?'Already in your Messages.':(p&&p.created===false?'Already in My People.':'Added to My People.');res.appendChild(t);
 if(link&&smsUrl){var b=document.createElement('button');b.type='button';b.textContent='Open the text again';b.addEventListener('click',function(){location.href=smsUrl+'?&body='+encodeURIComponent(link)});res.appendChild(b)}}
function send(){var d=digits(inp.value);if(d.length!==10){say('Type the 10 digits.','bad');return}
 go.disabled=true;say('');
 if(isSample()){var p={display:show(d),phone:d,name:nm.value.trim(),where:wh.value.trim(),note:nt.value.trim(),created_at:new Date().toISOString(),activity:{}};if(!met.some(function(m){return m.phone===d}))met.unshift(p);paint();
  done({created:true},null,null,false);say('Sample only: nothing was sent.','ok');inp.value='';nm.value='';wh.value='';nt.value='';go.disabled=false;return}
 api('/api/app/people/quick-text',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({phone:d,name:nm.value.trim(),where:wh.value.trim(),note:nt.value.trim()})}).then(function(o){go.disabled=false;
  if(o.s===401){signIn();return}
  if(o.s===429){say('Slow down a moment, then tap Send again.','bad');return}
  if(!o.j||!o.j.ok){say((o.j&&(o.j.error||o.j.said))||'That did not go through. Try again.','bad');return}
  var j=o.j;done({created:j.created},j.link,j.sms_url,!!j.already);say('Your text is opening.','ok');inp.value='';nm.value='';wh.value='';nt.value='';loadList();
  if(j.link&&j.sms_url){location.href=j.sms_url+'?&body='+encodeURIComponent(j.link)}}).catch(function(){go.disabled=false;say('No connection. Your number is still here. Try again.','bad')})}
go.addEventListener('click',send);
inp.addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();send()}});
el.querySelector('.x').addEventListener('click',close);
document.addEventListener('keydown',function(e){if(e.key==='Escape'&&el.classList.contains('on'))close()});
window.ctMeet={open:open,close:close};
})();
