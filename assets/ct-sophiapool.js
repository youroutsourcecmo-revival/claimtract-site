/* Lane J screens: the course (search, lesson with receipts and flags, a correction backed by a link), carrier track records
   (licensed adjusters only, recorded facts, never a prediction), recording how a claim got paid, and his private page ideas. */
(function(){
  'use strict';
  if(typeof V==='undefined'||typeof api!=='function')return;
  var S={tab:'course',q:'',res:null,lesson:null,carriers:null,carrier:null,status:null,ideas:null,claims:[],msg:'',corr:false};
  var B='/api/app/sophia/';
  function esc(x){return String(x==null?'':x).replace(/[&<>"]/g,function(c){return '&#'+c.charCodeAt(0)+';'})}
  function say(t,d){if(typeof toast==='function')toast(t,d||'')}
  var css=document.createElement('style');css.textContent=
   '.crs .seg{display:flex;gap:6px;overflow-x:auto;margin-bottom:10px}.crs .seg span{flex:none;padding:7px 12px;border-radius:99px;border:1px solid var(--ln,#2A2E36);font:700 12px Inter;cursor:pointer}.crs .seg span.on{background:#F5A524;color:#111;border-color:#F5A524}'+
   '.crs .r{padding:10px 12px;border-top:1px solid var(--ln,#2A2E36);cursor:pointer}.crs .r:first-child{border-top:0}.crs .r b{font-size:14px}.crs .r small{display:block;color:var(--mu,#A9AEB7);font-size:12px;margin-top:2px}'+
   '.crs input,.crs select{width:100%;box-sizing:border-box;border:1px solid var(--ln,#2A2E36);background:transparent;color:inherit;border-radius:10px;padding:9px 10px;font:14px Inter;margin-top:6px}'+
   '.crs .bt{border:1px solid var(--ln,#2A2E36);background:transparent;color:inherit;border-radius:99px;padding:7px 12px;font:700 12px Inter;cursor:pointer;margin-top:8px}.crs .bt.go{background:#F5A524;color:#111;border-color:#F5A524}'+
   '.crs .ls{white-space:pre-wrap;font-size:14px;line-height:1.5}.crs .tg{font:800 10px Inter;padding:2px 7px;border-radius:99px;background:rgba(245,165,36,.18);color:#F5A524}.crs .nt{font-size:11px;color:var(--mu,#A9AEB7);margin:8px 2px}'+
   '.crs .bar{height:8px;border-radius:99px;background:#F5A524;margin-top:4px}@media(min-width:760px){.crs{max-width:720px}}';
  document.head.appendChild(css);
  function paint(){if(typeof cur!=='undefined'&&cur&&cur.dataset.v==='svcourse'){var s=cur.querySelector('.crs');if(s)s.innerHTML=body()}}
  function deny(j){return j&&(j.__s===403||j.__s===402)?(j.error||'This is for licensed adjusters.'):null}

  function body(){var t=S.tab,h='<div class="seg">'+[['course','Course'],['carriers','Carrier records'],['outcome','Record a result'],['ideas','My page ideas']].map(function(x){return '<span data-cst="'+x[0]+'" class="'+(t===x[0]?'on':'')+'">'+x[1]+'</span>'}).join('')+'</div>';
    if(t==='course'){if(S.lesson)return h+lessonHtml();
      h+='<input data-csq placeholder="Search the course (proof of loss, matching, mold...)" value="'+esc(S.q)+'" enterkeyhint="search"><button type="button" class="bt go" data-css>Search</button>';
      if(S.res){var d=deny(S.res);h+=d?'<p class="nt">'+esc(d)+'</p>':'<div class="card" style="padding:0;margin-top:10px">'+((S.res.results||[]).map(function(r){return '<div class="r" data-csl="'+r.id+'"><b>'+esc(r.title)+'</b> '+(r.draft?'<span class="tg">Draft</span>':'')+'<small>'+esc(r.module||'')+(r.receipts?' · '+r.receipts+' receipt'+(r.receipts>1?'s':''):'')+'</small><small>'+esc(r.snippet||'')+'</small></div>'}).join('')||'<div class="r" style="cursor:default"><small>'+esc(S.res.none||'Nothing yet.')+'</small></div>')+'</div>'}
      if(S.status&&S.status.topics)h+='<p class="nt" style="margin-top:14px">How the course is building itself</p><div class="card" style="padding:0">'+S.status.topics.map(function(x){return '<div class="r" style="cursor:default"><b>'+esc(x.label)+'</b> <span class="tg">'+esc(x.status==='complete'?'Lesson ready':x.status==='needs a receipt'?'Needs a source':'Collecting')+'</span><small>'+x.notes+' notes from '+x.adjusters+' adjusters'+(x.needs&&x.needs.length?' · needs '+esc(x.needs.join(', ')):'')+'</small></div>'}).join('')+'</div>';
      return h}
    if(t==='carriers'){if(S.carrier){var c=S.carrier,dd=deny(c);if(dd)return h+'<p class="nt">'+esc(dd)+'</p>';
        var one=function(s,label){if(!s||!s.claims)return '<p class="nt">'+label+': nothing recorded yet.</p>';var mx=Math.max.apply(0,s.how_paid.map(function(x){return x.claims}));return '<p class="nt">'+label+' · '+s.claims+' claims</p>'+s.how_paid.map(function(x){return '<div style="font-size:13px;margin:6px 0">'+esc(x.label)+' <b>'+x.claims+'</b><div class="bar" style="width:'+Math.max(6,Math.round(x.claims/mx*100))+'%"></div></div>'}).join('')+(s.days_to_pay?'<p style="font-size:13px;margin:8px 0 0">Days to pay: fastest '+s.days_to_pay.fastest+', middle '+s.days_to_pay.median+', slowest '+s.days_to_pay.slowest+'</p>':'')};
        return h+'<button type="button" class="bt" data-csback>‹ All carriers</button><div class="card" style="padding:12px;margin-top:8px"><b style="font-size:16px">'+esc(c.carrier||c.key)+'</b>'+one(c.all||c.everyone||c.shared,'Everyone on ClaimTract')+one(c.yours,'Your claims')+(c.below?'<p class="nt">'+esc(c.below)+'</p>':'')+'<p class="nt">'+esc(c.note||'')+'</p></div>'}
      if(!S.carriers)return h+'<p class="nt">Loading...</p>';var d2=deny(S.carriers);if(d2)return h+'<p class="nt">'+esc(d2)+'</p>';
      return h+'<div class="card" style="padding:0">'+((S.carriers.carriers||[]).map(function(c){return '<div class="r" data-csc="'+esc(c.name||c.key)+'"><b>'+esc(c.name||c.key)+'</b><small>'+(c.enough?c.adjusters+' adjusters recorded results':'Not enough adjusters yet to show everyone\'s results')+'</small></div>'}).join('')||'<div class="r" style="cursor:default"><small>'+esc(S.carriers.note||'No carriers recorded yet.')+'</small></div>')+'</div><p class="nt">Recorded results from licensed adjusters. Facts, never a prediction. A carrier shows everyone\'s results once 3 adjusters have recorded them.</p>'}
    if(t==='outcome'){var hp=(S.status&&S.status.how_paid)||{};return h+'<div class="card" style="padding:12px"><b>How did this claim get paid?</b><select data-coc><option value="">Pick the claim</option>'+S.claims.map(function(c){return '<option value="'+esc(c.id)+'">'+esc(c.name||c.title||c.id)+'</option>'}).join('')+'</select><input data-cocar placeholder="Insurance company (name only)" maxlength="60"><select data-colt>'+['roof','hail','wind','water','fire','other'].map(function(x){return '<option>'+x+'</option>'}).join('')+'</select><select data-cohp>'+Object.keys(hp).map(function(k){return '<option value="'+k+'">'+esc(hp[k])+'</option>'}).join('')+'</select><input data-coday inputmode="numeric" placeholder="Days from filing to payment (optional)"><button type="button" class="bt go" data-cosave>Record it</button><p class="nt">Only the company, the kind of loss and how it was paid are shared, never the homeowner, the address or the claim number.</p></div>'}
    if(t==='ideas'){if(!S.ideas)return h+'<p class="nt">Loading...</p>';return h+'<div class="card" style="padding:0">'+((S.ideas.ideas||[]).map(function(i){return '<div class="r" style="cursor:default"><b>'+esc(i.title)+'</b><small>'+esc(i.body)+'</small></div>'}).join('')||'<div class="r" style="cursor:default"><small>Page ideas show up here from your voice notes, in homeowner words. Only you see them.</small></div>')+'</div>'}
    return h}
  function lessonHtml(){var l=S.lesson,d=deny(l);if(d)return '<p class="nt">'+esc(d)+'</p>';var L=l.lesson||l;
    var h='<button type="button" class="bt" data-csback>‹ Search</button><div class="card" style="padding:12px;margin-top:8px"><b style="font-size:16px">'+esc(L.title||'')+'</b><div class="ls" style="margin-top:8px">'+esc(L.body||'')+'</div>';
    h+='<p class="nt" style="margin-top:12px">Receipts</p>'+((l.receipts||[]).map(function(r){return r.kind==='citation'?'<div style="font-size:13px;margin:4px 0"><a href="'+esc(r.url)+'" target="_blank" rel="noopener">'+esc(r.title)+'</a> · '+esc(r.publisher||'')+'</div>':'<div style="font-size:13px;margin:4px 0">'+esc(r.says)+'</div>'}).join('')||'<div class="nt">'+esc(l.none||'No receipts yet.')+'</div>');
    (l.flags||[]).forEach(function(f){h+='<div style="margin-top:8px;font-size:13px;color:#F87171">'+esc(f.says)+'</div>'});
    h+=S.corr?'<div style="margin-top:12px"><select data-cov><option value="wrong">The lesson is wrong</option><option value="outdated">The lesson is out of date</option><option value="incomplete">The lesson leaves something out</option></select><input data-cou placeholder="https:// link to the law or source" inputmode="url"><button type="button" class="bt go" data-cocorr="'+esc(L.id||'')+'">Send the correction</button></div>':'<button type="button" class="bt" data-coopen>Something wrong? Send a correction</button>';
    return h+'</div>'}

  V.svcourse=function(){if(!S.status)api('GET',B+'status').then(function(j){S.status=j&&j.__s===200?j:null;paint()});
    api('GET','/api/app/claim-binders.json').then(function(j){if(j&&j.ok){S.claims=j.claims||[];paint()}});
    return top('Course and carriers')+'<div class="scr"><div class="crs">'+body()+'</div></div>'};
  function wrapTools(){var o=V.tools;if(!o||o.__svc)return;V.tools=function(){var h=o.apply(this,arguments);return h.replace('<div class="scr">','<div class="scr"><div class="card" data-go="svcourse" role="button" style="display:flex;align-items:center;gap:10px;padding:12px;margin-bottom:10px;cursor:pointer"><b style="flex:1;font-size:14px">Course and carrier records</b><small style="color:var(--mu)">What got paid, with receipts</small><span style="color:var(--mu)">›</span></div>')};V.tools.__svc=1}
  wrapTools();setTimeout(wrapTools,1700);

  function search(){var q=(document.querySelector('.crs [data-csq]')||{}).value||'';S.q=q.trim();if(!S.q)return;api('GET',B+'course/search?q='+encodeURIComponent(S.q)).then(function(j){S.res=j;paint()})}
  document.addEventListener('keydown',function(e){if(e.key==='Enter'&&e.target.matches&&e.target.matches('.crs [data-csq]'))search()});
  document.addEventListener('click',function(e){var t=e.target.closest&&e.target.closest('.crs [data-cst],.crs [data-css],.crs [data-csl],.crs [data-csback],.crs [data-csc],.crs [data-cosave],.crs [data-coopen],.crs [data-cocorr]');if(!t)return;var d=t.dataset;
    if(d.cst){S.tab=d.cst;S.lesson=null;S.carrier=null;if(d.cst==='carriers'&&!S.carriers)api('GET',B+'carriers').then(function(j){S.carriers=j;paint()});if(d.cst==='ideas')api('GET',B+'ideas').then(function(j){S.ideas=j;paint()});paint();return}
    if(t.hasAttribute('data-css')){search();return}
    if(d.csl){S.corr=false;api('GET',B+'course/lessons/'+d.csl).then(function(j){S.lesson=j;paint()});return}
    if(t.hasAttribute('data-csback')){S.lesson=null;S.carrier=null;paint();return}
    if(d.csc){api('GET',B+'carriers/'+encodeURIComponent(d.csc)).then(function(j){S.carrier=j;paint()});return}
    if(t.hasAttribute('data-coopen')){S.corr=true;paint();return}
    if(d.cocorr){var v=document.querySelector('.crs [data-cov]').value,u=document.querySelector('.crs [data-cou]').value.trim();api('POST',B+'corrections',{lesson_id:+d.cocorr,verdict:v,cite_url:u}).then(function(j){if(j.ok){S.corr=false;say('Correction recorded',j.says||'');paint()}else say('Not sent',j.error||'Try again.')});return}
    if(t.hasAttribute('data-cosave')){var g=function(s){return (document.querySelector('.crs '+s)||{}).value||''};var b={claim_id:g('[data-coc]'),carrier:g('[data-cocar]').trim(),carrier_name:g('[data-cocar]').trim(),loss_type:g('[data-colt]'),how_paid:g('[data-cohp]')};var dy=g('[data-coday]').trim();if(dy)b.days_to_pay=+dy;
      if(!b.claim_id){say('Pick the claim','');return}api('POST',B+'outcomes',b).then(function(j){if(j.ok){say('Recorded','Thank you. It joins the carrier records.');S.carriers=null}else say('Not recorded',j.error||'Try again.')})}
  });
})();
