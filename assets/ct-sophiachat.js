/* Dec 14 (Ezeke): THE AI OFFICE. One office, three people, a switcher at the top. Esther (chief of staff) is who it opens on;
   Sophia (the writer) keeps Harvest, seeds and her questions (those open straight on Sophia); Alex is ClaimTract support and what the
   adjuster sends her goes to Ezekiel. Each person has her own looping backdrop (PER table below: swap a backdrop by replacing the
   files at the bgv/bgp paths), her own face, color and conversation list on this phone.
   Real accounts: Esther answers from POST /api/app/alex {q,screen,plan} -> {ok,answer,go,how}|{ok,unknown} (unknowns go to
   /api/app/alex/unknown); Alex sends each message through the founder line (window.ctFounderSend in free/app/index.html ->
   /api/app/feedback, queued offline). Alex never promises a reply in the room or that a screenshot went through: that needs the
   server ticket (conversation with Ezekiel's Front Desk + screenshot upload). Sample: scripted replies. */
/* Sophia's office (founder, Dec 10-11). For a paid adjuster the Sophia button opens Sophia's office: Sophia full screen (her looping
   backdrop video), nothing on top but a small back arrow (top left) and a small sound toggle (top right, her voice in SPEAK), and four
   buttons at the bottom, laid out like BlogScoreboard's office dock:
     SPEAK     hands-free conversation: the phone listens, she answers (typing dots, then her bubble) and reads it aloud, then listens again.
     KEYBOARD  opens the message box (grows to 2 lines) and the phone keyboard.
     EYES      the camera: show Sophia something.
     HARVEST   the open rant channel: the listening wave; ends on Done or by saying "I'm done".
   Dec 11 (founder): the office ALWAYS opens clean: a brand-new conversation every time, no old messages, no pinned cards, no chips.
   Pull down from the top to see past conversations; tap one to reopen it (the back arrow returns to the fresh room). Past conversations
   are kept on this phone; for a real account, older ones from Sophia's history (GET /api/app/sofia/history) are added when it answers.
   "Things you flagged" (Sophia noted) sits at the top of that list when there are any.
   The pinned strip is gone from the room. Its features live elsewhere: Pages waiting for your OK and Became an article = Home > Your
   website (the approval sheet); Your claims = the Claim Engine inside each claim folder. Sophia can still put a "Read and approve"
   button in her bubble.
   Only one thing ever fills the room on open: a Seed of inspiration (window.ctSophiaOffice({seed})) opens it with the listening wave and
   Sophia's bubble "Tell me about your experience with this." + the seed. (A question Sophia sent the adjuster, ?office=q&qid=<id>, also
   opens with her question, so the reply can carry the qid.)
   Her replies: typing dots first, then a frosted-glass bubble that floats up and settles. The adjuster's bubbles are compact and more solid.
   Backend (unchanged): POST /api/app/sofia/chat {message, session[, qid][, seed]} -> {ok, reply[, actions]}; GET /api/app/sofia/question?id=
   -> {ok, text, claim}; GET /api/app/sofia/notes; GET /api/app/sofia/history. 503 = service off (plain line). Over 1000 characters goes in
   parts in the same session; only her last answer shows. Drafts still wait for the adjuster's OK (server side).
   Photos: the office has no photo route yet, so EYES takes the picture, shows it, and says so plainly (with a way to Your claims).
   Speech to words: the phone's own (Web Speech). No speech-to-text on this phone: the message box opens instead.
   Dec 11 (owner, later): the office is not switched on yet. Tapping Sophia anywhere plays her walkthrough (index.html tab override) for
   everyone; the office opens only in the owner's hidden preview (/free/app/?demo=1&office=1, window.ctOfficeOk). A seed tapped outside the
   preview opens the walkthrough with the seed shown at its top (window.ctSophiaWalk).
   Sample (?demo=1 or the /free frame): scripted replies with the same typing -> glass bubble; no mic or camera permission is ever asked. */
