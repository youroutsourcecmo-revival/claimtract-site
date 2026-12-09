/* Introduction in 6 short pieces (Ezekiel, Dec 7): window.ctIntroPieces.open().
   Each piece: the adjuster's own words (or the suggested text), Edit, Record through ctPrompter (direct, no pick screen).
   Edits: PUT /api/app/me {profile:{intro_pieces:{who,side,norisk,paid,jog,next}}}; 404/failure keeps them on this phone.
   Videos: POST /api/app/me/video/piece-<key> (field "video"); status from GET /api/app/me/videos, else this phone. */
(function(){
 'use strict';
 var P=[
  {k:'who',n:'Who I am',t:"Hi, I'm {first} {last}, a public insurance adjuster licensed by the {agency}."},
  {k:'side',n:'Whose side I’m on',t:'I only represent your interests, never the big insurance company.'},
  {k:'norisk',n:'No risk',t:'The insurance-grade inspection is at no cost or obligation. And nothing I do will ever cost you any money out of your personal budget, ever.'},
  {k:'paid',n:'Paid when you’re paid',t:'I’m only paid when I’m successful in getting you paid.'},
  {k:'jog',n:'Memory jog',t:'That stain that came back after you cleaned it. Paint that bubbled. A shingle on the lawn after last year’s storm.'},
  {k:'next',n:'Your question',t:'Which of these sounds like your home? Tap the one closest to what you remember.'}];
 var ST={AL:'Alabama',AK:'Alaska',AZ:'Arizona',AR:'Arkansas',CA:'California',CO:'Colorado',CT:'Connecticut',DE:'Delaware',DC:'District of Columbia',FL:'Florida',GA:'Georgia',HI:'Hawaii',ID:'Idaho',IL:'Illinois',IN:'Indiana',IA:'Iowa',KS:'Kansas',KY:'Kentucky',LA:'Louisiana',ME:'Maine',MD:'Maryland',MA:'Massachusetts',MI:'Michigan',MN:'Minnesota',MS:'Mississippi',MO:'Missouri',MT:'Montana',NE:'Nebraska',NV:'Nevada',NH:'New Hampshire',NJ:'New Jersey',NM:'New Mexico',NY:'New York',NC:'North Carolina',ND:'North Dakota',OH:'Ohio',OK:'Oklahoma',OR:'Oregon',PA:'Pennsylvania',RI:'Rhode Island',SC:'South Carolina',SD:'South Dakota',TN:'Tennessee',TX:'Texas',UT:'Utah',VT:'Vermont',VA:'Virginia',WA:'Washington',WV:'West Virginia',WI:'Wisconsin',WY:'Wyoming',PR:'Puerto Rico'};
 var LS='ct_intro_pieces',MEM={},BUSY={},ERR={},VS=null,layer=null;

 function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
 /* The app keeps R and ME inside its own scope; window.__ct.state() is how add-on scripts read them. */
 function st(){try{return (window.__ct&&window.__ct.state&&window.__ct.state())||{}}catch(e){return {}}}
 function me(){var m=st().ME;if(m)return m;try{return (typeof ME!=='undefined'&&ME)||null}catch(e){return null}}
 function real(){var s=st();if(s.R&&s.ME)return true;try{return typeof R!=='undefined'&&!!R&&!!me()}catch(e){return false}}
 function loc(){try{var o=JSON.parse(localStorage.getItem(LS)||'{}');o.text=o.text||{};o.rec=o.rec||{};return o}catch(e){return {text:{},rec:{}}}}
 function keep(o){try{localStorage.setItem(LS,JSON.stringify(o))}catch(e){}}
 function say(a,b){try{if(typeof toast==='function')return toast(a,b||'');if(window.__ct&&__ct.toast)return __ct.toast(a,b||'')}catch(e){}}
 function res(r){return r.json().catch(function(){return {}}).then(function(j){j=j||{};j._s=r.status;if(r.ok&&j.ok==null)j.ok=true;return j})}
 function call(m,url,body,json){if(!real())return Promise.resolve({_s:404});var h={'X-CT-App':'1'};if(json)h['Content-Type']='application/json';return fetch(url,{method:m,credentials:'include',headers:h,body:body}).then(res).catch(function(){return {_s:0}})}
 function gone(r){return r&&(r._s===404||r._s===405)}

 function who(){var m=me()||{},p=m.profile||{},a=m.adjuster||{},l=m.license||{};
  var n='';try{n=(typeof fullN==='function'&&fullN())||''}catch(e){}n=(n||p.name||a.name||'').trim();
  var w=n.split(/\s+/).filter(Boolean),first=p.first_name||w[0]||'Your',last=p.last_name||w.slice(1).join(' ')||(w.length?'':'Name');
  var s=String(l.state||p.license_state||p.state||a.state||'').trim(),code=s.toUpperCase(),full=ST[code]||(s.length>2?s:'');
  var agency=(!full||full==='Florida')?'Florida Department of Financial Services':'state of '+full;
  return {first:first,last:last,agency:agency}}
 function suggested(pc){var w=who();return pc.t.replace(/\{first\}/g,w.first).replace(/\{last\}/g,w.last).replace(/\{agency\}/g,w.agency).replace(/\s+,/g,',').replace(/\s{2,}/g,' ')}
 function edits(){var m=me(),p=(m&&m.profile)||{},s=p.intro_pieces;return (s&&typeof s==='object')?s:loc().text}
 function text(pc){var e=edits()[pc.k];return (e&&String(e).trim())?String(e).trim():suggested(pc)}
 function status(k){if(BUSY[k])return 'up';if(VS){var v=VS['piece-'+k];if(v&&v!=='failed'&&v!=='none')return 'ok'}if(loc().rec[k])return 'ok';if(MEM[k])return 'phone';return ''}

 function loadVids(){if(!real())return;call('GET','/api/app/me/videos').then(function(j){if(!j||!j.ok)return;var s={},by=j.status_by_slot||{},vv=j.videos||{};Object.keys(by).forEach(function(k){s[k]=by[k]});Object.keys(vv).forEach(function(k){if(vv[k])s[k]=s[k]||'ready'});VS=s;draw()})}

 var CSS='#ipc{position:absolute;inset:0;z-index:440;background:rgba(10,11,13,.86);display:flex;align-items:flex-end}#ipc .ip-b{width:100%;box-sizing:border-box;max-height:94%;display:flex;flex-direction:column;background:#16181c;color:#fff;border-radius:20px 20px 0 0;font-family:Inter,system-ui,sans-serif}'+
  '#ipc .ip-hd{display:flex;gap:8px;align-items:flex-start;padding:14px 14px 8px}#ipc .ip-hd div{flex:1;min-width:0}#ipc h3{margin:0 0 3px;font-size:16.5px;line-height:1.25}#ipc .ip-hd p{margin:0;color:#C9CDD3;font-size:12.5px;line-height:1.4}#ipc .ip-xx{flex:none;width:40px;height:40px;border:0;border-radius:50%;background:#2a2d33;color:#fff;font-size:19px;line-height:1;cursor:pointer}'+
  '#ipc .ip-ls{flex:1;min-height:0;overflow:auto;padding:2px 14px 8px;-webkit-overflow-scrolling:touch}#ipc .ip-pc{background:#0f1013;border:1px solid #2a2d33;border-radius:12px;padding:9px 11px;margin:0 0 7px}'+
  '#ipc .ip-t{display:flex;align-items:center;gap:7px;margin:0 0 4px}#ipc .ip-t i{flex:none;width:19px;height:19px;border-radius:50%;background:#2a2d33;color:#F5A524;font:800 11px/19px Inter,sans-serif;text-align:center;font-style:normal}#ipc .ip-t b{flex:1;min-width:0;font-size:12px;letter-spacing:.06em;text-transform:uppercase;color:#F5A524;line-height:1.25}'+
  '#ipc .ip-s{flex:none;font:700 11px Inter,sans-serif;border-radius:9px;padding:2px 7px;background:#2a2d33;color:#9aa0a8}#ipc .ip-s.ip-ok{background:#122119;color:#5BD48A}#ipc .ip-s.ip-ph{background:#2A2210;color:#F5A524}'+
  '#ipc .ip-pc p{margin:0 0 7px;color:#E6E8EB;font-size:13.5px;line-height:1.45;overflow-wrap:anywhere}#ipc .ip-pc .ip-er{color:#F5A524;font-size:12px;margin:-2px 0 7px}#ipc .ip-r{display:flex;gap:6px}#ipc .ip-r button{flex:1;min-height:36px;border:0;border-radius:10px;font:800 13px Inter,sans-serif;cursor:pointer}'+
  '#ipc textarea{width:100%;box-sizing:border-box;min-height:84px;border-radius:10px;border:1.5px solid #F5A524;background:#16181c;color:#fff;font:16px/1.45 Inter,sans-serif;padding:8px 10px;outline:none;resize:vertical;margin:0 0 7px}'+
  '#ipc .ip-y{background:#F5A524;color:#111}#ipc .ip-n{background:#2a2d33;color:#fff}#ipc button:disabled{opacity:.55;cursor:default}'+
  '#ipc .ip-ft{padding:8px 14px calc(12px + env(safe-area-inset-bottom));border-top:1px solid #23262b}#ipc .ip-ft button{width:100%;min-height:46px;border:0;border-radius:12px;font:800 14.5px Inter,sans-serif;cursor:pointer}';

 var root=null,editing=null;
 function card(pc,i){var st=status(pc.k),lab={ok:'Recorded ✓',phone:'On this phone',up:'Uploading…'}[st]||'Not yet',cls=st==='ok'?' ip-ok':(st==='phone'||st==='up'?' ip-ph':'');
  var h='<div class="ip-pc" data-k="'+pc.k+'"><div class="ip-t"><i>'+(i+1)+'</i><b>'+esc(pc.n)+'</b><span class="ip-s'+cls+'">'+lab+'</span></div>';
  if(editing===pc.k)return h+'<textarea aria-label="'+esc(pc.n)+'" maxlength="400">'+esc(text(pc))+'</textarea><div class="ip-r"><button type="button" class="ip-n" data-a="reset">Reset to suggested</button><button type="button" class="ip-y" data-a="save">Save</button></div></div>';
  return h+'<p>'+esc(text(pc))+'</p>'+(ERR[pc.k]?'<div class="ip-er">'+esc(ERR[pc.k])+'</div>':'')+'<div class="ip-r"><button type="button" class="ip-n" data-a="edit">Edit</button><button type="button" class="'+(st?'ip-n':'ip-y')+'" data-a="rec"'+(st==='up'?' disabled':'')+'>'+(ERR[pc.k]&&MEM[pc.k]&&!gone(ERR[pc.k+'_r'])?'Send again':(st?'Record again':'Record'))+'</button></div></div>'}
 function draw(){if(!root||!document.contains(root))return;var ls=root.querySelector('.ip-ls'),y=ls.scrollTop;ls.innerHTML=P.map(card).join('');ls.scrollTop=y;
  var ta=ls.querySelector('textarea');if(ta&&document.activeElement!==ta){ta.focus();try{ta.setSelectionRange(ta.value.length,ta.value.length)}catch(e){}}}

 function saveText(k,val){var pc=P.filter(function(x){return x.k===k})[0],v=String(val||'').trim();if(v===suggested(pc))v='';
  var all={};P.forEach(function(x){var e=edits()[x.k];all[x.k]=(e&&String(e).trim())||''});all[k]=v;
  var l=loc();l.text=all;keep(l);var m=me();if(m){m.profile=m.profile||{};m.profile.intro_pieces=all}
  editing=null;draw();
  call('PUT','/api/app/me',JSON.stringify({profile:{intro_pieces:all}}),true).then(function(r){if(r&&r.ok){try{if((r.profile||r.adjuster)&&typeof hydrate==='function'){hydrate(r);var mm=me();if(mm){mm.profile=mm.profile||{};mm.profile.intro_pieces=all}}}catch(e){}say('Saved','Your words are saved.')}else say('Saved on this phone for now','')})}

 function upload(k,blob,mime){BUSY[k]=1;delete ERR[k];draw();var fd=new FormData();fd.append('video',blob,'piece-'+k+(/mp4/.test(mime)?'.mp4':'.webm'));
  return call('POST','/api/app/me/video/piece-'+k,fd).then(function(r){delete BUSY[k];
   if(r&&r.ok){delete MEM[k];var l=loc();l.rec[k]=Date.now();keep(l);VS=VS||{};VS['piece-'+k]=r.status||(r.video&&r.video.state)||'ready';try{if(typeof track==='function')track('intro_piece_recorded',{piece:k})}catch(e){}}
   else if(gone(r)){MEM[k]={blob:blob,mime:mime};ERR[k+'_r']=r;say('Saved on this phone for now','')}
   else{MEM[k]={blob:blob,mime:mime};ERR[k+'_r']=r;ERR[k]=r&&r._s===413?'That one is too long. Keep it short and record again.':'That didn’t upload. Try again.'}
   draw()})}

 function prompter(fn){if(window.ctPrompter)return fn();var sc=document.createElement('script');sc.src='/assets/ct-prompter.js?v=6';sc.onload=fn;sc.onerror=function(){say('The recorder didn’t load','Check your connection and try again.')};document.head.appendChild(sc)}
 function record(idx,chain){var pc=P[idx];if(!pc||!root)return;var w=who();
  prompter(function(){if(!root||!document.contains(root))return;window.ctPrompter.open({direct:true,scripts:[{t:pc.n,words:text(pc)}],first:w.first,city:'',onDone:function(b,m){upload(pc.k,b,m);if(chain&&idx+1<P.length&&root&&document.contains(root))setTimeout(function(){record(idx+1,true)},350);else if(chain)say('All six pieces are done','Redo any piece anytime.')}})})}

 function onPop(){if(root){var cp=document.getElementById('ctp'),x=cp&&cp.querySelector('.cp-x');if(x)x.click();close(true)}}
 function onKey(e){if(e.key==='Escape'&&root&&!document.getElementById('ctp'))close()}
 function close(fromPop){if(!root)return;root.remove();root=null;editing=null;removeEventListener('popstate',onPop);removeEventListener('keydown',onKey);
  if(!fromPop){try{if(history.state&&history.state.ctIntroPieces)history.back()}catch(e){}}}

 window.ctIntroPieces={open:function(){
  if(root)close();var old=document.getElementById('ipc');if(old)old.remove();
  root=document.createElement('div');root.id='ipc';root.setAttribute('role','dialog');root.setAttribute('aria-label','Your introduction');
  root.innerHTML='<style>'+CSS+'</style><div class="ip-b"><div class="ip-hd"><div><h3>Your introduction, in 6 short pieces</h3><p>Edit any piece in your own words, then record it. Each one is about 5 seconds. Redo any piece anytime.</p></div><button type="button" class="ip-xx" aria-label="Close">&times;</button></div><div class="ip-ls"></div><div class="ip-ft"><button type="button" class="ip-y" data-a="all">&#127909; Record all in a row</button></div></div>';
  (document.getElementById('app')||document.body).appendChild(root);
  try{history.pushState({ctIntroPieces:1},'')}catch(e){}addEventListener('popstate',onPop);addEventListener('keydown',onKey);
  try{if(typeof track==='function')track('intro_pieces_open',{})}catch(e){}
  root.addEventListener('click',function(e){if(e.target===root||e.target.closest('.ip-xx'))return close();
   var b=e.target.closest('[data-a]');if(!b||b.disabled)return;var a=b.dataset.a,c=b.closest('.ip-pc'),k=c&&c.dataset.k,idx=P.map(function(x){return x.k}).indexOf(k);
   if(a==='all'){editing=null;draw();return record(0,true)}
   if(a==='edit'){editing=k;return draw()}
   if(a==='reset'){var ta=c.querySelector('textarea');ta.value=suggested(P[idx]);ta.focus();return}
   if(a==='save')return saveText(k,c.querySelector('textarea').value);
   if(a==='rec'){if(ERR[k]&&MEM[k]&&!gone(ERR[k+'_r']))return upload(k,MEM[k].blob,MEM[k].mime);return record(idx,false)}});
  draw();loadVids()}};
})();
