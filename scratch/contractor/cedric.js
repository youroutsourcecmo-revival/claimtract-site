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
var MR='<span class="mtav mr">MR</span>',GG='<span class="mtav">GG</span>';
var DRIVEIC='<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg>';
function drv(x){return '<span class="drv">'+DRIVEIC+'Saved to '+esc(S.dpath(x))+'</span>'}
var DOC='<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h5"/></svg>';
var PLAY='<svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="12" r="11" fill="none" stroke="currentColor" stroke-width="2"/><path d="M10 8v8l6-4z"/></svg>';

function sent(){return S.sent(ST.k,ST.taps)}
function dec(){return S.dec(ST.k,ST.dec)}
function gdec(){return S.gdec(ST.k,ST.gdec)}
function direct(){return ST.k>=S.DIRECT}
/* the app's chat header: back, avatar, name, place, Tags, call + video, and the pull handle for the claim binder */
function head(av,name,sub,back,o){o=o||{};return '<div class="mth"'+(o.pull?' data-ev="sheet"':'')+'>'+(o.pull?'<div class="mbh att" data-ev="sheet" role="button" aria-label="Pull down for the claim binder"><i></i></div>':'')+'<button type="button" class="mtb" data-ev="'+back+'" aria-label="Back">&#8249;</button>'+av+'<div class="who"><b>'+esc(name)+'</b><small>'+esc(sub)+'</small>'+(o.tags?'<button type="button" class="mtgc" data-ev="hint">Tags &middot; '+o.tags+'</button>':'')+'</div>'+(o.calls?'<button type="button" class="mtcall" style="margin-left:auto" data-ev="hint" aria-label="Call">'+IC.call+'</button><button type="button" class="mtcall" data-ev="hint" aria-label="Video call">'+IC.vid+'</button>':'')+'</div>'}
function note(t,cls){return '<div class="mtn'+(cls?' '+cls:'')+'"><span>&#128274; '+esc(t)+'</span><small>Only you and Sophia see this</small></div>'}
function sys(t){return '<div class="mtn"><span>'+esc(t)+'</span></div>'}
function row(who,html){var me=who==='c';return '<div class="mtr'+(me?' c':'')+'">'+(me?'':(who==='m'?MR:GG))+'<div class="mtm'+(me?' c':'')+'"><p>'+html+'</p></div></div>'}
function item(x){var I=S.ITEMS[x];
 if(x==='cam')return '<span class="it3">'+S.PHOTOS.map(function(u){return '<img src="'+u+'" alt="">'}).join('')+'</span>'+esc(I.label)+'<span class="fl">&#10003; Filed to Wind</span>'+drv(x);
 if(x==='mic')return '<span class="mdc vn">'+PLAY+'<span><b>Voice note, 0:38</b><small>Written out below</small></span></span><span class="vw">“'+esc(S.SAID)+'”</span><span class="fl">&#10003; Filed to Wind</span>'+drv(x);
 return '<span class="mdc">'+DOC+'<span><b>'+esc(I.label)+'</b><small>PDF · scanned</small></span></span><span class="fl">&#10003; Filed to Wind</span>'+drv(x)}
/* under every item that comes in: the app's share-or-keep card. Cedric decides who else sees it */
function dz(key,v,who,live,right){var other=who==='m'?'Gloria':'Marcus';
 if(v)return '<div class="mbvn done'+(v==='keep'?' kp':'')+(right?' r':'')+'">'+(v==='share'?'<b>&#10003; Shared with '+other+'</b>':'<b>&#128274; Kept with you</b>&nbsp;· '+other+' doesn’t see it')+'</div>';
 return '<div class="mbvn'+(live?' ask':'')+(right?' r':'')+'"><span>Came to you only. Share it with '+other+' too?</span><button type="button" data-ev="dec" data-k="'+key+'" data-v="share">Share with '+other+'</button><button type="button" data-ev="dec" data-k="'+key+'" data-v="keep">Keep with me</button></div>'}
