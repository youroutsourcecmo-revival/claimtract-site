/* captions on for every spoken video and Esther voice (Dec 11): assets/ct-captions.js */
(function(){[window,window.parent].forEach(function(w){try{var d=w.document;if(w.__ctCap||d.getElementById('ctcap-js'))return;var s=d.createElement('script');s.id='ctcap-js';s.src='/assets/ct-captions.js?v=1220c';(d.head||d.documentElement).appendChild(s)}catch(e){}})})();
/* Card sandwich (Ezekiel, Dec 9): every homeowner card plays, in one player, no second page, no gaps:
   1. Esther's opener for that card (/assets/esther/card-<type>.mp4, skipped if the file isn't there),
   2. the adjuster's own piece(s) from the six-piece recorder (ct-intro-pieces.js), back to back,
   3. Esther's closer with the share ask (/assets/esther/share.mp4, skipped if missing; it plays for real homeowners too),
   then it ends on the adjuster's own face, the share sentence and the share rail.
   Clips run end to end: two stacked players, the next clip is preloaded and started a couple of frames before the current one ends.
   Adjuster preview: an unrecorded piece shows the founder's instructional video (/assets/pieces/instr-<piece>.mp4; a short slate if that file is missing),
   labelled "Placeholder: record yours". Homeowner mode ({homeowner:true}) skips unrecorded pieces: placeholders never reach homeowners.
   window.ctSandwich.open(type, pageUrl[, {homeowner:true}])  ·  window.ctSandwich.line(type)  ·  window.ctSandwich.MAP
   ATTENTION CHAIN (founder, Dec 9): after the Attention Homeowner cartoon (/assets/toon/owed-v8.mp4), EVERY time, the same engine plays
   Esther's bumper "And now, a word from your adjuster" (/assets/esther/word.mp4, skipped if missing), then the adjuster's six intro pieces
   (who, what, side, jog, next, invite) back to back, then hands back to the page for its next step (questions, then Esther's chat).
   Homeowners: unrecorded pieces are skipped; nothing recorded = no bumper either.
   EVERY chain (attention and card chains) ends with Esther's closer, /assets/esther/share.mp4 ("Before you go, don't forget to share this ..."),
   for homeowners too; when it ends the page folds to its end state and the page's Share button pulses gold for a few seconds (Dec 9).
   Sample site and the adjuster's own preview: unrecorded pieces show the instructional placeholders, labelled "Placeholder: record yours".
   var c = ctSandwich.chain({mount: frameEl, mode: ctSandwich.mode(), name: 'Cedric', wait: true, onDone: nextStep});  c.go() when the cartoon ends.
   Piece links for homeowners: window.__CT_PIECES ({who:url,...} or a JSON url) baked by the pages service; the adjuster's preview reads /api/app/me/videos. */
