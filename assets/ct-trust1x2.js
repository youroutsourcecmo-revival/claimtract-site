/* CT-TRUST1X2 (North Star 9cr; mailbox 20261203-2015). STAGED, not on the site.
   Carved from the page's own trust card (#trust .pab): its photo, name, license badge, "last verified" line, About and
   state-lookup link are MOVED into the 1x2, not redrawn. No .pab on the page (license not verified) = nothing happens.
   ctTrust1x2({ card: '/<slug>/card/', slug: '<slug>', after: '.ans-art', own: video, shared: video })   video = { src, poster }
   Videos (9cx; mailbox 20261203-2156): his own "attention homeowner" video is main when he has one, with the shared faceless
   "what is a public adjuster" video in the lip. Without his own, the shared one is main. With neither there is no video spot
   at all: heading, credentials and "Send photo" only. No lip unless there is a second video.
   "Send photo" opens her conversation with Esther; her ask for a picture brings the code (computer) or the camera (phone). */
(function () {
  var PHOTOQR = '/api/app/esther/photoqr';
  /* THE ONE SLOT for the shared video. It does not exist yet. When it does: { src: '/assets/....mp4', poster: '/assets/....jpg' } */
  var SHARED_PA_VIDEO = null;
  function el(t, a, text) { var n = document.createElement(t); for (var k in a || {}) n.setAttribute(k, a[k]); if (text != null) n.textContent = text; return n; }
  function add(p) { for (var i = 1; i < arguments.length; i++) if (arguments[i]) p.appendChild(arguments[i]); return p; }
  var CSS = '.ct12{max-width:960px;margin:24px auto;padding:0 12px;box-sizing:border-box;font-family:Inter,system-ui,sans-serif}.ct12 *{box-sizing:border-box}' +
    '.ct12-head{text-align:center;margin:0 0 12px}.ct12-head p{margin:0;font-size:15px;line-height:1.5}.ct12-head .ct12-eye{font-size:13px;font-weight:800;letter-spacing:normal;text-transform:none}' +
    '.ct12-head h2{font-size:22px!important;line-height:1.25;margin:4px 0!important}' +
    '.ct12 .pab.ct12-unit{display:flex;flex-direction:column}.ct12-vid{order:1;min-width:0;display:flex;flex-direction:column}.ct12-cred{order:2;min-width:0}' +
    '.ct12 video.ct12-player{display:block;width:100%;aspect-ratio:16/9;background:#16181D}' +
    '.ct12 button.ct12-lip{display:block;width:100%;height:40px;border:0;border-top:1px solid #23262C;background:#111317;color:#F5A524;font:700 14px Inter,system-ui,sans-serif;cursor:pointer;padding:0 8px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
    '.ct12 .pab-top{gap:10px;padding:10px 12px;border-top:1px solid #23262C}.ct12 .pab-top .pab-ph{width:56px;height:56px}.ct12 .pab-nm{font-size:16px}.ct12 .pab-id small{font-size:13px;color:#B4B8C0}.ct12 .pab-bd{font-size:13px}' +
    '.ct12-lic{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:0 12px;min-height:48px;border-bottom:1px solid #23262C;font-size:14px;color:#fff}' +
    '.ct12 .pab-v{display:flex;align-items:center;justify-content:center;height:40px;min-width:88px;padding:0 14px;border:1px solid #F5A524;border-radius:10px;font-size:14px;flex:none}' +
    '.ct12 .pab-ok{font-size:13px;padding:8px 12px}.ct12-area{margin:0;padding:8px 12px;font-size:13px;line-height:1.5;color:#E6E7EA;border-bottom:1px solid #23262C}' +
    '.ct12-short{display:none;margin:0;padding:8px 12px 0;font-size:14px;line-height:1.55;color:#C9CCD2}' +
    '.ct12 .pab-ab{padding:0 12px;border:0}.ct12 .pab-ab>summary{height:40px;font-size:14px}.ct12 .pab-ab>summary .pab-cv{display:none}.ct12 .pab-ab>summary h3{font-size:14px!important}.ct12 .pab-ab p{font-size:15px}.ct12 .pab-ab .pab-abb{padding:0 0 12px}' +
    '.ct12-act{display:flex;justify-content:center;align-items:center;gap:20px;margin-top:12px}' +
    '.ct12 button.ct12-send{height:40px;width:100%;max-width:360px;border:0;border-radius:12px;background:#F5A524;color:#111;font:800 15px Inter,system-ui,sans-serif;cursor:pointer}' +
    '@media (min-width:760px){.ct12 .pab.ct12-unit{display:grid;grid-template-columns:1fr 1fr;align-items:stretch}.ct12-cred{order:1;border-right:1px solid #23262C}.ct12-vid{order:2;justify-content:center}.ct12 .pab-top{border-top:0}.ct12-short{display:block}.ct12 button.ct12-send{width:280px}}' +
    '.ct12.ct12-novid .pab.ct12-unit{display:flex}.ct12.ct12-novid .ct12-cred{border-right:0}.ct12.ct12-novid .pab-top{border-top:0}' +
    '.ct12-over{position:fixed;inset:0;z-index:2147483300;display:none;flex-direction:column;background:#fff}.ct12-over.on{display:flex}' +
    '.ct12-over header{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:6px 12px;border-bottom:1px solid #d9dde3;font:700 15px Inter,system-ui,sans-serif;color:#14161a}' +
    '.ct12-over button{height:40px;min-width:64px;border:1px solid #111827;border-radius:10px;background:#111827;color:#fff;font:600 14px Inter,system-ui,sans-serif;cursor:pointer}.ct12-over button.ct12-lib{visibility:hidden}.ct12-over button.ct12-lib.on{visibility:visible}.ct12-over iframe{flex:1;width:100%;border:0}';

  window.ctTrust1x2 = function (o) {
    var old = document.getElementById('trust'), pab = old && old.querySelector('.pab');
    var at = document.querySelector(o.after || '.ans-art');
    if (!pab || !at) return null;
    var q = function (s) { return pab.querySelector(s); };
    var photo = q('.pab-ph'), name = q('.pab-nm'), where = q('.pab-id small'), badge = q('.pab-bd'), okLine = q('.pab-ok'), about = q('.pab-ab'), verify = q('.pab-v');
    var licNo = '', serves = [];
    pab.querySelectorAll('.pab-g div').forEach(function (d) { var i = d.querySelector('i'), b = d.querySelector('b'); if (i && b && /LICENSE #/i.test(i.textContent)) licNo = b.textContent.trim(); });
    pab.querySelectorAll('.pab-x i').forEach(function (i) { if (/^SERVES$/i.test(i.textContent.trim()) && i.nextElementSibling) serves = Array.prototype.map.call(i.nextElementSibling.children, function (c) { return c.textContent.trim(); }); });
    if (!photo || !name || !licNo || !verify) return null; /* a card without license + Verify is not a trust card */
    var full = name.textContent.trim(), first = full.split(/\s+/)[0];
    add(document.head, el('style', { id: 'ct12-css' }, CSS));

    /* not id "trust": the site's ct-home.js moves that element after load (mailbox 20261204-0012) */
    var sec = el('section', { class: 'ct12', id: 'ct-trust12', 'aria-label': 'About ' + full });

    var cred = el('div', { class: 'ct12-cred' });
    /* short labels (mailbox 20261204-0011: shorten the card's labels so it passes the gate); the license line sits right below */
    if (badge) badge.textContent = badge.textContent.replace(/^\s*License verified/i, 'Verified');
    var id = add(el('div', { class: 'pab-id' }), name, where, badge);
    add(cred, add(el('div', { class: 'pab-top' }), photo, id));
    verify.textContent = 'Verify'; verify.setAttribute('aria-label', 'Verify this license on the state’s site');
    add(cred, add(el('div', { class: 'ct12-lic' }), el('span', {}, 'License ' + licNo), verify), okLine);
    if (serves.length) add(cred, el('p', { class: 'ct12-area' }, 'Serves ' + serves.map(function (c) { return c.replace(/ County$/, ''); }).join(', ')));
    if (about) {
      var p = about.querySelector('p'), m = p && /^[\s\S]*?[.!?](?=\s|$)/.exec(p.textContent.trim());
      if (m) add(cred, el('p', { class: 'ct12-short' }, m[0]));
      add(cred, about);
    }

    /* his own first, then the shared one; an entry without a src does not count */
    var videos = [[o.own, 'Attention, homeowner'], [o.shared || SHARED_PA_VIDEO, 'What is a public adjuster?']]
      .filter(function (v) { return v[0] && v[0].src; }).map(function (v) { return { src: v[0].src, poster: v[0].poster || '', title: v[1] }; });
    var spot = null;
    if (videos.length) {
      var player = el('video', { class: 'ct12-player', controls: '', playsinline: '', preload: 'metadata' }), lip = null, n = 0;
      var show = function () {
        var v = videos[n];
        player.pause(); player.setAttribute('aria-label', v.title);
        if (v.poster) player.setAttribute('poster', v.poster); else player.removeAttribute('poster');
        player.setAttribute('src', v.src);
        if (lip) { lip.textContent = n ? 'First video' : 'Next video'; lip.setAttribute('aria-label', (n ? 'Back to: ' : 'Next: ') + videos[1 - n].title); }
      };
      if (videos.length > 1) { lip = el('button', { type: 'button', class: 'ct12-lip' }); lip.addEventListener('click', function () { n = 1 - n; show(); }); }
      show();
      spot = add(el('div', { class: 'ct12-vid' }), player, lip);
    } else sec.classList.add('ct12-novid');

    var unit = add(el('div', { class: 'pab ct12-unit' }), cred, spot);
    var send = el('button', { type: 'button', class: 'ct12-send' }, 'Send photo');
    /* eyebrow, headline, subheadline (mailbox 20261204-0010): the headline asks her to watch only when there is a video.
       The subheadline is the first sentence of Ezekiel's approved line only, marked as article copy (mailbox 20261204-0012). */
    var head = add(el('div', { class: 'ct12-head' }), el('p', { class: 'ct12-eye' }, full + ', Licensed Public Adjuster'),
      el('h2', { 'data-article-text': '' }, spot ? 'Watch this, then send a picture' : 'Send ' + full + ' a picture'),
      el('p', { 'data-article-text': '' }, 'No cost, no obligation, no visit.'));
    add(sec, head, unit, add(el('div', { class: 'ct12-act' }), send));
    old.parentNode.removeChild(old); /* the card moved up; the page keeps one trust card */
    at.parentNode.insertBefore(sec, at.nextSibling);

    /* Send photo (his live-turn request and correction, Dec 4): no cold photo ask. The button opens her conversation with
       Esther, and Esther asks for the picture inside it. Only then: a computer shows a QR code (the phone takes and sends the
       pictures); a phone opens its camera. Pictures go through the existing chat photo path (the card's window.ctSendPhoto).
       Every Esther card frame on this page behaves the same (this overlay and the ones ct-home.js puts in the article). */
    var desk = matchMedia('(hover: hover) and (pointer: fine)').matches, over = null, lib = null;
    var SENT_LINE = full + ', a licensee of the Florida Department of Financial Services, will be in contact.';
    function post(path, body) {
      return fetch(PHOTOQR + path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
        .then(function (r) { return r.ok ? r.json() : Promise.reject(r.status); });
    }
    function bubble(app, m) { app.setState({ thread: (app.state.thread || []).concat([m]) }); }
    function sidOf(app) { if (!app.sid) app.sid = 'sc_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8); return app.sid; }
    function askAgain(app) { app.setState({ want: 'photo', wantNext: null, flowEnd: 'camera' }); }
    /* a picture taken on this device: upload, then his sentence. The card's own follow-up AI turn is not run. */
    function took(win, app, f) {
      var u = ''; try { u = win.URL.createObjectURL(f); } catch (e) { /* */ }
      app.setState({ want: null, flowEnd: null, flowOpts: [], thread: (app.state.thread || []).concat([{ me: true, t: '', img: u }]) });
      Promise.resolve(win.ctSendPhoto && win.ctSendPhoto(f, sidOf(app))).then(function (r) {
        if (!r || !r.ok) throw 0;
        bubble(app, { me: false, t: SENT_LINE });
      }).catch(function () { bubble(app, { me: false, t: 'That photo did not send. Try again.' }); askAgain(app); });
    }
    function pick(win, app, camera) {
      var doc = win.document, i = doc.createElement('input');
      i.type = 'file'; i.accept = 'image/*'; i.className = 'ct12-file'; if (camera) i.setAttribute('capture', 'environment');
      i.style.display = 'none';
      i.addEventListener('change', function () { var f = i.files && i.files[0]; i.remove(); if (f) took(win, app, f); });
      Array.prototype.forEach.call(doc.querySelectorAll('input.ct12-file'), function (x) { x.remove(); });
      doc.body.appendChild(i); i.click();
    }
    /* computer: the code sits in the conversation, above the message box */
    function code(app) {
      var d = app.camPanel('<div data-q style="text-align:center;font-size:14px;line-height:1.5">Scan to take the photos with your phone.</div>' +
        '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-top:6px">' +
        '<a href="/homeowner-notice/" target="_blank" rel="noopener" style="display:inline-flex;align-items:center;min-height:40px;font-size:13px;color:#17212B">Homeowner Notice</a>' +
        '<button type="button" data-x style="min-height:40px;padding:0 14px;border:0;border-radius:10px;background:#F4F6F5;color:#17212B;font:600 14px Inter,sans-serif;cursor:pointer">Cancel</button></div>');
      var box = d.querySelector('[data-q]');
      d.querySelector('[data-x]').addEventListener('click', function () { d.remove(); });
      post('', { adjuster: o.slug, name: full, sid: sidOf(app) }).then(function (j) {
        if (!d.isConnected) return;
        if (!j.ok || !/^<svg[\s>]/.test(j.svg || '')) throw 0;
        var q = d.ownerDocument.createElement('div'); q.className = 'ct12-code'; q.innerHTML = j.svg;
        q.firstChild.style.cssText = 'display:block;width:148px;height:148px;margin:0 auto 6px';
        box.parentNode.insertBefore(q, box); d.scrollIntoView({ block: 'nearest' });
        var end = Date.now() + j.expires_in * 1000;
        (function wait() {
          setTimeout(function () {
            if (!d.isConnected) return; /* cancelled, or the chat went away */
            if (Date.now() >= end) return d.remove();
            post('/status', { token: j.token }).then(function (s) {
              if (!d.isConnected) return;
              if (!(s.sent > 0)) return wait();
              d.remove(); app.setState({ want: null, flowEnd: null, flowOpts: [] }); bubble(app, { me: false, t: SENT_LINE });
            }).catch(function (c) { if (c === 410) d.remove(); else wait(); });
          }, 3000);
        })();
      }).catch(function () { box.textContent = 'The code did not load. Try again.'; });
    }
    function hook(frame) {
      var win, app;
      try { win = frame.contentWindow; app = win.__ctEsther; } catch (e) { return; }
      if (!app || !app.state || app.__ctPhoto) return;
      app.__ctPhoto = 1;
      app.openCam = function () { if (desk) code(app); else pick(win, app, true); };
      app.gotPhoto = function (f) { took(win, app, f); };
    }
    setInterval(function () {
      Array.prototype.forEach.call(document.querySelectorAll('iframe[src*="/' + o.slug + '/card/"]'), hook);
      /* phone (mailbox 20261204-0155): pictures already taken stay one tap away, once Esther has asked */
      if (lib) { var a = null; try { a = lib.ctFrame.contentWindow.__ctEsther; } catch (e) { /* */ } lib.classList.toggle('on', !!(a && a.state && a.state.want === 'photo')); }
    }, 250);
    send.addEventListener('click', function () {
      if (!over) {
        var close = el('button', { type: 'button', class: 'ct12-close' }, 'Close');
        var h1 = document.querySelector('h1'), pt = ((h1 ? h1.textContent : document.title) || '').trim().slice(0, 140);
        var frame = el('iframe', { title: first + '’s assistant', allow: 'camera; microphone', src: o.card + '?pop=1&resume=1&pg=' + encodeURIComponent(location.pathname) + '&pt=' + encodeURIComponent(pt) });
        var title = el('span', {}, 'Chat');
        if (!desk) {
          title = lib = el('button', { type: 'button', class: 'ct12-lib' }, 'From photos'); lib.ctFrame = frame;
          lib.addEventListener('click', function () { var w = frame.contentWindow; if (w.__ctEsther) pick(w, w.__ctEsther, false); });
        }
        over = add(el('div', { class: 'ct12-over', role: 'dialog', 'aria-label': 'Chat' }), add(el('header'), title, close), frame);
        close.addEventListener('click', function () { over.classList.remove('on'); document.documentElement.style.overflow = ''; });
        add(document.body, over);
      }
      over.classList.add('on'); document.documentElement.style.overflow = 'hidden';
    });
    /* the drawers call this when the card moves; nothing to refresh */
    function handoff() {}
    return { node: sec, handoff: handoff };
  };
})();
