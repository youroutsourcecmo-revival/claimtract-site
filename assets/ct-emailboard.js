/* Dec 27: owner-only full email visibility screen. Opened from the Scoreboard card on Home (button "Full email picture").
   Reads GET /api/app/owner/scoreboard and /api/app/owner/scoreboard/events (real numbers; unknown stays unknown, never drawn as zero).
   Read-only: it changes nothing and never touches sending. */
(function () {
  'use strict';
  var NS = 'http://www.w3.org/2000/svg';
  var C = { bg: '#0f151d', card: '#141c26', tile: '#1c2735', line: '#2a3544', tx: '#e8edf3', mu: '#9fb0c3', blue: '#5aa2ff', grn: '#4fd16a', red: '#ff6b6b', amb: '#f5b84a' };
  var S = { d: null, ev: null, st: 'FL', n: 2, start: 3, shown: 25, root: null };
  function el(t, css, txt) { var e = document.createElement(t); if (css) e.style.cssText = css; if (txt != null) e.textContent = txt; return e; }
  function nf(n) { return Math.round(n).toLocaleString('en-US'); }
  function nu(v) { return v === null || v === undefined ? 'unknown' : nf(v); }
  function pct(a, b) { return b > 0 ? (Math.round(a / b * 1000) / 10) + '%' : 'not yet'; }
  var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], DOW = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  function pd(s) { var p = String(s).split('-'); return new Date(Date.UTC(+p[0], +p[1] - 1, +p[2], 12)); }
  function dl(s) { var p = String(s).split('-'); return MON[+p[1] - 1] + ' ' + (+p[2]); }
  function dw(s) { return DOW[pd(s).getUTCDay()] + ' ' + dl(s); }
  function addDays(s, k) { var d = pd(s); d.setUTCDate(d.getUTCDate() + k); return d.toISOString().slice(0, 10); }
  function sec(title, sub) {
    var w = el('section', 'margin:0 0 14px;padding:12px;border-radius:16px;background:' + C.card + ';border:1px solid ' + C.line);
    w.appendChild(el('h2', 'margin:0 0 4px;font-size:17px;font-weight:700;color:' + C.tx, title));
    if (sub) w.appendChild(el('div', 'font-size:13px;color:' + C.mu + ';margin:0 0 8px', sub));
    return w;
  }
  function tile(label, val, col, sub) {
    var t = el('div', 'background:' + C.tile + ';border-radius:10px;padding:8px'); t.appendChild(el('div', 'font-size:13px;color:' + C.mu, label));
    t.appendChild(el('div', 'font-size:22px;font-weight:700;color:' + (col || C.tx), val)); if (sub) t.appendChild(el('div', 'font-size:13px;color:' + C.mu, sub)); return t;
  }
  function grid(n) { return el('div', 'display:grid;grid-template-columns:repeat(' + n + ',1fr);gap:8px;margin-bottom:8px'); }
  function btn(txt, fn, css) { var b = el('button', 'min-height:44px;padding:0 14px;border-radius:10px;border:1px solid ' + C.line + ';background:' + C.tile + ';color:' + C.tx + ';font:600 15px system-ui;' + (css || ''), txt); b.type = 'button'; b.addEventListener('click', fn); return b; }
  function svgEl(t, a) { var e = document.createElementNS(NS, t); for (var k in a) e.setAttribute(k, a[k]); return e; }
  function stext(svg, x, y, s, anchor, fill) { var e = svgEl('text', { x: x, y: y, 'font-size': 11, fill: fill || C.mu }); if (anchor) e.setAttribute('text-anchor', anchor); e.textContent = s; svg.appendChild(e); }

  /* ---------- totals from the days we trust ---------- */
  function runs(days) {
    var rows = [], cs = 0, cr = 0, cp = 0, cb = 0, ca = 0, known = 0, i, x;
    for (i = 0; i < days.length; i++) {
      x = days[i]; var ok = x.emails_sent !== null && x.emails_sent !== undefined, r = x.replies ? x.replies.total : null;
      if (ok) { cs += x.emails_sent; known++; if (r != null) cr += r; if (x.stops != null) cp += x.stops; if (x.bounces != null) cb += x.bounces; if (x.answers_sent != null) ca += x.answers_sent; }
      rows.push({ d: x, ok: ok, cum: ok ? cs : null, cr: cr, cp: cp });
    }
    return { rows: rows, cs: cs, cr: cr, cp: cp, cb: cb, ca: ca, known: known };
  }

  /* ---------- sections ---------- */
  function warn(d) {
    var out = [], mb = d.mailboxes || [], q = d.queue || {}, nn = (q.new_not_yet_contacted || {}).by_mailbox || {}, i;
    for (i = 0; i < mb.length; i++) if (mb[i].replies_being_read === false) {
      out.push(mb[i].mailbox + ' is not being read, so any reply to it would go unseen. ' + (nn[mb[i].mailbox] != null ? nf(nn[mb[i].mailbox]) + ' people are assigned to it. ' : '') + (mb[i].sent_today === 0 && mb[i].sends_7d === 0 ? 'It shows no sends in the last 7 days.' : ''));
    }
    if (!out.length) return null;
    var w = el('div', 'margin:0 0 14px;padding:12px;border-radius:14px;background:#3a1d1d;border:1px solid ' + C.red + ';color:' + C.tx + ';font-size:14px;line-height:1.4');
    w.appendChild(el('b', 'display:block;margin-bottom:4px;color:' + C.red, 'Needs your eyes'));
    out.forEach(function (t) { w.appendChild(el('div', 'margin-top:4px', t)); }); return w;
  }
  function headline(d, R) {
    var w = sec('Totals', 'Only days with a trustworthy count are added up' + (R.known < (d.days || []).length ? ' (' + R.known + ' of ' + d.days.length + ' days)' : '') + '.');
    var g = grid(3);
    g.appendChild(tile('Sent', nf(R.cs))); g.appendChild(tile('Replies', nf(R.cr), C.grn, pct(R.cr, R.cs) + ' of sent')); g.appendChild(tile('Stops', nf(R.cp), C.red, pct(R.cp, R.cs) + ' of sent'));
    w.appendChild(g);
    var g2 = grid(3);
    g2.appendChild(tile('Bounce notices', nf(R.cb), C.amb, pct(R.cb, R.cs) + ' of sent')); g2.appendChild(tile('Answers sent', nf(R.ca))); g2.appendChild(tile('Delivered', 'unknown', C.mu, 'not recorded'));
    w.appendChild(g2);
    var t = d.totals || {}, rp = t.replies || {};
    w.appendChild(el('div', 'font-size:14px;color:' + C.tx, 'Replies by kind: ' + nu(rp.positive) + ' positive, ' + nu(rp.negative) + ' negative, ' + nu(rp.automatic) + ' automatic, ' + nu(rp.unclassified) + ' not yet sorted.'));
    return w;
  }
  function chartRun(d, R, plan) {
    var w = sec('Where you are, and where the plan says you will be', 'Solid blue: sent so far. Dotted blue: the planned next days, assuming no bounces. Green: running replies. Red dotted: running stops.');
    var pts = R.rows, n = pts.length, add = plan.length, tot = n + add;
    var W = 345, H = 170, L = 36, Rr = 339, T = 8, B = 138, svg = svgEl('svg', { viewBox: '0 0 ' + W + ' ' + H, role: 'img', 'aria-label': 'Chart of emails sent so far and planned' }); svg.style.cssText = 'width:100%;display:block';
    var last = R.cs + (plan.length ? plan.reduce(function (a, b) { return a + b.n; }, 0) : 0), mx = Math.max(10, Math.ceil(last / 100) * 100);
    function X(i) { return L + i * (Rr - L) / Math.max(1, tot - 1); } function Y(v) { return B - v / mx * (B - T); }
    [0, mx / 2, mx].forEach(function (v) { svg.appendChild(svgEl('line', { x1: L, x2: Rr, y1: Y(v), y2: Y(v), stroke: C.line })); stext(svg, L - 4, Y(v) + 4, nf(v), 'end'); });
    var dsh = '', i, started = false;
    for (i = 0; i < n; i++) { if (pts[i].cum === null) { started = false; continue; } dsh += (started ? 'L' : 'M') + X(i) + ' ' + Y(pts[i].cum); started = true; }
    svg.appendChild(svgEl('path', { d: dsh, fill: 'none', stroke: C.blue, 'stroke-width': 2.5, 'stroke-linejoin': 'round' }));
    if (add && pts[n - 1].cum !== null) {
      var c = pts[n - 1].cum, p2 = 'M' + X(n - 1) + ' ' + Y(c); for (i = 0; i < add; i++) { c += plan[i].n; p2 += 'L' + X(n + i) + ' ' + Y(c); }
      svg.appendChild(svgEl('path', { d: p2, fill: 'none', stroke: C.blue, 'stroke-width': 2.5, 'stroke-dasharray': '3 5', 'stroke-linecap': 'round' }));
      svg.appendChild(svgEl('line', { x1: X(n - 1), x2: X(n - 1), y1: T, y2: B, stroke: C.mu, 'stroke-dasharray': '2 3' })); stext(svg, X(n - 1), T + 10, 'today', 'middle');
    }
    var mr = Math.max(1, R.cr, R.cp); function Z(v) { return B - v / mr * (B - T) * 0.45; }
    var pa = '', pb = '', s1 = false;
    for (i = 0; i < n; i++) { if (pts[i].cum === null) { s1 = false; continue; } pa += (s1 ? 'L' : 'M') + X(i) + ' ' + Z(pts[i].cr); pb += (s1 ? 'L' : 'M') + X(i) + ' ' + Z(pts[i].cp); s1 = true; }
    svg.appendChild(svgEl('path', { d: pa, fill: 'none', stroke: C.grn, 'stroke-width': 2 }));
    svg.appendChild(svgEl('path', { d: pb, fill: 'none', stroke: C.red, 'stroke-width': 2, 'stroke-dasharray': '2 4', 'stroke-linecap': 'round' }));
    stext(svg, L, 158, dl(pts[0].d.date)); stext(svg, Rr, 158, add ? dl(plan[add - 1].date) : dl(pts[n - 1].d.date), 'end');
    w.appendChild(svg);
    var info = el('div', 'font-size:14px;color:' + C.tx + ';margin-top:6px', add ? 'Planned: ' + nf(plan.reduce(function (a, b) { return a + b.n; }, 0)) + ' more emails over the next ' + add + ' days, which would bring the running total to ' + nf(last) + '.' : 'No plan for coming days is on record.');
    w.appendChild(info);
    w.appendChild(el('div', 'font-size:13px;color:' + C.mu + ';margin-top:4px', 'Running rates so far: ' + pct(R.cr, R.cs) + ' replies, ' + pct(R.cp, R.cs) + ' stops, ' + pct(R.cb, R.cs) + ' bounce notices.'));
    return w;
  }
  function planRows(d) {
    var by = {}, mb = d.mailboxes || [];
    mb.forEach(function (m) { (m.schedule_next_7_days || []).forEach(function (x) { if (x.planned_limit != null) { by[x.date] = by[x.date] || { date: x.date, n: 0, per: [] }; by[x.date].n += x.planned_limit; by[x.date].per.push(m.mailbox + ': ' + x.planned_limit); } }); });
    return Object.keys(by).sort().map(function (k) { return by[k]; });
  }
  function lookAhead(plan) {
    var w = sec('Look ahead: planned emails per day', 'What the sender\u2019s own warm-up rules plan, with no changes from you. A planned limit is a ceiling, not a promise it all goes out.');
    if (!plan.length) { w.appendChild(el('div', 'font-size:14px;color:' + C.mu, 'No planned days are on record.')); return w; }
    plan.forEach(function (p) { var r = el('div', 'display:flex;justify-content:space-between;gap:8px;padding:8px 0;border-top:1px solid ' + C.line + ';font-size:14px'); r.appendChild(el('span', '', dw(p.date))); r.appendChild(el('b', '', p.n === 0 ? 'no sending' : nf(p.n))); w.appendChild(r); if (p.per.length > 1) w.appendChild(el('div', 'font-size:13px;color:' + C.mu + ';margin:-4px 0 6px', p.per.join(' \u00b7 '))); });
    return w;
  }
  function mailboxes(d) {
    var w = sec('Mailboxes today', 'Each sender\u2019s position. A limit of 0 on a Sunday is normal.'), mb = d.mailboxes;
    if (!mb) { w.appendChild(el('div', 'font-size:14px;color:' + C.mu, 'Not available: ' + ((d.unknown || {}).mailbox_limits || 'the sender\u2019s limits could not be read') + '.')); return w; }
    var nn = ((d.queue || {}).new_not_yet_contacted || {}).by_mailbox || {}, od = (d.queue || {}).followups_overdue_by_mailbox || {};
    mb.forEach(function (m) {
      var c = el('div', 'padding:10px;margin-bottom:8px;border-radius:12px;background:' + C.tile + ';font-size:14px;line-height:1.45');
      var hd = el('div', 'display:flex;justify-content:space-between;gap:8px;align-items:baseline'); hd.appendChild(el('b', 'word-break:break-all', m.mailbox));
      hd.appendChild(el('span', 'font-size:13px;font-weight:700;color:' + (m.status === 'live' ? C.grn : m.status === 'ramping' ? C.amb : C.red), String(m.status || 'unknown').toUpperCase())); c.appendChild(hd);
      var L = [];
      L.push('Replies are ' + (m.replies_being_read === true ? 'being read' : m.replies_being_read === false ? 'NOT being read' : 'unknown whether read'));
      if (m.status_reason) L.push(m.status_reason);
      L.push('Limit today ' + nu(m.daily_limit) + ', sent ' + nu(m.sent_today) + ', room left ' + nu(m.room_left_today) + (m.daily_limit_reason ? ' (' + m.daily_limit_reason + ')' : ''));
      L.push('Warm-up day ' + nu(m.warmup_day) + ', shared limit ' + nu(m.warmup_shared_limit));
      if (m.restart_warmup) L.push('Restart warm-up since ' + m.restart_warmup.since + ': day ' + m.restart_warmup.day + ', level ' + m.restart_warmup.level + (m.restart_warmup.held_today ? ', held today' : ''));
      L.push('Last 7 days: ' + nu(m.sends_7d) + ' sent, ' + nu(m.bounce_notices_7d) + ' bounce notices' + (m.bounce_rate_7d_pct != null ? ' (' + m.bounce_rate_7d_pct + '%)' : ''));
      if (nn[m.mailbox] != null) L.push(nf(nn[m.mailbox]) + ' people assigned who have never been contacted');
      if (od[m.mailbox] != null) L.push(nf(od[m.mailbox]) + ' follow-ups overdue');
      if (m.states_served) L.push('Serves: ' + (m.states_served.join(', ') || 'no state listed'));
      L.forEach(function (t) { c.appendChild(el('div', 'color:' + (t.indexOf('NOT being read') > -1 ? C.red : C.tx), t)); });
      w.appendChild(c);
    });
    return w;
  }
  function queue(d) {
    var q = d.queue, w = sec('Queue', 'Where people are waiting right now.');
    if (!q || q.available === false) { w.appendChild(el('div', 'font-size:14px;color:' + C.mu, 'Not available: ' + ((q && q.reason) || 'unknown') + '.')); return w; }
    var g = grid(2); g.appendChild(tile('Follow-ups overdue', nf(q.followups_overdue), q.followups_overdue > 0 ? C.amb : C.tx)); g.appendChild(tile('Never contacted', nf((q.new_not_yet_contacted || {}).total || 0))); w.appendChild(g);
    var bs = (q.new_not_yet_contacted || {}).by_state || {}; w.appendChild(el('div', 'font-size:14px;margin-bottom:6px', 'Never contacted by state: Florida ' + nu(bs.FL) + ', Texas ' + nu(bs.TX) + ', California ' + nu(bs.CA) + '.'));
    var due = q.followups_due_by_date || []; if (due.length) { w.appendChild(el('div', 'font-size:14px;font-weight:700;margin-top:6px', 'Follow-ups becoming due')); due.slice(0, 14).forEach(function (x) { var r = el('div', 'display:flex;justify-content:space-between;padding:6px 0;border-top:1px solid ' + C.line + ';font-size:14px'); r.appendChild(el('span', '', dw(x.date))); r.appendChild(el('b', '', nf(x.count))); w.appendChild(r); }); }
    if (q.note) w.appendChild(el('div', 'font-size:13px;color:' + C.mu + ';margin-top:6px', q.note));
    return w;
  }
  function byState(d) {
    var w = sec('By state', 'Florida is the only list loaded.'), s = ((d.totals || {}).states) || {};
    ['FL', 'TX', 'CA'].forEach(function (k) {
      var x = s[k] || {}, r = x.replies || {}, row = el('div', 'padding:8px 0;border-top:1px solid ' + C.line + ';font-size:14px');
      row.appendChild(el('b', '', { FL: 'Florida', TX: 'Texas', CA: 'California' }[k] + ': '));
      row.appendChild(document.createTextNode(x.emails_sent == null ? 'unknown' : nf(x.emails_sent) + ' sent, ' + nu(r.total) + ' replies, ' + nu(x.stops) + ' stops, ' + nu(x.bounces) + ' bounce notices'));
      w.appendChild(row);
    });
    if ((d.unknown || {}).states_TX_CA) w.appendChild(el('div', 'font-size:13px;color:' + C.mu + ';margin-top:6px', 'Texas and California: ' + d.unknown.states_TX_CA));
    return w;
  }
  function perDay(d, R) {
    var w = sec('Day by day', 'Tap a day for first emails, follow-ups, each mailbox and each state. Running rates are totals so far.');
    var rows = R.rows.slice().reverse();
    rows.forEach(function (r, idx) {
      var x = r.d, rep = x.replies ? x.replies.total : null, box = el('div', 'border-top:1px solid ' + C.line);
      var hd = el('button', 'width:100%;min-height:48px;text-align:left;background:none;border:0;color:' + C.tx + ';font:14px/1.35 system-ui;padding:8px 0;display:block'); hd.type = 'button'; hd.setAttribute('aria-expanded', 'false');
      var a = el('div', 'display:flex;justify-content:space-between;gap:8px'); a.appendChild(el('b', '', dw(x.date) + (x.day_in_progress ? ' (so far)' : ''))); a.appendChild(el('span', 'font-weight:700', r.ok ? nf(x.emails_sent) + ' sent' : 'unknown')); hd.appendChild(a);
      hd.appendChild(el('div', 'font-size:13px;color:' + C.mu, r.ok ? nu(rep) + ' replies \u00b7 ' + nu(x.stops) + ' stops \u00b7 ' + nu(x.bounces) + ' bounce notices \u00b7 running ' + pct(r.cr, r.cum) + ' replies, ' + pct(r.cp, r.cum) + ' stops' : 'no trustworthy count for this day'));
      var det = el('div', 'display:none;padding:0 0 10px;font-size:13px;color:' + C.tx + ';line-height:1.5');
      if (r.ok) {
        det.appendChild(el('div', '', 'First emails ' + nu(x.sent_first) + ', follow-ups ' + nu(x.sent_followup) + ', answers sent ' + nu(x.answers_sent) + (x.replies_complete === false ? '. Replies for this day may be short.' : '') + (x.sender_warmup_day != null ? '. Warm-up day ' + x.sender_warmup_day + ', limit by rule ' + nu(x.sender_limit_by_rule) : '')));
        (x.mailboxes || []).forEach(function (m) { det.appendChild(el('div', 'color:' + C.mu, m.mailbox + ': ' + nu(m.emails_sent) + ' sent, ' + nu(m.replies && m.replies.total) + ' replies, ' + nu(m.stops) + ' stops, ' + nu(m.bounces) + ' bounce notices')); });
        ['FL', 'TX', 'CA'].forEach(function (k) { var s = (x.states || {})[k]; if (s && s.emails_sent != null) det.appendChild(el('div', 'color:' + C.mu, k + ': ' + nf(s.emails_sent) + ' sent, ' + nu(s.replies && s.replies.total) + ' replies, ' + nu(s.stops) + ' stops')); });
      } else det.appendChild(el('div', 'color:' + C.mu, (d.unknown || {}).before_start || (d.unknown || {}).emails_sent || 'No trustworthy count.'));
      hd.addEventListener('click', function () { var o = det.style.display === 'none'; det.style.display = o ? 'block' : 'none'; hd.setAttribute('aria-expanded', o ? 'true' : 'false'); });
      box.appendChild(hd); box.appendChild(det); w.appendChild(box);
    });
    return w;
  }
  function listSec(title, sub, list, kind) {
    var w = sec(title, sub);
    if (list === null || list === undefined) { w.appendChild(el('div', 'font-size:14px;color:' + C.mu, 'Not available: ' + (((S.d || {}).unknown || {}).replies || 'this list could not be built') + '.')); return w; }
    if (!list.length) { w.appendChild(el('div', 'font-size:14px;color:' + C.mu, 'None in the last 30 days.')); return w; }
    list.forEach(function (x) {
      var r = el('div', 'padding:8px 0;border-top:1px solid ' + C.line + ';font-size:14px;line-height:1.4');
      r.appendChild(el('div', '', x.time_bangkok + ' Bangkok \u00b7 ' + (x.name || 'name unknown') + (x.business_name ? ', ' + x.business_name : x.business_name_reason ? ' (business: ' + x.business_name_reason + ')' : '')));
      var s = [];
      if (kind === 'reply') { s.push((x.kind || 'unsorted') + ' reply'); if (x.subject) s.push('subject: ' + x.subject); }
      if (kind === 'stop') s.push((x.how_recorded || []).join(', ') || 'how recorded unknown');
      if (kind === 'answer' && x.subject) s.push('subject: ' + x.subject);
      s.push('to ' + x.mailbox + (x.state ? ' \u00b7 ' + x.state : '') + (x.email_masked ? ' \u00b7 ' + x.email_masked : ''));
      r.appendChild(el('div', 'font-size:13px;color:' + C.mu, s.join(' \u00b7 ')));
      if (x.first_lines) r.appendChild(el('div', 'margin-top:2px', '\u201c' + x.first_lines + '\u201d'));
      if (kind === 'answer' && x.text_reason) r.appendChild(el('div', 'font-size:13px;color:' + C.mu, x.text_reason));
      w.appendChild(r);
    });
    return w;
  }
  function events() {
    var w = sec('Latest events', 'Newest first: sends, replies, stops and bounce notices. A reply that asks to stop shows twice, once as each.'), e = S.ev;
    if (!e || !e.events) { w.appendChild(el('div', 'font-size:14px;color:' + C.mu, 'The event list could not be loaded right now.')); return w; }
    w.appendChild(el('div', 'font-size:13px;color:' + C.mu + ';margin-bottom:4px', 'Showing ' + Math.min(S.shown, e.events.length) + ' of the latest ' + e.events.length + ' (' + nf(e.total_events_on_record) + ' on record).'));
    var kindWord = { sent: 'SENT', reply: 'REPLY', stop: 'STOP', bounce: 'BOUNCE' };
    e.events.slice(0, S.shown).forEach(function (x) {
      var r = el('div', 'padding:8px 0;border-top:1px solid ' + C.line + ';font-size:14px;line-height:1.4');
      var a = el('div', ''); a.appendChild(el('b', 'color:' + ({ sent: C.blue, reply: C.grn, stop: C.red, bounce: C.amb }[x.type] || C.tx), (kindWord[x.type] || x.type) + ' ')); a.appendChild(document.createTextNode(x.time_bangkok + ' Bangkok')); r.appendChild(a);
      r.appendChild(el('div', 'font-size:13px;color:' + C.mu, (x.detail || '') + ' \u00b7 ' + x.mailbox + (x.state ? ' \u00b7 ' + x.state : '') + ' \u00b7 ' + (x.business_name || (x.business_name_reason ? 'business: ' + x.business_name_reason : 'business unknown'))));
      w.appendChild(r);
    });
    if (S.shown < e.events.length) w.appendChild(btn('Show all ' + e.events.length, function () { S.shown = 999; render(); }, 'width:100%;margin-top:8px'));
    return w;
  }

  /* ---------- add-a-sender planner ---------- */
  function ramp(d) {
    var m = {}, ks = [];
    (d.days || []).forEach(function (x) { if (x.sender_warmup_day != null && x.sender_limit_by_rule != null && x.sender_limit_by_rule > 0) m[x.sender_warmup_day] = x.sender_limit_by_rule; });
    ks = Object.keys(m).map(Number).sort(function (a, b) { return a - b; });
    return { m: m, ks: ks };
  }
  function rampAt(R, k) {
    if (!R.ks.length) return null;
    if (R.m[k] != null) return R.m[k];
    var lo = R.ks[0], hi = R.ks[R.ks.length - 1];
    if (k < lo) return Math.max(1, Math.round(R.m[lo] * k / lo));
    if (k > hi) return R.m[hi];
    var a = null, b = null, i; for (i = 0; i < R.ks.length; i++) { if (R.ks[i] < k) a = R.ks[i]; if (R.ks[i] > k && b === null) b = R.ks[i]; }
    return Math.round(R.m[a] + (R.m[b] - R.m[a]) * (k - a) / (b - a));
  }
  function planner(d, R, plan) {
    var w = sec('If I add a sender', 'See where a new mailbox would fit in the plan. This changes nothing; it only shows a reality-based hypothesis.');
    var HZ = 21, today = d.days[d.days.length - 1].date, i;
    var rp = ramp(d), wk = {};
    (d.mailboxes || []).forEach(function (m) { (m.schedule_next_7_days || []).forEach(function (x) { wk[pd(x.date).getUTCDay()] = x.sending_day; }); });
    var baseBy = {}; plan.forEach(function (p) { baseBy[p.date] = p.n; });
    var wkBase = {}; plan.forEach(function (p) { wkBase[pd(p.date).getUTCDay()] = p.n; });
    var bars = [];
    for (i = 1; i <= HZ; i++) {
      var dt = addDays(today, i), dow = pd(dt).getUTCDay(), b = baseBy[dt] != null ? baseBy[dt] : (wkBase[dow] != null ? wkBase[dow] : 0), held = baseBy[dt] == null;
      var add = 0, k = i - S.start + 1;
      if (k >= 1 && rp.ks.length && wk[dow] !== false) add = S.n * rampAt(rp, k);
      bars.push({ date: dt, b: b, a: add, held: held });
    }
    var g = el('div', 'display:flex;gap:8px;margin-bottom:10px;flex-wrap:wrap');
    ['FL', 'TX', 'CA'].forEach(function (k) {
      var on = S.st === k, b = btn({ FL: 'Florida', TX: 'Texas', CA: 'California' }[k], function () { S.st = k; render(); }, 'flex:1;min-width:90px;' + (on ? 'background:' + C.blue + ';color:#06121f;border-color:' + C.blue : '')); b.setAttribute('aria-pressed', on ? 'true' : 'false'); g.appendChild(b);
    });
    w.appendChild(g);
    function slider(label, val, min, max, fn, fmt) {
      var row = el('div', 'margin-bottom:8px'), lab = el('div', 'font-size:14px;display:flex;justify-content:space-between'); lab.appendChild(el('span', '', label)); var vv = el('b', '', fmt(val)); lab.appendChild(vv); row.appendChild(lab);
      var inp = el('input', 'width:100%;height:44px;margin:0'); inp.type = 'range'; inp.min = min; inp.max = max; inp.value = val; inp.setAttribute('aria-label', label);
      inp.addEventListener('input', function () { vv.textContent = fmt(+inp.value); }); inp.addEventListener('change', function () { fn(+inp.value); render(); }); row.appendChild(inp); w.appendChild(row);
    }
    slider('New senders', S.n, 1, 5, function (v) { S.n = v; }, function (v) { return v + (v === 1 ? ' sender' : ' senders'); });
    slider('Turns on', S.start, 1, 14, function (v) { S.start = v; }, function (v) { return v === 1 ? 'tomorrow' : 'in ' + v + ' days (' + dw(addDays(today, v)) + ')'; });
    if (!rp.ks.length) { w.appendChild(el('div', 'font-size:14px;color:' + C.mu, 'There are not enough warm-up days on record to draw a ramp for a new sender yet.')); return w; }
    var W = 345, H = 150, L = 34, Rr = 339, T = 8, B = 118, svg = svgEl('svg', { viewBox: '0 0 ' + W + ' ' + H, role: 'img', 'aria-label': 'Planned emails per day with the new senders added' }); svg.style.cssText = 'width:100%;display:block';
    var mx = Math.max(10, Math.ceil(Math.max.apply(null, bars.map(function (x) { return x.b + x.a; })) / 10) * 10), bw = (Rr - L) / HZ;
    function Y(v) { return B - v / mx * (B - T); }
    [0, mx / 2, mx].forEach(function (v) { svg.appendChild(svgEl('line', { x1: L, x2: Rr, y1: Y(v), y2: Y(v), stroke: C.line })); stext(svg, L - 4, Y(v) + 4, nf(v), 'end'); });
    bars.forEach(function (x, j) {
      var xx = L + j * bw + 1.5;
      if (x.b > 0) svg.appendChild(svgEl('rect', { x: xx, y: Y(x.b), width: bw - 3, height: Y(0) - Y(x.b), fill: C.blue, opacity: x.held ? 0.45 : 1 }));
      if (x.a > 0) svg.appendChild(svgEl('rect', { x: xx, y: Y(x.b + x.a), width: bw - 3, height: Y(x.b) - Y(x.b + x.a), fill: C.amb }));
    });
    stext(svg, L, 140, dl(bars[0].date)); stext(svg, Rr, 140, dl(bars[HZ - 1].date), 'end'); w.appendChild(svg);
    var lg = el('div', 'display:flex;gap:12px;flex-wrap:wrap;font-size:13px;color:' + C.mu + ';margin:4px 0 8px'); lg.appendChild(el('span', 'color:' + C.blue, 'Blue: today\u2019s plan (pale = the same week repeated)')); lg.appendChild(el('span', 'color:' + C.amb, 'Amber: the new sender' + (S.n > 1 ? 's' : ''))); w.appendChild(lg);
    var tb = 0, ta = 0; bars.forEach(function (x) { tb += x.b; ta += x.a; });
    var g2 = grid(3); g2.appendChild(tile('Without', nf(tb), C.blue, HZ + ' days')); g2.appendChild(tile('New sender', nf(ta), C.amb)); g2.appendChild(tile('Together', nf(tb + ta), C.tx)); w.appendChild(g2);
    var rr = R.cs > 0 ? R.cr / R.cs : null, sr = R.cs > 0 ? R.cp / R.cs : null;
    if (rr != null) w.appendChild(el('div', 'font-size:14px;line-height:1.45', 'At the rates so far (' + pct(R.cr, R.cs) + ' replies, ' + pct(R.cp, R.cs) + ' stops), the new emails would bring about ' + (Math.round(ta * rr * 10) / 10) + ' more replies and ' + (Math.round(ta * sr * 10) / 10) + ' more stops. That is a reality-based hypothesis from only ' + nf(R.cr) + ' replies so far, not a promise.'));
    w.appendChild(el('div', 'font-size:13px;color:' + C.mu + ';margin-top:6px;line-height:1.45', 'The new sender\u2019s ramp is borrowed from warm-up days ' + rp.ks[0] + ' to ' + rp.ks[rp.ks.length - 1] + ' that this sender already went through, holding flat after that. The sender\u2019s real rules decide. Days with no sending follow the same weekdays as today\u2019s plan.'));
    if (S.st !== 'FL') w.appendChild(el('div', 'font-size:14px;color:' + C.amb + ';margin-top:6px;line-height:1.45', (S.st === 'TX' ? 'Texas' : 'California') + ' has no list and no mailbox yet, so these emails would need a ' + (S.st === 'TX' ? 'Texas' : 'California') + ' list loaded first. ' + (((d.unknown || {}).states_TX_CA) || '')));
    return w;
  }
  function unknownSec(d) {
    var w = sec('What we cannot know, and why', 'Shown as unknown everywhere above, never as zero.'), u = d.unknown || {}, k;
    for (k in u) if (u.hasOwnProperty(k)) { var r = el('div', 'padding:8px 0;border-top:1px solid ' + C.line + ';font-size:14px;line-height:1.4'); r.appendChild(el('b', '', k.replace(/_/g, ' ') + ': ')); r.appendChild(document.createTextNode(String(u[k]))); w.appendChild(r); }
    var df = d.definitions || {}; if (Object.keys(df).length) { w.appendChild(el('div', 'font-size:14px;font-weight:700;margin-top:10px', 'What the words mean')); for (k in df) if (df.hasOwnProperty(k)) { var q = el('div', 'padding:6px 0;font-size:13px;color:' + C.mu + ';line-height:1.4'); q.appendChild(el('b', 'color:' + C.tx, k.replace(/_/g, ' ') + ': ')); q.appendChild(document.createTextNode(String(df[k]))); w.appendChild(q); } }
    var ex = d.excluded; if (ex) { w.appendChild(el('div', 'font-size:14px;font-weight:700;margin-top:10px', 'Left out on purpose')); w.appendChild(el('div', 'font-size:13px;color:' + C.mu + ';line-height:1.4', 'Test sends ' + nu(ex.test_sends) + ', test replies ' + nu(ex.test_replies) + ', test stops ' + nu(ex.test_stops) + ', other mail not counted as replies ' + nu(ex.other_mail_not_counted_as_replies) + '. ' + (ex.how_tests_are_told || ''))); }
    (d.notes || []).forEach(function (t) { w.appendChild(el('div', 'font-size:13px;color:' + C.mu + ';margin-top:6px;line-height:1.4', t)); });
    return w;
  }

  /* ---------- shell ---------- */
  function render() {
    var root = S.root; if (!root) return; var keep = root.scrollTop; root.textContent = '';
    var bar = el('div', 'position:sticky;top:0;z-index:2;display:flex;align-items:center;justify-content:space-between;gap:8px;padding:8px 12px;background:' + C.bg + ';border-bottom:1px solid ' + C.line);
    var t = el('div', ''); t.appendChild(el('b', 'font-size:18px;display:block', 'Email picture')); t.appendChild(el('span', 'font-size:13px;color:' + C.mu, S.d ? 'Read only \u00b7 ' + (S.d.time_zone || '') : 'Loading\u2026')); bar.appendChild(t);
    var cl = btn('Close', close, 'min-width:88px'); cl.setAttribute('aria-label', 'Close the email picture'); bar.appendChild(cl); root.appendChild(bar);
    var body = el('div', 'padding:12px;max-width:640px;margin:0 auto'); root.appendChild(body);
    if (S.err) { body.appendChild(el('div', 'padding:14px;font-size:15px;color:' + C.tx, S.err)); body.appendChild(btn('Try again', open, 'width:100%')); return; }
    if (!S.d) { body.appendChild(el('div', 'padding:14px;font-size:15px;color:' + C.mu, 'Loading the numbers\u2026')); return; }
    var d = S.d, R = runs(d.days || []), plan = planRows(d), wn = warn(d);
    if (wn) body.appendChild(wn);
    body.appendChild(headline(d, R)); if (R.known) body.appendChild(chartRun(d, R, plan));
    body.appendChild(lookAhead(plan)); body.appendChild(mailboxes(d)); body.appendChild(queue(d)); body.appendChild(byState(d));
    if (R.known) body.appendChild(planner(d, R, plan));
    body.appendChild(perDay(d, R));
    body.appendChild(listSec('Replies', 'Last 30 days, newest first.', d.reply_list, 'reply'));
    body.appendChild(listSec('Stops', 'Who asked to stop, when, and how it was recorded.', d.stop_list, 'stop'));
    body.appendChild(listSec('Answers we sent', 'Our answers to replies.', d.answer_list, 'answer'));
    body.appendChild(events()); body.appendChild(unknownSec(d));
    body.appendChild(btn('Close', close, 'width:100%;margin:6px 0 24px'));
    root.scrollTop = keep;
  }
  function get(u) { return fetch(u, { credentials: 'same-origin', cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : null; }); }
  function open() {
    if (!S.root) {
      var r = el('div', 'position:fixed;left:0;top:0;right:0;bottom:0;z-index:2147483000;overflow:auto;background:' + C.bg + ';color:' + C.tx + ';font:14px/1.4 system-ui,sans-serif;-webkit-overflow-scrolling:touch'); r.id = 'ctemail'; r.setAttribute('role', 'dialog'); r.setAttribute('aria-modal', 'true'); r.setAttribute('aria-label', 'Email picture');
      document.body.appendChild(r); S.root = r; document.body.style.overflow = 'hidden'; document.addEventListener('keydown', esc);
    }
    S.err = null; S.d = null; S.ev = null; render();
    get('/api/app/owner/scoreboard').then(function (j) {
      if (!j || !j.ok) { S.err = 'The email numbers are not available right now.'; render(); return; }
      S.d = j; render();
      return get('/api/app/owner/scoreboard/events').then(function (e) { S.ev = e && e.ok ? e : null; render(); }).catch(function () { render(); });
    }).catch(function () { S.err = 'The email numbers could not be loaded. Check the connection and try again.'; render(); });
  }
  function esc(e) { if (e.key === 'Escape') close(); }
  function close() { if (S.root) { S.root.parentNode.removeChild(S.root); S.root = null; document.body.style.overflow = ''; document.removeEventListener('keydown', esc); } }
  window.ctOpenEmailBoard = open;
})();
