/* CT-JOURNEY (North Star 9bx, 9bv, 9cn; mailbox 1815): pieces of the sample journey only the adjuster sees. STAGED, not on the site.
   ctJourney.carousel(article, who, opts)  post carousel; opens at about 35% of the page, once per article per visit.
   ctJourney.oneMoreStep(articles, opts)   the stop screen, then the first article's three questions and the talk button.
   who = {name, license, city}. A missing name or license, or any missing post, means no carousel.
   opts.build = where Edit and the thumb go on the sample site. opts.talk(article) = the talk button (not wired to talk-to-rewrite yet; without it the button goes to Build my site).
   9cn (mailbox 1820): everything here carries "Only you see this". "See what your client sees" opens the same page without it, with Back.
   ctJourney.mark(node)  tags any other adjuster-only element on the page (for the Alex bars, when they exist).
   A page loaded with ?client=1 (or inside the client view) shows none of it: untagged = what homeowners get. */
(function () {
  var J = window.ctJourney = { log: [] };
  var CLIENT = J.isClient = /[?&]client=1(&|$)/.test(location.search) || window.name === 'ct-client';
  if (CLIENT) add(document.head, el('style', {}, '[data-only-you],.cj-veil,.apv-card,#apv{display:none!important}'));
  var NAMES = [['facebook', 'Your Facebook post'], ['instagram', 'Your Instagram post'], ['google', 'Your Google post']];
  function el(t, a, text) { var n = document.createElement(t); for (var k in a || {}) n.setAttribute(k, a[k]); if (text != null) n.textContent = text; return n; }
  function add(p) { for (var i = 1; i < arguments.length; i++) p.appendChild(arguments[i]); return p; }
  /* a or an before a filled value (mailbox 1915). Goes by sound: "an Ocala", "a Eustis" (you-), a license number by its letter's name ("an F123456"). */
  function article(v) {
    if (/^[A-Za-z]\d/.test(v)) return /^[aefhilmnorsx]/i.test(v) ? 'an' : 'a';
    if (/^(8|11(?!\d)|18(?!\d))/.test(v)) return 'an';
    if (/^(eu|uni(?![mn])|uma|use|usu|uto)/i.test(v)) return 'a';
    return /^[aeiou]/i.test(v) ? 'an' : 'a';
  }
  var PLACES = { 'City': 'city', 'Adjuster Name': 'name', 'License #': 'license', 'Phone': 'phone' };
  /* every placeholder goes through here; a value we do not have leaves its placeholder and the words before it as they were */
  function fill(s, who) {
    return s.replace(/#\[City\]/g, function (m) { return who.city ? '#' + who.city.replace(/[^A-Za-z0-9]/g, '') : m; })
      .replace(/(\b[Aa]n?(\s+[*_"'“‘(]*))?\[(City|Adjuster Name|License #|Phone)\]/g, function (m, before, gap, key) {
        var v = who[PLACES[key]];
        if (!v) return m;
        if (!before) return v;
        var a = article(String(v));
        return (before.charAt(0) === 'A' ? a.charAt(0).toUpperCase() + a.slice(1) : a) + gap + v;
      })
      .replace(/\s*\[link\]/g, ' (your page link)');
  }
  J.fill = fill;
  function css() {
    if (document.getElementById('cj-css')) return;
    add(document.head, el('style', { id: 'cj-css' },
      '.cj-veil{position:fixed;inset:0;z-index:2147482000;background:rgba(10,12,16,.72);display:flex;align-items:center;justify-content:center;padding:12px;box-sizing:border-box;font:400 15px/1.4 system-ui,sans-serif;color:#14161a}' +
      '.cj-box{box-sizing:border-box;width:100%;max-width:360px;max-height:100%;overflow-y:auto;background:#fff;border-radius:16px;padding:12px}.cj-box *{box-sizing:border-box}' +
      '.cj-top{display:flex;align-items:center;justify-content:space-between;gap:8px}.cj-tag{font-size:13px;font-weight:700;background:#FFE873;border-radius:8px;padding:4px 8px}' +
      '.cj-box h2{font-size:16px;margin:8px 0}.cj-box button{font:600 14px system-ui,sans-serif;height:40px;min-width:40px;border-radius:10px;border:1px solid #c9ced6;background:#fff;color:#14161a;padding:0 12px;cursor:pointer}' +
      '.cj-box button.cj-go{background:#111827;color:#fff;border-color:#111827}' +
      '.cj-track{display:flex;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none}.cj-track::-webkit-scrollbar{display:none}.cj-slide{flex:0 0 100%;scroll-snap-align:start;min-width:0}' +
      '.cj-post{border:1px solid #d9dde3;border-radius:12px;overflow:hidden}.cj-kind{font-size:13px;font-weight:700;padding:8px 12px;margin:0;border-bottom:1px solid #eceef2}' +
      '.cj-who{display:flex;gap:8px;align-items:center;padding:8px 12px}.cj-photo{width:48px;height:48px;border-radius:50%;background:#e5e7eb;display:flex;align-items:center;justify-content:center;font-size:13px;color:#4b5563;flex:none}' +
      '.cj-who b{display:block;font-size:15px}.cj-who span.cj-lic{display:block;font-size:13px;color:#4b5563}.cj-post p.cj-text{margin:0;padding:0 12px 12px;font-size:15px;overflow-wrap:anywhere}' +
      '.cj-instagram .cj-who{border-bottom:1px solid #eceef2;margin-bottom:8px}.cj-google{border-radius:8px;border-top:4px solid #1a73e8}.cj-facebook{border-top:4px solid #1877f2}' +
      '.cj-acts{display:flex;gap:8px;padding:8px 12px;border-top:1px solid #eceef2}.cj-acts button{flex:1}' +
      '.cj-dots{display:flex;justify-content:center;margin-top:4px}.cj-dots button{border:0;padding:0;width:40px}.cj-dots button:before{content:"";display:block;width:8px;height:8px;margin:auto;border-radius:50%;background:#c9ced6}.cj-dots button[aria-current="true"]:before{background:#111827}' +
      '.cj-box ol{margin:8px 0 12px;padding-left:20px}.cj-box li{margin-bottom:8px}.cj-box p{margin:8px 0}' +
      '.cj-box button.cj-client{display:block;width:100%;margin-top:8px}' +
      '.cj-mark{display:inline-block;font:700 13px/1.4 system-ui,sans-serif;background:#FFE873;color:#14161a;border-radius:8px;padding:4px 8px;margin:0 0 4px}' +
      '#apv:after{content:"Only you see this";position:absolute;top:8px;left:8px;z-index:7;pointer-events:none;font:700 13px/1.4 system-ui,sans-serif;background:#FFE873;color:#14161a;border-radius:8px;padding:4px 8px}' +
      '.cj-view{position:fixed;inset:0;z-index:2147483600;display:flex;flex-direction:column;background:#fff;font:600 14px system-ui,sans-serif;color:#14161a}' +
      '.cj-view div{display:flex;align-items:center;gap:12px;padding:8px 12px;border-bottom:1px solid #d9dde3}.cj-view button{box-sizing:border-box;height:40px;min-width:64px;border-radius:10px;border:1px solid #111827;background:#111827;color:#fff;font:600 14px system-ui,sans-serif;cursor:pointer}' +
      '.cj-view iframe{flex:1;width:100%;border:0}'));
  }
  function veil(label) {
    css();
    var v = el('div', { class: 'cj-veil', role: 'dialog', 'aria-label': label }), box = el('div', { class: 'cj-box' });
    add(v, box); add(document.body, v);
    var was = document.documentElement.style.overflow; document.documentElement.style.overflow = 'hidden';
    return { box: box, close: function () { v.remove(); document.documentElement.style.overflow = was; } };
  }
  function top(box, right) { add(box, add(el('div', { class: 'cj-top' }), el('span', { class: 'cj-tag' }, 'Only you see this'), right || el('span'))); }

  /* the same page as a homeowner gets it: pv=1 also hides the sample banner */
  function clientUrl() { var q = location.search.replace(/^\?/, ''); return location.pathname + '?' + (q ? q + '&' : '') + 'pv=1&client=1'; }
  J.clientView = function () {
    css();
    var v = el('div', { class: 'cj-view', role: 'dialog', 'aria-label': 'What your client sees' }), back = el('button', { type: 'button', class: 'cj-back' }, 'Back');
    var was = document.documentElement.style.overflow; document.documentElement.style.overflow = 'hidden';
    back.addEventListener('click', function () { v.remove(); document.documentElement.style.overflow = was; J.log.push('client-view-back'); });
    add(v, add(el('div'), back, el('span', {}, 'Client view')), el('iframe', { name: 'ct-client', title: 'What your client sees', src: clientUrl() }));
    add(document.body, v); J.log.push('client-view');
  };
  function clientButton() { var b = el('button', { type: 'button', class: 'cj-client' }, 'See what your client sees'); b.addEventListener('click', J.clientView); return b; }
  J.mark = function (node) {
    node.setAttribute('data-only-you', '1');
    if (!CLIENT) { css(); node.parentNode.insertBefore(el('span', { class: 'cj-mark', 'data-only-you': '1' }, 'Only you see this'), node); }
    return node;
  };

  J.carousel = function (a, who, opts) {
    opts = opts || {};
    if (CLIENT) return null;
    if (!who || !who.name || !who.license || !who.city || NAMES.some(function (n) { return !a[n[0]]; })) { J.log.push('carousel-not-ready'); return null; }
    var key = 'cj-posts-' + a.id, done = false;
    try { done = sessionStorage.getItem(key) === '1'; } catch (e) { /* storage blocked */ }
    function go() { location.href = opts.build || '/free/build/' + location.search; }
    function open() {
      J.log.push('carousel-open');
      try { sessionStorage.setItem(key, '1'); } catch (e) { /* */ }
      var d = veil('Your posts'), x = el('button', { type: 'button', class: 'cj-x', 'aria-label': 'Close' }, '✕');
      top(d.box, x); x.addEventListener('click', d.close);
      add(d.box, el('h2', {}, 'This article came with these posts.'));
      var track = el('div', { class: 'cj-track' }), dots = el('div', { class: 'cj-dots' });
      NAMES.forEach(function (n) {
        var edit = el('button', { type: 'button', class: 'cj-edit' }, 'Edit'), ok = el('button', { type: 'button', class: 'cj-ok', 'aria-label': 'Approve' }, '👍');
        edit.addEventListener('click', go); ok.addEventListener('click', go);
        var card = add(el('div', { class: 'cj-post cj-' + n[0] }), el('p', { class: 'cj-kind' }, n[1]),
          add(el('div', { class: 'cj-who', 'data-user': '1' }), el('span', { class: 'cj-photo' }, 'SAMPLE'), add(el('div'), el('b', {}, who.name), el('span', { class: 'cj-lic' }, 'License ' + who.license))),
          el('p', { class: 'cj-text' }, fill(a[n[0]], who)), add(el('div', { class: 'cj-acts' }), edit, ok));
        add(track, add(el('div', { class: 'cj-slide' }), card));
      });
      if (window.ctAppPreview) { /* 9bz: the app card is the last card */
        var last = el('div', { class: 'cj-slide' }); add(track, last);
        window.ctAppPreview.card(last);
        last.addEventListener('click', d.close, true); /* close the carousel first, so the preview saves and restores the article's own scroll setting */
      }
      var slides = track.children;
      function mark(i) { Array.prototype.forEach.call(dots.children, function (b, j) { b.setAttribute('aria-current', j === i ? 'true' : 'false'); }); }
      Array.prototype.forEach.call(slides, function (s, i) {
        var b = el('button', { type: 'button', 'aria-label': 'Card ' + (i + 1) });
        b.addEventListener('click', function () { track.scrollTo({ left: i * track.clientWidth, behavior: 'smooth' }); });
        add(dots, b);
      });
      track.addEventListener('scroll', function () { mark(Math.round(track.scrollLeft / (track.clientWidth || 1))); });
      add(d.box, track, dots, clientButton()); mark(0);
    }
    function busy() { return Array.prototype.some.call(document.querySelectorAll('[role=dialog]'), function (n) { return n.getClientRects().length; }); }
    function onScroll() {
      if (done) return;
      var room = document.documentElement.scrollHeight - innerHeight;
      if (room <= 0 || scrollY / room < 0.35 || busy()) return;
      done = true; removeEventListener('scroll', onScroll); open();
    }
    if (!done) addEventListener('scroll', onScroll, { passive: true });
    return { open: open };
  };

  J.oneMoreStep = function (articles, opts) {
    opts = opts || {};
    if (CLIENT) return null;
    var d = veil('One more step'), a = articles[0];
    top(d.box);
    add(d.box, el('h2', {}, 'Your site is almost ready. One more step.'),
      el('p', {}, 'Each article needs your voice before Google can see it. Open one, answer three questions out loud, and it becomes yours.'));
    var first = el('button', { type: 'button', class: 'cj-go', id: 'cj-first' }, 'First article');
    add(d.box, first, clientButton());
    first.addEventListener('click', function () {
      J.log.push('first-article');
      d.box.textContent = ''; top(d.box);
      var list = el('ol');
      a.questions.forEach(function (q) { add(list, el('li', {}, q)); });
      var talk = el('button', { type: 'button', class: 'cj-go', id: 'cj-talk' }, 'Talk');
      talk.addEventListener('click', function () { J.log.push('talk'); if (opts.talk) opts.talk(a); else location.href = opts.build || '/free/build/' + location.search; });
      add(d.box, el('h2', {}, fill(a.title, { city: opts.city || 'your city' })), el('p', {}, 'Three questions you answer out loud'), list, talk, clientButton());
    });
    return d;
  };
})();
