/* Card sandwich (Ezekiel, Dec 9): every homeowner card plays, in one player, no second page:
   1. Esther's opener for that card (/assets/esther/card-<type>.mp4, skipped if the file isn't there),
   2. the adjuster's own modular piece(s) from the six-piece recorder (ct-intro-pieces.js),
   3. Esther's closer with the share ask (/assets/esther/card-share.mp4, skipped if missing),
   then it ends on the adjuster's own face, the share sentence and the share rail.
   window.ctSandwich.open(type, pageUrl)  ·  window.ctSandwich.line(type)  ·  window.ctSandwich.MAP */
(function(){
 'use strict';

 /* ===== THE TABLE: which of the adjuster's clips ride on each card, played back to back after Esther's opener.
    Change it here. Each card takes a LIST of roles: hello, visit, thanks. ===== */
 var CARD_PIECES={
  before: {opener:'card-before', roles:['hello','visit']},          // Before the appointment
  late:   {opener:'card-late',   roles:['hello']},                  // Running late
  check:  {opener:'card-check',  roles:['thanks']},                 // Checking in
  thanks: {opener:'card-thanks', roles:['thanks']},                 // Thanks for meeting
  shared: {opener:'card-shared', roles:['hello','visit','thanks']}, // Shared card (a stranger)
  scan:   {opener:'card-scan',   roles:['hello','visit','thanks']}  // Marketing code scan (a stranger at the door)
 };
 /* Each role, filled from the adjuster's own teleprompter pieces (ct-intro-pieces.js keys: who, side, norisk, paid, jog, next).
    hello  = "Who I am"          (Hi, I'm ..., licensed by ...)
    visit  = "No risk"           (the inspection is at no cost or obligation)
    thanks = "Whose side I'm on" (I only represent your interests) */
 var ROLE_PIECES={hello:['who'],visit:['norisk'],thanks:['side']};
 /* The sample adjuster's three clips (HeyGen, Cedric Moore), used whenever the adjuster hasn't recorded their own */
 var ROLE_SAMPLE={hello:'/assets/pieces/sample-hello.mp4',visit:'/assets/pieces/sample-visit.mp4',thanks:'/assets/pieces/sample-thanks.mp4'};
 var CLOSER='card-share';
 var SHARE_ASK='Please share this with every homeowner you know.';
 var ROLE_NAME={hello:'hello',visit:'visit',thanks:'thank-you'};
 var PIECE_TITLE={who:'Who I am',side:'Whose side I’m on',norisk:'No risk',paid:'Paid when you’re paid',jog:'Memory jog',next:'Your question'};
 /* Last fallback in demo if a sample clip file is missing: a few seconds of the older sample adjuster video */
 var SAMPLE='/assets/sample-video.mp4',SAMPLE_AT={hello:0,visit:7,thanks:14},SAMPLE_LEN=6.5,SLATE_MS=5000;

 function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
 function real(){try{return typeof R!=='undefined'&&!!R&&typeof ME!=='undefined'&&!!ME}catch(e){return false}}
 function me(){try{return (typeof ME!=='undefined'&&ME)||null}catch(e){return null}}
 function tr(n,f){try{if(typeof track==='function')track(n,f||{})}catch(e){}}

 function line(type){var m=CARD_PIECES[type];if(!m)return '';var n=m.roles.map(function(k){return ROLE_NAME[k]||k});
  return 'Ends with your '+(n.length===1?n[0]:n.length===2?n[0]+' and '+n[1]:n.slice(0,-1).join(', ')+' and '+n[n.length-1])+(n.length>1?' clips':' clip')}

 /* HEAD check, once per file per session */
 var HAS={};
 function exists(u){if(HAS[u])return HAS[u];HAS[u]=fetch(u,{method:'HEAD',cache:'no-store'}).then(function(r){return !!r.ok&&!/text\/html/.test(r.headers.get('content-type')||'')}).catch(function(){return false});return HAS[u]}

 /* The adjuster's recorded pieces: GET /api/app/me/videos -> videos['piece-<k>'].url (signed, 1 hour) */
 var VIDS=null,VAT=0;
 function pieceUrls(){if(!real())return Promise.resolve({});if(VIDS&&Date.now()-VAT<30*60*1000)return Promise.resolve(VIDS);
  return fetch('/api/app/me/videos',{credentials:'include',headers:{'X-CT-App':'1'}}).then(function(r){return r.ok?r.json():{}}).then(function(j){var o={},v=(j&&j.videos)||{},s=(j&&j.status_by_slot)||{};
   Object.keys(v).forEach(function(k){var x=v[k],u=x&&(typeof x==='string'?x:x.url);if(u&&s[k]!=='failed')o[k]=u});VIDS=o;VAT=Date.now();return o}).catch(function(){return {}})}

 function face(){var m=me(),p=(m&&m.profile)||{};return real()?(p.photo_url||'/assets/cedric-headshot.jpg'):'/assets/cedric-headshot.jpg'}
 function who(){var n='';if(real()){try{n=(typeof fullN==='function'&&fullN())||''}catch(e){}}return n||'Cedric Moore'}

 var CSS='#csw{position:fixed;inset:0;z-index:2147483600;background:#000;color:#fff;font-family:Inter,system-ui,sans-serif;display:flex;flex-direction:column}'+
  '#csw .sw-top{position:absolute;top:0;left:0;right:0;z-index:3;display:flex;align-items:center;gap:8px;padding:calc(8px + env(safe-area-inset-top)) 10px 8px 14px;background:linear-gradient(rgba(0,0,0,.65),rgba(0,0,0,0))}'+
  '#csw .sw-steps{flex:1;min-width:0;display:flex;gap:5px;flex-wrap:wrap}#csw .sw-steps span{font:600 13px Inter,sans-serif;padding:3px 9px;border-radius:12px;background:rgba(255,255,255,.14);color:#C9CDD3;white-space:nowrap}#csw .sw-steps span.on{background:#F5A524;color:#111}#csw .sw-steps span.done{color:#fff}'+
  '#csw .sw-x{flex:none;width:44px;height:44px;border:0;border-radius:50%;background:rgba(255,255,255,.94);color:#111;font:400 26px/44px Inter,sans-serif;cursor:pointer;box-shadow:0 2px 10px rgba(0,0,0,.35)}'+
  '#csw .sw-stage{position:relative;flex:1;min-height:0;display:flex;align-items:center;justify-content:center}#csw video{width:100%;height:100%;object-fit:contain;background:#000;display:block}'+
  '#csw .sw-tag{position:absolute;left:12px;bottom:calc(14px + env(safe-area-inset-bottom));z-index:2;font:700 13px Inter,sans-serif;padding:5px 10px;border-radius:12px;background:rgba(0,0,0,.6);color:#fff}#csw .sw-tag b{color:#F5A524;letter-spacing:.06em}'+
  '#csw .sw-snd{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);z-index:2;min-height:44px;padding:0 18px;border:0;border-radius:22px;background:#F5A524;color:#111;font:800 14px Inter,sans-serif;cursor:pointer}'+
  '#csw .sw-next{position:absolute;right:12px;bottom:calc(10px + env(safe-area-inset-bottom));z-index:2;min-height:40px;padding:0 14px;border:0;border-radius:20px;background:rgba(255,255,255,.18);color:#fff;font:700 13px Inter,sans-serif;cursor:pointer}'+
  '#csw .sw-recb{right:auto;left:12px;bottom:calc(52px + env(safe-area-inset-bottom));background:#F5A524;color:#111}#csw .sw-slate{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;padding:24px;text-align:center;background:#16181c}#csw .sw-slate img{width:96px;height:96px;border-radius:50%;object-fit:cover;border:3px solid #F5A524}#csw .sw-slate p{margin:0;font:600 17px/1.4 Inter,sans-serif;max-width:300px}'+
  '#csw .sw-rec{min-height:44px;padding:0 18px;border:0;border-radius:12px;background:#F5A524;color:#111;font:800 14.5px Inter,sans-serif;cursor:pointer}#csw .sw-bar{width:160px;height:4px;border-radius:2px;background:#2a2d33;overflow:hidden}#csw .sw-bar i{display:block;height:100%;width:0;background:#F5A524}'+
  '#csw .sw-end{position:absolute;inset:0;overflow:auto;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:70px 18px calc(18px + env(safe-area-inset-bottom));text-align:center;background:radial-gradient(circle at 50% 30%,#23262c,#0f1013)}'+
  '#csw .sw-end img{width:132px;height:132px;border-radius:50%;object-fit:cover;border:3px solid #F5A524;box-shadow:0 10px 30px rgba(0,0,0,.45)}#csw .sw-end h3{margin:0;font:800 19px/1.25 Inter,sans-serif}#csw .sw-end p{margin:0;font:600 16px/1.4 Inter,sans-serif;color:#E6E8EB;max-width:320px}'+
  '#csw .sw-rail{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;width:100%;max-width:340px}#csw .sw-rail a,#csw .sw-rail button{min-height:48px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;border:0;border-radius:12px;background:#fff;color:#111;font:700 13px Inter,sans-serif;text-decoration:none;cursor:pointer}#csw .sw-rail i{font-style:normal;font-size:17px;line-height:1}'+
  '#csw .sw-row{display:flex;gap:8px;width:100%;max-width:340px}#csw .sw-row button{flex:1;min-height:44px;border:0;border-radius:12px;background:#2a2d33;color:#fff;font:700 13.5px Inter,sans-serif;cursor:pointer}';

 var root=null,seq=[],at=-1,vid=null,timer=null,slateT=null,onKey=null,TYPE='',PAGE='';

 function build(type,urls,haveOpen,haveClose,samp){var m=CARD_PIECES[type],s=[],R1=real();
  if(haveOpen)s.push({kind:'esther',label:'Esther',src:'/assets/esther/'+m.opener+'.mp4'});
  m.roles.forEach(function(role){var ks=ROLE_PIECES[role]||[],mine=ks.filter(function(k){return urls['piece-'+k]});
   if(mine.length)mine.forEach(function(k){s.push({kind:'piece',role:role,k:k,label:'You',src:urls['piece-'+k]})});
   else if(samp[role])s.push({kind:'sample',role:role,k:ks[0]||'',label:'You',src:ROLE_SAMPLE[role]});
   else if(!R1)s.push({kind:'sample',role:role,k:ks[0]||'',label:'You',src:SAMPLE,from:SAMPLE_AT[role]||0,len:SAMPLE_LEN});
   else s.push({kind:'slate',role:role,k:ks[0]||'',label:'You'})});
  if(haveClose)s.push({kind:'esther',label:'Esther',src:'/assets/esther/'+CLOSER+'.mp4'});
  s.push({kind:'end',label:'Share'});
  /* merge the step chips: Esther · You · Esther · Share */
  return s}

 function steps(){var h=[],last=null;seq.forEach(function(x,i){if(x.label===last&&x.kind!=='end'&&x.kind!=='esther'){h[h.length-1].i.push(i);return}last=x.label;h.push({t:x.label,i:[i]})});
  return h.map(function(g){var on=g.i.indexOf(at)>=0,done=g.i[g.i.length-1]<at;return '<span class="'+(on?'on':done?'done':'')+'">'+esc(g.t)+'</span>'}).join('')}

 function clearT(){clearTimeout(timer);clearInterval(slateT);timer=slateT=null}
 function stage(){return root&&root.querySelector('.sw-stage')}
 function paint(){if(!root)return;root.querySelector('.sw-steps').innerHTML=steps();root.dataset.step=String(at);root.dataset.kind=seq[at]?seq[at].kind:''}

 function play(i){if(!root)return;clearT();at=i;var x=seq[i];if(!x)return;paint();var st=stage();
  var keep=st.querySelector('video');Array.prototype.slice.call(st.children).forEach(function(c){if(c!==keep)c.remove()});
  if(x.kind==='end'||x.kind==='slate'){if(keep){keep.pause();keep.style.visibility='hidden'}}
  if(x.kind==='end')return end();
  if(x.kind==='slate')return slate(x);
  if(!vid){vid=document.createElement('video');vid.setAttribute('playsinline','');vid.playsInline=true;vid.preload='auto';st.appendChild(vid);
   vid.addEventListener('ended',next);vid.addEventListener('error',function(){if(vid.getAttribute('src'))next()});
   vid.addEventListener('timeupdate',function(){var y=seq[at];if(y&&y.kind==='sample'&&y.len&&vid.currentTime>=y.from+y.len)next()})}
  vid.style.visibility='visible';vid.dataset.src=x.src;
  var src=x.src;if(vid.getAttribute('src')!==src){vid.setAttribute('src',src);vid.load()}
  var go=function(){try{vid.currentTime=x.from||0}catch(e){}
   var p=vid.play();if(p&&p.catch)p.catch(function(){vid.muted=true;vid.play().catch(function(){});snd()})};
  if(vid.readyState>=1)go();else vid.addEventListener('loadedmetadata',function f(){vid.removeEventListener('loadedmetadata',f);if(seq[at]===x)go()});
  if(x.kind==='sample')st.insertAdjacentHTML('beforeend','<div class="sw-tag"><b>SAMPLE</b> · your '+esc(ROLE_NAME[x.role])+' clip plays here</div>'+(real()?'<button type="button" class="sw-next sw-recb" data-sw="rec">&#127909; Record yours</button>':''));
  else if(x.kind==='piece')st.insertAdjacentHTML('beforeend','<div class="sw-tag">Your '+esc(ROLE_NAME[x.role])+' clip</div>');
  st.insertAdjacentHTML('beforeend','<button type="button" class="sw-next" data-sw="next">Next &rsaquo;</button>');
  /* a stalled file never traps anyone: move on after a while */
  timer=setTimeout(function(){if(seq[at]===x&&vid&&vid.currentTime<0.1&&vid.paused&&!vid.muted)next()},12000)}

 function snd(){var st=stage();if(!st||st.querySelector('.sw-snd'))return;st.insertAdjacentHTML('beforeend','<button type="button" class="sw-snd" data-sw="snd">&#128266; Tap for sound</button>')}

 function slate(x){var st=stage(),nm=PIECE_TITLE[x.k]||x.k;
  st.insertAdjacentHTML('beforeend','<div class="sw-slate"><img src="'+esc(face())+'" alt=""><p>Your &ldquo;'+esc(nm)+'&rdquo; clip goes here. Record it in 30 seconds &rarr;</p><button type="button" class="sw-rec" data-sw="rec">&#127909; Record it now</button><div class="sw-bar"><i></i></div></div><button type="button" class="sw-next" data-sw="next">Next &rsaquo;</button>');
  var t0=Date.now(),bar=st.querySelector('.sw-bar i');slateT=setInterval(function(){var f=Math.min(1,(Date.now()-t0)/SLATE_MS);if(bar)bar.style.width=(f*100)+'%';if(f>=1&&seq[at]===x)next()},100)}

 function end(){var st=stage(),u=PAGE||'https://claimtract.com/cedric-moore/',t=SHARE_ASK+' '+u;
  st.insertAdjacentHTML('beforeend','<div class="sw-end"><img src="'+esc(face())+'" alt="'+esc(who())+'"><h3>'+esc(who())+'</h3><p>'+esc(SHARE_ASK)+'</p>'+
   '<div class="sw-rail"><a href="sms:?&amp;body='+encodeURIComponent(t)+'"><i>&#128172;</i>Text</a><a href="https://wa.me/?text='+encodeURIComponent(t)+'" target="_blank" rel="noopener"><i>&#128241;</i>WhatsApp</a><a href="https://www.facebook.com/sharer/sharer.php?u='+encodeURIComponent(u)+'" target="_blank" rel="noopener"><i>f</i>Facebook</a><button type="button" data-sw="copy"><i>&#128279;</i>Copy</button></div>'+
   '<div class="sw-row"><button type="button" data-sw="again">&#8634; Play again</button>'+(PAGE?'<button type="button" data-sw="page">The page they land on &rsaquo;</button>':'')+'</div></div>');
  tr('card_sandwich_done',{card:TYPE})}

 function next(){if(!root)return;if(at+1<seq.length)play(at+1)}

 function close(){clearT();if(vid){try{vid.pause();vid.removeAttribute('src');vid.load()}catch(e){}}vid=null;if(root)root.remove();root=null;seq=[];at=-1;if(onKey)removeEventListener('keydown',onKey);onKey=null}

 function open(type,page){if(!CARD_PIECES[type])return false;close();TYPE=type;PAGE=page||'';
  root=document.createElement('div');root.id='csw';root.setAttribute('role','dialog');root.setAttribute('aria-label','What your homeowner sees');
  root.innerHTML='<style>'+CSS+'</style><div class="sw-top"><div class="sw-steps"></div><button type="button" class="sw-x" data-sw="x" aria-label="Close">&times;</button></div><div class="sw-stage"></div>';
  (document.querySelector('.app')||document.body).appendChild(root);
  onKey=function(e){if(e.key==='Escape')close()};addEventListener('keydown',onKey);
  root.addEventListener('click',function(e){var b=e.target.closest('[data-sw]');if(!b)return;var a=b.dataset.sw;
   if(a==='x')return close();
   if(a==='next')return next();
   if(a==='snd'){b.remove();if(vid){vid.muted=false;vid.play().catch(function(){})}return}
   if(a==='again')return play(0);
   if(a==='rec'){close();if(window.ctIntroPieces)window.ctIntroPieces.open();return}
   if(a==='copy'){var t=SHARE_ASK+' '+(PAGE||'https://claimtract.com/cedric-moore/');try{navigator.clipboard.writeText(t).then(function(){if(typeof toast==='function')toast('Copied','Paste it anywhere.')})}catch(x){}return}
   if(a==='page'){var p=PAGE;close();var o=document.createElement('div');o.className='cvo';o.innerHTML='<iframe title="What your homeowner sees" allow="autoplay" src="'+esc(p)+'"></iframe><button class="cvx" aria-label="Back to Your viral engine">&lsaquo; Back</button>';(document.querySelector('.app')||document.body).appendChild(o);o.querySelector('.cvx').onclick=function(){o.remove()};return}});
  var m=CARD_PIECES[type],RL=['hello','visit','thanks'];
  Promise.all([exists('/assets/esther/'+m.opener+'.mp4'),pieceUrls(),exists('/assets/esther/'+CLOSER+'.mp4')].concat(RL.map(function(r){return exists(ROLE_SAMPLE[r])}))).then(function(r){if(!root||TYPE!==type)return;var samp={};RL.forEach(function(k,i){samp[k]=r[3+i]});seq=build(type,r[1],r[0],r[2],samp);play(0)});
  tr('card_preview',{card:type});return true}

 window.ctSandwich={open:open,close:close,line:line,MAP:CARD_PIECES,SHARE_ASK:SHARE_ASK,_seq:function(){return seq.map(function(x){return {kind:x.kind,k:(x.role?x.role+'/':'')+(x.k||''),src:x.src||''}})},ROLES:ROLE_PIECES,_at:function(){return at}};
})();
