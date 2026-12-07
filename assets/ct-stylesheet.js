/* Writing style half sheet (Ezekiel, Dec 7): opened from the week-1 notification (?sheet=style) or Settings.
   Four tabs, all visible. Each tab: the sample words + a play button (Esther's voice). "Use this style" saves it. */
(function(){
 'use strict';
 var ST=[
  ['thorough','Thorough',"Your first insurance check is usually an opening number, not the final one. Carriers subtract depreciation for the age of what was damaged, price repairs with software that can lag behind local costs, and often leave out damage nobody looked for. Under a replacement cost policy, much of that held-back money is still yours once the repairs are documented. Have you seen the line-by-line breakdown that came with your check?"],
  ['straight','Straight to the point',"That first check is low for three reasons: depreciation held back, hidden damage missed, and prices below what local contractors charge. Most of it can be recovered. Want me to look at your breakdown?"],
  ['steps','Step by step',"1. Find the Statement of Loss that came with your check. 2. Circle the depreciation column. 3. List any damage the inspector didn’t write down. 4. Send me both, and I’ll show you what’s missing."],
  ['story','Story-led',"When the Garcias opened their check, it covered half of what their roofer quoted. They almost signed the repair contract and paid the difference themselves. Then we read the breakdown together and found two rooms nobody had inspected. Want to know what happened next?"]];
 var INTRO="We wanted you to see your articles for yourself before asking you to make this choice. Now that you’ve lived with them for a few days, you get to pick how they sound. Tap each style, press play, and listen. Whichever one sounds most like you, tap Use this style.";
 var DONE="Done. From now on, every new article is written in this style. Articles already written stay just the way they are. You can change your style anytime.";
 var A='/assets/esther/style/',au=null;
 function play(slug,btn){try{if(au){au.pause();au=null;document.querySelectorAll('#ctss [data-pl]').forEach(function(b){b.innerHTML='&#9654; Play'})}}catch(e){}
  au=new Audio(A+slug+'.mp3');au.onended=function(){btn.innerHTML='&#9654; Play';au=null};au.onerror=function(){btn.textContent='Audio coming soon';au=null};
  au.play().then(function(){btn.innerHTML='&#10074;&#10074; Pause'}).catch(function(){btn.textContent='Audio coming soon'})}
 function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
 window.ctStyleSheet=function(){
  if(document.getElementById('ctss'))return;
  var cur=(window.ME&&ME.adjuster&&ME.adjuster.writing_style)||'thorough',sel=cur;
  var o=document.createElement('div');o.id='ctss';o.style.cssText='position:fixed;inset:0;z-index:9000;background:rgba(0,0,0,.45);display:flex;align-items:flex-end;justify-content:center';
  o.innerHTML='<div style="background:#fff;color:#111;width:100%;max-width:520px;max-height:72vh;overflow:auto;border-radius:18px 18px 0 0;padding:14px 16px max(16px,env(safe-area-inset-bottom));font:14px/1.5 Inter,system-ui">'+
   '<div style="display:flex;align-items:center;gap:8px"><b style="flex:1;font-size:17px">How should your articles sound?</b><button data-x aria-label="Close" style="border:0;background:none;font-size:24px;min-width:40px;min-height:40px">&times;</button></div>'+
   '<div style="display:flex;align-items:flex-start;gap:8px;margin:4px 0 10px"><img src="/assets/esther-face.png" alt="" style="width:30px;height:30px;border-radius:50%"><div style="flex:1"><p data-msg style="margin:0;font-size:13px;color:#444">'+esc(INTRO)+'</p><button data-pl="style-intro" style="margin-top:4px;border:0;background:none;color:#b27a00;font:700 13px Inter;min-height:32px;padding:0">&#9654; Play</button></div></div>'+
   '<div data-tabs role="tablist" style="display:grid;grid-template-columns:repeat(4,1fr);gap:4px;margin-bottom:10px">'+ST.map(function(s){return '<button role="tab" data-k="'+s[0]+'" style="min-height:44px;border:1px solid #ddd;border-radius:10px;background:#fff;font:700 12px/1.2 Inter;padding:4px">'+s[1]+'</button>'}).join('')+'</div>'+
   '<div data-body style="background:#f7f5f0;border-radius:12px;padding:12px;min-height:110px"></div>'+
   '<button data-use style="width:100%;margin-top:12px;min-height:46px;border:0;border-radius:99px;background:#F5A524;font:800 15px Inter">Use this style</button></div>';
  document.body.appendChild(o);
  function show(k){sel=k;var s=ST.filter(function(x){return x[0]===k})[0];
   o.querySelectorAll('[data-k]').forEach(function(b){var on=b.getAttribute('data-k')===k;b.style.background=on?'#111':'#fff';b.style.color=on?'#fff':'#111';b.setAttribute('aria-selected',on)});
   o.querySelector('[data-body]').innerHTML='<p style="margin:0 0 8px">'+esc(s[2])+'</p><button data-pl="style-'+k+'" style="min-height:40px;border:1px solid #ddd;border-radius:99px;background:#fff;font:700 13px Inter;padding:0 14px">&#9654; Play</button>'+(k===cur?'<small style="margin-left:8px;color:#888">Your current style</small>':'')}
  o.addEventListener('click',function(e){var t=e.target;
   if(t===o||t.closest('[data-x]')){try{au&&au.pause()}catch(_){}o.remove();return}
   var tb=t.closest('[data-k]');if(tb){show(tb.getAttribute('data-k'));return}
   var pb=t.closest('[data-pl]');if(pb){if(au&&pb.innerHTML.indexOf('Pause')>=0){au.pause();au=null;pb.innerHTML='&#9654; Play';return}play(pb.getAttribute('data-pl'),pb);return}
   if(t.closest('[data-use]')){var u=t.closest('[data-use]');u.disabled=true;u.textContent='Saving...';
    fetch('/api/app/me/style',{method:'PUT',credentials:'same-origin',headers:{'Content-Type':'application/json','X-CT-App':'1'},body:JSON.stringify({style:sel})}).then(function(r){return r.ok}).catch(function(){return false}).then(function(ok){
     if(!ok){u.disabled=false;u.textContent='Use this style';o.querySelector('[data-msg]').textContent='That didn’t save. Try again in a moment.';return}
     try{ME.adjuster.writing_style=sel}catch(_){}cur=sel;
     o.querySelector('[data-msg]').textContent=DONE;var p=o.querySelector('[data-pl="style-intro"]');p.setAttribute('data-pl','style-done');play('style-done',p);
     u.textContent='✓ Saved';setTimeout(function(){u.disabled=false;u.textContent='Use this style';show(sel)},1500)})}});
  show(cur);
 };
 if(/[?&]sheet=style\b/.test(location.search))setTimeout(function(){window.ctStyleSheet()},1200);
})();
