/* Share ClaimTract with another adjuster (founder, Dec 11).
   The adjuster side: one row on the Share screen (bottom bar; Share lives only there) opens a sheet with an editable note and the link
   https://claimtract.com/free/app/?demo=1&ref=<CODE>&from=<first name>, sent through the phone's own share sheet, or copied.
   The Referrals card's Share button on Home opens the same sheet, so there is one way to invite an adjuster.
   The visitor side: the sample app opened with ref/from shows a welcome card first (inside the phone on laptops, full screen on phones):
   "<Name> invited you to look around ClaimTract", an invitation video slot (v=<YouTube id>, hidden if none), and "Look around",
   which closes it and starts the guided tour on laptops, or leaves them in the app on phones.
   The ref code is kept in localStorage (ct_ref) so every $1 trial link carries ?ref=CODE into /free/build/ (which sends referred_by).
   Founder rule (server, not here): a founder seat stays at no charge while 4 adjusters it referred stay on a paid plan. */
(function(){"use strict";
if(window.__ctInvite)return;window.__ctInvite=1;
var QS=new URLSearchParams(location.search),TOP=(function(){try{return window.top===window.self}catch(e){return false}})();
var DEMO=QS.has('demo')||!TOP;
function ls(k,v){try{if(v===undefined)return localStorage.getItem(k)||'';localStorage.setItem(k,v)}catch(e){return ''}}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function clean(s,n){return String(s||'').replace(/[^\wÀ-ɏ' .-]/g,'').trim().slice(0,n||40)}

/* ---------- the ref code travels with the visitor ---------- */
var REF=clean(QS.get('ref'),40).replace(/[^\w-]/g,'');if(REF)ls('ct_ref',REF);
var FROM=clean(QS.get('from'),30);if(FROM)ls('ct_ref_from',FROM);
function withRef(href){var r=ls('ct_ref');if(!r||!href)return href;try{var u=new URL(href,location.href);if(!/\/free\/build\/?$/.test(u.pathname)||u.searchParams.get('ref'))return href;u.searchParams.set('ref',r);return u.origin===location.origin?u.pathname+u.search+u.hash:u.href}catch(e){return href}}
document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[href]');if(!a)return;var h=a.getAttribute('href'),n=withRef(h);if(n!==h)a.setAttribute('href',n)},true);

var css=document.createElement('style');css.id='ct-invite-css';css.textContent=[
/* sharer sheet (same half sheet as the rest of the app) */
'.ctiv .b{max-height:86%}.ctiv .t{font-size:16px}',
'.ctiv label{display:block;margin:10px 0 4px;font:700 11px/1.2 Inter,system-ui;letter-spacing:.06em;color:#6B7080;text-transform:uppercase}',
'.ctiv textarea{display:block;width:100%;box-sizing:border-box;min-height:96px;resize:vertical;border:1px solid #D9D6CF;border-radius:12px;padding:10px 12px;font:15px/1.45 Inter,system-ui;color:#111;background:#FBFAF7}',
'.ctiv .lk{display:flex;align-items:center;gap:8px;min-width:0;border:1px solid #E3E0DA;border-radius:12px;padding:6px 6px 6px 12px;background:#fff}',
'.ctiv .lk span{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font:600 12.5px Inter,system-ui;color:#3A3F4A}',
'.ctiv .lk button{flex:none;min-height:36px;padding:0 12px;border-radius:10px;border:1px solid #E3E0DA;background:#F6F4EF;color:#111;font:800 12.5px Inter,system-ui;cursor:pointer}',
'.ctiv .two{flex-direction:column}.ctiv .go2{flex:none;width:100%}',
'.ctiv .fs{margin:12px 0 0;padding:9px 11px;border-radius:12px;background:#FFF8EA;border:1px solid #F0D49A;font-size:12.5px;line-height:1.45;color:#3A3F4A}',
/* visitor welcome card: fills the app (the phone on laptops, the screen on phones) */
'#ctinv{position:absolute;inset:0;z-index:700;display:flex;align-items:center;justify-content:center;padding:max(16px,env(safe-area-inset-top)) 16px max(16px,env(safe-area-inset-bottom));box-sizing:border-box;background:radial-gradient(120% 60% at 50% 0%,#1D2B45 0%,#0E1726 55%,#0A0F1A 100%);color:#fff;font-family:Inter,system-ui,sans-serif;overflow:auto;opacity:0;transition:opacity .25s}',
'#ctinv.in{opacity:1}',
'html.ctinv-up .dlv-pop{display:none!important}',
'#ctinv .cw{width:100%;max-width:360px;margin:auto;text-align:center}',
'#ctinv .cx{position:absolute;top:max(10px,env(safe-area-inset-top));right:10px;width:40px;height:40px;padding:0;border:0;border-radius:50%;background:rgba(255,255,255,.12);color:#fff;font:400 24px/1 Inter,system-ui;cursor:pointer;display:grid;place-items:center}',
'#ctinv .cav{width:76px;height:76px;margin:0 auto 12px;border-radius:50%;display:grid;place-items:center;background:#F5A524;color:#111;font:800 32px/1 Inter,system-ui;box-shadow:0 0 0 4px rgba(245,165,36,.22);background-size:cover;background-position:center}',
'#ctinv .civk{margin:0 auto 6px;text-align:center;font:700 11px/1.2 Inter,system-ui;letter-spacing:.12em;color:#F5C451;text-transform:uppercase}',
'#ctinv h2{margin:0 0 10px;font:800 23px/1.2 Inter,system-ui;letter-spacing:-.3px;overflow-wrap:anywhere}',
'#ctinv .cn::before{content:attr(data-n)}',
'#ctinv p{margin:0 auto 14px;max-width:320px;font-size:14.5px;line-height:1.5;color:#C9D1DC}',
'#ctinv p.cw2{margin-top:-6px;font-size:13px;color:#8E97A6}',
'#ctinv .cv{position:relative;width:100%;aspect-ratio:16/9;margin:0 0 14px;border-radius:14px;overflow:hidden;background:#000}',
'#ctinv .cv iframe{position:absolute;inset:0;width:100%;height:100%;border:0}',
'#ctinv .cg{display:block;width:100%;min-height:50px;border:0;border-radius:14px;background:#F5A524;color:#111;font:800 16px Inter,system-ui;cursor:pointer}',
'#ctinv .cs{display:block;margin:10px auto 0;font-size:12px;color:#8E97A6}',
'@media (max-height:560px){#ctinv .cav{width:56px;height:56px;font-size:24px;margin-bottom:8px}#ctinv h2{font-size:20px}}'
].join('');(document.head||document.documentElement).appendChild(css);

/* ---------- the sharer ---------- */
function st(){try{return (window.__ct&&window.__ct.state())||{}}catch(e){return {}}}
function me(){var s=st();return s.R&&s.ME?s.ME:null}
function firstName(){var M=me();if(!M)return 'Cedric';var n='';try{n=window.__ct.fullName()}catch(e){}return clean((n||'').split(/\s+/)[0],30)}
function refCode(){var M=me();if(!M)return 'cedric';
 var a=M.adjuster||{},code=a.referral_code||M.referral_code||(M.page&&M.page.slug)||a.id||'';
 /* stand-in until the server issues and tracks a real referral code per adjuster: the page slug, which never changes */
 return String(code).toLowerCase().replace(/[^a-z0-9-]/g,'').slice(0,40)}
function inviteLink(){var p='?demo=1&ref='+encodeURIComponent(refCode())+'&from='+encodeURIComponent(firstName());return 'https://claimtract.com/free/app/'+p}
function defaultMsg(){return "I've been using ClaimTract to get found by homeowners. Take a look at the whole system, it's set up with sample data so you can tap through everything. — "+firstName()}
function toast(a,b){try{window.__ct.toast(a,b)}catch(e){}}
function track(k,d){try{if(typeof window.track==='function')window.track(k,d||{})}catch(e){}}
function copy(t,done){function ok(){done&&done(true)}
 try{if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(t).then(ok,function(){fb()});return}}catch(e){}fb();
 function fb(){var ta=document.createElement('textarea');ta.value=t;ta.style.cssText='position:fixed;opacity:0;top:0;left:0';document.body.appendChild(ta);ta.select();var r=false;try{r=document.execCommand('copy')}catch(e){}ta.remove();if(r)ok();else{try{prompt('Copy this:',t)}catch(e){}ok()}}}

function openSheet(){if(document.querySelector('.ctiv'))return;
 var link=inviteLink(),canShare=!!navigator.share,o=document.createElement('div');o.className='ssh ctiv';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');o.setAttribute('aria-label','Share ClaimTract with another adjuster');
 o.innerHTML='<div class="b"><i class="g"></i><button class="ssx" type="button" aria-label="Close">&times;</button>'+
  '<b class="t">Share ClaimTract with another adjuster</b>'+
  '<p>They open the whole system, set up with sample data, with a welcome note from you first. Nothing of yours goes with it.</p>'+
  '<label for="ctivm">Your message</label><textarea id="ctivm" rows="4">'+esc(defaultMsg())+'</textarea>'+
  '<label>Your link</label><div class="lk"><span>'+esc(link.replace(/^https:\/\//,''))+'</span><button type="button" data-iv="copylink">Copy link</button></div>'+
  '<div class="two">'+(canShare?'<button class="go2 sx" type="button" data-iv="share">Share</button>':'')+'<button class="go2'+(canShare?'':' sx')+'" type="button" data-iv="copyall">Copy message and link</button></div>'+
  '<div class="fs">Founders: 4 paying adjusters you invited cover your seat. Every one past 4 earns you money.</div></div>';
 (document.getElementById('app')||document.body).appendChild(o);requestAnimationFrame(function(){o.classList.add('in')});
 function cl(){o.classList.remove('in');setTimeout(function(){o.remove()},250)}
 function msg(){return (o.querySelector('#ctivm').value||'').trim()}
 o.addEventListener('click',function(e){if(e.target===o){cl();return}
  var b=e.target.closest('[data-iv]');if(!b)return;var k=b.dataset.iv;
  if(k==='copylink'){copy(link,function(){b.textContent='Copied';setTimeout(function(){b.textContent='Copy link'},2000)});track('adjuster_invite',{channel:'copy_link'});return}
  if(k==='copyall'){copy(msg()+'\n'+link,function(){b.textContent='Copied';toast('Copied','Paste it into a text or email to the adjuster.');setTimeout(function(){b.textContent='Copy message and link'},2000)});track('adjuster_invite',{channel:'copy_all'});return}
  if(k==='share'){navigator.share({title:'ClaimTract',text:msg(),url:link}).then(function(){track('adjuster_invite',{channel:'share'})}).catch(function(x){if(x&&x.name==='AbortError')return;copy(msg()+'\n'+link,function(){toast('Copied','Paste it into a text or email to the adjuster.')})})}});
 track('adjuster_invite_open',{})}
window.ctInviteAdjuster=openSheet;

/* the row, on the Share screen only */
function svg(d,s){return '<svg width="'+s+'" height="'+s+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+d+'</svg>'}
function rowHtml(){var icn='<span class="ic">'+svg('<circle cx="9" cy="8" r="4"/><path d="M2 21a7 7 0 0 1 14 0"/><path d="M19 8v6M16 11h6"/>',15)+'</span>',ch=svg('<path d="M9 6l6 6-6 6"/>',14);
 return '<div class="card row ctiv-row" data-ctinv="1" data-built="share-claimtract-with-an-adjuster" role="button" tabindex="0" style="margin-top:10px;border-radius:16px">'+icn+'<div><b>Share ClaimTract with another adjuster</b><small>The whole system with sample data, and a note from you</small></div>'+ch+'</div>'}
function wrap(){var C=window.__ct;if(!C||!C.V||!C.V.share)return false;if(C.V.share.__iv)return true;var o=C.V.share;
 C.V.share=function(){var h=o.apply(this,arguments),i=h.lastIndexOf('<div class="note');if(i<0){var j=h.indexOf('<div class="scr">');if(j<0)return h;i=j+17}return h.slice(0,i)+rowHtml()+h.slice(i)};C.V.share.__iv=1;
 try{if(C.cur&&C.cur()==='share')C.render('share')}catch(e){}return true}
(function tryWrap(n){if(!wrap()&&n<80)setTimeout(function(){tryWrap(n+1)},150)})(0);
/* capture on window so it runs before the document-level handlers (the Referrals card's own Share button included) */
window.addEventListener('click',function(e){var t=e.target.closest&&e.target.closest('[data-ctinv],[data-act="refshare"]');if(!t)return;e.preventDefault();e.stopPropagation();openSheet()},true);
window.addEventListener('keydown',function(e){if(e.key!=='Enter'&&e.key!==' ')return;var t=e.target.closest&&e.target.closest('[data-ctinv]');if(!t)return;e.preventDefault();openSheet()},true);

/* ---------- the visitor: welcome card ---------- */
function ytId(v){var m=String(v||'').match(/(?:youtu\.be\/|[?&]v=|shorts\/|embed\/|live\/)([A-Za-z0-9_-]{11})/);if(m)return m[1];return /^[A-Za-z0-9_-]{11}$/.test(v||'')?v:''}
function welcome(){if(!DEMO||!TOP||!(FROM||REF))return;try{if(sessionStorage.getItem('ct_inv_seen')===(REF+'|'+FROM))return}catch(e){}
 var app=document.getElementById('app');if(!app){setTimeout(welcome,150);return}
 var name=FROM||'An adjuster',vid=ytId(QS.get('v')),o=document.createElement('div');o.id='ctinv';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');o.setAttribute('aria-labelledby','ctinvh');
 o.innerHTML='<button class="cx" type="button" aria-label="Close">&times;</button><div class="cw">'+
  '<div class="cav" aria-hidden="true">'+esc(name.charAt(0).toUpperCase())+'</div>'+
  '<p class="civk">An invitation</p>'+
  '<h2 id="ctinvh" aria-label="'+esc(name)+' invited you to look around ClaimTract"><span class="cn" data-n="'+esc(name)+'"></span> invited you to look around ClaimTract</h2>'+
  (vid?'<div class="cv"><iframe src="https://www.youtube-nocookie.com/embed/'+vid+'?rel=0&playsinline=1" title="A note from '+esc(name)+'" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe></div>':'')+
  '<p>This is the whole system public adjusters use to get found by homeowners. It\'s set up with sample data, so tap through everything.</p>'+
  '<p class="cw2"><span class="cn" data-n="'+esc(name)+'"></span> will see that you stopped by.</p>'+
  '<button class="cg" type="button">Look around</button>'+
  '<small class="cs">No sign-up needed to look around.</small></div>';
 document.documentElement.classList.add('ctinv-up');app.appendChild(o);requestAnimationFrame(function(){o.classList.add('in')});setTimeout(function(){try{o.querySelector('.cg').focus({preventScroll:true})}catch(e){}},300);
 track('adjuster_invite_landed',{ref:REF});
 function close(start){try{sessionStorage.setItem('ct_inv_seen',REF+'|'+FROM)}catch(e){}o.classList.remove('in');setTimeout(function(){o.remove()},250);
  document.documentElement.classList.remove('ctinv-up');if(!start)return;report('looked');
  /* their tap is the tap the logo waits for: lift it the way the tour does, then start the tour on laptops */
  try{var tg=document.getElementById('tapgo');if(tg)tg.click()}catch(e){}
  try{var sp=document.getElementById('spl');if(sp&&!sp.classList.contains('off')){if(sp.classList.contains('tap')&&typeof window.ctSplashTap==='function'){sp.classList.remove('tap');window.ctSplashTap()}else if(typeof window.ctSplashEnd==='function')window.ctSplashEnd()}}catch(e){}
  if(matchMedia('(min-width:760px)').matches&&window.ctDeskTour&&window.ctDeskTour.go){try{window.ctDeskTour.go(0)}catch(e){}}}
 o.querySelector('.cx').addEventListener('click',function(e){e.stopPropagation();close(false)});
 o.querySelector('.cg').addEventListener('click',function(e){e.stopPropagation();close(true)});
 o.addEventListener('pointerdown',function(e){e.stopPropagation()});
 document.addEventListener('keydown',function k(e){if(e.key==='Escape'&&o.parentNode){document.removeEventListener('keydown',k);close(false)}})}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',welcome);else welcome();

/* ---------- milestones the sharer sees (never which screens): POST /api/invites/event {ref, milestone, tour_max?} ----------
   opened: the invite link loads (once per visit). looked: "Look around", then tour_max as the guided tour goes further (at most every 15 s).
   trial: they tap a $1 trial link (the trial builder also reports it when it opens with a ref). Silent if the endpoint isn't there yet. */
var IREF=DEMO&&TOP?(REF||(QS.has('demo')?ls('ct_ref'):'')):'';
function report(m,x){if(!IREF)return;var b={ref:IREF,milestone:m};if(x!=null)b.tour_max=x;
 try{fetch('/api/invites/event',{method:'POST',credentials:'same-origin',keepalive:true,headers:{'Content-Type':'application/json','X-CT-App':'1'},body:JSON.stringify(b)}).catch(function(){})}catch(e){}}
if(IREF&&REF){var ok=true;try{ok=sessionStorage.getItem('ct_inv_open')!==REF;sessionStorage.setItem('ct_inv_open',REF)}catch(e){}if(ok)report('opened')}
if(IREF){var tMax=0,tSent=0,tAt=0;setInterval(function(){var t=window.ctDeskTour;if(!t||!t.state)return;var s=t.state();if(!s||!s.on||!s.ready)return;var n=(s.i|0)+1;if(n>tMax)tMax=n;
  if(tMax>tSent&&tMax>1&&Date.now()-tAt>15000){tSent=tMax;tAt=Date.now();report('looked',tMax)}},2000);
 addEventListener('pagehide',function(){if(tMax>tSent&&tMax>1){tSent=tMax;report('looked',tMax)}});
 document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[href]');if(a&&/\/free\/build\/?(\?|#|$)/.test(a.getAttribute('href')||''))report('trial')},true)}

/* ---------- the sharer: "People you invited", under the Home referrals card (one place) ---------- */
var TOUR_N=94,MS={sent:[0,'Sent'],opened:[1,'Opened'],looked:[2,'Looked around'],trial:[3,'Started $1 trial'],paying:[4,'Paying']};
function ago(d){return new Date(Date.now()-d*864e5).toISOString()}
var SAMPLE=[{id:'s1',name:'Dana Ruiz',sent_at:ago(19),milestone:'paying'},{id:'s2',name:'Chris Lee',sent_at:ago(6),milestone:'trial'},{id:'s3',sent_at:ago(2),milestone:'looked',tour_max:41},{id:'s4',name:'Pat Owens',sent_at:ago(1),milestone:'opened'}];
var INV=null,INVreq=false,EARN='';
function load(){if(INVreq)return;INVreq=true;if(!me()){INV=SAMPLE;paint();return}
 fetch('/api/invites',{credentials:'same-origin',headers:{'Accept':'application/json'}}).then(function(r){return r.ok?r.json():null}).then(function(j){var a=Array.isArray(j)?j:(j&&(j.invites||j.items))||[];EARN=(j&&!Array.isArray(j)&&j.earning_label)||'';INV=a.filter(function(x){return x&&MS[x.milestone]});paint()}).catch(function(){INV=[];paint()})}
function when(t){var d=new Date(t);if(isNaN(d))return '';return d.toLocaleDateString('en-US',{month:'short',day:'numeric'})}
function status(x){var m=MS[x.milestone]||MS.sent;return x.milestone==='looked'&&x.tour_max?m[1]+' \u00b7 '+Math.min(x.tour_max,TOUR_N)+' of '+TOUR_N:m[1]}
function listHtml(){var a=INV||[],paid=a.filter(function(x){return x.milestone==='paying'}).length,pct=Math.min(100,paid/4*100),more=paid-4;
 var rows=a.length?a.slice().sort(function(p,q){return (MS[q.milestone][0]-MS[p.milestone][0])||(new Date(q.sent_at)-new Date(p.sent_at))}).map(function(x){var nm=x.name||'Someone',m=x.milestone,pay=m==='paying';
   return '<div class="ivr"><span class="iva'+(pay?' on':'')+'" aria-hidden="true">'+esc(nm.charAt(0).toUpperCase())+'</span><div class="ivt"><b>'+esc(nm)+'</b><small><em class="ivs ivs-'+m+'">'+esc(status(x))+'</em> \u00b7 '+esc(when(x.sent_at))+'</small></div>'+
    (pay?'<span class="ivok" aria-label="Counts toward your 4">\u2713</span>':'<button type="button" class="ivn" data-ivn="'+esc(x.id)+'">Nudge</button>')+'</div>'}).join(''):'<p class="ive">No one yet. Tap Share above and send ClaimTract to an adjuster you know.</p>';
 return '<div class="ivh"><b>People you invited</b><span>'+paid+' paying</span></div><div class="ivb'+(paid>=4?' full':'')+'" role="progressbar" aria-valuemin="0" aria-valuemax="4" aria-valuenow="'+Math.min(paid,4)+'" aria-label="'+paid+' paying. 4 paying covers your seat"><i style="width:'+pct+'%"></i><u aria-hidden="true">4</u></div><small class="ivf">'+(paid<4?'4 paying covers your seat. '+(4-paid)+' to go.':more>0?'Your seat is covered. '+more+' more '+(more===1?'is':'are')+' earning you money'+(EARN?' ('+esc(EARN)+')':'')+'.':'4 paying covers your seat. Yours is covered.')+'</small>'+rows}
function paint(){var cs=document.querySelectorAll('.ctrf');for(var i=0;i<cs.length;i++){var c=cs[i],n=c.nextElementSibling;if(!n||!n.classList.contains('ctivt')){n=document.createElement('div');n.className='card ctivt';c.parentNode.insertBefore(n,c.nextSibling)}
  if(INV==null){load();n.innerHTML='<div class="ivh"><b>People you invited</b></div>';continue}var h=listHtml();if(n.__h!==h){n.__h=h;n.innerHTML=h}}}
new MutationObserver(function(){if(document.querySelector('.ctrf'))paint()}).observe(document.documentElement,{childList:true,subtree:true});
var css2=document.createElement('style');css2.textContent=[
'.ctivt{margin-top:6px;padding:10px 12px}',
'.ctivt .ivh{display:flex;align-items:baseline;justify-content:space-between;gap:8px}.ctivt .ivh b{font-size:14px}.ctivt .ivh span{font:800 13px Inter,system-ui;color:var(--go,#F5A524);white-space:nowrap}',
'.ctivt .ivb{position:relative;height:6px;border-radius:3px;background:rgba(127,127,127,.22);margin:7px 0 4px}.ctivt .ivb i{display:block;height:100%;background:var(--go,#F5A524);border-radius:3px}.ctivt .ivb.full i{background:#30A46C}',
'.ctivt .ivb u{position:absolute;right:-1px;top:50%;transform:translateY(-50%);width:16px;height:16px;border-radius:50%;display:grid;place-items:center;text-decoration:none;font:800 9.5px/1 Inter,system-ui;background:rgba(127,127,127,.35);color:#fff}.ctivt .ivb.full u{background:#30A46C}',
'.ctivt .ivf{display:block;font-size:12.5px;color:var(--mu,#8A8F99);margin-bottom:4px}',
'.ctivt .ivr{display:flex;align-items:center;gap:9px;padding:7px 0;border-top:1px solid rgba(127,127,127,.16)}',
'.ctivt .iva{flex:none;width:30px;height:30px;border-radius:50%;display:grid;place-items:center;background:rgba(127,127,127,.2);font:800 13px Inter,system-ui}.ctivt .iva.on{background:#30A46C;color:#fff}',
'.ctivt .ivt{flex:1;min-width:0}.ctivt .ivt b{display:block;font-size:13.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
'.ctivt .ivt small{display:block;font-size:12.5px;line-height:1.35;color:var(--mu,#8A8F99)}',
'.ctivt .ivs{font-style:normal;font-weight:700}.ctivt .ivs-paying{color:#30A46C}.ctivt .ivs-trial,.ctivt .ivs-looked{color:var(--go,#D98E04)}',
'.ctivt .ivn{flex:none;min-height:36px;min-width:64px;padding:0 10px;border-radius:10px;border:1px solid rgba(127,127,127,.35);background:transparent;color:inherit;font:800 12.5px Inter,system-ui;cursor:pointer}',
'.ctivt .ivok{flex:none;width:36px;height:36px;display:grid;place-items:center;color:#30A46C;font:800 16px Inter}',
'.ctivt .ive{margin:6px 0 2px;font-size:13px;color:var(--mu,#8A8F99)}'].join('');document.head.appendChild(css2);

/* One referrals list (founder, Dec 11): the Referrals screen's "Who signed up" list and its earnings card ($75, cash or credit, Stripe payouts)
   are gone; "People you invited" under the Home referrals card is the only list. Earnings show only inside its "earning you money" line,
   and only when the server sends earning_label. Payouts come after launch. */
function trimEarn(h){function cut(a,b){var i=h.indexOf(a);if(i<0)return;var j=b?h.indexOf(b,i):-1;if(b&&j<0)return;h=h.slice(0,i)+(b?h.slice(j):h.slice(i+a.length))}
 cut('<div class="card" style="padding:14px 13px;text-align:center"><small style="color:#A9AEB7;font-size:11px">You earned this month','<div class="card" style="margin-top:10px;padding:11px 12px;border:1px solid #2c4a37');
 cut('<p class="lb">Who signed up</p>','<div class="note gold">');
 h=h.replace(/<small[^>]*>Stripe handles your bank details[^<]*<\/small>/,'');return h}
(function tw(n){var C=window.__ct;if(C&&C.V&&C.V.earn){if(!C.V.earn.__iv){var o=C.V.earn;C.V.earn=function(){return trimEarn(o.apply(this,arguments))};C.V.earn.__iv=1}return}if(n<80)setTimeout(function(){tw(n+1)},150)})(0);

/* Nudge: a ready text from the sharer, editable, then the phone's share sheet or copy */
function nudgeText(x){var hi=x.name?'Hi '+x.name.split(/\s+/)[0]+', ':'';var t=x.milestone==='looked'?'Saw you looked around ClaimTract. Want me to show you how I use it?':x.milestone==='trial'?'How\'s your trial going? Happy to show you how I use it.':'Did you get a chance to look around ClaimTract?';
 return hi?hi+t.charAt(0).toLowerCase()+t.slice(1):t}
function nudge(x){if(document.querySelector('.ctiv'))return;var canShare=!!navigator.share,o=document.createElement('div');o.className='ssh ctiv';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');o.setAttribute('aria-label','Nudge '+(x.name||'them'));
 o.innerHTML='<div class="b"><i class="g"></i><button class="ssx" type="button" aria-label="Close">&times;</button><b class="t">Nudge '+esc(x.name||'them')+'</b><p>'+esc(status(x))+'. Make it sound like you, then send it.</p>'+
  '<label for="ctivn">Your text</label><textarea id="ctivn" rows="3">'+esc(nudgeText(x))+'</textarea>'+
  '<div class="two">'+(canShare?'<button class="go2 sx" type="button" data-nv="share">Send it</button>':'')+'<button class="go2'+(canShare?'':' sx')+'" type="button" data-nv="copy">Copy text</button></div></div>';
 (document.getElementById('app')||document.body).appendChild(o);requestAnimationFrame(function(){o.classList.add('in')});
 function cl(){o.classList.remove('in');setTimeout(function(){o.remove()},250)}
 function txt(){return (o.querySelector('#ctivn').value||'').trim()}
 o.addEventListener('click',function(e){if(e.target===o){cl();return}var b=e.target.closest('[data-nv]');if(!b)return;
  if(b.dataset.nv==='copy'){copy(txt(),function(){b.textContent='Copied';toast('Copied','Paste it into your text to them.');setTimeout(function(){b.textContent='Copy text'},2000)});track('invite_nudge',{channel:'copy'});return}
  navigator.share({text:txt()}).then(function(){track('invite_nudge',{channel:'share'});cl()}).catch(function(z){if(z&&z.name==='AbortError')return;copy(txt(),function(){toast('Copied','Paste it into your text to them.')})})})}
window.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-ivn]');if(!b)return;e.preventDefault();e.stopPropagation();var id=b.dataset.ivn,x=(INV||[]).filter(function(y){return String(y.id)===id})[0];if(x)nudge(x)},true);
})();
