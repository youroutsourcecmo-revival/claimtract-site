/* captions on for every spoken video and Esther voice (Dec 11): assets/ct-captions.js */
(function(){[window,window.parent].forEach(function(w){try{var d=w.document;if(w.__ctCap||d.getElementById('ctcap-js'))return;var s=d.createElement('script');s.id='ctcap-js';s.src='/assets/ct-captions.js?v=1211sq';(d.head||d.documentElement).appendChild(s)}catch(e){}})})();
/* Esther toast (Dec 11): a clip declared in ct-esthertoast.js plays as a voice + talking-face toast instead of a video */
(function(){try{if(window.ctEstherToast||document.getElementById('cetst-js'))return;var s=document.createElement('script');s.id='cetst-js';s.src='/assets/ct-esthertoast.js?v=2';(document.head||document.documentElement).appendChild(s)}catch(e){}})();
/* ct-lip.js: "let the sample page be the show" (Ezekiel Dec 8).
   Sample site only (ct-home.js data-sample="1"). On the first scroll movement a slim lip peeks up and stays out for the visit:
   "Every page comes with 3 free posts. See them". Tap = half sheet with Esther on the left and a swipeable carousel of the
   Facebook, Instagram and Google Business posts written from the page being viewed. A second lip on the sheet,
   "The freemium app writes it all": the app (demo mode) takes over the screen and plays its own welcome (logo, Sophia, the
   countdown of what's included). Beside it, "Two ways in": QR on a laptop or desktop, Add to Home Screen on a phone or tablet,
   and Build my site. Dec 9: the carousel's last slide is the app, and a big adjuster block sits before the homeowner guides. Inside the builder preview (an iframe) everything draws in the
   builder page itself, so the sheet and the app take the whole screen. */