function composer(ph){return '<div class="mti"><button type="button" class="wr" data-ev="hint" aria-label="Tools">'+IC.wr+'</button><input placeholder="'+esc(ph)+'" aria-label="Message" data-ev="hint" readonly><button type="button" class="snd" data-ev="hint">Send</button></div>'}

/* ---------- Gloria's chat (the app's thread, her sample lines) */
function vGloria(){var k=ST.k,picked=k>=S.PICKED,g=gdec();
 var h=head('<span class="msa">GG</span>','Gloria Grant','Atlantic Beach · Client','hint',{pull:1,calls:1,tags:11});
 if(k===S.GADD||k===S.MSEES)h+='<div class="rt"><i></i><span><b>New</b> Everything Gloria adds comes to you only. You decide if Marcus sees it.</span></div>';
 h+='<div class="mtc" id="sc">';
 h+=note('Mar 10 · You called Dana Ruiz, desk adjuster, 12 min. Supplement under review.');
 if(k<S.OFFER)return h+'</div>'+composer('Message Gloria');
 h+='<div class="mtr c"><div class="mtm c mpk"><p>Gloria, I need a roofing contractor to come out and put a tarp on the roof. Here are three roofers to pick from. Pick one or all of them, and they’ll contact you. You’re not obligated to choose any of them.</p>'+
  [['Bayline Roofing','Cedric’s pick'],['Tidewater Roof & Tarp','Used by 6 adjusters near Gloria'],['Marsh Point Roofing','Used by 3 adjusters near Gloria']].map(function(x,i){var on=picked&&i===0;return '<button type="button" class="mpo'+(on?' on':'')+'" data-ev="hint"><i>'+(on?'&#10003;':'')+'</i><span><b>'+esc(x[0])+'</b><small>'+esc(x[1])+'</small></span></button>'}).join('')+
  '<div class="mpd">'+(picked?'Sent. Only the roofer Gloria picked gets her number and address.':'Waiting on Gloria to pick.')+'</div></div></div>';
 if(picked)h+=note('Gloria picked Bayline Roofing. Marcus got a text from your business number with his card: your intro video and the claim binder for the Wind claim.',k===S.PICKED?'mflash':'');
 if(k>=S.GSEES){var d=dec(),sh=S.ORDER.filter(function(x){return d[x]==='share'});h+=note(sh.length?'You shared '+sh.map(function(x){return S.ITEMS[x].short}).join(' and ')+' from Bayline with Gloria.':'You kept everything from Bayline with you.')}
 if(k>=S.GADD){h+=row('g','<img src="'+S.GPHOTO+'" alt="" style="display:block;width:150px;height:110px;object-fit:cover;border-radius:8px;margin-bottom:3px">Water came in again by the bedroom window. Here’s the ceiling.'+drv('g'))+dz('g',g,'g',k===S.GADD)}
 if(k>=S.TEAM)h+=note('Gloria’s ceiling is dripping. You called out DryRight Restoration for water mitigation. Eric Lund is on the way, 2:10 PM. Only Eric got Gloria’s number and address.',k===S.TEAM?'mflash':'');
 if(S.cvSent(k,ST.cvs)&&ST.cvg)h+=row('c',cvBody(1));
 if(direct())h+=note('You let Gloria and Marcus talk directly. Their chat is in the claim binder, and you see every word.');
 return h+'</div>'+composer('Message Gloria')}

/* ---------- Marcus's chat on Cedric's side, with Share / Keep on each item */
function vMarcus(){var k=ST.k,d=dec(),list=S.marcusCedric(k,sent(),gdec(),ST.cvs);
 var h=head('<span class="msa" style="background:#4A3A12;color:var(--go)">MR</span>','Marcus Reyes','Bayline Roofing · Gloria’s Wind claim','sheet',{calls:1});
 if(k<=S.GSEES)h+='<div class="rt"><i></i><span><b>New</b> Everything Marcus sends comes to you only. You decide what Gloria sees.</span></div>';
 h+='<div class="mtc" id="sc">';
 h+=list.map(function(m){if(m.sy)return sys(m.t);
  if(m.gitem)return row('c','<span class="from">From Gloria, shared by you</span><img src="'+S.GPHOTO+'" alt="" style="display:block;width:150px;height:110px;object-fit:cover;border-radius:8px;margin:3px 0">Bedroom ceiling by the window');
  if(m.cvn)return row('c',cvBody(ST.cvg));
  var r=row(m.who,m.item?item(m.item):esc(m.t));if(m.item)r+=dz(m.item,d[m.item],'m',k===S.ROUTE);return r}).join('');
 if(k===S.CVOICE&&!ST.cvs)h+=rec();
 return h+'</div>'+composer('Message Marcus')}

