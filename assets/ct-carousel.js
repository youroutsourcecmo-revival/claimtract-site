/* CT-CAROUSEL (North Star 9bx; mailbox 2200): puts the post carousel on the roof sample site's articles. STAGED, not on the site.
   Runs only on /free/build/?view=preview&set=roof. The water set has no written posts yet, so it gets none.
   The pop-up itself is ct-journey.js (its last card is ct-apppreview.js); this file only hands it the open article and his details.
   No name, license or city means no carousel (ct-journey's rule). */
(function () {
  var q = new URLSearchParams(location.search);
  if (q.get('view') !== 'preview' || q.get('set') !== 'roof') return;
  var at = q.get('a'), id = at ? at.replace(/^c(\d+)$/, 'child-$1') : 'pillar', pv = document.getElementById('pv');
  if (!pv) return;
  function val(n) { var e = document.getElementById(n); return e ? e.value.trim() : ''; }
  function load(src) {
    return new Promise(function (ok, no) { var s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = no; document.head.appendChild(s); });
  }
  /* the preview page hides every other child of body; the pop-ups have to be let through */
  var css = document.createElement('style');
  /* :not(#x) twice: the page's own rule counts an id, so these must count more */
  css.textContent = 'body.pvmode>.cj-veil:not(#x):not(#y),body.pvmode>.cj-view:not(#x):not(#y){display:flex!important}body.pvmode>#apv:not(#x):not(#y){display:block!important}';
  document.head.appendChild(css);
  var started = false;
  function start() {
    if (started || !pv.querySelector('.cts')) return; /* wait for the set's own article to be on the page */
    var who = { name: (val('fn') + ' ' + val('ln')).trim(), license: val('lic'), city: val('ci') };
    if (!who.name || !who.license || !who.city) return;
    started = true;
    fetch('/assets/ct-posts.json').then(function (r) { return r.ok ? r.json() : Promise.reject(new Error('posts ' + r.status)); }).then(function (list) {
      var a = list.filter(function (x) { return x.id === id; })[0];
      if (!a) return;
      return load('/assets/ct-apppreview.js').then(function () { return load('/assets/ct-journey.js'); }).then(function () { window.ctJourney.carousel(a, who); });
    }).catch(function (e) { console.warn(e.message); });
  }
  /* his details can arrive after the first draw (link code), and the builder redraws then */
  new MutationObserver(start).observe(pv, { childList: true, subtree: true });
  start();
})();
