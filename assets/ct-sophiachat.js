/* Sophia's office (founder, Dec 10): for a paid adjuster the Sophia button opens Sophia's office, a full-screen chat with Sophia, the writer.
   Her number one job is getting the adjuster's content out so they get found; this is also where the adjuster brings her a question,
   a concern or something to flag. Freemium is unchanged (the Sophia button plays her walkthrough).
   Talks to the back-office Sofia service Atlas installed:
     POST /api/app/sofia/chat     {message, session[, qid]} -> {ok, reply}
     GET  /api/app/sofia/question?id=<qid> -> {ok, text, claim}
   Dec 10 (founder): every visit is a FRESH chat. No history is loaded; the office opens with the pinned strip, a short greeting and three
   starter chips, and every POST carries a session id made when the office opens, so the server can tell visits apart.
   Sophia can call the adjuster in with a question: ?office=q&qid=<id> on app open, or window.ctSophiaOffice({qid}). Her question is the
   first bubble and the reply carries the qid. If the question can't be fetched, the office opens fresh. Sample: ?office=q shows one sample question.
   503 (service off) or missing: the box hides and a plain line says Sophia will answer once the Pro account is set up; the pinned strip stays.
   Pinned strip: Pages waiting for your OK (the existing approval sheet), Your claims (the Claim Engine), Became an article (live pages).
   Voice notes and photos: there is no office upload endpoint yet, so both buttons say "Coming to the office tonight" (never a dead button).
   Sample (the Cedric Moore phone, ?demo=1 or inside the /free frame): a short scripted conversation, marked SAMPLE.
   Dec 11 (founder): HARVEST listening mode, opened from a Seed of inspiration (window.ctSophiaOffice({seed})). The office opens with one
   bubble from Sophia ("Tell me about your experience with this." + the seed title) and the listening wave in place of the message box.
   The adjuster talks as long as they want; Done (or saying "I'm done") ends it. The phone turns speech into words (Web Speech); the words go
   to Sophia through the same chat route with the seed: {message:'Seed of inspiration: "<title>"\n\n<words>', session, seed}. Over 1000
   characters it goes in parts in the same session; only her last answer shows. X throws it away. No mic, or no speech-to-text on this
   phone: the message box opens with the seed attached, so they can type it. Drafts still wait for the adjuster's OK (server side, unchanged).
   Sample: the wave moves on its own, no mic is asked for, nothing is sent.
   Dec 11 (founder): talking to Sophia is a crown jewel. In the sample, only a verified public adjuster (window.ctPA, index.html) can use the
   office. Anyone else still sees the room and the scripted sample, but typing, the mic, a photo, a starter chip, Done or Send shows a lock note
   ("Sophia works for licensed public adjusters...") with "Verify my license" (window.ctVerify) and "Not now". Real accounts are always open. */