/* ---------- Gloria and Marcus's direct chat, as Cedric sees it */
function vGM(){var list=S.gloriaMarcus(ST.k);
 var h=head('<span class="msa duo"><span>GG</span><span>MR</span></span>','Gloria & Marcus','Direct chat · Wind claim','sheet')+'<div class="mtc" id="sc">';
 h+=list.map(function(m){if(m.sy)return sys(m.t);return '<div class="mtr">'+(m.who==='m'?MR:GG)+'<div class="mtm"><p><span class="from" style="color:var(--go)">'+(m.who==='m'?'Marcus Reyes':'Gloria Grant')+'</span>'+esc(m.t)+'</p></div></div>'}).join('');
 return h+'</div><div class="ro">You see every word of this chat, and it is part of Gloria’s claim. Turn direct chat off in the claim binder any time.</div>'+composer('Write to both')}

/* ---------- Settings › Contractors: the app's own light screen (assets/ct-contractors.js), Gloria's Wind claim picked */
function vContractors(){var k=ST.k,c=ST.cpk||{},n=Object.keys(c).length,done=k>S.CPICK;
 var h='<div class="ctv"><div class="ctt"><button type="button" class="bk" data-ev="cback" aria-label="Back"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg></button><h1>Contractors</h1></div><div class="ctc" id="sc">';
 h+='<h3>For a claim</h3><div class="card cp"><div class="sel">Gloria Grant · Wind (roof)<i>&#9662;</i></div>';
 h+='<p class="s"><b>Offer her up to three</b></p><div class="sel">roofing<i>&#9662;</i></div>';
 h+=S.ROOF.map(function(r){var on=done||!!c[r.id];return '<button type="button" class="ck'+(on?' on':'')+'" data-ev="cpk" data-k="'+r.id+'" aria-pressed="'+on+'"><i>'+(on?'&#10003;':'')+'</i><span><b>'+esc(r.n)+'</b><small>'+esc(r.w)+'</small></span></button>'}).join('');
 h+='<button type="button" class="bt go'+(done?' sent':n===3?' hot':'')+'" data-ev="csend">'+(done?'&#10003; Sent to Gloria':'Send to Gloria'+(n?' ('+n+')':''))+'</button>';
 h+='<p class="s">She picks her own contractor. You choose which of yours she sees. Only the one she picks gets her number and address.</p></div>';
 h+='<h3>Your contractors</h3><div class="card">'+[['Bayline Roofing','roofing · Jacksonville · Marcus Reyes · (904) 555-0131'],['DryRight Restoration','water · Jacksonville Beach · Eric Lund · (904) 555-0188'],['Coastal Air & Heat','hvac · Neptune Beach · Luis Ortega · (904) 555-0153']].map(function(x){return '<div class="r"><b>'+esc(x[0])+'<br><small>'+esc(x[1])+'</small></b><button type="button" class="bt" data-ev="hint">Share</button></div>'}).join('')+'</div>';
 return h+'</div></div>'}

