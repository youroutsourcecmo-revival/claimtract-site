/* 0400: a thin strip at the top of the Back office when it was opened by the owner (act-as) or the account is a test account.
   Reads GET /api/app/me (acting_as, test, owner_access). Shows "Owner access" with the last opens. Changes nothing. */
(function () {
  'use strict';
  function fmt(t) { try { return new Date(t).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }); } catch (e) { return ''; } }
  fetch('/api/app/me', { credentials: 'same-origin', cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
    if (!j || !j.ok && !j.acting_as && !j.test) return;
    if (!j.acting_as && !j.test) return;
    if (j.test) { window.__ctTestAcct = 1; }
    var oa = j.owner_access || {}, last = oa.last && oa.last[0];
    var d = document.createElement('div'); d.id = 'ct-ownerstrip';
    d.style.cssText = 'position:relative;z-index:5;display:flex;align-items:center;gap:8px;min-height:26px;box-sizing:border-box;padding:3px 10px;background:#1c2530;color:#cfd6df;font:13px/1.3 system-ui,sans-serif;border-bottom:1px solid #35404d';
    var t = document.createElement('span'); t.style.flex = '1';
    t.textContent = (j.test ? 'Test account. ' : '') + (j.acting_as ? 'Owner access since ' + fmt(j.acting_as.started_at) + '.' : (last ? 'Owner last opened ' + fmt(last) + '.' : ''));
    d.appendChild(t);
    var a = document.createElement('a'); a.href = '/dashboard'; a.textContent = 'Dashboard'; a.style.cssText = 'color:#F5B942;font-weight:700;min-height:24px;display:inline-flex;align-items:center;text-decoration:none'; d.appendChild(a);
    var ap = document.getElementById('app'); if (ap) { document.body.insertBefore(d, ap); } else document.body.insertBefore(d, document.body.firstChild);
  }).catch(function () {});
})();
