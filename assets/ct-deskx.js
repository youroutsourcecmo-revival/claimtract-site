/* Dec 24 (Ezekiel): three Front Desk screens.
   1. Email tab, Replies: the reply reader (owner door, /api/captain/review/frontdesk/replies/*).
   2. Email tab, Mailboxes: the mailbox release control (owner door, /api/pages/owner/mailbox-control).
   3. Met tab, My People: people met in person (adjuster door, /api/app/people/*).
   Real mode calls the real doors, same origin. The owner doors need the owner PIN on claimtract.app: if the door answers 401 the Email tab never shows.
   Sample mode (the demo) runs the very same screens through the same code; only the network call is answered from a calm sample (about a dozen), and nothing is sent. */
(function () {
  'use strict';
  var app = document.getElementById('app'); if (!app) return;
  function isSample() { try { return typeof R === 'undefined' || !R; } catch (e) { return true; } }
  function esc(x) { return String(x == null ? '' : x).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function toast(a, b) { try { window.__ct.toast(a, b || ''); } catch (e) {} }
  function isPhone() { try { return window.innerWidth < 700 || (matchMedia('(pointer:coarse)').matches && Math.min(screen.width, screen.height) < 700); } catch (e) { return true; } }
  var RB = '/api/captain/review/frontdesk/replies', MB = '/api/pages/owner/mailbox-control', PB = '/api/app/people';

  /* ---------- styles ---------- */
  var css = document.createElement('style'); css.id = 'ctdx-css';
  css.textContent =
    '#ctdx{font-family:Inter,system-ui,sans-serif;font-size:14px;line-height:1.35}#ctdx *{box-sizing:border-box}' +
    '#ctdx .sw{display:flex;gap:6px;margin:0 0 8px}#ctdx .sw button{flex:1;min-height:40px;border-radius:10px;border:1px solid var(--ln);background:var(--cd);color:inherit;font:700 14px Inter,system-ui;cursor:pointer}#ctdx .sw button.on{background:var(--cd2);border-color:var(--go);color:var(--go)}' +
    '#ctdx .nt{font:600 13px/1.4 Inter,system-ui;color:var(--mu);margin:2px 2px 8px}#ctdx .nt.bad{color:#FF8A80}#ctdx .nt.ok{color:var(--gr)}' +
    '#ctdx .fl{display:flex;gap:6px;overflow-x:auto;margin:0 0 8px;padding-bottom:2px;-webkit-overflow-scrolling:touch}#ctdx .fl button{flex:none;min-height:40px;padding:0 12px;border-radius:99px;border:1px solid var(--ln);background:var(--cd);color:inherit;font:700 13px Inter,system-ui;cursor:pointer;white-space:nowrap}#ctdx .fl button.on{background:var(--cd2);border-color:var(--go);color:var(--go)}' +
    '#ctdx .lst{background:var(--cd);border:1px solid var(--ln);border-radius:14px;overflow:hidden}' +
    '#ctdx .rw{display:flex;gap:8px;align-items:flex-start;width:100%;text-align:left;padding:10px 12px;min-height:56px;border:0;border-top:1px solid var(--ln);background:none;color:inherit;font:inherit;cursor:pointer}#ctdx .rw:first-child{border-top:0}#ctdx .rw:active{background:var(--cd2)}' +
    '#ctdx .dt{flex:none;width:10px;height:10px;border-radius:50%;margin-top:5px;background:transparent}#ctdx .rw.un .dt{background:var(--go)}' +
    '#ctdx .mn{flex:1;min-width:0}#ctdx .l1{display:flex;gap:6px;align-items:baseline;justify-content:space-between}#ctdx .l1 b{font:700 14px Inter,system-ui;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#ctdx .rw:not(.un) .l1 b{font-weight:600}#ctdx .l1 small{flex:none;font:600 13px Inter,system-ui;color:var(--mu)}' +
    '#ctdx .sj{font:600 13px Inter,system-ui;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-top:1px}#ctdx .pv{font:500 13px/1.35 Inter,system-ui;color:var(--mu);margin-top:1px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}' +
    '.dxc{display:inline-block;font:800 13px Inter,system-ui;margin-right:6px}.dxc.stop{color:#FF8A80}.dxc.show{color:#5BD48A}.dxc.page{color:#F5A524}.dxc.keep{color:#8EB8FF}.dxc.other,.dxc.auto,.dxc.unmatched{color:#A9AEB7}' +
    '#ctdx .more{display:flex;align-items:center;justify-content:center;width:100%;min-height:44px;border:0;border-top:1px solid var(--ln);background:none;color:var(--go);font:800 14px Inter,system-ui;cursor:pointer}' +
    '#ctdx .em{padding:18px 14px;text-align:center;color:var(--mu);font:600 14px/1.4 Inter,system-ui}' +
    '#ctdx .bx{display:flex;gap:8px;align-items:center;padding:8px 12px;border-top:1px solid var(--ln)}#ctdx .bx:first-child{border-top:0}#ctdx .bxm{flex:1;min-width:0}#ctdx .bx b{display:block;font:700 13px Inter,system-ui;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#ctdx .bx .st{font:800 13px Inter,system-ui}#ctdx .bx .st.live{color:var(--gr)}#ctdx .bx .st.paused{color:#FF8A80}#ctdx .bx .st.held_by_7_day_brake{color:var(--go)}' +
    '#ctdx .bx p{margin:2px 0 0;font:500 13px/1.4 Inter,system-ui;color:var(--mu)}#ctdx .ba{display:flex;flex-direction:column;gap:6px;flex:none}#ctdx .ba .tb{min-width:84px}' +
    '#ctdx .tb,.dxs .tb{appearance:none;min-height:40px;min-width:80px;padding:0 14px;border-radius:10px;border:1px solid var(--ln);background:var(--cd2);color:inherit;font:800 14px Inter,system-ui;cursor:pointer}#ctdx .tb.go,.dxs .tb.go{background:var(--go);border-color:var(--go);color:#111}#ctdx .tb.rd,.dxs .tb.rd{color:#FF8A80}.dxs .tb[disabled]{opacity:.45;cursor:default}' +
    '#ctdx .top{display:flex;gap:8px;align-items:center;margin:0 0 8px}#ctdx .top input{flex:1;min-width:0;height:44px;border-radius:10px;border:1px solid var(--ln);background:var(--cd);color:inherit;font:700 16px Inter,system-ui;padding:0 12px}#ctdx .top input:focus{outline:2px solid var(--go)}' +
    '.dxs{position:absolute;inset:0;z-index:1900;background:var(--bg,#0F1115);color:#F4F5F7;font-family:Inter,system-ui,sans-serif;display:flex;flex-direction:column;overflow:hidden}.dxs *{box-sizing:border-box}.app.light .dxs{background:#fff;color:#16181C}' +
    '.dxs .hd{display:flex;align-items:center;gap:2px;padding:6px 6px 6px 2px;border-bottom:1px solid var(--ln,#2A2E36);flex:none}.dxs .hd button.bk{appearance:none;border:0;background:none;color:inherit;font:400 34px/1 Inter,system-ui;width:48px;height:48px;cursor:pointer;flex:none}.dxs .hd b{font:800 16px Inter,system-ui;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;flex:1;min-width:0}' +
    '.dxs .bd{flex:1;overflow:auto;padding:12px 14px 24px;-webkit-overflow-scrolling:touch}.dxs .meta{font:600 13px/1.4 Inter,system-ui;color:var(--mu,#A9AEB7);margin:0 0 8px}.dxs h4{font:800 15px Inter,system-ui;margin:0 0 4px}' +
    '.dxs .txt{white-space:pre-wrap;word-wrap:break-word;font:500 14px/1.5 Inter,system-ui;background:var(--cd,#1A1C21);border:1px solid var(--ln,#2A2E36);border-radius:12px;padding:12px;margin:8px 0}' +
    '.dxs .tick{display:flex;gap:10px;align-items:flex-start;min-height:44px;padding:10px 12px;border:1px solid var(--ln,#2A2E36);border-radius:12px;background:var(--cd,#1A1C21);margin:8px 0;font:600 14px/1.4 Inter,system-ui;cursor:pointer}.dxs .tick input{flex:none;width:24px;height:24px;margin:0;accent-color:#F5A524}' +
    '.dxs label.f{display:block;font:700 13px Inter,system-ui;color:var(--mu,#A9AEB7);margin:10px 0 4px}.dxs input[type=date],.dxs input[type=text]{width:100%;height:44px;border-radius:10px;border:1px solid var(--ln,#2A2E36);background:var(--cd,#1A1C21);color:inherit;font:600 15px Inter,system-ui;padding:0 12px}' +
    '.dxs .msg{font:700 14px/1.4 Inter,system-ui;margin:8px 0;min-height:20px}.dxs .msg.bad{color:#FF8A80}.dxs .msg.ok{color:#5BD48A}.dxs .btns{display:flex;gap:8px;margin-top:10px;flex-wrap:wrap}' +
    '.dxs .ac{display:flex;justify-content:space-between;gap:10px;padding:9px 0;border-top:1px solid var(--ln,#2A2E36);font:600 14px Inter,system-ui;min-height:40px}.dxs .ac small{color:var(--mu,#A9AEB7);font:600 13px Inter,system-ui;text-align:right}' +
    '.dxs .qr{background:#fff;border-radius:16px;padding:14px;width:min(70%,300px);aspect-ratio:1/1;margin:14px auto}.dxs .qr svg{width:100%;height:100%;display:block}';
  document.head.appendChild(css);

  /* ---------- network: real doors, or the calm sample through the same shape ---------- */
  function realApi(m, path, body, hdr) {
    var h = { 'Accept': 'application/json' }; if (/^\/api\/app\//.test(path)) h['X-CT-App'] = '1';
    if (body) h['Content-Type'] = 'application/json';
    for (var k in (hdr || {})) h[k] = hdr[k];
    return fetch(path, { method: m, credentials: 'same-origin', headers: h, body: body ? JSON.stringify(body) : undefined })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { return { s: r.status, j: j || {} }; }); })
      .catch(function () { return { s: 0, j: { ok: false, error: 'no connection' } }; });
  }
  function api(m, path, body, hdr) { return isSample() ? Promise.resolve(sample(m, path, body, hdr)) : realApi(m, path, body, hdr); }

  /* ---------- the sample (about a dozen, never hundreds) ---------- */
  var SR = null, SM = null, SP = null, SAL = [];
  function bk(minAgo) { var d = new Date(Date.now() - minAgo * 60000 + 7 * 3600000); return d.toISOString().slice(0, 16).replace('T', ' '); }
  function iso(minAgo) { return new Date(Date.now() - minAgo * 60000).toISOString(); }
  function seedR() {
    var P = [['Dana Whitfield', 'stop', 'Re: Your time', 'Please take me off this list. I am not interested.', 12, 1], ['Marcus Bell', 'show', 'Re: Quick look at your pages', 'This looks useful. Can you show me how the pages are made? I am open Thursday afternoon.', 35, 1],
      ['Priya Raman', 'page', 'Re: Your new pages', 'I looked at my page and noticed the phone number is old. Who do I tell?', 70, 1], ['Luis Ortega', 'keep', 'Re: Following up', 'Not right now, but check back in the spring. I am buried in claims until then.', 140, 1],
      ['Janelle Price', 'show', 'Re: Your pages', 'I would like to see a demo. Call me after 4 if you can.', 200, 1], ['Tom Harker', 'auto', 'Automatic reply: out of office', 'I am out of the office until January 3 with limited email access.', 260, 0],
      ['Rhea Castillo', 'other', 'Re: Hello', 'Who gave you my address? Just curious how you found me.', 420, 0], ['Glen Abbott', 'stop', 'Re: Following up', 'Remove me.', 600, 0],
      ['', 'unmatched', 'Re: Your pages', 'Thanks for reaching out. Send details to my assistant.', 800, 0], ['Nora Feldman', 'keep', 'Re: Your pages', 'Interesting. Keep me posted when the pages are live in my county.', 1300, 0],
      ['', 'auto', 'Undeliverable: mailbox full', 'The recipient mailbox is full and cannot accept messages right now.', 1700, 0], ['Calvin Reyes', 'unmatched', 'Re: Hello', 'Sorry, wrong person. I think you meant my brother.', 2300, 0]];
    SR = P.map(function (p, i) { var nm = p[0]; return { key: 'sample@one:' + (1000 + i), at: iso(p[4]), at_bangkok: bk(p[4]), mailbox: 'outreach on sample-mail.test', seq_step: i % 5 + 1, seq_of: 5, person: { lead_id: nm ? 'L' + i : null, name: nm, first: nm.split(' ')[0], email: nm ? nm[0].toLowerCase() + '***@example.test' : '', matched: !!nm }, class: p[1], stop: p[1] === 'stop', auto: p[1] === 'auto', folder: 'inbox', unread: !!p[5], matched: !!nm, text_source: 'body', subject: p[2], preview: p[3].slice(0, 180), source: 'live', text: p[3] + '\n\nSent from my phone', new_text: p[3], truncated: false, read_at: null, sender_domain: 'example.test', seq_thread: [] }; });
  }
  function seedM() {
    var N = ['alex', 'cedric', 'dana', 'eli', 'fran', 'gus', 'hana', 'ivy'], ST = ['live', 'live', 'live', 'live', 'paused', 'paused', 'held_by_7_day_brake', 'not_connected'], W = { live: 'Sending', paused: 'Paused', held_by_7_day_brake: 'Held by the 7-day brake', not_connected: 'Not connected' };
    SM = { today: new Date().toISOString().slice(0, 10), boxes: N.map(function (n, i) { var s = ST[i], live = s === 'live'; return { mailbox: n + '@sample-send.test', state: s, state_words: W[s], connected: s !== 'not_connected', can_release: s === 'paused', can_pause: live, brake_held_until_bangkok: s === 'held_by_7_day_brake' ? bk(-60 * 24 * 3).slice(0, 10) : null, paused_since_bangkok: s === 'paused' ? bk(60 * 30) : null, paused_reason: s === 'paused' ? 'bounce brake' : null, ramp_step: live ? 'Step ' + (2 + i % 3) + ' of 6' : 'Not started', ramp_level_today: live ? 2 + i % 3 : 0, todays_ceiling: live ? 20 * (2 + i % 3) : 0, todays_ceiling_note: '' }; }) };
  }
  function pauseText(mb) { return 'Pause ' + mb + ' now. No more cold email goes out from it.'; }
  function relText(mb, d) { return 'The last sending day was clean. Restart ' + mb + ' on ' + d + '.'; }
  function allText(d) { return 'The last sending day was clean. Restart every paused mailbox on ' + d + '.'; }
  function mbView() {
    var pc = 0; SM.boxes.forEach(function (b) { if (b.state === 'paused') pc++; b.release_confirm_text = b.state === 'paused' ? relText(b.mailbox, SM.today) : undefined; b.pause_confirm_text = b.can_pause ? pauseText(b.mailbox) : undefined; });
    return { ok: true, today_eastern: SM.today, default_restart_date: SM.today, gate_on: true, gate_words: 'The email check is on. Every address is checked before it is used.', ramp_words: 'Each mailbox climbs six steps, a little more each day.', mailboxes: SM.boxes, paused_count: pc, release_all_confirm_text: pc ? allText(SM.today) : null, recent_actions: SAL.slice(0, 10) };
  }
  function sample(m, path, body) {
    var u = new URL(path, 'http://x'), p = u.pathname, q = u.searchParams, j;
    if (!SR) seedR(); if (!SM) seedM();
    if (!SP) SP = [mkP('(904) 555-0142', 5, { scans: 2, views: 1 }), mkP('(904) 555-0177', 26, { scans: 1, views: 1, calls: 1 }), mkP('(912) 555-0108', 72, { scans: 1 }), mkP('(407) 555-0163', 190, { scans: 3, views: 2, texts: 1, bookings: 1 }), mkP('(305) 555-0119', 400, {})];
    if (p === RB + '/list') { var L = SR.filter(function (r) { return (!q.get('unread') || r.unread) && (!q.get('class') || r.class === q.get('class')); }), lim = +q.get('limit') || 50, off = +q.get('offset') || 0, by = {}; SR.forEach(function (r) { by[r.class] = (by[r.class] || 0) + 1; });
      return { s: 200, j: { ok: true, order: 'newest first', time_zone: 'Asia/Bangkok', counts: { total: SR.length, unread: SR.filter(function (r) { return r.unread; }).length, by_class: by }, replies: L.slice(off, off + lim), shown: Math.min(lim, Math.max(0, L.length - off)), offset: off } }; }
    if (p === RB + '/health') return { s: 200, j: { ok: true, updated_at: iso(3), mailboxes: SM.boxes.map(function (b) { return { mailbox: b.mailbox.split('@')[0] + ' on sample-send.test', state: b.connected ? 'ok' : 'not_connected', readable: b.connected, last_ok_at: iso(3) }; }), unreadable: [], not_connected: [], last_backfill: null } };
    if (p === RB + '/open' && m === 'POST') { var r = SR.filter(function (x) { return x.key === (body || {}).key; })[0]; if (!r) return { s: 404, j: { ok: false, error: 'no such reply' } }; var was = r.unread; r.unread = false; r.read_at = iso(0); return { s: 200, j: { ok: true, reply: r, marked_read: was ? 1 : 0 } }; }
    if (p === MB && m === 'GET') return { s: 200, j: mbView() };
    if (p === MB + '/confirm-text') { var b = SM.boxes.filter(function (x) { return x.mailbox === q.get('mailbox'); })[0], d = q.get('restart_date') || SM.today; if (!b || !/^\d{4}-\d\d-\d\d$/.test(d)) return { s: 400, j: { ok: false, said: 'Unknown mailbox or bad date.' } }; return { s: 200, j: { ok: true, mailbox: b.mailbox, restart_date: d, confirm_text: relText(b.mailbox, d) } }; }
    if (p === MB + '/release' && m === 'POST') { var bb = SM.boxes.filter(function (x) { return x.mailbox === body.mailbox; })[0], dd = body.restart_date || SM.today; if (!bb || bb.state !== 'paused') return { s: 409, j: { ok: false, said: 'That mailbox is not paused.', nothing_changed: true } }; if (body.confirm_text !== relText(bb.mailbox, dd) || !body.assert_clean_day) return { s: 409, j: { ok: false, said: 'The confirmation sentence did not match.', nothing_changed: true } };
      bb.state = 'live'; bb.state_words = 'Sending'; bb.can_release = false; bb.can_pause = true; bb.ramp_step = 'Step 1 of 6'; bb.todays_ceiling = 10; SAL.unshift({ when: bk(0), who: 'owner', action: 'release', mailbox: bb.mailbox, done: true, result: 'Released (sample)' }); return { s: 200, j: { ok: true, said: 'Released in the sample. Nothing was changed anywhere.', mailbox: bb.mailbox, restart_date: dd } }; }
    if (p === MB + '/release-all' && m === 'POST') { var rel = [], pd = SM.boxes.filter(function (x) { return x.state === 'paused'; }); if (body.confirm_text !== allText(SM.today) || !body.assert_clean_day) return { s: 409, j: { ok: false, said: 'The confirmation sentence did not match.', nothing_changed: true, released: [], not_released: pd.map(function (x) { return x.mailbox; }) } };
      pd.forEach(function (x) { x.state = 'live'; x.state_words = 'Sending'; x.can_release = false; x.can_pause = true; x.ramp_step = 'Step 1 of 6'; x.todays_ceiling = 10; rel.push(x.mailbox); }); SAL.unshift({ when: bk(0), who: 'owner', action: 'release-all', mailbox: 'all', done: true, result: rel.length + ' released (sample)' }); return { s: 200, j: { ok: true, said: rel.length + ' released in the sample.', released: rel, not_released: [], restart_date: SM.today } }; }
    if (p === MB + '/pause' && m === 'POST') { var pb = SM.boxes.filter(function (x) { return x.mailbox === body.mailbox; })[0]; if (!pb || !body.confirm || pb.state !== 'live') return { s: 409, j: { ok: false, said: 'That mailbox cannot be paused.', nothing_changed: true } }; pb.state = 'paused'; pb.state_words = 'Paused'; pb.can_pause = false; pb.can_release = true; pb.paused_since_bangkok = bk(0); pb.paused_reason = body.reason || 'paused by the owner'; pb.todays_ceiling = 0; SAL.unshift({ when: bk(0), who: 'owner', action: 'pause', mailbox: pb.mailbox, done: true, result: 'Paused (sample)' }); return { s: 200, j: { ok: true, said: 'Paused in the sample.', mailbox: pb.mailbox } }; }
    if (p === PB + '/met' && m === 'GET') return { s: 200, j: { ok: true, count: SP.length, people: SP } };
    if (p.indexOf(PB + '/met/') === 0) { var id = p.slice((PB + '/met/').length), pp = SP.filter(function (x) { return x.id === id; })[0]; if (!pp) return { s: 404, j: { ok: false, error: 'No such person' } }; var A = [], k; [['scan', 'scans'], ['view', 'views'], ['call', 'calls'], ['text', 'texts'], ['contact', 'contacts'], ['booking', 'bookings']].forEach(function (z) { for (k = 0; k < (pp.activity[z[1]] || 0); k++) A.push({ kind: z[0], at: new Date(Date.parse(pp.created_at) + (A.length + 1) * 3600000).toISOString() }); }); return { s: 200, j: { ok: true, person: pp, activity: A.reverse() } }; }
    if (p === PB + '/quick-text' && m === 'POST') { var dg = String((body || {}).phone || '').replace(/\D/g, ''); if (dg.length === 11 && dg[0] === '1') dg = dg.slice(1); if (dg.length !== 10) return { s: 400, j: { ok: false, error: 'That does not look like a phone number. Type the 10 digits.' } };
      var ex = SP.filter(function (x) { return x.phone === dg; })[0], cr = !ex; if (!ex) { ex = mkP('(' + dg.slice(0, 3) + ') ' + dg.slice(3, 6) + '-' + dg.slice(6), 0, {}); SP.unshift(ex); } return { s: 200, j: { ok: true, created: cr, person: ex, link: 'https://claimtract.app/sample-adjuster/?watch=video', sms_url: 'sms:+1' + dg } }; }
    if (p === PB + '/scan-code') { var svg = ''; try { var qq = qrcode(0, 'M'); qq.addData('https://claimtract.app/sample-adjuster/?watch=video'); qq.make(); svg = qq.createSvgTag({ cellSize: 4, margin: 0, scalable: true }); } catch (e) {} return { s: 200, j: { ok: true, url: 'https://claimtract.app/sample-adjuster/?watch=video', svg: svg } }; }
    return { s: 404, j: { ok: false, error: 'not found' } };
  }
  function mkP(display, minAgo, act) { var d = display.replace(/\D/g, ''); return { id: 'mp_' + (('000000000000' + d).slice(-12)), name: '', phone: d, display: display, source: 'met in person', created_at: iso(minAgo), last_at: iso(minAgo), activity: { scans: act.scans || 0, views: act.views || 0, calls: act.calls || 0, texts: act.texts || 0, contacts: act.contacts || 0, bookings: act.bookings || 0 } }; }

  /* ---------- owner check (real mode): the reply door answers 200 only with the owner PIN day cookie ---------- */
  var OWNER = null, probing = false;
  function owner() {
    if (isSample()) return true;
    if (OWNER === null && !probing) { probing = true; realApi('GET', RB + '/health').then(function (o) { OWNER = o.s === 200 && o.j && o.j.ok === true; probing = false; if (OWNER) try { window.dispatchEvent(new Event('ct-deskx')); } catch (e) {} }); }
    return OWNER === true;
  }

  /* ---------- sheets ---------- */
  var stack = [];
  function sheet(title, build) {
    var el = document.createElement('div'); el.className = 'dxs'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', title);
    el.innerHTML = '<div class="hd"><button class="bk" type="button" aria-label="Back">&#8249;</button><b>' + esc(title) + '</b></div><div class="bd"></div>';
    app.appendChild(el); stack.push(el);
    function close() { var i = stack.indexOf(el); if (i >= 0) stack.splice(i, 1); el.remove(); }
    el.querySelector('.bk').addEventListener('click', close);
    build(el.querySelector('.bd'), close, el); return el;
  }
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && stack.length) { var t = stack.pop(); t.remove(); } });
  function short(t) { var m = String(t || '').match(/^(\d{4})-(\d\d)-(\d\d)[ T](\d\d:\d\d)/); if (!m) return String(t || ''); var M = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']; return M[+m[2] - 1] + ' ' + (+m[3]) + ', ' + m[4]; }
  function shortDay(t) { var d = new Date(t); if (isNaN(d)) return ''; return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }); }
  function why(o, dflt) { var j = o.j || {}; if (o.s === 401) return 'Sign in with your owner PIN on claimtract.app, then try again.'; if (o.s === 429) return 'Slow down a moment, then try again.'; if (o.s === 0) return 'No connection. Try again.'; return j.said || j.error || dflt || 'That did not go through.'; }

  /* ---------- state ---------- */
  var S = { tab: 'replies', unread: false, cls: '', reps: null, counts: null, more: false, health: null, err: '', busy: false, mb: null, mbErr: '', recent: false, met: null, metErr: '', metMsg: '', metMsgC: '' };
  var host = null;
  function repaint() { if (!host || !host.isConnected) return; var k = host.getAttribute('data-k'); host.innerHTML = k === 'met' ? metHtml() : (S.tab === 'boxes' ? boxHtml() : repHtml()); }

  /* ---------- 1. reply reader ---------- */
  var CLS = ['stop', 'show', 'page', 'keep', 'other', 'auto', 'unmatched'], CW = { stop: 'Stop', show: 'Show', page: 'Page', keep: 'Keep', other: 'Other', auto: 'Auto', unmatched: 'Unmatched' };
  function swHtml() { return '<div class="sw" role="tablist"><button type="button" data-dx="tab:replies" class="' + (S.tab === 'replies' ? 'on' : '') + '">Replies</button><button type="button" data-dx="tab:boxes" class="' + (S.tab === 'boxes' ? 'on' : '') + '">Mailboxes</button></div>'; }
  function sampleNote() { return isSample() ? '<div class="nt">Sample data. Nothing here is real and nothing is sent.</div>' : ''; }
  function healthLine() {
    var h = S.health; if (!h) return '';
    if (!h.ok) return '<div class="nt bad">Mailbox health could not be read.</div>';
    var M = h.mailboxes || [], bad = M.filter(function (x) { return x.state !== 'ok'; }), t = M.length - bad.length + ' of ' + M.length + ' mailboxes readable';
    if (bad.length) t += '. ' + bad.map(function (x) { return esc(x.mailbox) + ' ' + (x.state === 'not_connected' ? 'is not connected' : x.state === 'unreadable' ? 'cannot be read' : 'is unknown'); }).join('. ');
    var u = h.updated_at ? ' Checked ' + esc(shortDay(h.updated_at)) + ' ' + esc(new Date(h.updated_at).toTimeString().slice(0, 5)) + '.' : '';
    return '<div class="nt ' + (bad.length ? 'bad' : '') + '">' + t + '.' + u + '</div>';
  }
  function repHtml() {
    var h = swHtml() + sampleNote() + healthLine(), c = S.counts || {}, by = c.by_class || {};
    h += '<div class="fl" role="toolbar" aria-label="Filter replies"><button type="button" data-dx="f:all" class="' + (!S.unread && !S.cls ? 'on' : '') + '">All' + (c.total != null ? ' ' + c.total : '') + '</button><button type="button" data-dx="f:unread" class="' + (S.unread ? 'on' : '') + '">Unread' + (c.unread != null ? ' ' + c.unread : '') + '</button>';
    CLS.forEach(function (k) { if (by[k] || S.cls === k) h += '<button type="button" data-dx="c:' + k + '" class="' + (S.cls === k ? 'on' : '') + '">' + CW[k] + ' ' + (by[k] || 0) + '</button>'; });
    h += '</div>';
    if (S.err) return h + '<div class="lst"><div class="em">' + esc(S.err) + '<br><button type="button" class="tb" data-dx="reload" style="margin-top:10px">Try again</button></div></div>';
    if (!S.reps) return h + '<div class="lst"><div class="em">Loading...</div></div>';
    if (!S.reps.length) return h + '<div class="lst"><div class="em">' + (S.unread || S.cls ? 'No replies match this filter.' : 'No replies yet.') + '</div></div>';
    h += '<div class="lst">' + S.reps.map(function (r, i) {
      var nm = (r.person && r.person.name) || 'Unknown sender';
      return '<button type="button" class="rw' + (r.unread ? ' un' : '') + '" data-dx="o:' + i + '" aria-label="' + esc((r.unread ? 'Unread. ' : '') + nm + '. ' + (r.subject || '')) + '"><span class="dt" aria-hidden="true"></span><span class="mn"><span class="l1"><b><span class="dxc ' + esc(r.class) + '">' + esc(CW[r.class] || r.class) + '</span>' + esc(nm) + '</b><small>' + esc(short(r.at_bangkok)) + '</small></span><div class="sj">' + esc(r.subject || '(no subject)') + '</div><div class="pv">' + esc(String(r.preview || '').slice(0, 180)) + '</div></span></button>';
    }).join('') + (S.more ? '<button type="button" class="more" data-dx="more">See more</button>' : '') + '</div>';
    return h;
  }
  function loadReplies(more) {
    if (S.busy) return; S.busy = true; S.err = '';
    var off = more && S.reps ? S.reps.length : 0, q = '?limit=50&offset=' + off + (S.unread ? '&unread=1' : '') + (S.cls ? '&class=' + S.cls : '');
    if (!more) S.reps = null; repaint();
    api('GET', RB + '/list' + q).then(function (o) {
      S.busy = false;
      if (o.s === 200 && o.j.ok) { S.counts = o.j.counts || S.counts; var L = o.j.replies || []; S.reps = more && S.reps ? S.reps.concat(L) : L; S.more = L.length >= 50; }
      else { S.err = o.s === 401 ? 'Owner PIN needed. Sign in with your PIN on claimtract.app.' : why(o, 'Replies could not be loaded.'); S.reps = S.reps || []; }
      repaint();
    });
    if (!more) api('GET', RB + '/health').then(function (o) { S.health = o.s === 200 ? o.j : null; repaint(); });
  }
  function openReply(i) {
    var r = S.reps && S.reps[i]; if (!r) return;
    sheet((r.person && r.person.name) || 'Reply', function (bd, close) {
      function draw(x, note) {
        bd.innerHTML = '<div class="meta"><span class="dxc ' + esc(x.class) + '">' + esc(CW[x.class] || x.class) + '</span>' + esc(short(x.at_bangkok)) + ' Bangkok time<br>To ' + esc(x.mailbox || '') + (x.person && x.person.email ? '<br>From ' + esc(x.person.email) : '') + (x.folder === 'spam' ? '<br>Found in spam' : '') + '</div><h4>' + esc(x.subject || '(no subject)') + '</h4>' +
          (x.text_note ? '<div class="meta">' + esc(x.text_note) + '</div>' : '') + '<div class="txt">' + esc(x.text != null ? x.text : x.preview || '') + '</div>' + (x.truncated ? '<div class="meta">' + esc(x.truncated_note || 'This is the start of a long message.') + '</div>' : '') + (note ? '<div class="msg bad">' + esc(note) + '</div>' : '');
      }
      var was = r.unread; draw(r); var bdy = bd.querySelector('.txt'); if (bdy && r.text == null) bdy.textContent = 'Opening...';
      api('POST', RB + '/open', { key: r.key }, { 'X-CT-Owner-Action': 'replies' }).then(function (o) {
        if (o.s === 200 && o.j.ok && o.j.reply) { var x = o.j.reply; S.reps[i] = x; if (was && S.counts && S.counts.unread > 0) S.counts.unread--; x.unread = false; draw(x); repaint(); }
        else draw(r, o.s === 404 ? 'That reply is gone.' : why(o, 'The full text could not be opened.'));
      });
    });
  }

  /* ---------- 2. mailbox release control ---------- */
  function boxHtml() {
    var h = swHtml() + sampleNote(), m = S.mb;
    if (S.mbErr) return h + '<div class="lst"><div class="em">' + esc(S.mbErr) + '<br><button type="button" class="tb" data-dx="reload" style="margin-top:10px">Try again</button></div></div>';
    if (!m) return h + '<div class="lst"><div class="em">Loading...</div></div>';
    h += '<div class="nt ' + (m.gate_on ? '' : 'bad') + '">' + esc(m.gate_on ? (m.gate_words || 'The email check is on.') : (m.gate_words || 'The email check is off. Releases are refused until it is on.')) + (m.ramp_words ? ' ' + esc(m.ramp_words) : '') + ' Today in Eastern time: ' + esc(m.today_eastern || '') + '.</div>';
    if (m.release_all_confirm_text) h += '<div class="top"><button type="button" class="tb go" style="flex:1" data-dx="relall">Release all paused (' + (m.paused_count || 0) + ')</button></div>';
    h += '<div class="lst">' + (m.mailboxes || []).map(function (b, i) {
      var l = [];
      l.push('<p><span class="st ' + esc(b.state) + '">' + esc(b.state_words || b.state) + '</span> &middot; ' + esc(b.ramp_step || '') + '</p>');
      if (b.todays_ceiling != null) l.push('<p>Today\'s ceiling: ' + esc(b.todays_ceiling) + (b.todays_ceiling_note ? '. ' + esc(b.todays_ceiling_note) : '') + '</p>');
      if (b.state === 'paused') l.push('<p>Paused' + (b.paused_since_bangkok ? ' since ' + esc(short(b.paused_since_bangkok)) : '') + (b.paused_reason ? '. ' + esc(b.paused_reason) : '') + '</p>');
      if (b.state === 'held_by_7_day_brake') l.push('<p>Cannot be released until ' + esc(String(b.brake_held_until_bangkok || '').slice(0, 10)) + '.</p>');
      if (b.state === 'not_connected') l.push('<p>Connecting it is done in Google.</p>');
      var act = '';
      if (b.can_release) act += '<button type="button" class="tb go" data-dx="rel:' + i + '">Release</button>';
      if (b.can_pause) act += '<button type="button" class="tb rd" data-dx="pau:' + i + '">Pause</button>';
      return '<div class="bx"><div class="bxm"><b>' + esc(b.mailbox) + '</b>' + l.join('') + '</div>' + (act ? '<div class="ba">' + act + '</div>' : '') + '</div>';
    }).join('') + '</div>';
    var ra = m.recent_actions || [];
    h += '<div class="fl" style="margin-top:8px"><button type="button" data-dx="recent" class="' + (S.recent ? 'on' : '') + '">Recent actions ' + ra.length + '</button></div>';
    if (S.recent) h += '<div class="lst">' + (ra.length ? ra.map(function (a) { return '<div class="bx"><div class="bxm"><b>' + esc(a.action) + ' &middot; ' + esc(a.mailbox) + '</b><p>' + esc(a.done ? 'Done' : 'Refused') + ' &middot; ' + esc(short(a.when)) + ' &middot; ' + esc(a.who) + (a.result ? ' &middot; ' + esc(a.result) : '') + '</p></div></div>'; }).join('') : '<div class="em">Nothing yet.</div>') + '</div>';
    return h;
  }
  function loadBoxes() {
    S.mbErr = ''; S.mb = null; repaint();
    api('GET', MB).then(function (o) {
      if (o.s === 200 && o.j.ok) S.mb = o.j; else S.mbErr = o.s === 401 ? 'Owner PIN needed. Sign in with your PIN on claimtract.app.' : (o.s === 200 ? (o.j.said || 'The mailbox list could not be read.') : why(o, 'The mailbox list could not be read.'));
      repaint();
    });
  }
  function ownerPost(path, action, body, msgEl, btn, done) {
    btn.disabled = true; msgEl.className = 'msg'; msgEl.textContent = 'Working...';
    api('POST', MB + path, body, { 'X-CT-Owner-Action': action }).then(function (o) {
      var j = o.j || {};
      if (o.s === 200 && j.ok) { done(j); return; }
      var t = why(o, 'Refused.'); if (j.nothing_changed) t += ' Nothing was changed.';
      if (j.released && j.released.length) t += ' Released: ' + j.released.join(', ') + '.';
      if (j.not_released && j.not_released.length) t += ' Not released: ' + j.not_released.join(', ') + '.';
      msgEl.className = 'msg bad'; msgEl.textContent = t; btn.disabled = false;
      if (o.s === 409 && j.released && j.released.length) loadBoxes();
    });
  }
  function relSheet(i) {
    var b = S.mb && S.mb.mailboxes[i]; if (!b) return;
    sheet('Release ' + b.mailbox, function (bd, close) {
      var def = S.mb.default_restart_date || S.mb.today_eastern, date = def, text = b.release_confirm_text || '', seq = 0;
      bd.innerHTML = '<div class="meta">' + esc(b.mailbox) + ' is paused. Releasing sends no mail by itself. It starts the climb again at step one.</div><label class="f" for="dxd">Restart date</label><input id="dxd" type="date" value="' + esc(def) + '" min="' + esc(S.mb.today_eastern || def) + '">' +
        '<label class="tick"><input type="checkbox" id="dxt1"><span id="dxs1"></span></label><label class="tick"><input type="checkbox" id="dxt2"><span>I checked: the last sending day was clean.</span></label><div class="msg" id="dxm" role="status"></div><div class="btns"><button type="button" class="tb go" id="dxg" disabled>Release</button><button type="button" class="tb" id="dxc">Cancel</button></div>';
      var d = bd.querySelector('#dxd'), t1 = bd.querySelector('#dxt1'), t2 = bd.querySelector('#dxt2'), s1 = bd.querySelector('#dxs1'), g = bd.querySelector('#dxg'), m = bd.querySelector('#dxm');
      function sync() { s1.textContent = text; g.disabled = !(t1.checked && t2.checked && text); }
      sync(); t1.onchange = t2.onchange = sync;
      d.addEventListener('change', function () {
        var v = d.value, my = ++seq; t1.checked = false; text = ''; g.disabled = true; s1.textContent = 'Getting the sentence for this date...'; m.className = 'msg'; m.textContent = '';
        if (!/^\d{4}-\d\d-\d\d$/.test(v)) { s1.textContent = 'Pick a date.'; return; }
        api('GET', MB + '/confirm-text?mailbox=' + encodeURIComponent(b.mailbox) + '&restart_date=' + encodeURIComponent(v)).then(function (o) {
          if (my !== seq) return;
          if (o.s === 200 && o.j.ok) { text = o.j.confirm_text; date = o.j.restart_date || v; sync(); } else { s1.textContent = ''; m.className = 'msg bad'; m.textContent = why(o, 'That date was refused.'); }
        });
      });
      bd.querySelector('#dxc').addEventListener('click', close);
      g.addEventListener('click', function () {
        ownerPost('/release', 'mailbox-release', { mailbox: b.mailbox, restart_date: date, assert_clean_day: true, confirm_text: text }, m, g, function (j) { toast('Released', j.said || b.mailbox); close(); loadBoxes(); });
      });
    });
  }
  function pauSheet(i) {
    var b = S.mb && S.mb.mailboxes[i]; if (!b) return;
    sheet('Pause ' + b.mailbox, function (bd, close) {
      bd.innerHTML = '<div class="meta">Pausing stops all cold email from ' + esc(b.mailbox) + ' until you release it.</div><label class="tick"><input type="checkbox" id="dxt1"><span>' + esc(b.pause_confirm_text || 'Pause this mailbox now.') + '</span></label><label class="f" for="dxr">Reason (optional)</label><input id="dxr" type="text" maxlength="120" autocomplete="off"><div class="msg" id="dxm" role="status"></div><div class="btns"><button type="button" class="tb rd" id="dxg" disabled>Pause</button><button type="button" class="tb" id="dxc">Cancel</button></div>';
      var t1 = bd.querySelector('#dxt1'), g = bd.querySelector('#dxg'), m = bd.querySelector('#dxm');
      t1.onchange = function () { g.disabled = !t1.checked; };
      bd.querySelector('#dxc').addEventListener('click', close);
      g.addEventListener('click', function () { var rs = bd.querySelector('#dxr').value.trim().slice(0, 120), body = { mailbox: b.mailbox, confirm: true }; if (rs) body.reason = rs; ownerPost('/pause', 'mailbox-pause', body, m, g, function (j) { toast('Paused', j.said || b.mailbox); close(); loadBoxes(); }); });
    });
  }
  function allSheet() {
    var mb = S.mb; if (!mb || !mb.release_all_confirm_text) return;
    sheet('Release all paused', function (bd, close) {
      bd.innerHTML = '<div class="meta">' + (mb.paused_count || 0) + ' paused. Restart date: ' + esc(mb.default_restart_date || mb.today_eastern || 'today') + '. A mailbox held by the 7-day brake stays held.</div><label class="tick"><input type="checkbox" id="dxt1"><span>' + esc(mb.release_all_confirm_text) + '</span></label><label class="tick"><input type="checkbox" id="dxt2"><span>I checked: the last sending day was clean.</span></label><div class="msg" id="dxm" role="status"></div><div class="btns"><button type="button" class="tb go" id="dxg" disabled>Release all</button><button type="button" class="tb" id="dxc">Cancel</button></div>';
      var t1 = bd.querySelector('#dxt1'), t2 = bd.querySelector('#dxt2'), g = bd.querySelector('#dxg'), m = bd.querySelector('#dxm');
      t1.onchange = t2.onchange = function () { g.disabled = !(t1.checked && t2.checked); };
      bd.querySelector('#dxc').addEventListener('click', close);
      g.addEventListener('click', function () { ownerPost('/release-all', 'mailbox-release-all', { restart_date: mb.default_restart_date, assert_clean_day: true, confirm_text: mb.release_all_confirm_text }, m, g, function (j) { toast('Released', (j.released || []).length + ' mailboxes'); close(); loadBoxes(); }); });
    });
  }

  /* ---------- 3. My People (met in person) ---------- */
  function actWords(a) { a = a || {}; var b = []; if (a.scans) b.push(a.scans + ' scan' + (a.scans > 1 ? 's' : '')); if (a.views) b.push('watched'); if (a.calls) b.push('called'); if (a.texts) b.push('texted'); if (a.contacts) b.push('saved your card'); if (a.bookings) b.push('booked'); return b.join(' · '); }
  function metHtml() {
    var h = sampleNote() + '<div class="top"><input id="dxn" type="tel" inputmode="tel" autocomplete="off" placeholder="Add a number" aria-label="Phone number to add"><button type="button" class="tb go" data-dx="add">Add</button></div>' +
      '<div class="nt ' + (S.metMsgC || '') + '" role="status">' + esc(S.metMsg || 'Type a number you just got. It lands here as met in person. Your own phone sends the text.') + '</div>' +
      '<div class="fl"><button type="button" data-dx="scan">My scan code</button></div>';
    if (S.metErr) return h + '<div class="lst"><div class="em">' + esc(S.metErr) + '<br><button type="button" class="tb" data-dx="reload" style="margin-top:10px">Try again</button></div></div>';
    if (!S.met) return h + '<div class="lst"><div class="em">Loading...</div></div>';
    if (!S.met.length) return h + '<div class="lst"><div class="em">Nobody yet. Add the first number above.</div></div>';
    return h + '<div class="lst">' + S.met.map(function (p, i) {
      return '<button type="button" class="rw" data-dx="p:' + i + '" aria-label="' + esc((p.name || p.display) + '. ' + actWords(p.activity)) + '"><span class="mn"><span class="l1"><b>' + esc(p.name || p.display || p.phone) + '</b><small>' + esc(shortDay(p.created_at)) + '</small></span><div class="sj">' + esc([p.where, actWords(p.activity) || (p.where ? '' : 'No activity yet')].filter(Boolean).join(' · ')) + '</div></span></button>';
    }).join('') + '</div>';
  }
  function loadMet() {
    S.metErr = ''; if (!S.met) repaint();
    api('GET', PB + '/met').then(function (o) {
      if (o.s === 200 && o.j.ok) S.met = o.j.people || []; else { S.metErr = o.s === 401 ? 'Sign in again to see your people.' : why(o, 'Your people could not be loaded.'); S.met = S.met || []; }
      repaint();
    });
  }
  function digits(v) { var d = String(v || '').replace(/\D/g, ''); if (d.length === 11 && d[0] === '1') d = d.slice(1); return d; }
  function addNum() {
    var inp = host && host.querySelector('#dxn'); if (!inp) return; var d = digits(inp.value);
    if (d.length !== 10) { S.metMsg = 'Type the 10 digits.'; S.metMsgC = 'bad'; repaint(); return; }
    S.metMsg = 'Adding...'; S.metMsgC = ''; repaint();
    api('POST', PB + '/quick-text', { phone: d }).then(function (o) {
      var j = o.j || {};
      if (o.s === 200 && j.ok) {
        S.metMsg = j.already ? 'Already in your Messages.' : (j.created ? 'Added to My People.' : 'Already in My People.') + (isSample() ? ' Sample only: nothing was sent.' : ''); S.metMsgC = 'ok';
        loadMet(); if (j.person) setTimeout(function () { personSheet(j.person, j); }, 0);
      } else { S.metMsg = o.s === 401 ? 'Sign in again, then tap Add. Your number is still there.' : why(o, 'That did not go through.'); S.metMsgC = 'bad'; if (o.s === 401) { repaint(); var i2 = host && host.querySelector('#dxn'); if (i2) i2.value = d; return; } }
      repaint();
    });
  }
  function personSheet(p, qt) {
    sheet(p.name || p.display || 'Person', function (bd, close) {
      var phone = isPhone();
      bd.innerHTML = '<div class="meta">' + esc(p.display || p.phone) + '<br>Met in person' + (p.created_at ? ' &middot; ' + esc(shortDay(p.created_at)) : '') + (p.where ? '<br>Where: ' + esc(p.where) : '') + (p.note ? '<br>Note: ' + esc(p.note) : '') + '</div><div class="btns" id="dxb"></div><div class="msg" id="dxm" role="status"></div><h4>Activity</h4><div id="dxa"><div class="meta">Loading...</div></div>';
      var b = bd.querySelector('#dxb'), m = bd.querySelector('#dxm');
      function btn(t, fn) { var x = document.createElement('button'); x.type = 'button'; x.className = 'tb'; x.textContent = t; x.addEventListener('click', fn); b.appendChild(x); return x; }
      function link(cb) { if (qt && qt.link) return cb(qt); api('POST', PB + '/quick-text', { phone: p.phone }).then(function (o) { if (o.s === 200 && o.j.ok && o.j.link) { qt = o.j; cb(qt); } else { m.className = 'msg bad'; m.textContent = o.j && o.j.already ? 'This person is already in your Messages.' : why(o, 'The link could not be made.'); } }); }
      if (phone) { var a = document.createElement('a'); a.className = 'tb'; a.href = 'tel:+1' + p.phone; a.textContent = 'Call'; a.style.cssText = 'display:inline-flex;align-items:center;justify-content:center;text-decoration:none'; b.appendChild(a); }
      var tx = btn(phone ? 'Text the page' : 'Copy the page link', function () {
        link(function (q) { if (phone && !isSample()) { location.href = q.sms_url + '?&body=' + encodeURIComponent(q.link); return; } copy(q.link, m); });
      }); tx.classList.add('go');
      if (phone) btn('Copy link', function () { link(function (q) { copy(q.link, m); }); });
      api('GET', PB + '/met/' + encodeURIComponent(p.id)).then(function (o) {
        var A = bd.querySelector('#dxa'); if (!A) return;
        if (o.s !== 200 || !o.j.ok) { A.innerHTML = '<div class="meta">' + esc(o.s === 404 ? 'No such person.' : why(o, 'Activity could not be loaded.')) + '</div>'; return; }
        var L = o.j.activity || [], W = { scan: 'Scanned your code', view: 'Watched your page', call: 'Called you', text: 'Texted you', contact: 'Saved your card', booking: 'Booked a time' };
        A.innerHTML = L.length ? L.map(function (x) { return '<div class="ac"><span>' + esc(W[x.kind] || x.kind) + '</span><small>' + esc(shortDay(x.at)) + ' ' + esc(new Date(x.at).toTimeString().slice(0, 5)) + '</small></div>'; }).join('') : '<div class="meta">No activity yet. It shows here the moment they scan, watch, call or book.</div>';
      });
    });
  }
  function copy(t, m) { var ok = function () { m.className = 'msg ok'; m.textContent = 'Link copied.'; }, no = function () { m.className = 'msg bad'; m.textContent = 'Could not copy. Select it: ' + t; }; try { navigator.clipboard.writeText(t).then(ok, no); } catch (e) { no(); } }
  function scanSheet() {
    sheet('My scan code', function (bd) {
      bd.innerHTML = '<div class="meta">Loading...</div><div class="msg" id="dxm" role="status"></div>';
      api('GET', PB + '/scan-code').then(function (o) {
        if (o.s !== 200 || !o.j.ok) { bd.innerHTML = '<div class="msg bad">' + esc(o.s === 401 ? 'Sign in again to see your code.' : why(o, 'The code could not be loaded.')) + '</div>'; return; }
        var u = o.j.url || '';
        if (isPhone()) {
          bd.innerHTML = '<div class="meta">A code on this screen cannot be scanned from this phone. Send your page instead.</div><div class="btns"><button type="button" class="tb go" id="dxsh">Share my page</button><button type="button" class="tb" id="dxcp">Copy link</button></div><div class="msg" id="dxm" role="status"></div><div class="meta">' + esc(u) + '</div>';
          bd.querySelector('#dxsh').addEventListener('click', function () { var m = bd.querySelector('#dxm'); if (navigator.share) navigator.share({ url: u }).catch(function () {}); else copy(u, m); });
          bd.querySelector('#dxcp').addEventListener('click', function () { copy(u, bd.querySelector('#dxm')); });
        } else {
          bd.innerHTML = '<div class="meta">Show this to someone with a phone. Their camera opens your page with the video first.</div><div class="qr">' + (o.j.svg || '') + '</div><div class="msg" id="dxm" role="status"></div><div class="btns"><button type="button" class="tb" id="dxcp">Copy link</button></div><div class="meta">' + esc(u) + '</div>';
          bd.querySelector('#dxcp').addEventListener('click', function () { copy(u, bd.querySelector('#dxm')); });
        }
      });
    });
  }

  /* ---------- wiring ---------- */
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('#ctdx [data-dx]'); if (!b) return; e.stopPropagation();
    var a = b.getAttribute('data-dx'), k = a.split(':')[0], v = a.slice(k.length + 1);
    if (k === 'tab') { S.tab = v; if (v === 'boxes' && !S.mb) loadBoxes(); else repaint(); }
    else if (k === 'f') { S.unread = v === 'unread' ? !S.unread : false; S.cls = ''; loadReplies(); }
    else if (k === 'c') { S.cls = S.cls === v ? '' : v; S.unread = false; loadReplies(); }
    else if (k === 'o') openReply(+v);
    else if (k === 'more') loadReplies(true);
    else if (k === 'reload') { var kk = host.getAttribute('data-k'); if (kk === 'met') loadMet(); else if (S.tab === 'boxes') loadBoxes(); else loadReplies(); }
    else if (k === 'rel') relSheet(+v);
    else if (k === 'pau') pauSheet(+v);
    else if (k === 'relall') allSheet();
    else if (k === 'recent') { S.recent = !S.recent; repaint(); }
    else if (k === 'add') addNum();
    else if (k === 'p') { var p = S.met && S.met[+v]; if (p) personSheet(p); }
    else if (k === 'scan') scanSheet();
  }, true);
  document.addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.target && e.target.id === 'dxn') { e.preventDefault(); addNum(); } });

  var mounting = 0;
  function mount() {
    mounting = 0; var h = document.getElementById('ctdx'); if (!h || h.getAttribute('data-m')) { host = h || host; return; }
    host = h; h.setAttribute('data-m', '1'); var k = h.getAttribute('data-k');
    if (k === 'met') { if (!S.met || S.metErr) loadMet(); else repaint(); }
    else if (S.tab === 'boxes') { if (!S.mb) loadBoxes(); else repaint(); }
    else { if (!S.reps || S.err) loadReplies(); else repaint(); }
  }
  new MutationObserver(function () { if (!mounting && document.getElementById('ctdx') && !document.getElementById('ctdx').getAttribute('data-m')) mounting = requestAnimationFrame(mount); }).observe(app, { childList: true, subtree: true });
  window.addEventListener('ct-samples', function () { if (isSample()) { SR = SM = SP = null; S.reps = S.mb = S.met = null; } });
  window.ctDeskX = { owner: owner, host: function (k) { return '<div id="ctdx" data-k="' + k + '"></div>'; }, unread: function () { return S.counts && S.counts.unread || 0; } };
})();