(function () {
  'use strict';
  if (window.__ctLip) return; window.__ctLip = 1;
  try { var st0 = document.createElement('style'); st0.textContent = 'html.ct-esther-talk #ez,html.ct-esther-talk .ez,html.ct-esther-talk #ctez,html.ct-esther-talk .ct-ez{opacity:0!important;pointer-events:none!important;transition:opacity .35s}'; (document.head || document.documentElement).appendChild(st0); } catch (e) {}
  var Q; try { Q = new URLSearchParams(location.search); } catch (e) { return; }
  if (/(^|&)client=1(&|$)/.test(location.search.slice(1)) || window.name === 'ct-client') return;
  if (/^\/free\//.test(location.pathname)) return;
  /* Dec 12 (Ezekiel): never over a message card (it covered Esther on the Thanks card) */
  if (Q.get('m') || Q.get('fw')) return;

  /* where to draw: the builder page when we are its preview iframe, else this page */
  var W = window, D = document, INFRAME = false;
  try { if (window.parent !== window && window.parent.document && /^\/free\/build/.test(window.parent.location.pathname)) { W = window.parent; D = W.document; INFRAME = true; } } catch (e) {}

  var RM = W.matchMedia && W.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var ESTHER_LINE = 'Every page on your site comes with three more: a Facebook post, an Instagram post and a Google Business post, written from the same claim and ready to go. Swipe to see them.';
  var APP_URL = '/free/app/?demo=1';

  function esc(x) { return String(x == null ? '' : x).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function txt(sel) { var e = document.querySelector(sel); return e ? e.textContent.replace(/\s+/g, ' ').trim() : ''; }
  function sentences(s) { return (s.match(/[^.!?]+[.!?]+(\s|$)/g) || [s]).map(function (x) { return x.trim(); }).filter(Boolean); }

  /* ---------- the page being viewed ---------- */
  function pageData() {
    var sc = document.querySelector('script[src*="ct-home.js"]');
    var name = txt('.nv .nm') || (sc && sc.dataset.name) || 'Your Name';
    var city = (Q.get('city') || '').trim() || 'Orlando';
    var st = (Q.get('st') || 'FL').trim().toUpperCase();
    var h1 = txt('.ans-h h1') || txt('.hero2 h1') || txt('h1');
    var title = (document.title.split(' | ')[0] || h1).trim();
    var home = !document.querySelector('.ans-sa');
    var src = txt('.ans-sa p');
    if (!src) { var md = document.querySelector('meta[name="description"]'); src = md ? md.getAttribute('content') : ''; }
    var ss = sentences(src).filter(function (x) { return !/\blicense\s+[A-Z]?\d/i.test(x) && !/\?$/.test(x); });
    var moldOk = /mold/i.test(title);
    if (!moldOk) ss = ss.filter(function (x) { return !/mold/i.test(x); });
    var one = ss[0] || '', two = ss[1] || '';
    if (one.length > 190) two = '';
    var img = '';
    var vs = document.querySelectorAll('video[poster]');
    for (var i = 0; i < vs.length; i++) { var p = vs[i].getAttribute('poster'); if (p && !/dog|headshot/.test(p)) { img = p; break; } }
    if (!img) img = '/assets/bg/bg-roof-yard.jpg';
    if (home) { title = h1 && h1.length < 90 ? h1 : (name + ', public adjuster in ' + city); }
    return { name: name, city: city, st: st, title: title, one: one, two: two, img: img, home: home,
      handle: name.toLowerCase().replace(/[^a-z0-9]+/g, '') + '.pa', ini: name.split(/\s+/).map(function (w) { return w.charAt(0); }).join('').slice(0, 2).toUpperCase() };
  }

  function posts(d) {
    var tag = '#' + d.city.replace(/[^A-Za-z0-9]/g, '');
    var fb = (d.home ? 'Have a question about your property claim, ' + d.city + '?' : d.title) + '\n\n' + (d.one + (d.two ? ' ' + d.two : '')).trim() +
      '\n\n' + (d.home ? 'Here is who I am and how I work, in plain words.' : 'I answered it in plain words for homeowners in ' + d.city + '. Read the whole page:');
    var ig = d.title + '\n' + d.one + '\nLink in bio.\n' + [tag, '#PublicAdjuster', '#InsuranceClaim', '#Homeowners', d.st === 'FL' ? '#FloridaHomeowners' : '#HomeownerTips'].join(' ');
    var g = (d.home ? '' : 'New answer page: ') + d.title + ' ' + d.one;
    if (g.length > 230) g = g.slice(0, 227).replace(/\s+\S*$/, '') + '...';
    return { fb: fb, ig: ig, g: g };
  }

  /* ---------- styles (drawn into D) ---------- */
  function css() {
    if (D.getElementById('ctl-css')) return;
    var s = D.createElement('style'); s.id = 'ctl-css';
    s.textContent =
      'body:has(.cth-wp) .ctl-lip,body:has(.cth-pfr) .ctl-lip{display:none!important}' +
      '.ctl-lip,.ctl-back,.ctl-sheet,.ctl-take{font-family:Inter,system-ui,-apple-system,sans-serif;-webkit-font-smoothing:antialiased;box-sizing:border-box}' +
      '.ctl-lip *,.ctl-sheet *,.ctl-take *{box-sizing:border-box}' +
      /* lip */
      '.ctl-lip{position:fixed;left:50%;bottom:0;z-index:2147482500;transform:translate(-50%,110%);display:flex;align-items:center;gap:8px;max-width:calc(100vw - 16px);height:40px;padding:0 16px calc(env(safe-area-inset-bottom,0px));padding-bottom:0;margin-bottom:env(safe-area-inset-bottom,0px);border:1px solid rgba(245,165,36,.55);border-bottom:0;border-radius:14px 14px 0 0;background:#17212B;color:#F5A524;font-weight:700;font-size:13px;line-height:1.2;white-space:nowrap;cursor:pointer;box-shadow:0 -6px 22px rgba(0,0,0,.28);transition:transform .38s cubic-bezier(.2,.9,.3,1.2)}' +
      '.ctl-lip.on{transform:translate(-50%,0)}.ctl-lip:before{content:"";position:absolute;top:5px;left:50%;width:28px;height:3px;margin-left:-14px;border-radius:2px;background:rgba(245,165,36,.45)}' +
      '.ctl-lip span{overflow:hidden;text-overflow:ellipsis}.ctl-lip i{font-style:normal;display:inline-flex;align-items:center;justify-content:center;width:20px;height:20px;border-radius:50%;background:#F5A524;color:#17212B;font-size:13px;flex:none}' +
      '@media (max-width:440px){.ctl-tabs .gb{display:none}}.ctl-tabs button.ap{border-color:rgba(245,165,36,.7);color:#F5A524}.ctl-tabs button.ap[aria-selected="true"]{color:#17212B}' +
      '.ctl-as{max-width:460px;margin:0 auto;min-height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;padding:16px;text-align:center;background:#14161A;border:1.5px solid rgba(245,165,36,.6);border-radius:16px;color:#fff}.ctl-as img{width:64px;height:64px;border-radius:16px}.ctl-as small{font:800 13px Inter,sans-serif;letter-spacing:.06em;color:#F5A524}.ctl-as h3{margin:0;font:800 20px/1.2 Inter,sans-serif;color:#fff}.ctl-as p{margin:0;font-size:14px;line-height:1.45;color:#cfd3da}.ctl-asb{width:100%;max-width:340px;min-height:52px;border:0;border-radius:14px;background:#F5A524;color:#17212B;font:800 16px Inter,sans-serif;cursor:pointer;margin-top:4px}' +
      '@media (max-width:370px){.ctl-lip{white-space:normal;padding:0 10px;line-height:1.15;text-align:center;width:calc(100vw - 16px);justify-content:center}}' +
      '.ctl-lip:focus-visible{outline:2px solid #F5A524;outline-offset:2px}' +
      /* backdrop + sheet */
      '.ctl-back{position:fixed;inset:0;z-index:2147482600;background:rgba(8,10,14,.55);opacity:0;transition:opacity .3s}.ctl-back.on{opacity:1}' +
      '.ctl-sheet{position:fixed;left:50%;bottom:0;z-index:2147482700;width:100%;max-width:820px;height:min(68vh,640px);height:min(68dvh,640px);transform:translate(-50%,100%);display:flex;flex-direction:column;background:#17212B;color:#E8EAED;border-radius:18px 18px 0 0;border:1px solid rgba(255,255,255,.08);border-bottom:0;box-shadow:0 -14px 44px rgba(0,0,0,.45);transition:transform .4s cubic-bezier(.2,.9,.25,1)}' +
      '.ctl-sheet.on{transform:translate(-50%,0)}.ctl-sheet{overflow:hidden}' +
      /* Dec 9 (founder): hide in motion, show at rest. The gold bar and the corner phone slide away while anything moves; the phone lives bottom-RIGHT so Esther's clip on the left and the phone are both on screen */
      '.ctl-lip2{position:relative;z-index:3;transition:transform .32s cubic-bezier(.2,.9,.3,1)}.ctl-sheet.mv .ctl-lip2{transform:translateY(105%)}' +
      '.ctl-pv{position:absolute;z-index:4;right:8px;bottom:calc(-42px + env(safe-area-inset-bottom,0px));width:64px;height:138px;padding:0;border:0;background:none;cursor:pointer;transform-origin:50% 100%;transform:rotate(-17deg);transition:transform .4s cubic-bezier(.2,.9,.3,1.15);-webkit-tap-highlight-color:transparent}' +
      '.ctl-sheet.mv .ctl-pv{transform:translateY(120%) rotate(-17deg)}' +
      '.ctl-ph{position:absolute;inset:0;border-radius:15px;padding:3px;background:linear-gradient(145deg,#4a5563,#1b2027 45%,#0b0d10);box-shadow:0 0 0 1px rgba(255,255,255,.12),0 10px 26px rgba(0,0,0,.55)}' +
      '.ctl-ph:before{content:"";position:absolute;right:-2px;top:22%;width:2px;height:16%;border-radius:0 2px 2px 0;background:#3a4350}.ctl-ph:after{content:"";position:absolute;left:-2px;top:18%;width:2px;height:9%;border-radius:2px 0 0 2px;background:#3a4350}' +
      '.ctl-scr{position:relative;width:100%;height:100%;border-radius:12px;overflow:hidden;background:radial-gradient(120% 70% at 50% 45%,#1a2230,#0d1117 70%);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:5px}' +
      '.ctl-scr:before{content:"";position:absolute;top:4px;left:50%;width:30%;height:7px;margin-left:-15%;border-radius:5px;background:#000;box-shadow:inset 0 0 0 1px rgba(255,255,255,.06)}' +
      '.ctl-scr:after{content:"";position:absolute;inset:0;background:linear-gradient(115deg,rgba(255,255,255,.2) 0%,rgba(255,255,255,.05) 28%,transparent 42%);pointer-events:none}' +
      '.ctl-scr img{display:block;width:52%;height:auto}.ctl-scr img.wm{width:76%}' +
      '.ctl-pv:focus-visible{outline:none}.ctl-pv:focus-visible .ctl-ph{box-shadow:0 0 0 2px #F5A524}' +
      '@media (max-width:640px){.ctl-sheet .ctl-lip2{padding-right:112px;font-size:15px;text-align:left;justify-content:space-between}.ctl-nav{min-height:40px}}' +
      '@media (max-width:360px){.ctl-pv{width:58px;height:126px;bottom:calc(-38px + env(safe-area-inset-bottom,0px))}.ctl-sheet .ctl-lip2{padding-right:100px;font-size:14px}}' +
      '@media (min-width:641px){.ctl-nav{min-height:58px}.ctl-pv{right:-28px;width:92px;height:200px;bottom:-86px}.ctl-ph{border-radius:24px;padding:5px}.ctl-scr{border-radius:19px;gap:8px}.ctl-scr:before{top:7px;height:10px}.ctl-sheet .ctl-lip2{padding-right:150px}}' +
      /* SAMPLE across every post preview */
      '.ctl-tw{position:relative;flex:1;min-height:0;display:flex}.ctl-tw .ctl-trk{flex:1}' +
      '.ctl-wm{position:absolute;inset:0;z-index:2;display:flex;align-items:center;justify-content:center;pointer-events:none;transition:opacity .25s}.ctl-sheet[data-cur="app"] .ctl-wm{opacity:0}' +
      '.ctl-wm span{transform:rotate(-24deg);font:900 clamp(56px,16vw,96px)/1 Inter,system-ui,sans-serif;letter-spacing:.08em;color:rgba(214,40,40,.16);-webkit-text-stroke:2px rgba(214,40,40,.55);text-shadow:0 0 1px rgba(255,255,255,.6);user-select:none}' +
      '@media (prefers-reduced-motion:reduce){.ctl-lip2,.ctl-pv{transition:none!important}}' +
      '.ctl-hd{display:flex;align-items:center;gap:8px;padding:10px 10px 4px 14px}.ctl-hd b{flex:1;font-size:14px;color:#fff}.ctl-hd b em{font-style:normal;color:#F5A524}' +
      '.ctl-x{width:40px;height:40px;border:0;border-radius:50%;background:rgba(255,255,255,.08);color:#fff;font-size:20px;line-height:1;cursor:pointer;flex:none}' +
      '.ctl-body{flex:1;min-height:0;display:flex;gap:12px;padding:4px 12px 8px;overflow:hidden}' +
      /* Esther, always on the left */
      '.ctl-es img{display:none!important}.ctl-es{flex:0 0 200px;display:flex;flex-direction:column;align-items:flex-start;gap:8px;min-width:0}' +
      '.ctl-es img{width:56px;height:56px;border-radius:50%;object-fit:cover;border:2px solid #F5A524;flex:none;background:#222}' +
      '.ctl-bub{position:relative;background:#fff;color:#14161A;border-radius:4px 14px 14px 14px;padding:8px 10px;font-size:13px;line-height:1.4;min-height:40px}' +
      '.ctl-bub .cur{display:inline-block;width:6px;height:13px;margin-left:1px;background:#F5A524;vertical-align:-2px;animation:ctlb 1s steps(1) infinite}@keyframes ctlb{50%{opacity:0}}' +
      '.ctl-ls{display:inline-flex;align-items:center;gap:6px;height:32px;padding:0 12px;border-radius:16px;border:1px solid rgba(245,165,36,.6);background:transparent;color:#F5A524;font:700 13px Inter,system-ui,sans-serif;cursor:pointer}' +
      /* carousel */
      '.ctl-car{flex:1;min-width:0;display:flex;flex-direction:column;min-height:0}' +
      '.ctl-tabs{display:flex;gap:6px;margin:0 0 6px}.ctl-tabs button{height:30px;padding:0 10px;border-radius:15px;border:1px solid rgba(255,255,255,.16);background:transparent;color:#cfd3da;font:600 13px Inter,system-ui,sans-serif;cursor:pointer;white-space:nowrap}' +
      '.ctl-tabs button[aria-selected="true"]{background:#F5A524;border-color:#F5A524;color:#17212B}' +
      '.ctl-trk{flex:1;min-height:0;display:flex;overflow-x:auto;overflow-y:hidden;scroll-snap-type:x mandatory;scrollbar-width:none;-webkit-overflow-scrolling:touch;gap:10px}.ctl-trk::-webkit-scrollbar{display:none}' +
      '.ctl-sl{flex:0 0 100%;scroll-snap-align:start;min-width:0;overflow-y:auto;scrollbar-width:thin}' +
      '.ctl-nav{display:flex;align-items:center;justify-content:center;gap:10px;padding-top:6px}.ctl-nav button.ar{width:32px;height:32px;border-radius:50%;border:1px solid rgba(255,255,255,.18);background:transparent;color:#fff;font-size:15px;cursor:pointer}' +
      '.ctl-dots{display:flex;gap:6px}.ctl-dots i{width:7px;height:7px;border-radius:50%;background:rgba(255,255,255,.25)}.ctl-dots i.on{background:#F5A524}' +
      /* post cards: plain lookalikes */
      '.ctl-p{background:#fff;color:#1c1e21;border-radius:10px;overflow:hidden;font-size:13px;line-height:1.38;max-width:460px;margin:0 auto}' +
      '.ctl-pk{display:flex;align-items:center;gap:6px;padding:6px 10px;font-size:13px;font-weight:700;color:#65676b;background:#f0f2f5}.ctl-pk .gl{display:inline-flex;align-items:center;justify-content:center;width:18px;height:18px;border-radius:5px;color:#fff;font-size:12px;font-weight:800}' +
      '.ctl-pw{display:flex;align-items:center;gap:8px;padding:8px 10px}.ctl-av{width:36px;height:36px;border-radius:50%;background:#17212B;color:#F5C66B;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:13px;flex:none}' +
      '.ctl-pw b{display:block;font-size:13px}.ctl-pw small{display:block;font-size:13px;color:#65676b}' +
      '.ctl-tx{padding:0 10px 8px;white-space:pre-line;overflow-wrap:anywhere}' +
      '.ctl-lk{border-top:1px solid #e4e6eb;background:#f0f2f5}.ctl-lk img{display:block;width:100%;aspect-ratio:1.91/1;object-fit:cover}.ctl-lk div{padding:6px 10px}.ctl-lk small{display:block;font-size:13px;color:#65676b;text-transform:uppercase}.ctl-lk b{display:block;font-size:13px}' +
      '.ctl-bar{display:flex;border-top:1px solid #e4e6eb;margin:0 6px}.ctl-bar button{flex:1;height:36px;border:0;background:transparent;color:#65676b;font:600 13px Inter,system-ui,sans-serif;cursor:pointer;border-radius:6px}.ctl-bar button.on{color:#1877F2}' +
      '.ctl-ig .ctl-sq{display:block;width:100%;aspect-ratio:1/1;object-fit:cover}.ctl-ig .ctl-av{background:linear-gradient(45deg,#F58529,#DD2A7B,#8134AF);color:#fff}' +
      '.ctl-igb{display:flex;gap:4px;padding:4px 6px}.ctl-igb button{width:36px;height:36px;border:0;background:transparent;font-size:19px;cursor:pointer;color:#262626}.ctl-igb button.on{color:#ED4956}.ctl-igb .sp{flex:1}' +
      '.ctl-ig .ctl-tx b{margin-right:4px}.ctl-ig .tg{color:#00376b}' +
      '.ctl-g .ctl-pw .ctl-av{background:#34A853;color:#fff}.ctl-gimg{display:block;width:100%;aspect-ratio:4/3;object-fit:cover}.ctl-gup{display:inline-block;margin:0 10px 6px;padding:2px 8px;border-radius:10px;background:#e8f0fe;color:#1a73e8;font-weight:700;font-size:13px}' +
      '.ctl-gbtn{display:flex;justify-content:flex-start;padding:4px 10px 10px}.ctl-gbtn button{height:36px;padding:0 16px;border-radius:18px;border:1px solid #dadce0;background:#fff;color:#1a73e8;font:700 13px Inter,system-ui,sans-serif;cursor:pointer}' +
      '.ctl-toast{position:absolute;left:50%;bottom:58px;transform:translateX(-50%);background:#0d1117;color:#fff;border:1px solid rgba(245,165,36,.5);padding:6px 12px;border-radius:14px;font-size:13px;white-space:nowrap;opacity:0;pointer-events:none;transition:opacity .25s}.ctl-toast.on{opacity:1}' +
      /* second lip, on the sheet bottom */
      '.ctl-lip2{flex:none;display:flex;align-items:center;justify-content:center;gap:10px;width:100%;min-height:calc(56px + env(safe-area-inset-bottom,0px));margin:0;border:0;border-radius:0;background:#F5A524;color:#17212B;font:800 16px/1.2 Inter,system-ui,sans-serif;cursor:pointer;padding:6px 14px calc(6px + env(safe-area-inset-bottom,0px));box-sizing:border-box;text-align:center}' +
      '.ctl-lip2 i{font-style:normal;display:inline-flex;align-items:center;justify-content:center;width:26px;height:26px;border-radius:50%;background:#17212B;color:#F5A524;font-size:15px;flex:none}' +
      /* takeover */
      '.ctl-take{position:fixed;inset:0;z-index:2147483000;background:#0d1117;display:flex;flex-direction:column;opacity:0;transition:opacity .3s}.ctl-take.on{opacity:1}' +
      '.ctl-tb{flex:none;display:flex;align-items:center;gap:8px;padding:calc(6px + env(safe-area-inset-top,0px)) 8px 6px;background:#17212B;border-bottom:1px solid rgba(255,255,255,.06)}' +
      '.ctl-tb .ctl-x{background:rgba(255,255,255,.1)}.ctl-tb span{flex:1;min-width:0;color:#cfd3da;font-size:13px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
      '.ctl-go{display:inline-flex;align-items:center;justify-content:center;height:40px;padding:0 14px;border-radius:12px;background:#F5A524;color:#17212B;font:800 13px Inter,system-ui,sans-serif;text-decoration:none;white-space:nowrap;border:0;cursor:pointer}' +
      '.ctl-stage{flex:1;min-height:0;display:flex}.ctl-appw{position:relative;flex:1;min-width:0;display:flex}.ctl-app{flex:1;min-width:0;border:0;width:100%;height:100%;background:#0d1117}' +
      '.ctl-skip{position:absolute;z-index:2;right:10px;top:10px;height:40px;padding:0 16px;border-radius:20px;border:0;background:rgba(11,31,58,.85);color:#fff;font:700 13px Inter,sans-serif;cursor:pointer}.ctl-skip[hidden]{display:none}' +
      '.ctl-ways{display:none}' +
      '.ctl-g2{background:transparent!important;color:#F5A524!important;border:1px solid #F5A524!important}.ctl-tb .ctl-go{flex:1 1 0;min-width:0;white-space:normal;text-align:center;line-height:1.15;padding:0 10px}' +
      '.ctl-qpop{position:absolute;top:58px;left:50%;transform:translateX(-50%);z-index:3;background:#17212B;border:1px solid rgba(245,165,36,.5);border-radius:14px;padding:12px;text-align:center;color:#cfd3da;font-size:13px}.ctl-qpop p{margin:8px 0 0}.ctl-qr2{width:170px;height:170px;background:#fff;padding:8px;border-radius:10px}.ctl-qr2 svg{display:block;width:100%;height:100%}' +
      '.ctl-way .ctl-add{width:100%}' +
      '@media (min-width:900px){' +
        '.ctl-tb{display:none}.ctl-stage{align-items:center;justify-content:center;gap:40px;padding:24px}' +
        '.ctl-appw{flex:0 0 400px;height:min(860px,calc(100vh - 48px))}.ctl-app{height:100%;border-radius:28px;border:6px solid #2a3440;box-shadow:0 24px 70px rgba(0,0,0,.55)}.ctl-skip{top:16px;right:16px}' +
        '.ctl-ways{display:block;width:300px;color:#E8EAED}.ctl-ways h2{margin:0 0 14px;font-size:24px;color:#fff}.ctl-way{background:#17212B;border:1px solid rgba(255,255,255,.08);border-radius:14px;padding:14px;margin-bottom:12px}' +
        '.ctl-way b{display:block;font-size:14px;color:#F5A524;margin-bottom:4px}.ctl-way p{margin:0 0 10px;font-size:13px;line-height:1.45;color:#cfd3da}.ctl-qr{width:150px;height:150px;background:#fff;padding:8px;border-radius:10px}.ctl-qr svg{display:block;width:100%;height:100%}' +
        '.ctl-way .ctl-go{width:100%}' +
        '.ctl-tx2{position:absolute;top:16px;right:16px;width:40px;height:40px;border:0;border-radius:50%;background:rgba(255,255,255,.12);color:#fff;font-size:22px;cursor:pointer}' +
      '}' +
      '@media (max-width:899px){.ctl-tx2{display:none}}' +
      '@media (max-width:640px){.ctl-sheet{height:72vh;height:72dvh}.ctl-body{flex-direction:column;gap:6px}.ctl-es{flex:none;flex-direction:row;align-items:flex-start;width:100%}.ctl-es img{width:40px;height:40px}.ctl-es .ctl-col{flex:1;min-width:0;display:flex;flex-direction:column;gap:4px;align-items:flex-start}.ctl-bub{font-size:13px;padding:6px 9px}.ctl-ls{height:28px}.ctl-nav .ar{display:none}}' +
      '@media (min-width:641px){.ctl-es .ctl-col{display:flex;flex-direction:column;gap:8px;align-items:flex-start}}' +
      '@media (hover:hover) and (pointer:fine){.ctl-lip,.ctl-lip2,.ctl-tabs button,.ctl-nav .ar,.ctl-x,.ctl-ls,.ctl-go,.ctl-bar button,.ctl-igb button,.ctl-gbtn button{transition:translate .15s,box-shadow .15s,filter .15s,background-color .15s,color .15s}.ctl-lip:hover{box-shadow:0 -8px 26px rgba(0,0,0,.32),0 0 0 2px rgba(245,165,36,.7);filter:brightness(1.12)}.ctl-lip2:hover{filter:brightness(1.08)}.ctl-tabs button:hover,.ctl-nav .ar:hover,.ctl-x:hover,.ctl-ls:hover,.ctl-go:hover,.ctl-gbtn button:hover{translate:0 -1px;box-shadow:0 6px 16px rgba(0,0,0,.25),0 0 0 2px rgba(245,165,36,.6)}.ctl-bar button:hover,.ctl-igb button:hover{background:rgba(0,0,0,.05)}}' +
      '@media (prefers-reduced-motion:reduce){.ctl-tabs button:hover,.ctl-nav .ar:hover,.ctl-x:hover,.ctl-ls:hover,.ctl-go:hover,.ctl-gbtn button:hover{translate:none!important}.ctl-lip,.ctl-back,.ctl-sheet,.ctl-take,.ctl-toast{transition:none!important}.ctl-bub .cur{animation:none}}';
    D.head.appendChild(s);
  }

  function mk(tag, cls, html) { var n = D.createElement(tag); if (cls) n.className = cls; if (html != null) n.innerHTML = html; return n; }
  function show(n, disp) { n.style.setProperty('display', disp || 'block', 'important'); }
  var nodes = [];
  function put(n) { D.body.appendChild(n); nodes.push(n); return n; }

  /* ---------- build target and QR link ---------- */
  function buildHref() {
    if (INFRAME) { var a = D.querySelector('.pvbar a'); if (a) return a.getAttribute('href'); var s = W.location.search.replace(/[?&]view=preview/, '').replace(/^[?&]+/, ''); return '/free/build/' + (s ? '?' + s : ''); }
    var keep = new URLSearchParams(); ['c', 'set', 'fn', 'ln', 'ph', 'city', 'st', 'lic'].forEach(function (k) { if (Q.get(k)) keep.set(k, Q.get(k)); });
    var s2 = keep.toString(); return '/free/build/' + (s2 ? '?' + s2 : '');
  }
  function qrHref() { return W.location.href; }
  function loadQR(cb) {
    if (W.qrcode) return cb();
    var s = D.createElement('script'); s.src = '/vendor/qrcode.js'; s.onload = cb; s.onerror = function () {}; D.head.appendChild(s);
  }

  /* ---------- lip ---------- */
  var lip, back, sheet, take, toastT, spoke;
  function makeLip() {
    css();
    lip = put(mk('button', 'ctl-lip', '<span>Every page comes with 3 posts. See them</span><i aria-hidden="true">&#8593;</i>'));
    lip.type = 'button'; lip.setAttribute('aria-label', 'Every page comes with 3 posts. See them'); show(lip, 'flex');
    lip.addEventListener('click', openSheet);
  }
  function cardUp() { return !!document.querySelector('.cth-wp,.cth-pfr'); }
  try { new MutationObserver(function () { if (!lip) return; if (cardUp()) { if (lip.style.display !== 'none') { lip.style.setProperty('display', 'none', 'important'); lip.setAttribute('data-ch', '1'); } } else if (lip.getAttribute('data-ch')) { lip.removeAttribute('data-ch'); lip.style.setProperty('display', 'flex', 'important'); } }).observe(document.body, { childList: true, subtree: true }); } catch (e) {}
  function lipOn(on) { if (!lip) return; if (on) { lip.style.setProperty('display', cardUp() ? 'none' : 'flex', 'important'); requestAnimationFrame(function () { requestAnimationFrame(function () { lip.classList.add('on'); }); }); } else { lip.classList.remove('on'); } }

  /* ---------- sheet ---------- */
  function openSheet() {
    if (sheet) { if (sheet._moving) sheet._moving(); sheet.style.setProperty('display', 'flex', 'important'); back.style.setProperty('display', 'block', 'important'); requestAnimationFrame(function () { back.classList.add('on'); sheet.classList.add('on'); }); lipOn(false); lock(true); return; }
    var d = pageData(), p = posts(d);
    back = put(mk('div', 'ctl-back')); show(back);
    back.addEventListener('click', closeSheet);
    sheet = put(mk('div', 'ctl-sheet')); sheet.setAttribute('role', 'dialog'); sheet.setAttribute('aria-modal', 'true'); sheet.setAttribute('aria-label', 'Your 3 posts for this page'); show(sheet, 'flex');
    var fbT = esc(p.fb), igT = esc(p.ig).replace(/(#\w+)/g, '<span class="tg">$1</span>');
    var domain = 'claimtract.app';
    sheet.innerHTML =
      '<div class="ctl-hd"><b>This page comes with <em>3 posts</em></b><button type="button" class="ctl-x" aria-label="Close">&times;</button></div>' +
      '<div class="ctl-body">' +
        '<div class="ctl-es"><img src="/assets/toon/esther-head.jpg" alt="Esther"><div class="ctl-col"><div class="ctl-bub" aria-live="polite"><span class="t"></span><span class="cur"></span></div><button type="button" class="ctl-ls">&#9654; Listen</button></div></div>' +
        '<div class="ctl-car">' +
          '<div class="ctl-tabs" role="tablist"><button type="button" role="tab" aria-selected="true" data-i="0">Facebook</button><button type="button" role="tab" aria-selected="false" data-i="1">Instagram</button><button type="button" role="tab" aria-selected="false" data-i="2">Google<span class="gb"> Business</span></button><button type="button" role="tab" aria-selected="false" data-i="3" class="ap">The app</button></div>' +
          '<div class="ctl-tw"><div class="ctl-wm" aria-hidden="true"><span>SAMPLE</span></div><div class="ctl-trk">' +
            /* Facebook */
            '<div class="ctl-sl" data-k="fb"><div class="ctl-p ctl-fb"><div class="ctl-pk"><span class="gl" style="background:#1877F2">f</span>Facebook post, ready to go</div>' +
              '<div class="ctl-pw"><span class="ctl-av">' + esc(d.ini) + '</span><div><b>' + esc(d.name) + '</b><small>Just now &middot; &#127760;</small></div></div>' +
              '<div class="ctl-tx">' + fbT + '</div>' +
              '<div class="ctl-lk"><img src="' + esc(d.img) + '" alt=""><div><small>' + domain + '</small><b>' + esc(d.title) + '</b></div></div>' +
              '<div class="ctl-bar"><button type="button" data-t="like">&#128077; Like</button><button type="button" data-t="toast">&#128172; Comment</button><button type="button" data-t="toast">&#8599; Share</button></div></div></div>' +
            /* Instagram */
            '<div class="ctl-sl" data-k="ig"><div class="ctl-p ctl-ig"><div class="ctl-pk"><span class="gl" style="background:linear-gradient(45deg,#F58529,#DD2A7B,#8134AF)">ig</span>Instagram post, ready to go</div>' +
              '<div class="ctl-pw"><span class="ctl-av">' + esc(d.ini) + '</span><div><b>' + esc(d.handle) + '</b><small>' + esc(d.city) + ', ' + esc(d.st) + '</small></div></div>' +
              '<img class="ctl-sq" src="' + esc(d.img) + '" alt="">' +
              '<div class="ctl-igb"><button type="button" data-t="heart" aria-label="Like">&#9825;</button><button type="button" data-t="toast" aria-label="Comment">&#128172;</button><button type="button" data-t="toast" aria-label="Send">&#10148;</button><span class="sp"></span></div>' +
              '<div class="ctl-tx"><b>' + esc(d.handle) + '</b>' + igT + '</div></div></div>' +
            /* Google Business Profile */
            '<div class="ctl-sl" data-k="g"><div class="ctl-p ctl-g"><div class="ctl-pk"><span class="gl" style="background:#34A853">G</span>Google Business post, ready to go</div>' +
              '<div class="ctl-pw"><span class="ctl-av">' + esc(d.ini) + '</span><div><b>' + esc(d.name) + ', Public Adjuster</b><small>' + esc(d.city) + ', ' + esc(d.st) + ' &middot; Just now</small></div></div>' +
              '<span class="ctl-gup">Update</span>' +
              '<img class="ctl-gimg" src="' + esc(d.img) + '" alt="">' +
              '<div class="ctl-tx" style="padding-top:8px">' + esc(p.g) + '</div>' +
              '<div class="ctl-gbtn"><button type="button" data-t="learn">Learn more</button></div></div></div>' +
            /* the app: the last slide is the star (Ezekiel Dec 9) */
            '<div class="ctl-sl" data-k="app"><div class="ctl-as"><img src="/assets/brand/icon-192.png" alt="" width="64" height="64"><small>FOR YOU, THE ADJUSTER</small><h3>These posts write themselves. The app does it.</h3><p>You talk into your phone. The app turns it into pages like this one and the posts that bring homeowners to them.</p><button type="button" class="ctl-asb" data-t="app">See the app that gets you found</button></div></div>' +
          '</div></div>' +
          '<div class="ctl-nav"><button type="button" class="ar" data-d="-1" aria-label="Previous post">&#8249;</button><div class="ctl-dots"><i class="on"></i><i></i><i></i><i></i></div><button type="button" class="ar" data-d="1" aria-label="Next post">&#8250;</button></div>' +
        '</div>' +
      '</div>' +
      '<div class="ctl-toast">Sample. In your app, this goes out with one tap.</div>' +
      '<button type="button" class="ctl-pv" aria-label="Open the ClaimTract app"><span class="ctl-ph"><span class="ctl-scr"><img src="/assets/brand/ct-emblem-dark-sm.png" alt="" width="240" height="181"><img class="wm" src="/assets/brand/ct-word-dark.png" alt="ClaimTract" width="600" height="127"></span></span></button>' +
      '<button type="button" class="ctl-lip2"><span>You talk about the claim. The app writes about it. See how.</span><i aria-hidden="true">&#8594;</i></button>';

    var trk = sheet.querySelector('.ctl-trk'), tabs = sheet.querySelectorAll('.ctl-tabs button'), dots = sheet.querySelectorAll('.ctl-dots i'), cur = 0;
    function go(i) { i = Math.max(0, Math.min(3, i)); trk.scrollTo({ left: i * (trk.clientWidth + 10), behavior: RM ? 'auto' : 'smooth' }); mark(i); }
    function mark(i) { cur = i; for (var k = 0; k < 4; k++) { tabs[k].setAttribute('aria-selected', String(k === i)); dots[k].className = k === i ? 'on' : ''; } sheet.setAttribute('data-cur', ['fb', 'ig', 'g', 'app'][i]); if (i === 3) feStop(); }
    trk.addEventListener('scroll', function () { var i = Math.round(trk.scrollLeft / (trk.clientWidth + 10)); if (i !== cur) mark(i); }, { passive: true });
    tabs.forEach(function (b) { b.addEventListener('click', function () { go(+b.dataset.i); }); });
    sheet.querySelectorAll('.ctl-nav .ar').forEach(function (b) { b.addEventListener('click', function () { go(cur + (+b.dataset.d)); }); });
    mark(0);
    sheet.querySelector('.ctl-x').addEventListener('click', closeSheet);
    sheet.querySelector('.ctl-lip2').addEventListener('click', openTake);
    sheet.querySelector('.ctl-pv').addEventListener('click', openTake);
    /* hide in motion, show at rest (about 0.9 s of stillness) */
    var mvT = 0;
    function moving() { sheet.classList.add('mv'); clearTimeout(mvT); mvT = setTimeout(function () { sheet.classList.remove('mv'); }, 900); }
    sheet.addEventListener('scroll', moving, { capture: true, passive: true });
    sheet.addEventListener('wheel', moving, { passive: true });
    sheet.addEventListener('touchmove', moving, { passive: true });
    tabs.forEach(function (b) { b.addEventListener('click', moving); });
    sheet._moving = moving; moving();
    var toast = sheet.querySelector('.ctl-toast');
    sheet.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('[data-t]'); if (!b) return;
      var t = b.dataset.t;
      if (t === 'app') { openTake(); return; }
      if (t === 'like') { b.classList.toggle('on'); return; }
      if (t === 'heart') { b.classList.toggle('on'); b.innerHTML = b.classList.contains('on') ? '&#9829;' : '&#9825;'; return; }
      if (t === 'learn') { closeSheet(); try { window.scrollTo({ top: 0, behavior: RM ? 'auto' : 'smooth' }); } catch (x) {} return; }
      toast.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(function () { toast.classList.remove('on'); }, 1800);
    });
    var ls = sheet.querySelector('.ctl-ls');
    ls.addEventListener('click', function () {
      var ss = W.speechSynthesis; if (!ss) return;
      if (ss.speaking) { ss.cancel(); ls.innerHTML = '&#9654; Listen'; return; }
      var u = new W.SpeechSynthesisUtterance(ESTHER_LINE); u.rate = 1; u.onend = u.onerror = function () { ls.innerHTML = '&#9654; Listen'; };
      ls.innerHTML = '&#9632; Stop'; ss.speak(u);
    });
    D.addEventListener('keydown', onKey);
    requestAnimationFrame(function () { requestAnimationFrame(function () { back.classList.add('on'); sheet.classList.add('on'); }); });
    lipOn(false); lock(true);
    typeLine(sheet.querySelector('.ctl-bub .t'), sheet.querySelector('.ctl-bub .cur'));
    floatEsther(sheet);
  }
  /* Floating Esther (HumanBot clip, keyed live): she stands beside the posts, says the line once, then leaves.
     Until her clip exists (esther-hb.json key posts_sheet) the bubble above stays. While she talks, Ezekiel's avatar steps aside. */
  var fe = null, feDone = false;
  function avOff() { try { return localStorage.getItem('ct_exp_off') === '1' || localStorage.getItem('ct_xp') === '0'; } catch (e) { return false; } }
  function feStop() { if (!fe) return; try { fe.pl && fe.pl.stop(); } catch (e) {} var el = fe.el; fe = null; el.style.opacity = '0'; el.style.transform = 'translateY(14px)'; setTimeout(function () { try { el.remove(); } catch (e) {} }, 450); try { D.documentElement.classList.remove('ct-esther-talk'); document.documentElement.classList.remove('ct-esther-talk'); } catch (e) {} }
  function floatEsther(sh) {
    if (feDone || fe || avOff()) return;
    var C1 = '/assets/esther/posts-1.mp4', C2 = '/assets/esther/posts-2.mp4', VO = '/assets/esther/posts-voice-v2.mp3';
    var TT = window.ctEstherToast, TS = TT && (TT.lookup(C1) || TT.lookup(VO));
    if (TS) { feDone = true; TT.play({ audio: TS.audio, vtt: TS.vtt, title: TS.title || 'Your posts', host: D.body }); return; }
    W.fetch(C1, { method: 'HEAD' }).then(function (r) { if (!r.ok) throw 0; return W.fetch(VO, { method: 'HEAD' }).then(function (a) { return a.ok; }); }).then(function (hasVo) {
      if (!sh.classList.contains('on') || feDone) return;
      feDone = true;
      var es = sh.querySelector('.ctl-es');
      var wide = W.innerWidth >= 900;
      var el = D.createElement('div'); el.className = 'ctl-fe';
      el.style.cssText = 'position:fixed;z-index:2147483600;bottom:0;' + (wide ? 'left:max(0px,calc(50% - 700px));width:420px;height:62vh;' : 'left:-10vw;width:70vw;max-width:380px;height:44vh;') + 'pointer-events:auto;transition:opacity .45s,transform .45s;opacity:0;transform:translateY(14px)';
      var cv = D.createElement('canvas'); cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;object-fit:contain';
      var x = D.createElement('button'); x.type = 'button'; x.setAttribute('aria-label', 'Close Esther'); x.textContent = '\u00d7';
      x.style.cssText = 'position:absolute;top:2px;right:18%;z-index:2;width:40px;height:40px;border:0;border-radius:50%;background:rgba(0,0,0,.55);color:#fff;font:700 20px/40px Inter,sans-serif;cursor:pointer';
      el.appendChild(cv); el.appendChild(x); D.body.appendChild(el);
      var cx = cv.getContext('2d', { willReadFrequently: true });
      var v = D.createElement('video'); v.muted = true; v.playsInline = true; v.setAttribute('playsinline', ''); v.preload = 'auto'; v.src = C1;
      var au = hasVo ? new W.Audio(VO) : null;
      var raf = 0, clip = 1, vEnd = false, aEnd = !au;
      fe = { el: el, pl: { stop: function () { W.cancelAnimationFrame(raf); try { v.pause(); } catch (e) {} try { au && au.pause(); } catch (e) {} } } };
      if (es && hasVo) es.style.setProperty('display', 'none', 'important');
      D.documentElement.classList.add('ct-esther-talk'); document.documentElement.classList.add('ct-esther-talk');
      function draw() {
        raf = W.requestAnimationFrame(draw);
        if (v.readyState < 2 || !v.videoWidth) return;
        var vw = v.videoWidth, vh = v.videoHeight;
        /* crop to her: the middle 60% of the frame (room for her arms), full height */
        var sx = Math.round(vw * 0.20), sw = Math.round(vw * 0.60);
        if (cv.width !== sw) { cv.width = sw; cv.height = vh; }
        cx.drawImage(v, sx, 0, sw, vh, 0, 0, sw, vh);
        var d = cx.getImageData(0, 0, sw, vh), p = d.data;
        for (var k = 0; k < p.length; k += 4) {
          var r = p[k], g = p[k + 1], b = p[k + 2], m = g - (r > b ? r : b);
          if (m > 40) p[k + 3] = 0;
          else if (m > 12) { p[k + 3] = Math.round(255 * (40 - m) / 28); p[k + 1] = r > b ? r : b; }
          else if (m > 0) p[k + 1] = (r > b ? r : b) + (m >> 1);
        }
        cx.putImageData(d, 0, 0);
      }
      function done() { if (vEnd && aEnd) setTimeout(feStop, 400); }
      v.addEventListener('ended', function () { if (clip === 1) { clip = 2; v.src = C2; v.play().catch(function () {}); } else { vEnd = true; done(); } });
      if (au) au.addEventListener('ended', function () { aEnd = true; done(); });
      try { W.speechSynthesis && hasVo && W.speechSynthesis.cancel(); } catch (e) {}
      requestAnimationFrame(function () { el.style.opacity = '1'; el.style.transform = 'none'; });
      v.play().catch(function () {}); if (au) au.play().catch(function () { aEnd = true; });
      draw();
      x.addEventListener('click', feStop);
    }).catch(function () {});
  }
  function typeLine(el, cur) {
    if (spoke) { el.textContent = ESTHER_LINE; cur.style.display = 'none'; return; }
    spoke = 1;
    if (RM) { el.textContent = ESTHER_LINE; cur.style.display = 'none'; return; }
    var i = 0; (function step() { i += 2; el.textContent = ESTHER_LINE.slice(0, i); if (i < ESTHER_LINE.length) setTimeout(step, 22); else cur.style.display = 'none'; })();
  }
  function closeSheet() {
    if (!sheet) return;
    back.classList.remove('on'); sheet.classList.remove('on');
    try { W.speechSynthesis && W.speechSynthesis.cancel(); } catch (e) {}
    feStop();
    setTimeout(function () { if (!sheet.classList.contains('on')) { sheet.style.setProperty('display', 'none', 'important'); back.style.setProperty('display', 'none', 'important'); } }, RM ? 0 : 400);
    lock(false); lipOn(true);
  }
  function onKey(e) { if (e.key !== 'Escape') return; if (take) closeTake(); else if (sheet && sheet.classList.contains('on')) closeSheet(); }
  var was = null;
  function lock(on) { var h = D.documentElement; if (on) { if (was === null) was = h.style.overflow; h.style.overflow = 'hidden'; } else if (was !== null && !take) { h.style.overflow = was; was = null; } }

  /* ---------- takeover: the real app, full screen ---------- */
  /* Every "see the app" entry (Ezekiel Dec 9): logo beat, then Sophia's two lines, then the app with "Two ways in".
     Phones and tablets: "Add to Home Screen" (the app at its own address with app=1, so ct-install.js shows its sheet
     and a save gives them the app, not this sample page). Laptop or desktop: the QR. Skip and × on every step. */
  function isPhone() { try { return Math.min(W.screen.width, W.screen.height) < 760 && ('ontouchstart' in W || W.navigator.maxTouchPoints > 0); } catch (e) { return false; } }
  function canAdd() { try { return isPhone() || (W.matchMedia('(pointer:coarse)').matches && !W.matchMedia('(pointer:fine)').matches); } catch (e) { return false; } }
  function appHref() {
    var t = new URLSearchParams(), top = new URLSearchParams(W.location.search);
    t.set('app', '1'); t.set('demo', '1');
    ['c', 'set', 'fn', 'ln', 'ph', 'city', 'st', 'lic', 'ref', 'src'].forEach(function (k) { var v = top.get(k) || Q.get(k); if (v) t.set(k, v); });
    return '/free/app/?' + t.toString();
  }
  function deskApp() { var c = new URLSearchParams(W.location.search).get('c') || Q.get('c'); return APP_URL + (c && /^[A-Za-z0-9_-]{6,40}$/.test(c) ? '&c=' + encodeURIComponent(c) : ''); }
  function skipAppSplash() { try { W.localStorage.setItem('ct_skip_spl', String(Date.now())); } catch (e) {} }

  /* The app's own welcome runs inside the frame, the way it does for every adjuster (Ezekiel Dec 9 correction): its logo,
     then Sophia's short welcome, then Sophia counting down everything that's included (ct-genie.js + ct-wall.js), then the app.
     "Skip intro" sits over the frame while the logo plays (Sophia's part has her own Skip), and × closes at every step. */
  function openTake() {
    if (take) return;
    if (lip) lip.style.setProperty('display', 'none', 'important');
    if (sheet) sheet.style.setProperty('visibility', 'hidden');
    try { W.speechSynthesis && W.speechSynthesis.cancel(); } catch (e) {}
    feStop();
    D.documentElement.style.overflow = 'hidden';
    showApp();
  }
  function watchIntro(fr, sk) {
    var n = 0, iv = setInterval(function () {
      n++;
      if (!take || n > 240) { clearInterval(iv); return; }
      var w = null, d = null; try { w = fr.contentWindow; d = w.document; } catch (e) { clearInterval(iv); return; }
      var sp = d && d.getElementById('spl'), on = !!(sp && !sp.classList.contains('off'));
      sk.hidden = !on;
      if (n > 20 && !on && !d.getElementById('sgx') && sp) { sk.hidden = true; }
    }, 250);
    sk.addEventListener('click', function () {
      try { var w = fr.contentWindow; w.__ctTapped = 1; var tg = w.document.getElementById('tapgo'); if (tg) tg.click(); else if (w.ctSplashEnd) w.ctSplashEnd(); } catch (e) {}
      sk.hidden = true;
    });
  }
  function showApp() {
    if (take) return;
    var add = canAdd(), href = buildHref();
    take = put(mk('div', 'ctl-take')); take.setAttribute('role', 'dialog'); take.setAttribute('aria-modal', 'true'); take.setAttribute('aria-label', 'The ClaimTract app'); show(take, 'flex');
    var way1 = add
      ? '<div class="ctl-way"><b>1. Put the app on your phone</b><p>Add it to your Home Screen. It opens like any app, and you finish setting up your site there.</p><a class="ctl-go ctl-add" href="' + esc(appHref()) + '" target="_top">Add to Home Screen</a></div>'
      : '<div class="ctl-way"><b>1. Put the app on your phone</b><p>Scan this with your phone camera. Your site and the app open there, and you finish setting up your site on your phone.</p><div class="ctl-qr" aria-label="QR code that opens this on your phone"></div></div>';
    take.innerHTML =
      '<div class="ctl-tb"><button type="button" class="ctl-x" aria-label="Close the app">&times;</button>' +
        (add ? '<a class="ctl-go ctl-g2 ctl-add" href="' + esc(appHref()) + '" target="_top">Add to Home Screen</a>'
             : '<button type="button" class="ctl-go ctl-g2 ctl-qb" aria-expanded="false">Put it on my phone</button>') +
        '<a class="ctl-go" href="' + esc(href) + '" target="_top">Build my system</a></div>' +
      (add ? '' : '<div class="ctl-qpop" hidden><div class="ctl-qr ctl-qr2" aria-label="QR code that opens this on your phone"></div><p>Scan with your phone camera.</p></div>') +
      '<div class="ctl-stage"><div class="ctl-appw"><button type="button" class="ctl-skip" hidden>Skip intro</button><iframe class="ctl-app" src="' + esc(deskApp()) + '" title="The ClaimTract app" allow="autoplay; microphone; clipboard-write; fullscreen"></iframe></div>' +
        '<div class="ctl-ways"><h2>Two ways in</h2>' + way1 +
          '<div class="ctl-way"><b>2. Keep going right here</b><p>Build your system now, on this screen.</p><a class="ctl-go" href="' + esc(href) + '" target="_top">Build my system</a></div>' +
        '</div></div>' +
      '<button type="button" class="ctl-tx2" aria-label="Close the app">&times;</button>';
    D.removeEventListener('keydown', onKey); D.addEventListener('keydown', onKey);
    take.querySelectorAll('.ctl-x,.ctl-tx2').forEach(function (b) { b.addEventListener('click', closeTake); });
    take.querySelectorAll('.ctl-add').forEach(function (a) { a.addEventListener('click', skipAppSplash); });
    watchIntro(take.querySelector('.ctl-app'), take.querySelector('.ctl-skip'));
    var qb = take.querySelector('.ctl-qb'), qp = take.querySelector('.ctl-qpop');
    if (qb && qp) qb.addEventListener('click', function () { qp.hidden = !qp.hidden; qb.setAttribute('aria-expanded', String(!qp.hidden)); });
    if (!add) loadQR(function () { try { var q = W.qrcode(0, 'M'); q.addData(qrHref()); q.make(); if (!take) return; take.querySelectorAll('.ctl-qr').forEach(function (box) { box.innerHTML = q.createSvgTag({ cellSize: 4, margin: 0 }); }); } catch (e) {} });
    requestAnimationFrame(function () { requestAnimationFrame(function () { take && take.classList.add('on'); }); });
  }
  function closeTake() {
    if (!take) return;
    var t = take; take = null; t.classList.remove('on');
    setTimeout(function () { t.remove(); }, RM ? 0 : 300);
    if (sheet) sheet.style.removeProperty('visibility');
    if (lip) lip.style.setProperty('display', cardUp() ? 'none' : 'flex', 'important');
    if (!(sheet && sheet.classList.contains('on'))) { D.documentElement.style.overflow = was !== null ? was : ''; was = null; }
  }

  /* ---------- the big adjuster block, below the article (sample pages only, Ezekiel Dec 9: "the app is the star of the show")
     Dec 9 (founder): the page's related articles live INSIDE the block as a swipeable row, and a tiny real phone peeks from its lower-right corner ---------- */
  function starBlock() {
    if (document.querySelector('.ctl-star')) return;
    /* where it goes: before the homeowner guides on the pillar page, right after the article on answer pages */
    var gds = document.querySelector('.sec.gds'), art = gds ? null : document.querySelector('.sec.ans-art'), tn = (gds || art) ? null : document.querySelector('.sec .tn');
    var sec = art || (tn && tn.closest('.sec')); if (!gds && !sec) return;
    if (!document.getElementById('ctl-star-css')) {
      var s = document.createElement('style'); s.id = 'ctl-star-css';
      s.textContent = '.ctl-star{margin:8px auto 4px;padding:0 16px;max-width:1072px;box-sizing:border-box}.ctl-star *{box-sizing:border-box}' +
        '.ctl-star .ctl-sc{position:relative;overflow:hidden;display:grid;grid-template-columns:72px minmax(0,1fr);column-gap:16px;row-gap:12px;align-items:center;padding:16px 18px;border:1.5px solid rgba(245,165,36,.6);border-radius:18px;background:radial-gradient(120% 90% at 100% 100%,#1d2430 0%,#14161A 55%);color:#fff;font-family:Inter,system-ui,sans-serif;box-shadow:0 14px 40px rgba(0,0,0,.18)}' +
        '.ctl-star .ctl-lg{width:72px;height:72px;border-radius:17px;flex:none}' +
        '.ctl-star .ctl-st{min-width:0;display:flex;flex-direction:column;gap:5px}' +
        '.ctl-star small{font:800 13px Inter,sans-serif;letter-spacing:.08em;color:#F5A524}' +
        '.ctl-star h2{margin:0;font:900 clamp(19px,2.6vw,26px)/1.15 Inter,sans-serif;color:#fff}' +
        '.ctl-star .ctl-st p{margin:0;font-size:14px;line-height:1.45;color:#cfd3da;max-width:620px}' +
        '.ctl-star .ctl-cta{align-self:flex-start;width:auto;height:40px;min-height:40px;padding:0 16px;margin-top:4px;border:0;border-radius:10px;background:#F5A524;color:#17212B;font:700 14px Inter,sans-serif;cursor:pointer;box-shadow:0 4px 12px rgba(245,165,36,.25)}' +
        '.ctl-star .ctl-cta:hover{filter:brightness(1.06)}.ctl-star .ctl-cta:focus-visible{outline:3px solid #fff;outline-offset:2px}' +
        /* related articles row: leaves the lower-right corner to the phone */
        '.ctl-star .ctl-rel{grid-column:1/-1;min-width:0;margin-right:118px;scroll-margin-top:90px}' +
        '.ctl-star .ctl-rh{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:0 0 8px}' +
        '.ctl-star .ctl-rh small{font-size:12px;color:#9aa3af}' +
        '.ctl-star .ctl-ra{display:none;gap:6px}' +
        '.ctl-star .ctl-ra button{width:32px;height:32px;padding:0;border:1px solid rgba(255,255,255,.18);border-radius:50%;background:rgba(255,255,255,.06);color:#fff;font:700 17px/1 Inter,sans-serif;cursor:pointer}' +
        '.ctl-star .ctl-ra button:hover{background:rgba(255,255,255,.14)}.ctl-star .ctl-ra button:disabled{opacity:.3;cursor:default}.ctl-star .ctl-ra button:focus-visible{outline:2px solid #F5A524;outline-offset:2px}' +
        '@media (hover:hover) and (pointer:fine) and (min-width:641px){.ctl-star .ctl-ra{display:flex}}' +
        '.ctl-star .ctl-rt{display:flex;gap:10px;overflow-x:auto;overflow-y:hidden;scroll-snap-type:x mandatory;-webkit-overflow-scrolling:touch;overscroll-behavior-x:contain;scrollbar-width:none;padding:2px 0 4px;margin:0;list-style:none}' +
        '.ctl-star .ctl-rt::-webkit-scrollbar{display:none}' +
        '.ctl-star .ctl-rc{flex:0 0 176px;scroll-snap-align:start;display:flex;flex-direction:column;border-radius:12px;overflow:hidden;background:#1f242c;border:1px solid rgba(255,255,255,.08);color:#fff;text-decoration:none;transition:border-color .2s}' +
        '.ctl-star .ctl-rc:hover{border-color:rgba(245,165,36,.6)}.ctl-star .ctl-rc:focus-visible{outline:2px solid #F5A524;outline-offset:2px}' +
        '.ctl-star .ctl-ri{display:block;aspect-ratio:16/9;background:#2a2f38 url(/assets/brand/ct-mark-dark.png) center/26% auto no-repeat}' +
        '.ctl-star .ctl-ri.ok{background-size:cover;background-position:center}' +
        '.ctl-star .ctl-rc b{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden;margin:8px 10px 10px;font:700 13.5px/1.3 Inter,sans-serif;min-height:2.6em}' +
        /* the tiny phone: the same dark bezel, notch and logo screen as the corner phone */
        '.ctl-star .ctl-sp{position:absolute;z-index:1;right:-12px;bottom:-58px;width:88px;height:186px;padding:0;border:0;background:none;cursor:pointer;-webkit-tap-highlight-color:transparent;transform:rotate(-14deg);transform-origin:50% 100%}' +
        '.ctl-star .ctl-sp .ctl-ph{position:absolute;inset:0;display:block;border-radius:20px;padding:4px;background:linear-gradient(145deg,#4a5563,#1b2027 45%,#0b0d10);box-shadow:0 0 0 1px rgba(255,255,255,.14),0 12px 28px rgba(0,0,0,.6);animation:ctlBob 4.5s ease-in-out infinite}' +
        '.ctl-star .ctl-sp .ctl-ph:before{content:"";position:absolute;right:-2px;top:22%;width:2px;height:16%;border-radius:0 2px 2px 0;background:#3a4350}.ctl-star .ctl-sp .ctl-ph:after{content:"";position:absolute;left:-2px;top:18%;width:2px;height:9%;border-radius:2px 0 0 2px;background:#3a4350}' +
        '.ctl-star .ctl-sp .ctl-scr{position:relative;width:100%;height:100%;border-radius:16px;overflow:hidden;background:radial-gradient(120% 70% at 50% 45%,#1a2230,#0d1117 70%);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px}' +
        '.ctl-star .ctl-sp .ctl-scr:before{content:"";position:absolute;top:5px;left:50%;width:30%;height:8px;margin-left:-15%;border-radius:5px;background:#000;box-shadow:inset 0 0 0 1px rgba(255,255,255,.06)}' +
        '.ctl-star .ctl-sp .ctl-scr:after{content:"";position:absolute;inset:0;background:linear-gradient(115deg,rgba(255,255,255,.2) 0%,rgba(255,255,255,.05) 28%,transparent 42%);pointer-events:none}' +
        '.ctl-star .ctl-sp .ctl-scr img{display:block;width:52%;height:auto;border-radius:0}.ctl-star .ctl-sp .ctl-scr img.wm{width:76%}' +
        '.ctl-star .ctl-sp:hover .ctl-ph{box-shadow:0 0 0 1px rgba(245,165,36,.7),0 12px 28px rgba(0,0,0,.6)}.ctl-star .ctl-sp:focus-visible{outline:none}.ctl-star .ctl-sp:focus-visible .ctl-ph{box-shadow:0 0 0 2px #F5A524}' +
        '@keyframes ctlBob{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}' +
        '@media (prefers-reduced-motion:reduce){.ctl-star .ctl-sp .ctl-ph{animation:none}}' +
        /* the old lists below: the related articles now live in the block, so they don't show twice */
        '.ctl-hid{position:absolute!important;width:1px!important;height:1px!important;margin:0!important;padding:0!important;overflow:hidden!important;clip-path:inset(50%)!important;opacity:0!important;pointer-events:none!important}' +
        /* floating pieces (side tab, Esther, the homeowner tool rail) step aside only while they would sit on the block's button, phone or cards */
        'html.ctl-dg-tab .cts-tab,html.ctl-dg-fab .ctw-fab,html.ctl-dg-rail .cth-rail{opacity:0!important;pointer-events:none!important;transition:opacity .2s!important}html.ctl-dg-rail .cth-rail *{pointer-events:none!important}html.ctl-dg-qr .cth-qrr{opacity:0!important;pointer-events:none!important;transition:opacity .2s!important}' +
        '@media (max-width:640px){.ctl-star{padding:0 12px}.ctl-star .ctl-sc{grid-template-columns:minmax(0,1fr);row-gap:10px;padding:14px 14px 70px}.ctl-star .ctl-lg{width:44px;height:44px;border-radius:11px}.ctl-star .ctl-st{gap:5px}.ctl-star .ctl-cta{align-self:flex-start;width:auto}' +
          '.ctl-star .ctl-rel{margin:0 -16px}.ctl-star .ctl-rh{padding:0 16px}.ctl-star .ctl-rt{padding:2px 16px 4px;scroll-padding:0 16px}.ctl-star .ctl-rc{flex-basis:156px}' +
          '.ctl-star .ctl-sp{right:14px;bottom:-60px;width:58px;height:124px}.ctl-star .ctl-sp .ctl-ph{border-radius:14px;padding:3px}.ctl-star .ctl-sp .ctl-scr{border-radius:11px;gap:4px}.ctl-star .ctl-sp .ctl-scr:before{top:4px;height:6px}}';
      document.head.appendChild(s);
    }
    var b = document.createElement('div'); b.className = 'ctl-star';
    b.innerHTML = '<div class="ctl-sc"><img class="ctl-lg" src="/assets/brand/icon-192.png" alt="" width="96" height="96"><div class="ctl-st"><small>FOR YOU, THE ADJUSTER</small><h2>These pages wrote themselves from claims.</h2><p>You talk about the claim. The app writes the pages and the posts that bring homeowners to them.</p><button type="button" class="ctl-cta">See the app that runs it</button></div>' +
      '<button type="button" class="ctl-sp" aria-label="Open the ClaimTract app"><span class="ctl-ph"><span class="ctl-scr"><img src="/assets/brand/ct-emblem-dark-sm.png" alt="" width="240" height="181"><img class="wm" src="/assets/brand/ct-word-dark.png" alt="ClaimTract" width="600" height="127"></span></span></button></div>';
    b.querySelector('.ctl-cta').addEventListener('click', function () { openTake(); });
    b.querySelector('.ctl-sp').addEventListener('click', function () { openTake(); });
    if (gds) gds.parentNode.insertBefore(b, gds); else sec.parentNode.insertBefore(b, sec.nextSibling);
    try { relRow(b.querySelector('.ctl-sc'), gds); } catch (e) {}
    try { dodge(b); } catch (e) {}
  }

  /* keep the floating pieces off the block's button, phone and cards (founder Dec 9) */
  function dodge(b) {
    var FL = [['tab', '.cts-tab'], ['fab', '.ctw-fab'], ['rail', '.cth-rail'], ['qr', '.cth-qrr.cth-on']], inV = false, q = 0, H = D.documentElement;
    function hit(r, s) { return !(r.right <= s.left || s.right <= r.left || r.bottom <= s.top || s.bottom <= r.top); }
    function chk() {
      q = 0;
      var tg = inV ? [].slice.call(b.querySelectorAll('.ctl-cta,.ctl-sp,.ctl-rc,.ctl-ra')) : [], sc = b.querySelector('.ctl-sc').getBoundingClientRect();
      var rs = tg.map(function (x) { var r = x.getBoundingClientRect(); if (x.classList.contains('ctl-sp') || x.classList.contains('ctl-rc')) r = { left: Math.max(r.left, sc.left), right: Math.min(r.right, sc.right), top: Math.max(r.top, sc.top), bottom: Math.min(r.bottom, sc.bottom) }; return r; })
        .filter(function (r) { return r.right > r.left && r.bottom > r.top; });
      FL.forEach(function (f) {
        var el = D.querySelector(f[1]), on = false;
        if (el && rs.length) { var r = el.getBoundingClientRect(); if (r.width && r.height) on = rs.some(function (s) { return hit(r, s); }); }
        H.classList.toggle('ctl-dg-' + f[0], on);
      });
    }
    function sch() { if (!q) { q = 1; requestAnimationFrame(chk); } }
    W.addEventListener('scroll', sch, { passive: true }); W.addEventListener('resize', sch);
    var rt = b.querySelector('.ctl-rt'); if (rt) rt.addEventListener('scroll', sch, { passive: true });
    if ('IntersectionObserver' in W) new IntersectionObserver(function (es) { inV = es[0].isIntersecting; sch(); }).observe(b); else { inV = true; sch(); }
  }

  /* the page's own related articles (the "Questions homeowners ask me" cards), as a swipeable row inside the block */
  function relRow(sc, gds) {
    var rel = document.querySelector('.sec.rel'), src = rel ? [].slice.call(rel.querySelectorAll('a.rc[href]')) : [];
    if (!src.length) return;
    var w = document.createElement('div'); w.className = 'ctl-rel';
    w.innerHTML = '<div class="ctl-rh"><small>RELATED ARTICLES</small><span class="ctl-ra"><button type="button" data-d="-1" aria-label="Previous articles">&#8249;</button><button type="button" data-d="1" aria-label="More articles">&#8250;</button></span></div><div class="ctl-rt" role="list"></div>';
    var trk = w.querySelector('.ctl-rt'), cards = src.map(function (a) {
      var h = a.querySelector('h3'), c = document.createElement('a');
      c.className = 'ctl-rc'; c.setAttribute('role', 'listitem'); c.href = a.getAttribute('href');
      c.innerHTML = '<span class="ctl-ri"></span><b></b>'; c.querySelector('b').textContent = ((h ? h.textContent : a.textContent) || '').trim();
      /* a tap does exactly what the original card does (open the answer the way the page always has) */
      c.addEventListener('click', function (e) { if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return; e.preventDefault(); a.click(); });
      trk.appendChild(c); return c;
    });
    sc.appendChild(w);
    /* thumbnails: whatever still the page paints on the original card (a moment from the hero video, or its poster) */
    function sync() {
      src.forEach(function (a, i) {
        var box = a.querySelector('.rsn'), bg = box ? box.style.backgroundImage : '', ri = cards[i].querySelector('.ctl-ri');
        cards[i].href = a.getAttribute('href') || cards[i].href;
        if (bg && bg !== 'none') { if (ri.style.backgroundImage !== bg) { ri.style.backgroundImage = bg; ri.classList.add('ok'); } }
      });
    }
    sync();
    try { new MutationObserver(sync).observe(rel, { subtree: true, attributes: true, attributeFilter: ['style', 'href'], childList: true }); } catch (e) {}
    /* the old list stays in the page (so its stills still get painted) but out of sight; the "Questions homeowners ask me" links land on the row */
    rel.classList.add('ctl-hid'); rel.setAttribute('aria-hidden', 'true');
    src.forEach(function (a) { a.setAttribute('tabindex', '-1'); });
    if (rel.id) { w.id = rel.id; rel.removeAttribute('id'); }
    if (gds) { gds.classList.add('ctl-hid'); gds.setAttribute('aria-hidden', 'true'); }
    /* desktop arrows: one card-width step, greyed out at either end */
    var ar = w.querySelectorAll('.ctl-ra button');
    function ends() { var m = trk.scrollWidth - trk.clientWidth - 2; ar[0].disabled = trk.scrollLeft <= 2; ar[1].disabled = trk.scrollLeft >= m; }
    ar.forEach(function (x) { x.addEventListener('click', function () { var st = (cards[0].offsetWidth + 10) * Math.max(1, Math.floor(trk.clientWidth / (cards[0].offsetWidth + 10)) - 1); trk.scrollBy({ left: st * (+x.dataset.d), behavior: RM ? 'auto' : 'smooth' }); }); });
    trk.addEventListener('scroll', ends, { passive: true }); window.addEventListener('resize', ends); ends();
  }

  /* ---------- trigger: the first scroll movement, any amount (Ezekiel Dec 8); then it stays out for the rest of the visit ---------- */
  function start() {
    if (!document.querySelector('.nv .nm')) return; /* sample site pages only */
    try { starBlock(); } catch (e) {}
    var fired = false, K = 'ct_lip_out';
    function fire() { if (fired) return; fired = true; window.removeEventListener('scroll', fire); window.removeEventListener('wheel', fire); window.removeEventListener('touchmove', fire); try { sessionStorage.setItem(K, '1'); } catch (e) {} if (!lip) makeLip(); lipOn(true); }
    var out = false; try { out = sessionStorage.getItem(K) === '1'; } catch (e) {}
    if (out || window.scrollY > 0) return fire();
    window.addEventListener('scroll', fire, { passive: true }); window.addEventListener('wheel', fire, { passive: true }); window.addEventListener('touchmove', fire, { passive: true });
  }
  /* leaving this page (the preview iframe moving to another article) takes our pieces off the builder page */
  window.addEventListener('pagehide', function () { if (!INFRAME) return; nodes.forEach(function (n) { try { n.remove(); } catch (e) {} }); try { D.removeEventListener('keydown', onKey); D.documentElement.style.overflow = ''; } catch (e) {} });
  window.CTLip = { open: function () { if (!lip) makeLip(); openSheet(); }, app: function () { css(); openTake(); }, close: function () { closeTake(); closeSheet(); } };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();

/* one voice at a time: tell the parent page when Esther is on, so Ezekiel's full-size avatar steps aside (Ezekiel Dec 9) */
(function(){if(window.__ctTW)return;window.__ctTW=1;var SEL='.cte,.ctl-fe,.ctx-e:not(.out)',last=null,q=0;
function chk(){q=0;var on=document.documentElement.classList.contains('ct-esther-talk')||!!document.querySelector(SEL);if(on===last)return;last=on;try{if(window.parent!==window)window.parent.postMessage({ct:'esther-talk',on:on},'*')}catch(e){}}
function sch(){if(!q){q=1;requestAnimationFrame(chk)}}
try{new MutationObserver(sch).observe(document.documentElement,{subtree:true,childList:true,attributes:true,attributeFilter:['class']})}catch(e){}})();
