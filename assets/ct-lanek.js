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

  /* ---- K275: certified policy request */
  var PR={claims:[],letter:null};
  function prBody(){return '<div class="card" style="padding:12px"><b>Request a certified copy of the policy</b><select data-prc><option value="">Pick the claim</option>'+PR.claims.map(function(c){return '<option value="'+esc(c.id)+'">'+esc(c.name||c.title||c.id)+'</option>'}).join('')+'</select><input data-prins placeholder="Insured (homeowner) name" maxlength="80"><input data-prco placeholder="Insurance company" maxlength="80"><input data-prpol placeholder="Policy number (if you have it)" maxlength="40"><button type="button" class="bt go" data-prgo style="margin-top:10px">Write the letter</button></div>'+
    (PR.letter?'<pre>'+esc(PR.letter)+'</pre><button type="button" class="bt go" data-prcopy>Copy the letter</button> <span style="font-size:11px;color:var(--mu)">A draft for you to send certified, return receipt requested. Nothing was sent.</span>':'')}
  V.policyreq=function(){api('GET','/api/app/claim-binders.json').then(function(j){if(j&&j.ok){PR.claims=j.claims||[];paint('policyreq',prBody)}});return top('Certified policy request')+'<div class="scr"><div class="lk">'+prBody()+'</div></div>'};

  function wrapTools(){var o=V.tools;if(!o||o.__lk)return;V.tools=function(){var h=o.apply(this,arguments);
      var card=function(go,t,s){return '<div class="card" data-go="'+go+'" role="button" style="display:flex;align-items:center;gap:10px;padding:12px;margin-bottom:10px;cursor:pointer"><b style="flex:1;font-size:14px">'+t+'</b><small style="color:var(--mu)">'+s+'</small><span style="color:var(--mu)">›</span></div>'};
      return h.replace('<div class="scr">','<div class="scr">'+card('social','Social accounts','Facebook, Instagram, Google')+card('policyreq','Certified policy request','One tap, a letter ready to mail'))};V.tools.__lk=1}
  wrapTools();setTimeout(wrapTools,1900);

  document.addEventListener('change',function(e){var s=e.target.closest&&e.target.closest('.lk [data-prc]');if(!s)return;var c=PR.claims.filter(function(x){return String(x.id)===s.value})[0];if(!c)return;
    var f=function(sel,v){var el=document.querySelector('.lk '+sel);if(el&&!el.value&&v)el.value=v};f('[data-prins]',c.name);f('[data-prco]',c.carrier||(c.facts&&c.facts.carrier));f('[data-prpol]',c.policy_no)});
  document.addEventListener('click',function(e){var t=e.target.closest&&e.target.closest('.lk [data-sodis],.lk [data-sofresh],.lk [data-prgo],.lk [data-prcopy]');if(!t)return;
    if(t.dataset.sodis){api('POST','/api/app/social/'+encodeURIComponent(t.dataset.sodis)+'/disconnect',{}).then(function(){say('Disconnected','');soLoad()});return}
    if(t.hasAttribute('data-sofresh')){var d=new Date(),m=d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2);api('POST','/api/app/alive/top-posts/fresh',{month:m}).then(function(j){SO.fresh=j&&j.ok?j:{drafts:[]};paint('social',soBody)});return}
    if(t.hasAttribute('data-prgo')){var g=function(s){return ((document.querySelector('.lk '+s)||{}).value||'').trim()},sel=document.querySelector('.lk [data-prc]'),lbl=sel&&sel.selectedIndex>0?sel.options[sel.selectedIndex].text:'';
      if(!lbl||!g('[data-prins]')||!g('[data-prco]')){say('Pick the claim and fill the names','');return}
      api('POST','/api/app/alive/policy-requests/letter',{claim_label:lbl,insured:g('[data-prins]'),insurer:g('[data-prco]'),policy_number:g('[data-prpol]')}).then(function(j){if(j.ok){PR.letter=j.letter;paint('policyreq',prBody)}else say('No letter yet',j.error||'Try again.')});return}
    if(t.hasAttribute('data-prcopy')&&PR.letter){try{navigator.clipboard.writeText(PR.letter).then(function(){say('Copied','')})}catch(x){}}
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