/* ---------- Cedric's voice note: recorder, then the sent note */
function cvBody(g){return '<span class="mdc vn">'+PLAY+'<span><b>Voice note, 0:22</b><small>Sent to Marcus'+(g?' and Gloria':'')+'</small></span></span><span class="vw">“'+esc(S.CSAID)+'”</span><span class="drv">'+DRIVEIC+'Saved to '+esc(S.dpath('cv'))+'</span>'}
function rec(){var g=!!ST.cvg;return '<div class="mbvn ask r cvr"><span><b>Your voice note, 0:22</b> · written out as you talk<em class="vw">“'+esc(S.CSAID)+'”</em></span>'+
 '<span class="to">Send to <button type="button" class="chp on" data-ev="hint" aria-pressed="true">&#10003; Marcus</button><button type="button" class="chp'+(g?' on':'')+'" data-ev="cvg" aria-pressed="'+g+'">'+(g?'&#10003; Gloria too':'+ Gloria too')+'</button></span>'+
 '<button type="button" data-ev="cvsend" data-v="share">Send voice note</button></div>'}

/* ---------- the adjuster's Drive: every piece filed itself by claim, source and type */
function vDrive(){var k=ST.k,s=sent(),d=dec();
 var F=function(name,n,last,nw){return '<div class="dfr"><span class="dfi">'+DRIVEIC+'</span><span><b>'+esc(name)+'</b>'+(last?'<small>'+esc(last)+'</small>':'')+'</span><span>'+(nw?'<b class="go">New</b> ':'')+esc(n)+'</span></div>'};
 var h=head('<span class="msa" style="background:#1F2226;color:var(--go)">'+DRIVEIC.replace(/13/g,'18')+'</span>','Your Drive','Files itself by claim, source and type','close');
 h+='<div class="mtc dv" id="sc"><p class="dpth">ClaimTract › <b>Gloria Grant · Wind</b></p>';
 h+='<p class="mbl">Bayline Roofing</p>'+(s.indexOf('cam')>=0?F('Photos','3 files','Back slope 1, 2, 3 · 10:12 AM',k===S.DRIVE):'')+(s.indexOf('scan')>=0?F('Estimates','1 file','Bayline estimate, 3 pages · 10:31 AM',k===S.DRIVE):'')+(s.indexOf('mic')>=0?F('Voice notes','1 file','Ridge decking, 0:38, written out · 11:52 AM',k===S.DRIVE):'');
 if(k>=S.GADD)h+='<p class="mbl">Gloria</p>'+F('Photos','1 file','Bedroom ceiling by the window · 12:58 PM',k===S.GADD||k===S.MSEES);
 if(S.cvSent(k,ST.cvs))h+='<p class="mbl">Cedric</p>'+F('Voice notes','1 file','Window flashing, 0:22, written out · 1:20 PM',k===S.CVOICE);
 if(k>=S.TEAM)h+='<p class="mbl">DryRight Restoration</p>'+F('Ready for Eric','empty','Moisture readings and photos land here',k===S.TEAM);
 h+='<p class="dnt">Google Drive or Dropbox. Your files stay in your own account, filed the moment they land.</p>';
 return h+'</div>'+composer('Search your Drive')}