(function(){
'use strict';
function C(){return window.__ct||null}
function st(){try{return C().state()||{}}catch(e){return {}}}
function real(){var s=st();return !!(s.R&&s.ME)&&!/[?&]demo=/.test(location.search)}
function first(){var M=st().ME,p=M&&M.profile;var n=(p&&(p.first_name||String(p.name||'').split(' ')[0]))||(M&&M.adjuster&&String(M.adjuster.name||'').split(' ')[0])||'';return n||(real()?'':'Cedric')}
function toast(a,b){try{C().toast(a,b||'')}catch(e){}}
var OFF='Sophia will answer here once your Pro account is set up.';
var SOON='Coming to the office tonight';

var css=document.createElement('style');css.id='ctsc-css';css.textContent=
'.ctsc{position:relative;isolation:isolate;flex:1;min-height:0;display:flex;flex-direction:column;background:#0B0F14;color:#111;font-family:Inter,system-ui,sans-serif}'+
'.ctsc *{box-sizing:border-box}'+
/* Dec 10 (founder): Sophia's office backdrop, a silent looping video of Sophia with floating contact bubbles. Behind everything, never takes a tap. */
'.ctsc-bg{position:absolute;inset:0;z-index:0;pointer-events:none;overflow:hidden;background:#0B0F14 url(/assets/sophia/office-bg.jpg) center/cover no-repeat}'+
'.ctsc-bg video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;pointer-events:none}'+
'.ctsc-bg:after{content:"";position:absolute;inset:0;background:linear-gradient(rgba(11,15,20,.55),rgba(11,15,20,.80))}'+
'@media (prefers-reduced-motion:reduce){.ctsc-bg video{display:none}}'+
'.ctsc>:not(.ctsc-bg){position:relative;z-index:1}'+
'.ctsc-h{display:flex;align-items:center;gap:8px;padding:6px 10px 6px 4px;padding-top:max(34px,calc(env(safe-area-inset-top,0px) + 6px));background:#fff;border-bottom:1px solid #e5e5e5;flex:none}'+
'.ctsc-bk{width:44px;height:44px;flex:none;display:flex;align-items:center;justify-content:center;border:0;background:none;border-radius:12px;cursor:pointer;color:#111;padding:0}'+
'.ctsc-bk svg{width:24px;height:24px;stroke:currentColor;fill:none;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round}.ctsc-bk:active{background:#f0f0f0}'+
'.ctsc-h img{width:40px;height:40px;border-radius:10px;object-fit:cover;object-position:50% 30%;flex:none}'+
'.ctsc-h .t{flex:1;min-width:0}.ctsc-h b{display:block;font-size:16px;color:#111;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.ctsc-h small{display:block;font-size:13px;color:#666}'+
'.ctsc-smp{flex:none;font:800 11px/1 Inter,system-ui;letter-spacing:.08em;color:#7A4B00;background:#FFE7B0;border-radius:6px;padding:5px 7px}'+
'.ctsc-s{display:flex;gap:6px;overflow-x:auto;overflow-y:hidden;padding:6px 8px;background:#fff;border-bottom:1px solid #e5e5e5;scrollbar-width:none;flex:none;-webkit-overflow-scrolling:touch}.ctsc-s::-webkit-scrollbar{display:none}'+
'.ctsc-p{flex:none;display:flex;align-items:center;gap:7px;min-height:44px;max-width:250px;padding:5px 10px 5px 8px;border:1px solid #F0DDB0;border-radius:12px;background:#FFF8E6;color:#111;text-align:left;cursor:pointer;font-family:inherit}'+
'.ctsc-p svg{flex:none;width:18px;height:18px;stroke:#9A6200;fill:none;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}'+
'.ctsc-p span{min-width:0;display:block}.ctsc-p b{display:block;font-size:13px;line-height:1.2;color:#111;white-space:nowrap}.ctsc-p small{display:block;font-size:13px;line-height:1.25;color:#6B5A2E;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:190px}'+
'.ctsc-p em{flex:none;min-width:22px;height:22px;padding:0 6px;border-radius:11px;background:#E5484D;color:#fff;font:700 13px/22px Inter,system-ui;text-align:center;font-style:normal}.ctsc-p em:empty{display:none}'+
'.ctsc-m{flex:1;min-height:0;overflow-y:auto;overflow-x:hidden;padding:10px;display:flex;flex-direction:column;gap:6px;scrollbar-width:none}.ctsc-m>*{flex-shrink:0}'+
'.ctsc-b{max-width:min(84%,560px);padding:7px 10px;border-radius:10px;font-size:14px;line-height:1.4;background:#fff;color:#111;align-self:flex-start;box-shadow:0 1px 3px rgba(0,0,0,.35);white-space:pre-wrap;overflow-wrap:anywhere}'+
'.ctsc-b.me{background:#D9FDD3;align-self:flex-end}.ctsc-b.tip{background:#FFF6D6}.ctsc-b.ty{color:#555;font-style:italic}'+
'.ctsc-b img{display:block;width:220px;max-width:100%;aspect-ratio:4/3;object-fit:cover;border-radius:7px;margin:-3px -6px 5px}'+
'.ctsc-sys{align-self:center;max-width:90%;padding:4px 10px;border-radius:8px;background:#FFE7B0;color:#5A3A00;font:600 13px/1.35 Inter,system-ui;text-align:center}'+
'.ctsc-go{display:inline-flex;align-items:center;margin-top:6px;min-height:44px;padding:0 14px;border:0;border-radius:22px;background:#F5A524;color:#111;font:700 13px Inter,system-ui;cursor:pointer;white-space:normal}'+
'.ctsc-k{display:flex;flex-wrap:wrap;gap:6px;padding:6px 8px 0;background:transparent;flex:none}.ctsc-k[hidden]{display:none!important}'+
'.ctsc-k button{min-height:44px;padding:0 13px;border:1px solid #d6d1c8;border-radius:22px;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.35);color:#111;font:600 13px Inter,system-ui;cursor:pointer}'+
'.ctsc-f{display:flex;align-items:center;gap:4px;padding:6px 6px;padding-bottom:max(6px,env(safe-area-inset-bottom,0px));background:#F0F0F0;flex:none}.ctsc-f[hidden],.ctsc-off[hidden]{display:none!important}'+
'.ctsc-f input{flex:1;min-width:0;height:44px;border:0;border-radius:22px;padding:0 14px;font:500 16px Inter,system-ui;background:#fff;color:#111}'+
'.ctsc-i{width:44px;height:44px;flex:none;display:flex;align-items:center;justify-content:center;border:0;border-radius:50%;background:none;color:#444;cursor:pointer;padding:0}'+
'.ctsc-i svg{width:22px;height:22px;stroke:currentColor;fill:none;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}'+
'.ctsc-i.snd{background:#111;color:#fff}.ctsc-i.snd svg{fill:currentColor;stroke:none}.ctsc-i:disabled{opacity:.45}'+
'.ctsc-f .snd,.ctsc-f.typing .mic{display:none}.ctsc-f.typing .snd{display:flex}'+
'body:has(.view [data-ctsc]) .dlv-pop.mini{display:none!important}body:has(.view [data-ctsc]) #wr{top:auto!important;bottom:calc(env(safe-area-inset-bottom,0px) + 72px)!important}'+ /* same as an open Messages thread: the floating pop-out button would sit on the send button */
/* Harvest: listening bar replaces the message box */
'.ctsc-hv{display:flex;align-items:center;gap:6px;padding:6px 6px;padding-bottom:max(6px,env(safe-area-inset-bottom,0px));background:#F0F0F0;flex:none}.ctsc-hv[hidden]{display:none!important}'+
'.ctsc-s[hidden]{display:none!important}.ctsc-hv .w{flex:1;min-width:0;display:flex;flex-direction:column;justify-content:center;height:48px;background:#111;border-radius:24px;padding:0 12px;overflow:hidden}'+
'.ctsc-hv canvas{display:block;width:100%;height:26px}'+
'.ctsc-hv .w small{display:block;color:#bbb;font:500 11px/1.2 Inter,system-ui;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'+
'.ctsc-hv .x{width:44px;height:44px;flex:none;border:0;border-radius:50%;background:#fff;color:#333;font:400 24px/44px Inter,system-ui;cursor:pointer;padding:0}'+
'.ctsc-hv .dn{flex:none;min-height:44px;padding:0 18px;border:0;border-radius:22px;background:#F5A524;color:#111;font:800 14px Inter,system-ui;cursor:pointer}'+
'.ctsc-b .sd{display:block;margin-top:5px;padding:6px 8px;border-left:3px solid #F5A524;background:#FFF8E6;border-radius:6px;font-weight:700;font-size:13px;line-height:1.35}'+
'.ctsc-seedtag{display:flex;align-items:center;gap:6px;padding:4px 10px;background:#FFF8E6;border-top:1px solid #F0DDB0;font:600 12px/1.3 Inter,system-ui;color:#6B5A2E;flex:none}.ctsc-seedtag[hidden]{display:none!important}.ctsc-seedtag span{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.ctsc-seedtag button{flex:none;width:32px;height:32px;border:0;background:none;font:400 20px/32px Inter;color:#6B5A2E;cursor:pointer;padding:0}'+
'body:has(.ctsc-lk) #wr,body:has(.ctsc-lk) .dlv-pop{display:none!important}'+
'.ctsc>.ctsc-lk{position:absolute;inset:0;z-index:20;display:flex;align-items:flex-end;background:rgba(0,0,0,.5);padding:10px;padding-bottom:max(10px,env(safe-area-inset-bottom,0px))}'+
'.ctsc-lk .c{position:relative;width:100%;max-width:520px;margin:0 auto;background:#fff;color:#111;border-radius:18px;padding:16px 14px 12px;text-align:center;box-shadow:0 12px 34px rgba(0,0,0,.4)}'+
'.ctsc-lk .c>svg{width:28px;height:28px;stroke:#9A6200;fill:none;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;display:block;margin:0 auto 6px}'+
'.ctsc-lk p{margin:0 30px 12px;font:600 14px/1.4 Inter,system-ui;color:#2A2D33}'+
'.ctsc-lk .v{width:100%;min-height:46px;border:0;border-radius:23px;background:#F5A524;color:#111;font:800 15px Inter,system-ui;cursor:pointer}'+
'.ctsc-lk .n{width:100%;min-height:44px;margin-top:4px;border:0;background:none;color:#5C6170;font:600 14px Inter,system-ui;cursor:pointer}'+
'.ctsc-lk .x{position:absolute;top:6px;right:6px;width:40px;height:40px;border:0;border-radius:50%;background:#F2F3F5;color:#333;font:400 22px/40px Inter,system-ui;cursor:pointer;padding:0}'+
'.ctsc-off{padding:12px 14px;padding-bottom:max(12px,env(safe-area-inset-bottom,0px));background:#F0F0F0;color:#444;font-size:13px;line-height:1.4;text-align:center;border-top:1px solid #e5e5e5;flex:none}';
document.head.appendChild(css);

var SV=function(p){return '<svg viewBox="0 0 24 24" aria-hidden="true">'+p+'</svg>'};
var I={
 back:SV('<path d="M15 5l-7 7 7 7"/>'),
 scan:SV('<path d="M3 7V5a2 2 0 0 1 2-2h2M17 3h2a2 2 0 0 1 2 2v2M21 17v2a2 2 0 0 1-2 2h-2M7 21H5a2 2 0 0 1-2-2v-2M7 12h10"/>'),
 ok:SV('<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/><path d="M9 14l2 2 4-4"/>'),
 star:SV('<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>'),
 clip:SV('<path d="M21 11.5l-8.6 8.6a5 5 0 0 1-7.1-7.1l8.6-8.6a3.3 3.3 0 0 1 4.7 4.7l-8.6 8.6a1.7 1.7 0 0 1-2.4-2.4l7.9-7.9"/>'),
 mic:SV('<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>'),
 send:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3.4 20.4l17.5-7.5a1 1 0 0 0 0-1.8L3.4 3.6a.9.9 0 0 0-1.3 1l2 6.4 9 1-9 1-2 6.4a.9.9 0 0 0 1.3 1z"/></svg>'
};
var STARTERS=['Clarify something before you write','I have a question','Flag something for you'];
var SAMPLE_Q='Before I write the Mandarin ceiling page, was the AC drain line replaced or only cleared?';
function qsQ(){var q=location.search;if(!/[?&]office=q(&|$)/.test(q))return null;var m=q.match(/[?&]qid=([^&]+)/);return {qid:m?decodeURIComponent(m[1]).slice(0,80):''}}

/* Sample data comes from the app's own sample pages (PAGES.paid): the Mandarin water claim waits for an OK, Orange Park is live. */
function samplePages(){try{return (typeof PAGES!=='undefined'&&PAGES.paid)||[]}catch(e){return []}}
function sampleWaiting(){return 13} /* the same "13 need your OK" the sample Home card shows */

/* Backdrop: the poster shows at once (it is the layer's background); the video plays over it. Reduced motion: poster only, no video. */
var BGV='/assets/sophia/office-bg.mp4',BGP='/assets/sophia/office-bg.jpg';
function calm(){try{return matchMedia('(prefers-reduced-motion: reduce)').matches}catch(e){return false}}
function bgHtml(){return '<div class="ctsc-bg" aria-hidden="true">'+(calm()?'':'<video autoplay muted loop playsinline disablepictureinpicture preload="metadata" poster="'+BGP+'" tabindex="-1"><source src="'+BGV+'" type="video/mp4"></video>')+'</div>'}
var VIDS=[];
function vplay(v){if(!v||!v.isConnected||document.hidden||calm())return;v.muted=true;try{var p=v.play();if(p&&p.catch)p.catch(function(){})}catch(e){}}
function vdrop(v){try{v.pause();v.removeAttribute('src');var s=v.querySelector('source');if(s)s.remove();v.load()}catch(e){}if(v.parentNode)v.parentNode.removeChild(v)}
function vbind(root){var v=root.querySelector('.ctsc-bg video');if(!v)return;v.muted=true;
 var bad=function(){vdrop(v)};v.addEventListener('error',bad);var s=v.querySelector('source');if(s)s.addEventListener('error',bad);
 if(VIDS.indexOf(v)<0)VIDS.push(v);vplay(v)}
/* the office closed (removed from the page) or the page is hidden: pause, to save battery */
function vsweep(){VIDS=VIDS.filter(function(v){if(!v.isConnected){try{v.pause()}catch(e){}return false}return true})}
document.addEventListener('visibilitychange',function(){vsweep();VIDS.forEach(function(v){if(document.hidden){try{v.pause()}catch(e){}}else vplay(v)})});

/* The office. index.html shows it full screen (no bottom bar); the back button returns to Home. */
window.ctSophiaChat=function(){
 var smp=!real();
 return '<div class="ctsc" data-ctsc>'+bgHtml()+
  '<div class="ctsc-h"><button type="button" class="ctsc-bk" data-ctscback aria-label="Leave Sophia\'s office">'+I.back+'</button><img src="/assets/sophia-face.jpg" alt=""><div class="t"><b>Sophia\'s office</b><small>Your writer</small></div>'+(smp?'<span class="ctsc-smp">SAMPLE</span>':'')+'</div>'+
  '<div class="ctsc-s" role="toolbar" aria-label="Pinned">'+
   '<button type="button" class="ctsc-p" data-ctscpages>'+I.ok+'<span><b>Pages waiting for your OK</b><small data-ctscpn>'+(smp?'Read and approve':'Checking...')+'</small></span><em data-ctscpc>'+(smp?sampleWaiting():'')+'</em></button>'+
   '<button type="button" class="ctsc-p" data-ctscclaims>'+I.scan+'<span><b>Your claims</b><small>Turn a claim into pages</small></span></button>'+
   '<button type="button" class="ctsc-p" data-ctscwins>'+I.star+'<span><b>Became an article</b><small data-ctscwn>'+(smp?'':'Checking...')+'</small></span></button>'+
   '<button type="button" class="ctsc-p" data-ctscnotes'+(smp?'':' hidden')+'>'+I.ok+'<span><b>Sophia noted</b><small data-ctscnn>'+(smp?'Things you flagged':'')+'</small></span><em data-ctscnc>'+(smp?'1':'')+'</em></button>'+
  '</div>'+
  '<div class="ctsc-m" role="log" aria-live="polite"></div>'+
  '<div class="ctsc-k" hidden>'+STARTERS.map(function(s){return '<button type="button" data-ctscst>'+s+'</button>'}).join('')+'</div>'+
  '<div class="ctsc-seedtag" hidden><span data-ctscseedt></span><button type="button" data-ctscseedx aria-label="Remove the seed">&times;</button></div>'+
  '<div class="ctsc-hv" hidden><button type="button" class="x" data-ctschvx aria-label="Stop and throw it away">&times;</button><div class="w"><canvas aria-hidden="true"></canvas><small data-ctschvs>Listening\u2026</small></div><button type="button" class="dn" data-ctschvdone>Done</button></div>'+
  '<form class="ctsc-f" hidden><button type="button" class="ctsc-i" data-ctscatt aria-label="Add a photo">'+I.clip+'</button>'+
   '<input placeholder="Message Sophia" maxlength="1000" enterkeyhint="send" aria-label="Message Sophia">'+
   '<button type="button" class="ctsc-i mic" data-ctscmic aria-label="Send a voice note">'+I.mic+'</button>'+
   '<button type="submit" class="ctsc-i snd" aria-label="Send">'+I.send+'</button></form>'+
  '<div class="ctsc-off">'+OFF+'</div></div>'};

function claims(){try{if(real()&&window.__ctClaimEngine&&window.__ctClaimEngine.open){window.__ctClaimEngine.open();return}}catch(e){}try{C().go('claims')}catch(e){}}
function pages(focus){try{if(typeof openSheet==='function'){openSheet();if(focus!=null&&!real()&&typeof pagesFocus==='function')pagesFocus(focus);return}}catch(e){}try{C().go('claims')}catch(e){}}
function leave(root){try{if(root&&root.__hvStop)root.__hvStop()}catch(e){}try{var v=root&&root.querySelector&&root.querySelector('.ctsc-bg video');if(v)v.pause()}catch(e){}var ov=root&&root.closest&&root.closest('.ctsc-ov');if(ov){ov.remove();return}try{C().back()}catch(e){try{C().tab('home')}catch(_){}}}

function bub(root,t,cls,btn,img){var m=root.querySelector('.ctsc-m');if(!m)return null;var d=document.createElement('div');d.className=cls==='sys'?'ctsc-sys':'ctsc-b'+(cls?' '+cls:'');
 if(img){var im=document.createElement('img');im.src=img;im.alt='';d.appendChild(im)}
 d.appendChild(document.createTextNode(t));
 if(btn){d.appendChild(document.createElement('br'));var b=document.createElement('button');b.type='button';b.className='ctsc-go';b.setAttribute(btn[1],btn[2]==null?'':String(btn[2]));b.textContent=btn[0];d.appendChild(b)}
 m.appendChild(d);m.scrollTop=m.scrollHeight;return d}
function chips(root,show){var k=root.querySelector('.ctsc-k');if(k)k.hidden=!show}
function off(root){var f=root.querySelector('.ctsc-f'),o=root.querySelector('.ctsc-off');if(f)f.hidden=true;chips(root,false);if(o){o.hidden=false;o.textContent=OFF}}
function on(root,empty){var f=root.querySelector('.ctsc-f'),o=root.querySelector('.ctsc-off');if(o)o.hidden=true;if(f)f.hidden=false;chips(root,!!empty)}
function hello(root){var n=first();bub(root,'Hi'+(n?' '+n:'')+', I\'m Sophia, your writer. My job is getting your work out there so homeowners find you. Tell me about a claim, ask me anything, or flag something for me.','')}

function sample(root){
 var P=samplePages(),w=P.filter(function(p){return p.st==='need'})[0],L=P.filter(function(p){return p.st==='ok'});
 bub(root,'SAMPLE conversation. Your own office starts fresh.','sys');
 bub(root,'Kitchen ceiling, Mandarin claim','me',null,'/assets/claimphotos/ceiling.jpg');
 bub(root,'Thanks for the photo. Where did the water come from: the AC drain line, or the roof?','');
 bub(root,'AC drain line. It backed up for weeks before anyone saw the stain.','me');
 bub(root,'That\'s exactly what homeowners search for. Your main article'+(w?', "'+w.t+'",':'')+' is ready for your OK'+(w?', with '+w.a.length+' answers around it':'')+'.','',['Read it and approve','data-ctscpages']);
 var n=root.querySelector('[data-ctscwn]');if(n){var c=L.length?L[0].c:'';n.textContent=L.length?(c+' · '+L.reduce(function(s,p){return s+1+p.a.length},0)+' pages live'):'Nothing live yet'}
 var f=root.querySelector('.ctsc-f'),o=root.querySelector('.ctsc-off');if(o)o.hidden=true;if(f)f.hidden=false;chips(root,false)}


/* Things the adjuster flagged for Sophia come back to the adjuster here (Ezekiel Dec 10: it's the adjuster's ultimate responsibility). */
var NOTES=[];
function notes(root){try{C().api('GET','/api/app/sofia/notes').then(function(j){if(!j||!j.ok||!j.notes||!j.notes.length)return;NOTES=j.notes;
 var b=root.querySelector('[data-ctscnotes]'),c=root.querySelector('[data-ctscnc]'),n=root.querySelector('[data-ctscnn]');if(b)b.hidden=false;if(c)c.textContent=String(NOTES.length);if(n)n.textContent='Things you flagged'}).catch(function(){})}catch(e){}}
function showNotes(root,smp){var L=smp?[{text:'The street name worries the homeowner',claim:'Palm Ave claim'}]:NOTES;
 if(!L.length){bub(root,'Nothing noted yet. Flag anything for me and it stays here for you.','');return}
 bub(root,(smp?'SAMPLE. ':'')+'Here\u2019s what you flagged for me. These are yours to act on before anything goes out.','sys');
 L.forEach(function(x){bub(root,String(x.text||'')+(x.claim?' \u00b7 '+String(x.claim):''),'')})}

/* counts for the pinned strip, from the same review data the approval sheet uses */
function counts(root){
 C().api('GET','/api/app/review').then(function(j){if(!j||!j.ok)throw 0;var L=j.claims||[],need=+j.needs||0,live=0,last=null;
  L.forEach(function(c){if(c.state==='approved'){live++;if(!last)last=c.title}(c.answers||[]).forEach(function(a){if(a.state==='approved'){live++;if(!last)last=a.title}})});
  var pc=root.querySelector('[data-ctscpc]'),pn=root.querySelector('[data-ctscpn]'),wn=root.querySelector('[data-ctscwn]');
  if(pc)pc.textContent=need?String(need):'';if(pn)pn.textContent=need?'Read and approve':'All caught up';
  if(wn)wn.textContent=live?(live+' page'+(live===1?'':'s')+' live'+(last?' · '+last:'')):'Nothing live yet'
 }).catch(function(){var pc=root.querySelector('[data-ctscpc]'),pn=root.querySelector('[data-ctscpn]'),wn=root.querySelector('[data-ctscwn]');var n=window.__rvN;
  if(pc)pc.textContent=n?String(n):'';if(pn)pn.textContent='Read and approve';if(wn)wn.textContent='Your live pages'})}

function init(root){if(root.__ctsc)return;root.__ctsc=1;vbind(root);var smp=!real(),session='o'+Date.now().toString(36)+Math.random().toString(36).slice(2,6),Qo=window.__ctscQ||null,qid=null;window.__ctscQ=null;
 var form=root.querySelector('.ctsc-f'),inp=form.querySelector('input'),btn=form.querySelector('.snd'),busy=false;
 function typing(){form.classList.toggle('typing',!!inp.value.trim())}
 inp.addEventListener('input',typing);
 /* crown-jewel lock (sample, not verified) */
 function locked(){return !real()&&!(typeof window.ctPA==='function'&&window.ctPA())}
 var LKI='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>';
 function lockOff(){var l=root.querySelector('.ctsc-lk');if(l)l.remove()}
 function lockNote(){try{inp.blur()}catch(_){}if(root.querySelector('.ctsc-lk'))return;var l=document.createElement('div');l.className='ctsc-lk';l.setAttribute('role','dialog');l.setAttribute('aria-modal','true');l.setAttribute('aria-label','Verify your license');
  l.innerHTML='<div class="c"><button type="button" class="x" data-lkx aria-label="Close">&times;</button>'+LKI+'<p>Sophia works for licensed public adjusters. Verify your license to talk to her.</p><button type="button" class="v" data-lkv>Verify my license</button><button type="button" class="n" data-lkx>Not now</button></div>';
  var t0=Date.now();l.addEventListener('click',function(e){e.stopPropagation();if(e.target===l&&Date.now()-t0<500)return;if(e.target===l||e.target.closest('[data-lkx]'))return lockOff();if(e.target.closest('[data-lkv]')){lockOff();if(typeof window.ctVerify==='function')window.ctVerify()}});
  root.appendChild(l);try{l.querySelector('[data-lkv]').focus({preventScroll:true})}catch(_){}}
 document.addEventListener('ctpa',function(){if(root.isConnected){lockOff();inp.readOnly=false}});
 if(locked())inp.readOnly=true; /* no phone keyboard for a locked visitor; a tap shows the lock note */
 var LOCKS=['data-ctscst','data-ctschvdone','data-ctschvagain','data-ctschvsend','data-ctscmic','data-ctscatt'];
 function gate(e){if(!locked())return false;e.preventDefault();e.stopPropagation();lockNote();return true}
 inp.addEventListener('click',function(e){gate(e)});inp.addEventListener('focus',function(){if(locked()){inp.blur();lockNote()}});
 root.addEventListener('click',function(e){var t=e.target.closest('button');if(!t||!root.contains(t))return;
  if(t.closest('.ctsc-lk'))return;
  if((t.classList.contains('snd')||LOCKS.some(function(a){return t.hasAttribute(a)}))&&gate(e))return;
  if(t.hasAttribute('data-ctscback')){e.preventDefault();return leave(root)}
  if(t.hasAttribute('data-ctscclaims')){e.preventDefault();return claims()}
  if(t.hasAttribute('data-ctscpages')){e.preventDefault();var P=samplePages(),i=-1;P.forEach(function(p,k){if(i<0&&p.st==='need')i=k});return pages(smp&&t.classList.contains('ctsc-go')&&i>=0?i:null)}
  if(t.hasAttribute('data-ctscnotes')){e.preventDefault();return showNotes(root,smp)}
  if(t.hasAttribute('data-ctscwins')){e.preventDefault();var Q=samplePages(),j=-1;Q.forEach(function(p,k){if(j<0&&p.st==='ok')j=k});return pages(smp&&j>=0?j:null)}
  if(t.hasAttribute('data-ctscst')){e.preventDefault();inp.value=t.textContent+' ';typing();try{inp.focus();inp.setSelectionRange(inp.value.length,inp.value.length)}catch(_){}return}
  if(t.hasAttribute('data-ctschvdone')){e.preventDefault();return hvDone()}
  if(t.hasAttribute('data-ctschvx')){e.preventDefault();return hvCancel()}
  if(t.hasAttribute('data-ctschvagain')){e.preventDefault();return harvest(seed)}
  if(t.hasAttribute('data-ctschvsend')){e.preventDefault();return sendSeed(pend,seed)}
  if(t.hasAttribute('data-ctscseedx')){e.preventDefault();seed='';seedTag();return}
  if(t.hasAttribute('data-ctscmic')||t.hasAttribute('data-ctscatt')){e.preventDefault();return toast(SOON,t.hasAttribute('data-ctscmic')?'Voice notes for Sophia. Type your message for now.':'Photos for Sophia. Add photos inside Your claims for now.')}
 });
 form.addEventListener('submit',function(e){e.preventDefault();if(locked()){lockNote();return}var v=inp.value.trim();if(!v||busy)return;inp.value='';typing();chips(root,false);
  if(seed){if(smp){bub(root,v,'me');setTimeout(function(){bub(root,'This is the sample office. In your own office this goes to Sophia with the seed, and she drafts pages for your OK.','tip')},500);return}return sendSeed(v,seed)}
  if(smp){bub(root,v,'me');setTimeout(function(){bub(root,'This is the sample office. In your own office I answer every message here, and turn what you tell me into pages.','tip')},500);return}
  busy=true;btn.disabled=true;
  var me=bub(root,v,'me'),ty=bub(root,'Sophia is writing…','ty'),done=false;
  var fail=function(msg){if(done)return;done=true;busy=false;btn.disabled=false;if(ty)ty.remove();if(me)me.remove();inp.value=v;typing();bub(root,msg,'tip')};
  var t=setTimeout(function(){fail('Sophia is taking longer than usual. Your message is back in the box; send it again in a moment.')},60000);
  C().api('POST','/api/app/sofia/chat',qid?{message:v.slice(0,1000),session:session,qid:qid}:{message:v.slice(0,1000),session:session}).then(function(j){clearTimeout(t);if(done)return;
   if(j&&j.ok&&j.reply){done=true;busy=false;btn.disabled=false;if(ty)ty.remove();bub(root,String(j.reply),'');inp.focus();return}
   if(j&&j.__s===503){fail('This message was not sent. Your message is back in the box. '+OFF);off(root);return}
   fail(j&&j.__s===0?'No connection. Your message is back in the box; send it again in a moment.':j&&j.__s===429?'Sophia has had a lot of messages today. Your message is back in the box; send it again later.':'Sophia could not answer just now. Your message is back in the box; send it again in a moment.')
  }).catch(function(){clearTimeout(t);fail('No connection. Your message is back in the box; send it again in a moment.')})});
 /* ---- Harvest (Dec 11): a seed opens the office straight into listening ---- */
 var seed='',pend='',hv=null,strip=root.querySelector('.ctsc-s'),hvBar=root.querySelector('.ctsc-hv'),hvS=root.querySelector('[data-ctschvs]'),cv=hvBar.querySelector('canvas');
 function seedTag(){var g=root.querySelector('.ctsc-seedtag'),x=root.querySelector('[data-ctscseedt]');if(!g)return;g.hidden=!seed||!form||form.hidden;if(x)x.textContent=seed?'Seed: '+seed:''}
 function bar(listening){hvBar.hidden=!listening;if(strip)strip.hidden=!!listening;var o=root.querySelector('.ctsc-off');if(listening){form.hidden=true;chips(root,false);if(o)o.hidden=true}seedTag()}
 function typeIt(why){bar(false);on(root,false);seedTag();if(why)bub(root,why,'tip');try{inp.focus()}catch(_){}}
 function draw(){if(!hv)return;if(!root.isConnected){hvStop();return}var w=cv.clientWidth||200,h=cv.clientHeight||26,d=window.devicePixelRatio||1;if(cv.width!==Math.round(w*d)){cv.width=Math.round(w*d);cv.height=Math.round(h*d)}
  var x=cv.getContext('2d');x.setTransform(d,0,0,d,0,0);x.clearRect(0,0,w,h);x.strokeStyle='#fff';x.lineWidth=2;x.lineJoin='round';x.beginPath();var n=64,i,y,a=hv.an,buf=hv.buf,t=Date.now()/1000;
  if(a&&buf){a.getByteTimeDomainData(buf);for(i=0;i<n;i++){var v=(buf[Math.floor(i*buf.length/n)]-128)/128;y=h/2+v*h*1.4;y=Math.max(1,Math.min(h-1,y));i?x.lineTo(i*w/(n-1),y):x.moveTo(0,y)}}
  else{for(i=0;i<n;i++){var e=Math.sin(t*2.1)*0.5+0.5;y=h/2+Math.sin(i*0.55+t*7)*Math.sin(i*0.13+t*1.3)*h*0.38*e;i?x.lineTo(i*w/(n-1),y):x.moveTo(0,y)}}
  x.stroke();hv.raf=requestAnimationFrame(draw)}
 function hvStop(){if(!hv)return;var H=hv;hv=null;try{cancelAnimationFrame(H.raf)}catch(e){}H.off=true;try{H.sr&&H.sr.stop()}catch(e){}try{H.st&&H.st.getTracks().forEach(function(k){k.stop()})}catch(e){}try{H.ac&&H.ac.close()}catch(e){}}
 root.__hvStop=hvStop;
 function words(){if(!hv)return '';var f=hv.fin.join(' ').replace(/\s+/g,' ').trim();return f}
 var DONE_RX=/\b(i\s*'?\s*a?m\s+done|im\s+done)\b[.!]?\s*$/i;
 function harvest(sd){seed=sd||seed;hvStop();bar(true);hvS.textContent=smp?'SAMPLE \u00b7 talk, then tap Done':'Listening\u2026 talk, then tap Done';
  hv={fin:[],raf:0};var H=hv;draw();
  if(smp)return;
  var SR=window.SpeechRecognition||window.webkitSpeechRecognition;
  if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia||!SR){hvStop();return typeIt('This phone can\u2019t turn your voice into words here. Type it below instead; the seed goes with it.')}
  navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true}}).then(function(st){if(H!==hv||H.off){st.getTracks().forEach(function(k){k.stop()});return}H.st=st;
   try{var AC=window.AudioContext||window.webkitAudioContext;H.ac=new AC();var src=H.ac.createMediaStreamSource(st);H.an=H.ac.createAnalyser();H.an.fftSize=1024;H.buf=new Uint8Array(H.an.fftSize);src.connect(H.an)}catch(e){}
   function go(){if(H.off)return;var r;try{r=new SR()}catch(e){return}H.sr=r;r.continuous=true;r.interimResults=true;r.lang=document.documentElement.lang&&/^en/.test(document.documentElement.lang)?document.documentElement.lang:'en-US';
    r.onresult=function(ev){var live='';for(var i=ev.resultIndex;i<ev.results.length;i++){var R=ev.results[i],tx=R[0]&&R[0].transcript||'';if(R.isFinal){if(DONE_RX.test(tx.trim())){var rest=tx.trim().replace(DONE_RX,'').trim();if(rest)H.fin.push(rest);setTimeout(hvDone,0);return}H.fin.push(tx.trim())}else live+=tx}
     var all=(H.fin.join(' ')+' '+live).trim();hvS.textContent=all?'\u2026'+all.slice(-80):'Listening\u2026 talk, then tap Done'};
    r.onerror=function(ev){if(ev&&(ev.error==='not-allowed'||ev.error==='service-not-allowed')){H.denied=true;if(H.fin.length)return hvDone();hvStop();typeIt('I can\u2019t hear you: the microphone is blocked. Type it below instead; the seed goes with it.')}};
    r.onend=function(){if(!H.off&&!H.denied)setTimeout(go,150)}; /* keeps listening through pauses */
    try{r.start()}catch(e){}}
   go()}).catch(function(){if(H!==hv)return;hvStop();typeIt('I can\u2019t hear you: the microphone is blocked. Type it below instead; the seed goes with it.')})}
 function hvCancel(){hvStop();bar(false);seed='';bub(root,'Okay, nothing was kept. Tell me anything, or tap a seed again any time.','');on(root,true);seedTag()}
 function hvDone(){if(!hv)return;var t=words(),H=hv;hvStop();bar(false);
  if(smp){bub(root,'(Your words would show here.)','me');setTimeout(function(){bub(root,'This is the sample office. In your own office, everything you said goes to me with this seed, and I draft pages for your OK.','tip')},400);on(root,false);return}
  if(!t){bub(root,'I didn\u2019t catch any words that time.','',['Try again','data-ctschvagain']);typeIt('');return}
  bub(root,t,'me');sendSeed(t,seed)}
 function parts(t,sd){var pre='Seed of inspiration: "'+sd+'"',room=1000-pre.length-24,out=[],w=t.split(/\s+/),cur='';
  w.forEach(function(x){if(x.length>room)x=x.slice(0,room);if((cur+' '+x).trim().length>room){out.push(cur.trim());cur=x}else cur=(cur+' '+x).trim()});if(cur)out.push(cur);
  return out.map(function(p,i){return pre+(out.length>1?' (part '+(i+1)+' of '+out.length+')':'')+'\n\n'+p})}
 function sendSeed(t,sd){if(busy||!t)return;busy=true;btn.disabled=true;chips(root,false);var P=parts(t,sd||''),i=0,ty=bub(root,'Sophia is writing\u2026','ty');
  function fail(msg){busy=false;btn.disabled=false;if(ty)ty.remove();pend=t;bub(root,msg,'tip',['Send again','data-ctschvsend']);on(root,false);seedTag()}
  function next(){C().api('POST','/api/app/sofia/chat',{message:P[i],session:session,seed:sd||''}).then(function(j){
    if(j&&j.ok&&j.reply){if(++i<P.length)return next();busy=false;btn.disabled=false;pend='';if(ty)ty.remove();bub(root,String(j.reply),'');seed='';on(root,false);seedTag();return}
    if(j&&j.__s===503){busy=false;btn.disabled=false;if(ty)ty.remove();bub(root,'This was not sent. '+OFF,'tip');off(root);return}
    fail(j&&j.__s===0?'No connection. Nothing was lost; send it again in a moment.':j&&j.__s===429?'Sophia has had a lot of messages today. Nothing was lost; send it again later.':'Sophia could not answer just now. Nothing was lost; send it again in a moment.')
   }).catch(function(){fail('No connection. Nothing was lost; send it again in a moment.')})}
  next()}
 function seedOpen(sd){seed=sd;bub(root,'Tell me about your experience with this.','');var last=root.querySelector('.ctsc-m').lastChild;if(last){var b=document.createElement('span');b.className='sd';b.textContent=sd;last.appendChild(b)}
  if(smp)bub(root,'SAMPLE. In your own office the mic opens here and I listen as long as you talk.','sys');harvest(sd)}
 if(Qo&&Qo.seed){if(!smp){counts(root);notes(root)}return seedOpen(Qo.seed)}
 if(smp){if(Qo){sampleQ(root);return}sample(root);return}
 /* real adjuster: counts for the strip and a fresh chat (no history). A 503 on send switches the box off with the plain line. */
 counts(root);notes(root);
 if(Qo&&Qo.qid){var o=root.querySelector('.ctsc-off');if(o){o.hidden=false;o.textContent='Opening Sophia\u2019s question\u2026'}
  C().api('GET','/api/app/sofia/question?id='+encodeURIComponent(Qo.qid)).then(function(j){
   if(j&&j.ok&&j.text){qid=Qo.qid;if(j.claim)bub(root,'About your claim: '+String(j.claim),'sys');bub(root,String(j.text),'');on(root,false);try{inp.focus()}catch(_){}return}
   hello(root);on(root,true)}).catch(function(){hello(root);on(root,true)});return}
 hello(root);on(root,true)}
