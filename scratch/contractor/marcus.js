/* Marcus's phone (marcus.html): lock screen, his card, save + alerts, his claim folder. Sample only: nothing is sent. */
(function(){
'use strict';
var $=function(i){return document.getElementById(i)},S=window.CTS,ST={k:-1,taps:[]},open=false,th='c',extra={c:[],g:[]},recT=0,sheetOn=false,progClose=false,KEY='ctInstall:/scratch';
var CED='<img class="av" src="/assets/cedric-headshot.jpg" alt="">';
$('lkd').textContent=new Date().toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric'});$('ntp').textContent=S.TEXT+S.LINK;$('imx').textContent=S.TEXT;$('iml').textContent=S.LINK;$('ltl').textContent=S.LTITLE;
$('why').textContent=S.WHY;$('askt').textContent=S.ASK;
function tell(ev,x){try{parent.postMessage({cx:'mar',ev:ev,x:x||null},location.origin)}catch(e){}}
function toast(t){var e=$('toast');e.textContent=t;e.hidden=false;clearTimeout(toast.t);toast.t=setTimeout(function(){e.hidden=true},2600)}
function hint(){toast('In this mock-up, tap Next below the phones.')}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function say(t){var e=$('say');e.textContent=t||'';e.hidden=!t}
function sent(){return S.sent(ST.k,ST.taps)}
/* the gold lip swaps the card's video between Cedric's hello and Esther's How this works, like the real card */
function esther(on){var v=$('intro');if(!v)return;v.classList.toggle('es',on);var vt=v.querySelector('.vt');if(vt)vt.remove();v.querySelector('.tm').textContent=on?'How this works · 1:00':'From Cedric · 0:30';v.setAttribute('aria-label',on?'Play How this works':'Play Cedric’s intro video');$('lpt').textContent=on?'Back to Cedric’s hello':'How this works · Esther, 1 min'}

/* lock-screen alerts about his claim only */
var ICON='<span class="ic"></span>';
$('alerts').innerHTML=[['Gloria’s claim · Cedric Moore','2m ago','Payment on Gloria’s claim is on its way.'],['Gloria’s claim · insurance company','now','The insurance company has a question for you: is the decking soft all the way across the ridge?']]
 .map(function(a){return '<button type="button" class="nt" data-ev="tapAlert">'+ICON+'<div><b>'+esc(a[0])+' <small>'+esc(a[1])+'</small></b><p>'+esc(a[2])+'</p></div></button>'}).join('');

function item(x){var I=S.ITEMS[x],h='';
 if(x==='cam')h='<div class="ph3">'+S.PHOTOS.map(function(u){return '<img src="'+u+'" alt="Roof photo">'}).join('')+'</div>'+esc(I.label);
 else if(x==='mic')h='<div class="vn"><i>&#9654;</i><s></s><span>0:38</span></div><div class="vw">“'+esc(S.SAID)+'”</div>';
 else h='<div class="dc"><i>PDF</i><span><b>'+esc(I.label)+'</b><br><span style="font-size:12px;opacity:.8">Scanned with the phone</span></span></div>';
 return h+'<span class="fl">&#10003; '+esc(S.FILED)+'</span>'}
function bubbles(list){return list.map(function(m){
 if(m.sy)return '<div class="b sy">'+esc(m.t)+'</div>';
 var me=m.who==='m',body=m.cvn?'<span class="gi">Voice note from Cedric</span><div class="vn"><i>&#9654;</i><s></s><span>0:22</span></div><div class="vw">“'+esc(S.CSAID)+'”</div>':m.item?item(m.item):m.gitem?'<span class="gi">From Gloria, shared by Cedric</span><img src="'+S.GPHOTO+'" alt="Photo of the bedroom ceiling">Bedroom ceiling by the window':esc(m.t);
 return '<div class="b'+(me?' me':'')+'">'+body+(m.at?'<small>'+esc(m.at)+'</small>':'')+(m.filed?'<span class="fl">&#10003; '+esc(m.filed)+'</span>':'')+'</div>'}).join('')}
function paintTalk(){var direct=ST.k>=S.DIRECT,list=th==='g'&&direct?S.gloriaMarcus(ST.k):S.marcusCedric(ST.k,sent(),S.gdec(ST.k,ST.gdec),ST.cvs);
 var p=$('talk');p.innerHTML='<div class="day">Today</div>'+bubbles(list.concat(extra[th]));p.scrollTop=p.scrollHeight}
function paintHead(){var g=th==='g';
 $('hav').innerHTML=g?'<span class="av">GG</span>':CED;$('hnm').textContent=g?'Gloria Grant':'Cedric Moore';
 $('hsub').textContent=g?'Homeowner · Cedric sees this chat':'Public adjuster · FL lic. W000000';
 $('msg').placeholder=g?'Message Gloria':'Message Cedric';$('askb').hidden=g;
 [].forEach.call(document.querySelectorAll('#thr button'),function(b){b.classList.toggle('on',b.dataset.th===th)})}
function want(){var k=ST.k;return k===S.SEND?['cam','scan']:k===S.VOICE?['mic']:[]}
function paintLip(){var s=sent(),w=want();[].forEach.call(document.querySelectorAll('#lip button'),function(b){var t=b.dataset.tool;b.classList.toggle('go',th==='c'&&w.indexOf(t)>=0&&s.indexOf(t)<0)})}
function paintBinder(){var s=sent();
 var facts=[['Homeowner','Gloria Grant'],['Claim','Wind · CL-0417-22'],['Address',S.ADDR,1],['Damage','Roof and ceiling, wind'],['Insurance adjuster visit','Fri 1:00 PM']];
 var h='<div class="fx" style="padding-right:36px">'+facts.map(function(r){return '<div'+(r[2]?' class="w"':'')+'><span>'+esc(r[0])+'</span><div>'+esc(r[1])+'</div></div>'}).join('')+'</div>';
 h+='<h2>What Cedric needs</h2>'+S.ASKS.map(function(a){var ok=s.indexOf(a[0])>=0;return '<div class="it'+(ok?' ok':'')+'"><span><i class="ck">'+(ok?'&#10003;':'')+'</i>'+esc(a[1])+'</span>'+(ok?'<time>Sent</time>':'')+'</div>'}).join('');
 h+='<h2>Filed to the claim</h2>'+(s.length?s.map(function(x){return '<div class="it"><span>'+esc(S.ITEMS[x].label)+'</span><time>Today</time></div>'}).join(''):'<div class="none">Nothing yet. Use the buttons under the chat.</div>');
 h+='<h2>Your adjuster</h2><div class="it"><span>Cedric Moore · Florida public adjuster · license W000000 (sample) · License verified</span></div>';
 h+='<div class="lock"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg><span>'+esc(S.WHY)+' Everything you send goes to Cedric only, and Cedric decides what Gloria sees.</span></div>';
 $('inside').innerHTML=h}
function show(on){open=on;$('binder').classList.toggle('open',on);$('scrim').hidden=!on;$('grab').setAttribute('aria-expanded',String(on));if(on)paintBinder()}
function paint(){paintHead();paintTalk();paintLip();if(open)paintBinder();$('thr').hidden=ST.k<S.DIRECT}

/* the save sheet: the real assets/ct-install.js (same as the hand-off viewer), then the alerts sheet */
function sheet(on){if(on){if(sheetOn)return;sheetOn=true;try{window.ctInstall.reset()}catch(e){}var go=function(){if(!window.ctInstall)return setTimeout(go,100);window.ctInstall.open('Marcus, save this claim folder to your home screen. Two taps, no download. Then Gloria’s claim is one tap away.');watch()};go()}
 else if(sheetOn){var x=document.querySelector('[role=dialog] [data-a=x]');if(x){progClose=true;x.click()}sheetOn=false}}
function watch(){var iv=setInterval(function(){if(document.querySelector('[role=dialog][aria-label]'))return;clearInterval(iv);var was=sheetOn;sheetOn=false;if(progClose){progClose=false;return}if(!was)return;
 var saved=false;try{saved=localStorage.getItem(KEY)==='saved'}catch(e){}if(saved)$('nsh').hidden=false;else toast('In this mock-up, tap “I already saved it”, or tap Next.')},250)}

/* ---------- one state at a time, set by the viewer */
window.ph={set:function(s){var was=ST.k;ST=s;var k=s.k;
 if(k!==was){extra={c:[],g:[]};th=k>=S.DIRECT?'g':'c';$('kinds').hidden=true;$('call').hidden=true;say('');clearInterval(recT);
  [].forEach.call(document.querySelectorAll('#lip button'),function(b){b.classList.remove('on')});
  var vt=document.querySelector('.vt');if(vt)vt.remove();$('cpg').scrollTop=0;esther(false)}
 var lock=k<S.THREAD||k===S.ALERTS;$('lock').hidden=!lock;$('msgs').hidden=k!==S.THREAD;$('card').hidden=k!==S.CARD;$('bind').hidden=k<S.SAVE||k===S.ALERTS;
 $('sbar').style.background=lock?'transparent':'#121417';$('sbar').classList.toggle('lt',k===S.THREAD||k===S.CARD);
 $('ntf').hidden=k!==S.PICKED;$('alerts').hidden=k!==S.ALERTS;
 $('lkw').textContent=k===S.PICKED?'A text from you just came in, the second the homeowner picked. Tap it.':k===S.ALERTS?'Alerts come for this claim only. Tap one.':'The roofer is up on another roof. Nothing yet.';
 $('nsh').hidden=true;sheet(k===S.SAVE);
 if(k>=S.SAVE&&k!==S.ALERTS){if(k!==was)show(false);paint()}},
 toast:toast};

/* ---------- taps */
function tool(t){var k=ST.k;
 if(t==='ask'){toast('Esther answers questions about how this claim folder works, any time.');return}
 if(t==='clip'){if(want().length)toast('Attach sends any file from the phone. Here, use the glowing buttons.');else hint();return}
 if(th!=='c'||want().indexOf(t)<0){if(sent().indexOf(t)>=0)toast('Already sent to Cedric.');else hint();return}
 if(t==='cam'){toast('Three photos of the back slope');tell('sent',t);return}
 if(t==='scan'){var kd=$('kinds');kd.hidden=!kd.hidden;return}
 if(t==='mic'){var b=document.querySelector('[data-tool=mic]');if(b.classList.contains('on'))return;b.classList.add('on');var n=0,words=S.SAID.split(' ');
  recT=setInterval(function(){n++;say('Recording 0:'+('0'+Math.round(n*38/14)).slice(-2)+'  “'+words.slice(0,Math.ceil(words.length*n/14)).join(' ')+'…”');
   if(n>=14){clearInterval(recT);b.classList.remove('on');say('');tell('sent','mic')}},170)}}
document.addEventListener('click',function(e){var t=e.target.closest&&e.target.closest('[data-ev],[data-tool],[data-kind],[data-th],#send');if(!t){if(e.target.closest&&e.target.closest('#lock,#card,#msgs'))hint();return}
 if(t.dataset.tool)return tool(t.dataset.tool);
 if(t.dataset.kind){$('kinds').hidden=true;if(t.dataset.kind==='Estimate'){toast('Estimate scanned, 3 pages');tell('sent','scan')}else toast('In this mock-up, tap Estimate.');return}
 if(t.dataset.th){th=t.dataset.th;paint();return}
 if(t.id==='send'){var v=$('msg').value.trim();if(!v){toast('Type a message first.');return}$('msg').value='';extra[th].push({who:'m',t:v,at:'now',filed:th==='c'?S.FILED:''});paintTalk();return}
 var ev=t.dataset.ev;
 if(ev==='grab'){show(!open);return}
 if(ev==='push'){show(false);return}
 if(ev==='callGlo'||ev==='callCed'||ev==='call'||ev==='video'){var gg=ev==='callGlo'||((ev==='call'||ev==='video')&&th==='g');
  $('cav').innerHTML=gg?'<span class="av">GG</span>':'<img src="/assets/cedric-headshot.jpg" alt="">';$('cnm').textContent=gg?'Gloria Grant':'Cedric Moore';$('ckind').textContent=(ev==='video'?'Video call':'Calling')+'…';$('call').hidden=false;return}
 if(ev==='hang'){$('call').hidden=true;return}
 if(ev==='imBack'||ev==='verify'){toast(ev==='verify'?'Cedric’s Florida license, checked by ClaimTract against the State’s records.':'In this mock-up, tap the link.');return}
 if(ev==='intro'){if($('intro').classList.contains('es')){esther(false);return}var iv=$('intro'),vt=iv.querySelector('.vt');if(!vt){var c=document.createElement('span');c.className='vt';c.textContent='“'+S.INTRO+'”';iv.appendChild(c)}else vt.remove();return}
 if(ev==='toon'){var on=!$('intro').classList.contains('es');esther(on);if(on)toast('Esther’s one-minute cartoon: how the claim folder works. Chat with Cedric, send photos, scans and voice notes, all filed to the claim.');return}
 if(ev==='nshx'){$('nsh').hidden=true;toast('In this mock-up, tap “Turn on alerts”, or tap Next.');return}
 if(/^(tapNote|openLink|openBinder|alertsOn|tapAlert)$/.test(ev)){tell(ev);return}
 hint()});
$('msg').addEventListener('keydown',function(e){if(e.key==='Enter')$('send').click()});
tell('ready');
})();
