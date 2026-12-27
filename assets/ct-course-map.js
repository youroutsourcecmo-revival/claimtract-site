/* Dec 19 (Ezekiel): the course is a resource inside the claim thread, not a class. Matches words in a message to course lessons.
   Adjuster side only. Never answers the question; points at the lesson. Caveat and consent always. */
(function(){
 if(window.ctCourse)return;
 var L=[
 ['L1','The contract is the whole relationship',1,'contract|sign|signed|cancel|cancellation|letter of representation|agreement|fee|rescind',"What the contract must say, how long the homeowner can cancel, and what you may charge."],
 ['L2','Know where your job ends',1,'legal advice|attorney|lawyer|coverage opinion|sue|lawsuit|unauthorized practice|scope of my job',"Where your role stops and an attorney's begins."],
 ['L3','Report it early',1,'report the claim|reported|late notice|notice of loss|deadline|prompt notice|how long do i have|time limit',"Why the claim should go in early and what the clock does."],
 ['L4','Proof of loss',0,'proof of loss|sworn|pol deadline',"The sworn proof of loss and its deadline."],
 ['L5','Documenting damage',1,'photo|photos|photograph|picture|document the|inventory|moisture reading|moisture meter|video of',"What to photograph and record before anything changes."],
 ['L6','When to bring in a water mitigation specialist, and why',1,'mitigation|mitigate|dry out|dry-out|burst pipe|water damage|leak|leaked|flood|tarp|board up|protect the home|further damage|emergency',"When to bring in a mitigation pro, and why the policy asks you to protect the home."],
 ['L7','Mold begins with moisture',1,'mold|mildew|dark spot|musty|smell|discolor|bubbled|moisture',"How moisture turns into mold and what to look for."],
 ['L8','What mold does to the body, and why it matters',1,'allerg|spores|breathing|cough|sick from|health effect',"What mold exposure can do to people, and why it matters on a claim."],
 ['L9','Asbestos: when to stop, when to test, and what it does',1,'asbestos|popcorn ceiling|old tile|1970|1980|textured ceiling',"When to stop work, when testing is needed, and who may sample."],
 ['L9B','Asbestos found: proper handling and disposal',0,'abatement|asbestos removal|asbestos disposal',"Handling and disposal once asbestos is found."],
 ['L9C','Wind and hail damage',0,'wind|hail|shingle|shingles|roof|roofing|storm|hurricane|tornado|granule|tile roof|metal roof|roofer',"How wind and hail damage is found, shown and described."],
 ['L10','Actual cash value, replacement cost and depreciation',0,'actual cash value|replacement cost|depreciation|acv|rcv|holdback|recoverable',"How the policy values the loss and what gets held back."],
 ['L11','Roof code, re-nailing the deck, and ordinance and law',1,'ordinance|building code|code upgrade|code requirement|re-nail|renail|decking|deck|sheathing|code|25%|permit|law and ordinance|ordinance and law','Code and coverage are separate. Ordinance or law usually pays for code work.'],
 ['L11B','Matching, the full roof, and overhead and profit',1,'matching|mismatch|do not match|discontinued|overhead and profit|o&p|full roof|entire roof|whole roof|brittle|three trades','Matching is reasonable repair, not a promised new roof.'],
 ['L12','Carrier field and desk adjusters',0,'insurance adjuster|carrier adjuster|field adjuster|desk adjuster|company adjuster|inspection|engineer report|engineer',"Who the carrier sends and what each one decides."],
 ['L13','Supplements and reopened claims',0,'supplement|reopen|reopened|missed item|additional damage|found more',"Asking for more after the first estimate, and reopening a claim."],
 ['L14','The mortgage company on the check',0,'mortgage|lender|mortgagee|endorse the check|loss draft|check made out',"Why the lender is on the check and how to get it released."],
 ['L15','Reservation of rights, exams under oath, appraisal, mediation, denials',0,'reservation of rights|examination under oath|euo|appraisal|mediation|denied|denial|bad faith',"What these steps are and when an attorney is needed."],
 ['L19','What adjusters find that homeowners miss',0,'homeowner missed|hidden damage|didn\'t know|didnt know|food loss|spoiled food|unknown damage',"The damage and claims homeowners rarely notice."]];
 function esc(x){return String(x).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
 var rx=L.map(function(l){return new RegExp('(^|[^a-z0-9])('+l[3]+')([^a-z0-9]|$)','gi')});
 function match(t){t=String(t||'').replace(/<[^>]*>/g,' ');if(t.length<4)return[];var out=[];
  L.forEach(function(l,i){var m=t.match(rx[i]);if(m&&m.length)out.push([m.length,l[0]])});
  out.sort(function(a,b){return b[0]-a[0]});return out.slice(0,3).map(function(x){return x[1]})}
 function get(id){for(var i=0;i<L.length;i++)if(L[i][0]===id)return L[i]}
 var CONSENT='The course is a study aid. It is general information to help you think and know where to look. It is not legal advice, not a ruling, and not a promise that a rule applies to your claim. Laws, policies and building codes change, and every claim is different. You are the licensed professional. Check the law, the policy and the facts yourself before you rely on anything here. ClaimTract is not responsible for what you do with it.';
 function ok(){try{return !!localStorage.getItem('ctCourseOk')}catch(e){return window.__ctco}}
 function setOk(){var d=new Date().toISOString();try{localStorage.setItem('ctCourseOk',d)}catch(e){window.__ctco=d}
  try{fetch('/api/app/course-consent',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({agreed_at:d}),credentials:'same-origin'}).catch(function(){})}catch(e){}}
 function css(){if(document.getElementById('ctcm-css'))return;var s=document.createElement('style');s.id='ctcm-css';
  s.textContent='.ctcm-o{position:fixed;inset:0;z-index:99999;background:rgba(0,0,0,.45);display:flex;align-items:flex-end;justify-content:center}'+
  '.ctcm{box-sizing:border-box;width:100%;max-width:420px;max-height:88%;overflow:auto;background:var(--cd,#16181C);color:var(--tx,#E8EAED);border-radius:16px 16px 0 0;padding:14px 16px calc(14px + env(safe-area-inset-bottom,0px));font:400 14px/1.45 Inter,system-ui,sans-serif}'+
  '.app.light .ctcm,.light .ctcm{background:#fff;color:#16181C}'+
  '.ctcm h4{margin:0 0 8px;font:700 16px/1.3 Inter,system-ui,sans-serif;display:flex;align-items:center;justify-content:space-between}'+
  '.ctcm h4 button{appearance:none;border:0;background:none;color:inherit;width:40px;height:40px;font-size:22px;cursor:pointer;margin:-8px -10px 0 0}'+
  '.ctcm .ls{border-top:1px solid rgba(127,127,127,.25);padding:10px 0}.ctcm .ls b{display:block;font-size:14px}.ctcm .ls small{display:block;font-size:13px;opacity:.8;margin:2px 0 6px}'+
  '.ctcm .tg{display:inline-block;font:700 12px Inter;border-radius:999px;padding:2px 8px;background:#2A2E35;color:#C9D1D6;margin-left:6px}'+
  '.ctcm .go{appearance:none;border:0;border-radius:10px;background:#F5A524;color:#111;font:700 14px Inter;min-height:40px;padding:0 14px;cursor:pointer;text-decoration:none;display:inline-flex;align-items:center}'+
  '.ctcm .cv{font-size:13px;opacity:.75;margin:8px 0 0}.ctcm .ctlt p{margin:8px 0;font-size:14px;line-height:1.5}.ctcm .lk{display:inline-flex;align-items:center;min-height:40px;color:#F5A524;font:600 14px Inter;text-decoration:none}.ctcm .ls .go{margin:6px 0 0}'+
  '.ctcm label{display:flex;gap:10px;align-items:center;min-height:44px;font-weight:600;font-size:14px}.ctcm label input{width:22px;height:22px}'+
  '.ctcm .go[disabled]{opacity:.4;cursor:default}'+
  '.mtcr{position:relative;appearance:none;border:0;background:none;padding:0;width:40px;height:40px;margin:-12px -8px -10px;display:flex;align-items:center;justify-content:center;color:var(--go,#F5A524);cursor:pointer;flex:none;pointer-events:auto;-webkit-tap-highlight-color:transparent}'+
  '.mtcr svg{width:16px;height:16px;pointer-events:none}'+
  '.mtac{display:flex;flex-direction:column;align-items:center;gap:0;flex:none}'+
  '.mtcrd{appearance:none;border:0;background:none;color:var(--go,#F5A524);width:40px;height:40px;display:flex;align-items:center;justify-content:center;cursor:pointer;flex:none;padding:0}';
  document.head.appendChild(s)}
 var ICON='<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/></svg>';
 var ICOD='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/></svg>';

 var cdoc=null;
 function course(cb){if(cdoc)return cb(cdoc);try{fetch('/course/').then(function(r){return r.text()}).then(function(t){cdoc=new DOMParser().parseFromString(t,'text/html');cb(cdoc)}).catch(function(){cb(null)})}catch(e){cb(null)}}
 function ltext(doc,id){var h=doc&&doc.getElementById(id);if(!h)return null;var box=h.closest?h.closest('.box'):null;var say=box&&box.querySelector('.say');if(!say)return null;return [].map.call(say.querySelectorAll('p'),function(p){return p.textContent.trim()}).filter(Boolean)}
 var speaking=null;
 function stopSpeak(){try{window.speechSynthesis&&window.speechSynthesis.cancel()}catch(e){}if(speaking){speaking.textContent='\u25B6 Play';speaking=null}}
 function fill(b){course(function(doc){[].forEach.call(b.querySelectorAll('[data-lt]'),function(el){var ps=ltext(doc,el.getAttribute('data-lt'));el.innerHTML=ps?ps.map(function(t){return '<p>'+esc(t)+'</p>'}).join(''):'<p>The lesson could not load. Open the full course below.</p>';el._ps=ps||[]})});
  [].forEach.call(b.querySelectorAll('[data-play]'),function(btn){btn.onclick=function(){
   if(speaking===btn){stopSpeak();return}stopSpeak();var el=b.querySelector('[data-lt="'+btn.getAttribute('data-play')+'"]');var ps=el&&el._ps;
   if(!ps||!ps.length||!window.speechSynthesis||typeof SpeechSynthesisUtterance==='undefined'){btn.textContent='Not available here';return}
   var u=new SpeechSynthesisUtterance(ps.join(' '));u.rate=1.1;u.onend=u.onerror=function(){if(speaking===btn){btn.textContent='\u25B6 Play';speaking=null}};
   speaking=btn;btn.textContent='\u25A0 Stop';window.speechSynthesis.speak(u)}})}
 function close(){stopSpeak();var o=document.querySelector('.ctcm-o');if(o)o.remove()}
 function sheet(ids){css();close();var o=document.createElement('div');o.className='ctcm-o';
  o.innerHTML='<div class="ctcm" role="dialog" aria-label="From the course"></div>';document.body.appendChild(o);
  o.addEventListener('click',function(e){if(e.target===o)close()});
  var b=o.firstChild;
  function draw(){
   if(!ok()){b.innerHTML='<h4>Before you use the course<button type="button" aria-label="Close" data-x="1">&times;</button></h4><p style="margin:0 0 8px">'+esc(CONSENT)+'</p><label><input type="checkbox" id="ctcmck"> I understand and agree</label><button type="button" class="go" id="ctcmgo" disabled>Continue</button>';
    var ck=b.querySelector('#ctcmck'),go=b.querySelector('#ctcmgo');ck.onchange=function(){go.disabled=!ck.checked};go.onclick=function(){if(ck.checked){setOk();draw()}};return}
   var h='<h4>From the course<button type="button" aria-label="Close" data-x="1">&times;</button></h4>';
   if(!ids.length)h+='<p style="margin:0">Nothing in the course matches this yet.</p>';
   ids.forEach(function(id){var l=get(id);if(!l)return;
    h+='<div class="ls" data-lid="'+l[0]+'"><b>'+esc(l[1])+(l[2]?'':'<span class="tg">Coming</span>')+'</b>'+(l[2]?'<button type="button" class="go" data-play="'+l[0]+'">&#9654; Play</button><div class="ctlt" data-lt="'+l[0]+'"><p style="opacity:.7">Loading the lesson...</p></div><a class="lk" href="/course/#'+l[0]+'" target="_blank" rel="noopener">Sources and full course &rsaquo;</a>':'<small>This lesson is not written yet.</small>')+'</div>'});
   h+='<p class="cv">Directional only. Not 100%. Check it yourself. Your license is on the line.</p>';b.innerHTML=h;fill(b)}
  b.addEventListener('click',function(e){if(e.target.closest('[data-x]'))close()});draw()}
 document.addEventListener('click',function(e){
  var t=e.target.closest('[data-mtcr]');if(t){e.preventDefault();e.stopPropagation();sheet(String(t.getAttribute('data-mtcr')).split(',').filter(Boolean));return}
  var d=e.target.closest('[data-mtcrd]');if(d){e.preventDefault();e.stopPropagation();
   var inp=document.getElementById('mti'),txt=(inp&&inp.value||'');
   if(txt.length<4){var ps=[].slice.call(document.querySelectorAll('.mtc .mtm p')).slice(-4);txt=ps.map(function(p){return p.textContent}).join(' ')}
   sheet(match(txt))}},true);
 window.ctCourse={match:match,btn:function(ids){return '<button type="button" class="mtcr" data-mtcr="'+ids.join(',')+'" aria-label="Course material for this message" title="Course material">'+ICON+'</button>'},
  draftBtn:function(){return '<button type="button" class="mtcrd" data-mtcrd="1" aria-label="Help me think this through" title="Help me think this through">'+ICOD+'</button>'},css:css,sheet:sheet,lessons:L};
})();