/* ---------- the claim's team: Gloria's claim in the middle, every contractor around it */
function teamSvg(){var T=S.CREW,pos=[[56,44],[264,44],[56,150],[264,150]],c=[160,97];
 var h='<svg class="hub tmv" viewBox="0 0 320 196" role="img" aria-label="Gloria’s claim in the middle, Cedric above it, four contractors around it and room for more">';
 pos.forEach(function(p){h+='<line x1="'+c[0]+'" y1="'+c[1]+'" x2="'+p[0]+'" y2="'+p[1]+'" stroke="#F5A524" stroke-width="2.5"/>'});
 h+='<line x1="160" y1="97" x2="160" y2="176" stroke="#3A3F45" stroke-width="2.5" stroke-dasharray="5 6"/>';
 h+='<defs><clipPath id="tc"><circle cx="160" cy="22" r="17"/></clipPath></defs><line x1="160" y1="22" x2="160" y2="97" stroke="#F5A524" stroke-width="2.5"/><circle cx="160" cy="22" r="19" fill="#F5A524"/><image href="/assets/cedric-headshot.jpg" x="143" y="5" width="34" height="34" clip-path="url(#tc)" preserveAspectRatio="xMidYMid slice"/>';
 h+='<circle cx="160" cy="97" r="30" fill="#2A3942" stroke="#F5A524" stroke-width="2.5"/><text x="160" y="94" text-anchor="middle" fill="#E9EDEF" font-family="Inter,sans-serif" font-weight="800" font-size="13">Gloria</text><text x="160" y="110" text-anchor="middle" fill="#A9AEB7" font-family="Inter,sans-serif" font-size="11">her claim</text>';
 T.forEach(function(t,i){var p=pos[i],w=t.wait;h+='<circle cx="'+p[0]+'" cy="'+p[1]+'" r="20" fill="'+(w?'#0F1115':'#4A3A12')+'" stroke="'+(t.nw?'#5BD48A':'#F5A524')+'" stroke-width="2"'+(w?' stroke-dasharray="4 4"':'')+'/><text x="'+p[0]+'" y="'+(p[1]+5)+'" text-anchor="middle" fill="#F5A524" font-family="Inter,sans-serif" font-weight="700" font-size="'+(w?16:12)+'">'+(w?'?':t.i)+'</text><text x="'+p[0]+'" y="'+(p[1]+(i<2?-26:34))+'" text-anchor="middle" fill="#A9AEB7" font-family="Inter,sans-serif" font-size="11">'+esc(w?'cabinets':t.co.split(' ')[0])+'</text>'});
 h+='<circle cx="160" cy="176" r="14" fill="#0F1115" stroke="#3A3F45" stroke-width="2" stroke-dasharray="4 4"/><text x="160" y="181" text-anchor="middle" fill="#A9AEB7" font-family="Inter,sans-serif" font-weight="700" font-size="16">+</text>';
 return h+'</svg>'}
function vTeam(){var h='<div id="mbp"><div class="mbt"><b>Gloria Grant’s team</b><button type="button" class="mbcx" data-ev="close" aria-label="Close the team">&times;</button></div>'+
  '<div class="mbtabs">'+['Master','Wind','Kitchen','HVAC'].map(function(n){return '<button type="button" data-ev="'+(n==='Master'?'none':'hint')+'"'+(n==='Master'?' class="on"':'')+'>'+n+'</button>'}).join('')+'</div><div id="mbin">';
 h+=teamSvg()+'<p class="hubc">Every contractor works around Gloria’s claim, and everything goes through you.</p>';
 h+='<p class="mbl">Contractors on Gloria’s claims</p>'+S.CREW.map(function(t){
  if(t.wait)return '<div class="mbr" data-ev="hint"><span style="display:flex;gap:8px;align-items:center"><span class="msa tq">?</span><span><b>'+esc(t.n)+'</b> · '+esc(t.w)+'<br><small>'+esc(t.st)+'</small></span></span><span>&#8250;</span></div>';
  return '<div class="mbr"><span style="display:flex;gap:8px;align-items:center;min-width:0"><span class="msa" style="background:#4A3A12;color:var(--go)">'+t.i+'</span><span><b>'+esc(t.n)+'</b> · '+esc(t.co)+'<br><small>'+esc(t.w)+' · '+(t.nw?'<b class="ok">'+esc(t.st)+'</b>':esc(t.st))+'</small></span></span>'+
   '<span class="two"><button type="button" class="mbdl" data-ev="'+(t.i==='MR'?'openMarcus':'tchat')+'" data-n="'+esc(t.n.split(' ')[0])+'" aria-label="Chat with '+esc(t.n)+'">'+CHAT16+'</button><button type="button" class="mbdl" data-ev="drive" aria-label="Drive folder for '+esc(t.co)+'">'+DRIVEIC.replace(/13/g,'16')+'</button></span></div>'}).join('')+
  '<div class="mbr" data-ev="addc"><span class="go">+ Add contractor</span><span>&#8250;</span></div>';
 h+='<p class="dnt">Six contractors or more on one claim. Each has their own chat, their own Share or Keep, and their own Drive folder.</p>';
 return h+'</div><div class="mbft">'+LIP+'<div class="mbx" data-ev="close" role="button" aria-label="Close the team"><i></i></div></div></div>'}

