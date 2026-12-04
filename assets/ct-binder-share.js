/* DRAFT, not wired to any page and not live (note 20261204-1421, North Star 9dl + 9dn).
   Logic for the binder's Share button. Adding the button to the binder lip is a screen change, so it is not done here.
   Link: the adjuster's page in its pass-along form (?watch=video&s=share), which assets/ct-home.js opens with the
   Attention Homeowners cartoon first. NOT verified: that Esther is reachable from that page for every adjuster.
   "Share" uses the phone's share sheet (her contacts live there); "Text" opens a text message with the same words. */
(function (root) {
  'use strict';
  var LINE = "Please share this with every homeowner you know.";
  function shareData(origin, slug) {
    if (!/^[a-z0-9][a-z0-9-]*$/i.test(String(slug || ''))) return null;
    var url = String(origin).replace(/\/+$/, '') + '/' + slug + '?watch=video&s=share';
    return { text: LINE, url: url, sms: 'sms:?&body=' + encodeURIComponent(LINE + '\n' + url) };
  }
  /* Opens the share sheet; a phone without one gets the text message. */
  function share(nav, loc, slug) {
    var d = shareData(loc.origin, slug);
    if (!d) return null;
    if (nav.share) { nav.share({ text: d.text, url: d.url }).catch(function () {}); return 'sheet'; }
    loc.href = d.sms;
    return 'sms';
  }
  var api = { LINE: LINE, shareData: shareData, share: share };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.CTBinderShare = api;
})(this);