(function(){
 'use strict';

 /* ===== THE TABLE (Dec 9): which of the adjuster's six pieces (ct-intro-pieces.js) ride on each card, back to back after Esther's opener.
    Change it here. Piece keys: who, what, side, jog, next, invite, plus the two special-moment pieces late and thanks.
    alt: the card's own cartoon (the one its homeowner page plays) when there is no /assets/esther/card-<type>.mp4 yet. ===== */
 var CARD_PIECES={
  before: {opener:'card-before-v2', pieces:['who','what','side','next','invite']},  // Before the appointment
  late:   {opener:'card-late',   pieces:['who','late'],   alt:'/assets/esther/late-v3.mp3'},   // alt = Esther's running-late voice (toast, Dec 11)   // Running late
  check:  {opener:'card-check',  pieces:['who','side','next','invite']},         // Checking in
  thanks: {opener:'card-thanks', pieces:['who','thanks'], alt:'/assets/esther/thanks.mp3'},   // Thanks for meeting (Dec 11: no Alex fallback; homeowners only meet Esther)
  shared: {opener:'card-shared', pieces:['who','what','side','jog','invite']},   // Shared card (a stranger)
  scan:   {opener:'card-scan',   pieces:['who','what','side','jog','invite']}    // Marketing code scan (a stranger at the door)
 };
 /* The founder's instructional video for each piece: adjuster preview only, shown as "Placeholder: record yours". Never homeowners. */
 var INSTR='/assets/pieces/v3/instr-';   /* v2 (Dec 11): one tenth faster, pauses closed */
 var CLOSER='/assets/esther/share-v2.mp4';   /* Esther's closing share reminder: the last clip of every chain */
 var SHARE_ASK='Please share this with every homeowner you know.';
 /* short names for the card row line ("Ends with your hello, license ... clips") */
 var LINE_NAME={who:'hello',what:'license',side:'whose side',jog:'memory jog',next:'what to expect',invite:'invitation',late:'running late',thanks:'thank you'};
 var PIECE_TITLE={who:'Who you are',what:'What you are',side:'Whose side you’re on',jog:'Memory jog',next:'What to expect',invite:'The invitation',late:'Running late',thanks:'Thank you'};
 var SLATE_MS=5000;

 function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
 function S(){try{return (window.__ct&&window.__ct.state&&window.__ct.state())||{}}catch(e){return {}}}
 function me(){var m=S().ME;if(m)return m;try{return (typeof ME!=='undefined'&&ME)||null}catch(e){return null}}
 function real(){var s=S();if(s.R&&s.ME)return true;try{return typeof R!=='undefined'&&!!R&&!!me()}catch(e){return false}}
 function tr(n,f){try{if(real()&&window.__ct&&__ct.api)__ct.api('POST','/api/app/events',Object.assign({name:n},f||{}))}catch(e){}}
 function say(a,b){try{if(window.__ct&&__ct.toast)__ct.toast(a,b||'')}catch(e){}}
 function line(type){var m=CARD_PIECES[type];if(!m)return '';var n=m.pieces.map(function(k){return LINE_NAME[k]||k});
  return 'Ends with your '+(n.length===1?n[0]:n.length===2?n[0]+' and '+n[1]:n.slice(0,-1).join(', ')+' and '+n[n.length-1])+(n.length>1?' clips':' clip')}

 /* HEAD check, once per file per session */
 var HAS={};
 function exists(u){if(HAS[u])return HAS[u];var chk=fetch(u,{method:'HEAD',cache:'no-store'}).then(function(r){return !!r.ok&&!/text\/html/.test(r.headers.get('content-type')||'')}).catch(function(){return false});
  /* a slow check never holds the chain: after 3 seconds assume the file is there; the player shows the tap button if it isn't */
  HAS[u]=Promise.race([chk,new Promise(function(r){setTimeout(function(){r(true)},3000)})]);return HAS[u]}

 /* The adjuster's recorded pieces: GET /api/app/me/videos -> videos['piece-<k>'].url (signed, 1 hour) */
 var VIDS=null,VAT=0;
 function pieceUrls(){if(!real())return Promise.resolve({});if(VIDS&&Date.now()-VAT<30*60*1000)return Promise.resolve(VIDS);
  return mine().then(function(o){VIDS=o;VAT=Date.now();return o})}
 function mine(){return fetch('/api/app/me/videos',{credentials:'include',headers:{'X-CT-App':'1'}}).then(function(r){return r.ok?r.json():{}}).then(function(j){var o={},v=(j&&j.videos)||{},s=(j&&j.status_by_slot)||{};
   Object.keys(v).forEach(function(k){var x=v[k],u=x&&(typeof x==='string'?x:x.url);if(u&&s[k]!=='failed')o[k]=u});return o}).catch(function(){return {}})}

 function face(){var m=me(),p=(m&&m.profile)||{};return real()?(p.photo_url||p.headshot||''):'/assets/cedric-headshot.jpg'}
 function ini(){return who().split(/\s+/).map(function(w){return w.charAt(0)}).join('').slice(0,2).toUpperCase()}
 function faceHtml(){var f=face(),i='<span class="sw-ini">'+esc(ini())+'</span>';return f?'<img src="'+esc(f)+'" alt="'+esc(who())+'" onerror="this.style.display=\'none\';this.nextElementSibling.style.display=\'flex\'"><span class="sw-ini" style="display:none">'+esc(ini())+'</span>':i}
 function who(){var m=me()||{},n=real()?(((m.profile&&m.profile.name)||(m.adjuster&&m.adjuster.name)||m.name||'')+'').trim():'';return n||'Cedric Moore'}

 var CSS='#csw .sw-tap{position:absolute;inset:0;margin:auto;width:min(78%,300px);height:120px;border:0;border-radius:20px;background:rgba(245,165,36,.95);color:#14161A;font:800 34px/1 Inter,sans-serif;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;cursor:pointer;z-index:5}#csw .sw-tap span{font-size:15px}'+
 '#csw{position:fixed;inset:0;z-index:2147483600;background:#000;color:#fff;font-family:Inter,system-ui,sans-serif;display:flex;flex-direction:column}'+
  '#csw .sw-top{position:absolute;top:0;left:0;right:0;z-index:3;display:flex;align-items:center;gap:8px;padding:calc(8px + env(safe-area-inset-top)) 10px 8px 14px;background:linear-gradient(rgba(0,0,0,.65),rgba(0,0,0,0))}'+
  '#csw .sw-steps{flex:1;min-width:0;display:flex;gap:5px;flex-wrap:wrap}#csw .sw-steps span{font:600 13px Inter,sans-serif;padding:3px 9px;border-radius:12px;background:rgba(255,255,255,.14);color:#C9CDD3;white-space:nowrap}#csw .sw-steps span.on{background:#F5A524;color:#111}#csw .sw-steps span.done{color:#fff}'+
  '#csw .sw-x{flex:none;width:44px;height:44px;border:0;border-radius:50%;background:rgba(255,255,255,.94);color:#111;font:400 26px/44px Inter,sans-serif;cursor:pointer;box-shadow:0 2px 10px rgba(0,0,0,.35)}'+
  '#csw .sw-stage{position:relative;flex:1;min-height:0}#csw video{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;background:#000;display:block}'+
  '#csw .sw-tag{position:absolute;left:12px;bottom:calc(14px + env(safe-area-inset-bottom));z-index:2;font:700 13px Inter,sans-serif;padding:5px 10px;border-radius:12px;background:rgba(0,0,0,.6);color:#fff}#csw .sw-tag b{color:#F5A524;letter-spacing:.06em}'+
  '#csw .sw-snd{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);z-index:2;min-height:44px;padding:0 18px;border:0;border-radius:22px;background:#F5A524;color:#111;font:800 14px Inter,sans-serif;cursor:pointer}'+
  '#csw .sw-next{position:absolute;right:12px;bottom:calc(10px + env(safe-area-inset-bottom));z-index:2;min-height:40px;padding:0 14px;border:0;border-radius:20px;background:rgba(255,255,255,.18);color:#fff;font:700 13px Inter,sans-serif;cursor:pointer}'+
  '#csw .sw-ph{position:absolute;left:12px;right:118px;bottom:calc(10px + env(safe-area-inset-bottom));z-index:2;display:flex;flex-direction:column;align-items:flex-start;gap:6px}#csw .sw-ph .sw-tag,#csw .sw-ph .sw-recb{position:static;line-height:1.35}#csw .sw-recb{right:auto;left:12px;bottom:calc(52px + env(safe-area-inset-bottom));background:#F5A524;color:#111}#csw .sw-slate{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;padding:24px;text-align:center;background:#16181c}#csw .sw-slate img{width:96px;height:96px;border-radius:50%;object-fit:cover;border:3px solid #F5A524}#csw .sw-slate p{margin:0;font:600 17px/1.4 Inter,sans-serif;max-width:300px}'+
  '#csw .sw-rec{min-height:44px;padding:0 18px;border:0;border-radius:12px;background:#F5A524;color:#111;font:800 14.5px Inter,sans-serif;cursor:pointer}#csw .sw-bar{width:160px;height:4px;border-radius:2px;background:#2a2d33;overflow:hidden}#csw .sw-bar i{display:block;height:100%;width:0;background:#F5A524}'+
  '#csw .sw-ini{display:flex;align-items:center;justify-content:center;width:132px;height:132px;border-radius:50%;border:3px solid #F5A524;background:#2a2d33;color:#F5A524;font:800 44px Inter,sans-serif}#csw .sw-slate .sw-ini{width:96px;height:96px;font-size:32px}#csw .sw-end{position:absolute;inset:0;overflow:auto;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:70px 18px calc(18px + env(safe-area-inset-bottom));text-align:center;background:radial-gradient(circle at 50% 30%,#23262c,#0f1013)}'+
  '#csw .sw-end img{width:132px;height:132px;border-radius:50%;object-fit:cover;border:3px solid #F5A524;box-shadow:0 10px 30px rgba(0,0,0,.45)}#csw .sw-end h3{margin:0;font:800 19px/1.25 Inter,sans-serif}#csw .sw-end p{margin:0;font:600 16px/1.4 Inter,sans-serif;color:#E6E8EB;max-width:320px}'+
  '#csw .sw-rail{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;width:100%;max-width:340px}#csw .sw-rail a,#csw .sw-rail button{min-height:48px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;border:0;border-radius:12px;background:#fff;color:#111;font:700 13px Inter,sans-serif;text-decoration:none;cursor:pointer}#csw .sw-rail i{font-style:normal;font-size:17px;line-height:1}'+
  '#csw .sw-row{display:flex;gap:8px;width:100%;max-width:340px}#csw .sw-row button{flex:1;min-height:44px;border:0;border-radius:12px;background:#2a2d33;color:#fff;font:700 13.5px Inter,sans-serif;cursor:pointer}'+
  /* inline: inside the page's own video frame (the attention chain) */
  '#csw.sw-in{position:absolute;inset:0;z-index:5}#csw.sw-in .sw-top{padding:6px 6px 6px 10px}#csw.sw-in .sw-steps{flex-wrap:nowrap;overflow:hidden}#csw[data-lbl="1"] .sw-steps{visibility:hidden}#csw[data-lbl="1"] .sw-top{background:none}#csw.sw-in .sw-x{width:40px;height:40px;font-size:24px;line-height:40px}#csw.sw-in .sw-steps span{background:rgba(0,0,0,.55);color:#E6E8EB}#csw.sw-in .sw-steps span.on{background:#F5A524;color:#111}#csw.sw-in .sw-next:not(.sw-recb){background:rgba(0,0,0,.6);color:#fff}'+
  /* inside a page's frame: one short line, low in the corner, under the teleprompter, never over its words (Dec 9) */
  '#csw.sw-in .sw-ph{bottom:8px;right:auto;max-width:calc(100% - 96px);flex-direction:row;align-items:flex-end}#csw.sw-in .sw-tl{display:none}#csw.sw-in .sw-ph .sw-tag{padding:3px 8px;font-size:13px;line-height:18px;white-space:nowrap}#csw.sw-in .sw-ph .sw-recb{min-height:28px;padding:0 10px}#csw.sw-in .sw-next{bottom:8px;right:8px}#csw.sw-in .sw-slate{gap:8px;padding:48px 12px 56px}#csw.sw-in .sw-slate img,#csw.sw-in .sw-slate .sw-ini{width:56px;height:56px;font-size:20px}#csw.sw-in .sw-slate p{font-size:14px}';

 var SHARED=false,root=null,seq=[],at=-1,V=[],cur=0,raf=0,timer=null,slateT=null,stallT=null,onKey=null,TYPE='',PAGE='',HO=false,DONE=null,NAME='',MODE='',GO=false,READY=false;

 function build(type,urls,haveOpen,haveClose,inst){var m=CARD_PIECES[type],s=[];
  if(haveOpen)s.push({kind:'esther',label:'Esther',src:haveOpen===true?'/assets/esther/'+m.opener+'.mp4':haveOpen});
  m.pieces.forEach(function(k){
   if(urls['piece-'+k])s.push({kind:'piece',k:k,label:'You',src:urls['piece-'+k]});
   else if(HO)return;                                   /* homeowners: an unrecorded piece is skipped */
   else if(inst[k])s.push({kind:'placeholder',k:k,label:'You',src:INSTR+k+'.mp4'});
   else s.push({kind:'slate',k:k,label:'You'})});     /* no instructional video yet: a short "record yours" slate */
  if(haveClose)s.push({kind:'esther',label:'Esther',src:CLOSER,share:true});
  s.push({kind:'end',label:'Share'});
  return s}
 function isVid(x){return x&&x.src&&x.kind!=='slate'&&x.kind!=='end'&&x.kind!=='done'&&!toastOf(x)}

 /* ===== ATTENTION CHAIN: bumper + the six pieces, then the page's next step ===== */
 var ATTENTION=/[?&]ah=live\b/.test(location.search)?{src:'/assets/toon/owed-live.mp4?v=1221a',poster:'/assets/toon/owed-live-poster.jpg?v=1221a'}:{src:'/assets/toon/owed-v8.mp4',poster:'/assets/toon/owed-poster.jpg?v=7'};
 var BUMPER='/assets/esther/word-v2.mp4?v=2';
 var CHAIN_PIECES=['who','what','side','jog','next','invite'];
 /* After the landscape cartoon the placeholders play LANDSCAPE (founder, Dec 9): instr-<piece>-wide.mp4, 1280x720, the founder on the left,
    a mock phone teleprompter with that piece's words on the right. The adjuster's own pieces are recorded sideways too. */
 var WIDE='-wide.mp4';
 function buildChain(urls,haveB,inst,keys,ext,haveS){var lb=NAME||'Your adjuster',p=[];
  keys.forEach(function(k){
   if(urls['piece-'+k])p.push({kind:'piece',k:k,label:lb,src:urls['piece-'+k]});
   else if(HO)return;                                   /* homeowners: an unrecorded piece is skipped */
   else if(inst[k])p.push({kind:'placeholder',k:k,label:lb,src:INSTR+k+ext});
   else p.push({kind:'slate',k:k,label:lb})});
  var s=[];if(haveB&&p.length)s.push({kind:'esther',label:'Esther',src:BUMPER});   /* nothing recorded: no bumper either */
  if(haveS)p.push({kind:'esther',label:'Esther',src:CLOSER,share:true});   /* Esther's closing share reminder, last, every time */
  return s.concat(p,[{kind:'done'}])}
 function norm(v){var o={};Object.keys(v||{}).forEach(function(k){var x=v[k],u=x&&(typeof x==='string'?x:x.url);if(u&&!(x&&x.state==='failed'))o[/^piece-/.test(k)?k:'piece-'+k]=u});return o}
 /* which pieces exist: baked links first, then (adjuster preview only) the signed-in adjuster's own recordings */
 function found(){var w=null;try{w=window.__CT_PIECES||null;if(!w&&window.parent!==window)w=window.parent.__CT_PIECES||null}catch(e){}
  if(w&&typeof w==='object')return Promise.resolve(norm(w.videos||w));
  if(typeof w==='string'&&/^\//.test(w))return fetch(w,{credentials:'include'}).then(function(r){return r.ok?r.json():{}}).then(function(j){return norm((j&&j.videos)||j)}).catch(function(){return {}});
  if(MODE==='preview')return mine();
  return Promise.resolve({})}
 function mode(){var p=location.pathname,q=location.search,b=document.body;
  if(/[?&](preview|pv)=1/.test(q)||(b&&b.classList.contains('pvmode')))return 'preview';
  try{if(window.parent!==window&&/^\/free\//.test(window.parent.location.pathname))return 'preview'}catch(e){}
  if(/^\/(cedric|cedric-moore|sample|preview)\//.test(p))return 'sample';
  return 'homeowner'}
 function canRec(){return !!window.ctIntroPieces}

 function steps(){var h=[],last=null;seq.forEach(function(x,i){if(x.kind==='done')return;if(x.label===last&&x.kind!=='esther'){h[h.length-1].i.push(i);return}last=x.label;h.push({t:x.label,i:[i]})});
  return h.map(function(g){var on=g.i.indexOf(at)>=0,done=g.i[g.i.length-1]<at;return '<span class="'+(on?'on':done?'done':'')+'">'+esc(g.t)+'</span>'}).join('')}

 function clearT(){clearTimeout(timer);clearInterval(slateT);clearInterval(stallT);cancelAnimationFrame(raf);timer=slateT=stallT=null;raf=0;if(TST){var t=TST;TST=null;try{t.stop()}catch(e){}}}
 /* Esther's voice-only clips (ct-esthertoast.js, Dec 11): her talking face plays in the corner toast; the frame shows her face, never an empty player */
 var TST=null;function toastOf(x){var T=window.ctEstherToast;return x&&x.kind==='esther'&&T&&T.lookup(x.src)}
 function talk(x,sp){var st=stage();st.insertAdjacentHTML('beforeend','<div class="sw-slate sw-est"><img src="/assets/toon/esther-head.jpg" alt=""><p>Esther is talking</p></div><button type="button" class="sw-next" data-sw="next">Next &rsaquo;</button>');
  for(var j=at+1;j<seq.length;j++){if(isVid(seq[j])&&!toastOf(seq[j])){load(V[cur],seq[j]);break}}
  var te=window.ctEstherToast.play({audio:sp.audio,vtt:sp.vtt,title:sp.title,onEnd:function(){if(TST===te){TST=null;if(seq[at]===x)next()}},onClose:function(){if(TST===te){TST=null;var p=stage()&&stage().querySelector('.sw-est p');if(p)p.textContent='Tap Next to go on'}}});TST=te}
 function stage(){return root&&root.querySelector('.sw-stage')}
 function paint(){if(!root)return;root.querySelector('.sw-steps').innerHTML=steps();root.dataset.step=String(at);root.dataset.kind=seq[at]?seq[at].kind:'';
  /* a sideways placeholder carries its own "Piece 1 of 6" label at the top: the step labels step aside while it plays, so they never sit on it (Dec 9) */
  var x=seq[at];root.dataset.lbl=x&&x.kind==='placeholder'&&/-wide\.mp4$/.test(x.src||'')?'1':''}
 function chrome(){var st=stage();Array.prototype.slice.call(st.children).forEach(function(c){if(c.tagName!=='VIDEO')c.remove()})}

 /* load a clip into a player without showing it; seeks to its start once metadata is in */
 function load(v,x){if(!v||!isVid(x))return;if(v._x===x)return;v._x=x;v.pause();v.style.visibility='hidden';
  if(v.getAttribute('src')!==x.src){v.setAttribute('src',x.src);v.load()}
  var seek=function(){try{if(Math.abs(v.currentTime-(x.from||0))>0.05)v.currentTime=x.from||0}catch(e){}};
  if(v.readyState>=1)seek();else v.addEventListener('loadedmetadata',function f(){v.removeEventListener('loadedmetadata',f);if(v._x===x)seek()})}
 function endAt(v,x){return x.len?(x.from||0)+x.len:(isFinite(v.duration)?v.duration:Infinity)}
 /* watch the playing clip every frame; start the next one ~2 frames before this one ends, so the voice never pauses */
 function watch(){cancelAnimationFrame(raf);var v=V[cur],x=seq[at];if(!v||!isVid(x))return;
  var tick=function(){if(!root||seq[at]!==x)return;if(!v.paused&&v.currentTime>=endAt(v,x)-0.07)return next();raf=requestAnimationFrame(tick)};raf=requestAnimationFrame(tick)}
 function mk(){var v=document.createElement('video');v.setAttribute('playsinline','');v.playsInline=true;v.preload='auto';v.style.visibility='hidden';
  v.addEventListener('ended',function(){if(V[cur]===v&&seq[at]===v._x)next()});v.addEventListener('playing',function(){v._bad=0});
  /* a broken file never skips silently: the big tap button shows; a tap retries it once, a second failure moves on */
  v.addEventListener('error',function(){if(V[cur]===v&&seq[at]===v._x&&v.getAttribute('src')){v._bad=(v._bad||0)+1;tap(v)}});return v}
 /* ONE pair of players for the life of the page (Dec 9, iOS rules): a phone lets a player start on its own only after that SAME player was
    started inside a tap. So both players are unlocked on the visitor's first tap anywhere on the page (the cartoon's play tap included):
    play() then pause() inside the tap. After that every clip in the chain is swapped into these two players, never into fresh ones. */
 var POOL=[mk(),mk()];
 function unlock(e){var ua=navigator.userActivation;if(ua?!ua.isActive:!(e&&/^(touchend|click|keydown)$/.test(e.type)))return;   /* older Safari: only touchend, click and keys count as a tap */
  POOL.forEach(function(v){if(v._ok||!v.paused)return;try{if(!v.getAttribute('src')){v.setAttribute('src',BUMPER);v.load()}
   /* muted for the unlock: an unmuted play() here makes the page's one-sound rule (ct-one.js) pause the video the visitor just tapped */
   var t=v.currentTime,mu=v.muted;v.muted=true;var p=v.play();v._ok=true;v.pause();v.muted=mu;try{v.currentTime=t}catch(x){}if(p&&p.catch)p.catch(function(){})}catch(x){}})}
 ['touchend','pointerdown','click','keydown'].forEach(function(n){document.addEventListener(n,unlock,true)});
 /* another video on the page starts (e.g. "What is a public adjuster?"): the chain pauses under the tap button instead of talking over it */
 document.addEventListener('play',function(e){var t=e.target;if(!t||t.tagName!=='VIDEO'||POOL.indexOf(t)>=0||t.muted)return;unlock(e);
  if(root&&root.style.display!=='none'&&isVid(seq[at])){var v=V[cur];if(v&&!v.paused){v.pause();tap(v)}}},true);

 function play(i){if(!root)return;clearT();at=i;var x=seq[i];if(!x)return;if(x.share)SHARED=true;paint();chrome();var st=stage();
  var sp=toastOf(x);if(sp){V.forEach(function(v){v.pause();v.style.visibility='hidden'});return talk(x,sp)}
  if(!isVid(x)){V.forEach(function(v){v.pause();v.style.visibility='hidden'});if(x.kind==='done')return finish();if(x.kind==='end')return end();return slate(x)}
  var v=V[cur];if(v._x!==x){var o=V[1-cur];if(o._x===x){cur=1-cur;v=o}else load(v,x)}
  var other=V[1-cur];
  var go=function(){if(seq[at]!==x)return;var p=v.play();v.style.visibility='visible';other.pause();other.style.visibility='hidden';
   if(p&&p.catch)p.catch(function(){if(seq[at]!==x)return;tap(v)});watch();
   /* preload the next clip in the other player */
   for(var j=at+1;j<seq.length;j++){if(isVid(seq[j])){load(other,seq[j]);break}if(seq[j].kind!=='end'&&seq[j].kind!=='slate')continue;break}};
  go();
  if(x.kind==='placeholder')st.insertAdjacentHTML('beforeend','<div class="sw-ph">'+(canRec()?'<button type="button" class="sw-next sw-recb" data-sw="rec">&#127909; Record yours</button>':'')+'<div class="sw-tag"><b>Placeholder: record yours</b><span class="sw-tl"><br>Your &ldquo;'+esc(PIECE_TITLE[x.k])+'&rdquo; clip goes here</span></div></div>');
  else if(x.kind==='piece')st.insertAdjacentHTML('beforeend','<div class="sw-tag">Your &ldquo;'+esc(PIECE_TITLE[x.k])+'&rdquo; clip</div>');
  st.insertAdjacentHTML('beforeend','<button type="button" class="sw-next" data-sw="next">Next &rsaquo;</button>');
  /* never a frozen frame: if the clip isn't moving for 2 seconds (blocked, still loading, stalled), the big tap button shows;
     it clears itself the moment the clip moves again. Nothing is ever skipped without the visitor choosing it. */
  var lastT=-1,moved=Date.now();
  stallT=setInterval(function(){if(seq[at]!==x||!root)return clearInterval(stallT);var t=v.currentTime,tp=stage()&&stage().querySelector('.sw-tap');
   if(!v.paused&&t!==lastT){lastT=t;moved=Date.now();if(tp&&!v._bad)tp.remove();return}
   if(Date.now()-moved>2000&&!tp)tap(v)},250)}

 /* the browser refused to start the next clip on its own (phones need a tap): one big play button, with sound */
 function tap(v){var st=stage();if(!st||st.querySelector('.sw-tap'))return;st.insertAdjacentHTML('beforeend','<button type="button" class="sw-tap" data-sw="tap" aria-label="Play">&#9654;<span>Tap to hear from your adjuster</span></button>')}
 function snd(){var st=stage();if(!st||st.querySelector('.sw-snd'))return;st.insertAdjacentHTML('beforeend','<button type="button" class="sw-snd" data-sw="snd">&#128266; Tap for sound</button>')}

 function slate(x){var st=stage(),nm=PIECE_TITLE[x.k]||'';
  st.insertAdjacentHTML('beforeend','<div class="sw-slate">'+faceHtml()+'<p>Your &ldquo;'+esc(nm)+'&rdquo; clip goes here.'+(canRec()?' Record it in 30 seconds &rarr;':'')+'</p>'+(canRec()?'<button type="button" class="sw-rec" data-sw="rec">&#127909; Record it now</button>':'')+'<div class="sw-bar"><i></i></div></div><button type="button" class="sw-next" data-sw="next">Next &rsaquo;</button>');
  for(var j=at+1;j<seq.length;j++){if(isVid(seq[j])){load(V[cur],seq[j]);break}}
  var t0=Date.now(),bar=st.querySelector('.sw-bar i');slateT=setInterval(function(){var f=Math.min(1,(Date.now()-t0)/SLATE_MS);if(bar)bar.style.width=(f*100)+'%';if(f>=1&&seq[at]===x)next()},100)}

 function shareLink(){var u=PAGE||'https://claimtract.app/cedric-moore/';var m=u.match(/^(https?:\/\/[^\/]+\/cedric-moore)\/?$/);return m?m[1]+'/s'+(1+Math.floor(Math.random()*4))+'/?watch=video&s=share':u} /* Dec 20: preview-card link, alone */
 function end(){var st=stage(),u=shareLink(),t=u;
  st.insertAdjacentHTML('beforeend','<div class="sw-end">'+faceHtml()+'<h3>'+esc(who())+'</h3><p>'+esc(SHARE_ASK)+'</p>'+
   '<div class="sw-rail"><a href="sms:?&amp;body='+encodeURIComponent(t)+'"><i>&#128172;</i>Text</a><a href="https://wa.me/?text='+encodeURIComponent(t)+'" target="_blank" rel="noopener"><i>&#128241;</i>WhatsApp</a><a href="https://www.facebook.com/sharer/sharer.php?u='+encodeURIComponent(u)+'" target="_blank" rel="noopener"><i>f</i>Facebook</a><button type="button" data-sw="copy"><i>&#128279;</i>Copy</button></div>'+
   '<div class="sw-row"><button type="button" data-sw="again">&#8634; Play again</button>'+(PAGE?'<button type="button" data-sw="page">The page they land on &rsaquo;</button>':'')+'</div></div>');
  tr('card_sandwich_done',{card:TYPE});if(SHARED){SHARED=false;pulse()}}

 function next(){if(!root)return;if(at+1<seq.length)play(at+1)}

 function close(){clearT();SHARED=false;V.forEach(function(v){try{v.pause();v._x=null;v.style.visibility='hidden';if(v.parentNode)v.parentNode.removeChild(v)}catch(e){}});V=[];if(root)root.remove();root=null;seq=[];at=-1;DONE=null;GO=READY=false;if(onKey)removeEventListener('keydown',onKey);onKey=null}
 /* attention chain finished (or closed with the x): hand back to the page */
 function finish(){var cb=DONE,sh=SHARED;DONE=null;close();if(cb)try{cb()}catch(e){}if(sh)pulse()}
 /* Esther just said "Tap Share right below": once the page has folded to its end state, its Share button pulses gold for a few seconds */
 var SHARE_SEL=['#csw .sw-rail','.cth-wsh [data-ws="native"]','.cth-avr .cth-avs','.cth-avs.on','.cth-srfb:not([hidden]) .cth-srb','button[aria-label^="Share by"]','button[aria-label="Share"]','[data-ct-share]'];
 function vis(e){var r=e.getBoundingClientRect();if(!r.width||!r.height)return false;var c=getComputedStyle(e);return c.visibility!=='hidden'&&c.display!=='none'&&+c.opacity!==0}
 function pulse(){if(!document.getElementById('ct-shp-css')){var st=document.createElement('style');st.id='ct-shp-css';
   st.textContent='@keyframes ctShp{0%,100%{box-shadow:0 0 0 0 rgba(245,165,36,.95);transform:scale(1)}50%{box-shadow:0 0 0 10px rgba(245,165,36,0);transform:scale(1.08)}}.ct-shp{animation:ctShp 1s ease-in-out 4;outline:2px solid #F5A524;outline-offset:2px;border-radius:12px;position:relative;z-index:1}';document.head.appendChild(st)}
  var tries=0,find=function(){var hit=null;SHARE_SEL.some(function(q){var a=[].slice.call(document.querySelectorAll(q)).filter(vis);if(a.length){hit=a;return true}});
   if(!hit){if(++tries<8)setTimeout(find,400);return}
   hit.forEach(function(e){e.classList.remove('ct-shp');void e.offsetWidth;e.classList.add('ct-shp');setTimeout(function(){e.classList.remove('ct-shp')},4200)});
   try{if(hit[0].scrollIntoView&&hit[0].getBoundingClientRect().bottom>innerHeight)hit[0].scrollIntoView({block:'nearest',behavior:'smooth'})}catch(x){}};
  setTimeout(find,550)}

 function shell(mount,label){
  root=document.createElement('div');root.id='csw';root.setAttribute('role','dialog');root.setAttribute('aria-label',label);
  root.innerHTML='<style>'+CSS+'</style><div class="sw-top"><div class="sw-steps"></div><button type="button" class="sw-x" data-sw="x" aria-label="Close">&times;</button></div><div class="sw-stage"></div>';
  if(mount){root.className='sw-in';try{if(getComputedStyle(mount).position==='static')mount.style.position='relative'}catch(e){}}
  (mount||document.querySelector('.app')||document.body).appendChild(root);
  V=POOL;cur=0;V.forEach(function(v){v._x=null;v._bad=0;v.muted=false});V.forEach(function(v){root.querySelector('.sw-stage').appendChild(v)});
  onKey=function(e){if(e.key==='Escape'&&root&&root.style.display!=='none'){if(DONE)finish();else close()}};addEventListener('keydown',onKey);
  root.addEventListener('click',function(e){var b=e.target.closest('[data-sw]');if(!b)return;var a=b.dataset.sw;
   if(a==='x')return DONE?finish():close();
   if(a==='next')return next();
   if(a==='tap'){b.remove();var tv=V[cur];if(tv._bad>1)return next();if(tv._bad||tv.readyState===0){var keep=tv._x;tv.load();tv._x=keep}tv.muted=false;tv.play().catch(function(){if(seq[at]!==tv._x)return;tv.muted=true;tv.play().catch(function(){});snd()});return}
   if(a==='snd'){b.remove();V.forEach(function(v){v.muted=false});V[cur].play().catch(function(){});return}
   if(a==='again'){V.forEach(function(v){v._x=null});return play(0)}
   if(a==='rec'){close();if(window.ctIntroPieces)window.ctIntroPieces.open();return}
   if(a==='copy'){var t=shareLink();try{navigator.clipboard.writeText(t).then(function(){say('Copied','Paste it anywhere.')})}catch(x){}return}
   if(a==='page'){var p=PAGE;close();var o=document.createElement('div');o.className='cvo';o.innerHTML='<iframe title="What your homeowner sees" allow="autoplay" src="'+esc(p)+'"></iframe><button class="cvx" aria-label="Back to Your viral engine">&lsaquo; Back</button>';(document.querySelector('.app')||document.body).appendChild(o);o.querySelector('.cvx').onclick=function(){o.remove()};return}})}

 function open(type,page,opt){if(!CARD_PIECES[type])return false;close();TYPE=type;PAGE=page||'';HO=!!(opt&&opt.homeowner);MODE=HO?'homeowner':'preview';
  shell(null,'What your homeowner sees');
  var m=CARD_PIECES[type],PK=m.pieces;
  /* the opener starts loading at once, while the checks run */
  load(V[0],{kind:'esther',src:'/assets/esther/'+m.opener+'.mp4'});V[0]._x=null;
  /* no Esther opener recorded for this card yet: its own cartoon (m.alt) opens it instead, so the sandwich always starts with the cartoon */
  var opP=exists('/assets/esther/'+m.opener+'.mp4').then(function(ok){return ok||(m.alt?exists(m.alt).then(function(a){return a?m.alt:false}):false)});
  Promise.all([opP,pieceUrls(),exists(CLOSER)].concat(PK.map(function(k){return HO?Promise.resolve(false):exists(INSTR+k+'.mp4')}))).then(function(r){if(!root||TYPE!==type)return;var inst={};PK.forEach(function(k,i){inst[k]=r[3+i]});seq=build(type,r[1],r[0],r[2],inst);play(0)});
  tr('card_preview',{card:type});return true}

 /* opt: {mount, mode:'homeowner'|'sample'|'preview', name, urls, wait, onDone}. Returns {go, close}.
    Card pages (Dec 9): the same chain plays one card's pieces after that card's cartoon, in the card's own frame:
    opt.card = a key of CARD_PIECES (its pieces, no bumper: the cartoon was the opener); opt.wide = false for a portrait frame. */
 function chain(opt){opt=opt||{};close();var CP=opt.card&&CARD_PIECES[opt.card],KEYS=CP?CP.pieces:CHAIN_PIECES,EXT=opt.wide===false?'.mp4':WIDE,BMP=CP?'':BUMPER;
  TYPE=CP?opt.card:'attention';PAGE='';MODE=opt.mode||mode();HO=MODE==='homeowner';NAME=opt.name||'';
  DONE=typeof opt.onDone==='function'?opt.onDone:function(){};GO=!opt.wait;READY=false;
  shell(opt.mount||null,'A word from your adjuster');var my=root;if(opt.wait)root.style.display='none';
  /* the bumper (or, on a card, the first placeholder) starts loading at once, while the checks run */
  load(V[0],{kind:'esther',src:BMP||(HO?BUMPER:INSTR+KEYS[0]+EXT)});V[0]._x=null;
  var urlsP=opt.urls?Promise.resolve(opt.urls).then(norm):found();
  Promise.all([BMP?exists(BMP):Promise.resolve(false),urlsP,exists(CLOSER)].concat(KEYS.map(function(k){return HO?Promise.resolve(false):exists(INSTR+k+EXT)}))).then(function(r){if(root!==my)return;var inst={};KEYS.forEach(function(k,i){inst[k]=r[3+i]});
   seq=buildChain(r[1]||{},r[0],inst,KEYS,EXT,r[2]);READY=true;if(isVid(seq[0]))load(V[0],seq[0]);if(GO)start()});
  return {go:function(){if(root!==my)return;GO=true;if(READY)start()},close:function(){if(root===my)close()},_seq:function(){return seq.map(function(x){return x.kind+(x.k?'('+x.k+')':'')})}}}
 function start(){if(!root)return;if(!seq.length||seq[0].kind==='done')return finish();root.style.display='';play(0)}

 window.ctSandwich={open:open,close:close,line:line,MAP:CARD_PIECES,SHARE_ASK:SHARE_ASK,chain:chain,mode:mode,ATTENTION:ATTENTION,BUMPER:BUMPER,CHAIN_PIECES:CHAIN_PIECES,_seq:function(){return seq.map(function(x){return {kind:x.kind,k:x.k||'',src:x.src||''}})},_at:function(){return at}};
})();