/* ---------- the claim binder sheet, Wind tab */
function hubSvg(on){var g=on?'#5BD48A':'#3A3F45',dash=on?'':' stroke-dasharray="5 6"';
 return '<svg class="hub" viewBox="0 0 320 132" role="img" aria-label="'+(on?'Gloria and Marcus talk directly, and Cedric sees both':'Gloria and Marcus each talk only to Cedric')+'">'+
  '<defs><clipPath id="cc"><circle cx="160" cy="34" r="24"/></clipPath></defs>'+
  '<line x1="160" y1="34" x2="52" y2="100" stroke="#F5A524" stroke-width="3"/><line x1="160" y1="34" x2="268" y2="100" stroke="#F5A524" stroke-width="3"/>'+
  '<line x1="76" y1="104" x2="244" y2="104" stroke="'+g+'" stroke-width="3"'+dash+'/>'+
  (on?'':'<g transform="translate(160 104)"><circle r="11" fill="#0F1115" stroke="#3A3F45" stroke-width="2"/><path d="M-5 -5L5 5M5 -5L-5 5" stroke="#A9AEB7" stroke-width="2.2" stroke-linecap="round"/></g>')+
  '<circle cx="160" cy="34" r="26" fill="#F5A524"/><image href="/assets/cedric-headshot.jpg" x="136" y="10" width="48" height="48" clip-path="url(#cc)" preserveAspectRatio="xMidYMid slice"/>'+
  '<circle cx="52" cy="104" r="22" fill="#2A3942" stroke="#F5A524" stroke-width="2"/><text x="52" y="109" text-anchor="middle" fill="#E9EDEF" font-family="Inter,sans-serif" font-weight="700" font-size="13">GG</text>'+
  '<circle cx="268" cy="104" r="22" fill="#4A3A12" stroke="#F5A524" stroke-width="2"/><text x="268" y="109" text-anchor="middle" fill="#F5A524" font-family="Inter,sans-serif" font-weight="700" font-size="13">MR</text>'+
  '<text x="200" y="20" fill="#E9EDEF" font-family="Inter,sans-serif" font-weight="700" font-size="13">You</text>'+
  '<text x="10" y="70" fill="#A9AEB7" font-family="Inter,sans-serif" font-size="13">Gloria</text><text x="310" y="70" text-anchor="end" fill="#A9AEB7" font-family="Inter,sans-serif" font-size="13">Marcus</text>'+
  '</svg>'}
