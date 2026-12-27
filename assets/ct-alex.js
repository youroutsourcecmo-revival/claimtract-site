/* Esther (was Alex until Nov 29), the adjuster's chief of staff (text guide in the back office).
   Opens from any [data-alex] element. First open: she introduces herself.
   Answers: server first (/api/app/alex, Gemini on the box) when signed in, else the local map below.
   Unknown questions go to /api/app/alex/unknown so Ezekiel gets a Captain alert, and Alex follows up later. */
(function(){
var K_INTRO='ct_alex_intro',K_LOG='ct_alex_log',busy=false,box=null;
function C(){return window.__ct||{}}
function st(){try{return C().state()}catch(e){return {}}}
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function first(){var M=st().ME,n=M&&(M.first_name||(M.name||'').split(' ')[0]);return n||(st().ME?'':'Cedric')}
function cn(){var n=first();return n?', '+n:''}
function pro(){var p=st().plan;return p&&p!=='free'}

/* Where things are, what they are, why they matter, and how she'd use them. go = screen to open. */
var MAP=[
 {k:'pro upgrade plan plans price cost pay paid crown 99 299 trial',go:'plans',a:'ClaimTract is one system: your website, your cards, marketing codes and your whole back office. It also straps it all to a rocket: your AI assistant picks up while you are on a roof, homeowners can type what happened, marketing codes track by batch, and your cards say what you want them to say.',h:'When the calls start coming faster than you can pick up, that\'s when your system earns its keep.'},
 {k:'marketing code tickets hanger hangers print qr batch batches neighborhood street dawn get more find new homeowners leads storm',go:'doors',a:'Marketing codes lives on your Home screen. Print as many tickets as you want with your QR code. A homeowner scans one, a short video explains what you do, and she sees your face, your verified license and one button to tell your assistant what happened. A few taps, a photo and her number, all waiting for you when you come down off the roof.',h:'Here\'s an idea: get to an appointment a little early and ticket the doors around that house. You can also give each street or teammate its own batch and see who earned the lead.'},
 {k:'card cards viral engine share shared chain forwarded who watched running late thanks message text homeowner',go:'cards',a:'Your viral engine shows every card you sent and everyone it reached: who watched, who shared you, who tapped Call.',h:'Send the thank-you card right after every inspection. Homeowners forward it to neighbors, and each forward is a warm lead you did not have to knock for.'},
 {k:'referral referrals earn money 25 commission made with claimtract',go:'earn',a:'Your referrals screen shows adjusters who signed up through you. You earn $25 a month for each paying one.',h:''},
 {k:'website page site mypage my page link url',go:'mypage',a:'Your website is the page homeowners land on from your cards, tickets and QR code. It has your video, your answers and your Call and Text buttons.',h:'Share it in every text. A homeowner who reads you for a minute already trusts you before you pick up.'},
 {k:'edit change photo headshot name bio license number update profile',go:'edit',a:'You change your name, photo and details under Edit, from your Page tab.',h:'Use a clear, friendly headshot. It sits on every card a homeowner sees.'},
 {k:'video videos youtube record intro welcome unlock sharing script link paste',go:'introgate',a:'Your own video is what unlocks sharing. Read the script, record it in your own words, upload it to YouTube as unlisted, and paste the link. The script and the paste box are right here. Homeowners see your face before they meet you.',h:'Keep it under a minute and look at the lens. Sincere beats polished.'},
 {k:'live now live chat visitors on my website conversation join',go:'livechat',a:'Live now is in Messages: everyone talking with your assistant on your website this minute. Tap one to read along and join.',h:''},
 {k:'claim upload claims article articles write posts facebook instagram google',go:'claim',a:'Upload a claim and Sophia turns it into an article on your website, plus Facebook, Instagram and Google posts, with private details taken out.',h:'Start with your best claim story. Every one becomes a page a homeowner nearby can find on Google.'},
 {k:'pipeline crm leads lead contacts homeowners list follow up',go:'crm',a:'Your pipeline holds every homeowner who reached out, with where they came from.',h:'Work it top to bottom every morning before you get on a roof.'},
 {k:'insights stats numbers views analytics working week',go:'insights',a:'Insights shows how many homeowners opened your website, tapped Call and booked.',h:'Watch which share brings the most conversations, and do more of that.'},
 {k:'qr code scan sign yard truck',go:'qr',a:'Your QR code puts your website on marketing codes, yard signs and your truck. Every scan tells you where and when.',h:''},
 {k:'handout print leave behind kitchen table',go:'handout',a:'The handout is one printed page with your QR code to leave on the kitchen table after a visit.',h:''},
 {k:'prep appointment booking book calendar schedule inspection',go:'prep',a:'When a homeowner books, they get a prep page so they show up with the right papers: policy, claim number and photos.',h:''},
 {k:'binder claim folder homeowner log calls checklist',go:null,a:'Your website has the homeowner chat: she reaches you any hour, and every message lands in your Back office.',h:'Your system includes the claim folder. The day you take the claim, her chat becomes her claim folder: messages, the timeline, her photos and letters, and photo requests, on both phones.'},
 {k:'license verified badge verification',go:'license',a:'The License verified badge on your cards links to your state record, so homeowners can check you in one tap.',h:''},
 {k:'explainer explainers turn off on avatars videos',go:null,a:'I also explain each screen the first time you open it. The tab on the right edge turns those explainers off and on.',h:''},
 {k:'home screen install app notifications notification shoulder icon',go:null,a:'Add me to your home screen and allow notifications. Then, when a card is ready to send, I tap you on the shoulder. Type "show me how" any time.',h:''},
 {k:'who are you esther chief staff assistant alex',go:null,a:'I\'m Esther, chief of staff here at ClaimTract. I\'m here to help you find your way around. I know where everything in your back office is, what it does and how I\'d use it. Ask me anything.',h:''}
];
function local(q){var w=String(q).toLowerCase().replace(/[^a-z0-9 ]/g,' ').split(/\s+/).filter(function(x){return x.length>2&&!/^(the|and|you|your|can|how|what|where|who|does|did|for|with|this|that|are|get|got|have|has|my|me|about|do|is|it|its|i)$/.test(x)}),best=null,bs=0;
 MAP.forEach(function(m){var ks=m.k.split(' '),s=0;w.forEach(function(x){ks.forEach(function(k){if(k===x)s+=2;else if(k.length>3&&(k.indexOf(x)===0||x.indexOf(k)===0))s+=1})});if(s>bs){bs=s;best=m}});
 var H=C().help||{};if(bs<2){Object.keys(H).forEach(function(id){var t=(H[id][0]+' '+H[id][1]).toLowerCase(),s=0;w.forEach(function(x){if(t.indexOf(x)>=0)s++});if(s>bs+1){bs=s;best={a:H[id][1].replace(/&#\d+;/g,''),go:null,h:''}}})}
 return bs>=2?best:null}


/* Everything in ClaimTract, said as a benefit. Shown on first open and via "Everything"; typing filters it live. */
var CAT=[
 ['Get found','mypage','Your website','Where every card, ticket and QR code sends homeowners','website page site link'],
 ['Get found','articles','Your answer pages','Your answers show up when neighbors search Google','articles answers google seo posts'],
 ['Get found','crm','Turn a claim into content','Sophia writes the article and the Facebook, Instagram and Google posts','upload claim sophia write facebook instagram'],
 ['Get found','snap','Snap and post','Take a photo and post it to Facebook or Instagram your way','snap photo post facebook instagram'],
 ['Get found','introgate','Your intro video: script and link','Read the script, record it, paste your YouTube link here. It unlocks sharing.','video script record youtube link paste intro unlock sharing'],
 ['Get found','video','Your videos','The videos on your website, and which one is featured','videos featured youtube'],
 ['Get found','qr','Your QR code','Put your website on signs, trucks and tickets','qr code sign truck'],
 ['Get the conversation','doors','Marketing codes','The door knocks for you at dawn','marketing code hanger batch print'],
 ['Get the conversation','share','Text a homeowner','Know the second she opens your message','text message share send card running late thanks'],
 ['Get the conversation','cardvideos','Your message videos','A video of you on every card: running late, thanks for meeting, reminder, checking in, referral. Scripts included.','video videos card running late thanks reminder checking referral script record link paste'],
 ['Get the conversation','livechat','Live now','Who is on your website this minute, in Messages','live now chat visitors join'],
 ['Get the conversation','handout','Printed handout','One page with your QR to leave on the kitchen table','print handout'],
 ['Win the visit','prep','Prep page','Homeowners show up with the right papers','prep booking appointment papers'],
 ['Win the visit','license','License verified badge','Homeowners check your license in one tap','license verified badge'],
 ['Win the visit','meet','Video meetings','Meet before the visit, by video','video meet call google meet'],
 ['Grow','cards','Your viral engine','See who watched, who shared you and who reached out','viral engine shared watched cards'],
 ['Grow','crm','Inbox and pipeline','Your claims and every homeowner who reached out','pipeline crm leads claims engine'],
 ['Grow','insights','Insights','Which shares start conversations','insights stats views'],
 ['Grow','earn','Referrals','$25 a month for every adjuster you bring','referral earn 25'],
 ['Grow','edit','Your profile','Your photo, name and details on every card','edit photo name profile headshot'],
 ['Grow','plans','Your ClaimTract plan','Your assistant picks up while you’re on a roof','pro upgrade plans crown trial'],
 ['Help','human','Talk to a person','Stuck? Tell me what went wrong and a person on the team answers you by the next morning, Florida time.','human person talk help support ticket stuck problem broken someone real']
];
function catRows(L){var g='';return L.map(function(c){var h=(c[0]!==g?'<div class="ctal-ch">'+esc(c[0])+'</div>':'');g=c[0];return h+'<button type="button" class="ctal-r" data-algo="'+c[1]+'"><b>'+esc(c[2])+'</b><small>'+esc(c[3])+'</small></button>'}).join('')}
var STOP=' i im a an the to of for and or in on at it is are am be my me you your we can could would should will do does did how what where when which who why need want like get got have has please just about this that there here with from show tell find see go set up make';
function catFind(q,max){q=String(q||'').toLowerCase().replace(/[^a-z0-9\s]/g,' ').trim();if(q.length<2)return [];var w=q.split(/\s+/).filter(function(x){return x.length>1&&STOP.indexOf(' '+x+' ')<0});if(!w.length)return [];
 var sc=function(c){var t=c[2].toLowerCase(),d=c[3].toLowerCase(),k=c[4].toLowerCase(),n=0,hit=0;w.forEach(function(x){var h=0,re=new RegExp('\\b'+x.replace(/[^a-z0-9]/g,''));if(re.test(t)){n+=4;h=1}if(re.test(k)){n+=3;h=1}if(re.test(d)){n+=1;h=1}hit+=h});return hit?n+hit*5:0};
 return CAT.map(function(c){return [sc(c),c]}).filter(function(x){return x[0]>0}).sort(function(a,b){return b[0]-a[0]}).slice(0,max||3).map(function(x){return x[1]})}
/* Talk to a person (Nov 29): Esther takes the problem and sends it to CloseGPT form "Esther Ticket" (input 3nqzih), whose automation texts Ezekiel. */
var TKT='https://app.closegpt.ai/api/input/3nqzih/contact?public_key=1ayfBdgvwiJXRH8M1bZu',tmode=false,tIssue='';
function tPhone(){var M=st().ME||{},A=M.adjuster||{},P=M.profile||{},ph=String(P.phone||A.phone||'').replace(/\D/g,'');if(ph.length===11&&ph[0]==='1')ph=ph.slice(1);return ph.length===10?ph:''}
function tStart(){tmode=true;tIssue='';var t='Of course'+cn()+'. Tell me what went wrong, in your own words, and I\'ll get it to a person on the team.';bub(t,'');VO.say(t);save()}
function tStep(q){if(tmode==='phone'){var d=String(q).replace(/\D/g,'');if(d.length===11&&d[0]==='1')d=d.slice(1);if(d.length!==10){var t0='I need a 10-digit mobile number so the team can reach you. What\'s your best number?';bub(t0,'');VO.say(t0);save();return}tmode=false;tSend(tIssue,d);return}
 tIssue=String(q);if(!tPhone()){tmode='phone';var t1='Got it. What\'s the best mobile number for the team to reach you?';bub(t1,'');VO.say(t1);save();return}tmode=false;tSend(tIssue,tPhone())}
function tSend(issue,phd){tmode=false;var M=st().ME||{},A=M.adjuster||{},P=M.profile||{},nm=String(A.name||P.name||M.name||'').trim().split(/\s+/),ph='1'+phd;
 var body={firstName:nm[0]||first()||'Adjuster',lastName:nm.slice(1).join(' ')||'-',phone:{value:'+'+ph},email:{value:A.email||M.email||'no-email@claimtract.app'},issue:String(issue).slice(0,600)};
 var wait=bub('Sending this to the team…','');
 fetch(TKT,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}).then(function(r){return r.json()}).then(function(j){if(wait)wait.remove();if(!(j&&(j.success||j.succeed)))throw 0;var t='Done. A person on the team has it and will answer you by tomorrow morning, Florida time.';bub(t,'');VO.say(t);save();ev('esther_ticket',{ok:1})})
 .catch(function(){if(wait)wait.remove();var t='I couldn\'t send that just now. Tap the wrench button to report it, and the team will see it.';bub(t,'');VO.say(t);save();ev('esther_ticket',{ok:0})});
 try{var s=st();if(s.R&&s.ME)C().api('POST','/api/app/alex/unknown',{q:('TICKET: '+issue).slice(0,500),screen:'ticket'})}catch(e){}}
var TOP=['mypage','share','doors','crm','human'];
function catShort(){var m=box&&box.querySelector('.ctal-m');if(!m)return;var L=TOP.map(function(k){return CAT.filter(function(c){return c[1]===k})[0]}).filter(Boolean);var d=document.createElement('div');d.className='ctal-b ctal-cat';d.innerHTML='<div class="ctal-ct">Just start typing what you need. I\'ll find it as you type. A few places to start:</div>'+catRows(L)+'<button type="button" class="ctal-go" data-alall>See everything &rsaquo;</button>';m.appendChild(d);m.scrollTop=Math.max(0,d.offsetTop-m.offsetTop-60)}
function catShow(){var m=box&&box.querySelector('.ctal-m');if(!m)return;var d=document.createElement('div');d.className='ctal-b ctal-cat';d.innerHTML='<div class="ctal-ct">Everything in ClaimTract. Tap to jump there.</div>'+catRows(CAT);m.appendChild(d);m.scrollTop=Math.max(0,d.offsetTop-m.offsetTop-60)}

var DEF=null;window.addEventListener('beforeinstallprompt',function(e){e.preventDefault();DEF=e});
function standalone(){try{return window.matchMedia('(display-mode: standalone)').matches||navigator.standalone===true}catch(e){return false}}
function hsHow(){if(DEF){DEF.prompt();DEF.userChoice.then(function(r){if(r&&r.outcome==='accepted')bub('Done. I\'ll tap you on the shoulder when a card is ready.','')});DEF=null;return}
 var ios=/iphone|ipad|ipod/i.test(navigator.userAgent);bub(ios?'On your iPhone: tap the Share button at the bottom of Safari (the square with the arrow), scroll down, tap Add to Home Screen, then Add. Then open me from your home screen and allow notifications.':'Tap the three dots at the top right of Chrome, then Add to Home screen (or Install app). Then open me from your home screen and allow notifications.','tip')}
function css(){if(document.getElementById('ctal-css'))return;var s=document.createElement('style');s.id='ctal-css';s.textContent=
'.ctal-sp{border:0;background:#f0f0f0;width:30px;height:30px;border-radius:50%;font-size:15px;line-height:30px;text-align:center;cursor:pointer;margin-left:auto;margin-right:6px;padding:0}.ctal-sp+.ctal-x{margin-left:0}.ctal{position:fixed;inset:0;z-index:2147483500;background:rgba(0,0,0,.35);display:flex;align-items:flex-end;justify-content:center}'+
'.ctal-s{width:100%;max-width:min(520px,100vw);height:min(86vh,680px);background:#EFEAE2;border-radius:16px 16px 0 0;display:flex;flex-direction:column;overflow:hidden;font-family:Inter,system-ui,sans-serif;color:#111}.ctal-s *{color:inherit}.ctal-go{color:#111!important}.ctal-f button{color:#fff!important}.ctal-h small{color:#777!important}'+
'.ctal-h{display:flex;align-items:center;gap:10px;padding:10px 12px;background:#fff;border-bottom:1px solid #e5e5e5}'+
'.ctal-h img{width:34px;height:34px;border-radius:50%;object-fit:cover;object-position:50% 40%}.ctal-h b{display:block;font-size:14px}.ctal-h small{display:block;font-size:11px;color:#777}'+
'.ctal-x{margin-left:auto;width:30px;height:30px;border:0;border-radius:50%;background:#f0f0f0;font-size:16px;cursor:pointer}'+
'.ctal-m{flex:1;overflow-y:auto;overflow-x:hidden;padding:10px;display:flex;flex-direction:column;gap:6px;min-width:0}.ctal-m>*{flex-shrink:0}'+
'.ctal-b{max-width:84%;padding:7px 10px;border-radius:10px;font-size:13.5px;line-height:1.4;background:#fff;align-self:flex-start;box-shadow:0 1px 1px rgba(0,0,0,.06)}'+
'.ctal-b.me{background:#D9FDD3;align-self:flex-end}.ctal-b.tip{background:#FFF6D6}'+
'.ctal-go{display:inline-block;margin-top:6px;height:28px;padding:0 12px;border:0;border-radius:14px;background:#F5A524;color:#111;font:700 12.5px Inter,system-ui;cursor:pointer}'+
'.ctal-f{display:flex;gap:6px;padding:8px;background:#F0F0F0;padding-bottom:calc(8px + env(safe-area-inset-bottom))}'+
'.ctal-f input{flex:1;min-width:0;height:38px;border:0;border-radius:19px;padding:0 14px;font:500 16px Inter,system-ui;background:#fff}'+
'.ctal-f button{width:38px;height:38px;border:0;border-radius:50%;background:#111;color:#fff;font-size:16px;cursor:pointer}'+
'.ctal-q[hidden]{display:none!important}.ctal-q{display:flex;flex-wrap:wrap;gap:6px;padding:0 10px 8px}.ctal-q button{height:28px;padding:0 10px;border:1px solid #d5d5d5;border-radius:14px;background:#fff;font:600 12px Inter,system-ui;cursor:pointer}';
s.textContent+='.ctal-cat{max-width:94%;padding:4px 0!important;overflow:hidden}.ctal-ct{padding:6px 10px 4px;font-size:12.5px;color:#555!important}.ctal-ch{padding:8px 10px 2px;font:700 10.5px Inter,system-ui;letter-spacing:.06em;text-transform:uppercase;color:#b08417!important}.ctal-r{display:block;width:100%;text-align:left;border:0;border-top:1px solid #f0f0f0;background:none;padding:7px 10px;cursor:pointer;font-family:inherit;border-radius:0}.ctal-r b{display:block;font-size:13.5px}.ctal-r small{display:block;font-size:12px;color:#666!important;line-height:1.3;font-weight:500}.ctal-sg{background:#fff;border-top:1px solid #e5e5e5;max-height:40vh;overflow-y:auto}.ctal-sg[hidden]{display:none!important}';
document.head.appendChild(s)}

function bub(t,cls,go){var m=box&&box.querySelector('.ctal-m');if(!m)return;var d=document.createElement('div');d.className='ctal-b'+(cls?' '+cls:'');d.innerHTML=esc(t)+(go?'<br><button class="ctal-go" data-algo="'+esc(go)+'">Take me there &rsaquo;</button>':'');m.appendChild(d);m.scrollTop=m.scrollHeight;return d}
function save(){try{var L=[].map.call(box.querySelectorAll('.ctal-b:not(.ctal-cat)'),function(b){return [b.className,b.textContent.replace('Take me there ›','').replace('Show me how ›','').trim()]}).slice(-30);localStorage.setItem(K_LOG,JSON.stringify(L))}catch(e){}}
function ev(n,f){try{var s=st();if(s.R&&s.ME)C().api('POST','/api/app/events',Object.assign({name:n},f||{}))}catch(e){}}

function small(q){var t=q.toLowerCase().replace(/[^a-z ]/g,'').trim();if(/^(hi|hello|hey|yo|good (morning|afternoon|evening)|hi alex|hey alex|hello alex)$/.test(t))return 'Hi'+cn()+'. What can I help you find? Marketing codes, your cards, your website, your plan: ask me anything.';if(/^(thanks|thank you|thx|ok|okay|cool|great|got it)( alex)?$/.test(t))return 'Anytime'+cn()+'. I\'m right here when you need me.';return null}

/* Esther's voice (Nov 29): speaks each answer unless muted. Tries the box first (/api/app/esther/speak -> audio, her Kokoro voice); falls back to the phone's own voice. */
var VO={k:'ct_esther_mute',au:null,srv:null,unl:false,
 muted:function(){try{return localStorage.getItem(this.k)==='1'}catch(e){return false}},
 setMute:function(m){try{localStorage.setItem(this.k,m?'1':'0')}catch(e){}if(m)this.stop()},
 unlock:function(){if(this.unl)return;this.unl=true;try{this.au=new Audio();this.au.playsInline=true;this.au.src='data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=';var p=this.au.play();if(p&&p.catch)p.catch(function(){})}catch(e){}try{if(window.speechSynthesis){var u=new SpeechSynthesisUtterance(' ');u.volume=0;speechSynthesis.speak(u)}}catch(e){}},
 stop:function(){this.gen=(this.gen||0)+1;try{if(this.au){this.au.onended=null;this.au.pause()}}catch(e){}try{if(window.speechSynthesis)speechSynthesis.cancel()}catch(e){}},
 clean:function(t){return String(t||'').replace(/<[^>]*>/g,' ').replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu,'').replace(/\s+/g,' ').trim().slice(0,600)},
 say:function(t){if(this.muted())return;t=this.clean(t);if(!t)return;this.stop();var self=this,gen=(this.gen=(this.gen||0)+1);
  if(this.srv===false){this.local(t);return}
  var parts=(t.match(/[^.!?]+[.!?]+["')\]]*|[^.!?]+$/g)||[t]).map(function(x){return x.trim()}).filter(Boolean),out=[];
  /* merge very short bits so each request is a natural phrase */
  parts.forEach(function(x){if(out.length&&(out[out.length-1].length<40))out[out.length-1]+=' '+x;else out.push(x)});
  var get=function(x){return fetch('/api/app/esther/speak',{method:'POST',headers:{'Content-Type':'application/json','X-CT-App':'1'},credentials:'same-origin',body:JSON.stringify({text:x})}).then(function(r){var ct=r.headers.get('content-type')||'';if(!r.ok||ct.indexOf('audio')<0)throw 0;return r.blob()})};
  var i=0,next=null,first=true,timer=setTimeout(function(){if(first&&gen===self.gen){first=false;self.srv=false;self.local(t)}},6000);
  var playOne=function(p){p.then(function(b){if(gen!==self.gen)return;if(first){first=false;clearTimeout(timer);self.srv=true}else if(self.srv===false)return;
     if(!self.au){self.au=new Audio();self.au.playsInline=true}var a=self.au;a.onended=function(){if(gen!==self.gen)return;if(i<out.length){playOne(next);i++;next=i<out.length?get(out[i]):null}};
     a.src=URL.createObjectURL(b);var pr=a.play();if(pr&&pr.catch)pr.catch(function(){})})
   .catch(function(){if(gen!==self.gen)return;if(first){first=false;clearTimeout(timer);self.srv=false;self.local(out.slice(i-1).join(' '))}})};
  var p0=get(out[0]);i=1;next=i<out.length?get(out[i]):null;playOne(p0)},
 local:function(t){return;try{if(!window.speechSynthesis)return;var u=new SpeechSynthesisUtterance(t),vs=speechSynthesis.getVoices()||[];var pick=null,pref=/Samantha|Ava|Allison|Susan|Zira|Jenny|Aria|Google US English|Victoria|Karen/i;for(var i=0;i<vs.length;i++){if(/^en(-|_)US/i.test(vs[i].lang)&&pref.test(vs[i].name)){pick=vs[i];break}}if(!pick)for(var j=0;j<vs.length;j++){if(/^en/i.test(vs[j].lang)){pick=vs[j];break}}if(pick)u.voice=pick;u.lang='en-US';u.rate=1;u.pitch=0.95;speechSynthesis.speak(u)}catch(e){}}};
function spIcon(){return VO.muted()?'&#128263;':'&#128266;'}
function answer(q,from){if(busy)return;busy=true;var qq=box&&box.querySelector('.ctal-q');if(qq)qq.hidden=true;bub(q,'me');if(tmode){busy=false;tStep(q);return}if(/\b(talk|speak|chat)\s+(to|with)\s+(a\s+)?(human|person|someone|somebody|real person)|\b(need|want)\s+(a\s+)?(human|person|real person)\b|^(human|person|agent|support)$/i.test(q.trim().replace(/[?!.]/g,''))){busy=false;tStart();return}var typing=bub('Esther is typing…','');var s=st(),done=function(r){busy=false;if(typing)typing.remove();
  if(r&&r.answer){bub(r.answer,'',r.go||null);if(r.how)bub(r.how,'tip');VO.say(r.answer+(r.how?' '+r.how:''));ev('alex_answer',{q:q.slice(0,200),src:r.src||'map'})}
  else{bub('Good question'+cn()+'. I don\'t have that one yet, so I\'ve passed it to the team. I\'ll come back to you right here with the answer.','');VO.say('Good question. I don\'t have that one yet, so I\'ve passed it to the team. I\'ll come back to you right here with the answer.');
   try{if(s.R&&s.ME)C().api('POST','/api/app/alex/unknown',{q:q.slice(0,500),screen:from||''})}catch(e){}ev('alex_unknown',{q:q.slice(0,200),screen:from||''})}
  save()};
 if(/^(show me )?(everything|all|menu|list)$|what can i (say|ask|do)|what do you (do|know)|help$/i.test(q.trim().replace(/[?!.]/g,''))){busy=false;if(typing)typing.remove();catShort();save();return}
 if(/^show me how$|add (you|alex|it) to (my )?home ?screen|how do i (install|add)/i.test(q.trim().replace(/[?!.]/g,''))){busy=false;if(typing)typing.remove();hsHow();save();return}
 var sm=small(q);if(sm){setTimeout(function(){busy=false;if(typing)typing.remove();bub(sm,'');VO.say(sm);save()},350);return}
 var loc=function(){var m=local(q);done(m?{answer:m.a,go:m.go,how:m.h,src:'map'}:null)};
 if(s.R&&s.ME&&C().api){var t=setTimeout(function(){t=0;loc()},9000);
  C().api('POST','/api/app/alex',{q:q.slice(0,500),screen:from||'',plan:s.plan}).then(function(j){if(!t)return;clearTimeout(t);if(j&&j.ok&&j.answer)done({answer:j.answer,go:j.go,how:j.how,src:'ai'});else if(j&&j.ok&&j.unknown)done(null);else loc()}).catch(function(){if(t){clearTimeout(t);loc()}})}
 else setTimeout(loc,450)}

function open(from){css();if(box)return;var _bp=document.getElementById('ctalb');if(_bp)_bp.remove();box=document.createElement('div');box.className='ctal';
 box.innerHTML='<div class="ctal-s" role="dialog" aria-label="Ask Esther"><div class="ctal-h"><img src="/assets/toon/esther-head.jpg" alt=""><div><b>Esther</b><small>Chief of staff, ClaimTract</small></div><button class="ctal-sp" aria-label="Mute or unmute Esther">'+spIcon()+'</button><button class="ctal-x" aria-label="Close">&times;</button></div><div class="ctal-m"></div><div class="ctal-q"></div><div class="ctal-sg" hidden></div><form class="ctal-f"><input placeholder="Ask Esther about the ClaimTract app" maxlength="300" enterkeyhint="send"><button aria-label="Send">&#10148;</button></form></div>';
 document.body.appendChild(box);
 var L=null;try{L=JSON.parse(localStorage.getItem(K_LOG)||'null')}catch(e){}
 if(L&&L.length)L.forEach(function(x){var d=bub(x[1],'');d.className=x[0]});
 var seen=false;try{seen=localStorage.getItem(K_INTRO)==='1'}catch(e){}
 if(!seen){bub('Hi'+(first()?' '+first():'')+', I\'m Esther, chief of staff here at ClaimTract. I\'m here to help you find your way around your back office.','');VO.unlock();VO.say('Hi'+(first()?' '+first():'')+', I\'m Esther, chief of staff here at ClaimTract. I\'m here to help you find your way around your back office.');bub('I know where everything is, what it does and how I\'d use it if I were you. If I don\'t know something, I\'ll find out and come back to you.','');bub('Not sure what to ask? Just type "what can I say" and I\'ll show you everything in your back office.','');if(!standalone()){var hb=bub('One more thing: add me to your home screen. That way, when a card is ready to send, I can tap you on the shoulder.','');hb.insertAdjacentHTML('beforeend','<br><button class="ctal-go" data-alhs>Show me how &rsaquo;</button>')}try{localStorage.setItem(K_INTRO,'1')}catch(e){}ev('alex_intro',{})}
 else if(!L||!L.length)bub('What can I help you find'+cn()+'? Type "what can I say" to see everything.','');
 var Q=['What can I say?'];
 if(box.__cat)box.querySelector('.ctal-q').hidden=true;box.querySelector('.ctal-q').innerHTML=Q.map(function(x){return '<button type="button">'+esc(x)+'</button>'}).join('');
 box.addEventListener('click',function(e){VO.unlock();var sp=e.target.closest('.ctal-sp');if(sp){var m=!VO.muted();VO.setMute(m);sp.innerHTML=spIcon();ev('esther_mute',{on:m});return}if(e.target===box||e.target.closest('.ctal-x')){close();return}
  if(e.target.closest('[data-alhs]')){hsHow();ev('alex_homescreen',{});return}
  if(e.target.closest('[data-alall]')){catShow();save();return}var g=e.target.closest('[data-algo]');if(g){var k=g.dataset.algo;if(k==='human'){tStart();return}close();backPill(from);try{if(k==='introgate'&&window.ctIntroGate)window.ctIntroGate(function(){});else if(k==='cardvideos'&&window.ctCardVideos)window.ctCardVideos();else C().go(k)}catch(x){}ev('alex_go',{to:k});return}
  var q=e.target.closest('.ctal-q button');if(q){if(/what can i say/i.test(q.textContent)){bub(q.textContent,'me');catShort();save();return}if(/everything/i.test(q.textContent)){bub(q.textContent,'me');catShow();save();return}answer(q.textContent,from)}});
 box.querySelector('.ctal-f input').addEventListener('input',function(){var sg=box.querySelector('.ctal-sg'),L=catFind(this.value);if(!L.length){sg.hidden=true;sg.innerHTML='';return}sg.innerHTML=catRows(L);sg.hidden=false});
 box.querySelector('form').addEventListener('submit',function(e){e.preventDefault();VO.unlock();var i=box.querySelector('input'),v=i.value.trim();if(!v)return;i.value='';var sg=box.querySelector('.ctal-sg');sg.hidden=true;answer(v,from)});
 try{var S2=st();if(S2.R&&S2.ME)C().api('GET','/api/app/alex/inbox').then(function(j){if(j&&j.ok&&j.items&&box)j.items.forEach(function(it){bub('Following up on your question about '+(it.topic||'that')+': '+it.answer,'',it.go||null)});if(j&&j.items&&j.items.length)save()}).catch(function(){})}catch(e){}
 document.documentElement.style.overflow='hidden';ev('alex_open',{from:from||''})}
function backPill(from){try{var o=document.getElementById('ctalb');if(o)o.remove();var st=document.getElementById('ctalbs');if(!st){st=document.createElement('style');st.id='ctalbs';st.textContent='#ctalb{position:fixed;left:12px;bottom:calc(100px + env(safe-area-inset-bottom));z-index:99990;display:flex;align-items:center;gap:7px;padding:5px 6px 5px 5px;border-radius:99px;background:#111;color:#fff;font:600 13px/1 Inter,system-ui,sans-serif;box-shadow:0 6px 18px rgba(0,0,0,.28);animation:ctalbIn .25s ease-out}#ctalb img{width:28px;height:28px;border-radius:50%;object-fit:cover}#ctalb button{all:unset;cursor:pointer}#ctalb .x{width:22px;height:22px;border-radius:50%;display:grid;place-items:center;background:rgba(255,255,255,.14);font-size:14px;margin-left:2px}@keyframes ctalbIn{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}';document.head.appendChild(st)}
 var p=document.createElement('div');p.id='ctalb';p.innerHTML='<button class="go" aria-label="Back to chat" style="display:flex;align-items:center;gap:7px"><img src="/assets/toon/esther-head.jpg" alt="">&lsaquo; Back to chat</button><button class="x" aria-label="Dismiss">&times;</button>';document.body.appendChild(p);
 var kill=function(){if(p.parentNode)p.remove()},t=setTimeout(kill,45000);
 p.querySelector('.go').addEventListener('click',function(){clearTimeout(t);kill();open(from);ev('alex_back',{})});p.querySelector('.x').addEventListener('click',function(){clearTimeout(t);kill()})}catch(e){}}
function close(){VO.stop();if(box){save();box.remove();box=null}document.documentElement.style.overflow=''}
window.ctAlex=open;
document.addEventListener('click',function(e){var t=e.target.closest('[data-alex]');if(!t)return;e.preventDefault();e.stopPropagation();open(t.dataset.alex)},true);
})();

(function(){if(window.CTThumbs)return;var t=document.createElement('script');t.src='/assets/ct-thumbs.js?v=2';document.body?document.body.appendChild(t):document.addEventListener('DOMContentLoaded',function(){document.body.appendChild(t)})})();
