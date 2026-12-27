/* Dec 27: owner-only scoreboard at the very top of Home. Reads GET /api/app/owner/scoreboard (real numbers; unknown days come back as null and are never drawn as zero).
   Shows nothing at all unless GET /api/app/owner/me says owner:true. Read-only: it changes nothing and never touches sending. */
(function () {
  'use strict';
  var STATE = { owner: null, data: null, busy: false, sel: -1 };
  function el(t, css, txt) { var e = document.createElement(t); if (css) e.style.cssText = css; if (txt != null) e.textContent = txt; return e; }
  function nf(n) { return Math.round(n).toLocaleString('en-US'); }
  function pct(a, b) { return b > 0 ? (Math.round(a / b * 1000) / 10) + '%' : 'not yet'; }
  function dl(s) { var p = String(s).split('-'); var m = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']; return m[+p[1] - 1] + ' ' + (+p[2]); }
  function load() {
    if (STATE.busy) return; STATE.busy = true;
    fetch('/api/app/owner/me', { credentials: 'same-origin', cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : null; }).then(function (m) {
      if (!m || m.owner !== true) { STATE.owner = false; STATE.busy = false; return; }
      STATE.owner = true;
      return fetch('/api/app/owner/scoreboard', { credentials: 'same-origin', cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) { STATE.data = j && j.ok ? j : null; STATE.busy = false; mount(); });
    }).catch(function () { STATE.busy = false; });
  }
  function build(d) {
    var days = d.days || [], rows = [], cs = 0, cr = 0, cp = 0, i, x, known = 0;
    for (i = 0; i < days.length; i++) {
      x = days[i]; var s = x.emails_sent, r = x.replies && x.replies.total, p = x.stops;
      var ok = s !== null && s !== undefined;
      if (ok) { cs += s; known++; }
      if (r !== null && r !== undefined) cr += r;
      if (p !== null && p !== undefined) cp += p;
      rows.push({ date: x.date, sent: ok ? s : null, rep: r == null ? null : r, stop: p == null ? null : p, cum: ok ? cs : null, cr: cr, cp: cp, live: !!x.day_in_progress });
    }
    return { rows: rows, cs: cs, cr: cr, cp: cp, known: known };
  }
  function card() {
    var d = STATE.data, w = el('div', 'margin:0 0 10px;padding:12px;border-radius:16px;background:#141c26;border:1px solid #2a3544;color:#e8edf3;font:14px/1.4 system-ui,sans-serif');
    w.id = 'ctsb'; w.setAttribute('data-ctsb', '1');
    var hd = el('div', 'display:flex;justify-content:space-between;align-items:baseline;margin-bottom:8px');
    hd.appendChild(el('b', 'font-size:16px', 'Scoreboard'));
    hd.appendChild(el('span', 'font-size:13px;color:#9fb0c3', 'last ' + ((d.days || []).length) + ' days'));
    w.appendChild(hd);
    var B = build(d);
    if (!B.known) { w.appendChild(el('div', 'font-size:14px;color:#9fb0c3', 'No sending counts are known yet.')); return w; }
    var g = el('div', 'display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:8px');
    [['Sent', nf(B.cs), '#e8edf3'], ['Reply rate', pct(B.cr, B.cs), '#4fd16a'], ['Stop rate', pct(B.cp, B.cs), '#ff6b6b']].forEach(function (a) {
      var t = el('div', 'background:#1c2735;border-radius:10px;padding:8px 8px'); t.appendChild(el('div', 'font-size:13px;color:#9fb0c3', a[0])); t.appendChild(el('div', 'font-size:22px;font-weight:700;color:' + a[2], a[1])); g.appendChild(t);
    });
    w.appendChild(g);
    var lg = el('div', 'display:flex;gap:14px;font-size:13px;color:#9fb0c3;margin-bottom:2px');
    lg.appendChild(el('span', '', 'Blue: sent so far')); lg.appendChild(el('span', 'color:#4fd16a', 'Green: replies')); lg.appendChild(el('span', 'color:#ff6b6b', 'Red: stops')); w.appendChild(lg);
    var NS = 'http://www.w3.org/2000/svg', W = 345, H = 150, L = 34, R = 337, T = 8, Bt = 122, n = B.rows.length;
    var svg = document.createElementNS(NS, 'svg'); svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H); svg.style.cssText = 'width:100%;display:block;touch-action:none'; svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', 'Chart of emails sent so far: ' + nf(B.cs) + ' in total, ' + nf(B.cr) + ' replies, ' + nf(B.cp) + ' stops');
    var mx = Math.max(10, Math.ceil(B.cs / 100) * 100);
    function X(i) { return L + i * (R - L) / Math.max(1, n - 1); }
    function Y(v) { return Bt - v / mx * (Bt - T); }
    function ln(x1, y1, x2, y2, c) { var e = document.createElementNS(NS, 'line'); e.setAttribute('x1', x1); e.setAttribute('x2', x2); e.setAttribute('y1', y1); e.setAttribute('y2', y2); e.setAttribute('stroke', c); svg.appendChild(e); }
    function tx(x, y, s, a) { var e = document.createElementNS(NS, 'text'); e.setAttribute('x', x); e.setAttribute('y', y); e.setAttribute('font-size', '11'); e.setAttribute('fill', '#9fb0c3'); if (a) e.setAttribute('text-anchor', a); e.textContent = s; svg.appendChild(e); }
    [0, mx / 2, mx].forEach(function (v) { ln(L, Y(v), R, Y(v), '#2a3544'); tx(L - 4, Y(v) + 4, nf(v), 'end'); });
    var seg = '', pr = '', ps = '', i;
    for (i = 0; i < n; i++) { var r = B.rows[i]; if (r.cum === null) { seg += ' '; continue; } seg += (seg.slice(-1) === ' ' || seg === '' ? 'M' : 'L') + X(i) + ' ' + Y(r.cum); }
    var path = document.createElementNS(NS, 'path'); path.setAttribute('d', seg); path.setAttribute('fill', 'none'); path.setAttribute('stroke', '#5aa2ff'); path.setAttribute('stroke-width', '2.5'); path.setAttribute('stroke-linejoin', 'round'); svg.appendChild(path);
    var sc = mx > 0 ? 1 : 1, mr = Math.max(1, B.cr, B.cp);
    function Z(v) { return Bt - v / mr * (Bt - T) * 0.45; }
    var pa = '', pb = '';
    for (i = 0; i < n; i++) { var q = B.rows[i]; if (q.cum === null) { pa += ' '; pb += ' '; continue; } pa += (pa.slice(-1) === ' ' || pa === '' ? 'M' : 'L') + X(i) + ' ' + Z(q.cr); pb += (pb.slice(-1) === ' ' || pb === '' ? 'M' : 'L') + X(i) + ' ' + Z(q.cp); }
    var p1 = document.createElementNS(NS, 'path'); p1.setAttribute('d', pa); p1.setAttribute('fill', 'none'); p1.setAttribute('stroke', '#4fd16a'); p1.setAttribute('stroke-width', '2'); svg.appendChild(p1);
    var p2 = document.createElementNS(NS, 'path'); p2.setAttribute('d', pb); p2.setAttribute('fill', 'none'); p2.setAttribute('stroke', '#ff6b6b'); p2.setAttribute('stroke-width', '2'); p2.setAttribute('stroke-dasharray', '2 4'); p2.setAttribute('stroke-linecap', 'round'); svg.appendChild(p2);
    var firstK = 0; for (i = 0; i < n; i++) { if (B.rows[i].cum !== null) { firstK = i; break; } }
    tx(L, 142, dl(B.rows[0].date)); tx(R, 142, dl(B.rows[n - 1].date), 'end');
    var unk = n - B.known;
    if (unk > 0) tx((L + X(firstK)) / 2 + 2, 70, firstK > 1 ? 'unknown' : '', 'middle');
    var mark = document.createElementNS(NS, 'line'); mark.setAttribute('y1', T); mark.setAttribute('y2', Bt); mark.setAttribute('stroke', '#9fb0c3'); mark.style.display = 'none'; svg.appendChild(mark);
    w.appendChild(svg);
    var info = el('div', 'text-align:center;font-size:14px;min-height:22px;margin:2px 0 6px', 'Tap a day, or use the arrows'); info.setAttribute('aria-live', 'polite'); w.appendChild(info);
    function pick(i) {
      if (i < 0) i = 0; if (i > n - 1) i = n - 1; STATE.sel = i; var r = B.rows[i];
      mark.setAttribute('x1', X(i)); mark.setAttribute('x2', X(i)); mark.style.display = '';
      info.textContent = r.sent === null ? dl(r.date) + ': unknown' : dl(r.date) + (r.live ? ' (so far today)' : '') + ': ' + nf(r.sent) + ' sent, ' + (r.rep == null ? 'replies unknown' : r.rep + ' replies') + ', ' + (r.stop == null ? 'stops unknown' : r.stop + ' stops') + '. Running: ' + nf(r.cum) + ' sent, ' + pct(r.cr, r.cum) + ' replies, ' + pct(r.cp, r.cum) + ' stops';
    }
    svg.addEventListener('click', function (e) { var b = svg.getBoundingClientRect(), x = (e.clientX - b.left) / b.width * W; pick(Math.round((x - L) / (R - L) * (n - 1))); });
    var nav = el('div', 'display:flex;gap:8px');
    [['Earlier day', '\u2190', -1], ['Later day', '\u2192', 1]].forEach(function (a) {
      var b = el('button', 'flex:1;min-height:44px;border-radius:10px;border:1px solid #2a3544;background:#1c2735;color:#e8edf3;font:600 16px system-ui', a[1]); b.type = 'button'; b.setAttribute('aria-label', a[0]);
      b.addEventListener('click', function () { pick(STATE.sel < 0 ? n - 1 : STATE.sel + a[2]); }); nav.appendChild(b);
    });
    w.appendChild(nav);
    var fb = el('button', 'width:100%;min-height:44px;margin-top:8px;border-radius:10px;border:1px solid #5aa2ff;background:#1c2735;color:#e8edf3;font:600 16px system-ui', 'Full email picture'); fb.type = 'button';
    fb.addEventListener('click', function () { if (typeof window.ctOpenEmailBoard === 'function') window.ctOpenEmailBoard(); }); w.appendChild(fb);
    if (unk > 0) w.appendChild(el('div', 'font-size:13px;color:#9fb0c3;margin-top:8px', unk + ' earlier days have no trustworthy count, so they show as unknown and are left out of the totals.'));
    pick(n - 1);
    return w;
  }
  function mount() {
    if (STATE.owner !== true || !STATE.data) return;
    var scr = document.querySelector('#lnow'); scr = scr && scr.closest('.scr');
    if (!scr || scr.querySelector('#ctsb')) return;
    scr.insertBefore(card(), scr.firstChild);
  }
  function tick() { if (STATE.owner === false) return; if (STATE.owner === null) { load(); return; } mount(); }
  load();
  new MutationObserver(function () { if (STATE.owner === true && STATE.data) mount(); }).observe(document.documentElement, { childList: true, subtree: true });
  setInterval(tick, 3000);
})();
