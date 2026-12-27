/* Ezeke Dec 13: document requests with due dates, inside the claim folder.
   From a binder the adjuster asks anyone on that claim for something (the homeowner, the roofer who tarped,
   the restoration company) or sets a reminder for himself. The homeowner sees it in her thread. A contractor
   gets it by text with a link that files the upload in this binder. Reminders come closer together as the
   due date nears. What comes back lands in the binder's Documents and closes the request.
   Sample only: state lives in this page. The real app needs the server work listed in the Atlas ticket. */
(function () {
  var DAY = 864e5;
  function d0(x) { var d = new Date(x); d.setHours(0, 0, 0, 0); return d; }
  var TODAY = d0(Date.now());
  function add(n) { return new Date(TODAY.getTime() + n * DAY); }
  function friday() { var n = (5 - TODAY.getDay() + 7) % 7; return add(n < 2 ? n + 7 : n); }
  function iso(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function pd(s) { var p = String(s).split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
  var WD = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], MO = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  function fd(s) { var d = pd(s); return WD[d.getDay()] + ', ' + MO[d.getMonth()] + ' ' + d.getDate(); }
  function left(s) { var n = Math.round((pd(s) - TODAY) / DAY); return n < 0 ? (-n) + (n === -1 ? ' day' : ' days') + ' late' : n === 0 ? 'due today' : n === 1 ? 'due tomorrow' : 'due ' + WD[pd(s).getDay()]; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function it(a) { return a.map(function (n) { return { n: n, got: 0 }; }); }

  var R = [
    { id: 'g1', tid: 'm4', tab: 'Kitchen', to: 'Gloria', role: 'home', items: it(['Garbage disposal receipt']), due: iso(friday()), made: iso(TODAY),
      note: 'I know you don\'t have the receipt anymore. Look through your credit card statements for the charge, then take that card to Home Depot. They can pull up the receipt from the card. Scan it into your binder.', log: [] },
    /* Ezeke Dec 13: Esther notices what's missing and asks the adjuster first; only on his Yes does she ask the homeowner */
    { id: 'e1', tid: 'm4', tab: 'Wind', to: 'Gloria', role: 'esther', ask: 1, items: it(['Photo of the bedroom ceiling']), due: iso(add(3)), made: iso(TODAY), note: '', log: [],
      reply: 'Sure, here it is. The stain is right over the bed.', photo: '/assets/claimphotos/ceiling2.jpg' },
    { id: 'g2', tid: 'm4', tab: 'Wind', to: 'Me', role: 'me', items: it(['Check in with Mark Ellis to confirm Friday at 1']), due: iso(add(Math.max(1, (4 - TODAY.getDay() + 7) % 7 || 7))), made: iso(TODAY), note: '', log: [] },
    { id: 's1', tid: 'm8', tab: 'Wind', to: 'Tidewater Roof & Tarp', who: 'Dale Hutchins', role: 'ctr', items: it(['Tarp photos', 'Invoice']), due: iso(add(3)), made: iso(add(-1)),
      note: 'For the insurance company: photos of the roof before and after the tarp, and your invoice.', log: ['Asked by text, with an upload link'] },
    { id: 's2', tid: 'm8', tab: 'Water', to: 'ELR Restoration', who: 'Marcus Bell', role: 'ctr', items: [{ n: 'Photos', got: 1 }, { n: 'Estimate', got: 0 }, { n: 'Invoice', got: 0 }, { n: 'Drying logs', got: 0 }], due: iso(friday()), made: iso(add(-1)),
      note: 'Everything for the water claim: your estimate, invoice, drying logs and photos.', log: ['Asked by text, with an upload link', 'Photos came in'] }
  ];
  var S = { open: 'e1', form: null, sent: {} };
  var CHIPS = { home: ['Receipt', 'Photos of the damage', 'Policy pages', 'Repair invoice'], ctr: ['Photos', 'Invoice', 'Estimate', 'Drying logs', 'Moisture readings'], me: [] };

  /* reminders come closer together as the due date nears: 4 days out, 2 days out, the day before, then 9 AM and 3 PM on the day */
  function plan(r) {
    var due = pd(r.due), out = [], seen = {};
    [-4, -2, -1, 0, 0.5].forEach(function (o) { var d = new Date(due.getTime() + Math.floor(o) * DAY); if (d < TODAY) return; var k = iso(d) + (o === 0.5 ? 'p' : ''); if (seen[k]) return; seen[k] = 1; out.push(WD[d.getDay()] + (o === 0 ? ' 9 AM' : o === 0.5 ? ' 3 PM' : '')); });
    if (!out.length) out.push('every morning until it comes in');
    return out;
  }
  function open(r) { return r.items.some(function (x) { return !x.got; }); }
  function people(t, tab) {
    var f = t.name.split(' ')[0], o = [[f, 'home', f + ' (homeowner)']], b = t.bin || {}, seen = {};
    (b.tabs || []).forEach(function (c) { if (tab && c.k !== tab) return; var v = c.ctr; if (Array.isArray(v)) { var co = String(v[1]).split(' · ')[1] || v[0]; if (!seen[co]) { seen[co] = 1; o.push([co, 'ctr', co + ' (' + String(v[1]).split(' · ')[0] + ')', v[0]]); } } });
    (t.picked || []).forEach(function (p) { if (!seen[p]) { seen[p] = 1; o.push([p, 'ctr', p + ' (contractor)']); } });
    o.push(['Me', 'me', 'Me (a reminder)']);
    return o;
  }
  function mine(t, tab) { return R.filter(function (r) { return r.tid === t.id && (!tab || r.tab === tab); }); }

  function rowHtml(r, tab) {
    var o = open(r), late = pd(r.due) <= TODAY, n = r.items.filter(function (x) { return x.got; }).length;
    var lbl = r.role === 'esther' ? 'Esther asks' : r.role === 'me' ? 'Reminder' : 'Waiting on ' + r.to;
    var what = r.items.length > 1 ? r.items.length + ' items' + (n ? ', ' + n + ' in' : '') : r.items[0].n;
    var h = '<div class="matt rqr' + (late ? '' : ' w') + (S.open === r.id ? ' on' : '') + '" data-rq="o|' + r.id + '"><i></i><span><b>' + esc(lbl) + '</b> ' + esc(what) + (tab ? '' : ' · ' + esc(r.tab)) + '</span><small>' + (r.role === 'esther' ? 'missing' : esc(left(r.due))) + '</small><em>' + (S.open === r.id ? '&#8964;' : '&#8250;') + '</em></div>';
    if (S.open !== r.id) return h;
    if (r.role === 'esther') return h + '<div class="rqd"><p class="rqn" style="margin:0">' + esc(r.to) + '\'s ' + esc(r.tab.toLowerCase()) + ' claim is still missing a ' + esc(r.items[0].n.charAt(0).toLowerCase() + r.items[0].n.slice(1)) + '. Want me to follow up with ' + esc(r.to) + '?</p><div class="rqb"><button data-rq="y|' + r.id + '" class="g">Yes, follow up</button><button data-rq="z|' + r.id + '">Not now</button></div></div>';
    h += '<div class="rqd">' + r.items.map(function (x, i) { return '<div class="rqi' + (x.got ? ' d' : '') + '"><i>' + (x.got ? '&#10003;' : '') + '</i><span>' + esc(x.n) + '</span>' + (x.got ? '<small>in the binder</small>' : '') + '</div>'; }).join('') +
      (r.note ? '<p class="rqn">' + esc(r.note) + '</p>' : '') +
      '<p class="rqm">' + (r.role === 'home' ? 'In ' + esc(r.to) + '\'s thread. ' : r.role === 'ctr' ? 'Sent to ' + esc(r.who || r.to) + ' by text, with a link that files it here. ' : '') +
      'Due ' + esc(fd(r.due)) + '. ' + (r.role === 'me' ? 'You get a nudge ' : 'Reminders ') + esc(plan(r).join(', ')) + '.</p>' +
      (r.log.length ? '<p class="rqm">' + r.log.map(esc).join(' · ') + '</p>' : '') +
      '<div class="rqb">' + (r.role === 'me' ? '<button data-rq="x|' + r.id + '" class="g">Done</button>' : '<button data-rq="r|' + r.id + '" class="g">Remind now</button>') + '<button data-rq="c|' + r.id + '">Cancel</button></div></div>';
    return h;
  }
  function formHtml(t, tab) {
    var f = S.form, ps = people(t, tab), p = ps.filter(function (x) { return x[0] === f.to; })[0] || ps[0], role = p[1];
    return '<div class="rqd rqf"><p class="rqh">' + (role === 'me' ? 'Set a reminder' : 'Request something') + (tab ? ' · ' + esc(tab) : '') + '</p>' +
      '<label>To<select data-rqf="to">' + ps.map(function (x) { return '<option value="' + esc(x[0]) + '"' + (x[0] === p[0] ? ' selected' : '') + '>' + esc(x[2]) + '</option>'; }).join('') + '</select></label>' +
      (CHIPS[role].length ? '<div class="rqc">' + CHIPS[role].map(function (c) { return '<button type="button" data-rq="k|' + esc(c) + '"' + ((',' + f.what + ',').indexOf(', ' + c + ',') >= 0 || f.what.split(', ').indexOf(c) >= 0 ? ' class="on"' : '') + '>' + esc(c) + '</button>'; }).join('') + '</div>' : '') +
      '<label>' + (role === 'me' ? 'Remind me to' : 'What you need') + '<input data-rqf="what" value="' + esc(f.what) + '" placeholder="' + (role === 'me' ? 'Check in with the desk adjuster' : 'Receipt, photos, invoice') + '"></label>' +
      (role === 'me' ? '' : '<label>Note<textarea data-rqf="note" rows="2" placeholder="Where to find it, what it is for">' + esc(f.note) + '</textarea></label>') +
      '<label>Due<input type="date" data-rqf="due" value="' + esc(f.due) + '" min="' + iso(TODAY) + '"></label>' +
      '<div class="rqb"><button data-rq="s|" class="g"' + (f.what.trim() ? '' : ' disabled') + '>' + (role === 'me' ? 'Set reminder' : 'Send request') + '</button><button data-rq="f|">Cancel</button></div></div>';
  }
  function binder(t, tab) {
    var L = mine(t, tab).filter(open);
    return L.map(function (r) { return rowHtml(r, tab); }).join('') + (S.form && S.form.tid === t.id ? formHtml(t, tab) : '<button class="rqadd" data-rq="n|">+ Request a document or set a reminder</button>');
  }
  function msg(t, id, mi) {
    var r = R.filter(function (x) { return x.id === id; })[0]; if (!r) return '';
    var o = open(r);
    return '<div class="mtr c" id="mm' + mi + '"><div class="mtm c rqm2"><p class="rqh">Request · due ' + esc(fd(r.due)) + '</p>' +
      r.items.map(function (x) { return '<div class="rqi' + (x.got ? ' d' : '') + '"><i>' + (x.got ? '&#10003;' : '') + '</i><span>' + esc(x.n) + '</span></div>'; }).join('') +
      (r.note ? '<p>' + esc(r.note) + '</p>' : '') + '<small>' + (o ? esc(r.to) + ' adds a photo or file right here, and it files in her binder.' : 'Got it. It is in your binder.') + '</small></div></div>';
  }

  function tabOf(t, k) { var b = t.bin || {}; return (b.tabs || []).filter(function (c) { return c.k === k; })[0]; }
  function notify(a, b2) { try { var f = window.__ctNotifyFn || (top && top.__ctNotifyFn); if (f) f(a, b2, null, 'b'); } catch (e) {} }
  function arrive(t, r, all, done) {
    var who = r.role === 'home' ? r.to : r.to, c = tabOf(t, r.tab), got = [];
    r.items.forEach(function (x) { if (x.got || (!all && got.length)) return; x.got = 1; got.push(x.n); });
    if (!got.length) return;
    got.forEach(function (n) { var dn = n + ' from ' + who; if (c) { c.docs = c.docs || []; if (c.docs.indexOf(dn) < 0) c.docs.unshift(dn); } });
    t.msgs = t.msgs || [];
    if (r.role === 'home') { var rp = r.reply || 'Found it. Home Depot looked it up from my card.'; t.msgs.push(['h', rp]); if (r.photo) t.msgs.push(['h', '[photo]', r.photo]); else got.forEach(function (n) { t.msgs.push(['h', '[doc]' + n]); }); t.last = rp; t.at = 'Now'; t.unread = 1; }
    else t.msgs.push(['n', who + ' sent ' + got.join(', ').toLowerCase() + '. Filed in the ' + r.tab + ' claim.']);
    r.log.push(got.join(', ') + ' came in');
    notify(who + ' sent ' + got.join(', ').toLowerCase(), open(r) ? 'Filed in the binder. ' + r.items.filter(function (x) { return !x.got; }).length + ' still to come.' : 'Filed in the binder. Request closed.');
    if (!open(r) && S.open === r.id) S.open = '';
    done();
  }
  function act(el, t, done) {
    var v = el.dataset.rq, k = v.split('|')[0], id = v.slice(2), r = R.filter(function (x) { return x.id === id; })[0];
    if (!t) return;
    if (k === 'o') { S.open = S.open === id ? '' : id; return done(); }
    if (k === 'n') { var ps = people(t, el.closest && el.closest('[data-rqtab]') ? el.closest('[data-rqtab]').dataset.rqtab : ''); S.form = { tid: t.id, to: ps[0][0], what: '', note: '', due: iso(add(5)) }; S.open = ''; return done(); }
    if (k === 'f') { S.form = null; return done(); }
    if (k === 'k' && S.form) { var a = S.form.what ? S.form.what.split(', ') : [], i = a.indexOf(id); if (i >= 0) a.splice(i, 1); else a.push(id); S.form.what = a.join(', '); return done(); }
    if (k === 's' && S.form) {
      var f = S.form, tab = el.closest && el.closest('[data-rqtab]') ? el.closest('[data-rqtab]').dataset.rqtab : '', ps = people(t, tab), p = ps.filter(function (x) { return x[0] === f.to; })[0] || ps[0];
      if (!tab) tab = ((t.bin && t.bin.tabs && t.bin.tabs[0]) || {}).k || '';
      var items = f.what.split(/\s*,\s*/).filter(Boolean); if (!items.length) return;
      var nr = { id: 'q' + Date.now(), tid: t.id, tab: tab, to: p[0], who: p[3], role: p[1], items: it(items), note: f.note.trim(), due: f.due || iso(add(5)), made: iso(TODAY), log: [p[1] === 'ctr' ? 'Asked by text, with an upload link' : p[1] === 'home' ? 'In her thread' : 'Reminder set'] };
      R.push(nr); S.form = null; S.open = nr.id; t.msgs = t.msgs || [];
      if (p[1] === 'home') { t.msgs.push(['c', '[req]' + nr.id]); t.last = 'You: Request · ' + items.join(', '); t.at = 'Now'; }
      else if (p[1] === 'ctr') t.msgs.push(['n', 'You asked ' + p[0] + ' for ' + items.join(', ').toLowerCase() + ' by text, with a link that files it in this binder. Due ' + fd(nr.due) + '.']);
      notify(p[1] === 'me' ? 'Reminder set' : 'Request sent to ' + p[0], items.join(', ') + ' · due ' + fd(nr.due));
      if (p[1] !== 'me') setTimeout(function () { if (R.indexOf(nr) >= 0) arrive(t, nr, false, done); }, 20000);
      return done();
    }
    if (!r) return;
    if (k === 'r') { r.log.push('Reminded ' + WD[new Date().getDay()] + ' ' + new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })); if (r.role === 'home') { t.msgs.push(['c', 'Quick reminder, ' + r.to + ': I still need the ' + r.items.filter(function (x) { return !x.got; }).map(function (x) { return x.n.toLowerCase(); }).join(', ') + ' by ' + fd(r.due) + '. You can add it right here.']); t.last = 'You: reminder sent'; t.at = 'Now'; } notify('Reminder sent to ' + r.to, r.items.filter(function (x) { return !x.got; }).map(function (x) { return x.n; }).join(', ')); setTimeout(function () { if (R.indexOf(r) >= 0) arrive(t, r, r.role === 'home', done); }, 9000); return done(); }
    if (k === 'y' && r.role === 'esther') {
      var af = ''; try { af = window.ctSample && window.ctSample.scrub ? window.ctSample.scrub('Cedric') : ''; } catch (e) {} if (!af || af === 'Cedric') { try { af = window.ctSample.first(); } catch (e) { af = 'your adjuster'; } }
      r.role = 'home'; r.ask = 0; r.log.push('Esther asked ' + r.to + ' in her thread'); t.msgs = t.msgs || [];
      t.msgs.push(['a', 'Hi ' + r.to + ', it\'s Esther, ' + af + '\'s assistant. Oh, by the way, I still need a ' + r.items[0].n.charAt(0).toLowerCase() + r.items[0].n.slice(1) + ' for your ' + r.tab.toLowerCase() + ' claim. Can I get it from you? You can add it right here.']);
      t.last = 'Esther: asked for the ' + r.items[0].n.toLowerCase(); t.at = 'Now';
      notify('Esther asked ' + r.to, r.items[0].n + '. It files in the binder when it comes in.');
      setTimeout(function () { if (R.indexOf(r) >= 0) arrive(t, r, true, done); }, 8000); return done();
    }
    if (k === 'z' && r.role === 'esther') { R.splice(R.indexOf(r), 1); S.open = ''; notify('Okay, Esther won\'t follow up', 'You can still request it from the binder.'); return done(); }
    if (k === 'x') { r.items.forEach(function (x) { x.got = 1; }); S.open = ''; return done(); }
    if (k === 'c') { R.splice(R.indexOf(r), 1); S.open = ''; return done(); }
  }
  document.addEventListener('input', function (e) { var f = e.target.dataset && e.target.dataset.rqf; if (!f || !S.form) return; S.form[f] = e.target.value; if (f === 'what') { var b = e.target.closest('.rqf').querySelector('[data-rq="s|"]'); if (b) b.disabled = !e.target.value.trim(); } }, true);
  document.addEventListener('change', function (e) { var f = e.target.dataset && e.target.dataset.rqf; if (f !== 'to' || !S.form) return; S.form.to = e.target.value; S.form.what = ''; if (window.ctReq.refresh) window.ctReq.refresh(); }, true);
  var st = document.createElement('style');
  st.textContent = '#mbp .rqr small{flex:none;margin-left:auto;padding-left:6px;font:600 11px Inter,sans-serif;opacity:.8}#mbp .rqr.on{border-bottom-left-radius:0;border-bottom-right-radius:0;margin-bottom:0}' +
    '.rqd{background:#14171A;border:1px solid #2A2E35;border-radius:0 0 10px 10px;padding:8px 10px;margin:0 0 4px;font:13px/1.35 Inter,sans-serif;color:#E9EDEF}.rqf{border-radius:10px;margin-top:2px}' +
    '.rqi{display:flex;align-items:center;gap:8px;min-height:24px}.rqi i{flex:none;width:16px;height:16px;border-radius:5px;border:1.5px solid #59606A;display:grid;place-items:center;font-style:normal;font-size:11px;color:#111}.rqi.d i{background:#3DD68C;border-color:#3DD68C}.rqi.d span{color:#8696A0;text-decoration:line-through}.rqi small{margin-left:auto;color:#3DD68C;font-size:11px}' +
    '.rqn{margin:6px 0 0;color:#C9D1D6}.rqm{margin:5px 0 0;color:#8696A0;font-size:11.5px}.rqh{margin:0 0 4px;font:700 11px Inter,sans-serif;letter-spacing:.05em;text-transform:uppercase;color:#F5A524}' +
    '.rqb{display:flex;gap:6px;margin-top:8px}.rqb button,.rqc button{border:1px solid #2A2E35;background:#1C1F24;color:#E9EDEF;border-radius:8px;padding:5px 10px;font:600 12px Inter,sans-serif;cursor:pointer}.rqb button.g{background:#F5A524;border-color:#F5A524;color:#111}.rqb button:disabled{opacity:.45;cursor:default}' +
    '.rqc{display:flex;flex-wrap:wrap;gap:5px;margin:2px 0 6px}.rqc button{border-radius:999px;padding:3px 9px;font-size:11.5px}.rqc button.on{background:#F5A524;border-color:#F5A524;color:#111}' +
    '.rqf label{display:block;margin:4px 0;font:600 11px Inter,sans-serif;color:#8696A0}.rqf input,.rqf select,.rqf textarea{display:block;width:100%;box-sizing:border-box;margin-top:3px;background:#0F1113;border:1px solid #2A2E35;border-radius:8px;color:#E9EDEF;font:13px Inter,sans-serif;padding:6px 8px;color-scheme:dark}' +
    '.rqadd{display:block;width:100%;text-align:left;border:1px dashed #3A3F47;background:none;color:#F5A524;border-radius:8px;padding:6px 10px;margin:2px 0 6px;font:600 12px Inter,sans-serif;cursor:pointer}' +
    '.rqm2 .rqi span{color:inherit}.rqm2 small{display:block;margin-top:6px;opacity:.75;font-size:11.5px}.rqm2 p{margin:4px 0 0}';
  document.head.appendChild(st);
  window.ctReq = { all: function () { return R.slice(); }, binder: binder, msg: msg, act: act, refresh: null, list: function () { return R.filter(open); }, left: left, fd: fd };
})();
