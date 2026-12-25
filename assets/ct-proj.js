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
  css.textContent+='.ctpj-tt{display:flex;align-items:baseline;justify-content:space-between;margin:8px 0 0;font-size:14px;color:#E8EAEE}.ctpj-tt b{font-size:26px;font-weight:800}.ctpj-row{display:flex;align-items:center;gap:8px;width:100%;min-height:44px;background:transparent;border:0;border-top:1px solid rgba(255,255,255,.1);color:#F4F4F5;text-align:left;padding:0 4px;font-size:15px;cursor:pointer}.ctpj-row.on{background:rgba(255,255,255,.06)}.ctpj-row .n{width:20px;font-size:13px;color:#A9AEB7}.ctpj-row .t{flex:1;min-width:0}.ctpj-row b{font-size:18px;font-weight:800}.ctpj-row .x{width:18px;text-align:center;color:#A9AEB7;font-size:18px}.ctpj-gr{background:rgba(255,255,255,.05);border-radius:12px;padding:8px 10px;margin:2px 0 8px}.ctpj-gt{font-size:14px;font-weight:700;color:#E8EAEE}';document.head.appendChild(css);
  function lerp(rows,key,m){m=Math.max(0,Math.min(12,m));var i=Math.floor(m),f=m-i,a=rows[i][key],b=rows[Math.min(12,i+1)][key];return a+(b-a)*f}
  var PR={careful:{s:.02,c:.20,b:.35,sh:.10,sc:.20},likely:{s:.04,c:.30,b:.50,sh:.25,sc:.30},strong:{s:.10,c:.35,b:.65,sh:.40,sc:.35}};
  var RT={video:2.2,chose:1.7,typed:1.3,saved:.9,photos:.8,time:.75,booked:.7},WV=1.2;
  function rd(x){return Math.floor(x+.5)}
  function W(st,w,pn){var p=PR[pn||st.p],z={base:st.i/WM,sg:st.i*st.r,pieces:0,scans:0,dc:0,pub:0,views:0,wc:0,shares:0,shc:0,tot:0,insp:0,post:0,it:[0,0,0,0,0,0,0,0,0,0,0]};if(w<=0)return z;
    var pcs=st.d*5,scansR=pcs*p.s,cm=st.i*st.r*st.k,tp=cm*12,pub=Math.min(tp,tp*(.25+.75*(w-1)/51)),idx=w<=4?0:Math.min(tp,tp*(.25+.75*(w-5)/51)),viewsR=idx*WV,dcR=scansR*p.c,wcR=viewsR*.02,tot=rd(dcR+wcR),sc=rd(scansR),vw=rd(viewsR);
    var it=[vw,rd(RT.video*tot),sc,rd(RT.chose*tot),rd(RT.typed*tot),tot,rd(RT.saved*tot),rd(RT.photos*tot),rd(RT.time*tot),rd(RT.booked*tot),rd(p.b*tot)];
    return {base:st.i/WM,sg:st.i*st.r,pieces:pcs,scans:sc,dc:rd(dcR),pub:rd(pub),views:vw,wc:rd(wcR),shares:0,shc:0,tot:tot,insp:it[10],post:cm/4.33,it:it}}
  function nf(n){return Math.round(n).toLocaleString('en-US')}function n1(n){return n<10?String(Math.round(n*10)/10):nf(n)}
  function html(extra){
    return '<div class="ctpj" data-proj="1" aria-label="Your next 52 weeks. An estimate.">'+
    '<div class="ctpj-h"><b>Your next 52 weeks</b><span class="ctpj-bd" data-pj="bd">Estimate</span></div>'+(extra||'')+
    '<div class="ctpj-q ctpj-q3"><button type="button" class="ctpj-nb" data-pj="nums"><small>Inspections a month</small><b data-pj="iv">10</b></button><button type="button" class="ctpj-nb" data-pj="nums"><small>You close</small><b data-pj="rv">30%</b></button><button type="button" class="ctpj-nb" data-pj="nums"><small>Claims a house</small><b data-pj="kv">2</b></button></div>'+
    '<div class="ctpj-q"><div><small>Pieces a day</small><div class="ctpj-st"><button type="button" data-pj="d-" aria-label="Fewer pieces a day">&minus;</button><b data-pj="dv">50</b><button type="button" data-pj="d+" aria-label="More pieces a day">+</button></div></div><div><small>Signed houses/month</small><b class="ctpj-sg" data-pj="sg">0</b></div></div>'+
        '<div class="ctpj-pr" role="group" aria-label="How it goes"><button type="button" data-pj="p:careful" aria-pressed="false">Careful</button><button type="button" data-pj="p:likely" aria-pressed="true">Likely</button><button type="button" data-pj="p:strong" aria-pressed="false">Strong</button></div>'+
    '<div class="ctpj-tt"><span data-pj="tl">People who have reached you</span><b data-pj="tv">0</b></div>'+
    '<svg viewBox="0 0 320 130" data-pj="svg" aria-hidden="true"></svg>'+
    '<div class="ctpj-wk"><button type="button" data-pj="w-" aria-label="One week earlier">&minus;</button><div class="ctpj-sl"><div class="ctpj-tr"><i data-pj="fill"></i></div><span class="ctpj-kn" data-pj="kn"></span><input type="range" min="0" max="'+WK+'" step="1" value="13" data-pj="rng" aria-label="Week, 0 to 52"></div><button type="button" data-pj="w+" aria-label="One week later">+</button></div>'+
    '<p class="ctpj-wn"><span data-pj="wl">Week 13</span> \u00b7 running total</p><div data-pj="rows"></div>'+
    '<p class="ctpj-cap" data-pj="cap"></p>'+
    '<p class="ctpj-n">Sample · an estimate, not a promise</p></div>'}
  var PAINTS=[];window.ctProjSet=function(o){var st=window.__ctProjSt;if(!st)return;for(var k in o)st[k]=o[k];PAINTS.forEach(function(f){try{f()}catch(e){}})};
  function init(root){
    if(root.getAttribute('data-pi'))return;root.setAttribute('data-pi','1');
    var st=window.__ctProjSt||(window.__ctProjSt={i:10,r:.3,k:2,d:200,p:'likely',w:13,o:-1}),$=function(k){return root.querySelector('[data-pj="'+k+'"]')};

    function tiles(w){
      var x=W(st,w),V={views:x.views,calls:x.tot,booked:x.insp,scans:x.scans,articles:x.pub,facebook:x.post,instagram:x.post,google:x.post};
      window.ctProjVals=V;
      var set=function(q,v){var e=document.querySelector(q);if(e)e.textContent=n1(v)};
      ['views','calls','booked','scans','articles','facebook','instagram','google'].forEach(function(k){set('button[data-ss="'+k+'"] b',V[k])});
      set('[data-arrt="dm"]',x.pieces);set('[data-arrt="wl"]',x.wc);set('[data-arrt="s0"]',x.shares)}
    var NM=['Website views','Video watched','Code scans','Chose a box','Typed to the assistant','Left a name or number','Saved the claim folder','Sent photos','Picked a time','Booked','Visited'];
    function cums(){var c=[],j;for(j=0;j<11;j++)c.push([0]);var t=[0];for(var i=1;i<=WK;i++){var q=W(st,i);t.push(t[i-1]+q.tot);for(j=0;j<11;j++)c[j].push(c[j][i-1]+q.it[j])}return {c:c,t:t}}
    function line(a,w,col){var mx=Math.max(1,a[WK]),X=function(i){return 8+i*304/WK},Y=function(v){return 112-100*v/mx},d='';for(var i=0;i<=WK;i++)d+=(i?'L':'M')+X(i).toFixed(1)+' '+Y(a[i]).toFixed(1);
      return '<line x1="8" x2="312" y1="112" y2="112" stroke="#2a2e36"/><path d="'+d+'" fill="none" stroke="'+col+'" stroke-width="2.6" stroke-linecap="round"/><circle cx="'+X(w).toFixed(1)+'" cy="'+Y(a[w]).toFixed(1)+'" r="4" fill="#FFF3D6" stroke="'+col+'" stroke-width="2"/><text x="8" y="126" font-size="10" fill="#A9AEB7">Now</text><text x="312" y="126" font-size="10" fill="#A9AEB7" text-anchor="end">Week 52: '+nf(a[WK])+'</text>'}
    function paint(){
      var w=st.w,C=cums();
      $('svg').innerHTML=line(C.t,w,'#5BD48A');
      $('tv').textContent=nf(C.t[w]);
      $('bd').textContent='Estimate';$('bd').className='ctpj-bd';
      $('wl').textContent=w===0?'Start':'Week '+w;
      var f=w/WK,k=$('kn'),fl=$('fill');k.style.left='calc(12px + (100% - 24px) * '+f.toFixed(4)+')';fl.style.width=(f*100).toFixed(1)+'%';
      var h='';for(var j=0;j<11;j++){var on=st.o===j;h+='<button type="button" class="ctpj-row'+(on?' on':'')+'" data-pj="row:'+j+'" aria-expanded="'+(on?'true':'false')+'"><span class="n">'+(j+1)+'</span><span class="t">'+NM[j]+'</span><b>'+nf(C.c[j][w])+'</b><span class="x">'+(on?'\u2212':'+')+'</span></button>';
        if(on)h+='<div class="ctpj-gr"><div class="ctpj-gt">'+NM[j]+', running total over 52 weeks</div><svg viewBox="0 0 320 130" aria-hidden="true">'+line(C.c[j],w,'#F5A524')+'</svg></div>'}
      $('rows').innerHTML=h;
      var xq=W(st,w);$('cap').textContent=w<1?'':'Signed houses a month: '+nf(xq.sg)+' now, '+nf(xq.sg+xq.insp*st.r*WM)+' with ClaimTract';
      $('iv').textContent=st.i;$('rv').textContent=Math.round(st.r*100)+'%';$('kv').textContent=st.k;$('sg').textContent=nf(st.i*st.r);$('dv').textContent=st.d;
      ['careful','likely','strong'].forEach(function(n){var b=root.querySelector('[data-pj="p:'+n+'"]');b.setAttribute('aria-pressed',st.p===n?'true':'false')});
      tiles(w);$('rng').value=w}
    var H=function(e){if(!document.contains(root)){window.removeEventListener('click',H,true);return}var b=e.target.closest&&e.target.closest('[data-pj]');if(!b||!root.contains(b))return;var k=b.getAttribute('data-pj');if(k==='rng'){e.stopImmediatePropagation();return}e.stopImmediatePropagation();e.preventDefault();
      if(k==='nums'){try{window.ctFoundToast.nums()}catch(_){}return}else if(k==='w-')st.w=Math.max(0,st.w-1);else if(k==='w+')st.w=Math.min(WK,st.w+1);else if(k==='d-')st.d=Math.max(0,st.d-10);else if(k==='d+')st.d=Math.min(400,st.d+10);else if(k.indexOf('p:')===0)st.p=k.slice(2);else if(k.indexOf('row:')===0){var n=+k.slice(4);st.o=st.o===n?-1:n}else return;paint()};window.addEventListener('click',H,true);
    $('rng').addEventListener('input',function(e){e.stopPropagation();st.w=+this.value;paint()});
    ['pointerdown','touchstart','click'].forEach(function(n){$('rng').addEventListener(n,function(e){e.stopPropagation()},{passive:true})});
    PAINTS.push(paint);paint()}
  function scan(){var l=document.querySelectorAll('[data-proj]:not([data-pi])');for(var i=0;i<l.length;i++){try{init(l[i])}catch(e){}}}
  new MutationObserver(scan).observe(document.documentElement,{childList:true,subtree:true});document.addEventListener('DOMContentLoaded',scan);scan();
  window.ctProjHTML=html;
})();
