/* Dec 24 (Ezekiel): the Home projection card. 0 to 52 weeks, one slider, every figure an ESTIMATE until the week has passed.
   Two answers drive it: claims a month now, and direct marketing pieces out per working day. Growth is never typed in: it comes out of ct-calc.js.
   Two lines: scans a week and qualified contacts a week. A faint line shows the day-one projection; weeks that have passed show the adjuster's own numbers (sample: labeled Sample). */
(function(){
  var WK=52,TODAY=8,WM=4.345,css=document.createElement('style');
  css.textContent='.ctpj{display:block;margin:2px 0 0;color:#F4F4F5}.ctpj *{box-sizing:border-box}'+
  '.ctpj-q{display:flex;gap:8px;margin:8px 0 6px}.ctpj-q>div{flex:1;min-width:0;background:rgba(255,255,255,.05);border-radius:12px;padding:6px 8px}'+
  '.ctpj-q small{display:block;font-size:13px;line-height:1.2;color:#A9AEB7;margin-bottom:2px}'+
  '.ctpj-st{display:flex;align-items:center;justify-content:space-between;gap:4px}.ctpj-st button{width:40px;height:40px;border-radius:10px;border:1px solid rgba(255,255,255,.14);background:rgba(255,255,255,.06);color:#F5A524;font-size:22px;font-weight:700;line-height:1;cursor:pointer;padding:0}'+
  '.ctpj-st b{font-size:20px;font-weight:800;min-width:34px;text-align:center}'+
  '.ctpj-pr{display:flex;gap:6px;margin:0 0 6px}.ctpj-pr button{flex:1;height:40px;border-radius:10px;border:1px solid rgba(255,255,255,.14);background:transparent;color:#A9AEB7;font-size:14px;font-weight:700;cursor:pointer}'+
  '.ctpj-pr button[aria-pressed=true]{background:#F5A524;border-color:#F5A524;color:#1b1303}'+
  '.ctpj-h{display:flex;align-items:center;gap:8px;min-height:22px}.ctpj-h b{font-size:15px;font-weight:800}.ctpj-bd{margin-left:auto;font-size:13px;font-weight:800;border-radius:999px;padding:2px 10px;border:1px solid #FFE09A;color:#FFE09A}.ctpj-bd.a{border-color:#5BD48A;color:#5BD48A}'+
  '.ctpj svg{display:block;width:100%;height:auto;margin-top:4px}'+
  '.ctpj-lg{display:flex;gap:14px;font-size:13px;color:#A9AEB7;margin:2px 0 0}.ctpj-lg i{display:inline-block;width:14px;height:3px;border-radius:2px;margin-right:6px;vertical-align:middle}'+
  '.ctpj-sl{position:relative;height:44px;margin:2px 0}.ctpj-sl input{position:absolute;inset:0;width:100%;height:44px;margin:0;opacity:0;cursor:pointer;z-index:2}'+
  '.ctpj-tr{position:absolute;left:12px;right:12px;top:20px;height:4px;border-radius:2px;background:rgba(255,255,255,.14)}.ctpj-tr i{position:absolute;left:0;top:0;bottom:0;border-radius:2px;background:#F5A524}'+
  '.ctpj-kn{position:absolute;top:10px;width:24px;height:24px;margin-left:-12px;border-radius:50%;background:#FFF3D6;border:3px solid #F5A524}'+
  '.ctpj-ro{display:flex;gap:8px;margin-top:2px}.ctpj-ro>div{flex:1;min-width:0;background:rgba(255,255,255,.05);border-radius:12px;padding:6px 8px}'+
  '.ctpj-ro small{display:block;font-size:13px;color:#A9AEB7;line-height:1.2}.ctpj-ro b{font-size:20px;font-weight:800}'+
  '.ctpj-cap{margin:6px 0 0;font-size:14px;line-height:1.35;color:#FFE09A;min-height:19px}.ctpj-n{margin:6px 0 0;font-size:13px;color:#A9AEB7}';
  document.head.appendChild(css);
  function lerp(rows,key,m){m=Math.max(0,Math.min(12,m));var i=Math.floor(m),f=m-i,a=rows[i][key],b=rows[Math.min(12,i+1)][key];return a+(b-a)*f}
  function calc(st){return window.ctCalc.run(st.c,st.d,st.p,{cap:Math.max(st.k,st.c)})}
  function wk(rows,key,w){return lerp(rows,key,w/WM)/WM}
  function nf(n){return Math.round(n).toLocaleString('en-US')}
  function html(extra){
    return '<div class="ctpj" data-proj="1" aria-label="Your next 52 weeks. An estimate.">'+
    '<div class="ctpj-h"><b>Your next 52 weeks</b><span class="ctpj-bd" data-pj="bd">Estimate</span></div>'+(extra||'')+
    '<div class="ctpj-q"><div><small>Claims a month now</small><div class="ctpj-st"><button type="button" data-pj="c-" aria-label="Fewer claims a month">&minus;</button><b data-pj="cv">6</b><button type="button" data-pj="c+" aria-label="More claims a month">+</button></div></div>'+
    '<div><small>Pieces a day</small><div class="ctpj-st"><button type="button" data-pj="d-" aria-label="Fewer pieces a day">&minus;</button><b data-pj="dv">20</b><button type="button" data-pj="d+" aria-label="More pieces a day">+</button></div></div></div>'+
    '<div class="ctpj-q"><div><small>The most claims I can handle a month</small><div class="ctpj-st"><button type="button" data-pj="k-" aria-label="Lower my limit">&minus;</button><b data-pj="kv">30</b><button type="button" data-pj="k+" aria-label="Raise my limit">+</button></div></div></div>'+
    '<div class="ctpj-pr" role="group" aria-label="How it goes"><button type="button" data-pj="p:careful" aria-pressed="false">Careful</button><button type="button" data-pj="p:likely" aria-pressed="true">Likely</button><button type="button" data-pj="p:strong" aria-pressed="false">Strong</button></div>'+
    '<svg viewBox="0 0 320 130" data-pj="svg" aria-hidden="true"></svg>'+
    '<div class="ctpj-lg"><span><i style="background:#F5A524"></i>Scans a week</span><span><i style="background:#5BD48A"></i>Qualified contacts a week</span></div>'+
    '<div class="ctpj-sl"><div class="ctpj-tr"><i data-pj="fill"></i></div><span class="ctpj-kn" data-pj="kn"></span><input type="range" min="0" max="'+WK+'" step="1" value="'+TODAY+'" data-pj="rng" aria-label="Week, 0 to 52"></div>'+
    '<div class="ctpj-ro"><div><small data-pj="wl">Week 8</small><b data-pj="sc">0</b><small>scans</small></div><div><small>&nbsp;</small><b data-pj="ct">0</b><small>qualified contacts</small></div><div><small>&nbsp;</small><b data-pj="cl">0</b><small>claims a month</small></div></div>'+
    '<p class="ctpj-cap" data-pj="cap"></p><p class="ctpj-n">Sample · an estimate, not a promise</p></div>'}
  function init(root){
    if(root.getAttribute('data-pi'))return;root.setAttribute('data-pi','1');
    var st=window.__ctProjSt||(window.__ctProjSt={c:6,d:20,p:'likely',w:TODAY,k:30}),$=function(k){return root.querySelector('[data-pj="'+k+'"]')};

    function tiles(rows,m){
      var g=function(k){return lerp(rows,k,m)},ramp=Math.min(1,0.6+0.2*Math.max(0,m-0)),dm=st.d*21.67*(m<=0?0:Math.min(1,m<1?0.6:m<2?0.8:1)),
      V={views:Math.round(g('views')),calls:Math.round(g('contacts')*0.35),booked:Math.round(g('booked')),scans:Math.round(g('scans')),articles:Math.round(g('articles')),facebook:Math.round(g('articles')*0.2),instagram:Math.round(g('articles')*0.15),google:Math.round(g('articles')*0.1)};
      window.ctProjVals=V;
      var set=function(q,v){var e=document.querySelector(q);if(e)e.textContent=nf(v)};
      ['views','calls','booked','scans','articles','facebook','instagram','google'].forEach(function(k){set('button[data-ss="'+k+'"] b',V[k])});
      set('[data-arrt="dm"]',dm);set('[data-arrt="wl"]',g('cA'));set('[data-arrt="s0"]',g('s0'));set('[data-arrt="s1"]',g('s1'));set('[data-arrt="s2"]',g('s2'));set('[data-arrt="s3"]',g('s3'))}
    function paint(){
      var R=calc(st),rows=R.rows,base=window.ctCalc.run(st.c,st.d,'likely',{cap:Math.max(st.k,st.c)}).rows,w=st.w,sv=[],cv=[],ghost=[],mx=1;
      for(var i=0;i<=WK;i++){var s=wk(rows,'scans',i),c=wk(rows,'contacts',i);if(i<=TODAY&&i>0){var v=0.9+0.1*Math.sin(i*1.7);s*=v;c*=v}sv.push(s);cv.push(c);ghost.push(wk(rows,'contacts',i));mx=Math.max(mx,s,c,ghost[i])}
      var X=function(i){return 8+i*304/WK},Y=function(v){return 118-100*v/mx};
      var P=function(a,from,to){var d='';for(var i=from;i<=to;i++)d+=(i===from?'M':'L')+X(i).toFixed(1)+' '+Y(a[i]).toFixed(1);return d};
      var svg=$('svg'),tx=X(TODAY).toFixed(1);
      svg.innerHTML='<line x1="8" x2="312" y1="118" y2="118" stroke="#2a2e36"/><line x1="'+tx+'" x2="'+tx+'" y1="8" y2="118" stroke="#FFE3A6" stroke-opacity=".3" stroke-dasharray="3 3"/>'+
       '<path d="'+P(ghost,0,WK)+'" fill="none" stroke="#fff" stroke-opacity=".22" stroke-width="2" stroke-dasharray="2 4"/>'+
       '<path d="'+P(sv,0,TODAY)+'" fill="none" stroke="#F5A524" stroke-width="2.6" stroke-linecap="round"/><path d="'+P(sv,TODAY,WK)+'" fill="none" stroke="#F5A524" stroke-width="2.4" stroke-dasharray="5 5" stroke-linecap="round"/>'+
       '<path d="'+P(cv,0,TODAY)+'" fill="none" stroke="#5BD48A" stroke-width="2.6" stroke-linecap="round"/><path d="'+P(cv,TODAY,WK)+'" fill="none" stroke="#5BD48A" stroke-width="2.4" stroke-dasharray="5 5" stroke-linecap="round"/>'+
       '<circle cx="'+X(w).toFixed(1)+'" cy="'+Y(sv[w]).toFixed(1)+'" r="4" fill="#FFF3D6" stroke="#F5A524" stroke-width="2"/><circle cx="'+X(w).toFixed(1)+'" cy="'+Y(cv[w]).toFixed(1)+'" r="4" fill="#FFF3D6" stroke="#5BD48A" stroke-width="2"/>'+
       '<text x="'+tx+'" y="128" font-size="10" fill="#FFE3A6" text-anchor="middle">Today</text><text x="312" y="128" font-size="10" fill="#A9AEB7" text-anchor="end">Week 52</text>';
      var cq=0;for(var q2=1;q2<=12;q2++){if(rows[q2].capped){cq=q2-1+0.0;break}}
      if(cq>0||rows[1].capped){var cw=Math.min(WK,Math.round((cq||0.5)*WM)),cx=X(cw).toFixed(1);svg.insertAdjacentHTML('beforeend','<line x1="'+cx+'" x2="'+cx+'" y1="8" y2="118" stroke="#F5A524" stroke-opacity=".6"/><text x="'+(cw>WK*0.6?+cx-4:+cx+4)+'" y="16" font-size="10" font-weight="700" fill="#F5A524" text-anchor="'+(cw>WK*0.6?'end':'start')+'">'+rows[12].claims.toFixed(0)+' a month. You could stop here.</text>')}
      var past=w<=TODAY;
      $('bd').textContent=past?'Actual':'Estimate';$('bd').className='ctpj-bd'+(past?' a':'');
      $('wl').textContent=w===0?'Start':w===TODAY?'Today · week '+w:'Week '+w;
      $('sc').textContent=nf(sv[w]);$('ct').textContent=nf(cv[w]);
      var m=w/WM,claims=lerp(rows,'claims',m);$('cl').textContent=nf(claims);
      var f=w/WK,k=$('kn'),fl=$('fill');k.style.left='calc(12px + (100% - 24px) * '+f.toFixed(4)+')';fl.style.width=(f*100).toFixed(1)+'%';
      var capMsg='',last=rows[12];
      for(var q=1;q<=12;q++){if(rows[q].capped){if(m>=q-1){capMsg='This is your limit. Bring in help, like an office admin, raise your limit and keep growing.'}break}}
      $('cap').textContent=capMsg||(past?'These are your own weeks so far.':'');
      $('cv').textContent=st.c;$('kv').textContent=st.k;$('dv').textContent=st.d;
      ['careful','likely','strong'].forEach(function(n){var b=root.querySelector('[data-pj="p:'+n+'"]');b.setAttribute('aria-pressed',st.p===n?'true':'false')});
      tiles(rows,m);$('rng').value=w}
    var H=function(e){if(!document.contains(root)){window.removeEventListener('click',H,true);return}var b=e.target.closest&&e.target.closest('[data-pj]');if(!b||!root.contains(b))return;var k=b.getAttribute('data-pj');if(k==='rng'){e.stopImmediatePropagation();return}e.stopImmediatePropagation();e.preventDefault();
      if(k==='c-')st.c=Math.max(1,st.c-1);else if(k==='c+')st.c=Math.min(60,st.c+1);else if(k==='d-')st.d=Math.max(0,st.d-5);else if(k==='d+')st.d=Math.min(200,st.d+5);else if(k==='k-')st.k=Math.max(5,st.k-5);else if(k==='k+')st.k=Math.min(200,st.k+5);else if(k.indexOf('p:')===0)st.p=k.slice(2);else return;paint()};window.addEventListener('click',H,true);
    $('rng').addEventListener('input',function(e){e.stopPropagation();st.w=+this.value;paint()});
    ['pointerdown','touchstart','click'].forEach(function(n){$('rng').addEventListener(n,function(e){e.stopPropagation()},{passive:true})});
    paint()}
  function scan(){var l=document.querySelectorAll('[data-proj]:not([data-pi])');for(var i=0;i<l.length;i++){try{init(l[i])}catch(e){}}}
  new MutationObserver(scan).observe(document.documentElement,{childList:true,subtree:true});document.addEventListener('DOMContentLoaded',scan);scan();
  window.ctProjHTML=html;
})();
