/* Lane F screens (adjuster side): the contractor directory and, per claim, which contractors she is offered, what she picked,
   and the light link + referral card for the one she picked. She always picks; he never sends anything from here (he copies the card). */
(function(){
  'use strict';
  var C_=window.__ct;if(!C_||!C_.V||!C_.apiRaw)return;/* Dec 9: the app's internals are private; reach them through window.__ct */var V=C_.V,api=function(){return C_.apiRaw.apply(null,arguments)},top=function(t){return C_.top(t)},toast=function(a,b){C_.toast(a,b)};
  var D={mine:[],shared:[],claims:[],claim:null,view:null,adding:false,trade:'',picked:{},card:null,loaded:0};
  var TRADES=['roofing','plumbing','water','electrical','hvac','drywall','flooring','windows and doors','tree','fence','general'];
  function esc(x){return String(x==null?'':x).replace(/[&<>"]/g,function(c){return '&#'+c.charCodeAt(0)+';'})}
  function say(t,d){if(typeof toast==='function')toast(t,d||'')}
  var css=document.createElement('style');css.textContent=
   '.ctc h3{font:800 12px Inter;margin:14px 2px 6px;color:var(--mu,#A9AEB7);text-transform:uppercase;letter-spacing:.04em}.ctc .r{display:flex;align-items:center;gap:8px;padding:9px 12px;border-top:1px solid var(--ln,#2A2E36)}.ctc .r:first-child{border-top:0}.ctc .r b{flex:1;min-width:0;font-size:14px}.ctc .r small{color:var(--mu,#A9AEB7);font-size:11px}'+
   '.ctc .bt{border:1px solid var(--ln,#2A2E36);background:transparent;color:inherit;border-radius:99px;padding:6px 11px;font:700 12px Inter;cursor:pointer;white-space:nowrap}.ctc .bt.go{background:#F5A524;color:#111;border-color:#F5A524}.ctc .tg{font:800 10px Inter;padding:2px 7px;border-radius:99px;background:rgba(245,165,36,.18);color:#F5A524}'+
   '.ctc input,.ctc select,.ctc textarea{width:100%;box-sizing:border-box;border:1px solid var(--ln,#2A2E36);background:transparent;color:inherit;border-radius:10px;padding:8px 10px;font:14px Inter;margin-top:6px}.ctc .f2{display:grid;grid-template-columns:1fr 1fr;gap:6px}'+
   '.ctc pre{white-space:pre-wrap;font:13px/1.45 Inter;background:var(--cd,#16191E);border:1px solid var(--ln,#2A2E36);border-radius:12px;padding:10px;margin:8px 0}@media(min-width:760px){.ctc .grid{display:grid;grid-template-columns:1fr 1fr;gap:14px;align-items:start}}';
  document.head.appendChild(css);

  function load(force){if(!force&&Date.now()-D.loaded<20000)return Promise.resolve();D.loaded=Date.now();
    return Promise.all([api('GET','/api/app/contractors/directory.json'),api('GET','/api/app/claim-binders.json')]).then(function(a){
      if(a[0]&&a[0].__s===200){D.mine=a[0].mine||[];D.shared=a[0].shared||[];D.view='ok'}else if(a[0]&&a[0].__s===403)D.view='pro';else D.view='err';
      if(a[1]&&a[1].ok)D.claims=a[1].claims||[];paint()})}
  function loadClaim(id){return api('GET','/api/app/contractors/claims/'+encodeURIComponent(id)+'.json').then(function(j){D.claim=j&&j.ok?Object.assign({id:id},j):{id:id,err:true};paint()})}
  function paint(){if(C_.curEl()&&C_.curEl().dataset.v==='contractors'){var s=C_.curEl().querySelector('.ctc');if(s)s.innerHTML=body()}}

  function body(){if(D.view==='pro')return '<div class="card" style="padding:14px"><b style="display:block;margin-bottom:6px">Your contractor list</b><p class="s" style="margin:0 0 10px">Offer homeowners up to three contractors you trust, and she picks. Contractors get a light link with no app to send you photos, files and voice notes.</p><p class="s" style="margin:0 0 10px">We&rsquo;re switching it on for your account.</p><button class="cta" data-back>Back</button></div>';
    if(!D.view)return '<p class="s">Loading...</p>';
    var h='<div class="grid"><div><h3>Your contractors</h3><div class="card" style="padding:0">';
    h+=(D.mine.length?D.mine.map(function(e){var on=e.active!==false;return '<div class="r"><b>'+esc(e.name)+'<br><small>'+esc([e.trade,e.city].filter(Boolean).join(' · '))+'</small></b>'+(on?'<button type="button" class="bt" data-ctsh="'+esc(e.id)+'" data-v="'+(e.shared?0:1)+'">'+(e.shared?'Shared':'Share')+'</button><button type="button" class="bt" data-ctrt="'+esc(e.id)+'">Retire</button>':'<small>Retired</small>')+'</div>'}).join(''):'<div class="r"><small>No contractors yet. Add the ones you trust.</small></div>')+'</div>';
    h+=D.adding?'<div class="card" style="padding:10px 12px;margin-top:8px"><input data-ctn placeholder="Name or company" maxlength="80"><select data-ctt>'+TRADES.map(function(t){return '<option>'+t+'</option>'}).join('')+'</select><div class="f2"><input data-ctp placeholder="Phone" inputmode="tel"><input data-cte placeholder="Email" inputmode="email"></div><div class="f2"><input data-ctc placeholder="City"><input data-ctl placeholder="License number"></div><label style="display:flex;gap:8px;align-items:center;font-size:12px;margin-top:8px"><input type="checkbox" data-cts style="width:auto;margin:0"> Share name, trade and city with other ClaimTract adjusters (never the phone or email)</label><div style="display:flex;gap:6px;margin-top:8px"><button type="button" class="bt go" data-ctadd>Save</button><button type="button" class="bt" data-ctno>Cancel</button></div></div>':'<button type="button" class="bt" data-ctnew style="margin-top:8px">Add a contractor</button>';
    if(D.shared.length)h+='<h3>Shared directory</h3><div class="card" style="padding:0">'+D.shared.slice(0,30).map(function(e){return '<div class="r"><b>'+esc(e.name)+'<br><small>'+esc([e.trade,e.city,e.state].filter(Boolean).join(' · '))+'</small></b><span class="tg">Shared</span></div>'}).join('')+'</div>';
    h+='</div><div><h3>For a claim</h3><div class="card" style="padding:10px 12px"><select data-ctcl><option value="">Pick a claim</option>'+D.claims.map(function(c){return '<option value="'+esc(c.id)+'"'+(D.claim&&D.claim.id===c.id?' selected':'')+'>'+esc(c.name||c.title||c.id)+'</option>'}).join('')+'</select>'+claimPart()+'</div></div></div>';
    return h}
  function claimPart(){var c=D.claim;if(!c)return '<p class="s" style="margin:8px 0 0">She picks her own contractor. You choose which of yours she sees.</p>';if(c.err)return '<p class="s">Couldn\'t load this claim.</p>';
    var h='<p class="s" style="margin:10px 0 4px"><b>What she sees</b></p>'+((c.cards||[]).length?c.cards.map(function(k){return '<div class="r" style="padding:6px 0"><b>'+esc(k.name)+'<br><small>'+esc(k.trade||'')+(k.label?' · '+esc(k.label):'')+'</small></b>'+((c.can_link||[]).indexOf(k.ref)>=0?'<button type="button" class="bt go" data-ctlk="'+esc(k.ref)+'">Make her link</button>':'')+'</div>'}).join(''):'<p class="s">'+(c.find_your_own?'Nothing offered yet, so she sees "find your own".':'Nothing offered yet.')+'</p>');
    if((c.own||[]).length)h+=c.own.map(function(o){return '<div class="r" style="padding:6px 0"><b>'+esc(o.name)+'<br><small>Her own pick</small></b>'+((c.can_link||[]).indexOf(o.ref)>=0?'<button type="button" class="bt go" data-ctlk="'+esc(o.ref)+'">Make the link</button>':'')+'</div>'}).join('');
    var mine=D.mine.filter(function(e){return e.active!==false});
    if(mine.length)h+='<p class="s" style="margin:12px 0 4px"><b>Offer her up to three</b></p><select data-cttr>'+TRADES.map(function(t){return '<option'+(t===(D.trade||c.trade)?' selected':'')+'>'+t+'</option>'}).join('')+'</select>'+mine.map(function(e){return '<label style="display:flex;gap:8px;align-items:center;font-size:13px;margin-top:6px"><input type="checkbox" data-ctof="'+esc(e.id)+'" style="width:auto;margin:0"'+(D.picked[e.id]?' checked':'')+'> '+esc(e.name)+' <small style="color:var(--mu)">'+esc(e.trade||'')+'</small></label>'}).join('')+'<button type="button" class="bt go" data-ctoffer style="margin-top:8px">Offer these</button>';
    if((c.links||[]).length)h+='<p class="s" style="margin:12px 0 4px"><b>Links</b></p>'+c.links.map(function(l){return '<div class="r" style="padding:6px 0"><b>'+esc(l.name||'Contractor')+'<br><small>'+(!l.live?'Off':((l.uploads||[]).length?(l.uploads||[]).length+' sent':'Nothing sent yet'))+'</small></b>'+(!l.live?'':'<button type="button" class="bt" data-ctrv="'+esc(l.id||l.link_id)+'">Turn off</button>')+'</div>'+(l.uploads||[]).map(function(u){return '<div style="padding:2px 0 2px 10px;font-size:12px"><a href="'+esc(u.url)+'" target="_blank" rel="noopener">'+esc(u.name||u.kind)+'</a></div>'}).join('')}).join('');
    if(D.card)h+='<pre>'+esc(D.card)+'</pre><button type="button" class="bt go" data-ctcopy>Copy the card</button> <small style="color:var(--mu);font-size:11px">You send it yourself. Nothing was sent from here.</small>';
    return h}

  V.contractors=function(){load();return top('Contractors')+'<div class="scr"><div class="ctc">'+body()+'</div></div>'};
  function wrapTools(){var o=V.tools;if(!o||o.__ct)return;V.tools=function(){var h=o.apply(this,arguments);return h.replace('<div class="scr">','<div class="scr"><div class="card" data-go="contractors" role="button" style="display:flex;align-items:center;gap:10px;padding:12px;margin-bottom:10px;cursor:pointer"><b style="flex:1;font-size:14px">Contractors</b><small style="color:var(--mu)">She picks, they send you photos</small><span style="color:var(--mu)">›</span></div>')};V.tools.__ct=1}
  wrapTools();setTimeout(wrapTools,1500);

  document.addEventListener('change',function(e){var t=e.target;if(!t.closest||!t.closest('.ctc'))return;
    if(t.matches('[data-ctcl]')){D.card=null;D.picked={};if(t.value)loadClaim(t.value);else{D.claim=null;paint()}}
    if(t.matches('[data-cttr]'))D.trade=t.value;if(t.matches('[data-ctof]'))D.picked[t.dataset.ctof]=t.checked});
  document.addEventListener('click',function(e){var t=e.target.closest&&e.target.closest('.ctc button');if(!t)return;var d=t.dataset;
    if(t.hasAttribute('data-ctnew')){D.adding=true;paint();return}if(t.hasAttribute('data-ctno')){D.adding=false;paint();return}
    if(t.hasAttribute('data-ctadd')){var q=function(s){var el=document.querySelector('.ctc '+s);return el?(el.type==='checkbox'?el.checked:el.value.trim()):''};var n=q('[data-ctn]');if(!n){say('Add a name','');return}
      api('POST','/api/app/contractors/directory',{name:n,trade:q('[data-ctt]'),phone:q('[data-ctp]'),email:q('[data-cte]'),city:q('[data-ctc]'),license_no:q('[data-ctl]'),share:q('[data-cts]')}).then(function(j){if(j.ok){D.adding=false;say('Contractor added','');load(true)}else say('Not added',j.error||'Try again.')});return}
    if(d.ctsh){api('POST','/api/app/contractors/directory/'+encodeURIComponent(d.ctsh)+'/state',{shared:d.v==='1'}).then(function(){load(true)});return}
    if(d.ctrt){api('POST','/api/app/contractors/directory/'+encodeURIComponent(d.ctrt)+'/state',{active:false}).then(function(){load(true)});return}
    if(t.hasAttribute('data-ctoffer')&&D.claim){var ids=Object.keys(D.picked).filter(function(k){return D.picked[k]}).map(function(k){return +k||k});if(!ids.length){say('Pick one to three','');return}if(ids.length>3){say('Three at most','');return}
      api('POST','/api/app/contractors/claims/'+encodeURIComponent(D.claim.id)+'/offer',{trade:D.trade||D.claim.trade||'general',entry_ids:ids}).then(function(j){say(j.ok?'Offered. She picks.':'Not offered',j.ok?'':(j.error||'Try again.'));loadClaim(D.claim.id)});return}
    if(d.ctlk&&D.claim){api('POST','/api/app/contractors/claims/'+encodeURIComponent(D.claim.id)+'/link',{ref:d.ctlk}).then(function(j){if(j.ok){var c=j.card||{};D.card=[c.headline,c.text||c.body,j.url,c.video_url].filter(Boolean).join('\n\n');loadClaim(D.claim.id)}else say('No link made',j.error||'Try again.')});return}
    if(d.ctrv&&D.claim){api('POST','/api/app/contractors/claims/'+encodeURIComponent(D.claim.id)+'/link/revoke',{link_id:+d.ctrv||d.ctrv}).then(function(){loadClaim(D.claim.id)});return}
    if(t.hasAttribute('data-ctcopy')&&D.card){try{navigator.clipboard.writeText(D.card).then(function(){say('Copied','Paste it into a text to the contractor.')})}catch(x){}}
  });
})();
