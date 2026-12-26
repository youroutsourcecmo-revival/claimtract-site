/* Lane K screens: connect Facebook, Instagram and Google Business (K190) plus the monthly top-performers button (K292);
   the one-tap certified policy request letter (K275, a draft he sends himself); a camera photo on the wrench report (K296). Nothing here posts or sends. */
(function(){
  'use strict';
  var C_=window.__ct;if(!C_||!C_.V||!C_.apiRaw)return;/* Dec 9: the app's internals are private; reach them through window.__ct */var V=C_.V,api=function(){return C_.apiRaw.apply(null,arguments)},top=function(t){return C_.top(t)},toast=function(a,b){C_.toast(a,b)};
  function esc(x){return String(x==null?'':x).replace(/[&<>"]/g,function(c){return '&#'+c.charCodeAt(0)+';'})}
  function say(t,d){if(typeof toast==='function')toast(t,d||'')}
  var css=document.createElement('style');css.textContent=
   '.lk h3{font:800 12px Inter;margin:14px 2px 6px;color:var(--mu,#A9AEB7);text-transform:uppercase;letter-spacing:.04em}.lk .r{display:flex;align-items:center;gap:10px;padding:10px 12px;border-top:1px solid var(--ln,#2A2E36)}.lk .r:first-child{border-top:0}.lk .r b{flex:1;font-size:14px}.lk .r small{display:block;font-size:11px;color:var(--mu,#A9AEB7);font-weight:400}'+
   '.lk .bt{border:1px solid var(--ln,#2A2E36);background:transparent;color:inherit;border-radius:99px;padding:7px 12px;font:700 12px Inter;cursor:pointer;text-decoration:none;white-space:nowrap}.lk .bt.go{background:#F5A524;color:#111;border-color:#F5A524}'+
   '.lk input,.lk select{width:100%;box-sizing:border-box;border:1px solid var(--ln,#2A2E36);background:transparent;color:inherit;border-radius:10px;padding:9px 10px;font:14px Inter;margin-top:6px}.lk pre{white-space:pre-wrap;font:13px/1.45 Inter;background:var(--cd,#16191E);border:1px solid var(--ln,#2A2E36);border-radius:12px;padding:10px;margin:8px 0}'+
   '.wrcam{display:inline-flex;align-items:center;gap:6px;border:1px solid var(--ln,#2A2E36);background:transparent;color:inherit;border-radius:99px;padding:7px 12px;font:700 12px Inter;cursor:pointer;margin:6px 6px 0 0}.wrcam img{width:22px;height:22px;border-radius:5px;object-fit:cover}@media(min-width:760px){.lk{max-width:680px}}';
  document.head.appendChild(css);
  function paint(v,fn){if(C_.curEl()&&C_.curEl().dataset.v===v){var s=C_.curEl().querySelector('.lk');if(s)s.innerHTML=fn()}}
  var NAMES={facebook:'Facebook',instagram:'Instagram',google_business:'Google Business Profile'};

  /* ---- K190 + K292: Social */
  var SO={st:null,top:null,drafts:null,fresh:null};
  function soBody(){var h='<h3>Your accounts</h3><div class="card" style="padding:0">';
    if(!SO.st)h+='<div class="r"><b>Loading...</b></div>';
    else(SO.st.providers||[]).forEach(function(p){var k=p.provider||p.key||p.name;h+='<div class="r"><b>'+esc(NAMES[k]||k)+'<small>'+(p.connected?'Connected'+(p.account?' as '+esc(p.account):''):p.ready?'Not connected':'Waiting on setup')+'</small></b>'+(p.connected?'<button type="button" class="bt" data-sodis="'+esc(k)+'">Disconnect</button>':p.ready?'<a class="bt go" href="/api/app/social/'+encodeURIComponent(k)+'/connect">Connect</a>':'')+'</div>'});
    h+='</div><p style="font-size:11px;color:var(--mu);margin:6px 2px">You connect once. Nothing is posted until you approve a post.</p>';
    h+='<h3>Your best posts</h3><div class="card" style="padding:0">'+(SO.top&&(SO.top.items||SO.top.posts||[]).length?(SO.top.items||SO.top.posts).slice(0,5).map(function(p){return '<div class="r"><b style="font-weight:600">'+esc(p.text)+'</b></div>'}).join(''):'<div class="r"><b style="font-weight:400;font-size:13px">Your top posts show here as they earn attention.</b></div>')+'</div>';
    h+='<button type="button" class="bt go" data-sofresh style="margin-top:8px">Make fresh posts from my best ones</button>';
    if(SO.fresh)h+='<p style="font-size:12px;color:var(--mu);margin:6px 2px">'+(SO.fresh.drafts&&SO.fresh.drafts.length?SO.fresh.drafts.length+' drafts saved to your posts. Nothing was posted.':'Already drafted this month.')+'</p>';
    return h}
  function soLoad(){Promise.all([api('GET','/api/app/social/status'),api('GET','/api/app/alive/top-posts')]).then(function(a){SO.st=a[0]&&a[0].__s===200?a[0]:{providers:[]};SO.top=a[1]&&a[1].__s===200?a[1]:null;paint('social',soBody)})}
  V.social=function(){soLoad();return top('Social accounts')+'<div class="scr"><div class="lk">'+soBody()+'</div></div>'};

  /* ---- K275: certified policy request. Ezekiel Dec 11: it lives inside each claim of the claim folder, prefilled from that claim,
     and shows the claim's own email address it sends from. One of everything: no standalone screen, no Tools card.
     window.ctPolicyReq.html(o) draws it; ct-messages.js (sample binder) and the real open claim folder below both use it. Drafting only. */
  var PQ={};
  function prState(k,o){var s=PQ[k]||(PQ[k]={ins:o.insured||'',co:o.carrier||'',pol:o.policy||'',letter:null,saved:0});s.o=o;return s}
  function prLetter(s){var o=s.o||{},d=new Date().toLocaleDateString('en-US',{month:'long',day:'numeric',year:'numeric'}),me=(C_.fullName&&C_.fullName())||o.adjuster||'';
    return d+'\n\n'+(s.co||'Insurance company')+'\nClaims Department\n\nRe: Request for a certified copy of the policy\nInsured: '+s.ins+(s.pol?'\nPolicy number: '+s.pol:'')+(o.claimNo?'\nClaim number: '+o.claimNo:'')+
      '\n\nI represent '+s.ins+' on this claim. Please send a certified copy of the complete policy in effect on the date of loss, including the declarations page and every form and endorsement.'+
      (o.from?'\n\nPlease send it by email to '+o.from+', or by mail to my office.':'\n\nPlease send it to my office.')+'\n\nThank you,\n'+(me||'Your public adjuster')+'\nPublic adjuster for '+s.ins}
  function prInner(k){var s=PQ[k],o=s.o||{};
    var h='<div class="prh"><b>Certified policy request</b><button type="button" class="prx" data-mbpr="'+esc(k)+'" data-prx aria-label="Close the policy request">&times;</button></div>'+
      (o.claim?'<div class="prm">'+esc(o.claim)+'</div>':'')+(o.from?'<div class="prm">Sends from <b>'+esc(o.from)+'</b></div>':'')+
      '<label>Insured<input data-prf="ins" value="'+esc(s.ins)+'" maxlength="80" placeholder="Homeowner name"></label><label>Insurance company<input data-prf="co" value="'+esc(s.co)+'" maxlength="80" placeholder="Insurance company"></label><label>Policy number<input data-prf="pol" value="'+esc(s.pol)+'" maxlength="40" placeholder="If you have it"></label>';
    if(!s.letter)h+='<div class="prb"><button type="button" class="bt go" data-prgo>Write the letter</button></div>';
    else h+='<pre>'+esc(s.letter)+'</pre><div class="prb"><button type="button" class="bt go" data-prcopy>Copy</button>'+(o.onSave?'<button type="button" class="bt" data-prsave'+(s.saved?' disabled':'')+'>'+(s.saved?'Saved as a draft':'Save as a draft')+'</button>':'')+'<button type="button" class="bt" data-prredo>Write it again</button></div>';
    return h+'<p class="prn">A draft. Nothing is sent from here.</p>'}
  window.ctPolicyReq={html:function(o){var k=String(o.key);prState(k,o);return '<div class="lkpr" data-prk="'+esc(k)+'">'+prInner(k)+'</div>'}};
  function prPaint(k){var el=document.querySelector('.lkpr[data-prk="'+k.replace(/"/g,'')+'"]');if(el)el.innerHTML=prInner(k)}
  css.textContent+='.lkpr{border:1px solid var(--ln,#2A2E36);border-radius:12px;padding:8px 10px;margin:6px 0;font-size:13px}.lkpr .prh{display:flex;align-items:center;gap:8px}.lkpr .prh b{flex:1;font-size:14px}.lkpr .prx{width:36px;height:36px;border-radius:10px;border:1px solid var(--ln,#2A2E36);background:transparent;color:inherit;font:400 20px/1 Inter;cursor:pointer}'+
   '.lkpr .prm{font-size:12px;color:var(--mu,#A9AEB7);margin:2px 0;overflow-wrap:anywhere}.lkpr .prm b{color:inherit;font-weight:700}.lkpr label{display:block;font-size:11.5px;color:var(--mu,#A9AEB7);margin-top:6px}.lkpr input{display:block;width:100%;box-sizing:border-box;border:1px solid var(--ln,#2A2E36);background:transparent;color:var(--tx,inherit);border-radius:9px;padding:7px 9px;font:16px Inter;margin-top:3px}'+
   '.lkpr pre{white-space:pre-wrap;font:12.5px/1.45 Inter;background:var(--cd,#16191E);border:1px solid var(--ln,#2A2E36);border-radius:10px;padding:8px;margin:8px 0 0;max-height:260px;overflow:auto}.lkpr .prb{display:flex;gap:6px;flex-wrap:wrap;margin-top:8px}.lkpr .bt{border:1px solid var(--ln,#2A2E36);background:transparent;color:inherit;border-radius:99px;min-height:36px;padding:0 12px;font:700 12.5px Inter;cursor:pointer}.lkpr .bt.go{background:#F5A524;color:#111;border-color:#F5A524}.lkpr .bt[disabled]{opacity:.6}.lkpr .prn{margin:6px 0 0;font-size:11px;color:var(--mu,#A9AEB7)}'+
   '.lkprr{display:flex;align-items:center;gap:8px;padding:8px 0;border-top:1px solid var(--ln,#2A2E36);cursor:pointer;font-size:13px}.lkprr b{flex:1}.lkprr small{color:var(--mu,#A9AEB7)}';
  document.addEventListener('input',function(e){var i=e.target.closest&&e.target.closest('.lkpr [data-prf]');if(!i)return;var k=i.closest('.lkpr').dataset.prk;if(PQ[k])PQ[k][i.dataset.prf]=i.value});
  document.addEventListener('click',function(e){var t=e.target.closest&&e.target.closest('.lkpr [data-prgo],.lkpr [data-prcopy],.lkpr [data-prsave],.lkpr [data-prredo]');if(!t)return;e.stopPropagation();var k=t.closest('.lkpr').dataset.prk,s=PQ[k];if(!s)return;var o=s.o||{};
    if(t.hasAttribute('data-prredo')){s.letter=null;s.saved=0;prPaint(k);return}
    if(t.hasAttribute('data-prcopy')){try{navigator.clipboard.writeText(s.letter).then(function(){say('Copied','Paste it into your email or print it.')},function(){say('Copy didn\'t work','Press and hold the letter to copy it.')})}catch(x){}return}
    if(t.hasAttribute('data-prsave')){s.saved=1;try{o.onSave&&o.onSave()}catch(x){}say('Saved as a draft','It sits in this claim. Nothing was sent.');prPaint(k);return}
    if(!s.ins.trim()||!s.co.trim()){say('Add the insured and the insurance company','');return}
    if(o.sample){s.letter=prLetter(s);prPaint(k);return}
    t.textContent='Writing...';api('POST','/api/app/alive/policy-requests/letter',{claim_label:o.claim||'',insured:s.ins,insurer:s.co,policy_number:s.pol,claim_number:o.claimNo||'',from_email:o.from||''}).then(function(j){if(j&&j.ok&&j.letter){s.letter=j.letter}else{s.letter=prLetter(s)}prPaint(k)},function(){s.letter=prLetter(s);prPaint(k)})},true);
  /* the real open claim folder (ct-claimbinders.js, [data-cbd]): one row per claim, opens the same request in place */
  var PRC=null,PRCt=0,PROPEN={};
  function prClaims(){if(PRC&&Date.now()-PRCt<30000)return Promise.resolve(PRC);PRCt=Date.now();return api('GET','/api/app/claim-binders.json').then(function(j){PRC=(j&&j.ok&&j.claims)||[];return PRC})}
  function prMount(){var d=document.querySelector('[data-cbd]');if(!d)return;var r=d.previousElementSibling,id=r&&r.dataset&&r.dataset.cb;if(!id||/^smp-/.test(id))return;
    var a=document.activeElement;if(a&&a.closest&&a.closest('.lkprw'))return;
    prClaims().then(function(L){var c=(L||[]).filter(function(x){return String(x.id)===String(id)})[0];if(!c||!document.body.contains(d))return;var f=c.facts||c.claim||{};
      var k='r:'+id,o={key:k,claim:[c.title||f.title,(c.number||f.number||c.claim_no)?'Claim '+(c.number||f.number||c.claim_no):''].filter(Boolean).join(' · '),claimNo:c.number||f.number||c.claim_no||'',insured:c.name||'',carrier:c.carrier||f.carrier||'',policy:c.policy_no||f.policy_no||'',from:c.forward_email||c.fwd_email||c.inbox||f.forward_email||''};
      var w=d.querySelector('.lkprw');if(!w){w=document.createElement('div');w.className='lkprw';d.appendChild(w)}
      var h=PROPEN[k]?window.ctPolicyReq.html(o):'<div class="lkprr" data-mbpr="'+esc(k)+'" role="button"><b>Certified policy request</b><small>Draft it from this claim</small><span>&rsaquo;</span></div>';
      if(w.dataset.h!==h){w.dataset.h=h;w.innerHTML=h}})}
  document.addEventListener('click',function(e){var t=e.target.closest&&e.target.closest('.lkprw [data-mbpr]');if(!t)return;e.stopPropagation();var k=t.dataset.mbpr;PROPEN[k]=!PROPEN[k];var w=t.closest('.lkprw');if(w)w.dataset.h='';prMount()},true);
  setInterval(function(){try{prMount()}catch(x){}},1500);
  /* old links to the standalone screen land in the claim folders instead */
  V.policyreq=function(){setTimeout(function(){try{C_.go('binders')}catch(x){}},0);return top('Certified policy request')+'<div class="scr"><div class="lk"><p class="s">Certified policy requests live inside each claim of the claim folder.</p><button type="button" class="bt go" data-go="binders">Open the claim folders</button></div></div>'};

  var wtDone=0;function wrapTools(){var o=V.tools;if(!o||wtDone)return;wtDone=1;V.tools=function(){var h=o.apply(this,arguments);
      var card=function(go,t,s){return '<div class="card" data-go="'+go+'" role="button" style="display:flex;align-items:center;gap:10px;padding:12px;margin-bottom:10px;cursor:pointer"><b style="flex:1;font-size:14px">'+t+'</b>'+(window.ctInfo?ctInfo(t,s):'')+'<span style="color:var(--mu)">›</span></div>'};
      return h.replace('<div class="scr">','<div class="scr">'+card('social','Social accounts','Facebook, Instagram, Google'))};V.tools.__lk=1}
  wrapTools();setTimeout(wrapTools,1900);

  document.addEventListener('click',function(e){var t=e.target.closest&&e.target.closest('.lk [data-sodis],.lk [data-sofresh]');if(!t)return;
    if(t.dataset.sodis){api('POST','/api/app/social/'+encodeURIComponent(t.dataset.sodis)+'/disconnect',{}).then(function(){say('Disconnected','');soLoad()});return}
    if(t.hasAttribute('data-sofresh')){var d=new Date(),m=d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2);api('POST','/api/app/alive/top-posts/fresh',{month:m}).then(function(j){SO.fresh=j&&j.ok?j:{drafts:[]};paint('social',soBody)});return}
  });

  /* ---- K296: a camera photo on the wrench report */
  var PHOTO=null;
  function shrink(file){return new Promise(function(res){var img=new Image(),u=URL.createObjectURL(file);img.onload=function(){var k=Math.min(1,1280/Math.max(img.width,img.height)),c=document.createElement('canvas');c.width=Math.round(img.width*k);c.height=Math.round(img.height*k);c.getContext('2d').drawImage(img,0,0,c.width,c.height);URL.revokeObjectURL(u);
      var q=0.82,out=c.toDataURL('image/jpeg',q);while(out.length>1300000&&q>0.4){q-=0.12;out=c.toDataURL('image/jpeg',q)}res(out)};img.onerror=function(){res(null)};img.src=u})}
  function addCam(){var sh=document.getElementById('wrs');if(!sh)return;var mic=sh.querySelector('.mic');if(!mic||sh.querySelector('.wrcam'))return;
    var b=document.createElement('button');b.type='button';b.className='wrcam';b.innerHTML=PHOTO?'<img alt="" src="'+PHOTO+'"> Photo added':'📷 Add a photo';mic.insertAdjacentElement('afterend',b);
    b.addEventListener('click',function(){if(PHOTO){PHOTO=null;b.innerHTML='📷 Add a photo';return}var i=document.createElement('input');i.type='file';i.accept='image/*';i.setAttribute('capture','environment');i.onchange=function(){if(!i.files||!i.files[0])return;shrink(i.files[0]).then(function(d){if(!d){say('That picture didn\'t load','');return}PHOTO=d;b.innerHTML='<img alt="" src="'+d+'"> Photo added (tap to remove)'})};i.click()})}
  setInterval(addCam,1200);
  var api0=window.api;window.api=function(m,p,b){if(m==='POST'&&p==='/api/app/feedback'&&PHOTO&&b&&typeof b==='object'&&!b.photo){b.photo={b64:PHOTO.split(',')[1]};PHOTO=null;var c=document.querySelector('#wrs .wrcam');if(c)c.remove()}return api0.apply(this,arguments)};
})();
