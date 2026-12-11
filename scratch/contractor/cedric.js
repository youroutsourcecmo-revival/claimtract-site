/* Cedric's phone (cedric.html). Everything Marcus or Gloria sends comes to Cedric only; Cedric decides who else sees it. Sample only. */
(function(){
'use strict';
var $=function(i){return document.getElementById(i)},S=window.CTS,ST={k:-1,taps:[]},scr='gl',sheet=false;
function tell(ev,x){try{parent.postMessage({cx:'ced',ev:ev,x:x||null},location.origin)}catch(e){}}
function toast(t){var e=$('toast');e.textContent=t;e.hidden=false;clearTimeout(toast.t);toast.t=setTimeout(function(){e.hidden=true},2600)}
function hint(){toast('In this mock-up, tap Next below the phones.')}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
var IC={call:'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/></svg>',
 vid:'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="6" width="14" height="12" rx="2"/><path d="M16 10l6-4v12l-6-4z"/></svg>',
 chat:'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>',
 wr:'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.8-3.8a6 6 0 0 1-7.9 7.9l-6.9 6.9a2.1 2.1 0 0 1-3-3l6.9-6.9a6 6 0 0 1 7.9-7.9z"/></svg>'};
var LIP='<div class="mblip">'+[
 ['M3 7V5a2 2 0 0 1 2-2h2M17 3h2a2 2 0 0 1 2 2v2M21 17v2a2 2 0 0 1-2 2h-2M7 21H5a2 2 0 0 1-2-2v-2|M7 12h10','Scan a document'],
 ['M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z','Take a photo','<circle cx="12" cy="13" r="4"/>'],
 ['M21.4 11.1l-9.2 9.2a6 6 0 0 1-8.5-8.5l9.2-9.2a4 4 0 0 1 5.7 5.7l-9.2 9.2a2 2 0 0 1-2.8-2.8l8.5-8.5','Add a file'],
 ['M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z|M19 10v2a7 7 0 0 1-14 0v-2M12 19v4','Record a voice note'],
 ['M4 19.5A2.5 2.5 0 0 1 6.5 17H20|M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z','Articles from this claim'],
 ['M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8|M16 6l-4-4-4 4M12 2v13','Share the claim binder']].map(function(x){return '<button type="button" data-ev="tool" aria-label="'+x[1]+'"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'+x[0].split('|').map(function(d){return '<path d="'+d+'"/>'}).join('')+(x[2]||'')+'</svg></button>'}).join('')+'</div>';
var MR='<span class="msa" style="background:#4A3A12;color:var(--go)">MR</span>';

function sent(){return S.sent(ST.k,ST.taps)}
function dec(){return S.dec(ST.k,ST.dec)}
function gdec(){return S.gdec(ST.k,ST.gdec)}
function direct(){return ST.k>=S.DIRECT}
function head(av,name,sub,back,calls,pull){return '<div class="mth">'+(pull?'<div class="mbo" data-ev="sheet" role="button" aria-label="Pull down for the claim binder"></div><i class="pull"></i>':'')+'<button type="button" class="mtb" data-ev="'+back+'" aria-label="Back">&#8249;</button>'+av+'<div class="who"><b>'+esc(name)+'</b><small>'+esc(sub)+'</small></div>'+(calls?'<button type="button" class="mtcall" data-ev="hint" aria-label="Call">'+IC.call+'</button><button type="button" class="mtcall" data-ev="hint" aria-label="Video call">'+IC.vid+'</button>':'')+'</div>'}
function note(t,cls){return '<div class="nt'+(cls?' '+cls:'')+'">&#128274; '+esc(t)+'<em>Only you and Sophia see this</em></div>'}
function row(who,html,at){var me=who==='c';return '<div class="mtr'+(me?' c':'')+'">'+(me?'':(who==='m'?MR:'<span class="msa">GG</span>'))+'<div class="mtm'+(me?' c':'')+'"><p>'+html+(at?'<small>'+esc(at)+'</small>':'')+'</p></div></div>'}
function item(x){var I=S.ITEMS[x];
 if(x==='cam')return '<span class="it3">'+S.PHOTOS.map(function(u){return '<img src="'+u+'" alt="">'}).join('')+'</span>'+esc(I.label)+'<span class="fl">&#10003; Filed to Wind</span>';
 if(x==='mic')return '&#9654; Voice note, 0:38<br><span class="vw">“'+esc(S.SAID)+'”</span><span class="fl">&#10003; Filed to Wind · written out</span>';
 return '&#128196; <b>'+esc(I.label)+'</b><span class="fl">&#10003; Filed to Wind</span>'}
/* the two buttons under every item that comes in: who else sees it */
function dz(key,v,who,live,right){var other=who==='m'?'Gloria':'Marcus';
 return '<div class="dz'+(live&&!v?' ask':'')+(right?' r':'')+'"><button type="button" data-ev="dec" data-k="'+key+'" data-v="share" class="'+(v==='share'?'sh':v?'off':'')+'">'+(v==='share'?'&#10003; Shared with '+other:'Share with '+other)+'</button><button type="button" data-ev="dec" data-k="'+key+'" data-v="keep" class="'+(v==='keep'?'kp':v?'off':'')+'">'+(v==='keep'?'&#128274; Kept with me':'Keep with me')+'</button></div>'}

/* ---------- Gloria's chat (the app's thread, her sample lines) */
function vGloria(){var k=ST.k,picked=k>=S.PICKED,g=gdec();
 var h=head('<span class="msa">GG</span>','Gloria Grant','Atlantic Beach · Client','hint',1,1);
 if(k===S.GADD||k===S.MSEES)h+='<div class="rt">Everything Gloria adds comes to you only. You decide if Marcus sees it.</div>';
 h+='<div class="mtc" id="sc">';
 h+=note('Mar 10 · You called Dana Ruiz, desk adjuster, 12 min. Supplement under review.');
 h+='<div class="mtr c"><div class="mtm c mpk"><p>Gloria, I need a roofing contractor to come out and put a tarp on the roof. Here are three roofers to pick from. Pick one or all of them, and they’ll contact you. You’re not obligated to choose any of them.</p>'+
  [['Bayline Roofing','Cedric’s pick'],['Tidewater Roof & Tarp','Used by 6 adjusters near Gloria'],['Marsh Point Roofing','Used by 3 adjusters near Gloria']].map(function(x,i){var on=picked&&i===0;return '<button type="button" class="mpo'+(on?' on':'')+'" data-ev="hint"><i>'+(on?'&#10003;':'')+'</i><span><b>'+esc(x[0])+'</b><small>'+esc(x[1])+'</small></span></button>'}).join('')+
  '<div class="mpd">'+(picked?'Sent. Only the roofer Gloria picked gets her number and address.':'Waiting on Gloria to pick.')+'</div></div></div>';
 if(picked)h+=note('Gloria picked Bayline Roofing. Marcus has been notified. Marcus got your intro video and the claim binder for the Wind claim.',k===S.PICKED?'new':'');
 if(k>=S.GSEES){var d=dec(),sh=S.ORDER.filter(function(x){return d[x]==='share'});h+=note(sh.length?'You shared '+sh.map(function(x){return S.ITEMS[x].short}).join(' and ')+' from Bayline with Gloria.':'You kept everything from Bayline with you.')}
 if(k>=S.GADD){h+=row('g','<img src="'+S.GPHOTO+'" alt="" style="display:block;width:150px;height:110px;object-fit:cover;border-radius:8px;margin-bottom:3px">Water came in again by the bedroom window. Here’s the ceiling.','12:58 PM')+dz('g',g,'g',k===S.GADD)}
 if(direct())h+=note('You let Gloria and Marcus talk directly. Their chat is on the Wind tab, and you see every word.');
 return h+'</div><div class="mti"><button type="button" class="wr" data-ev="hint" aria-label="Tools">'+IC.wr+'</button><input placeholder="Message Gloria" aria-label="Message" data-ev="hint" readonly><button type="button" class="snd" data-ev="hint">Send</button></div>'}

/* ---------- Marcus's chat on Cedric's side, with Share / Keep on each item */
function vMarcus(){var k=ST.k,d=dec(),list=S.marcusCedric(k,sent(),gdec());
 var h=head(MR,'Marcus Reyes','Bayline Roofing · Gloria’s Wind claim','sheet',1,0)+(k<=S.GSEES?'<div class="rt">Everything Marcus sends comes to you only. You decide what Gloria sees.</div>':'')+'<div class="mtc" id="sc">';
 h+=list.map(function(m){if(m.sy)return '<div class="nt">'+esc(m.t)+'</div>';
  if(m.gitem)return row('c','<b style="display:block;font-size:12px">From Gloria, shared by you</b><img src="'+S.GPHOTO+'" alt="" style="display:block;width:150px;height:110px;object-fit:cover;border-radius:8px;margin:3px 0">Bedroom ceiling by the window',m.at);
  var r=row(m.who,m.item?item(m.item):esc(m.t),m.at);if(m.item)r+=dz(m.item,d[m.item],'m',k===S.ROUTE);return r}).join('');
 return h+'</div><div class="mti"><button type="button" class="wr" data-ev="hint" aria-label="Tools">'+IC.wr+'</button><input placeholder="Message Marcus" aria-label="Message" data-ev="hint" readonly><button type="button" class="snd" data-ev="hint">Send</button></div>'}

/* ---------- Gloria and Marcus's direct chat, as Cedric sees it */
function vGM(){var list=S.gloriaMarcus(ST.k);
 var h=head('<span class="msa duo"><span>GG</span><span>MR</span></span>','Gloria & Marcus','Direct chat · Wind claim','sheet',0,0)+'<div class="mtc" id="sc">';
 h+=list.map(function(m){if(m.sy)return '<div class="nt">'+esc(m.t)+'</div>';return '<div class="mtr">'+(m.who==='m'?MR:'<span class="msa">GG</span>')+'<div class="mtm"><p><b style="display:block;font-size:12px;color:var(--go)">'+(m.who==='m'?'Marcus Reyes':'Gloria Grant')+'</b>'+esc(m.t)+'<small>'+esc(m.at)+'</small></p></div></div>'}).join('');
 return h+'</div><div class="ro">You see every word of this chat, and it is part of Gloria’s claim. Turn direct chat off on the Wind tab any time.</div><div class="mti"><button type="button" class="wr" data-ev="hint" aria-label="Tools">'+IC.wr+'</button><input placeholder="Write to both" aria-label="Message" data-ev="hint" readonly><button type="button" class="snd" data-ev="hint">Send</button></div>'}

/* ---------- the claim binder sheet, Wind tab */
function hubSvg(on){var g=on?'#5BD48A':'#3A3F45',dash=on?'':' stroke-dasharray="5 6"';
 return '<svg class="hub" viewBox="0 0 320 132" role="img" aria-label="'+(on?'Gloria and Marcus talk directly, and Cedric sees both':'Gloria and Marcus each talk only to Cedric')+'">'+
  '<defs><clipPath id="cc"><circle cx="160" cy="34" r="24"/></clipPath></defs>'+
  '<line x1="160" y1="34" x2="52" y2="100" stroke="#F5A524" stroke-width="3"/><line x1="160" y1="34" x2="268" y2="100" stroke="#F5A524" stroke-width="3"/>'+
  '<line x1="76" y1="104" x2="244" y2="104" stroke="'+g+'" stroke-width="3"'+dash+'/>'+
  (on?'':'<g transform="translate(160 104)"><circle r="11" fill="#0F1115" stroke="#3A3F45" stroke-width="2"/><path d="M-5 -5L5 5M5 -5L-5 5" stroke="#A9AEB7" stroke-width="2.2" stroke-linecap="round"/></g>')+
  '<circle cx="160" cy="34" r="26" fill="#F5A524"/><image href="/assets/cedric-headshot.jpg" x="136" y="10" width="48" height="48" clip-path="url(#cc)" preserveAspectRatio="xMidYMid slice"/>'+
  '<circle cx="52" cy="104" r="22" fill="#2F343C" stroke="#F5A524" stroke-width="2"/><text x="52" y="109" text-anchor="middle" fill="#E9EDEF" font-family="Inter,sans-serif" font-weight="700" font-size="13">GG</text>'+
  '<circle cx="268" cy="104" r="22" fill="#4A3A12" stroke="#F5A524" stroke-width="2"/><text x="268" y="109" text-anchor="middle" fill="#F5A524" font-family="Inter,sans-serif" font-weight="700" font-size="13">MR</text>'+
  '<text x="208" y="20" fill="#E9EDEF" font-family="Inter,sans-serif" font-weight="700" font-size="13">You</text>'+
  '<text x="10" y="70" fill="#A9AEB7" font-family="Inter,sans-serif" font-size="12">Gloria</text><text x="310" y="70" text-anchor="end" fill="#A9AEB7" font-family="Inter,sans-serif" font-size="12">Marcus</text>'+
  '</svg>'}
function vSheet(){var k=ST.k,s=sent(),d=dec(),on=direct(),fresh=s.filter(function(x){return !d[x]}).length;
 var h='<div id="mbp"><div class="mbt"><b>Gloria Grant’s claim binder</b><button type="button" class="mbcx" data-ev="close" aria-label="Close">&times;</button></div>'+
  '<div class="mbtabs">'+['Master','Wind','Kitchen','HVAC'].map(function(n){return '<button type="button" data-ev="'+(n==='Wind'?'none':'hint')+'"'+(n==='Wind'?' class="on"':'')+'>'+n+'</button>'}).join('')+'</div><div id="mbin">';
 h+='<div class="mbg">Roof and ceiling, wind · Citizens · Claim CL-0417-22</div>';
 h+='<p class="mbl">Adjusters</p><div class="mbr"><span><b>Mark Ellis</b> independent adjuster<br><small>(904) 555-0190</small></span><button type="button" class="mbdl" data-ev="hint" aria-label="Call Mark Ellis">'+IC.call+'</button></div>'+
  '<div class="mbr"><span><b>Dana Ruiz</b> desk adjuster<br><small>(800) 555-0142 ×318</small></span><button type="button" class="mbdl" data-ev="hint" aria-label="Call Dana Ruiz">'+IC.call+'</button></div>';
 h+='<p class="mbl">Contractor</p><div class="mbr"><span><b>Marcus Reyes</b> roofer · Bayline Roofing'+(fresh?'<span class="nw">'+fresh+' NEW</span>':'')+'<br><small>(904) 555-0131 · '+(k>=S.SAVE?'opened the claim binder 9:43 AM':'texted the claim binder')+'</small></span>'+
  '<button type="button" class="mbdl'+(fresh&&k>=S.VOICE?' hot':'')+'" data-ev="openMarcus" aria-label="Chat with Marcus">'+IC.chat+'</button><button type="button" class="mbdl" data-ev="hint" aria-label="Call Marcus">'+IC.call+'</button></div>';
 h+='<div class="mbr" data-ev="intro"><span><b>Your intro for contractors</b> &middot; recorded once in Recordings<br><small>Plays at the top of every contractor’s card</small></span><span>&#8250;</span></div>';
 h+='<p class="mbl">Documents</p>'+S.ORDER.filter(function(x){return s.indexOf(x)>=0}).reverse().map(function(x){var v=d[x];return '<div class="mbr" data-ev="openMarcus"><span>From Bayline: '+esc(S.ITEMS[x].doc)+(v==='share'?'<span class="st2 sh">Shared with Gloria</span>':v==='keep'?'<span class="st2 kp">&#128274; Kept with you</span>':'<span class="nw">NEW</span><span class="st2 nw2">you decide</span>')+'</span><span>&#8250;</span></div>'}).join('')+'<div class="mbr"><span>Roof photos, 24</span><span>&#8250;</span></div>';
 h+='<p class="mbl">Where it stands</p><div class="mbr"><span>Letter of representation signed</span><span class="ok">&#10003;</span></div><div class="mbr"><span>Roof photos</span><span class="ok">&#10003;</span></div><div class="mbr"><span>Roofer’s estimate</span>'+(s.indexOf('scan')>=0?'<span class="ok">&#10003;</span>':'<span></span>')+'</div><div class="mbr"><span>Insurance adjuster visit Fri 1:00 PM</span><span></span></div>';
 h+='<p class="mbl" id="who">Who talks to whom</p><div class="swr" data-ev="switch" role="switch" aria-checked="'+on+'"><span><b>Let Gloria and Marcus talk directly</b>'+(on?'On. They chat with each other, and you see every word.':'Off (the usual way). Marcus and Gloria each talk only to you, and you decide what passes between them.')+'</span><i class="sw'+(on?' on':'')+(k===S.SWITCH?' hot':'')+'"></i></div>';
 h+=hubSvg(on)+'<p class="hubc">'+(on?'Both chats are spokes of your hub. Nothing goes around you.':'Everything goes through you.')+'</p>';
 h+='<p class="mbl">Conversations on this claim</p><div class="cv">'+
  '<div class="mbr" data-ev="openGloria"><span style="display:flex;gap:8px;align-items:center"><span class="msa">GG</span><span><b>Gloria</b> and you</span></span><span>&#8250;</span></div>'+
  '<div class="mbr" data-ev="openMarcus"><span style="display:flex;gap:8px;align-items:center">'+MR+'<span><b>Marcus</b> and you</span></span><span>&#8250;</span></div>'+
  (on?'<div class="mbr" data-ev="openGM"><span style="display:flex;gap:8px;align-items:center"><span class="msa duo"><span>GG</span><span>MR</span></span><span><b>Gloria and Marcus</b> direct<br><small>Marcus: I can put the tarp on Thursday at 9…</small></span></span><span class="nw" style="flex:none">NEW</span></div>':'')+'</div>';
 return h+'</div><div class="mbft">'+LIP+'<div class="mbx" data-ev="close" role="button" aria-label="Close the claim binder"><i></i></div></div></div>'}

function paint(){var v=$('view'),h=scr==='mm'?vMarcus():scr==='gm'?vGM():vGloria();if(sheet&&scr==='gl')h+=vSheet();v.innerHTML=h;
 var sc=$('sc');if(sc)sc.scrollTop=sc.scrollHeight;
 var mb=$('mbin');if(mb){var k=ST.k,w=k>=S.SWITCH?$('who'):null;if(w)mb.scrollTop=w.offsetTop-mb.offsetTop-4}}
function defaults(k){if(k<=S.CARD)return ['gl',false];if(k===S.ROUTE||k===S.GSEES)return ['mm',false];if(k===S.GADD||k===S.MSEES)return ['gl',false];return ['gl',true]}
window.ph={set:function(s){var was=ST.k;ST=s;if(s.k!==was){var d=defaults(s.k);scr=d[0];sheet=d[1]}paint()},toast:toast};

document.addEventListener('click',function(e){var t=e.target.closest&&e.target.closest('[data-ev]');if(!t)return;var ev=t.dataset.ev,k=ST.k;
 if(ev==='none')return;
 if(ev==='hint'||ev==='tool'){hint();return}
 if(ev==='intro'){toast('Your recordings get a new slot: “Your intro for contractors.” Record it once; every contractor a client picks sees it.');return}
 if(ev==='sheet'){scr='gl';sheet=true;paint();return}
 if(ev==='close'||ev==='openGloria'){sheet=false;scr='gl';paint();return}
 if(ev==='openMarcus'){if(k<S.SAVE){hint();return}scr='mm';sheet=false;paint();return}
 if(ev==='openGM'){scr='gm';sheet=false;paint();return}
 if(ev==='dec'){var key=t.dataset.k,v=t.dataset.v;
  if(key==='g'){if(k!==S.GADD){toast(k>S.GADD?'Decided. Tap Start over to try it another way.':'In this mock-up, tap Next below the phones.');return}tell('gdec',v);return}
  if(k!==S.ROUTE){toast(k>S.ROUTE?'Decided. Tap Start over to try it another way.':'You decide once it lands. Tap Next below the phones.');return}
  tell('dec',{item:key,v:v});return}
 if(ev==='switch'){if(k<S.SWITCH){hint();return}tell(direct()?'switchOff':'switchOn');return}
 hint()});
tell('ready');
})();
