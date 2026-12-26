// Nothing visible. Tells the server how her claim folder or a Quick Connect card was opened (browser or home-screen icon) and names the icon.
(function () {
  var q = new URLSearchParams(location.search), c = q.get('c'), k = q.get('k');
  if (window.top !== window) return; // framed previews report nothing
  var standalone = navigator.standalone === true || window.matchMedia('(display-mode: standalone)').matches;
  function post(path, body) { fetch(path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }).catch(function () {}); }
  if (!c || !k) return card(); // the sample folder has no claim link
  var l = document.createElement('link');
  l.rel = 'manifest';
  l.href = '/api/binder/home/manifest?c=' + encodeURIComponent(c) + '&k=' + encodeURIComponent(k);
  document.head.appendChild(l);
  post('/api/binder/home/seen', { c: c, k: k, standalone: standalone });

  function card() {
    var page = location.pathname.split('/')[1] || '', m = q.get('m') || '', hv = q.get('hv') || '';
    var isCard = /^(thanks|meet|late|remind|before|check)$/.test(m) && q.get('fw') !== '1' && q.get('pv') !== '1'; // not a forwarded card, not a preview
    if (!page || /^(preview|sample|binder)$/.test(page) || (!isCard && !(standalone && (hv || q.get('src') === 'app')))) return;
    var vid;
    try { vid = localStorage.getItem('ct_vid'); if (!vid) { vid = 'v' + Math.random().toString(36).slice(2, 12); localStorage.setItem('ct_vid', vid); } } catch (e) { return; }
    if (isCard) {
      var l = document.querySelector('link[rel="manifest"]');
      if (!l) { l = document.createElement('link'); l.rel = 'manifest'; document.head.appendChild(l); }
      l.href = '/api/binder/home/card-manifest?page=' + encodeURIComponent(page) + '&v=' + encodeURIComponent(vid);
    }
    post('/api/binder/home/card', { page: page, vid: hv || vid, kind: isCard ? m : '', to: isCard ? (q.get('to') || '') : '', standalone: standalone });
  }
})();