var CALL16=IC.call.replace(/width="20" height="20"/,'width="16" height="16"'),CHAT16=IC.chat.replace(/width="18" height="18"/,'width="16" height="16"');
function cl(nm,role,ph){return '<div class="mbr"><span><b>'+esc(nm)+'</b> '+esc(role)+'<br><small>'+esc(ph)+'</small></span><button type="button" class="mbdl" data-ev="hint" aria-label="Call '+esc(nm)+'">'+CALL16+'</button></div>'}
function vSheet(){var k=ST.k,s=sent(),d=dec(),on=direct(),fresh=s.filter(function(x){return !d[x]}).length;
 var h='<div id="mbp"><div class="mbt"><b>Gloria Grant’s claim binder</b><button type="button" class="mbcx" data-ev="close" aria-label="Close the claim binder">&times;</button></div>'+
  '<button type="button" class="mbsee" data-ev="see"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg><span>See what Gloria sees</span><em>&#8250;</em></button>'+
  '<div class="mbtabs">'+['Master','Wind','Kitchen','HVAC'].map(function(n){return '<button type="button" data-ev="'+(n==='Wind'?'none':'hint')+'"'+(n==='Wind'?' class="on"':'')+'>'+n+'</button>'}).join('')+'</div><div id="mbin">';
 h+='<p class="mbg">Roof and ceiling, wind · Citizens · Claim CL-0417-22</p>';
 h+='<p class="mbl">Adjusters</p>'+cl('Mark Ellis','independent adjuster','(904) 555-0190')+cl('Dana Ruiz','desk adjuster','(800) 555-0142 ×318');
 h+='<p class="mbl">Contractor</p><div class="mbr"><span><b>Marcus Reyes</b> roofer · Bayline Roofing<br><small>(904) 555-0131 · '+(k>=S.SAVE?'opened the claim binder 9:43 AM':'texted the claim binder')+'</small>'+(fresh?'<br><small class="go">'+fresh+' new · you decide who sees '+(fresh>1?'them':'it')+'</small>':'')+'</span>'+
  '<span class="two"><button type="button" class="mbdl'+(fresh&&k>=S.VOICE?' hot':'')+'" data-ev="openMarcus" aria-label="Chat with Marcus">'+CHAT16+'</button><button type="button" class="mbdl" data-ev="hint" aria-label="Call Marcus">'+CALL16+'</button></span></div>';
 if(k>=S.TEAM)h+='<div class="mbr"><span><b>Eric Lund</b> water mitigation · DryRight Restoration<br><small>(904) 555-0188 · on the way 2:10 PM</small></span><span class="two"><button type="button" class="mbdl" data-ev="tchat" data-n="Eric" aria-label="Chat with Eric">'+CHAT16+'</button><button type="button" class="mbdl" data-ev="hint" aria-label="Call Eric">'+CALL16+'</button></span></div>';
 h+='<div class="mbr" data-ev="team"><span><b>The whole team</b> · every contractor on Gloria’s claims</span><span>&#8250;</span></div>';
 h+='<div class="mbr" data-ev="intro"><span><b>Your intro for contractors</b> · in Recordings<br><small>Plays at the top of every contractor’s card</small></span><span>&#8250;</span></div>';
 h+='<p class="mbl">Where it stands</p>'+[['Letter of representation signed',1],['Roof photos',1],['Roofer’s estimate',s.indexOf('scan')>=0],['Insurance adjuster visit Fri 1:00 PM',0]].map(function(x){return '<div class="mbr'+(x[1]?' d':'')+'"><span>'+esc(x[0])+'</span><i>'+(x[1]?'&#10003;':'')+'</i></div>'}).join('');
 h+='<p class="mbl">Documents</p>'+S.ORDER.filter(function(x){return s.indexOf(x)>=0}).reverse().map(function(x){var v=d[x];return '<div class="mbr" data-ev="openMarcus"><span>From Bayline: '+esc(S.ITEMS[x].doc)+'</span><span>'+(v==='share'?'<i>Shared</i>':v==='keep'?'&#128274; Kept':'<b class="go">You decide</b>')+' &#8250;</span></div>'}).join('')+'<div class="mbr" data-ev="hint"><span>Roof photos, 24</span><span>&#8250;</span></div><div class="mbr" data-ev="drive"><span>'+DRIVEIC+' <b>Your Drive</b> · filed by claim, source and type</span><span>&#8250;</span></div>';
 h+='<p class="mbl" id="who">Who talks to whom</p><div class="swr" data-ev="switch" role="switch" aria-checked="'+on+'"><span><b>Let Gloria and Marcus talk directly</b>'+(on?'On. They chat with each other, and you see every word.':'Off, the usual way. Each talks only to you, and you decide what passes between them.')+'</span><i class="sw'+(on?' on':'')+(k===S.SWITCH?' hot':'')+'"></i></div>';
 h+=hubSvg(on)+'<p class="hubc">'+(on?'Both chats are spokes of your hub. Nothing goes around you.':'Everything goes through you.')+'</p>';
 h+='<p class="mbl">Conversations on this claim</p><div class="cv">'+
  '<div class="mbr" data-ev="openGloria"><span style="display:flex;gap:8px;align-items:center"><span class="msa">GG</span><span><b>Gloria</b> and you</span></span><span>&#8250;</span></div>'+
  '<div class="mbr" data-ev="openMarcus"><span style="display:flex;gap:8px;align-items:center"><span class="msa" style="background:#4A3A12;color:var(--go)">MR</span><span><b>Marcus</b> and you</span></span><span>&#8250;</span></div>'+
  (on?'<div class="mbr" data-ev="openGM"><span style="display:flex;gap:8px;align-items:center"><span class="msa duo"><span>GG</span><span>MR</span></span><span><b>Gloria and Marcus</b> direct<br><small>Marcus: I can put the tarp on Thursday at 9…</small></span></span><span><b class="go">New</b> &#8250;</span></div>':'')+'</div>';
 return h+'</div><div class="mbft">'+LIP+'<div class="mbx" data-ev="close" role="button" aria-label="Close the claim binder"><i></i></div></div></div>'}

