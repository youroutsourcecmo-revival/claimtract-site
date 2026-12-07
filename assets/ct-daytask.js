/* One task a day half sheet (Ezekiel, Dec 7): opened from the daily notification (/free/app/?task=<key>) or window.ctDayTask(key).
   Esther's line on top (Play only if /assets/esther/task-<key>.mp3 loads), that one task's fields, Save. Never chains into the next task.
   Saves: PUT /api/app/me {profile:{...builder keys}}, POST /api/app/me/photo, POST /api/app/me/video/<slot>. A 404 keeps it on this phone. */
(function(){
 'use strict';
 var LINE={
  headshot:'Your photo puts your face on your page and on every card you send, in place of your initials.',
  about:'About you turns on the “About me” section of your page.',
  areas:'Areas you serve turns on your “Areas I serve” section, so homeowners in those towns know you cover them.',
  office:'Office hours and address turn on your hours and a “Directions to my office” button.',
  social:'Your social links turn on your social icons, so homeowners can follow you.',
  links:'',license:'',photos:'',
  video_intro:'Your 5-second hello turns on card sharing. Your face closes every card you send.',
  video_site:'Your website video plays at the top of your site.',
  video_door:'Your door ticket video plays when a homeowner scans your door ticket.'};
 var KEYS=['headshot','about','areas','office','social','links','license','photos','video_intro','video_site','video_door'];
 /* social list + cleanUrl copied from the builder (free/build/index.html) */
 var SOC=[
  {k:'facebook',find:'https://www.facebook.com/me',n:'Facebook',host:['facebook.com','fb.com','fb.me']},
  {k:'instagram',h:'https://www.instagram.com/{u}/',n:'Instagram',host:['instagram.com']},
  {k:'youtube',h:'https://www.youtube.com/@{u}',n:'YouTube',host:['youtube.com','youtu.be']},
  {k:'linkedin',find:'https://www.linkedin.com/in/me/',n:'LinkedIn',host:['linkedin.com'],hint:'Open your profile, tap your photo, then copy the address at the top.'},
  {k:'tiktok',h:'https://www.tiktok.com/@{u}',n:'TikTok',host:['tiktok.com']},
  {k:'x',h:'https://x.com/{u}',n:'X (Twitter)',host:['x.com','twitter.com']},
  {k:'google',find:'https://business.google.com/',n:'Google Business Profile',host:['google.com','g.page','goo.gl','maps.app.goo.gl']},
  {k:'threads',h:'https://www.threads.net/@{u}',n:'Threads',host:['threads.net','threads.com']},
  {k:'nextdoor',find:'https://business.nextdoor.com/',n:'Nextdoor',host:['nextdoor.com']},
  {k:'pinterest',h:'https://www.pinterest.com/{u}/',n:'Pinterest',host:['pinterest.com','pin.it']},
  {k:'yelp',find:'https://biz.yelp.com/',n:'Yelp',host:['yelp.com']},
  {k:'bbb',find:'https://www.bbb.org/search',n:'Better Business Bureau',host:['bbb.org']},
  {k:'whatsapp',n:'WhatsApp',host:['wa.me','whatsapp.com'],hint:'Use your WhatsApp link, like wa.me/14075551234.'},
  {k:'telegram',h:'https://t.me/{u}',n:'Telegram',host:['t.me','telegram.me']},
  {k:'snapchat',h:'https://www.snapchat.com/add/{u}',n:'Snapchat',host:['snapchat.com']},
  {k:'web',n:'Another website',host:[],hint:'Any other site you want to show.'}];
 function cleanUrl(v,s){v=(v||'').trim();if(!v)return '';if(s.h&&/^@?[A-Za-z0-9._-]{1,60}$/.test(v)&&!/\.(com|net|org|me|be|it)$/i.test(v))return s.h.replace('{u}',v.replace(/^@/,''));if(s.k==='whatsapp'&&/^[+\d][\d\s().-]{6,}$/.test(v)){var dg=v.replace(/\D/g,'');if(dg.length===10)dg='1'+dg;return 'https://wa.me/'+dg}if(!/^[a-z][a-z0-9+.-]*:/i.test(v))v='https://'+v;var u;try{u=new URL(v)}catch(e){return null}
  if(u.protocol!=='https:'&&u.protocol!=='http:')return null;var hn=u.hostname.replace(/^www\./,'').replace(/^m\./,'');
  if(s.host.length&&!s.host.some(function(x){return hn===x||hn.endsWith('.'+x)}))return null;return u.href}
 var SPECS=['Roof','Wind and hurricane','Water','Fire','Hail','Mold','Theft and vandalism','Commercial'],LANGS=['English','Spanish','Haitian Creole','Portuguese'];
 var VS={site:[
  {t:'Who I am',words:"Hi, I'm {first}. I'm a licensed public adjuster here in {city}, and I work for you, not the insurance company. Think back over the last year or two. A drip under the sink. A spot on the ceiling after a hard rain. A pan that got away from you on the stove. Those little moments can matter more than people think. Look around this page, and when you're ready, tap Call or Text. I'll tell you straight what I see. I'm glad you found me."},
  {t:'What to expect',words:"Hi, I'm {first}. Most people I meet didn't know a public adjuster existed until they needed one. Here's how it works with me. I come to your home, I look at everything, and I write up what I find. Then I deal with the insurance company for you. A lot of the time, it starts with something small, like a toilet that overflowed once, a window that leaked during a storm, or a scorch mark by the stove. If anything like that comes to mind, tap Call or Text, and let's talk."},
  {t:'Short and direct',words:"Hi, I'm {first}, a public adjuster in {city}. I work for the homeowner, not the insurance company. The washing machine hose that let go. The storm that rattled the roof. The water heater that dripped for a while. If something like that ever happened at your home, even a while back, tap Call or Text, tell me what's on your mind, and I'll tell you honestly what I see."}],
  door:[{t:'Door ticket intro',words:"Hi, my name is {first} {last}. I'm the public insurance adjuster, licensed by the Florida Department of Financial Services, who left that at your door. Thank you very much for responding. I represent only the interests of homeowners. I'm fully licensed and bonded, and absolutely nothing I do costs you any money out of pocket. I come out and do a free, no-obligation inspection, where I help you uncover the things you may be entitled to money for and are presently unaware of."}]};

 function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
 function me(){try{return (typeof ME!=='undefined'&&ME)||null}catch(e){return null}}
 function real(){try{return typeof R!=='undefined'&&!!R&&!!me()}catch(e){return false}}
 function loc(){try{return JSON.parse(localStorage.getItem('ct_daytask')||'{}')}catch(e){return {}}}
 function keep(o){try{var s=loc();Object.keys(o).forEach(function(k){s[k]=o[k]});localStorage.setItem('ct_daytask',JSON.stringify(s))}catch(e){}}
 function pv(k){var m=me(),p=(m&&m.profile)||{};if(p[k]!=null&&p[k]!=='')return p[k];var s=loc();return s[k]!=null?s[k]:''}
 function name(){var n='';try{n=(typeof fullN==='function'&&fullN())||''}catch(e){}return n.trim()}
 function say(a,b){try{if(typeof toast==='function')return toast(a,b||'')}catch(e){}var t=document.createElement('div');t.textContent=a+(b?' '+b:'');t.style.cssText='position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:999;max-width:340px;width:calc(100% - 32px);background:#111;color:#fff;border:1px solid #F5A524;border-radius:14px;padding:12px 14px;font:500 14px/1.4 Inter,sans-serif';document.body.appendChild(t);setTimeout(function(){t.remove()},3000)}
 function hyd(j){try{if(j&&j.ok&&typeof hydrate==='function'&&(j.profile||j.adjuster))hydrate(j)}catch(e){}}
 /* 404 / demo => kept on this phone; other failures => ask to retry */
 function res(r){return r.json().catch(function(){return {}}).then(function(j){j=j||{};j._s=r.status;if(r.ok&&j.ok==null)j.ok=true;return j})}
 function put(o){if(!real())return Promise.resolve({_s:404});return fetch('/api/app/me',{method:'PUT',credentials:'include',headers:{'Content-Type':'application/json','X-CT-App':'1'},body:JSON.stringify({profile:o})}).then(res).catch(function(){return {_s:0}})}
 function post(url,body,ct){if(!real())return Promise.resolve({_s:404});var h={'X-CT-App':'1'};if(ct)h['Content-Type']=ct;return fetch(url,{method:'POST',credentials:'include',headers:h,body:body}).then(res).catch(function(){return {_s:0}})}
 function idb(key,blob){try{var q=indexedDB.open('ct_daytask',1);q.onupgradeneeded=function(){q.result.createObjectStore('v')};q.onsuccess=function(){try{q.result.transaction('v','readwrite').objectStore('v').put(blob,key)}catch(e){}}}catch(e){}}
 function shrink(f){return new Promise(function(ok){try{if(!f||!/^image\//.test(f.type)||f.size<350000)return ok(f);var u=URL.createObjectURL(f),im=new Image();im.onload=function(){try{var M=1600,w=im.naturalWidth,h=im.naturalHeight,k=Math.min(1,M/Math.max(w,h)),c=document.createElement('canvas');c.width=Math.round(w*k);c.height=Math.round(h*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(u);c.toBlob(function(b){ok(b&&b.size<f.size?b:f)},'image/jpeg',.85)}catch(e){ok(f)}};im.onerror=function(){URL.revokeObjectURL(u);ok(f)};im.src=u}catch(e){ok(f)}})}
 function prompter(fn){if(window.ctPrompter)return fn();var sc=document.createElement('script');sc.src='/assets/ct-prompter.js?v=4';sc.onload=fn;document.head.appendChild(sc)}

 var CSS='#dtk{position:absolute;inset:0;z-index:430;background:rgba(10,11,13,.86);display:flex;align-items:flex-end}#dtk .b{width:100%;box-sizing:border-box;max-height:92%;overflow:auto;background:#16181c;color:#fff;border-radius:20px 20px 0 0;padding:14px 14px calc(14px + env(safe-area-inset-bottom));font-family:Inter,system-ui,sans-serif}'+
  '#dtk .es{display:flex;gap:9px;align-items:flex-start;margin:0 0 10px}#dtk .es img{width:34px;height:34px;border-radius:50%;flex:none;object-fit:cover;background:#2a2d33}#dtk .es p{flex:1;min-width:0;margin:0;color:#E6E8EB;font-size:13.5px;line-height:1.45}#dtk .es .pl{flex:none;min-height:30px;padding:0 11px;border:0;border-radius:15px;background:#2a2d33;color:#fff;font:700 12px Inter,sans-serif;cursor:pointer}#dtk .xx{flex:none;width:30px;height:30px;border:0;border-radius:50%;background:transparent;color:#9aa0a8;font-size:20px;line-height:1;cursor:pointer}'+
  '#dtk label,#dtk .lb{display:block;font-size:12.5px;font-weight:700;color:#fff;margin:8px 0 5px}#dtk small{display:block;color:#9aa0a8;font-size:11.5px;line-height:1.4;margin:4px 0 0}#dtk small a{color:#F5A524}'+
  '#dtk input[type=text],#dtk textarea,#dtk select{width:100%;box-sizing:border-box;min-height:42px;border-radius:11px;border:1.5px solid #3a3d44;background:#0f1013;color:#fff;font:16px Inter,sans-serif;padding:0 11px;outline:none}#dtk textarea{min-height:150px;padding:9px 11px;line-height:1.45;resize:vertical}#dtk input:focus,#dtk textarea:focus,#dtk select:focus{border-color:#F5A524}'+
  '#dtk .rw{display:flex;gap:6px}#dtk .rw>input{flex:1;min-width:0}#dtk .gh{flex:none;min-height:42px;padding:0 11px;border:0;border-radius:11px;background:#2a2d33;color:#fff;font:700 13px Inter,sans-serif;cursor:pointer;display:flex;align-items:center;text-decoration:none}'+
  '#dtk .ch{display:flex;flex-wrap:wrap;gap:6px}#dtk .ch button{min-height:32px;padding:0 11px;border:1.5px solid #3a3d44;border-radius:16px;background:transparent;color:#E6E8EB;font:600 12.5px Inter,sans-serif;cursor:pointer}#dtk .ch button[aria-pressed=true]{background:#F5A524;border-color:#F5A524;color:#111}'+
  '#dtk .lg{display:flex;flex-wrap:wrap;gap:4px 14px;font-size:13.5px;color:#E6E8EB}#dtk .lg label{display:flex;gap:6px;align-items:center;font-weight:500;margin:0}#dtk .lg input{accent-color:#F5A524;width:17px;height:17px}'+
  '#dtk .lk{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.3fr);gap:6px;margin:0 0 6px}#dtk .hs{display:flex;gap:12px;align-items:center}#dtk .hs .ci{width:64px;height:64px;border-radius:50%;flex:none;background:#2a2d33 center/cover;display:grid;place-items:center;font:800 20px Inter,sans-serif;color:#9aa0a8}'+
  '#dtk .gl{display:flex;gap:6px;flex-wrap:wrap;margin-top:6px}#dtk .gl i{width:52px;height:52px;border-radius:9px;background:#2a2d33 center/cover}#dtk .ct{font-size:11.5px;color:#9aa0a8;margin:0 0 2px}'+
  '#dtk .m{min-height:16px;font-size:12.5px;color:#F5A524;margin:8px 0}#dtk .r{display:flex;gap:8px}#dtk .r button{flex:1;min-height:44px;border:0;border-radius:12px;font:800 14px Inter,sans-serif;cursor:pointer}#dtk .y{background:#F5A524;color:#111}#dtk .y:disabled{opacity:.55}#dtk .n{background:#2a2d33;color:#fff}';

 window.ctDayTask=function(key){
  if(KEYS.indexOf(key)<0)return;var old=document.getElementById('dtk');if(old)old.remove();
  var o=document.createElement('div');o.id='dtk';var S={soc:0,socv:{},head:null,cover:null,gal:[],vid:null,spec:[]};
  var first=name().split(' ')[0]||'',last=name().split(' ').slice(1).join(' '),city=String(pv('city')||pv('area')||'');
  o.innerHTML='<style>'+CSS+'</style><div class="b"><div class="es"><img src="/assets/esther-face.png" alt="Esther"><p>'+esc(LINE[key])+'</p><button type="button" class="pl" hidden>&#9654; Play</button><button type="button" class="xx" aria-label="Close">&times;</button></div><div class="f"></div><div class="m"></div><div class="r"><button type="button" class="y">Save</button></div></div>';
  (document.getElementById('app')||document.body).appendChild(o);try{if(typeof track==='function')track('daytask_open',{task:key})}catch(_){}
  var F=o.querySelector('.f'),M=o.querySelector('.m'),Y=o.querySelector('.y'),P=o.querySelector('.pl');
  function $(s){return o.querySelector(s)}
  /* Esther audio: Play shows only once the clip can play */
  var au=new Audio();au.preload='auto';au.addEventListener('canplay',function(){P.hidden=false},{once:true});au.onended=function(){P.innerHTML='&#9654; Play'};au.src='/assets/esther/task-'+key+'.mp3';
  P.onclick=function(){if(au.paused){au.currentTime=0;au.play().catch(function(){});P.innerHTML='&#10074;&#10074; Pause'}else{au.pause();P.innerHTML='&#9654; Play'}};
  function close(){try{au.pause()}catch(e){}o.remove()}
  function done(r,local){if(r&&r.ok){hyd(r);close();say('Saved','It\'s on your website now.');return}
   if(local||(r&&(r._s===404||r._s===405))){close();say('Saved on this phone for now','');return}
   Y.disabled=false;Y.textContent='Save';M.textContent='That didn’t save. Try again in a moment.'}
  function busy(){Y.disabled=true;Y.textContent='Saving...';M.textContent=''}
  function saveProfile(p){keep(p);busy();put(p).then(function(r){done(r)})}
  function inp(id,lab,val,ph,extra){return (lab?'<label for="dt_'+id+'">'+lab+'</label>':'')+'<input type="text" id="dt_'+id+'" value="'+esc(val)+'" placeholder="'+esc(ph||'')+'" '+(extra||'')+'>'}
  function v(id){var e=$('#dt_'+id);return e?e.value.trim():''}
  function arr(x){return Array.isArray(x)?x:(x?String(x).split(/\s*,\s*/):[])}
  var save;

  if(key==='headshot'){var ph=(me()&&me().adjuster&&me().adjuster.photo_url)||pv('photo_url'),ini=name().split(' ').map(function(w){return w.charAt(0)}).join('').slice(0,2).toUpperCase();
   F.innerHTML='<div class="lb">Your headshot</div><div class="hs"><div class="ci"'+(ph?' style="background-image:url(\''+esc(ph)+'\')"':'')+'>'+(ph?'':esc(ini))+'</div><button type="button" class="gh" data-pick>Tap to add</button></div><small>A clear photo of you</small>';
   $('[data-pick]').onclick=function(){pick(false,function(f){S.head=f;var c=$('.ci');c.textContent='';c.style.backgroundImage='url('+URL.createObjectURL(f)+')'})};
   save=function(){if(!S.head){M.textContent='Tap to add a clear photo of you.';return}if(S.head.size>5e6){M.textContent='Your photo must be under 5 MB.';return}busy();
    shrink(S.head).then(function(b){return post('/api/app/me/photo',b,b.type||'image/jpeg').then(function(r){if(r.ok&&r.photo_url){try{me().adjuster.photo_url=r.photo_url}catch(e){}}
     if(!r.ok&&(r._s===404||r._s===405)){var fr=new FileReader();fr.onload=function(){window.__suPhoto=fr.result;try{localStorage.setItem('ct_daytask_photo',fr.result)}catch(e){}done(r)};fr.readAsDataURL(b);return}done(r)})})}}

  else if(key==='about'){var cnt=function(){var n=(v('ab').match(/\S+/g)||[]).length;$('.ct').textContent=n+' words'};
   F.innerHTML='<label for="dt_ab">About you (about 250 words)</label><textarea id="dt_ab" maxlength="2600" placeholder="How long you\'ve done this. What kind of claims you take. Why you do it. What a homeowner can expect when they call you.">'+esc(pv('ab')||pv('about'))+'</textarea><div class="ct">0 words</div>';
   $('#dt_ab').oninput=cnt;cnt();save=function(){saveProfile({ab:v('ab')})}}

  else if(key==='areas'){S.spec=arr(pv('specs')).slice();
   F.innerHTML=inp('ar','Areas you serve',pv('ar')||pv('areas'),'Osceola County, Kissimmee, St. Cloud')+'<small>Cities or counties, separated by commas. Up to 10.</small><div class="lb">What do you specialize in?</div><div class="ch">'+SPECS.map(function(n){return '<button type="button" aria-pressed="'+(S.spec.indexOf(n)>=0)+'">'+esc(n)+'</button>'}).join('')+'</div>';
   $('.ch').onclick=function(e){var b=e.target.closest('button');if(!b)return;var n=b.textContent,on=b.getAttribute('aria-pressed')!=='true',i=S.spec.indexOf(n);b.setAttribute('aria-pressed',on);if(on&&i<0)S.spec.push(n);if(!on&&i>=0)S.spec.splice(i,1)};
   save=function(){saveProfile({ar:v('ar'),specs:S.spec})}}

  else if(key==='office'){var rp=pv('rpl'),lg=arr(pv('langs'));if(!lg.length)lg=['English'];
   F.innerHTML=inp('hrs','Office hours (optional)',pv('hrs'),'Mon to Sat, 8 AM to 7 PM','maxlength="60"')+'<label for="dt_rpl">How fast you reply</label><select id="dt_rpl">'+[['','Don\'t show'],['Usually replies within an hour'],['Usually replies the same day'],['Answers 24/7 after a storm']].map(function(x){var val=x.length>1?x[0]:x[0];return '<option value="'+esc(val)+'"'+(val===rp?' selected':'')+'>'+esc(x[1]||x[0])+'</option>'}).join('')+'</select>'+
    inp('oad','Office address (optional)',pv('oad'),'123 Main St, Orlando, FL 32801','maxlength="120"')+'<small>Becomes a "Directions to my office" button that opens Google Maps. Leave it blank if you work from home.</small><div class="lb">Languages you speak</div><div class="lg">'+LANGS.map(function(n){return '<label><input type="checkbox" value="'+esc(n)+'"'+(lg.indexOf(n)>=0?' checked':'')+'> '+esc(n)+'</label>'}).join('')+'</div>';
   save=function(){saveProfile({hrs:v('hrs'),rpl:$('#dt_rpl').value,oad:v('oad'),langs:[].slice.call(o.querySelectorAll('.lg input:checked')).map(function(x){return x.value})})}}

  else if(key==='social'){var back=null;
   var draw=function(){var s=SOC[S.soc],val=S.socv[s.k]!=null?S.socv[s.k]:pv('so_'+s.k),hint=s.h?'Just your handle, like @yourname. We make the link.':(s.find?'Tap Find mine, then Share and Copy link, come back and tap Paste.':s.hint),last=S.soc>=SOC.length-1;
    F.innerHTML='<div class="lb" style="display:flex;justify-content:space-between"><span>'+esc(s.n)+'</span><span style="color:#9aa0a8;font-weight:600">'+(S.soc+1)+' of '+SOC.length+'</span></div><div class="rw"><input type="text" id="dt_so" value="'+esc(val)+'" inputmode="'+(s.k==='whatsapp'?'tel':'url')+'" autocapitalize="off" autocomplete="off" placeholder="'+(s.h?'@yourname':(s.k==='whatsapp'?'Your mobile number':'https://'))+'">'+(s.find?'<a class="gh" data-find href="'+s.find+'" target="_blank" rel="noopener">Find mine</a>':'')+(s.h?'':'<button type="button" class="gh" data-paste>Paste</button>')+'</div><small>'+esc(hint)+'</small>';
    var nb=$('[data-next]');if(!nb){nb=document.createElement('button');nb.type='button';nb.className='n';nb.setAttribute('data-next','');Y.parentNode.insertBefore(nb,Y)}nb.hidden=last;nb.textContent=val?'Next':'Skip';
    var i=$('#dt_so');i.oninput=function(){if(nb)nb.textContent=i.value.trim()?'Next':'Skip'};M.textContent=''};
   var grab=function(){var s=SOC[S.soc],raw=v('so'),c=cleanUrl(raw,s);if(c===null){M.textContent='That '+s.n+' link does not look right. Paste the full web address from your browser, or clear the box.';return false}S.socv[s.k]=c;return true};
   o.addEventListener('click',function(e){
    if(e.target.closest('[data-next]')){if(!grab())return;S.soc++;draw();return}
    if(e.target.closest('[data-find]')){back=1;return}
    if(e.target.closest('[data-paste]')){var f=$('#dt_so');if(!navigator.clipboard||!navigator.clipboard.readText){f.focus();return}navigator.clipboard.readText().then(function(t){if(t){f.value=t.trim();f.oninput()}else f.focus()}).catch(function(){f.focus()})}});
   var vis=function(){if(document.visibilityState==='visible'&&back&&document.contains(o)){back=null;var b=$('[data-paste]');if(b){b.style.outline='2px solid #F5A524';setTimeout(function(){b.style.outline=''},4000)}}};document.addEventListener('visibilitychange',vis);
   draw();save=function(){if(!grab())return;var p={};Object.keys(S.socv).forEach(function(k){p['so_'+k]=S.socv[k]});document.removeEventListener('visibilitychange',vis);saveProfile(p)}}

  else if(key==='links'){var h='<div class="lb">Your links (optional, up to 5)</div><small style="margin:0 0 8px">Add a button for anything you want people to tap: your reviews page, a guide, a booking page, a video. Give each one a short name.</small>';
   for(var i=0;i<5;i++)h+='<div class="lk"><input type="text" id="dt_ll'+i+'" maxlength="40" value="'+esc(pv('ll'+i))+'" placeholder="Button name, like Read my reviews"><input type="text" id="dt_lu'+i+'" value="'+esc(pv('lu'+i))+'" inputmode="url" autocapitalize="off" autocomplete="off" placeholder="https://"></div>';
   F.innerHTML=h;save=function(){var p={};for(var i=0;i<5;i++){var l=v('ll'+i),u=v('lu'+i);if(!l&&!u){p['ll'+i]='';p['lu'+i]='';continue}var c=l&&u?cleanUrl(u,{host:[]}):null;if(!c){M.textContent='Each link needs a short name and a web address that starts with https. Fix or clear the row.';return}p['ll'+i]=l;p['lu'+i]=c}saveProfile(p)}}

  else if(key==='license'){F.innerHTML=inp('lsy','Licensed since (year)',pv('lsy'),'2009','inputmode="numeric" maxlength="4"')+'<small>Optional. Shows as a badge. It must match your state record.</small>'+
    inp('dfs','Your license record link (Florida, optional)',pv('dfs'),'https://licenseesearch.fldfs.com/Licensee/...','inputmode="url" autocapitalize="off" autocomplete="off"')+'<small>Step 1: open the <a href="https://licenseesearch.fldfs.com/" target="_blank" rel="noopener">Florida licensee search</a> and pull up your own license. Step 2: copy the full web address from the top of your browser and paste it here. It becomes a "Verify my license" button on your page.</small>';
   save=function(){saveProfile({lsy:v('lsy'),dfs:v('dfs')})}}

  else if(key==='photos'){F.innerHTML='<div class="lb">Cover photo</div><button type="button" class="gh" data-cv>Tap to add</button><small>You, your truck, your team, or a storm skyline</small><div class="gl" data-cvp></div><div class="lb">More photos (up to 5)</div><button type="button" class="gh" data-gl>Tap to add up to 5</button><small>Photos of you and your work. Please don\'t include homeowners, their faces or their addresses.</small><div class="gl" data-glp></div>';
   var th=function(sel,fs){$(sel).innerHTML=fs.map(function(f){return '<i style="background-image:url('+URL.createObjectURL(f)+')"></i>'}).join('')};
   $('[data-cv]').onclick=function(){pick(false,function(f){S.cover=f;th('[data-cvp]',[f])})};
   $('[data-gl]').onclick=function(){pick(true,function(fs){S.gal=fs.slice(0,5);th('[data-glp]',S.gal)})};
   save=function(){var q=[];if(S.cover)q.push(['cover',S.cover]);S.gal.forEach(function(f){q.push(['gallery',f])});if(!q.length){M.textContent='Tap to add a cover photo or more photos.';return}busy();var miss=0,last={ok:true};
    q.reduce(function(p,x){return p.then(function(){return shrink(x[1]).then(function(b){return post('/api/app/me/photo?kind='+x[0],b,b.type||'image/jpeg')}).then(function(r){if(!r.ok){miss++;last=r}})})},Promise.resolve()).then(function(){done(miss?last:{ok:true})})}}

  else if(key==='video_intro'){Y.textContent='Record my 5 seconds';save=function(){close();if(typeof window.ctIntroGate==='function')window.ctIntroGate(function(){});else say('Saved on this phone for now','')}}

  else{var slot=key==='video_site'?'site':'door',lab=slot==='site'?'&#127909; Record my video':'&#127909; Door ticket intro';
   F.innerHTML='<button type="button" class="gh" data-rec style="width:100%;justify-content:center">'+lab+'</button><small data-vs></small>';Y.disabled=true;
   $('[data-rec]').onclick=function(){prompter(function(){window.ctPrompter.open({scripts:VS[slot].map(function(s){return {t:s.t,words:s.words.replace(/\{last\}/g,last)}}),first:first,city:city,onDone:function(b,m){S.vid={blob:b,mime:m};$('[data-vs]').innerHTML='&#10003; Your video is ready ('+(b.size/1048576).toFixed(1)+' MB).';$('[data-rec]').textContent='Record again';Y.disabled=false}})})};
   save=function(){if(!S.vid)return;busy();var fd=new FormData();fd.append('video',S.vid.blob,slot+(/mp4/.test(S.vid.mime)?'.mp4':'.webm'));
    post('/api/app/me/video/'+slot,fd).then(function(r){if(!r.ok&&(r._s===404||r._s===405))idb(slot,S.vid.blob);if(!r.ok&&r._s===413){Y.disabled=false;Y.textContent='Save';M.textContent='Keep it under 3 minutes, then send again.';return}done(r)})}}

  function pick(multi,cb){var i=document.createElement('input');i.type='file';i.accept='image/png,image/jpeg,image/webp';if(multi)i.multiple=true;i.onchange=function(){var fs=[].slice.call(i.files||[]);if(fs.length)cb(multi?fs:fs[0])};i.click()}
  Y.onclick=function(){if(!Y.disabled&&save)save()};
  o.addEventListener('click',function(e){if(e.target===o||e.target.closest('.xx'))close()});
 };
 var qt=(location.search.match(/[?&]task=([a-z_]+)/)||[])[1];
 if(qt){var n=0;(function w(){if(me()||++n>12)return window.ctDayTask(qt);setTimeout(w,500)})()}
})();