(function(){
'use strict';
var AB=String(window.ctOfficeAssets||'').replace(/\/$/,'');
function C(){return window.__ct||null}
function st(){try{return C().state()||{}}catch(e){return {}}}
function real(){var s=st();return !!(s.R&&s.ME)&&!/[?&]demo=/.test(location.search)}
function uid(){var M=st().ME||{};return String(M.id||M.adjuster_id||(M.adjuster&&M.adjuster.id)||(M.profile&&M.profile.email)||'me')}
function toast(a,b){try{C().toast(a,b||'')}catch(e){}}
var OFF='Sophia will answer here once your account is set up.';
var PER={
 /* Dec 14 (Ezeke): Esther's backdrop is his own video of her (silent loop, light veil); pos keeps her face in view on wide screens. Every office uses Sophia's glass bubbles, same look for all three.
    Backdrops: replace /assets/office/esther-bg.mp4 + .jpg (poster) and /assets/office/alex-bg.mp4 + .jpg to change them; Sophia's are /assets/sophia/office-bg.* */
 esther:{n:'Esther',role:'Your chief of staff',c:'#34D399',face:AB+'/assets/esther-face.png',bgv:AB+'/assets/office/esther-bg.mp4?v=3',bgp:AB+'/assets/office/esther-bg.jpg?v=3',pos:'50% 28%',ph:'Message Esther',
  hello:'Hi, it’s Esther. I run your office. What do you need from me?',
  hello2:'Hi, it’s Esther. Ask me where anything is in your back office, or how to use it.',
  ex:{eyes:'Eyes is your camera. Show Esther a photo from the job.'},
  rep:{keys:[{t:'On it. Which claim is this for? I’ll put it in that claim folder and remind you before it’s due.'},
   {t:'Done. It’s in the Palm Ave claim folder, and I’ll keep reminding the desk adjuster until they upload what’s missing.'},
   {t:'This is the sample office, so my answers here are scripted. Your own office answers every message for real.'}],
   speak:{t:'Got it. I’ll add that to today’s list and tell you when it’s done.'},
   eyes:{t:'Got the photo. Which claim folder should it go in?'}},
  me:{speak:'Remind me to check in with the Palm Ave homeowner tomorrow morning.',eyes:['Water stain, Palm Ave',AB+'/assets/claimphotos/ceiling.jpg']},
  th:function(){var now=Date.now();return [{id:'e1',at:now-5*3600e3,title:'Roofer’s photos for Palm Ave',msgs:[
   {r:'me',t:'Make sure the roofer sends the Palm Ave photos.'},
   {r:'her',t:'Done. I set a reminder for the roofer for 9 tomorrow. It keeps going until the photos are in the claim folder.',sm:1}]}]}},
 sophia:{n:'Sophia',role:'Your writer',c:'#F5A524',face:AB+'/assets/sophia-face.jpg',bgv:AB+'/assets/sophia/office-bg.mp4',bgp:AB+'/assets/sophia/office-bg.jpg',ph:'Message Sophia',
  hello:'Hi, it’s Sophia. Tell me about a claim and I’ll write it up under your name.'},
 alex:{n:'Alex',role:'ClaimTract support · goes straight to Ezekiel',c:'#60A5FA',face:AB+'/assets/toon/alex-head.jpg',bgv:AB+'/assets/office/alex-bg.mp4?v=3',bgp:AB+'/assets/office/alex-bg.jpg?v=3',pos:'50% 28%',ph:'Message ClaimTract',
  ex:{eyes:'Eyes is your camera. Screenshots for Ezekiel are coming soon. For now, tell Alex what’s on your screen.'},
  hello:'Hi, I’m Alex from ClaimTract. Tell me what’s wrong, or share an idea, and I’ll send it to Ezekiel.',
  note:'You’re talking to ClaimTract. What you send here goes to Ezekiel.',
  rep:{keys:[{t:'Thanks. Which screen were you on, and what did you tap?'},
   {t:'Got it. That went to Ezekiel.',sys:'Sent to Ezekiel'},
   {t:'This is the sample office, so my answers here are scripted. In your own office, what you send here goes to Ezekiel.'}],
   speak:{t:'Got it. Which screen were you on when it happened?'},
   eyes:{t:'Thanks. Screenshots reach Ezekiel soon. For now, tell me what’s on the screen and I’ll send that.'}},
  me:{speak:'The running-late card still shows the sample name, not mine.',eyes:['Screenshot',AB+'/assets/office/alex-shot.jpg']},
  th:function(){var now=Date.now();return [{id:'a1',at:now-30*3600e3,title:'Idea: a dark mode for the binder',msgs:[
   {r:'me',t:'Idea: a dark mode for the claim folder. I use it at night.'},
   {r:'her',t:'Love it. I sent it to Ezekiel.',sm:1},
   {r:'sys',t:'Sent to Ezekiel'}]}]}}
};
/* Founder dashboard (Dec 14, Ezeke): the same office inside his dashboard, Sophia and Alex only. The dashboard's install block sets
   window.ctOfficeFounder=true and window.ctOfficePeople=['sophia','alex'] before this file loads, plus a small window.__ct that sends the
   Captain PIN. There Sophia writes for ClaimTract itself (POST /api/owner/sofia/chat, GET /api/owner/sofia/history) and Alex answers him
   from what adjusters sent in (POST /api/owner/alex/chat). Opened with window.ctFounderOffice({who}). */
var FND=!!window.ctOfficeFounder;
if(FND){PER.sophia.hello='Hi, it’s Sophia. What should we write for ClaimTract today?';
 PER.alex.role='ClaimTract support';PER.alex.ph='Message Alex';PER.alex.note='';PER.alex.hello='Hi, it’s Alex. Ask me who wrote in and what they need.';
 PER.alex.ex={eyes:'Eyes is your camera. Alex can’t see photos here yet, so tell her what’s on the screen.'}}
var ORDER=(function(){var o=window.ctOfficePeople;o=Array.isArray(o)?o.filter(function(k){return PER[k]}):[];return o.length?o:['esther','sophia','alex']})(),WHO=ORDER[0],FACE=PER[WHO].face,RN={};
function NM(){return PER[WHO].n}

/* Jan 2 (Ezekiel): keyword routing in Alex's office on his dashboard. Plain logic, no model guess: a short message that is just a keyword
   (after filler like "open", "show me", "take me to") opens that place, and Alex says where she took him. Anything longer or unknown goes to
   Alex as usual. Live numbers beside each keyword come next. List: notes/dashboard-keyword-list-dec30.md */
var KWR=[
 ['north star','northstar','Opening the North Star.'],['vision','northstar','Opening the North Star.'],
 ['roadmap','roadmap','Opening the Roadmap.'],['plan','roadmap','Opening the Roadmap.'],
 ['power dialer','calls','Opening Calls. The power dialer is inside it.'],['dialer','calls','Opening Calls. The dialer is inside it.'],['keypad','calls','Opening Calls. The keypad is inside the dialer.'],
 ['missed calls','calls','Opening Calls.'],['calls','calls','Opening Calls.'],
 ['refunds','money','Opening Money. The refund panel is inside it.'],['refund','money','Opening Money. The refund panel is inside it.'],
 ['revenue','money','Opening Money.'],['money','money','Opening Money.'],['income','money','Opening Money.'],['payments','money','Opening Money.'],['subscriptions','money','Opening Money.'],['stripe','money','Opening Money.'],
 ['briefing','today','Opening Today.'],['today','today','Opening Today.'],['home','today','Opening Today.'],
 ['email','email','Opening Email.'],['emails','email','Opening Email.'],['replies','email','Opening Email.'],['inbox','email','Opening Email.'],['sent','email','Opening Email.'],
 ['people','cust','Opening People.'],['contacts','cust','Opening People.'],
 ['settings','sys','Opening System.'],['systems','sys','Opening System.'],['system','sys','Opening System.'],
 ['wrench','today','Opening Today. The wrench reports are on it.'],['bugs','today','Opening Today. The wrench reports are on it.'],['errors','today','Opening Today. The wrench reports are on it.'],
 ['alerts','today','Opening Today. Your phone alert settings are on it.'],['notifications','today','Opening Today. Your phone alert settings are on it.'],
 ['partners','today','Opening Today. The partner finder is on it.'],['roofer','today','Opening Today. The partner finder is on it.']
];
function kwRoute(t){
 var x=String(t||'').toLowerCase().replace(/[^a-z0-9 ]+/g,' ').replace(/\b(please|alex|hey|hi|can you|could you|will you|open|show me|show|take me to|go to|pull up|bring up|get me|the|my|a|screen|page|tab|panel|to)\b/g,' ').replace(/\s+/g,' ').trim();
 if(!x||x.split(' ').length>3)return null;
 for(var i=0;i<KWR.length;i++)if(KWR[i][0]===x)return {go:KWR[i][1],say:KWR[i][2]};
 return null}

var css=document.createElement('style');css.id='ctsc-css';css.textContent=
'.ctsc{position:relative;isolation:isolate;flex:1;min-height:0;display:flex;flex-direction:column;overflow:hidden;background:#0B0F14;color:#fff;font-family:Inter,system-ui,sans-serif;-webkit-tap-highlight-color:transparent}'+
'.ctsc *{box-sizing:border-box}'+
/* Sophia full bleed: the silent looping backdrop, a light veil, darker at the bottom where the dock sits */
'.ctsc-bg{position:absolute;inset:0;z-index:0;pointer-events:none;overflow:hidden;background:#0B0F14 url('+AB+'/assets/sophia/office-bg.jpg) center/cover no-repeat}'+
'.ctsc-bg video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;pointer-events:none}'+
'.ctsc-bg:after{content:"";position:absolute;inset:0;background:linear-gradient(rgba(0,0,0,.30),rgba(0,0,0,.08) 30%,rgba(0,0,0,.18) 55%,rgba(0,0,0,.72))}'+
'@media (prefers-reduced-motion:reduce){.ctsc-bg video{display:none}}'+
/* top: the back arrow (left) and the sound toggle (right), nothing else */
'.ctsc-tp{position:absolute;z-index:6;top:max(30px,calc(env(safe-area-inset-top,0px) + 4px));width:44px;height:44px;display:flex;align-items:center;justify-content:center;border:0;background:none;padding:0;cursor:pointer;color:#fff}'+
'.ctsc-tp i{width:34px;height:34px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,.34);border:1px solid rgba(255,255,255,.22);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);box-shadow:0 2px 8px rgba(0,0,0,.3)}'+
'.ctsc-tp svg{width:18px;height:18px;stroke:currentColor;fill:none;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round}'+
'.ctsc-tp:active i{background:rgba(0,0,0,.55)}.ctsc-bk{left:4px}.ctsc-snd{right:4px}.ctsc-snd i{width:30px;height:30px}.ctsc-snd svg{width:16px;height:16px}.ctsc-snd.mute i{opacity:.6}'+
/* the conversation */
'.ctsc-m{position:relative;z-index:1;flex:1;min-height:0;overflow-y:auto;overflow-x:hidden;padding:78px 8px 8px;display:flex;flex-direction:column;gap:5px;scrollbar-width:none;overscroll-behavior:contain;-webkit-mask-image:linear-gradient(transparent 52px,#000 96px);mask-image:linear-gradient(transparent 52px,#000 96px)}'+
'.ctsc-m::-webkit-scrollbar{display:none}.ctsc-m>*{flex-shrink:0}.ctsc-m>:first-child{margin-top:auto}'+
'.ctsc-r{display:flex;align-items:flex-end;gap:6px;max-width:min(86%,560px)}.ctsc-r.me{align-self:flex-end}.ctsc-r.her{align-self:flex-start}'+
'.ctsc-r>img{width:24px;height:24px;border-radius:50%;object-fit:cover;object-position:50% 25%;flex:none;border:1px solid rgba(255,255,255,.35);box-shadow:0 1px 4px rgba(0,0,0,.4)}'+
'.ctsc-b{min-width:0;padding:7px 11px;border-radius:16px;font-size:14.5px;line-height:1.4;white-space:pre-wrap;overflow-wrap:anywhere}'+
/* her bubble: frosted glass, mostly transparent, light border, white text with a soft shadow */
'.ctsc-r.her .ctsc-b{background:linear-gradient(rgba(255,255,255,.17),rgba(255,255,255,.07)),rgba(16,20,26,.16);-webkit-backdrop-filter:blur(16px) saturate(140%);backdrop-filter:blur(16px) saturate(140%);border:1px solid rgba(255,255,255,.30);border-bottom-left-radius:5px;color:#fff;text-shadow:0 1px 2px rgba(0,0,0,.7),0 0 8px rgba(0,0,0,.35);box-shadow:0 4px 18px rgba(0,0,0,.18),inset 0 1px 0 rgba(255,255,255,.18)}'+
/* the adjuster's bubble: compact, more solid */
'.ctsc-r.me .ctsc-b{background:rgba(217,253,211,.93);color:#0B1A0E;border-bottom-right-radius:5px;box-shadow:0 1px 4px rgba(0,0,0,.35)}'+
'.ctsc-b img{display:block;width:210px;max-width:100%;aspect-ratio:4/3;object-fit:cover;border-radius:10px;margin:-3px -7px 5px}'+
'.ctsc-b .sd{display:block;margin-top:6px;padding:6px 9px;border-left:3px solid #F5A524;background:rgba(0,0,0,.22);border-radius:7px;font-weight:700;font-size:13.5px;line-height:1.35}'+
'.ctsc-b .sm{display:block;margin-top:3px;font:800 9.5px/1 Inter,system-ui;letter-spacing:.08em;color:rgba(255,231,176,.9);text-shadow:none}'+
'.ctsc-go{display:inline-flex;align-items:center;margin-top:7px;min-height:40px;padding:0 15px;border:0;border-radius:20px;background:#F5A524;color:#111;font:800 13px Inter,system-ui;cursor:pointer;text-shadow:none;white-space:normal}'+
'.ctsc-sys{align-self:center;max-width:92%;padding:5px 11px;border-radius:12px;background:rgba(0,0,0,.45);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);border:1px solid rgba(255,231,176,.35);color:#FFE7B0;font:600 12.5px/1.4 Inter,system-ui;text-align:center}'+
'.ctsc-sys .ctsc-go{display:flex;margin:6px auto 1px}'+
'@keyframes ctscUp{0%{opacity:0;transform:translateY(46px) scale(.94);filter:blur(2px)}60%{opacity:1;filter:none}100%{opacity:1;transform:none}}'+
'@keyframes ctscIn{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}'+
'.ctsc-r.ctsc-up{animation:ctscUp .62s cubic-bezier(.2,.9,.25,1.08) both}.ctsc-r.me.ctsc-up,.ctsc-sys.ctsc-up{animation:ctscIn .22s ease-out both}'+
'.ctsc-ty .ctsc-b{display:flex;gap:4px;align-items:center;padding:10px 13px}'+
'.ctsc-ty i{width:7px;height:7px;border-radius:50%;background:rgba(255,255,255,.85);box-shadow:0 1px 2px rgba(0,0,0,.4);animation:ctscDot 1.2s infinite}.ctsc-ty i:nth-child(2){animation-delay:.2s}.ctsc-ty i:nth-child(3){animation-delay:.4s}'+
'@keyframes ctscDot{0%,60%,100%{transform:translateY(0);opacity:.55}30%{transform:translateY(-5px);opacity:1}}'+
'@media (prefers-reduced-motion:reduce){.ctsc-r.ctsc-up,.ctsc-sys.ctsc-up{animation:none}.ctsc-ty i{animation:none}}'+
/* bottom: message box, listening panels, the four-button dock */
'.ctsc-ft{position:relative;z-index:2;flex:none;padding-bottom:max(6px,env(safe-area-inset-bottom,0px))}'+
'.ctsc-f{display:flex;align-items:flex-end;gap:6px;max-width:640px;margin:2px auto 4px;padding:0 8px}.ctsc-f[hidden],.ctsc-hv[hidden],.ctsc-dk[hidden]{display:none!important}'+
'.ctsc-f .in{flex:1;min-width:0;display:flex;background:rgba(0,0,0,.5);-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px);border:1px solid rgba(255,255,255,.26);border-radius:22px;padding:0 4px 0 14px}'+
'.ctsc-f textarea{flex:1;min-width:0;display:block;border:0;outline:0;background:transparent;color:#fff;font:500 16px/22px Inter,system-ui;padding:10px 0;resize:none;height:42px;max-height:64px;overflow-y:auto}'+
'.ctsc-f textarea::placeholder{color:rgba(255,255,255,.6)}'+
'.ctsc-f .x,.ctsc-f .snd{width:42px;height:42px;flex:none;display:flex;align-items:center;justify-content:center;border:0;border-radius:50%;cursor:pointer;padding:0}'+
'.ctsc-f .x{background:none;color:rgba(255,255,255,.75);font:400 24px/42px Inter,system-ui}'+
'.ctsc-f .snd{background:#F5A524;color:#111}.ctsc-f .snd svg{width:20px;height:20px;fill:currentColor}.ctsc-f .snd:disabled{opacity:.5}'+
'.ctsc-hv{display:flex;flex-direction:column;align-items:center;max-width:640px;margin:0 auto;padding:0 10px 4px}'+
'.ctsc-hv canvas{display:block;width:100%;height:74px}'+
'.ctsc-hv small{display:block;max-width:100%;margin:0 0 6px;color:rgba(255,255,255,.82);font:600 12px/1.3 Inter,system-ui;text-shadow:0 1px 3px rgba(0,0,0,.7);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'+
'.ctsc-hv .bt{display:flex;align-items:center;justify-content:center;gap:14px}'+
'.ctsc-hv .x{width:46px;height:46px;border:1px solid rgba(255,255,255,.3);border-radius:50%;background:rgba(0,0,0,.45);color:#fff;font:400 24px/44px Inter,system-ui;cursor:pointer;padding:0}'+
'.ctsc-hv .dn{min-height:46px;padding:0 40px;border:0;border-radius:23px;background:#22C55E;color:#fff;font:800 15px Inter,system-ui;cursor:pointer;box-shadow:0 6px 20px rgba(0,0,0,.45)}'+
'.ctsc-hv .dn.stop{background:#EF4444;padding:0 30px}'+
'.ctsc-dk{display:flex;justify-content:space-around;align-items:stretch;max-width:560px;margin:0 auto;padding:4px 2px 0}'+
'.ctsc-d{flex:1;min-width:0;max-width:110px;min-height:54px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;border:0;background:none;color:#fff;cursor:pointer;padding:2px 0;border-radius:14px;font-family:inherit}'+
'.ctsc-d svg{width:25px;height:25px;stroke:currentColor;fill:none;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round;filter:drop-shadow(0 1px 3px rgba(0,0,0,.6))}'+
'.ctsc-d b{font:800 10.5px/1 Inter,system-ui;letter-spacing:.06em;text-transform:uppercase;color:rgba(255,255,255,.88);text-shadow:0 1px 3px rgba(0,0,0,.7)}'+
'.ctsc-ex{position:absolute;left:50%;bottom:86px;transform:translateX(-50%);z-index:30;width:min(92%,420px);display:flex;gap:9px;align-items:flex-start;padding:9px 11px;border-radius:14px;background:rgba(17,24,39,.92);border:1px solid rgba(255,255,255,.14);box-shadow:0 8px 24px rgba(0,0,0,.5);color:#fff;font:500 13px/1.35 Inter,system-ui;cursor:pointer;animation:ctscexin .25s ease-out}'+
'.ctsc-ex img{width:30px;height:30px;border-radius:50%;object-fit:cover;flex:none}.ctsc-ex b{display:block;font:800 12px/1.2 Inter,system-ui;color:#F5A524;margin-bottom:2px}'+
'@keyframes ctscexin{from{opacity:0;transform:translate(-50%,8px)}to{opacity:1;transform:translate(-50%,0)}}'+
'.ctsc-d:active{background:rgba(255,255,255,.1)}.ctsc-d.on{color:#F5A524}.ctsc-d.on b{color:#F5A524}'+
/* past conversations: pulled down from the top */
'.ctsc-hsb{position:absolute;inset:0;z-index:8;background:rgba(0,0,0,.45);opacity:0;pointer-events:none;transition:opacity .25s}.ctsc-hsb.on{opacity:1;pointer-events:auto}'+
'.ctsc-hs{position:absolute;left:0;right:0;top:0;z-index:9;max-width:640px;margin:0 auto;max-height:78%;display:flex;flex-direction:column;background:rgba(14,18,24,.86);-webkit-backdrop-filter:blur(20px) saturate(140%);backdrop-filter:blur(20px) saturate(140%);border:1px solid rgba(255,255,255,.14);border-top:0;border-radius:0 0 18px 18px;box-shadow:0 14px 40px rgba(0,0,0,.5);transform:translateY(-102%);transition:transform .3s cubic-bezier(.2,.9,.3,1);padding-top:max(30px,calc(env(safe-area-inset-top,0px) + 4px))}'+
'.ctsc-hs.on{transform:none}.ctsc-hs.drag{transition:none}'+
'.ctsc-hs .hd{display:flex;align-items:center;gap:6px;padding:2px 4px 6px 14px;flex:none}.ctsc-hs .hd b{flex:1;font:800 15px/1.2 Inter,system-ui}'+
'.ctsc-hs .hd button{width:44px;height:44px;border:0;background:none;color:#fff;cursor:pointer;padding:0;display:flex;align-items:center;justify-content:center}'+
'.ctsc-hs .hd svg{width:22px;height:22px;stroke:currentColor;fill:none;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}'+
'.ctsc-hs .ls{flex:1;min-height:0;overflow-y:auto;overscroll-behavior:contain;padding:0 0 6px}'+
'.ctsc-hs .rw{display:flex;align-items:center;gap:10px;width:100%;min-height:52px;padding:6px 12px 6px 14px;border:0;border-top:1px solid rgba(255,255,255,.08);background:none;color:#fff;text-align:left;cursor:pointer;font-family:inherit}'+
'.ctsc-hs .rw:active,.ctsc-hs .rw.cur{background:rgba(255,255,255,.08)}'+
'.ctsc-hs .rw>i{flex:none;width:30px;height:30px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:rgba(255,255,255,.12)}.ctsc-hs .rw>i svg{width:16px;height:16px;stroke:#FFE7B0;fill:none;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}'+
'.ctsc-hs .rw span{flex:1;min-width:0}.ctsc-hs .rw b{display:block;font:600 14px/1.3 Inter,system-ui;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.ctsc-hs .rw small{display:block;margin-top:1px;font:500 12px/1.2 Inter,system-ui;color:rgba(255,255,255,.6);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'+
'.ctsc-hs .em{padding:16px 14px 18px;font:500 13px/1.4 Inter,system-ui;color:rgba(255,255,255,.7);text-align:center}'+
'.ctsc-hs .ctsc-gr{display:block;width:38px;height:4px;border-radius:2px;background:rgba(255,255,255,.35);margin:2px auto 8px;flex:none}'+
/* full screen: the app's bottom bar, the wrench and the Open-as-my-app pill step aside while the office is open */
'#app:has([data-ctsc]) #gnav,.view:has([data-ctsc])>.nav{display:none!important}'+
'body:has([data-ctsc]) #wr,body:has([data-ctsc]) .dlv-pop{display:none!important}'+
/* the lock note (crown jewel), unchanged */
'.ctsc-ov{position:absolute;inset:0;z-index:160;display:flex;flex-direction:column;background:#0B0F14}'+'.ctsc-bg{transition:opacity .45s ease}.ctsc-bg.fade{opacity:0}.ctsc-m{padding-top:108px;-webkit-mask-image:linear-gradient(transparent 90px,#000 122px);mask-image:linear-gradient(transparent 90px,#000 122px)}.ctsc-d[hidden]{display:none!important}.ctsc-f .snd{background:var(--acc,#F5A524)}.ctsc-d.on,.ctsc-d.on b{color:var(--acc,#F5A524)}.ctsc{overscroll-behavior-x:none}.ctsw-top{position:absolute;z-index:7;left:50%;transform:translateX(-50%);top:max(32px,calc(env(safe-area-inset-top,0px) + 6px));display:flex;flex-direction:column;align-items:center;gap:4px;max-width:calc(100% - 104px);pointer-events:none}.ctsw-role{display:flex;align-items:center;gap:7px;max-width:100%;height:38px;padding:0 13px 0 4px;border-radius:19px;background:rgba(0,0,0,.4);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);border:1px solid rgba(255,255,255,.2);box-shadow:0 2px 10px rgba(0,0,0,.3);color:#fff;font:600 13px/1.2 Inter,system-ui,sans-serif;white-space:nowrap;text-shadow:0 1px 2px rgba(0,0,0,.6)}.ctsw-role img{width:30px;height:30px;flex:none;border-radius:50%;object-fit:cover;object-position:50% 25%;border:2px solid var(--acc,#F5A524)}.ctsw-role b{flex:none;font-weight:800}.ctsw-role span{min-width:0;overflow:hidden;text-overflow:ellipsis;opacity:.88}.ctsc[data-who=alex] .ctsw-role{background:rgba(30,64,175,.62);border-color:rgba(147,197,253,.6)}.ctsw-role.pop{animation:ctswpop .35s ease-out}@keyframes ctswpop{from{opacity:0;transform:translateY(-4px)}to{opacity:1;transform:none}}.ctsw-dots{display:flex;pointer-events:auto}.ctsw-dots[hidden]{display:none}.ctsw-dot{width:26px;height:22px;padding:0;border:0;background:none;cursor:pointer;display:flex;align-items:center;justify-content:center;-webkit-tap-highlight-color:transparent}.ctsw-dot i{display:block;width:7px;height:7px;border-radius:4px;background:rgba(255,255,255,.5);box-shadow:0 1px 3px rgba(0,0,0,.55);transition:width .25s,background .25s}.ctsw-dot.on i{width:18px;background:var(--acc,#F5A524)}.ctsw-hint{font:600 11.5px/1.2 Inter,system-ui,sans-serif;color:rgba(255,255,255,.85);text-shadow:0 1px 3px rgba(0,0,0,.7);transition:opacity .6s;white-space:nowrap}.ctsw-hint.gone{opacity:0}.ctsc-m{transition:transform .22s ease-out}.ctsc-m.swd{transition:none}@media (prefers-reduced-motion:reduce){.ctsc-bg{transition:none}.ctsw-role.pop{animation:none}.ctsc-m{transition:none}}';
document.head.appendChild(css);

/* Jan 2 (Ezekiel): while the message window is open in any office, toasts step out of the way (hidden, never closed; a talking toast keeps talking)
   and a medium scrim fades in over the backdrop so the agent still moves but the glass bubbles read easily. Toasts in the office also sit at the top, never over the dock. */
(function(){var c2=document.createElement('style');c2.id='ctsc-scrim';c2.textContent=
'.ctsc-bg:before{content:"";position:absolute;inset:0;z-index:1;pointer-events:none;background:rgba(6,10,16,.40);opacity:0;transition:opacity .3s ease}'+
'.ctsc-typing .ctsc-bg:before{opacity:1}'+
'.ctsc-typing .ctsc-r.her .ctsc-b{background:linear-gradient(rgba(255,255,255,.20),rgba(255,255,255,.09)),rgba(12,16,22,.42);-webkit-backdrop-filter:blur(20px) saturate(140%);backdrop-filter:blur(20px) saturate(140%)}'+
'.ctsc-typing .ctsc-ex{opacity:0;visibility:hidden;pointer-events:none}'+
'body:has(.ctsc-typing) .ctfz,body:has(.ctsc-typing) .cetst,body:has(.ctsc-typing) #toast,body:has(.ctsc-typing) .toast,body:has(.ctsc-typing) .mppop{opacity:0!important;visibility:hidden!important;pointer-events:none!important}'+
'body:has([data-ctsc]) .cetst{bottom:auto!important;top:74px!important}';
document.head.appendChild(c2)})();

var SV=function(p){return '<svg viewBox="0 0 24 24" aria-hidden="true">'+p+'</svg>'};
var I={
 back:SV('<path d="M15 5l-7 7 7 7"/>'),
 up:SV('<path d="M6 15l6-6 6 6"/>'),
 snd:SV('<path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/>'),
 mute:SV('<path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M17 9l5 6M22 9l-5 6"/>'),
 mic:SV('<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>'),
 kb:SV('<rect x="2.5" y="6" width="19" height="12" rx="2.5"/><path d="M6 10h.01M9.5 10h.01M13 10h.01M16.5 10h.01M6.5 14h11"/>'),
 eye:SV('<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'),
 hv:SV('<path d="M12 21V8"/><path d="M12 8c0-2.5 1.6-4.3 3.6-5-0.1 2.6-1.4 4.4-3.6 5z"/><path d="M12 12.5c1.3-2.3 3.4-3.4 5.6-3.3-.8 2.3-2.9 3.6-5.6 3.3zM12 12.5c-1.3-2.3-3.4-3.4-5.6-3.3.8 2.3 2.9 3.6 5.6 3.3zM12 17c1.3-2.3 3.4-3.4 5.6-3.3-.8 2.3-2.9 3.6-5.6 3.3zM12 17c-1.3-2.3-3.4-3.4-5.6-3.3.8 2.3 2.9 3.6 5.6 3.3zM12 8c0-2.5-1.6-4.3-3.6-5 .1 2.6 1.4 4.4 3.6 5z"/>'),
 chat:SV('<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20.5l1.4-4.6A8 8 0 1 1 21 12z"/>'),
 plus:SV('<path d="M12 5v14M5 12h14"/>'),
 flag:SV('<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>'),
 send:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3.4 20.4l17.5-7.5a1 1 0 0 0 0-1.8L3.4 3.6a.9.9 0 0 0-1.3 1l2 6.4 9 1-9 1-2 6.4a.9.9 0 0 0 1.3 1z"/></svg>'
};
function qsQ(){var q=location.search;if(!/[?&]office=q(&|$)/.test(q))return null;var m=q.match(/[?&]qid=([^&]+)/);return {qid:m?decodeURIComponent(m[1]).slice(0,80):''}}
var SAMPLE_Q='Before I write the Mandarin ceiling page, was the AC drain line replaced or only cleared?';
function samplePages(){try{return (typeof PAGES!=='undefined'&&PAGES.paid)||[]}catch(e){return []}}

/* Backdrop: the poster shows at once (it is the layer's background); the video plays over it. Reduced motion: poster only. */

function calm(){try{return matchMedia('(prefers-reduced-motion: reduce)').matches}catch(e){return false}}
function bgHtml(k){var p=PER[k||WHO];return '<div class="ctsc-bg" aria-hidden="true" style="background-image:url('+p.bgp+')'+(p.pos?';background-position:'+p.pos:'')+'">'+(calm()?'':'<video autoplay muted loop playsinline disablepictureinpicture preload="metadata" poster="'+p.bgp+'" tabindex="-1"'+(p.pos?' style="object-position:'+p.pos+'"':'')+'><source src="'+p.bgv+'" type="video/mp4"></video>')+'</div>'}
var VIDS=[];
function vplay(v){if(!v||!v.isConnected||document.hidden||calm())return;v.muted=true;try{var p=v.play();if(p&&p.catch)p.catch(function(){})}catch(e){}}
function vdrop(v){try{v.pause();v.removeAttribute('src');var s=v.querySelector('source');if(s)s.remove();v.load()}catch(e){}if(v.parentNode)v.parentNode.removeChild(v)}
function vbind(root){var v=root.querySelector('.ctsc-bg video');if(!v)return;v.muted=true;
 var bad=function(){vdrop(v)};v.addEventListener('error',bad);var s=v.querySelector('source');if(s)s.addEventListener('error',bad);
 if(VIDS.indexOf(v)<0)VIDS.push(v);vplay(v)}
function vsweep(){VIDS=VIDS.filter(function(v){if(!v.isConnected){try{v.pause()}catch(e){}return false}return true})}
document.addEventListener('visibilitychange',function(){vsweep();VIDS.forEach(function(v){if(document.hidden){try{v.pause()}catch(e){}}else vplay(v)})});

/* Past conversations. Real: kept on this phone per adjuster (localStorage), newest first, 25 at most, 80 messages each.
   Sample: two sample conversations (the old scripted ones), plus anything said during this visit (memory only). */
var SAMPLE_TH={};
function sampleThreads(){if(SAMPLE_TH[WHO])return SAMPLE_TH[WHO];if(WHO!=='sophia')return (SAMPLE_TH[WHO]=PER[WHO].th());var now=Date.now(),P=samplePages(),w=P.filter(function(p){return p.st==='need'})[0];
 SAMPLE_TH[WHO]=[
  {id:'s1',at:now-3*3600e3,title:'Kitchen ceiling, Mandarin claim',msgs:[
   {r:'me',t:'Kitchen ceiling, Mandarin claim',img:AB+'/assets/claimphotos/ceiling.jpg'},
   {r:'her',t:'Thanks for the photo. Where did the water come from: the AC drain line, or the roof?',sm:1},
   {r:'me',t:'AC drain line. It backed up for weeks before anyone saw the stain.'},
   {r:'her',t:'That\'s exactly what homeowners search for. Your main article'+(w?', "'+w.t+'",':'')+' is ready for your OK'+(w&&w.a?', with '+w.a.length+' answers around it':'')+'.',sm:1,go:1}]},
  {id:'s2',at:now-26*3600e3,title:'Sophia asked about the Mandarin ceiling',msgs:[
   {r:'sys',t:'About your claim: the water claim'},
   {r:'her',t:SAMPLE_Q,sm:1},
   {r:'me',t:'Only cleared. The line is original to the house.'},
   {r:'her',t:'Thanks. I\'ll say the line was cleared, not replaced, and the page will wait for your OK.',sm:1}]}];
 return SAMPLE_TH[WHO]}
function lsKey(k){k=k||WHO;return k==='sophia'?'ct_sophia_threads:'+uid():'ct_office_'+k+':'+uid()}
function loadTh(smp,k){if(smp)return sampleThreads();try{var a=JSON.parse(localStorage.getItem(lsKey(k))||'[]');return Array.isArray(a)?a:[]}catch(e){return []}}
function saveTh(smp,th){if(!th||!th.msgs||!th.msgs.some(function(m){return m.r==='me'}))return; /* a room nobody spoke in is not a conversation */
 var L=loadTh(smp).filter(function(x){return x.id!==th.id});th.at=Date.now();L.unshift(th);
 if(smp){SAMPLE_TH[WHO]=L;return}
 L=L.slice(0,25).map(function(x){return {id:x.id,at:x.at,title:x.title,seed:x.seed||'',qid:x.qid||'',srv:x.srv||0,msgs:(x.msgs||[]).slice(-80).map(function(m){return {r:m.r,t:String(m.t||'').slice(0,4000),go:m.go?1:0,ph:m.img?1:0}})}});
 try{localStorage.setItem(lsKey(),JSON.stringify(L))}catch(e){try{localStorage.setItem(lsKey(),JSON.stringify(L.slice(0,8)))}catch(_){}}}
function when(t){var d=new Date(t||Date.now()),n=new Date(),y=new Date(n.getTime()-864e5);
 var hm=d.toLocaleTimeString([],{hour:'numeric',minute:'2-digit'});if(d.toDateString()===n.toDateString())return 'Today '+hm;if(d.toDateString()===y.toDateString())return 'Yesterday '+hm;
 return d.toLocaleDateString([],{month:'short',day:'numeric'})}
function esc(x){return String(x==null?'':x).replace(/[&<>"]/g,function(c){return '&#'+c.charCodeAt(0)+';'})}

/* The office markup. index.html shows it full screen (the app's bottom bar steps aside); the back arrow returns to where they came from. */
window.ctSophiaChat=function(){
 var q0=window.__ctscQ||{};WHO=(q0.seed||q0.qid!=null)&&ORDER.indexOf('sophia')>=0?'sophia':(PER[q0.who]&&ORDER.indexOf(q0.who)>=0?q0.who:ORDER[0]);
 var A=real()&&window.CT_ASSISTANT,E=PER.esther;if(A&&A.name&&/^[\w .'’-]{1,24}$/.test(String(A.name))){E.n=String(A.name);E.ph='Message '+E.n}
 if(A&&A.face&&A.face.url&&/^(https:\/\/claimtract\.(com|app))?\//.test(String(A.face.url)))E.face=String(A.face.url).replace(/^https:\/\/claimtract\.(com|app)/,'');
 FACE=PER[WHO].face;
 var smp=!real(),mute=false;try{mute=localStorage.getItem('ct_sophia_mute')==='1'}catch(e){}
 return '<div class="ctsc" data-ctsc>'+bgHtml()+
  '<button type="button" class="ctsc-tp ctsc-bk" data-ctscback aria-label="Back"><i>'+I.back+'</i></button>'+
  '<button type="button" class="ctsc-tp ctsc-snd'+(mute?' mute':'')+'" data-ctscsnd aria-label="'+(mute?'Turn Sophia\'s voice on':'Turn Sophia\'s voice off')+'"><i>'+(mute?I.mute:I.snd)+'</i></button>'+
  '<div class="ctsw-top"><div class="ctsw-role" data-ctswrole aria-live="polite"></div>'+
  '<div class="ctsw-dots" role="tablist" aria-label="Offices. Swipe left or right to switch."'+(ORDER.length<2?' hidden':'')+'>'+ORDER.map(function(k){var p=PER[k];return '<button type="button" role="tab" class="ctsw-dot'+(k===WHO?' on':'')+'" data-ctsw="'+k+'" aria-selected="'+(k===WHO)+'" aria-label="'+esc(p.n)+', '+esc(p.role)+'"><i></i></button>'}).join('')+'</div></div>'+
  '<div class="ctsc-m" role="log" aria-live="polite" aria-label="Conversation with Sophia. Pull down for past conversations."></div>'+
  '<div class="ctsc-ft">'+
   '<div class="ctsc-hv" hidden><canvas aria-hidden="true"></canvas><small data-ctschvs>Listening…</small><div class="bt"><button type="button" class="x" data-ctschvx aria-label="Stop and throw it away">&times;</button><button type="button" class="dn" data-ctschvdone>Done</button></div></div>'+
   '<form class="ctsc-f" hidden><div class="in"><textarea rows="1" placeholder="Message Sophia" maxlength="1000" enterkeyhint="send" aria-label="Message Sophia"></textarea><button type="button" class="x" data-ctsckbx aria-label="Close the keyboard">&times;</button></div><button type="submit" class="snd" aria-label="Send">'+I.send+'</button></form>'+
   '<div class="ctsc-dk" role="toolbar" aria-label="Talk to Sophia">'+
    '<button type="button" class="ctsc-d" data-ctscd="speak" aria-label="Speak" title="Speak">'+I.mic+'</button>'+
    '<button type="button" class="ctsc-d" data-ctscd="keys" aria-label="Keyboard" title="Keyboard">'+I.kb+'</button>'+
    '<button type="button" class="ctsc-d" data-ctscd="eyes" aria-label="Eyes" title="Eyes">'+I.eye+'</button>'+
    '<button type="button" class="ctsc-d" data-ctscd="harvest" aria-label="Harvest" title="Harvest">'+I.hv+'</button>'+
   '</div>'+
  '</div>'+
  '<div class="ctsc-hsb" data-ctschsx></div>'+
  '<div class="ctsc-hs" role="dialog" aria-label="Past conversations" aria-hidden="true"><div class="hd"><b>Past conversations</b><button type="button" data-ctschsx aria-label="Close past conversations">'+I.up+'</button></div><div class="ls"></div><i class="ctsc-gr" data-ctschsx></i></div>'+
  '<input type="file" accept="image/*" capture="environment" hidden data-ctsceye>'+
 '</div>'};

function claims(){try{if(real()&&window.__ctClaimEngine&&window.__ctClaimEngine.open){window.__ctClaimEngine.open();return}}catch(e){}try{C().go('claims')}catch(e){}}
function pages(focus){try{if(typeof openSheet==='function'){openSheet();if(focus!=null&&!real()&&typeof pagesFocus==='function')pagesFocus(focus);return}}catch(e){}try{C().go('claims')}catch(e){}}
function leave(root){try{if(root&&root.__stopAll)root.__stopAll()}catch(e){}try{var v=root&&root.querySelector&&root.querySelector('.ctsc-bg video');if(v)v.pause()}catch(e){}var ov=root&&root.closest&&root.closest('.ctsc-ov');if(ov){ov.remove();return}try{C().back()}catch(e){try{C().tab('home')}catch(_){}}}

/* The listening wave (BlogScoreboard's harvest line): drawn from the mic's AnalyserNode; a gentle synthetic wave when there is no mic (sample). */
function Wave(cv){var W={an:null,buf:null,raf:0,on:false};
 function frame(){if(!W.on)return;if(!cv.isConnected){W.on=false;return}var d=window.devicePixelRatio||1,w=cv.clientWidth||300,h=cv.clientHeight||74;
  if(cv.width!==Math.round(w*d)||cv.height!==Math.round(h*d)){cv.width=Math.round(w*d);cv.height=Math.round(h*d)}
  var g=cv.getContext('2d');g.setTransform(d,0,0,d,0,0);g.clearRect(0,0,w,h);g.lineWidth=2.4;g.lineJoin='round';g.lineCap='round';g.strokeStyle='rgba(255,255,255,.95)';g.shadowColor='rgba(0,0,0,.55)';g.shadowBlur=8;g.beginPath();
  var t=Date.now()/1000,mid=h/2,x,y,i;
  if(W.an&&W.buf){W.an.getByteTimeDomainData(W.buf);var n=W.buf.length,step=w/(n-1);for(i=0;i<n;i++){y=mid+((W.buf[i]-128)/128)*h*0.9;y=Math.max(2,Math.min(h-2,y));x=i*step;i?g.lineTo(x,y):g.moveTo(x,y)}}
  else{var e=0.55+0.45*Math.sin(t*1.7);for(x=0;x<=w;x+=3){var env=Math.sin((x/w)*Math.PI);y=mid+h*0.3*e*env*Math.sin(x*0.045+t*6)*Math.sin(x*0.011+t*1.3);x?g.lineTo(x,y):g.moveTo(x,y)}}
  g.stroke();W.raf=requestAnimationFrame(frame)}
 W.start=function(an){W.an=an||null;W.buf=an?new Uint8Array(an.fftSize):null;if(!W.on){W.on=true;frame()}};
 W.stop=function(){W.on=false;try{cancelAnimationFrame(W.raf)}catch(e){}W.an=null;W.buf=null;try{var g=cv.getContext('2d');g.clearRect(0,0,cv.width,cv.height)}catch(e){}};
 return W}
function micOpen(cb,fail){if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia)return fail();
 navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true}}).then(function(s){var M={st:s,ac:null,an:null};
  try{var AC=window.AudioContext||window.webkitAudioContext;M.ac=new AC();var src=M.ac.createMediaStreamSource(s);M.an=M.ac.createAnalyser();M.an.fftSize=1024;src.connect(M.an)}catch(e){}cb(M)}).catch(fail)}
function micClose(M){if(!M)return;try{M.st.getTracks().forEach(function(k){k.stop()})}catch(e){}try{M.ac&&M.ac.close()}catch(e){}}
function SRC(){return window.SpeechRecognition||window.webkitSpeechRecognition||null}
function lang(){var l=document.documentElement.lang;return l&&/^en/.test(l)?l:'en-US'}

function init(root){if(root.__ctsc)return;root.__ctsc=1;vbind(root);
 var smp=!real(),session='o'+Date.now().toString(36)+Math.random().toString(36).slice(2,6),Qo=window.__ctscQ||null;window.__ctscQ=null;
 var m=root.querySelector('.ctsc-m'),form=root.querySelector('.ctsc-f'),ta=form.querySelector('textarea'),sendB=form.querySelector('.snd'),dock=root.querySelector('.ctsc-dk'),
  hvP=root.querySelector('.ctsc-hv'),hvS=root.querySelector('[data-ctschvs]'),hvDn=root.querySelector('[data-ctschvdone]'),wave=Wave(hvP.querySelector('canvas')),
  hs=root.querySelector('.ctsc-hs'),hsb=root.querySelector('.ctsc-hsb'),hsL=hs.querySelector('.ls'),eyeIn=root.querySelector('[data-ctsceye]'),sndB=root.querySelector('[data-ctscsnd]');
 var busy=false,pend=null,muted=sndB.classList.contains('mute');
 /* the thread on screen: fresh = this visit's new conversation; cur may be a reopened past one */
 var fresh={id:session,at:Date.now(),title:'',seed:'',qid:'',msgs:[]},cur=fresh;
 function curSession(){return cur.id}

 /* ---- bubbles ---- */
 function scrollEnd(){m.scrollTop=m.scrollHeight}
 function row(msg,anim){var el;
  if(msg.r==='sys'){el=document.createElement('div');el.className='ctsc-sys'+(anim?' ctsc-up':'');el.textContent=msg.t;
   if(msg.btn){var b=document.createElement('button');b.type='button';b.className='ctsc-go';b.setAttribute(msg.btn[1],'');b.textContent=msg.btn[0];el.appendChild(b)}
   m.appendChild(el);scrollEnd();return el}
  el=document.createElement('div');el.className='ctsc-r '+(msg.r==='me'?'me':'her')+(anim?' ctsc-up':'');
  if(msg.r!=='me'){var av=document.createElement('img');av.src=FACE;av.alt='';el.appendChild(av)}
  var bb=document.createElement('div');bb.className='ctsc-b';
  if(msg.img){var im=document.createElement('img');im.src=msg.img;im.alt='';bb.appendChild(im)}
  bb.appendChild(document.createTextNode(msg.ph&&!msg.img?'(Photo)'+(msg.t&&msg.t!=='Photo'?' '+msg.t:''):msg.t));
  if(msg.seed){var s=document.createElement('span');s.className='sd';s.textContent=msg.seed;bb.appendChild(s)}
  if(msg.to){var g2=document.createElement('button');g2.type='button';g2.className='ctsc-go';g2.setAttribute('data-ctscto',msg.to);g2.textContent='Take me there';bb.appendChild(document.createElement('br'));bb.appendChild(g2)}
  if(msg.chip&&EACT[msg.chip]){var g3=document.createElement('button');g3.type='button';g3.className='ctsc-go';g3.setAttribute('data-ctscopen',msg.chip);g3.textContent='Open '+EACT[msg.chip][1];bb.appendChild(document.createElement('br'));bb.appendChild(g3)}
  if(msg.go){var g=document.createElement('button');g.type='button';g.className='ctsc-go';g.setAttribute('data-ctscpages','');g.textContent='Read it and approve';bb.appendChild(document.createElement('br'));bb.appendChild(g)}
  if(msg.sm){var k=document.createElement('span');k.className='sm';k.textContent='SAMPLE';bb.appendChild(k)}
  el.appendChild(bb);m.appendChild(el);scrollEnd();return el}
 function say(msg,anim,keep){if(keep!==false&&msg.r!=='sys'){cur.msgs.push(msg);if(msg.r==='me'&&!cur.title)cur.title=(cur.seed||msg.t||'Photo').slice(0,90);saveTh(smp,cur)}else if(keep!==false&&msg.r==='sys'&&!msg.btn){cur.msgs.push({r:'sys',t:msg.t})}return row(msg,anim!==false)}
 var tyEl=null;
 function typing(on){if(on){if(tyEl)return;tyEl=document.createElement('div');tyEl.className='ctsc-r her ctsc-ty ctsc-up';tyEl.setAttribute('aria-label',NM()+' is typing');tyEl.innerHTML='<img src="'+FACE+'" alt=""><div class="ctsc-b"><i></i><i></i><i></i></div>';m.appendChild(tyEl);scrollEnd()}
  else if(tyEl){tyEl.remove();tyEl=null}}
 function her(text,extra){typing(false);var msg={r:'her',t:String(text)};if(extra)for(var k in extra)msg[k]=extra[k];if(smp)msg.sm=1;say(msg);if(speakOn)speakOut(String(text))}
 function sys(t,btn){return say({r:'sys',t:t,btn:btn||null})}
 function clearRoom(){m.innerHTML='';tyEl=null}
 function show(th){stopAll();clearRoom();cur=th;(th.msgs||[]).forEach(function(x){row(x,false)});scrollEnd()}

 /* Dec 11 (owner, later): no lock inside the office any more. The office itself opens only where window.ctOfficeOk() allows it
    (the owner's preview for now); everyone else gets Sophia's walkthrough, so nothing here asks anyone to verify. */

 /* ---- sending ---- */
 var SMP_N=0;
 function sampleReply(kind){var P=PER[WHO];if(P.rep){if(kind!=='keys'&&P.rep[kind])return P.rep[kind];var L=P.rep.keys,n=RN[WHO]||0,r=L[Math.min(n,L.length-1)];RN[WHO]=n>=L.length-1?1:n+1;return r}
  if(kind==='speak')return {t:'Got it: the AC drain line on the Mandarin ceiling. Was the line replaced, or only cleared?'};
  if(kind==='eyes')return {t:'Thanks for the photo. Where did the water come from: the AC drain line, or the roof?'};
  if(kind==='seed')return {t:'That\'s the kind of first-hand detail homeowners trust. In your own office I write this into a page under your name, and it waits for your OK before anything goes live.',go:1};
  if(kind==='harvest')return {t:'Got all of it. In your own office I sort what you said into pages for your claims, and each one waits for your OK.',go:1};
  var S=[{t:'Got it. Which claim is this about? Tell me what happened and what the homeowner noticed first.'},
   {t:'That\'s exactly what homeowners search for. I\'d draft the main article from this, and it waits for your OK before anything goes live.',go:1},
   {t:'This is the sample office, so my answers here are scripted. Your own office answers every message for real, and starts clean every time you open it.'}];
  var r=S[Math.min(SMP_N,S.length-1)];SMP_N=SMP_N>=S.length-1?1:SMP_N+1;return r}
 function chunks(t,sd){var pre=sd?'Seed of inspiration: "'+sd+'"':'',room=1000-pre.length-24,out=[],w=String(t).split(/\s+/),c='';
  w.forEach(function(x){if(x.length>room)x=x.slice(0,room);if((c+' '+x).trim().length>room){out.push(c.trim());c=x}else c=(c+' '+x).trim()});if(c)out.push(c);
  return out.map(function(p,i){var part=out.length>1?' (part '+(i+1)+' of '+out.length+')':'';return pre?pre+part+'\n\n'+p:(part?part.trim()+'\n\n'+p:p)})}
 /* ask: the one way a message goes to Sophia (keyboard, speak, harvest). from: 'keys' puts a failed message back in the box. */
 function ask(text,o){o=o||{};if(busy||!text)return;busy=true;sendB.disabled=true;typing(true);
  var sd=o.seed||'',meEl=o.meEl||null;
  if(smp&&WHO==='esther'&&(o.kind||'keys')==='keys')return askEsther(text,o,meEl); /* esther-answers-first: every typed message goes to her live brain; no keyword matcher, no fixed line */
  if(smp){setTimeout(function(){busy=false;sendB.disabled=false;var r=sampleReply(o.kind||'keys');her(r.t,r.go?{go:1}:null);if(r.sys)sys(r.sys);if(sd){cur.seed='';}},900+Math.random()*700);return}
  if(WHO!=='sophia')return askTo(WHO,text,o,meEl);
  var P=chunks(text,sd),i=0,done=false;
  var t=setTimeout(function(){fail('Sophia is taking longer than usual.',true)},60000);
  function fail(msg,slow){if(done)return;done=true;clearTimeout(t);busy=false;sendB.disabled=false;typing(false);
   if(o.kind==='keys'&&!sd){if(meEl){meEl.remove();cur.msgs.pop();saveTh(smp,cur)}openKeys(text);sys(msg+' Your message is back in the box; send it again in a moment.');return}
   pend={text:text,o:{seed:sd,kind:o.kind}};sys(msg+' Nothing was lost.',['Send again','data-ctscagain'])}
  function next(){var body={message:P[i],session:curSession()};if(cur.qid)body.qid=cur.qid;if(sd)body.seed=sd;
   if(FND){body.text=body.message;body.cid=body.session+'-'+i+'-'+Date.now().toString(36)}
   C().api('POST',FND?'/api/owner/sofia/chat':'/api/app/sofia/chat',body).then(function(j){if(done)return;
    if(j&&j.ok&&j.reply){if(++i<P.length)return next();done=true;clearTimeout(t);busy=false;sendB.disabled=false;pend=null;
     var go=!FND&&(j.actions||[]).some(function(a){return a&&/show_pages|review|approve/i.test(String(a.type||a.action||''))});her(String(j.reply),go?{go:1}:null);return}
    if(j&&j.__s===503){done=true;clearTimeout(t);busy=false;sendB.disabled=false;typing(false);sys('This was not sent. '+OFF);return}
    fail(j&&j.__s===0?'No connection.':j&&j.__s===429?'Sophia has had a lot of messages today; try again later.':'Sophia could not answer just now.')
   }).catch(function(){fail('No connection.')})}
  next()}

 /* esther-answers-first (22 Dec 2026): the sample back office Esther. The live brain answers in words; the server returns open (one real screen, only for a command) and suggest (a tap chip, for a question).
    The page never opens a screen on its own for a question, and never invents a line when the brain is down: the person's message goes back in the box. */

 /* Dec 22: price, plan and trial questions belong to Alex. Open her panel with the question already asked. */
 function ctToAlex(q){var T=window.top,W=window;function go(){try{var F=(T.ctAlexAsk?T:(W.ctAlexAsk?W:null));if(F){F.ctAlexAsk(q);return true}}catch(e){}return false}
  if(go())return;var sc;try{sc=W.document.createElement('script');sc.src='/assets/ct-alex-sales.js?v=1222b';sc.onload=function(){setTimeout(go,400)};W.document.head.appendChild(sc)}catch(e){}}
 var EACT={setup:['go:setup','Set up'],photo:['su:photo','Your photo'],videos:['su:vids','Your videos'],logo:['go:logo','Your logo'],hours:['go:hours','Working hours'],profile:['go:edit','Name, license, service area'],assistant:['go:asst','Your assistant'],found:['go:found','Get found on Google'],front_desk:['go:messages','Front Desk'],prospects:['mf:people','Prospects'],clients:['mf:clients','Clients'],live_now:['mf:live','Live now'],activity:['tab:activity','Activity'],homepage:['hp:','Customize your homepage'],website:['go:mypage','My website'],share:['go:share','Share my website'],qr:['go:qr','QR code'],marketing_codes:['go:doors','Marketing codes'],articles:['go:articles','Articles'],bookings:['go:book','Bookings'],claim_folders:['go:binders','Claim folders'],homeowner_tools:['go:tools','Homeowner tools'],insights:['go:insights','What\u2019s working'],text_homeowner:['go:letters','Text a homeowner'],contact_card:['go:card','Contact card'],referrals:['go:earn','Referrals'],system:['go:plans','Your system']};
 function askEsther(text,o,meEl){var done=false,t=0;
  function end(){done=true;clearTimeout(t);busy=false;sendB.disabled=false;typing(false)}
  function back(msg){if(meEl){meEl.remove();cur.msgs.pop();saveTh(smp,cur);openKeys(text);sys(msg+' Your message is back in the box; send it again in a moment.');return}pend={text:text,o:{kind:o.kind}};sys(msg,['Send again','data-ctscagain'])}
  var hist=[];(cur.msgs||[]).forEach(function(x){if(x&&(x.r==='me'||x.r==='her')&&x.t&&!x.ph)hist.push({role:x.r==='me'?'user':'assistant',text:String(x.t).slice(0,900)})});
  hist=hist.slice(-14);if(!hist.length||hist[hist.length-1].role!=='user'||hist[hist.length-1].text!==String(text).slice(0,900))hist.push({role:'user',text:String(text).slice(0,900)});
  t=setTimeout(function(){if(done)return;end();back('Esther is taking longer than usual.')},14000);
  try{fetch('/api/pages/live/esther',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({surface:'app_sample',messages:hist,context:{page:'sample back office',adjuster_name:'Sample'}})}).then(function(r){return r.json().catch(function(){return null})}).then(function(d){if(done)return;
   if(d&&d.ok&&d.reply){end();var sg=d.suggest&&EACT[d.suggest]?d.suggest:null;her(String(d.reply),sg?{chip:sg}:null);
    if(d.open&&EACT[d.open]){try{window.top.__ctRun(EACT[d.open][0],text)}catch(e){}}
    if(d.handoff&&d.handoff.to==='alex'){var hq=String(d.handoff.question||text).slice(0,500);setTimeout(function(){ctToAlex(hq)},900)}return}
   end();back('Esther could not answer just now.')}).catch(function(){if(!done){end();back('No connection.')}})}catch(e){if(!done){end();back('No connection.')}}}

 /* Esther and Alex, real accounts. Alex never says more than what happened: sent, saved for later, or not sent. */
 var ALN=0;
 function askTo(k,text,o,meEl){var done=false,t=0;
  function end(){done=true;clearTimeout(t);busy=false;sendB.disabled=false;typing(false)}
  function back(msg){if(o.kind==='keys'&&meEl){meEl.remove();cur.msgs.pop();saveTh(smp,cur);openKeys(text);sys(msg+' Your message is back in the box; send it again in a moment.');return}
   pend={text:text,o:{kind:o.kind}};sys(msg,['Send again','data-ctscagain'])}
  if(FND&&k==='alex'&&typeof window.ctFounderGo==='function'){var kr=kwRoute(text);if(kr){end();her(kr.say);setTimeout(function(){try{if(window.ctFounderGo(kr.go))leave(root)}catch(e){}},900);return}}
  if(k==='alex'&&!FND){if(!window.ctFounderSend){end();return back('Not sent.')}
   window.ctFounderSend(text).then(function(s){if(done)return;end();
    if(s==='sent'){her(ALN++?'Sent. Ezekiel gets that too.':'Got it. That went to Ezekiel.');sys('Sent to Ezekiel');return}
    if(s==='saved'){her('You’re offline, so I saved it. It goes to Ezekiel when you’re back online.');return}
    back('Not sent.')},function(){if(!done){end();back('Not sent.')}});return}
  t=setTimeout(function(){if(done)return;end();back(NM()+' is taking longer than usual.')},30000);
  (FND?C().api('POST','/api/owner/alex/chat',{text:text.slice(0,1000),cid:'a'+Date.now().toString(36)+Math.random().toString(36).slice(2,7)}):C().api('POST','/api/app/alex',{q:text.slice(0,500),screen:'office',plan:st().plan})).then(function(j){if(done)return;
   if(j&&j.ok&&FND&&j.reply){end();her(String(j.reply));return}
   if(j&&j.ok&&j.answer){end();her(String(j.answer)+(j.how?'\n\n'+String(j.how):''),j.go?{to:String(j.go)}:null);return}
   if(j&&j.ok&&j.unknown){end();her('Good question. I don’t have that one yet, so I passed it to the team.');try{C().api('POST','/api/app/alex/unknown',{q:text.slice(0,500),screen:'office'})}catch(e){}return}
   end();back(j&&j.__s===0?'No connection.':NM()+' could not answer just now.')}).catch(function(){if(!done){end();back('No connection.')}})}

 /* ---- KEYBOARD ---- */
 function grow(){ta.style.height='auto';ta.style.height=Math.min(ta.scrollHeight,64)+'px'}
 function typ(){try{root.classList.toggle('ctsc-typing',!form.hidden)}catch(e){}}typ();try{new MutationObserver(typ).observe(form,{attributes:true,attributeFilter:['hidden']})}catch(e){}
 function openKeys(text){stopSpeak();if(hv)hvCancel(true);form.hidden=false;dockOn('keys');if(text!=null){ta.value=text;}grow();try{ta.focus();var n=ta.value.length;ta.setSelectionRange(n,n)}catch(_){}scrollEnd()}
 function closeKeys(){form.hidden=true;try{ta.blur()}catch(_){}dockOn(null)}
 ta.addEventListener('input',grow);
 ta.addEventListener('keydown',function(e){if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();submit()}});
 function submit(){var v=ta.value.trim();if(!v||busy)return;ta.value='';grow();var me=say({r:'me',t:v});var sd=cur.seed;ask(v,{kind:sd?'seed':'keys',meEl:me,seed:sd})}
 form.addEventListener('submit',function(e){e.preventDefault();submit()});
 function dockOn(k){[].forEach.call(dock.querySelectorAll('.ctsc-d'),function(b){b.classList.toggle('on',b.dataset.ctscd===k)})}

 /* ---- SOUND (her voice in SPEAK) ---- */
 function setMute(v){muted=v;try{localStorage.setItem('ct_sophia_mute',v?'1':'0')}catch(e){}sndB.classList.toggle('mute',v);sndB.querySelector('i').innerHTML=v?I.mute:I.snd;sndB.setAttribute('aria-label',v?'Turn '+NM()+'\'s voice on':'Turn '+NM()+'\'s voice off');if(v)try{speechSynthesis.cancel()}catch(e){}}
 function speakOut(text,then){if(muted||!window.speechSynthesis){if(then)then();return}
  try{speechSynthesis.cancel();var u=new SpeechSynthesisUtterance(text);u.lang=lang();u.rate=1;
   var vs=speechSynthesis.getVoices()||[],v=vs.filter(function(x){return /^en/i.test(x.lang)&&/female|samantha|aria|jenny|natural|google us english/i.test(x.name)})[0]||vs.filter(function(x){return /^en/i.test(x.lang)})[0];if(v)u.voice=v;
   var fin=false,f=function(){if(fin)return;fin=true;if(then)then()};u.onend=f;u.onerror=f;speechSynthesis.speak(u);setTimeout(function(){if(!speechSynthesis.speaking)f()},Math.max(4000,text.length*90))}catch(e){if(then)then()}}

 /* ---- SPEAK: hands-free conversation ---- */
 var speakOn=false,SP=null;
 function speakPanel(on,txt){hvP.hidden=!on;dock.hidden=!!on;if(on){hvDn.textContent='Stop';hvDn.classList.add('stop');hvDn.setAttribute('data-ctscstop','');hvDn.removeAttribute('data-ctschvdone');root.querySelector('[data-ctschvx]').hidden=true;hvS.textContent=txt||'Listening…'}
  else{hvDn.textContent='Done';hvDn.classList.remove('stop');hvDn.removeAttribute('data-ctscstop');hvDn.setAttribute('data-ctschvdone','');root.querySelector('[data-ctschvx]').hidden=false}}
 function startSpeak(){if(hv)hvCancel(true);closeKeys();speakOn=true;dockOn('speak');
  if(smp){speakPanel(true,'SAMPLE · in your own office the mic opens here');wave.start(null);
   SP={t:setTimeout(function(){if(!speakOn)return;say({r:'me',t:PER[WHO].me?PER[WHO].me.speak:'The Mandarin ceiling claim. Water came from the AC drain line.'});ask('x',{kind:'speak'});
    SP.t2=setTimeout(function(){if(speakOn)hvS.textContent='SAMPLE · sound on: she answers aloud'},2200)},1600)};return}
  var R=SRC();if(!R){speakOn=false;dockOn(null);openKeys();sys('This phone can’t turn your voice into words here. Type it instead.');return}
  speakPanel(true,'Listening…');wave.start(null);SP={M:null,r:null,off:false};var S=SP;
  micOpen(function(M){if(S.off||SP!==S){micClose(M);return}S.M=M;wave.start(M.an);listen()},function(){if(SP!==S)return;stopSpeak();openKeys();sys('I can’t hear you: the microphone is blocked. Type it instead.')});
  function listen(){if(S.off||SP!==S)return;if(busy){S.wait=setTimeout(listen,400);return}var r;try{r=new R()}catch(e){return}S.r=r;r.lang=lang();r.continuous=false;r.interimResults=true;
   hvS.textContent='Listening…';
   r.onresult=function(ev){var fin='',live='';for(var i=ev.resultIndex;i<ev.results.length;i++){var x=ev.results[i];if(x.isFinal)fin+=x[0].transcript;else live+=x[0].transcript}
    if(live)hvS.textContent='…'+live.slice(-70);
    if(fin.trim()){S.got=fin.trim()}};
   r.onerror=function(ev){if(ev&&(ev.error==='not-allowed'||ev.error==='service-not-allowed')){S.denied=true;stopSpeak();openKeys();sys('I can’t hear you: the microphone is blocked. Type it instead.')}};
   r.onend=function(){S.r=null;if(S.off||SP!==S||S.denied)return;var g=S.got;S.got='';
    if(g){say({r:'me',t:g});hvS.textContent=NM()+' is answering…';ask(g,{kind:'speak'});S.after=true;waitReply();return}
    setTimeout(listen,150)};
   try{r.start()}catch(e){setTimeout(listen,400)}}
  function waitReply(){if(S.off||SP!==S)return;if(busy){S.wait=setTimeout(waitReply,250);return}
   var last=cur.msgs[cur.msgs.length-1];if(last&&last.r==='her'&&!muted&&window.speechSynthesis){hvS.textContent=NM()+' is speaking…';var k=function(){if(!S.off&&SP===S&&!(window.speechSynthesis&&speechSynthesis.speaking))listen();else if(!S.off&&SP===S)S.wait=setTimeout(k,300)};S.wait=setTimeout(k,600)}
   else listen()}}
 function stopSpeak(){if(!speakOn&&!SP)return;speakOn=false;var S=SP;SP=null;if(S){S.off=true;clearTimeout(S.t);clearTimeout(S.t2);clearTimeout(S.wait);try{S.r&&S.r.abort()}catch(e){}micClose(S.M)}try{speechSynthesis.cancel()}catch(e){}wave.stop();speakPanel(false);dockOn(null)}

 /* ---- HARVEST: the open rant channel ---- */
 var hv=null,DONE_RX=/\b(i\s*'?\s*a?m\s+done|im\s+done)\b[.!]?\s*$/i;
 function harvest(sd){stopSpeak();closeKeys();if(hv)hvCancel(true);if(sd!=null)cur.seed=sd;hvP.hidden=false;dock.hidden=true;dockOn('harvest');
  hvS.textContent=smp?'SAMPLE · talk, then tap Done':'Listening… talk as long as you want, then tap Done';
  hv={fin:[],off:false};var H=hv;wave.start(null);
  if(smp)return;
  var R=SRC();if(!R){hvStop();return typeIt('This phone can’t turn your voice into words here. Type it instead'+(cur.seed?'; the seed goes with it.':'.'))}
  micOpen(function(M){if(H!==hv||H.off){micClose(M);return}H.M=M;wave.start(M.an);go()},function(){if(H!==hv)return;hvStop();typeIt('I can’t hear you: the microphone is blocked. Type it instead'+(cur.seed?'; the seed goes with it.':'.'))});
  function go(){if(H.off)return;var r;try{r=new R()}catch(e){return}H.sr=r;r.continuous=true;r.interimResults=true;r.lang=lang();
   r.onresult=function(ev){var live='';for(var i=ev.resultIndex;i<ev.results.length;i++){var X=ev.results[i],tx=X[0]&&X[0].transcript||'';if(X.isFinal){if(DONE_RX.test(tx.trim())){var rest=tx.trim().replace(DONE_RX,'').trim();if(rest)H.fin.push(rest);setTimeout(hvDone,0);return}H.fin.push(tx.trim())}else live+=tx}
    var all=(H.fin.join(' ')+' '+live).trim();hvS.textContent=all?'…'+all.slice(-80):'Listening… talk as long as you want, then tap Done'};
   r.onerror=function(ev){if(ev&&(ev.error==='not-allowed'||ev.error==='service-not-allowed')){H.denied=true;if(H.fin.length)return hvDone();hvStop();typeIt('I can’t hear you: the microphone is blocked. Type it instead.')}};
   r.onend=function(){if(!H.off&&!H.denied)setTimeout(go,150)}; /* keeps listening through pauses */
   try{r.start()}catch(e){}}}
 function hvStop(){if(!hv)return;var H=hv;hv=null;H.off=true;try{H.sr&&H.sr.stop()}catch(e){}micClose(H.M);wave.stop();hvP.hidden=true;dock.hidden=false;dockOn(null)}
 function typeIt(why){openKeys();if(why)sys(why)}
 function hvCancel(quiet){hvStop();if(!quiet){cur.seed='';sys('Okay, nothing was kept.')}}
 /* Ezeke Dec 13: no words under the four icons. While explainers are on, Esther says what each one is the first time it is tapped on this phone. */
 var EXL={speak:'Speak is a conversation. Talk to Sophia hands-free; she answers out loud, then listens again.',
  keys:'Keyboard is for typing to Sophia when you can\u2019t talk out loud.',
  eyes:'Eyes is your camera. Show Sophia a roof, a ceiling or a letter.',
  harvest:'Harvest is for the drive between jobs. Talk about the case as long as you want, tap Done, and Sophia turns it into pages under your name.'};
 function explain(k){var x=(PER[WHO].ex&&PER[WHO].ex[k])||(EXL[k]||'').replace(/Sophia/g,NM()),xk=(WHO==='sophia'?'':WHO+'_')+k;if(!x)return;try{if(localStorage.getItem('ct_exp_off')==='1'||localStorage.getItem('ct_exsc_'+xk)==='1')return;localStorage.setItem('ct_exsc_'+xk,'1')}catch(e){return}
  var old=root.querySelector('.ctsc-ex');if(old)old.remove();var d=document.createElement('div');d.className='ctsc-ex';d.setAttribute('role','status');
  d.innerHTML='<img src="'+AB+'/assets/esther-face.png" alt="" onerror="this.remove()"><div><b>Esther</b></div>';d.lastChild.appendChild(document.createTextNode(x));
  d.onclick=function(){d.remove()};root.appendChild(d);setTimeout(function(){if(d.parentNode)d.remove()},9000)}
 /* Ezeke Dec 13: the sample Harvest runs his way: a rant between job sites, then Sophia asks for whatever is missing of who, what,
    why, where, when and how, and only then looks for what homeowners are searching. */
 var HVS=[{r:'me',t:'The Orange Park roof. Citizens sent a field adjuster who stayed twenty minutes, never got on the roof, and called it wear and tear. Half the back slope has creased shingles, you can see it from the yard. Now the desk adjuster wants a re-inspection before they\u2019ll even look at my estimate. That\u2019s not what the policy says.'},
  {r:'her',t:'Got it. Before I look anything up, I need what\u2019s missing: when did the wind come through, and when was the inspection? And how is the damage documented right now?'},
  {r:'me',t:'The storm was October 9. Inspection was November 2. I\u2019ve got ladder photos of the creased tabs on the back slope.'},
  {r:'her',t:'That\u2019s everything I need. Now I\u2019m looking at what Orange Park homeowners search about wind damage called wear and tear, and what\u2019s already written about it.'},
  {r:'her',t:'Found it. Homeowners keep asking why a storm claim got called wear and tear, and whether the carrier can make them wait for a re-inspection. I drafted a case study from your story and two answers, all under your name. Each one waits for your OK.',go:1}];
 function hvSample(){var th=cur,i=0;(function nx(){if(cur!==th||i>=HVS.length){busy=false;return}var x=HVS[i++];
  if(x.r==='me'){say({r:'me',t:x.t});setTimeout(nx,i===1?700:1500);return}
  busy=true;typing(true);setTimeout(function(){if(cur!==th){busy=false;return}her(x.t,x.go?{go:1}:null);setTimeout(nx,i===HVS.length?0:1800)},1300+Math.random()*500)})()}
 function hvDone(){if(!hv)return;var t=hv.fin.join(' ').replace(/\s+/g,' ').trim(),sd=cur.seed;hvStop();
  if(smp&&!sd){hvSample();return}
  if(smp){say({r:'me',t:'(Your words would show here.)'});ask('x',{kind:sd?'seed':'harvest'});cur.seed='';return}
  if(!t){sys('I didn’t catch any words that time.',['Try again','data-ctschvagain']);return}
  say({r:'me',t:t});ask(t,{kind:'harvest',seed:sd});cur.seed=''}

 /* ---- EYES: show Sophia something ---- */
 function eyes(){stopSpeak();if(hv)hvCancel(true);closeKeys();
  if(smp){var EM=PER[WHO].me?PER[WHO].me.eyes:['Kitchen ceiling, Mandarin claim',AB+'/assets/claimphotos/ceiling.jpg'];say({r:'me',t:EM[0],img:EM[1]});ask('x',{kind:'eyes'});return}
  try{eyeIn.value='';eyeIn.click()}catch(e){}}
 eyeIn.addEventListener('change',function(){var f=eyeIn.files&&eyeIn.files[0];if(!f)return;var u='';try{u=URL.createObjectURL(f)}catch(e){}
  say({r:'me',t:'Photo',img:u});
  if(FND)sys(NM()+' can’t see photos here yet. Tell her what it shows.');else if(WHO==='alex')sys('Screenshots can’t reach Ezekiel from here yet. Tell Alex what’s on the screen and she’ll send that.');else if(WHO==='esther')sys(NM()+' can’t see photos here yet. Tell her what it shows. To keep the photo with a claim, add it in Your claims.',['Open Your claims','data-ctscclaims']);else sys('Sophia can’t see photos in the office yet. Tell her what it shows and she’ll write from that. To keep the photo with a claim, add it in Your claims.',['Open Your claims','data-ctscclaims']);openKeys()});

 /* ---- past conversations: pull down from the top ---- */
 var hsOpen=false,NOTES=[];
 function hsBuild(){var L=loadTh(smp).filter(function(x){return x.msgs&&x.msgs.length}),h='';
  if(cur!==fresh)h+='<button type="button" class="rw" data-ctschnew><i>'+I.plus+'</i><span><b>New conversation</b><small>A clean room</small></span></button>';
  var nl=WHO!=='sophia'?0:smp?1:NOTES.length;if(nl)h+='<button type="button" class="rw" data-ctschnotes><i>'+I.flag+'</i><span><b>Things you flagged</b><small>'+nl+' noted for you to act on</small></span></button>';
  h+=L.map(function(x){var n=x.msgs.filter(function(y){return y.r!=='sys'}).length;return '<button type="button" class="rw'+(x.id===cur.id?' cur':'')+'" data-ctscth="'+esc(x.id)+'"><i>'+I.chat+'</i><span><b>'+esc(x.title||'Conversation')+'</b><small>'+esc(when(x.at))+' · '+n+' message'+(n===1?'':'s')+(x.srv?' · from Sophia’s history':'')+'</small></span></button>'}).join('');
  if(!L.length)h+='<p class="em">No past conversations yet. Each time you open the office it starts clean; what you say here shows up in this list.</p>';
  hsL.innerHTML=h}
 function hsShow(on){hsOpen=on;hs.classList.remove('drag');hs.style.transform='';hs.classList.toggle('on',on);hsb.classList.toggle('on',on);hsb.style.opacity='';hs.setAttribute('aria-hidden',on?'false':'true');if(on){hsBuild();hsL.scrollTop=0}}
 function reopen(id){var th=loadTh(smp).filter(function(x){return x.id===id})[0];if(!th)return;hsShow(false);if(th.id===cur.id)return;show(th)}
 function showNotes(){hsShow(false);var L=smp?[{text:'The street name worries the homeowner',claim:'Palm Ave claim'}]:NOTES;show({id:'notes',title:'',msgs:[]});
  row({r:'sys',t:(smp?'SAMPLE. ':'')+'Here’s what you flagged for me. These are yours to act on before anything goes out.'},false);
  L.forEach(function(x){var d=document.createElement('textarea');d.innerHTML=String(x.text||'');row({r:'her',t:(d.value||'')+(x.claim?' · '+String(x.claim):''),sm:smp?1:0},false)})}
 function backToFresh(){show(fresh)}
 /* pull gesture: touch, mouse drag, or a wheel/trackpad pull while the conversation is at its top */
 var py=null,pdy=0,pmouse=false;
 function pStart(y){if(hsOpen||m.scrollTop>2)return;py=y;pdy=0}
 function pMove(y,e){if(swH){py=null;return}if(py==null)return;pdy=y-py;if(pdy<=0){if(pdy<-8)py=null;hs.classList.remove('drag');hs.style.transform='';hsb.style.opacity='';return}
  if(m.scrollTop>2){py=null;return}if(pdy>6){hs.classList.add('drag');if(!hs.__b){hsBuild();hs.__b=1}var h=hs.offsetHeight||300;hs.style.transform='translateY('+Math.min(0,pdy*1.1-h)+'px)';hsb.style.opacity=String(Math.min(1,pdy/160));if(e&&e.cancelable)e.preventDefault()}}
 function pEnd(){if(py==null)return;py=null;hs.__b=0;var go=pdy>70;pdy=0;hsShow(go)}
 m.addEventListener('touchstart',function(e){var t=e.touches&&e.touches[0];if(t)pStart(t.clientY)},{passive:true});
 m.addEventListener('touchmove',function(e){var t=e.touches&&e.touches[0];if(t)pMove(t.clientY,e)},{passive:false});
 m.addEventListener('touchend',pEnd);m.addEventListener('touchcancel',pEnd);
 m.addEventListener('mousedown',function(e){if(e.button!==0||e.target.closest('button'))return;pmouse=true;pStart(e.clientY)});
 document.addEventListener('mousemove',function(e){if(pmouse&&root.isConnected)pMove(e.clientY,e)});
 document.addEventListener('mouseup',function(){if(pmouse){pmouse=false;pEnd()}});
 var wacc=0,wt=0;m.addEventListener('wheel',function(e){if(hsOpen||m.scrollTop>2||e.deltaY>=0){wacc=0;return}wacc+=-e.deltaY;clearTimeout(wt);wt=setTimeout(function(){wacc=0},350);if(wacc>90){wacc=0;hsShow(true)}},{passive:true});
 /* pushing the list back up closes it */
 var cy=null;hs.addEventListener('touchstart',function(e){var t=e.touches[0];cy=(hsL.scrollTop>0&&e.target.closest('.ls'))?null:t.clientY},{passive:true});
 hs.addEventListener('touchmove',function(e){if(cy==null)return;var d=e.touches[0].clientY-cy;if(d<0){hs.classList.add('drag');hs.style.transform='translateY('+d+'px)';if(e.cancelable)e.preventDefault()}},{passive:false});
 hs.addEventListener('touchend',function(e){if(cy==null)return;var d=(e.changedTouches[0]||{}).clientY-cy;cy=null;hs.classList.remove('drag');hs.style.transform='';if(d<-60)hsShow(false)});
 document.addEventListener('keydown',function(e){if(e.key!=='Escape'||!root.isConnected)return;if(hsOpen)return hsShow(false)});

 /* ---- Dec 14 (Ezeke): no switcher bar; swipe left or right to go from office to office. Laptop: drag sideways, a sideways trackpad swipe,
    or the arrow keys. The dots under the name show where you are, and tapping one goes there too (nobody gets stuck in one office). ---- */
 var swX=null,swY=0,swDX=0,swH=false,swMouse=false,swLock=0;
 function swOk(t){return !hsOpen&&ORDER.length>1&&!(t&&t.closest&&t.closest('.ctsc-f,.ctsc-hv,.ctsc-hs,.ctsc-hsb,.ctsc-dk,.ctsc-tp,.ctsw-dots'))}
 function step(d){var i=ORDER.indexOf(WHO)+d;if(i<0||i>=ORDER.length){m.style.transform='translateX('+(-d*16)+'px)';setTimeout(function(){m.style.transform=''},170);return}
  swLock=Date.now();try{localStorage.setItem('ct_office_swiped','1')}catch(e){}var h=root.querySelector('.ctsw-hint');if(h)h.remove();setWho(ORDER[i])}
 function swStart(x,y,t){if(!swOk(t)){swX=null;return}swX=x;swY=y;swDX=0;swH=false}
 function swMove(x,y,e){if(swX==null)return;var dx=x-swX,dy=y-swY;swDX=dx;
  if(!swH){if(Math.abs(dx)>12&&Math.abs(dx)>Math.abs(dy)*1.3)swH=true;else if(Math.abs(dy)>14){swX=null;return}}
  if(swH){m.classList.add('swd');m.style.transform='translateX('+dx*.35+'px)';if(e&&e.cancelable)e.preventDefault()}}
 function swEnd(){if(swX==null)return;var dx=swDX,h=swH;swX=null;m.classList.remove('swd');m.style.transform='';setTimeout(function(){swH=false},0);
  if(h&&Math.abs(dx)>55)step(dx<0?1:-1)}
 root.addEventListener('touchstart',function(e){var t=e.touches&&e.touches[0];if(t&&e.touches.length===1)swStart(t.clientX,t.clientY,e.target)},{passive:true,capture:true});
 root.addEventListener('touchmove',function(e){var t=e.touches&&e.touches[0];if(t)swMove(t.clientX,t.clientY,e)},{passive:false,capture:true});
 root.addEventListener('touchend',swEnd,true);root.addEventListener('touchcancel',swEnd,true);
 root.addEventListener('mousedown',function(e){if(e.button!==0||e.target.closest('button,textarea,input'))return;swMouse=true;swStart(e.clientX,e.clientY,e.target)},true);
 document.addEventListener('mousemove',function(e){if(swMouse&&root.isConnected)swMove(e.clientX,e.clientY,e)});
 document.addEventListener('mouseup',function(){if(swMouse){swMouse=false;swEnd()}});
 var swAcc=0,swT=0;root.addEventListener('wheel',function(e){if(Math.abs(e.deltaX)<=Math.abs(e.deltaY)||!swOk(e.target))return;if(e.cancelable)e.preventDefault();
  if(Date.now()-swLock<700){swAcc=0;return}swAcc+=e.deltaX;clearTimeout(swT);swT=setTimeout(function(){swAcc=0},250);if(Math.abs(swAcc)>110){var d=swAcc>0?1:-1;swAcc=0;step(d)}},{passive:false});
 document.addEventListener('keydown',function(e){if(!root.isConnected||hsOpen||ORDER.length<2||e.altKey||e.ctrlKey||e.metaKey)return;var t=e.target;if(t&&(t.tagName==='TEXTAREA'||t.tagName==='INPUT'||t.isContentEditable))return;
  if(e.key==='ArrowRight'){e.preventDefault();step(1)}else if(e.key==='ArrowLeft'){e.preventDefault();step(-1)}});
 (function(){var seen=false;try{seen=localStorage.getItem('ct_office_swiped')==='1'}catch(e){}if(seen||ORDER.length<2)return;var top=root.querySelector('.ctsw-top');if(!top)return;
  var others=ORDER.filter(function(k){return k!==WHO}).map(function(k){return PER[k].n});var h=document.createElement('small');h.className='ctsw-hint';h.textContent='Swipe for '+others.join(' and ');top.appendChild(h);
  setTimeout(function(){h.classList.add('gone');setTimeout(function(){h.remove()},700)},5000)})();

 /* ---- one tap handler ---- */
 root.addEventListener('click',function(e){var t=e.target.closest('button,[data-ctschsx]');if(!t||!root.contains(t))return;
  if(t.hasAttribute('data-ctsw')){e.preventDefault();return setWho(t.getAttribute('data-ctsw'))}
  if(t.hasAttribute('data-ctscopen')){e.preventDefault();var E2=EACT[t.getAttribute('data-ctscopen')];if(E2){stopAll();try{window.top.__ctRun(E2[0],'')}catch(x){}}return}
  if(t.hasAttribute('data-ctscto')){e.preventDefault();var to=t.getAttribute('data-ctscto');stopAll();try{if(to==='introgate'&&window.ctIntroGate)window.ctIntroGate(function(){});else if(to==='cardvideos'&&window.ctCardVideos)window.ctCardVideos();else C().go(to)}catch(x){}return}
  if(t.hasAttribute('data-ctscback')){e.preventDefault();if(hsOpen)return hsShow(false);if(cur!==fresh)return backToFresh();return leave(root)}
  if(t.hasAttribute('data-ctschsx')){e.preventDefault();return hsShow(false)}
  if(t.hasAttribute('data-ctscsnd')){e.preventDefault();return setMute(!muted)}
  if(t.hasAttribute('data-ctscth')){e.preventDefault();return reopen(t.getAttribute('data-ctscth'))}
  if(t.hasAttribute('data-ctschnew')){e.preventDefault();hsShow(false);return backToFresh()}
  if(t.hasAttribute('data-ctschnotes')){e.preventDefault();return showNotes()}
  if(t.hasAttribute('data-ctscpages')){e.preventDefault();var P=samplePages(),i=-1;P.forEach(function(p,k){if(i<0&&p.st==='need')i=k});return pages(smp&&i>=0?i:null)}
  if(t.hasAttribute('data-ctscclaims')){e.preventDefault();return claims()}
  if(t.hasAttribute('data-ctschvx')){e.preventDefault();return hvCancel()}
  if(t.hasAttribute('data-ctsckbx')){e.preventDefault();return closeKeys()}
  if(t.hasAttribute('data-ctscstop')){e.preventDefault();return stopSpeak()}
  if(t.hasAttribute('data-ctscd')){e.preventDefault();var k=t.getAttribute('data-ctscd');explain(k);
   if(k==='keys'){if(!form.hidden)return closeKeys();return openKeys()}
   if(k==='speak')return speakOn?stopSpeak():startSpeak();
   if(k==='eyes')return eyes();
   if(k==='harvest')return harvest(null)}
  if(t.hasAttribute('data-ctschvdone')){e.preventDefault();return hvDone()}
  if(t.hasAttribute('data-ctschvagain')){e.preventDefault();return harvest(null)}
  if(t.hasAttribute('data-ctscagain')){e.preventDefault();var p=pend;if(!p||busy)return;pend=null;var b=t.closest('.ctsc-sys');if(b)b.remove();return ask(p.text,p.o)}
 });
 function stopAll(){stopSpeak();if(hv)hvStop();try{speechSynthesis.cancel()}catch(e){}}
 root.__stopAll=stopAll;
 /* leaving the app tab while listening: stop the mic */
 var mo=new MutationObserver(function(){if(!root.isConnected){stopAll();mo.disconnect()}});mo.observe(document.body,{childList:true,subtree:true});

 /* ---- real account: things flagged, and Sophia's history for the pull-down list ---- */
 if(!smp){
  if(!FND)try{C().api('GET','/api/app/sofia/notes').then(function(j){if(j&&j.ok&&j.notes)NOTES=j.notes}).catch(function(){})}catch(e){}
  try{C().api('GET',FND?'/api/owner/sofia/history':'/api/app/sofia/history').then(function(j){if(!j||!j.ok||!j.messages||!j.messages.length)return;var L=loadTh(false,'sophia'),have={};L.forEach(function(x){have[x.id]=1});
   if(FND){if(L.length)return; /* the founder routes send no conversation keys: this phone's list wins; else one 'Earlier' conversation, oldest first */
    var FM=j.messages.slice(0,160).reverse().map(function(x){return {r:x.from==='me'?'me':'her',t:String(x.text||'')}}).filter(function(x){return x.t});if(!FM.length)return;
    var ff=FM.filter(function(x){return x.r==='me'})[0];L.push({id:'founder-earlier',at:Date.parse(j.messages[0].at)||Date.now(),title:(ff?ff.t:'Earlier with Sophia').slice(0,90),srv:1,msgs:FM});
    try{localStorage.setItem(lsKey('sophia'),JSON.stringify(L))}catch(e){}if(hsOpen&&WHO==='sophia')hsBuild();return}
   var G={},order=[];j.messages.forEach(function(x){var k=x.session||'h';if(!G[k]){G[k]=[];order.push(k)}G[k].push(x)});
   if(!j.messages[0].session&&L.length)return; /* no sessions on the server side: this phone's list is the better one */
   order.forEach(function(k){if(have[k]||k===session)return;var M=G[k].map(function(x){return {r:x.role==='user'?'me':'her',t:String(x.text||'')}}).filter(function(x){return x.t});if(!M.length)return;
    var f=M.filter(function(x){return x.r==='me'})[0];var at=Date.parse(G[k][G[k].length-1].at)||Date.now();L.push({id:k,at:at,title:(f?f.t:'Conversation').slice(0,90),srv:1,msgs:M})});
   L.sort(function(a,b){return (b.at||0)-(a.at||0)});try{localStorage.setItem(lsKey('sophia'),JSON.stringify(L.slice(0,25)))}catch(e){}if(hsOpen&&WHO==='sophia')hsBuild()}).catch(function(){})}catch(e){}
 }

 /* ---- the switcher. Each person keeps her own room for the visit; the backdrop cross-fades; her name, face, color and
    message box follow; Harvest is Sophia's alone. ---- */
 if(!smp&&PER.esther.hello2)PER.esther.hello=PER.esther.hello2.replace('Esther',PER.esther.n);
 var rooms={},roleEl=root.querySelector('[data-ctswrole]');rooms[WHO]=fresh;
 function paint(){var p=PER[WHO];root.setAttribute('data-who',WHO);root.style.setProperty('--acc',p.c);FACE=p.face;
  [].forEach.call(root.querySelectorAll('[data-ctsw]'),function(b){var on=b.getAttribute('data-ctsw')===WHO;b.classList.toggle('on',on);b.setAttribute('aria-selected',String(on))});
  roleEl.innerHTML='<img src="'+esc(p.face)+'" alt=""><b>'+esc(p.n)+'</b><span>· '+esc(p.role)+'</span>';roleEl.classList.remove('pop');void roleEl.offsetWidth;roleEl.classList.add('pop');
  ta.placeholder=p.ph;ta.setAttribute('aria-label',p.ph);m.setAttribute('aria-label','Conversation with '+p.n+'. Pull down for past conversations.');dock.setAttribute('aria-label','Talk to '+p.n);
  sndB.setAttribute('aria-label','Turn '+p.n+'’s voice '+(muted?'on':'off'));
  var h=dock.querySelector('[data-ctscd="harvest"]');if(h)h.hidden=WHO!=='sophia'}
 function greet(){var p=PER[WHO];if(p.note)sys(p.note);say({r:'her',t:p.hello,sm:smp?1:0},true,true)}
 function setWho(k){if(!PER[k]||k===WHO)return;stopAll();closeKeys();if(hsOpen)hsShow(false);busy=false;sendB.disabled=false;typing(false);pend=null;
  var old=root.querySelector('.ctsc-bg'),tmp=document.createElement('div');tmp.innerHTML=bgHtml(k);var nb=tmp.firstChild;nb.classList.add('fade');
  old.parentNode.insertBefore(nb,old.nextSibling);var v=nb.querySelector('video');if(v){v.muted=true;v.addEventListener('error',function(){vdrop(v)});VIDS.push(v);vplay(v)}
  requestAnimationFrame(function(){requestAnimationFrame(function(){nb.classList.remove('fade')})});
  setTimeout(function(){[].forEach.call(root.querySelectorAll('.ctsc-bg'),function(b){if(b!==nb){var ov=b.querySelector('video');if(ov)vdrop(ov);b.remove()}})},520);
  WHO=k;paint();
  if(!rooms[k]){rooms[k]={id:'o'+Date.now().toString(36)+k,at:Date.now(),title:'',seed:'',qid:'',msgs:[]};fresh=rooms[k];show(fresh);greet()}else{fresh=rooms[k];show(fresh)}}
 root.__setWho=setWho;
 paint();if(!(Qo&&(Qo.seed||Qo.qid!=null)))greet();

 /* ---- what the room holds on open: nothing, unless a seed (or Sophia's own question) brought them here ---- */
 if(Qo&&Qo.seed){cur.seed=Qo.seed;cur.title=Qo.seed.slice(0,90);say({r:'her',t:'Tell me about your experience with this.',seed:Qo.seed,sm:smp?1:0},true,false);cur.msgs.push({r:'her',t:'Tell me about your experience with this.\n“'+Qo.seed+'”'});return harvest(Qo.seed)}
 if(Qo&&Qo.qid!=null&&(Qo.qid||smp)){
  if(smp){cur.title='Sophia asked about the Mandarin ceiling';say({r:'her',t:SAMPLE_Q,sm:1},true,false);cur.msgs.push({r:'her',t:SAMPLE_Q});return}
  typing(true);C().api('GET','/api/app/sofia/question?id='+encodeURIComponent(Qo.qid)).then(function(j){typing(false);
   if(j&&j.ok&&j.text){cur.qid=Qo.qid;cur.title='Sophia’s question';if(j.claim)row({r:'sys',t:'About your claim: '+String(j.claim)},true);say({r:'her',t:String(j.text)},true,false);cur.msgs.push({r:'her',t:String(j.text)})}}).catch(function(){typing(false)})}
}

/* Open the office: optionally with a seed (Harvest) or Sophia's question. Paid: the Sophia tab. Sample: the office over the sample app
   (its back arrow closes it). Real freemium: the office isn't theirs yet, so nothing opens here. */
window.ctSophiaOffice=function(o){o=o||{};if(!(window.ctOfficeOk&&window.ctOfficeOk())){if(typeof window.ctSophiaWalk==='function')window.ctSophiaWalk(o.seed||'');return}window.__ctscQ={qid:o.qid!=null?String(o.qid).slice(0,80):null,seed:String(o.seed||'').slice(0,200),who:PER[o.who]?o.who:''};var c=C();if(!c)return;
 var live=document.querySelector('[data-ctsc]');if(live&&live.__setWho&&!window.__ctscQ.seed&&window.__ctscQ.qid==null){window.__ctscQ=null;live.__setWho(PER[o.who]&&ORDER.indexOf(o.who)>=0?o.who:ORDER[0]);return}
 if(st().plan!=='free'){try{c.tab('sophia')}catch(e){}return}
 if(!real()){var host=document.getElementById('app')||document.body,old=host.querySelector('.ctsc-ov');if(old)old.remove();var ov=document.createElement('div');ov.className='ctsc-ov';ov.innerHTML=window.ctSophiaChat();host.appendChild(ov);return}
 window.__ctscQ=null;try{c.tab('sophia')}catch(e){}};
/* Founder dashboard: the office over the dashboard (its back arrow closes it). Founder only: the dashboard's install block sets FND. */
window.ctFounderOffice=function(o){if(!FND)return;o=o||{};window.__ctscQ={qid:null,seed:'',who:PER[o.who]&&ORDER.indexOf(o.who)>=0?o.who:''};
 var live=document.querySelector('[data-ctsc]');if(live&&live.__setWho){window.__ctscQ=null;live.__setWho(PER[o.who]&&ORDER.indexOf(o.who)>=0?o.who:ORDER[0]);return}
 var ov=document.createElement('div');ov.className='ctsc-ov';ov.style.position='fixed';ov.style.zIndex='2147483000';ov.innerHTML=window.ctSophiaChat();document.body.appendChild(ov);window.__ctscQ=null};
function scan(){vsweep();var a=document.querySelectorAll('[data-ctsc]');for(var i=0;i<a.length;i++)init(a[i])}
new MutationObserver(scan).observe(document.documentElement,{childList:true,subtree:true});scan();
/* if the Sophia tab was drawn before this file loaded, draw it again as the office */
try{var c=C();if(c&&c.cur&&c.cur()==='sophia'&&st().plan!=='free'&&window.ctOfficeOk&&window.ctOfficeOk()&&!document.querySelector('[data-ctsc]'))c.tab('sophia')}catch(e){}
/* ?office=q&qid=<id>: Sophia called the adjuster in with a question; open the office once the app has drawn */
(function(){var q=qsQ();if(!q||!(window.ctOfficeOk&&window.ctOfficeOk()))return;var n=0;(function w(){var c=C(),S=st();if(c&&c.cur&&c.cur()&&!(S.R&&!S.ME)){if(S.R&&S.plan==='free')return;setTimeout(function(){window.ctSophiaOffice(q)},S.R?0:600);return}if(++n<80)setTimeout(w,150)})()})();
})();
