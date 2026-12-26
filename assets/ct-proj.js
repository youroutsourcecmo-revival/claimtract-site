/* Dec 26 12:09 (Ezekiel): the headline is CONVERSATIONS, the card opens on it, and claims and booked sit after it as the adjuster's own work. Design unchanged.
   Dec 25 (Ezekiel): the Home projection card, rebuilt to the approved scoreboard design (the phone mock he approved at 19:07).
   Same entry points as before: ctProjHTML(), data-proj mount, ctProjSet(), ctProjVals, __ctProjSt. Ten bare icons, a What if panel with a slider and a typed box
   on every lever, a toast on every touch (the app's own toast, never auto-dismissed), three switches (Pieces, Shares, On duty), reset icon, back arrow.
   Baselines until real weeks arrive (his words, 19:07): scans 10%, views who watch 25%, conversations that book 20%. About 6 pages per claim (the writer's call, no dial).
   One model: new claims a week b = inspections x close x claims a house / 4.345. Pages found = 6 x b x (week - 5) + towns, from week 6. Views = 1.2 x pages found.
   Video = 25% of views + 80% of scans. Box = half of video. Conversations = 4 in 10 of box. Booked = rate x conversations. Visits = 80% of booked. Claims = close x claims a house x visits. */
(function(){
  var WK=52,WM=4.345,IC={"bars":"M6 20v-6 M12 20v-14 M18 20v-9","file-check":"M14 3v4a1 1 0 0 0 1 1h4 M17 21h-10a2 2 0 0 1 -2 -2v-14a2 2 0 0 1 2 -2h7l5 5v11a2 2 0 0 1 -2 2 M9 15l2 2l4 -4","eye":"M10 12a2 2 0 1 0 4 0a2 2 0 0 0 -4 0 M21 12c-2.4 4 -5.4 6 -9 6c-3.6 0 -6.6 -2 -9 -6c2.4 -4 5.4 -6 9 -6c3.6 0 6.6 2 9 6","qrcode":"M4 5a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v4a1 1 0 0 1 -1 1h-4a1 1 0 0 1 -1 -1l0 -4 M7 17l0 .01 M14 5a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v4a1 1 0 0 1 -1 1h-4a1 1 0 0 1 -1 -1l0 -4 M7 7l0 .01 M4 15a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v4a1 1 0 0 1 -1 1h-4a1 1 0 0 1 -1 -1l0 -4 M17 7l0 .01 M14 14l3 0 M20 14l0 .01 M14 14l0 3 M14 20l3 0 M17 17l3 0 M20 17l0 3","movie":"M4 6a2 2 0 0 1 2 -2h12a2 2 0 0 1 2 2v12a2 2 0 0 1 -2 2h-12a2 2 0 0 1 -2 -2l0 -12 M8 4l0 16 M16 4l0 16 M4 8l4 0 M4 16l4 0 M4 12l16 0 M16 8l4 0 M16 16l4 0","checkbox":"M9 11l3 3l8 -8 M20 12v6a2 2 0 0 1 -2 2h-12a2 2 0 0 1 -2 -2v-12a2 2 0 0 1 2 -2h9","messages":"M21 14l-3 -3h-7a1 1 0 0 1 -1 -1v-6a1 1 0 0 1 1 -1h9a1 1 0 0 1 1 1v10 M14 15v2a1 1 0 0 1 -1 1h-7l-3 3v-10a1 1 0 0 1 1 -1h2","calendar-check":"M11.5 21h-5.5a2 2 0 0 1 -2 -2v-12a2 2 0 0 1 2 -2h12a2 2 0 0 1 2 2v6 M16 3v4 M8 3v4 M4 11h16 M15 19l2 2l4 -4","files":"M15 3v4a1 1 0 0 0 1 1h4 M18 17h-7a2 2 0 0 1 -2 -2v-10a2 2 0 0 1 2 -2h4l5 5v7a2 2 0 0 1 -2 2 M16 17v2a2 2 0 0 1 -2 2h-7a2 2 0 0 1 -2 -2v-10a2 2 0 0 1 2 -2h2","search":"M3 10a7 7 0 1 0 14 0a7 7 0 1 0 -14 0 M21 21l-6 -6","share":"M3 12a3 3 0 1 0 6 0a3 3 0 1 0 -6 0 M15 6a3 3 0 1 0 6 0a3 3 0 1 0 -6 0 M15 18a3 3 0 1 0 6 0a3 3 0 1 0 -6 0 M8.7 10.7l6.6 -3.4 M8.7 13.3l6.6 3.4","rotate-2":"M15 4.55a8 8 0 0 0 -6 14.9m0 -4.45v5h-5 M18.37 7.16l0 .01 M13 19.94l0 .01 M16.84 18.37l0 .01 M19.37 15.1l0 .01 M19.94 11l0 .01","arrow-left":"M5 12l14 0 M5 12l6 6 M5 12l6 -6","headset":"M4 14v-3a8 8 0 1 1 16 0v3 M18 19c0 1.657 -2.686 3 -6 3 M4 14a2 2 0 0 1 2 -2h1a2 2 0 0 1 2 2v3a2 2 0 0 1 -2 2h-1a2 2 0 0 1 -2 -2v-3 M15 14a2 2 0 0 1 2 -2h1a2 2 0 0 1 2 2v3a2 2 0 0 1 -2 2h-1a2 2 0 0 1 -2 -2v-3"};
  var D={w:8,i:10,close:50,k:1,towns:3,d:100,dw:5,sc:10,vv:25,bk:20,sr:5,vps:3,lu:50,lv:20,pieces:0,shares:0,duty:0,tg:5,cap:100};
  var css=document.createElement('style');
  css.textContent='.ctpj{display:block;margin:2px 0 0;color:#F4F4F5}.ctpj *{box-sizing:border-box}'+
  '.ctpj svg.i{width:1em;height:1em;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;display:block}'+
  '.ctpj-hd{display:flex;align-items:center;justify-content:space-between;min-height:44px;font-size:15px;font-weight:800}.ctpj-hl,.ctpj-hr{display:flex;align-items:center;gap:2px}'+
  '.ctpj-ib{width:44px;height:44px;background:none;border:0;font-size:24px;cursor:pointer;padding:0;display:flex;align-items:center;justify-content:center;color:#6b778f}.ctpj-ib.on{color:#F2A600}.ctpj-back{display:none;color:#F2A600;margin-left:-12px}'+
  '.ctpj-bd{font-size:13px;font-weight:800;border-radius:999px;padding:2px 10px;border:1px solid #F2A600;color:#F2A600}'+
  '.ctpj-bn{font-size:34px;font-weight:800;line-height:1.1;color:#7CE04A}.ctpj-hd2{cursor:pointer;display:block;width:100%;background:none;border:0;padding:4px 0;text-align:left;color:#7CE04A;font:inherit;min-height:44px}.ctpj-bl{font-size:20px;font-weight:800;color:#7CE04A}.ctpj-sb{font-size:13px;color:#B9C4D6}'+
  '.ctpj-ch{display:block;width:100%;height:auto;margin-top:4px}'+
  '.ctpj-wk{display:flex;align-items:center;gap:8px;margin:6px 0 2px}.ctpj-wk button{width:44px;height:44px;border-radius:10px;background:rgba(255,255,255,.08);border:0;color:#F2A600;font-size:22px;cursor:pointer;padding:0}'+
  '.ctpj-sl{position:relative;flex:1;height:44px}.ctpj-sl input{position:absolute;inset:0;width:100%;height:44px;margin:0;opacity:0;cursor:pointer;z-index:2}'+
  '.ctpj-tr{position:absolute;left:12px;right:12px;top:20px;height:4px;border-radius:2px;background:rgba(255,255,255,.14)}.ctpj-tr i{position:absolute;left:0;top:0;bottom:0;border-radius:2px;background:#F2A600}'+
  '.ctpj-kn{position:absolute;top:10px;width:24px;height:24px;margin-left:-12px;border-radius:50%;background:#FFF3D6;border:3px solid #F2A600}'+
  '.ctpj-sw{display:grid;grid-template-columns:repeat(3,1fr);gap:2px;margin:8px 0 2px}.ctpj-sw button{background:transparent;border:0;color:#6b778f;min-height:52px;display:flex;align-items:center;justify-content:center;cursor:pointer;padding:2px;border-radius:0}'+
  '.ctpj-sw button .i{font-size:28px}.ctpj-sw button[aria-pressed=true]{color:#F2A600}'+
  '.ctpj-ic{display:grid;grid-template-columns:repeat(5,1fr);gap:2px}.ctpj-ic button{background:transparent;border:0;color:#B9C4D6;min-height:52px;display:flex;align-items:center;justify-content:center;cursor:pointer;padding:2px;border-radius:0}'+
  '.ctpj-ic button .i{font-size:28px}.ctpj-ic button[aria-pressed=true]{color:#F2A600}.ctpj-ic button.off{opacity:.4}'+
  '.ctpj-hy{position:relative;background:rgba(255,255,255,.07);border-radius:12px;padding:10px 12px;margin:6px 0;display:none}'+
  '.ctpj-hy .t{font-size:13px;font-weight:800}.ctpj-hy .m{font-size:13px;color:#B9C4D6;padding-right:40px}.ctpj-hy .r{display:flex;align-items:center;gap:8px;font-size:13px;margin:6px 0;color:#B9C4D6}.ctpj-hy .r label{width:96px}'+
  '.ctpj-hy input[type=range]{flex:1;min-width:0;accent-color:#F2A600}.ctpj-hy .nb{width:62px;height:40px;background:rgba(0,0,0,.28);border:1px solid rgba(255,255,255,.18);border-radius:8px;color:#fff;font-size:15px;font-weight:800;text-align:center;padding:0 2px}'+
  '.ctpj-hy .u{width:14px;color:#B9C4D6}.ctpj-hy .cx{position:absolute;right:0;top:0;width:44px;height:44px;background:none;border:0;color:#B9C4D6;font-size:24px;cursor:pointer;padding:0}'+
  '.ctpj-lk{font-size:13px;color:#F2A600;background:none;border:0;padding:6px 0;min-height:40px;cursor:pointer;text-decoration:underline;text-align:left;margin-right:10px;font-family:inherit}'+
  '.ctpj-fn{display:grid;grid-template-columns:repeat(5,1fr);gap:2px;margin:8px 0 4px}.ctpj-fn button{background:transparent;border:0;color:#B9C4D6;min-height:60px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;cursor:pointer;font:inherit;padding:2px}.ctpj-fn button .i{font-size:24px}.ctpj-fn button b{font-size:16px;font-weight:800;color:#fff}.ctpj-fn button:last-child b{color:#7CE04A}';
  document.head.appendChild(css);
  function ic(n){return '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="'+IC[n]+'"/></svg>'}
  /* the one model. p = settings. Returns running totals by week (index 0..52) and the weekly rates. */
  function model(p){var b=p.i*(p.close/100)*p.k/WM,R=[.1,.35,.65],bke=p.duty?((100-p.lu)*p.bk+p.lu*p.lv)/100:p.bk,T={views:0,sv:0,scans:0,video:0,box:0,convo:0,booked:0,claims:0},pc=0,o={U:{views:[0],scans:[0],video:[0],box:[0],convo:[0],booked:[0],claims:[0]},wv:[0],wsc:[0],wcv:[0],wvi:[0],wsv:[0],wvw:[0],b:b};
    ['views','scans','video','box','convo','booked','claims','pages','found','shares'].forEach(function(k){o[k]=[0]});
    for(var w=1;w<=WK;w++){var f=w>5?6*b*(w-5)+p.towns:0,v=1.2*f,sv=p.shares?(p.sr/100)*p.vps*pc:0,pcs=p.pieces?p.d*p.dw*(w<=3?R[w-1]:1):0,sc=pcs*p.sc/100,vid=p.vv/100*(v+sv)+.8*sc,bx=.5*vid,cv=.4*bx,bk=bke/100*cv,vi=.8*bk,cl=(p.close/100)*p.k*vi;
      T.views+=v+sv;T.sv+=sv;T.scans+=sc;T.video+=vid;T.box+=bx;T.convo+=cv;T.booked+=bk;T.claims+=cl;pc=cv;
      for(var uk in o.U)o.U[uk].push(T[uk]);
      o.wv.push(v+sv);o.wsc.push(sc);o.wcv.push(cv);o.wvi.push(vi);o.wsv.push(sv);o.wvw.push(p.vv/100*v*.5*.4);
      o.views.push(Math.round(T.views));o.scans.push(Math.round(T.scans));o.video.push(Math.round(T.video));o.box.push(Math.round(T.box));o.convo.push(Math.round(T.convo));o.booked.push(Math.round(T.booked));o.claims.push(Math.round(T.claims));o.pages.push(Math.round(6*b*w+p.towns));o.found.push(Math.round(f));o.shares.push(Math.round(T.sv))}
    return o}
  var A="Right now it's a working hypothesis based on other data, but actual results may vary. The app measures this part automatically, and as your own data comes in, it becomes your real number.";
  var INSP=['i','Inspections a month',2,60,1,'',100];
  /* key: [icon, name, toast, levers, how it works / where this came from] */
  var I={
  claims:['file-check','Claims taken','One signed letter of representation is one claim. ClaimTract counts conversations. Signing them is your own work, so your close rate and claims per house set this number.',[INSP,['close','You close',10,90,5,'%',100],['k','Claims a house',1,3,1,'',5]],'Inspections a month, times how many you close, times claims per house. Every signed letter is one claim taken. Type your own number or slide it.'],
  views:['eye','Views',"These views are estimates. Search engines don't hand out exact visitor counts, and a lot of web traffic is bots, so we aim to count people only. About 1.2 people a page a week, starting about 5 weeks after a page is built. Your real count replaces this estimate as it comes in.",[['towns','Towns you serve',0,6,1,'',10]],'Every claim you take becomes about 6 pages on your site. Google finds them about 5 weeks later, and people start to arrive. Until your pages have real visitors, every view here is an estimate.'],
  scans:['qrcode','Scans','This is how many homeowners scan your direct marketing piece. We start at 10 in every 100, a reality-based hypothesis. Slide it up or down and watch your line move. The app counts real scans automatically, and those always count.',[['sc','Scan rate',1,20,1,'%',100],['d','Pieces a day',0,300,10,'',1000]],'You place a piece at a door. The homeowner scans the code and lands on your video. Pieces a day, times 5 days, times the scan rate.'],
  video:['movie','Videos watched','Homeowners who watched your video after a view or a scan. We start at 25 in every 100 views. '+A,[['vv','Views who watch',10,40,1,'%',100]],'A visitor lands on your page and a short video plays. This counts the ones who watch it.'],
  box:['checkbox','Box chosen','Homeowners who picked the box that fits their situation. Fixed at half of those who watched, until your real weeks measure it.',null,'After the video, the homeowner picks the box that fits their situation. That choice starts the conversation.'],
  convo:['messages','Conversations','This is a running total: each week adds to the last. People only ClaimTract could put in front of you. A conversation is a moment ClaimTract created, where you can put your value in front of someone you could not have reached without it. Each one is a person who typed to your assistant, waiting for you. Fixed at 4 in every 10 who chose a box, until your real weeks measure it.',null,'A conversation is an introduction, like the ones a roofer hands an adjuster. Nothing is signed. A homeowner watched your video, chose the box that fits, and typed to your assistant, someone you could not have reached without ClaimTract. It shows up in your Front Desk like a message thread. What happens next is your own work.'],
  booked:['calendar-check','Booked','This is how many conversations turn into an appointment. That part is your own work, so it sits after the count ClaimTract is responsible for. We start at 20 in every 100, 2 out of 5. '+A+' Slide it to see what a different rate would do to your claims.',[['bk','Conversations that book',5,40,1,'%',100]],'Photos sent, a time picked, an appointment booked. One step. The app counts every one.'],
  pages:['files','Pages online','Articles built from your claims, about 6 a claim plus a local article for each town you serve.',[INSP],'Every claim becomes a set of articles on your site. More claims, more pages.'],
  found:['search','Pages found','Pages Google has found. They show about 5 weeks after they are built, so this moves before views do. The delay is an estimate, because Google sets its own pace.',null,'Google needs time to find a new page. About 5 weeks. This number moves first, before the views do.'],
  shares:['share','Shares','Views that came through a link a homeowner shared. Real link views always count. The share numbers here are a reality-based hypothesis until real ones arrive.',[['sr','Homeowners who share',0,20,1,'%',100],['vps','Views a share',0,10,1,'',50]],'A homeowner shares their card. Anyone who opens that link counts as a view.']};
  var KEYS=Object.keys(I),RESET=['i','close','k','towns','d','sc','vv','bk','sr','vps','lu','lv','pieces','shares','duty','w','tg','dw','cap'];
  function html(extra){
    return '<div class="ctpj" data-proj="1" aria-label="Your next 52 weeks.">'+
    '<div class="ctpj-hd"><span class="ctpj-hl"><button type="button" class="ctpj-ib ctpj-back" data-pz="back" aria-label="Back to all my data">'+ic('arrow-left')+'</button><span>Your next 52 weeks</span></span><span class="ctpj-hr"><button type="button" class="ctpj-ib" data-pz="mode" aria-label="Show each week" aria-pressed="false">'+ic('bars')+'</button><button type="button" class="ctpj-ib" data-pz="reset" aria-label="Reset everything to my starting hypothesis">'+ic('rotate-2')+'</button></span></div>'+
    '<button type="button" class="ctpj-hd2" data-pz="hd" aria-label="What this number is. Tap to hear Esther."><span class="ctpj-bn" data-pz="bn"></span> <span class="ctpj-bl" data-pz="bl"></span></button><div class="ctpj-sb" data-pz="bs"></div>'+
    '<svg class="ctpj-ch" data-pz="svg" viewBox="0 0 320 190" role="img" aria-label="Line chart"></svg>'+
    '<div class="ctpj-pl" data-pz="pl" style="display:none"><div class="ctpj-sb" data-pz="gl" style="text-align:center"></div><div class="ctpj-fn" data-pz="fn"></div></div>'+
    '<div class="ctpj-hy" data-pz="hy" aria-live="polite"></div>'+
    '<div class="ctpj-wk" data-pz="wks"><button type="button" data-pz="w-" aria-label="One week earlier">&minus;</button><div class="ctpj-sl"><div class="ctpj-tr"><i data-pz="fill"></i></div><span class="ctpj-kn" data-pz="kn"></span><input type="range" min="1" max="'+WK+'" step="1" value="8" data-pz="rng" aria-label="Week, 1 to 52"></div><button type="button" data-pz="w+" aria-label="One week later">+</button></div>'+
    '<div class="ctpj-sb" data-pz="wl" style="text-align:center"></div>'+
    '<div class="ctpj-sw"><button type="button" data-pz="t:pieces" aria-pressed="false" aria-label="Direct marketing pieces">'+ic('qrcode')+'</button><button type="button" data-pz="t:shares" aria-pressed="false" aria-label="Shares">'+ic('share')+'</button><button type="button" data-pz="t:duty" aria-pressed="false" aria-label="On duty">'+ic('headset')+'</button></div>'+
    '<div class="ctpj-ic" data-pz="icons"></div></div>'}
  var PAINTS=[];
  window.ctProjSet=function(o){var st=window.__ctProjSt;if(!st)return;for(var k in o){st[k]=o[k];if(k==='r')st.close=Math.round(o[k]*100)}PAINTS.forEach(function(f){try{f()}catch(e){}})};
  function nf(n){return Math.round(n).toLocaleString('en-US')}function n1(n){return n<10?String(Math.round(n*10)/10):nf(n)}
  function soundOn(){try{return typeof window.ctAppSound==='function'&&!!window.ctAppSound()}catch(_){return false}}
  var seq=0;
  function ensureAct(){var p=window.ctToastAct;if(!p||p.__pz)return;var w=function(a){if(String(a).indexOf('pz:')===0){try{ACT(String(a).slice(3))}catch(e){}return}return p.apply(this,arguments)};w.__pz=1;window.ctToastAct=w}
  setInterval(ensureAct,1500);
  var ACT=function(){};
  function toast(title,text,btns,fields){var F=window.ctFoundToast;if(!F||!F.add)return;ensureAct();var id='PZ_'+(++seq);F.add(id,[title,text,null,0,btns||[],'/assets/esther-face.png','Esther',fields||null]);F.open(id)}
  function init(root){
    if(root.getAttribute('data-pi'))return;root.setAttribute('data-pi','1');
    var st=window.__ctProjSt;if(!st){st=window.__ctProjSt=Object.assign({r:D.close/100,p:'likely',cur:'convo',openC:true},D)}
    if(st.close==null)st.close=Math.round((st.r||D.close/100)*100);
    var $=function(k){return root.querySelector('[data-pz="'+k+'"]')},keep=false;
    function P(){var p=Object.assign({},st);p.close=st.close;return p}
    function base(){return Object.assign({},D,{pieces:st.pieces,shares:st.shares,duty:st.duty,w:st.w})}
    function isOff(k){return(k==='scans'&&!st.pieces)||(k==='shares'&&!st.shares)}
    function changed(){var live=['i','close','k','towns','bk','vv'];if(st.pieces)live.push('d','sc');if(st.shares)live.push('sr','vps');if(st.duty)live.push('lu','lv');return live.some(function(k){return st[k]!==D[k]})||st.pieces!==D.pieces||st.shares!==D.shares||st.duty!==D.duty||st.cur!=='convo'||!!st.mode}
    function niceMax(v){if(v<=4)return 4;var e=Math.pow(10,Math.floor(Math.log10(v))),f=v/e,n=f<=1?1:f<=2?2:f<=2.5?2.5:f<=5?5:10;return n*e}
    function chart(a,g,w){var X0=34,X1=312,Y0=160,Y1=24,mx=niceMax(Math.max(a[WK],g?g[WK]:0,1)),X=function(i){return X0+i*(X1-X0)/WK},Y=function(v){return Y0-(Y0-Y1)*v/mx},s='';
      for(var t=0;t<=4;t++){var v=mx*t/4;s+='<line x1="'+X0+'" x2="'+X1+'" y1="'+Y(v).toFixed(1)+'" y2="'+Y(v).toFixed(1)+'" stroke="rgba(255,255,255,.12)"/><text x="'+(X0-4)+'" y="'+(Y(v)+4).toFixed(1)+'" font-size="11" fill="#9AA6BA" text-anchor="end">'+(mx>=1000?nf(v):(Math.round(v*10)/10))+'</text>'}
      [0,13,26,39,52].forEach(function(i){s+='<text x="'+X(i).toFixed(1)+'" y="178" font-size="11" fill="#9AA6BA" text-anchor="middle">'+i+'</text>'});
      function path(arr,col,wd,dash){var d='';for(var i=0;i<=WK;i++)d+=(i?'L':'M')+X(i).toFixed(1)+' '+Y(arr[i]).toFixed(1);return '<path d="'+d+'" fill="none" stroke="'+col+'" stroke-width="'+wd+'" stroke-linejoin="round" stroke-linecap="round"'+(dash?' stroke-dasharray="3 3"':'')+'/>'}
      if(g&&g[WK]!==a[WK]){var up=a[WK]>g[WK],pd='';for(var q=0;q<=WK;q++)pd+=(q?'L':'M')+X(q).toFixed(1)+' '+Y(a[q]).toFixed(1);for(q=WK;q>=0;q--)pd+='L'+X(q).toFixed(1)+' '+Y(g[q]).toFixed(1);s+='<path d="'+pd+'Z" fill="'+(up?'rgba(39,201,63,.22)':'rgba(255,120,90,.2)')+'" stroke="none"/>';s+=path(g,'#7A869B',1.4,1)}
      s+=path(a,'#27C93F',2.4);
      var px=X(w),py=Y(a[w]),anch=px>X1-40?'end':px<X0+20?'start':'middle';
      s+='<circle cx="'+px.toFixed(1)+'" cy="'+py.toFixed(1)+'" r="5" fill="#27C93F"/><text x="'+px.toFixed(1)+'" y="'+(py-9).toFixed(1)+'" font-size="13" font-weight="700" fill="#fff" text-anchor="'+anch+'">'+nf(a[w])+'</text>';
      if(w<46)s+='<circle cx="'+X(WK)+'" cy="'+Y(a[WK]).toFixed(1)+'" r="3.5" fill="#27C93F"/><text x="'+X(WK)+'" y="'+(Y(a[WK])-9).toFixed(1)+'" font-size="13" font-weight="700" fill="#27C93F" text-anchor="end">'+nf(a[WK])+(g&&g[WK]!==a[WK]?'<tspan fill="#7CE04A" dx="8">'+(a[WK]>g[WK]?'+':'\u2212')+nf(Math.abs(a[WK]-g[WK]))+'</tspan>':'')+'</text>';
      if(g&&g[WK]!==a[WK])s+='<text x="'+X(WK)+'" y="'+(Y(g[WK])+16).toFixed(1)+'" font-size="13" fill="#9AA6BA" text-anchor="end">'+nf(g[WK])+'</text>';
      return s}
    function wkArr(m,k){var a=[0],i;for(i=1;i<=WK;i++)a.push(m.U[k]?m.U[k][i]-m.U[k][i-1]:m[k][i]-m[k][i-1]);return a}
    function wn(v){return v<0.5?'under 1':String(Math.round(v))}
    function chartWk(a,w){var X0=34,X1=312,Y0=160,Y1=24,mv=1e-9,i;for(i=1;i<=WK;i++)mv=Math.max(mv,a[i]);var mx=niceMax(mv),Y=function(v){return Y0-(Y0-Y1)*v/mx},bw=(X1-X0)/WK,s='';
      for(var t=0;t<=4;t++){var v=mx*t/4;s+='<line x1="'+X0+'" x2="'+X1+'" y1="'+Y(v).toFixed(1)+'" y2="'+Y(v).toFixed(1)+'" stroke="rgba(255,255,255,.12)"/><text x="'+(X0-4)+'" y="'+(Y(v)+4).toFixed(1)+'" font-size="11" fill="#9AA6BA" text-anchor="end">'+(mx>=1000?nf(v):(Math.round(v*10)/10))+'</text>'}
      [1,13,26,39,52].forEach(function(j){s+='<text x="'+(X0+(j-.5)*bw).toFixed(1)+'" y="178" font-size="11" fill="#9AA6BA" text-anchor="middle">'+j+'</text>'});
      for(i=1;i<=WK;i++){var h=Math.max(0,(Y0-Y(a[i]))),x=X0+(i-1)*bw+bw*.15;s+='<rect x="'+x.toFixed(1)+'" y="'+(Y0-h).toFixed(1)+'" width="'+(bw*.7).toFixed(1)+'" height="'+h.toFixed(1)+'" rx="1" fill="'+(i===w?'#27C93F':'rgba(39,201,63,.35)')+'"/>'}
      var px=X0+(w-.5)*bw,anch=px>X1-30?'end':px<X0+20?'start':'middle';s+='<text x="'+px.toFixed(1)+'" y="'+(Y(a[w])-6).toFixed(1)+'" font-size="13" font-weight="700" fill="#fff" text-anchor="'+anch+'">'+n1(a[w])+'</text>';return s}
    var WD=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
    function slots(n){var c=pget(),out=[],i,k;for(i=0;i<7;i++)out.push(-1);if(c&&c.days&&c.days.length){for(i=0;i<c.days.length;i++){var p=c.days[i].split('-');out[new Date(+p[0],+p[1]-1,+p[2]).getDay()]=i}}else{var ord=[1,2,3,4,5,6,0];for(k=0;k<n&&k<7;k++)out[ord[k]]=k}return out}
    function actual(q){var c=pget(),per=st.sc/100*.8*.5*.4,out={n:0,cum:[],tot:0,days:0};if(!c||!c.days)return out;out.n=c.days.length;var run=0,i,v;for(i=0;i<c.days.length;i++){v=c.log[c.days[i]];if(v==null){out.cum.push(null)}else{run+=v;out.days++;out.cum.push(run*per)}}out.tot=run;out.P=c.P;out.pd=c.pd;out.per=per;return out}
    function chartPlan(q){var A=actual(q),n=A.n||q.dd,SL=slots(n),X0=34,X1=312,Y0=160,Y1=24,mx=niceMax(Math.max(q.g,q.conv,1,A.cum.reduce(function(a,b){return Math.max(a,b||0)},0))),Y=function(v){return Y0-(Y0-Y1)*v/mx},bw=(X1-X0)/7,s='',t,d;
      for(t=0;t<=4;t++){var v=mx*t/4;s+='<line x1="'+X0+'" x2="'+X1+'" y1="'+Y(v).toFixed(1)+'" y2="'+Y(v).toFixed(1)+'" stroke="rgba(255,255,255,.12)"/><text x="'+(X0-4)+'" y="'+(Y(v)+4).toFixed(1)+'" font-size="11" fill="#9AA6BA" text-anchor="end">'+(Math.round(v*10)/10)+'</text>'}
      s+='<line x1="'+X0+'" x2="'+X1+'" y1="'+Y(q.g).toFixed(1)+'" y2="'+Y(q.g).toFixed(1)+'" stroke="#7A869B" stroke-width="1.4" stroke-dasharray="3 3"/>';
      for(d=0;d<7;d++){var x=X0+d*bw+bw*.12,w=bw*.76,k=SL[d];
        if(k>=0){var c=q.conv*(k+1)/n,h=Math.max(0,Y0-Y(c)),a=A.cum[k];
          s+='<rect x="'+x.toFixed(1)+'" y="'+(Y0-h).toFixed(1)+'" width="'+w.toFixed(1)+'" height="'+h.toFixed(1)+'" rx="2" fill="'+(A.days?'rgba(122,134,155,.35)':(k===n-1?'#27C93F':'rgba(39,201,63,.5)'))+'"/>';
          if(a!=null){var ah=Math.max(0,Y0-Y(a));s+='<rect x="'+(x+w*.2).toFixed(1)+'" y="'+(Y0-ah).toFixed(1)+'" width="'+(w*.6).toFixed(1)+'" height="'+ah.toFixed(1)+'" rx="2" fill="#27C93F"/><text x="'+(x+w/2).toFixed(1)+'" y="'+(Y(a)-5).toFixed(1)+'" font-size="12" font-weight="700" fill="#fff" text-anchor="middle">'+n1(a)+'</text>'}
          else if(!A.days)s+='<text x="'+(x+w/2).toFixed(1)+'" y="'+(Y(c)-5).toFixed(1)+'" font-size="12" font-weight="700" fill="#fff" text-anchor="middle">'+n1(c)+'</text>'}
        s+='<text x="'+(x+w/2).toFixed(1)+'" y="178" font-size="11" fill="'+(k>=0?'#fff':'#6B778C')+'" text-anchor="middle">'+WD[d]+'</text>'}
      return s}
    function plan(){var per=st.sc/100*.8*.5*.4,g=st.tg||5,P0=Math.ceil(g/per),cap=st.cap||100,need=Math.ceil(P0/cap),over=need>7,dd=over?7:Math.max(1,need),pd=over?cap:Math.ceil(P0/dd),P=over?pd*dd:P0,conv=over?Math.floor(P*per*10)/10:g,sc=P*st.sc/100;return{g:g,P0:P0,P:P,dd:dd,pd:pd,cap:cap,over:over,conv:conv,sc:Math.round(sc),vid:Math.round(sc*.8),bx:Math.round(sc*.4)}}
    function planToast(){var q=plan();toast('This week',(q.over?'At '+nf(q.cap)+' cards a day, seven days brings about '+n1(q.conv)+' new conversations, short of your '+q.g+'. ':'To get '+q.g+' new conversation'+(q.g===1?'':'s')+' this week, put out '+nf(q.P)+' cards, '+nf(q.pd)+' a day for '+q.dd+' days. ')+'That uses a scan rate of '+st.sc+' in every 100, a reality-based hypothesis that your own scans will replace as they come in. Your website adds more on its own, but pages take about five weeks to be found, so this week is about what you hand out.',[])}
    function weekToast(m,w){var cv=wkArr(m,'convo'),now=cv[w],nxt=m.U.convo[Math.min(w+4,WK)]-m.U.convo[w],p0=P();
      var on=wkArr(model(Object.assign({},p0,{pieces:1})),'convo')[w],t='Week '+w+': about '+wn(now)+' new conversation'+(Math.round(now)===1?'':'s')+'. The next four weeks: about '+wn(nxt)+'. The website brings these on its own. Pages you publish today take about five weeks to be found, so they are for next month. What moves this week is what you hand out and how fast you answer.';
      if(!st.pieces){var y=on-now;if(y>=.5)t+=' Direct marketing pieces would add about '+wn(y)+' this week. Tap the cards icon to see it on the chart.'}
      else{var more=wkArr(model(Object.assign({},p0,{pieces:1,d:p0.d+50})),'convo')[w]-now;t+=' Your pieces are adding part of this week. Fifty more a day would add about '+wn(more)+' more.'}
      if(!st.shares){var z=wkArr(model(Object.assign({},p0,{shares:1})),'convo')[w]-now;if(z>=.5)t+=' Shares would add about '+wn(z)+' once people pass your cards on.'}
      toast('This week',t,[['How it works','pz:how:convo']])}
    function tiles(m,w){
      var V={views:m.wv[w],calls:m.wcv[w],booked:m.wvi[w],scans:m.wsc[w],articles:m.pages[w],facebook:m.b,instagram:m.b,google:m.b};window.ctProjVals=V;
      var set=function(q,v){var e=document.querySelector(q);if(e)e.textContent=n1(v)};
      ['views','calls','booked','scans','articles','facebook','instagram','google'].forEach(function(k){set('button[data-ss="'+k+'"] b',V[k])});
      set('[data-arrt="dm"]',st.d*st.dw);set('[data-arrt="wl"]',m.wvw[w]);set('[data-arrt="s0"]',m.wsv[w])}
    function paint(){
      st.r=st.close/100;var w=st.w,m=model(P()),bs=model(base()),k=st.cur,L=I[k][3],h='';
      var ic$=$('icons');if(!ic$.firstChild){KEYS.forEach(function(x){var b=document.createElement('button');b.type='button';b.setAttribute('data-pz','ic:'+x);b.setAttribute('aria-label',I[x][1]+', tap for details');b.setAttribute('aria-pressed','false');b.innerHTML=ic(I[x][0]);ic$.appendChild(b)})}
      KEYS.forEach(function(x){var b=root.querySelector('[data-pz="ic:'+x+'"]');b.setAttribute('aria-pressed',x===k?'true':'false');b.className=isOff(x)?'off':''});
      ['pieces','shares','duty'].forEach(function(x){var b=root.querySelector('[data-pz="t:'+x+'"]');b.setAttribute('aria-pressed',st[x]?'true':'false');b.setAttribute('aria-label',NM[x]+', '+(st[x]?'on':'off')+'. Tap to learn more.')});
      root.querySelector('.ctpj-back').style.display=k==='convo'?'none':'flex';
      var mb=root.querySelector('[data-pz="mode"]');mb.className='ctpj-ib'+(st.mode?' on':'');mb.setAttribute('aria-pressed',st.mode?'true':'false');
      root.querySelector('[data-pz="reset"]').className='ctpj-ib'+(changed()?' on':'');
      var WKM=!!st.mode,pl=plan();$('bn').textContent=WKM?nf(pl.P):nf(m[k][w]);$('bl').textContent=WKM?'cards to put out this week':(k==='convo'?(m[k][w]===1?'new conversation':'new conversations'):k==='views'?'estimated views':I[k][1].toLowerCase())+' by week '+w;
      $('bs').textContent=WKM?(function(){var A=actual(pl);if(!A.days)return nf(pl.pd)+' a day, '+pl.dd+' days';var rest=Math.max(0,A.n-A.days),proj=(A.tot+rest*A.pd)*A.per;return nf(A.tot)+' of '+nf(A.P)+' cards logged. On pace for '+n1(proj)+' conversations.'})():(isOff(k)?'Off. Not counted until you turn it on.':'');
      $('wl').textContent=WKM?'':'Week '+w+(m[k][WK]!==bs[k][WK]?' \u00b7 dashed grey is your starting hypothesis':'');
      var f=(w-1)/(WK-1);$('kn').style.left='calc(12px + (100% - 24px) * '+f.toFixed(4)+')';$('fill').style.width=(f*100).toFixed(1)+'%';$('rng').value=w;
      $('svg').innerHTML=WKM?chartPlan(pl):chart(m[k],bs[k],w);$('svg').style.display='';$('pl').style.display=WKM?'':'none';$('wks').style.display=WKM?'none':'';$('wl').style.display=WKM?'none':'';
      if(WKM){$('gl').textContent=(pl.over?n1(pl.conv):pl.g)+' conversation'+((pl.over?pl.conv:pl.g)===1?'':'s')+' this week';
        var fv=[['qrcode','cards',nf(pl.P)],[I.scans[0],'scans',nf(pl.sc)],[I.video[0],'video',nf(pl.vid)],[I.box[0],'box',nf(pl.bx)],[I.convo[0],'convo',n1(pl.conv)]];$('fn').innerHTML=fv.map(function(c){return '<button type="button" data-pz="fc:'+c[1]+'" aria-label="'+c[1]+' '+c[2]+', tap for details">'+ic(c[0])+'<b>'+c[2]+'</b></button>'}).join('')}$('svg').setAttribute('aria-label',I[k][1]+' by week: '+nf(m[k][w])+' at week '+w+', '+nf(m[k][WK])+' at week 52');
      var hy=$('hy');
      if(!keep){
        if(k==='booked'&&st.duty)L=L.concat([['lu','Conversations I take live',0,100,10,'%',100],['lv','Those I take book',5,40,1,'%',100]]);
        if(WKM){hy.style.display='none';h=''}
        else if(isOff(k)){var sw=k==='scans'?'pieces':'shares';h='<div class="m">'+(k==='scans'?'Direct marketing pieces are off, so scans add nothing here.':'Shares are off, so only real link views count.')+'</div><button type="button" class="ctpj-lk" data-pz="on1:'+sw+'">Turn on '+sw+'</button>';hy.style.display='block'}
        else if(k==='convo'&&!st.openC){hy.style.display='none'}
        else if(L){h='<div class="t">What if\u2026</div>';L.forEach(function(s){var v=st[s[0]],sv=Math.min(Math.max(v,s[2]),s[3]);h+='<div class="r"><label for="pzh_'+s[0]+'">'+s[1]+'</label><input type="range" id="pzh_'+s[0]+'" data-pz="rg:'+s[0]+'" min="'+s[2]+'" max="'+s[3]+'" step="'+s[4]+'" value="'+sv+'"><input class="nb" type="number" inputmode="numeric" id="pzn_'+s[0]+'" data-pz="nb:'+s[0]+'" min="'+s[2]+'" max="'+s[6]+'" value="'+v+'" aria-label="'+s[1]+', type a number"><span class="u">'+s[5]+'</span></div>'});h+='<button type="button" class="ctpj-lk" data-pz="wf">Where this came from</button>';hy.style.display='block'}
        else{h='<div class="m">Fixed until your real weeks measure it. Nothing to hypothesize here.</div>';hy.style.display='block'}
        if(hy.style.display==='block')h+='<button type="button" class="cx" data-pz="cx" aria-label="Close and go back to all your data">\u00d7</button>';
        hy.innerHTML=h}
      tiles(m,w)}
    function lever(k,v){v=parseFloat(v);if(isNaN(v))return;var sp=null;KEYS.forEach(function(x){(I[x][3]||[]).concat([['lu','',0,100,10,'%',100],['lv','',5,40,1,'%',100]]).forEach(function(s){if(s[0]===k)sp=s})});if(!sp)return;st[k]=Math.min(Math.max(v,sp[2]),sp[6])}
    var PK='ct_wkplan';function pget(){try{return JSON.parse(localStorage.getItem(PK)||'null')}catch(e){return null}}function pput(o){try{localStorage.setItem(PK,JSON.stringify(o))}catch(e){}}
    function iso(d){return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)}
    function fl(k){try{return localStorage.getItem('ct_wkf_'+k)==='1'}catch(e){return false}}function fs(k){try{localStorage.setItem('ct_wkf_'+k,'1')}catch(e){}}
    function askLog(date,label){var p=pget();if(!p)return;toast('Keeping it honest',label+': how many cards did you really put out? You committed to '+nf(p.pd)+'. Tell me the true number, even when it is low. It is what makes your plan and your scan rate real.',[['Done','pz:logdone:'+date]],[{label:'Cards put out',min:0,max:3000,val:p.log[date]!=null?p.log[date]:0,unit:'cards',on:function(v){var q=pget();if(q){q.log[date]=v;pput(q)}}}])}
    function nudge(){var p=pget();if(!p||!p.days)return;var now=new Date(),h=now.getHours(),t=iso(now),yi=iso(new Date(now.getTime()-864e5));
      if(p.days.indexOf(yi)>=0&&p.log[yi]==null&&!fl('y'+yi)&&h<p.eve){fs('y'+yi);askLog(yi,'Yesterday');return}
      if(p.days.indexOf(t)>=0){if(h>=p.eve&&p.log[t]==null&&!fl('e'+t)){fs('e'+t);askLog(t,'Today');return}
        if(h>=p.wake&&h<p.eve&&!fl('m'+t)){fs('m'+t);toast('Good morning','Today you put out '+nf(p.pd)+' cards. You committed to this, and this week\'s '+p.g+' referrals come from days like this one. Go.',[['How it works','pz:how:scans']])}}}
    if(!window.__pzNudged){window.__pzNudged=1;setTimeout(nudge,1500)}
    ACT=function(a){var p=a.split(':'),op=p[0],k=p[1];
      if(op==='how'){var L=I[k][3];toast(I[k][1]+', how it works',I[k][4],L&&!st.mode?[['Take me there','pz:go:'+k]]:[])}
      else if(op==='go'){st.cur=k;st.openC=true;paint()}
      else if(op==='ask'){if(k==='1')toast('This week','In a perfect world, how many new referrals would you like this week? Each one is a conversation with someone you could not have reached on your own, and a chance at an inspection, the same way a roofer hands you a lead. Say one a day for five days: that is 5. Type it or tap plus and minus, and the chart behind me follows.',[['Next','pz:ask:2']],[{label:'Referrals this week',min:1,max:30,val:st.tg||5,unit:'a week',on:function(v){st.tg=v;keep=true;paint();keep=false}}]);
        else if(k==='2')toast('This week','Now the harder question. How many cards will you really put out in one day? A pad is 50. Be honest, because I build your whole week around this number, and every night I will ask you for the true count.',[['Next','pz:ask:3']],[{label:'Cards in one day',min:10,max:1000,step:10,val:st.cap||100,unit:'a day',on:function(v){st.cap=v;keep=true;paint();keep=false}}]);
        else if(k==='3'){var q=plan();toast('This week',(q.over?'To reach '+q.g+' new referrals takes '+nf(q.P0)+' cards, more than a week at '+nf(q.cap)+' a day. Seven days at that pace brings about '+n1(q.conv)+'. Raise your pace, or lower your goal, and I will rebuild the plan. ':'To reach '+q.g+' new referrals you put out '+nf(q.P)+' cards this week, '+nf(q.pd)+' a day for '+q.dd+' days. Every one is a conversation you made yourself, with no roofer or plumber handing it to you. ')+'This uses a scan rate of '+st.sc+' in every 100, a reality-based hypothesis your own scans will replace. Would you rather wait for someone else\'s phone to ring, or put your own cards out '+nf(q.pd)+' a day? Are you willing to commit to this schedule, or is there anything you would like to change?',[["I\'m in",'pz:pcommit'],['Change it','pz:ask:1']],[{label:'Wake me at',show:1,min:4,max:11,val:st.wake||7,unit:'a.m.',on:function(v){st.wake=v}},{label:'Check in with me at',show:1,min:3,max:11,val:(st.eve||18)-12,unit:'p.m.',on:function(v){st.eve=v+12}}])}}
      else if(op==='pcommit'){var q=plan(),now=new Date(),wk=st.wake||7,ev=st.eve||18,d=new Date(now.getFullYear(),now.getMonth(),now.getDate()+(now.getHours()>=ev?1:0)),days=[],g=0;while(days.length<q.dd&&g++<30){var dw=d.getDay();if(q.dd>5||(dw!==0&&dw!==6))days.push(iso(d));d.setDate(d.getDate()+1)}
        pput({P:q.P,pd:q.pd,g:q.g,days:days,wake:wk,eve:ev,log:{}});toast('You are in','Committed: '+nf(q.pd)+' cards a day on '+days.length+' days. I will wake you at '+wk+' a.m. each morning, and check in at '+(ev-12)+' p.m. to hear how many you really put out. Tell me the true number, even when it is low.',[['How it works','pz:how:scans']])}
      else if(op==='logdone'){var pl2=pget();if(!pl2)return;if(pl2.log[k]==null){pl2.log[k]=0;pput(pl2)}var tot=0,dk;for(dk in pl2.log)tot+=pl2.log[dk];var v2=pl2.log[k];try{keep=true;paint();keep=false}catch(e){}toast('Logged',v2>=pl2.pd?'Logged '+nf(v2)+'. That is the plan. '+nf(tot)+' of '+nf(pl2.P)+' for the week.':'Logged '+nf(v2)+' of '+nf(pl2.pd)+'. '+nf(tot)+' of '+nf(pl2.P)+' for the week so far. Tomorrow is a new day.',[['How it works','pz:how:scans']])}
      else if(op==='tog'){st[k]=st[k]?0:1;if(st[k]){st.cur=TG[k][2];st.openC=true}paint()}
      else if(op==='pshow'){st.pseen=1;try{localStorage.setItem('ct_pcs_seen','1')}catch(e){}var x=document.createElement('i');x.setAttribute('data-go','doors');x.hidden=true;(document.querySelector('.app')||document.body).appendChild(x);x.click();x.remove();setTimeout(function(){var l=document.querySelector('[data-tk="lesson"]');if(l)l.click()},500)}};
    var TG={pieces:['Direct marketing pieces are on. Your projection now includes what your cards would bring, a reality-based hypothesis until your own scans arrive. Real scans always count.','Direct marketing pieces are off. Your projection leaves out what your cards would bring, and the number is your claims and your pages alone. Real scans always count.','scans'],
      shares:['Shares are on. Your projection now includes what shared cards would bring, a reality-based hypothesis until real shares arrive. Real link views always count.','Shares are what happens when a homeowner passes your card to a neighbor. They are off, so only real link views count. Turn them on and your projection adds what shared cards would bring, a reality-based hypothesis until real shares arrive.','shares'],
      duty:["On duty means you are the closer. Anyone who messages you or tries to get information through your domain comes to you first, and your assistant steps back. Slide how many you take live to see what your own closing would add.",'On duty means you are the closer. Anyone who messages you comes to you first and your assistant steps back. You are off duty now, so your assistant handles every conversation. Turn it on, then slide how many you take live to see what your own closing adds.','booked']};
    var NM={pieces:'Direct marketing pieces',shares:'Shares',duty:'On duty'};
    function seenP(){if(st.pseen)return true;try{return localStorage.getItem('ct_pcs_seen')==='1'}catch(e){return false}}
    function swToast(t){var on=st[t],b;if(t==='pieces'&&!on&&!seenP()){toast(NM[t],'These are the cards you leave at a door. Each one has a code. A homeowner scans it, watches a short video, and can start a conversation with you. Before you turn them on, let me show you the card and where you print it.',[['Show me','pz:pshow']]);return}
      if(on)b=[['Turn off','pz:tog:'+t]];else{b=[['Turn on','pz:tog:'+t]];if(t==='pieces')b.push(['Show me again','pz:pshow'])}
      toast(NM[t]+(on?', on':', off'),on?TG[t][0].replace(/^[^.]*\. /,function(m){return m}):TG[t][1],b)}
    var H=function(e){if(!document.contains(root)){window.removeEventListener('click',H,true);return}var b=e.target.closest&&e.target.closest('[data-pz]');if(!b||!root.contains(b))return;var key=b.getAttribute('data-pz');
      if(key==='rng'||key==='tg'||key.indexOf('rg:')===0||key.indexOf('nb:')===0){e.stopPropagation();return}
      e.stopImmediatePropagation();e.preventDefault();
      if(key==='back'||key==='cx'){st.cur='convo';st.openC=false;paint();return}
      if(key==='reset'){if(!changed()){toast('Starting hypothesis','You are already at your starting hypothesis.');return}RESET.forEach(function(x){st[x]=D[x]});st.r=D.close/100;st.cur='convo';st.mode=0;st.openC=true;paint();toast('Starting hypothesis','Back to the baseline: direct marketing pieces, shares and on duty are all off, and the card is back on conversations.');return}
      if(key==='w-'){st.w=Math.max(1,st.w-1);keep=true;paint();keep=false;return}
      if(key==='w+'){st.w=Math.min(WK,st.w+1);keep=true;paint();keep=false;return}
      if(key==='wf'){toast('Where this came from',I[st.cur][4],[]);return}
      if(key.indexOf('on1:')===0){st[key.slice(4)]=1;paint();toast('Turned on','Turned on. It now counts.');return}
      if(key.indexOf('t:')===0){swToast(key.slice(2));return}
      if(key==='g-'||key==='g+'){st.tg=Math.min(30,Math.max(1,(st.tg||5)+(key==='g+'?1:-1)));keep=true;paint();keep=false;return}
      if(key.indexOf('fc:')===0){var q=plan(),c=key.slice(3),T={cards:nf(q.P)+' cards this week, '+nf(q.pd)+' a day for '+q.dd+' days. That is how many it takes to reach your goal at today\'s rates.',scans:'About '+nf(q.sc)+' people scan. That is '+st.sc+' in every 100, a reality-based hypothesis until your own scans measure it. Slide the scan rate to what you see.',video:'About '+nf(q.vid)+' watch your video: 8 in every 10 who scan.',box:'About '+nf(q.bx)+' choose the box that fits: half of those who watch.',convo:n1(q.conv)+' start a conversation with you: 4 in every 10 who chose a box. Each one is an introduction waiting for you.'};if(soundOn())toast(c==='convo'?'Conversations':c.charAt(0).toUpperCase()+c.slice(1),T[c==='pieces'?'cards':c]);return}
      if(key==='mode'){st.mode=st.mode?0:1;paint();if(st.mode){ACT('ask:1');return}if(soundOn())toast(st.mode?'This week':'Your year',st.mode?'This is one week. Choose how many conversations you want and I show how many pieces to put out, and how many scans, videos and boxes that takes. Tap the bars icon again to go back to the year.':'Back to your next 52 weeks.');return}
      if(key==='hd'){if(st.mode){if(soundOn())planToast();return}if(soundOn())toast(I[st.cur][1],I[st.cur][2],[['How it works','pz:how:'+st.cur]]);return}
      if(key.indexOf('ic:')===0){var x=key.slice(3);if(st.cur===x){st.cur='convo';st.openC=false}else{st.cur=x;st.openC=false}paint();if(soundOn())toast(I[st.cur][1],I[st.cur][2],[['How it works','pz:how:'+st.cur]]);return}
    };
    window.addEventListener('click',H,true);
    root.addEventListener('input',function(e){var t=e.target,key=t.getAttribute&&t.getAttribute('data-pz');if(!key)return;e.stopPropagation();
      if(key==='rng'){st.w=+t.value;keep=true;paint();keep=false;return}
      if(key==='tg'){st.tg=+t.value;keep=true;paint();keep=false;return}
      if(key.indexOf('rg:')===0){var k=key.slice(3);lever(k,t.value);var nb=$('hy').querySelector('[data-pz="nb:'+k+'"]');if(nb)nb.value=t.value;keep=true;paint();keep=false}});
    root.addEventListener('change',function(e){var t=e.target,key=t.getAttribute&&t.getAttribute('data-pz');if(!key||key.indexOf('nb:')!==0)return;e.stopPropagation();lever(key.slice(3),t.value);paint()});
    ['pointerdown','touchstart'].forEach(function(n){root.addEventListener(n,function(e){if(e.target.closest&&e.target.closest('[data-pz="rng"],[data-pz="tg"],[data-pz^="rg:"]'))e.stopPropagation()},{passive:true})});
    PAINTS.push(paint);paint()}
  function scan(){var l=document.querySelectorAll('[data-proj]:not([data-pi])');for(var i=0;i<l.length;i++){try{init(l[i])}catch(e){}}}
  new MutationObserver(scan).observe(document.documentElement,{childList:true,subtree:true});document.addEventListener('DOMContentLoaded',scan);scan();
  window.ctProjHTML=html;window.ctProjModel=model;
})();