function sampleQ(root){bub(root,'SAMPLE question. In your own office, Sophia asks about your real claims.','sys');bub(root,SAMPLE_Q,'');
 var n=root.querySelector('[data-ctscwn]');if(n){var L=samplePages().filter(function(p){return p.st==='ok'});n.textContent=L.length?(L[0].c+' · '+L.reduce(function(s,p){return s+1+p.a.length},0)+' pages live'):'Nothing live yet'}
 on(root,false)}

/* Open the office, optionally with Sophia's question. Paid: the Sophia tab. Sample: the office over the sample app (its back button closes it).
   Real freemium: the office isn't theirs yet, so the Sophia tab plays her walkthrough as usual. */
window.ctSophiaOffice=function(o){o=o||{};window.__ctscQ={qid:String(o.qid||'').slice(0,80),seed:String(o.seed||'').slice(0,200)};var c=C();if(!c)return;
 if(st().plan!=='free'){try{c.tab('sophia')}catch(e){}return}
 if(!real()){var host=document.getElementById('app')||document.body,old=host.querySelector('.ctsc-ov');if(old)old.remove();var ov=document.createElement('div');ov.className='ctsc-ov';ov.innerHTML=window.ctSophiaChat();host.appendChild(ov);return}
 window.__ctscQ=null;try{c.tab('sophia')}catch(e){}};
