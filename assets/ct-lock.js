/* ct-lock (Dec 7): a small lock next to every article title that is not live on Google yet.
   Reads per-article `locked` + `lock_reason` ("needs_yours" | "needs_pillar") from the server.
   Until the server sends them: locked if `indexable` is false or `publish_locked` is true; live if
   indexable/indexed/live is true or a claim page is approved. Anything else: no lock (never a wrong lock).
   Tapping the lock opens Esther's half sheet; Play shows only if her clip loads. */
(function(){
 var MAP={},IDS={},fetched=false;
 var L1="These articles are locked until you make them yours. Add a quote, a spin, a thought, anything at all. Use the article as a memory jogger, and add something that makes it original. Then it unlocks. We'll shape the page around what you added and show it to you, and once you approve it, it goes live on Google.";
 var L2="Start with your main article first. This one unlocks right after.";
 function nk(s){return String(s||'').replace(/[\u2018\u2019]/g,"'").replace(/[\u201c\u201d]/g,'"').replace(/\s+/g,' ').trim().toLowerCase()}
 function stateOf(a){
  if(typeof a.locked==='boolean')return a.locked?{r:a.lock_reason==='needs_pillar'||(!a.lock_reason&&a.publish_locked===true)?'needs_pillar':'needs_yours'}:0;
  if(a.publish_locked===true)return {r:'needs_pillar'};
  if(a.indexable===false)return {r:'needs_yours'};
  if(a.indexable===true||a.indexed===true||a.live===true||a.status==='approved')return 0;
  return null}
 function put(a){if(!a||typeof a!=='object'||!a.title)return;var s=stateOf(a);if(s===null)return;MAP[nk(a.title)]=s;if(a.id!=null)IDS[a.id]=s}
 function ingest(j){if(!j||typeof j!=='object')return;try{
  (j.articles||[]).forEach(put);
  (j.claims||[]).forEach(function(c){put(c);(c.answers||[]).forEach(put)});
  if(j.claim)(j.claim.pages||[]).forEach(put);
  if(j.page)put(j.page);
  sched()}catch(e){}}
 /* watch the article answers as the app fetches them */
 var F=window.fetch;if(F){window.fetch=function(u,o){var p=F.apply(this,arguments);try{var s=typeof u==='string'?u:(u&&u.url)||'';
  if(/\/api\/app\/(articles|review|claims)/.test(s)&&(!o||!o.method||o.method==='GET'))p.then(function(r){if(r&&r.ok)r.clone().json().then(ingest,function(){})},function(){})}catch(e){}return p}}
 function real(){try{return !/[?&]demo\b/.test(location.search)&&window.top===window.self}catch(e){return false}}
 function seed(n){if(n&&!fetched&&real()){fetched=true;window.fetch('/api/app/articles',{method:'GET',credentials:'same-origin',headers:{'Accept':'application/json'}}).catch(function(){})}}
 var CSS='.ctlk{display:inline-flex;align-items:center;justify-content:center;width:22px;height:20px;margin:0 0 0 5px;padding:0;border:0;border-radius:6px;background:rgba(245,165,36,.16);color:#F5A524;vertical-align:-3px;cursor:pointer;flex:none}.ctlk svg{width:12px;height:12px}'+
  '#ctlks{position:absolute;inset:0;z-index:440;background:rgba(10,11,13,.86);display:flex;align-items:flex-end}#ctlks .b{width:100%;box-sizing:border-box;max-height:80%;overflow:auto;background:#16181c;color:#fff;border-radius:20px 20px 0 0;padding:14px 14px calc(14px + env(safe-area-inset-bottom));font-family:Inter,system-ui,sans-serif}'+
  '#ctlks .h{display:flex;align-items:center;gap:10px;margin-bottom:10px}#ctlks .h img{width:34px;height:34px;border-radius:50%;object-fit:cover;flex:none;background:#2a2d33}#ctlks .h b{flex:1;font-size:15px}#ctlks .x{width:40px;height:40px;border:0;border-radius:50%;background:#2a2d33;color:#fff;font-size:20px;line-height:1;cursor:pointer;flex:none}'+
  '#ctlks p{margin:0 0 10px;color:#E6E8EB;font-size:14px;line-height:1.5}#ctlks .pl2{display:none;width:100%;min-height:44px;border:0;border-radius:12px;background:#F5A524;color:#111;font:800 14px Inter,sans-serif;cursor:pointer}';
 var SVG='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>';
 var SEL='#shB .pl b,#shB .an b,#arB>h2,#cex [data-cxpage] b,#cex .cxart>h2';
 function scan(){var els=document.querySelectorAll(SEL);seed(els.length);for(var i=0;i<els.length;i++){var el=els[i],ic=el.querySelector('.ctlk'),s=null;
  s=MAP[nk(el.textContent)];if(s===undefined)s=(el.matches('#arB>h2')&&window.__artId!=null&&IDS[window.__artId]!==undefined)?IDS[window.__artId]:null;
  if(s){if(!ic||ic.dataset.r!==s.r){if(ic)ic.remove();ic=document.createElement('button');ic.type='button';ic.className='ctlk';ic.dataset.r=s.r;ic.setAttribute('aria-label','Locked. Why?');ic.innerHTML=SVG;el.appendChild(ic)}}
  else if(ic)ic.remove()}}
 var q=0;function sched(){if(q)return;q=requestAnimationFrame(function(){q=0;try{scan()}catch(e){}})}
 var au=null;function stopAu(){if(au){try{au.pause()}catch(e){}au=null}}
 function close(){stopAu();var o=document.getElementById('ctlks');if(o)o.remove()}
 function open(r){close();var o=document.createElement('div');o.id='ctlks';
  o.innerHTML='<div class="b" role="dialog" aria-label="Why this article is locked"><div class="h"><img src="/assets/esther-face.png" alt=""><b>Esther</b><button class="x" type="button" aria-label="Close">&times;</button></div><p>'+L1+'</p>'+(r==='needs_pillar'?'<p>'+L2+'</p>':'')+'<button class="pl2" type="button">Play</button></div>';
  (document.getElementById('app')||document.body).appendChild(o);
  var pb=o.querySelector('.pl2'),a=new Audio();a.preload='auto';au=a;
  a.addEventListener('canplay',function(){if(au===a)pb.style.display='block'});
  a.addEventListener('ended',function(){pb.textContent='Play'});
  a.src='/assets/esther/'+(r==='needs_pillar'?'lock-pillar':'lock')+'.mp3';
  pb.onclick=function(){if(a.paused){a.play().then(function(){pb.textContent='Pause'},function(){})}else{a.pause();pb.textContent='Play'}};
  o.addEventListener('click',function(e){if(e.target===o||e.target.closest('.x'))close()})}
 document.addEventListener('click',function(e){var t=e.target.closest&&e.target.closest('.ctlk');if(!t)return;e.preventDefault();e.stopPropagation();open(t.dataset.r)},true);
 function boot(){var st=document.createElement('style');st.textContent=CSS;document.head.appendChild(st);
  new MutationObserver(sched).observe(document.body,{childList:true,subtree:true});sched()}
 if(document.body)boot();else document.addEventListener('DOMContentLoaded',boot);
})();
