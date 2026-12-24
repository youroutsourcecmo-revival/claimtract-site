/* Dec 24 (Ezekiel): the Home projection card. 0 to 52 weeks, one slider, every figure an ESTIMATE until the week has passed.
   Two answers drive it: claims a month now, and direct marketing pieces out per working day. Growth is never typed in: it comes out of ct-calc.js.
   Two lines: scans a week and qualified contacts a week. A faint line shows the day-one projection; weeks that have passed show the adjuster's own numbers (sample: labeled Sample). */
(function(){
  var WK=52,TODAY=0,WM=4.345,css=document.createElement('style');
  css.textContent='.ctpj{display:block;margin:2px 0 0;color:#F4F4F5}.ctpj *{box-sizing:border-box}'+
  '.ctpj-q{display:flex;gap:8px;margin:8px 0 6px}.ctpj-q>div{flex:1;min-width:0;background:rgba(255,255,255,.05);border-radius:12px;padding:6px 8px;overflow-wrap:anywhere}'+
  '.ctpj-q small{display:block;font-size:13px;line-height:1.2;color:#A9AEB7;margin-bottom:2px}'+
  '.ctpj-st{display:flex;align-items:center;justify-content:space-between;gap:4px}.ctpj-st button{width:40px;height:40px;border-radius:10px;border:1px solid rgba(255,255,255,.14);background:rgba(255,255,255,.06);color:#F5A524;font-size:22px;font-weight:700;line-height:1;cursor:pointer;padding:0}'+
  '.ctpj-nb{flex:1;min-width:0;text-align:left;background:rgba(255,255,255,.05);border:1px solid rgba(245,165,36,.45);border-radius:12px;padding:6px 8px;color:#F4F4F5;cursor:pointer;min-height:56px}.ctpj-nb small{display:block;font-size:13px;line-height:1.2;color:#A9AEB7}.ctpj-nb b{display:block;font-size:22px;font-weight:800;line-height:1.2}.ctpj-sg{display:block;font-size:20px;font-weight:800;line-height:40px}.ctpj-st b{font-size:20px;font-weight:800;min-width:34px;text-align:center}'+
  '.ctpj-pr{display:flex;gap:6px;margin:0 0 6px}.ctpj-pr button{flex:1;height:40px;border-radius:10px;border:1px solid rgba(255,255,255,.14);background:transparent;color:#A9AEB7;font-size:14px;font-weight:700;cursor:pointer}'+
  '.ctpj-pr button[aria-pressed=true]{background:#F5A524;border-color:#F5A524;color:#1b1303}'+
  '.ctpj-h{display:flex;align-items:center;gap:8px;min-height:22px}.ctpj-h b{font-size:15px;font-weight:800}.ctpj-bd{margin-left:auto;font-size:13px;font-weight:800;border-radius:999px;padding:2px 10px;border:1px solid #FFE09A;color:#FFE09A}.ctpj-bd.a{border-color:#5BD48A;color:#5BD48A}'+
  '.ctpj svg{display:block;width:100%;height:auto;margin-top:4px}'+
  '.ctpj-lg{display:flex;gap:14px;font-size:13px;color:#A9AEB7;margin:2px 0 0}.ctpj-lg i{display:inline-block;width:14px;height:3px;border-radius:2px;margin-right:6px;vertical-align:middle}'+
  '.ctpj-wk{display:flex;align-items:center;gap:6px}.ctpj-wk>.ctpj-sl{flex:1}.ctpj-wk>button{width:44px;height:44px;border:0;border-radius:12px;background:rgba(255,255,255,.08);color:#F5A524;font-size:24px;font-weight:700}'+
  '.ctpj-sl{position:relative;height:44px;margin:2px 0}.ctpj-sl input{position:absolute;inset:0;width:100%;height:44px;margin:0;opacity:0;cursor:pointer;z-index:2}'+
  '.ctpj-tr{position:absolute;left:12px;right:12px;top:20px;height:4px;border-radius:2px;background:rgba(255,255,255,.14)}.ctpj-tr i{position:absolute;left:0;top:0;bottom:0;border-radius:2px;background:#F5A524}'+
  '.ctpj-kn{position:absolute;top:10px;width:24px;height:24px;margin-left:-12px;border-radius:50%;background:#FFF3D6;border:3px solid #F5A524}'+
  '.ctpj-wn{margin:8px 0 4px;font-size:14px;color:#E8EAEE;font-weight:700}.ctpj-ro{display:flex;gap:8px;margin-top:2px}.ctpj-ro>div{flex:1;min-width:0;background:rgba(255,255,255,.05);border-radius:12px;padding:6px 8px}'+
  '.ctpj-ro small{display:block;font-size:13px;color:#A9AEB7;line-height:1.2}.ctpj-ro b{display:block;font-size:26px;line-height:1.15;font-weight:800}'+
  '.ctpj-src{margin:6px 0 0;font-size:14px;line-height:1.35;color:#E8EAEE}.ctpj-cap{margin:6px 0 0;font-size:14px;line-height:1.35;color:#FFE09A;min-height:19px}.ctpj-n{margin:6px 0 0;font-size:13px;color:#A9AEB7}';
  document.head.appendChild(css);
  function lerp(rows,key,m){m=Math.max(0,Math.min(12,m));var i=Math.floor(m),f=m-i,a=rows[i][key],b=rows[Math.min(12,i+1)][key];return a+(b-a)*f}
  var PR={careful:{s:.02,c:.20,b:.35,sh:.10,sc:.20},likely:{s:.04,c:.30,b:.50,sh:.25,sc:.30},strong:{s:.10,c:.35,b:.65,sh:.40,sc:.35}};
  function W(st,w,pn){var p=PR[pn||st.p],z={base:st.i/WM,sg:st.i*st.r,pieces:0,scans:0,dc:0,pub:0,views:0,wc:0,shares:0,shc:0,tot:0,insp:0,post:0};if(w<=0)return z;
    var pcs=st.d*5,scans=pcs*p.s,dc=scans*p.c,cm=st.i*st.r*st.k,tp=cm*12,pub=Math.min(tp,tp*(.25+.75*(w-1)/51)),idx=w<=4?0:Math.min(tp,tp*(.25+.75*(w-5)/51)),views=idx*2,wc=views*.02,sh=dc*p.sh,shc=sh*p.sc,tot=dc+wc+shc;
    return {base:st.i/WM,sg:st.i*st.r,pieces:pcs,scans:scans,dc:dc,pub:pub,views:views,wc:wc,shares:sh,shc:shc,tot:tot,insp:tot*p.b,post:cm/4.33}}
  function nf(n){return Math.round(n).toLocaleString('en-US')}function n1(n){return n<10?String(Math.round(n*10)/10):nf(n)}
  function html(extra){
    return '<div class="ctpj" data-proj="1" aria-label="Your next 52 weeks. An estimate.">'+
    '<div class="ctpj-h"><b>Your next 52 weeks</b><span class="ctpj-bd" data-pj="bd">Estimate</span></div>'+(extra||'')+
    '<div class="ctpj-q ctpj-q3"><button type="button" class="ctpj-nb" data-pj="nums"><small>Inspections a month</small><b data-pj="iv">10</b></button><button type="button" class="ctpj-nb" data-pj="nums"><small>You close</small><b data-pj="rv">30%</b></button><button type="button" class="ctpj-nb" data-pj="nums"><small>Claims a house</small><b data-pj="kv">2</b></button></div>'+
    '<div class="ctpj-q"><div><small>DM/day</small><div class="ctpj-st"><button type="button" data-pj="d-" aria-label="Fewer pieces a day">&minus;</button><b data-pj="dv">50</b><button type="button" data-pj="d+" aria-label="More pieces a day">+</button></div></div><div><small>Signed houses/month</small><b class="ctpj-sg" data-pj="sg">0</b></div></div>'+
        '<div class="ctpj-pr" role="group" aria-label="How it goes"><button type="button" data-pj="p:careful" aria-pressed="false">Careful</button><button type="button" data-pj="p:likely" aria-pressed="true">Likely</button><button type="button" data-pj="p:strong" aria-pressed="false">Strong</button></div>'+
    '<svg viewBox="0 0 320 130" data-pj="svg" aria-hidden="true"></svg>'+
    '<div class="ctpj-lg"><span><i style="background:#F5A524"></i>Now</span><span><i style="background:#5BD48A"></i>With ClaimTract</span></div>'+
    '<div class="ctpj-wk"><button type="button" data-pj="w-" aria-label="One week earlier">&minus;</button><div class="ctpj-sl"><div class="ctpj-tr"><i data-pj="fill"></i></div><span class="ctpj-kn" data-pj="kn"></span><input type="range" min="0" max="'+WK+'" step="1" value="'+TODAY+'" data-pj="rng" aria-label="Week, 0 to 52"></div><button type="button" data-pj="w+" aria-label="One week later">+</button></div>'+
    '<p class="ctpj-wn"><span data-pj="wl">Week 1</span> · per week</p><div class="ctpj-ro"><div><small>Scans</small><b data-pj="sc">0</b></div><div><small>Contacts</small><b data-pj="ct">0</b></div><div><small>Inspections</small><b data-pj="cl">0</b></div></div>'+
    '<p class="ctpj-src" data-pj="src"></p><p class="ctpj-cap" data-pj="cap"></p><p class="ctpj-n">Sample · an estimate, not a promise</p></div>'}
  var PAINTS=[];window.ctProjSet=function(o){var st=window.__ctProjSt;if(!st)return;for(var k in o)st[k]=o[k];PAINTS.forEach(function(f){try{f()}catch(e){}})};
  function init(root){
    if(root.getAttribute('data-pi'))return;root.setAttribute('data-pi','1');
    var st=window.__ctProjSt||(window.__ctProjSt={i:10,r:.3,k:2,d:50,p:'likely',w:1}),$=function(k){return root.querySelector('[data-pj="'+k+'"]')};

    function tiles(w){
      var x=W(st,w),V={views:x.views,calls:x.tot,booked:x.insp,scans:x.scans,articles:x.pub,facebook:x.post,instagram:x.post,google:x.post};
      window.ctProjVals=V;
      var set=function(q,v){var e=document.querySelector(q);if(e)e.textContent=n1(v)};
      ['views','calls','booked','scans','articles','facebook','instagram','google'].forEach(function(k){set('button[data-ss="'+k+'"] b',V[k])});
      set('[data-arrt="dm"]',x.pieces);set('[data-arrt="wl"]',x.wc);set('[data-arrt="s0"]',x.shares)}
    function paint(){
      var w=st.w,sv=[],cv=[],ghost=[],mx=1;
      for(var i=0;i<=WK;i++){var q=W(st,i),g=W(st,i,'likely');sv.push(q.base);cv.push(q.base+q.insp);ghost.push(q.base+g.insp);mx=Math.max(mx,q.base,q.base+q.insp,q.base+g.insp)}
      var X=function(i){return 8+i*304/WK},Y=function(v){return 118-100*v/mx};
      var P=function(a,from,to){var d='';for(var i=from;i<=to;i++)d+=(i===from?'M':'L')+X(i).toFixed(1)+' '+Y(a[i]).toFixed(1);return d};
      var svg=$('svg'),tx=X(TODAY).toFixed(1);
      svg.innerHTML='<line x1="8" x2="312" y1="118" y2="118" stroke="#2a2e36"/><line x1="'+tx+'" x2="'+tx+'" y1="8" y2="118" stroke="#FFE3A6" stroke-opacity=".3" stroke-dasharray="3 3"/>'+
       '<path d="'+P(ghost,0,WK)+'" fill="none" stroke="#fff" stroke-opacity=".22" stroke-width="2" stroke-dasharray="2 4"/>'+
       '<path d="'+P(sv,0,TODAY)+'" fill="none" stroke="#F5A524" stroke-width="2.6" stroke-linecap="round"/><path d="'+P(sv,TODAY,WK)+'" fill="none" stroke="#F5A524" stroke-width="2.4" stroke-dasharray="5 5" stroke-linecap="round"/>'+
       '<path d="'+P(cv,0,TODAY)+'" fill="none" stroke="#5BD48A" stroke-width="2.6" stroke-linecap="round"/><path d="'+P(cv,TODAY,WK)+'" fill="none" stroke="#5BD48A" stroke-width="2.4" stroke-dasharray="5 5" stroke-linecap="round"/>'+
       '<circle cx="'+X(w).toFixed(1)+'" cy="'+Y(sv[w]).toFixed(1)+'" r="4" fill="#FFF3D6" stroke="#F5A524" stroke-width="2"/><circle cx="'+X(w).toFixed(1)+'" cy="'+Y(cv[w]).toFixed(1)+'" r="4" fill="#FFF3D6" stroke="#5BD48A" stroke-width="2"/>'+
       '<text x="'+(+tx<24?24:tx)+'" y="128" font-size="10" fill="#FFE3A6" text-anchor="middle">Today</text><text x="312" y="128" font-size="10" fill="#A9AEB7" text-anchor="end">Week 52</text>';
      var past=w<=TODAY;
      $('bd').textContent=past?'Actual':'Estimate';$('bd').className='ctpj-bd'+(past?' a':'');
      $('wl').textContent=w===0?'Start':w===TODAY?'Week '+w:'Week '+w;
      var xq=W(st,w);$('sc').textContent=n1(xq.scans);$('ct').textContent=n1(xq.tot);
      var xw=W(st,w);$('cl').textContent=n1(xw.insp);$('src').textContent=w<1?'':'From your pieces '+n1(xw.dc)+' · website '+n1(xw.wc)+' · shares '+n1(xw.shc);
      var f=w/WK,k=$('kn'),fl=$('fill');k.style.left='calc(12px + (100% - 24px) * '+f.toFixed(4)+')';fl.style.width=(f*100).toFixed(1)+'%';
      var capMsg='';
      $('cap').textContent=w<1?'':'Signed houses a month: '+n1(xq.sg)+' now, '+n1(xq.sg+xq.insp*st.r*WM)+' with ClaimTract';
      $('iv').textContent=st.i;$('rv').textContent=Math.round(st.r*100)+'%';$('kv').textContent=st.k;$('sg').textContent=n1(st.i*st.r);$('dv').textContent=st.d;
      ['careful','likely','strong'].forEach(function(n){var b=root.querySelector('[data-pj="p:'+n+'"]');b.setAttribute('aria-pressed',st.p===n?'true':'false')});
      tiles(w);$('rng').value=w}
    var H=function(e){if(!document.contains(root)){window.removeEventListener('click',H,true);return}var b=e.target.closest&&e.target.closest('[data-pj]');if(!b||!root.contains(b))return;var k=b.getAttribute('data-pj');if(k==='rng'){e.stopImmediatePropagation();return}e.stopImmediatePropagation();e.preventDefault();
      if(k==='nums'){try{window.ctFoundToast.nums()}catch(_){}return}else if(k==='w-')st.w=Math.max(0,st.w-1);else if(k==='w+')st.w=Math.min(WK,st.w+1);else if(k==='d-')st.d=Math.max(0,st.d-5);else if(k==='d+')st.d=Math.min(200,st.d+5);else if(k.indexOf('p:')===0)st.p=k.slice(2);else return;paint()};window.addEventListener('click',H,true);
    $('rng').addEventListener('input',function(e){e.stopPropagation();st.w=+this.value;paint()});
    ['pointerdown','touchstart','click'].forEach(function(n){$('rng').addEventListener(n,function(e){e.stopPropagation()},{passive:true})});
    PAINTS.push(paint);paint()}
  function scan(){var l=document.querySelectorAll('[data-proj]:not([data-pi])');for(var i=0;i<l.length;i++){try{init(l[i])}catch(e){}}}
  new MutationObserver(scan).observe(document.documentElement,{childList:true,subtree:true});document.addEventListener('DOMContentLoaded',scan);scan();
  window.ctProjHTML=html;
})();