css.textContent+='.ctsc-ov{position:absolute;inset:0;z-index:160;display:flex;flex-direction:column;background:#0B0F14}'+
 /* full screen: the app's bottom bar (its own and the global one) steps aside while the office is open; the back button is the way out */
 '#app:has([data-ctsc]) #gnav,.view:has([data-ctsc])>.nav{display:none!important}';
function scan(){vsweep();var a=document.querySelectorAll('[data-ctsc]');for(var i=0;i<a.length;i++)init(a[i])}
new MutationObserver(scan).observe(document.documentElement,{childList:true,subtree:true});scan();
/* if the Sophia tab was drawn before this file loaded, draw it again as the office */
try{var c=C();if(c&&c.cur&&c.cur()==='sophia'&&st().plan!=='free'&&!document.querySelector('[data-ctsc]'))c.tab('sophia')}catch(e){}
/* ?office=q&qid=<id>: Sophia called the adjuster in with a question; open the office once the app has drawn */
(function(){var q=qsQ();if(!q)return;var n=0;(function w(){var c=C(),S=st();if(c&&c.cur&&c.cur()&&!(S.R&&!S.ME)){if(S.R&&S.plan==='free')return;setTimeout(function(){window.ctSophiaOffice(q)},S.R?0:600);return}if(++n<80)setTimeout(w,150)})()})();
})();