function paint(){document.body.classList.toggle('lite',scr==='ct');var v=$('view'),h=scr==='ct'?vContractors():scr==='mm'?vMarcus():scr==='gm'?vGM():scr==='dr'?vDrive():vGloria();if(scr==='tm')h+=vTeam();else if(sheet&&scr==='gl')h+=vSheet();v.innerHTML=h;
 var sc=$('sc');if(sc)sc.scrollTop=scr==='ct'?0:sc.scrollHeight;
 var mb=$('mbin');if(mb){var k=ST.k,w=k>=S.SWITCH?$('who'):null;if(w)mb.scrollTop=w.offsetTop-mb.offsetTop-4}}
function defaults(k){if(k===S.CPICK)return ['ct',false];if(k<=S.CARD)return ['gl',false];if(k===S.ROUTE||k===S.GSEES||k===S.CVOICE)return ['mm',false];if(k===S.DRIVE)return ['dr',false];if(k===S.TEAM)return ['tm',false];if(k===S.GADD||k===S.MSEES)return ['gl',false];return ['gl',true]}
window.ph={set:function(s){var was=ST.k;ST=s;if(s.k!==was){var d=defaults(s.k);scr=d[0];sheet=d[1]}paint()},toast:toast};

document.addEventListener('click',function(e){var mb=$('mbp');if(mb&&!mb.contains(e.target)&&!(e.target.closest&&e.target.closest('#toast'))){sheet=false;if(scr==='tm')scr='gl';paint();return}
 var t=e.target.closest&&e.target.closest('[data-ev]');if(!t)return;var ev=t.dataset.ev,k=ST.k;
 if(ev==='none')return;
 if(ev==='hint'||ev==='tool'){hint();return}
 if(ev==='intro'){toast('Your recordings get a new slot: “Your intro for contractors.” Record it once; every contractor a client picks sees it.');return}
 if(ev==='see'){tell('see');toast('The homeowner’s phone shows her own claim binder: only what you shared.');return}
 if(ev==='sheet'){scr='gl';sheet=true;paint();return}
 if(ev==='close'&&scr==='dr'){scr='gl';sheet=true;paint();return}
 if(ev==='close'||ev==='openGloria'){sheet=false;scr='gl';paint();return}
 if(ev==='drive'){scr='dr';sheet=false;paint();return}
 if(ev==='team'){if(k<S.TEAM){toast('The whole team fills in as the homeowner picks contractors. Tap Next below the phones.');return}scr='tm';sheet=false;paint();return}
 if(ev==='tchat'){toast(t.dataset.n+' has their own chat with you, their own Share or Keep, and their own Drive folder, the same as Marcus.');return}
 if(ev==='addc'){toast('Add a contractor: offer Gloria two or three, or add one she already uses. Each gets their own card and claim binder.');return}
 if(ev==='cback'){scr='gl';sheet=false;paint();return}
 if(ev==='cpk'){if(k!==S.CPICK){toast(k>S.CPICK?'Sent. Tap Start over to try it again.':'Tap Next below the phones.');return}tell('cpk',t.dataset.k);return}
 if(ev==='csend'){if(k!==S.CPICK){toast('Sent. Gloria picks in her claim binder.');return}if(!Object.keys(ST.cpk||{}).length){toast('Check the roofers to offer Gloria first.');return}tell('csend');return}
 if(ev==='cvg'){if(k!==S.CVOICE||ST.cvs){hint();return}tell('cvg');return}
 if(ev==='cvsend'){if(k!==S.CVOICE||ST.cvs){hint();return}tell('cvsend');return}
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
