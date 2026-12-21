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
  function share(nav, loc, slug, msg, name) {
    var d = shareData(loc.origin, slug, msg, name);
    if (!d) return null;
    if (nav.share) return { done: nav.share(d).then(function () { return 'sheet'; }) };
    var line = d.text ? d.text + '\n' + d.url : d.url;
    var ok = nav.clipboard && nav.clipboard.writeText ? nav.clipboard.writeText(line) : Promise.reject(new Error('no clipboard'));
    return { done: ok.then(function () { return 'copy'; }, function () { try { var t = document.createElement('textarea'); t.value = line; document.body.appendChild(t); t.select(); document.execCommand('copy'); t.remove(); return 'copy'; } catch (e) { throw e; } }) };
  }
  /* the own-contractor Send icon: her phone's share sheet with the contractor card link only. TODO(Atlas): serve /<slug>/contractor/ (the contractor's own card). */
  function shareContractor(nav, loc, slug) {
    if (!/^[a-z0-9][a-z0-9-]*$/i.test(String(slug || ''))) return null;
    var d = { url: String(loc.origin).replace(/\/+$/, '') + '/' + slug + '/contractor/' };
    if (nav.share) return { done: nav.share(d).then(function () { return 'sheet'; }) };
    var ok = nav.clipboard && nav.clipboard.writeText ? nav.clipboard.writeText(d.url) : Promise.reject(new Error('no clipboard'));
    return { done: ok.then(function () { return 'copy'; }) };
  }
  var api = { shareData: shareData, share: share, shareContractor: shareContractor };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.CTBinderShare = api;
})(this);
