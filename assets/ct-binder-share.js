/* The share button in the homeowner's header (Dec 21, wired in /binder/).
   Link: the adjuster's clean card address (/<slug>/card/, no tail). Its preview tags draw the card in messages; opened in a
   browser it sends the person to the adjuster's page with the Attention Homeowners card first (s=share recorded). The link goes out with her own message only, never words from us.
   share(nav, loc, slug, msg) -> { done: Promise } or null. done resolves 'sheet' (her phone's share sheet was used),
   'copy' (a phone without one: the link, with her message, was copied) and rejects when she closes the sheet. */
(function (root) {
  'use strict';
  function shareData(origin, slug, msg, name) {
    if (!/^[a-z0-9][a-z0-9-]*$/i.test(String(slug || ''))) return null;
    var url = String(origin).replace(/\/+$/, '') + '/' + slug + '/card/';
    name = String(name || '').replace(/[^A-Za-z]/g, '').slice(0, 20);
    if (name) url += '?nm=' + name.charAt(0).toUpperCase() + name.slice(1).toLowerCase();
    msg = String(msg || '').trim().slice(0, 300);
    var d = { url: url };
    if (msg) d.text = msg;
    return d;
  }
  /* Short address (Atlas): POST /api/pages/share-link makes one code per name and draws the name picture before it answers.
     One call per name per open Share screen (cache); anything but ok + a claimtract.com/c/ address falls back to the long address. */
  var cache = {};
  function clean(name) { name = String(name || '').replace(/[^A-Za-z]/g, '').slice(0, 20); return name ? name.charAt(0).toUpperCase() + name.slice(1).toLowerCase() : ''; }
  function shortFor(loc, slug, name) {
    name = clean(name);
    if (!name || !/^[a-z0-9][a-z0-9-]*$/i.test(String(slug || ''))) return null;
    var k = slug + '|' + name;
    if (cache[k]) return cache[k];
    var e = cache[k] = { url: '', done: false };
    var f = (api.fetchImpl || (typeof fetch !== 'undefined' ? fetch : null));
    e.p = new Promise(function (res) {
      if (!f) { e.done = true; return res(''); }
      var ctl = typeof AbortController !== 'undefined' ? new AbortController() : null, t = setTimeout(function () { if (ctl) ctl.abort(); e.done = true; res(''); }, 4000);
      f('/api/pages/share-link', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ slug: slug, name: name }), signal: ctl ? ctl.signal : undefined })
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(function (j) { clearTimeout(t); if (j && j.ok === true && typeof j.url === 'string' && /^https:\/\/claimtract\.(app|com)\/c\//.test(j.url)) e.url = j.url; e.done = true; res(e.url); },
              function () { clearTimeout(t); e.done = true; res(''); });
    });
    return e;
  }
  function resetShort() { cache = {}; }
  function send(nav, d) {
    if (nav.share) return nav.share(d).then(function () { return 'sheet'; });
    var line = d.text ? d.text + '\n' + d.url : d.url;
    var ok = nav.clipboard && nav.clipboard.writeText ? nav.clipboard.writeText(line) : Promise.reject(new Error('no clipboard'));
    return ok.then(function () { return 'copy'; }, function () { try { var t = document.createElement('textarea'); t.value = line; document.body.appendChild(t); t.select(); document.execCommand('copy'); t.remove(); return 'copy'; } catch (e) { throw e; } });
  }
  function share(nav, loc, slug, msg, name) {
    var d = shareData(loc.origin, slug, msg, name);
    if (!d) return null;
    var e = shortFor(loc, slug, name), text = d.text;
    if (!e || e.done) { if (e && e.url) d.url = e.url; return { done: send(nav, d) }; }
    return { done: e.p.then(function (u) { if (u) d.url = u; return send(nav, d); }) };
  }
  /* the own-contractor Send icon: her phone's share sheet with the contractor card link only. TODO(Atlas): serve /<slug>/contractor/ (the contractor's own card). */
  function shareContractor(nav, loc, slug) {
    if (!/^[a-z0-9][a-z0-9-]*$/i.test(String(slug || ''))) return null;
    var d = { url: String(loc.origin).replace(/\/+$/, '') + '/' + slug + '/contractor/' };
    if (nav.share) return { done: nav.share(d).then(function () { return 'sheet'; }) };
    var ok = nav.clipboard && nav.clipboard.writeText ? nav.clipboard.writeText(d.url) : Promise.reject(new Error('no clipboard'));
    return { done: ok.then(function () { return 'copy'; }) };
  }
  var api = { shareData: shareData, share: share, shareContractor: shareContractor, shortFor: shortFor, resetShort: resetShort, fetchImpl: null };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.CTBinderShare = api;
})(this);
