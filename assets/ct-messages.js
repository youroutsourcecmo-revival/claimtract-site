/* ClaimTract Messages: Live + My People + Clients in one place, like iPhone Messages (ruling Dec 4).
   Red dot = new lead (My People), yellow = client. One evergreen chat per homeowner, the assistant's lines included.
   Real mode reads /api/app/messages (Atlas); the sample shows made-up homeowners. */
(function () {
  'use strict';
  var C = window.__ct; if (!C || !C.reg) return;
  function st() { try { return C.state() || {}; } catch (e) { return {}; } }
  function real() { var s = st(); return !!(s.R && s.ME) && !/[?&]demo=/.test(location.search); }
  function first() { var m = st().ME, p = m && m.profile; return (p && (p.first_name || (p.name || '').split(' ')[0])) || 'Cedric'; }
  function esc(x) { return String(x == null ? '' : x).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var SAMPLE = [
    { id: 'm1', name: 'Mary Collins', city: 'Ponte Vedra', at: '9:42 PM', kind: 'lead', unread: 1, live: 1, last: 'Assistant: I can get Cedric a photo of that ceiling tonight.',
      msgs: [['h', 'Hi, water is coming through my kitchen ceiling. Who should I call first?'], ['a', 'I\'m Cedric\'s assistant. Is the water still coming in right now, or has it stopped?'], ['h', 'It stopped. There\'s a brown ring and the paint is bubbling.'], ['a', 'Thank you, Mary. Could you snap a photo of the ring from where you\'re standing? Cedric looks at every photo himself.'], ['h', '[photo]'], ['a', 'I can get Cedric a photo of that ceiling tonight. He normally responds very quickly, but please allow up to 24 hours, as he may be on a roof, meeting with an insurance company or helping somebody else.']] },
    { id: 'm2', name: 'Jane Ortiz', city: 'Jacksonville Beach', at: '6:15 PM', kind: 'lead', unread: 1, live: 0, last: 'Sally sent me. My water heater leaked into the garage.',
      msgs: [['h', 'Sally sent me. My water heater leaked into the garage.'], ['a', 'Thanks for reaching out, Jane. When did you first notice the water?'], ['h', 'Saturday morning.']] },
    { id: 'm3', name: 'Mike Brennan', city: 'Neptune Beach', at: 'Yesterday', kind: 'lead', unread: 0, live: 0, last: 'You: Thursday at 10 works. See you then.',
      msgs: [['h', 'A few shingles came off after the storm. Here\'s the roof from the yard.'], ['h', '[photo]'], ['c', 'Thanks Mike. I can come out Thursday at 10 for a free inspection. Does that work?'], ['h', 'Yes.'], ['c', 'Thursday at 10 works. See you then.']] },
    { id: 'm4', name: 'Sally Grant', city: 'Atlantic Beach', at: 'Mon', kind: 'client', unread: 1, live: 0, last: 'The insurance adjuster is coming Friday at 1.',
      msgs: [['c', 'Sally, your claim binder is ready. Scan every page of your declarations, front and back.'], ['h', 'Done. The insurance adjuster is coming Friday at 1.']] },
    { id: 'm5', name: 'Tom and Rita Vance', city: 'Mandarin', at: 'Nov 28', kind: 'client', unread: 0, live: 0, last: 'You: The supplement went in today.',
      msgs: [['c', 'The supplement went in today.']] }
  ];
  function raw(m, u, b) { var h = { 'X-CT-App': '1' }; if (b) h['Content-Type'] = 'application/json'; return fetch(u, { method: m, credentials: 'include', headers: h, body: b ? JSON.stringify(b) : undefined }).then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { j = j || {}; j._s = r.status; return j; }); }); }
  var list = null, loading = false, filt = 'all', q = '', open = null, pro = true, note = '';
  function load() {
    if (!real()) { list = SAMPLE; return; }
    if (loading || list) return; loading = true;
    raw('GET', '/api/app/messages').then(function (j) { if (j._s === 403) pro = false; list = (j && j.ok && j.threads) || []; loading = false; refresh(); }, function () { list = []; loading = false; refresh(); });
  }
  function ini(n) { return n.split(/\s+/).filter(Boolean).slice(0, 2).map(function (w) { return w[0]; }).join('').toUpperCase(); }
  function rows() {
    var L = (list || []).filter(function (t) { return filt === 'all' || (filt === 'people' ? t.kind === 'lead' : t.kind === 'client'); });
    if (q) { var k = q.toLowerCase(); L = L.filter(function (t) { return (t.name + ' ' + t.city + ' ' + t.last + ' ' + (t.msgs || []).map(function (m) { return m[1]; }).join(' ')).toLowerCase().indexOf(k) >= 0; }); }
    return L;
  }
  function view() {
    load();
    var all = list || [], live = all.filter(function (t) { return t.live; });
    var nP = all.filter(function (t) { return t.kind === 'lead' && t.unread; }).length, nC = all.filter(function (t) { return t.kind === 'client' && t.unread; }).length;
    var h = '<div class="msq"><input id="msq" type="search" placeholder="Search names and words" value="' + esc(q) + '" autocomplete="off"></div>';
    h += '<div class="msl" data-go="livechat"><span class="mslive"></span><b>Live now</b><span>' + (live.length ? live.map(function (t) { return esc(t.name.split(' ')[0]); }).join(', ') + ' talking with your assistant' : 'Nobody on your website this minute') + '</span><i>&#8250;</i></div>';
    h += '<div class="seg msf">' + [['all', 'All'], ['people', 'My People' + (nP ? ' <em class="r">' + nP + '</em>' : '')], ['clients', 'Clients' + (nC ? ' <em class="y">' + nC + '</em>' : '')]].map(function (f) { return '<span class="' + (filt === f[0] ? 'on' : '') + '" data-msf="' + f[0] + '">' + f[1] + '</span>'; }).join('') + '</div>';
    var R = rows();
    if (!pro) return h.replace(/<div class="seg msf">[\s\S]*$/, '') + '<div class="card" style="padding:14px;text-align:center"><b style="font-size:13px">See every homeowner by name</b><p style="font-size:11px;color:var(--mu);margin:6px 0 10px;line-height:1.45">On freemium you see that someone is talking with your assistant. Pro shows who, the whole conversation, and lets you answer from here.</p><button class="cta" data-go="plans">See Pro</button></div>';
    if (list === null) h += '<p class="mse">Loading...</p>';
    else if (!R.length) h += '<p class="mse">' + (q ? 'Nothing matches "' + esc(q) + '".' : filt === 'clients' ? 'Tap Move to Clients inside any conversation and that person shows here.' : 'When a homeowner talks to your assistant, the conversation lands here.') + '</p>';
    else h += '<div class="card msr">' + R.map(function (t) {
      return '<div class="msi" data-msopen="' + esc(t.id) + '"><span class="msa' + (t.kind === 'client' ? ' c' : '') + '">' + esc(ini(t.name)) + (t.live ? '<i class="mslive"></i>' : '') + '</span><div class="msb"><div><b>' + esc(t.name) + '</b><small>' + esc(t.at) + '</small></div><p>' + esc(t.last) + '</p><small>' + esc(t.city) + ' · ' + (t.kind === 'client' ? 'Client' : 'My People') + '</small></div>' + (t.unread ? '<span class="msd ' + (t.kind === 'client' ? 'y' : 'r') + '"></span>' : '') + '</div>';
    }).join('') + '</div>';
    return h;
  }
  function tview() {
    var t = (list || []).filter(function (x) { return x.id === open; })[0]; if (!t) return '<p class="mse">This conversation is gone.</p>';
    t.unread = 0;
    if (real() && !t._full) { t._full = 1; raw('GET', '/api/app/messages/' + encodeURIComponent(t.id)).then(function (j) { if (j && j.ok) { t.msgs = (j.msgs || []).map(function (m) { return [m[0], m[3] ? '[photo]' : m[1]]; }); } refresh(); }); }
    var h = '<div class="mth"><span class="msa' + (t.kind === 'client' ? ' c' : '') + '">' + esc(ini(t.name)) + '</span><div><b>' + esc(t.name) + '</b><small>' + esc(t.city) + ' · ' + (t.kind === 'client' ? 'Client' : 'My People') + '</small></div></div>';
    h += '<div class="mtc">' + (t.msgs || []).map(function (m) {
      var who = m[0], txt = m[1] === '[photo]' ? '<span class="mtp">Photo</span>' : esc(m[1]);
      return '<div class="mtm ' + who + '">' + (who === 'a' ? '<small>Your assistant</small>' : '') + '<p>' + txt + '</p></div>';
    }).join('') + '</div>';
    if (t.kind === 'lead') h += '<button class="ghost" data-msclient="' + esc(t.id) + '" style="margin-top:6px">Move to Clients</button>';
    if (note) h += '<p class="mse" style="padding:8px 4px;color:#C4473A">' + esc(note) + '</p>';
    h += '<div class="mti"><input id="mti" placeholder="Message ' + esc(t.name.split(' ')[0]) + '" autocomplete="off"><button class="cta" data-mssend="' + esc(t.id) + '">Send</button></div>';
    return h;
  }
  function refresh() { var el = document.getElementById('tnpv'); if (!el || !C.cur) return; if (C.cur() === 'messages') el.innerHTML = view(); else if (C.cur() === 'thread') { el.innerHTML = tview(); var c = el.querySelector('.mtc'); if (c) c.scrollTop = c.scrollHeight; } }
  C.reg('messages', 'Messages', view);
  C.reg('thread', 'Conversation', tview);
  document.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('[data-msf],[data-msopen],[data-msclient],[data-mssend]'); if (!t) return;
    e.stopPropagation();
    if (t.dataset.msf) { filt = t.dataset.msf; return refresh(); }
    if (t.dataset.msopen) { open = t.dataset.msopen; return C.go('thread'); }
    if (t.dataset.msclient) {
      var x = list.filter(function (y) { return y.id === t.dataset.msclient; })[0]; if (!x) return;
      if (!real()) { x.kind = 'client'; return refresh(); }
      raw('POST', '/api/app/messages/' + encodeURIComponent(x.id) + '/client', { signed: true }).then(function (j) { if (j.ok) { x.kind = 'client'; note = ''; } else note = j._s === 403 ? 'Moving people to Clients is part of Pro.' : 'That didn\'t save. Try again.'; refresh(); });
      return;
    }
    if (t.dataset.mssend) {
      var inp = document.getElementById('mti'), v = inp && inp.value.trim(); if (!v) return;
      var th = list.filter(function (y) { return y.id === t.dataset.mssend; })[0];
      var add = function () { th.msgs = th.msgs || []; th.msgs.push(['c', v]); th.last = 'You: ' + v; th.at = 'Now'; note = ''; refresh(); };
      if (!real()) return add();
      t.disabled = true;
      raw('POST', '/api/app/messages/' + encodeURIComponent(th.id), { text: v }).then(function (j) { if (j.ok) return add(); t.disabled = false; note = j._s === 409 ? (th.name.split(' ')[0] + ' left the chat and has no claim binder yet' + (j.phone ? '. Call ' + j.phone + '.' : '.')) : j._s === 403 ? 'Answering from here is part of Pro.' : 'Not sent. Check your connection and try again.'; refresh(); });
      return;
    }
  }, true);
  document.addEventListener('input', function (e) { if (e.target && e.target.id === 'msq') { q = e.target.value; var el = document.getElementById('tnpv'), pos = e.target.selectionStart; if (el && C.cur() === 'messages') { el.innerHTML = view(); var n = document.getElementById('msq'); n.focus(); try { n.setSelectionRange(pos, pos); } catch (x) {} } } });
  document.addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.target && e.target.id === 'mti') { var b = document.querySelector('[data-mssend]'); if (b) b.click(); } });
  window.__ctMsg = { search: function (s) { q = s || ''; filt = 'all'; C.go('messages'); }, filter: function (f) { filt = f; q = ''; C.go('messages'); } };
  var css = document.createElement('style');
  css.textContent = '.msq input{width:100%;box-sizing:border-box;border:1px solid var(--ln);background:var(--cd);border-radius:12px;padding:9px 12px;font:500 12px Inter;color:inherit;outline:none}' +
    '.msl{display:flex;align-items:center;gap:8px;margin:10px 0;padding:10px 12px;border-radius:14px;background:var(--cd);border:1px solid var(--ln);cursor:pointer;font-size:11px}.msl b{font-size:12px}.msl span:not(.mslive){flex:1;color:var(--mu);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.msl i{font-style:normal;color:var(--mu)}' +
    '.mslive{width:9px;height:9px;border-radius:50%;background:var(--gr);flex:none;box-shadow:0 0 0 3px rgba(91,212,138,.25)}.msf{margin-bottom:10px}.msf em{font-style:normal;font-size:9px;padding:0 5px;border-radius:9px;margin-left:3px;color:#fff}.msf em.r{background:#E5484D}.msf em.y{background:#D9A400}' +
    '.msr .msi{display:flex;gap:10px;align-items:center;padding:10px 12px;border-top:1px solid var(--ln);cursor:pointer}.msr .msi:first-child{border-top:0}.msa{position:relative;width:38px;height:38px;border-radius:50%;background:var(--cd2);display:grid;place-items:center;font:700 12px Inter;flex:none}.msa.c{background:var(--gd)}.msa .mslive{position:absolute;right:-1px;bottom:-1px;border:2px solid var(--cd);box-shadow:none}' +
    '.msb{flex:1;min-width:0}.msb>div{display:flex;justify-content:space-between;gap:6px}.msb b{font-size:12.5px}.msb small{font-size:9.5px;color:var(--mu)}.msb p{margin:2px 0;font-size:11px;color:var(--mu);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.msd{width:10px;height:10px;border-radius:50%;flex:none}.msd.r{background:#E5484D}.msd.y{background:#D9A400}.mse{text-align:center;color:var(--mu);font-size:11px;padding:24px 10px}' +
    '.mth{display:flex;gap:10px;align-items:center;margin-bottom:10px}.mth b{font-size:13px;display:block}.mth small{font-size:10px;color:var(--mu)}.mtc{display:flex;flex-direction:column;gap:6px;max-height:430px;overflow:auto;padding:2px}' +
    '.mtm{max-width:82%}.mtm p{margin:0;padding:8px 11px;border-radius:16px;font-size:12px;line-height:1.4;background:var(--cd);border:1px solid var(--ln)}.mtm small{font-size:9px;color:var(--mu);margin-left:8px}.mtm.a p{background:var(--cd2)}.mtm.c{align-self:flex-end}.mtm.c p{background:var(--go);color:#111;border-color:transparent}.mtp{font-weight:700}' +
    '.app.thr #gnav{display:none}.view[data-v=thread] .scr{padding-bottom:78px}.view[data-v=thread] .mtc{max-height:none}.view[data-v=thread] .mti{position:absolute;left:0;right:0;bottom:0;margin:0;z-index:5;background:#000;padding:10px 12px max(12px,env(safe-area-inset-bottom))}.view[data-v=thread] .mti input{background:#1C1F24;border-color:#2A2E35;color:#fff}' +
    '.mti{display:flex;gap:8px;margin-top:10px}.mti input{flex:1;border:1px solid var(--ln);background:var(--cd);border-radius:20px;padding:9px 12px;font:500 12px Inter;color:inherit;outline:none}.mti .cta{width:auto;padding:9px 16px;border-radius:20px}';
  document.head.appendChild(css);
})();
