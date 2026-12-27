/* ct-personal.js: turns the Cedric Moore sample into the visiting adjuster's own site when the URL carries
   ?fn=&ln=&ph=&city=&st=&lic= (used by the free builder's preview). Without fn it does nothing. */
(function () {
  var q; try { q = new URLSearchParams(location.search); } catch (e) { return; }
  var fn = (q.get('fn') || '').trim(); if (!fn || fn === 'Cedric') return;
  var ln = (q.get('ln') || '').trim(), city = (q.get('city') || '').trim() || 'your area';
  var ph = (q.get('ph') || '').replace(/\D/g, '').slice(-10), lic = (q.get('lic') || '').trim();
  var full = (fn + ' ' + ln).trim();
  var map = [['Cedric Moore', full], ['Cedric', fn], ['Moore', ln], ['Orlando', city]];
  if (ph.length === 10) map.push(['4075550142', ph]);
  if (lic) { map.push(['W000000', lic]); map.push(['W111111', lic]); }
  map.push(['Check his license', 'Check this license']);
  var ini = (fn.charAt(0) + ln.charAt(0)).toUpperCase();
  /* The adjuster's own photo, when the builder hands one over (?hd= a same-site path or a blob: link from the builder); else initials. */
  var hd = (q.get('hd') || '').trim(); if (!/^(blob:https?:\/\/[^\s"'()]+|\/[A-Za-z0-9_\/.-]+\.(jpe?g|png|webp))$/i.test(hd)) hd = '';
  var INI = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="#1f2937"/><text x="50" y="50" dy=".35em" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-weight="800" font-size="40" fill="#F5C66B">' + ini.replace(/[<>&]/g, '') + '</text></svg>');
  function sw(s) { if (!s) return s; for (var i = 0; i < map.length; i++) if (s.indexOf(map[i][0]) > -1) s = s.split(map[i][0]).join(map[i][1]); return s; }
  var ATTR = ['href', 'content', 'alt', 'aria-label', 'title', 'value', 'placeholder', 'data-phone', 'data-first', 'data-name', 'data-live', 'src'];
  function head(el) {
    if (el.tagName === 'IMG' && /cedric-headshot|ezekiel-sample-head/.test(el.getAttribute('src') || '')) { el.setAttribute('src', hd || INI); return; }
    var st = el.getAttribute && el.getAttribute('style');
    if (st && /cedric-headshot|ezekiel-sample-head/.test(st) && hd) { el.style.backgroundImage = 'url("' + hd + '")'; return; }
    if (st && /cedric-headshot|ezekiel-sample-head/.test(st)) {
      var hc = el.classList && el.classList.contains('hsc'); /* the hero headshot circle: gold with dark initials */
      el.style.backgroundImage = 'none'; el.style.background = hc ? '#E9A53F' : '#1f2937';
      if (!el.querySelector('.ctp-ini')) { var s = document.createElement('span'); s.className = 'ctp-ini'; s.textContent = ini; s.style.cssText = 'display:flex;align-items:center;justify-content:center;width:100%;height:100%;font:800 28px Inter,sans-serif;color:' + (hc ? '#1A1205' : '#F5C66B'); el.appendChild(s); }
    }
  }
  function walk(root) {
    if (!root) return;
    if (root.nodeType === 3) { var v = sw(root.nodeValue); if (v !== root.nodeValue) root.nodeValue = v; return; }
    if (root.nodeType !== 1 || root.tagName === 'SCRIPT' || root.tagName === 'STYLE') return;
    for (var a = 0; a < ATTR.length; a++) { var o = root.getAttribute(ATTR[a]); if (o) { var n = sw(o); if (n !== o && !(ATTR[a] === 'src' && /\.(jpg|png|webp|mp4)/.test(o))) root.setAttribute(ATTR[a], n); } }
    head(root);
    for (var c = root.firstChild; c; c = c.nextSibling) walk(c);
  }
  function run() { document.title = sw(document.title); walk(document.body); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
  try { new MutationObserver(function (ms) { ms.forEach(function (m) { m.addedNodes.forEach(walk); if (m.type === 'characterData') walk(m.target); if (m.type === 'attributes' && m.target.nodeType === 1) head(m.target); }); }).observe(document.documentElement, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['src', 'style'] }); } catch (e) {}
})();
