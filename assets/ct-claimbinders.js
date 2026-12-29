/* THE ONE CLAIM FOLDER LIST AND VIEW (Ezekiel Dec 9: "We only have one approved claim folder, and that is the one directly attached to the chat").
   This card is the only adjuster-side list and view of claim folders: on Home (under Who's looking) and full-screen on the Claim folders screen (#cbscr).
   The demo shows the two SAMPLE claim folders on the Claim folders screen.
   Lane C (Dec 2): "Claim folders" in the Back office (free/app), Pro. A card on Today under Who's looking: the claims you took, what is new in each, and one claim open in full:
   the binder link to copy and send yourself, her timeline, your message box, "Ask for a photo", the claim facts and "where it stands", her photos and letters.
   Dec 11 (founder rule): a claim folder is issued only when an appointment is set (Set appointment in Messages, Live now or Who's looking;
   ct-livetab.js window.ctApptMade). There is no separate assign button. */
(function () {
  'use strict';
  function real() { try { return !!(window.__ct && window.__ct.api) && !/[?&]demo=/.test(location.search) && window.top === window.self; } catch (e) { return false; } }
  function api(m, u, b) { return window.__ct.api(m, u, b); }
  function esc(x) { return String(x == null ? '' : x).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function ago(iso) { var m = Math.max(0, Math.round((Date.now() - Date.parse(iso)) / 60e3)); return m < 1 ? 'just now' : m < 60 ? m + ' min ago' : m < 1440 ? Math.round(m / 60) + ' h ago' : Math.round(m / 1440) + ' d ago'; }
  var L = null, pro = true, openId = null, one = null, msg = '', busy = false, last = 0;
  var DEFAULT_REQ = 'Open the cabinet under the sink and take a picture pointing up at the bottom of the sink.';
  var css = document.createElement('style');
  css.textContent = '.cbw{margin:0 0 10px}.cbw .cbc{background:var(--cd);border:1px solid var(--ln);border-radius:16px;padding:10px 11px}' +
    '.cbw .cbh{display:flex;align-items:center;gap:8px;margin-bottom:4px}.cbw .cbh b{font-size:15px}.cbw .cbh small{margin-left:auto;color:var(--mu);font-size:13px}' +
    '.cbw .cbr{display:flex;align-items:center;gap:8px;padding:6px 0;min-height:44px;box-sizing:border-box;border-top:1px solid var(--ln);cursor:pointer}.cbw .cbr:first-of-type{border-top:0}' +
    '.cbw .cbx{flex:1;min-width:0}.cbw .cbx b{display:block;font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.cbw .cbx small{display:block;font-size:13px;color:var(--mu);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
    '.cbw .cbn{flex:none;min-width:22px;height:22px;border-radius:99px;background:#E5484D;color:#fff;font:800 13px/22px Inter,system-ui;text-align:center;padding:0 5px;box-sizing:border-box}.cbw .cbq{flex:none;font:800 13px Inter,system-ui;color:#E58A00}' +
    '.cbw .cbd{padding:2px 0 10px;font-size:13px}.cbw .cbd p{margin:4px 0}.cbw .cbd .k{color:var(--mu)}.cbw .cbd input,.cbw .cbd textarea,.cbw .cbf input{width:100%;box-sizing:border-box;border:1px solid var(--ln);border-radius:9px;padding:8px;font:16px Inter,system-ui;background:var(--cd);color:inherit;margin-top:5px}' +
    '.cbw .cbt{max-height:210px;overflow:auto;border:1px solid var(--ln);border-radius:10px;padding:6px 8px;margin:6px 0}.cbw .cbt div{margin:3px 0;font-size:13px}.cbw .cbt small{color:var(--mu)}' +
    '.cbw .cbb{display:flex;gap:6px;flex-wrap:wrap;margin-top:7px}.cbw .cbb button,.cbw .cbb a{border:1px solid var(--ln);background:var(--cd);color:inherit;border-radius:9px;padding:0 12px;min-height:40px;display:inline-flex;align-items:center;box-sizing:border-box;font:700 13px Inter,system-ui;cursor:pointer;text-decoration:none}.cbw .cbb .pri{background:#F5A524;color:#111;border-color:#F5A524}' +
    '.cbw .cbp{display:flex;gap:5px;flex-wrap:wrap;margin:6px 0}.cbw .cbp img{width:54px;height:54px;object-fit:cover;border-radius:7px}.cbw .cbm{margin-top:6px;font-size:13px;color:#E58A00}.cbw .cbe{font-size:13px;color:var(--mu);padding:2px 0 4px}' +
    '.cbw .cbb .cbcall{font-size:13px;min-height:40px;min-width:84px}' +
    '.cbw .cbsw{margin:4px 0 8px;font-size:13px;line-height:1.4;color:var(--mu)}' +
    '.cbw .cbtg{border-top:1px solid var(--ln);margin-top:10px;padding-top:6px}.cbw .cbtl{display:flex;gap:6px;align-items:center;overflow:hidden;flex-wrap:nowrap}.cbw .cbtl.all{flex-wrap:wrap}' +
    '.cbw .cbchip{flex:0 1 auto;min-width:0;max-width:140px;min-height:40px;display:inline-flex;align-items:center;gap:4px;border:1px solid var(--ln);background:transparent;color:inherit;border-radius:99px;padding:0 11px;font:600 13px Inter,system-ui;cursor:pointer;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.cbw .cbtl.all .cbchip{max-width:100%}.cbw .cbchip.fx,.cbw .cbtf .cbchip{flex:none}' +
    '.cbw .cbchip.on{border-color:#F5A524;color:#F5A524}.cbw .cbchip.mn{border-style:dashed}.cbw .cbchip.ad{color:#F5A524;border-color:#F5A524}.cbw .cbchip i{font-style:normal;opacity:.7}' +
    '.cbw .cbta{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin-top:6px;font-size:13px}.cbw .cbta span{flex:1 1 100%;color:var(--mu)}.cbw .cbta button{min-height:40px;border:1px solid var(--ln);background:var(--cd);color:inherit;border-radius:10px;padding:0 12px;font:700 13px Inter,system-ui;cursor:pointer}.cbw .cbta .pri{background:#F5A524;color:#111;border-color:#F5A524}' +
    '.cbw .cbta input{flex:1;min-width:0;height:40px;box-sizing:border-box;border:1px solid var(--ln);border-radius:10px;padding:0 10px;font:16px Inter,system-ui;background:var(--cd);color:inherit}' +
    '.cbw .cbtf{display:flex;gap:6px;align-items:center;overflow-x:auto;padding:2px 0 6px;scrollbar-width:none}.cbw .cbtf::-webkit-scrollbar{display:none}.cbw .cbtf>span{flex:none;font:700 13px Inter,system-ui;color:var(--mu)}' +
    '.cbw .cbup{background:linear-gradient(160deg,#2A2210,#16181c);border:1px solid #6b5420;border-radius:16px;padding:10px 12px;margin:0 0 10px;color:#fff}.cbw .cbup p{margin:4px 0 2px;font-size:13.5px;line-height:1.45;color:#E6E8EB}.cbw .cbcr{margin-left:auto;font-size:17px;line-height:1;white-space:nowrap}.cbw .cbup .cbb .pri{background:#F5A524;border-color:#F5A524;color:#111}' +
    '.cbw .ctsmq{min-height:40px;font-size:13px}.cbw .cbf{border-top:1px solid var(--ln);margin-top:8px;padding-top:8px}.cbw .cbf label{display:block;font-size:13px;color:var(--mu);margin-top:6px}';
  document.head.appendChild(css);

  /* Ezekiel Dec 9: an empty account shows two SAMPLE claim folders. One opens in full; nothing done in it is saved or sent. */
  function smpOn() { return !!(window.ctSample && window.ctSample.on(true)); }
  var SMP = null;
  function smpList() {
    var n = Date.now(), iso = function (h) { return new Date(n - h * 36e5).toISOString(); };
    if (SMP) return SMP;
    SMP = [
      { id: 'smp-c1', sample: 1, name: 'Linda Perez', title: 'Kitchen water', last_activity: 'She sent a letter from her insurance company', open_request: true, unseen: 2,
        d: { id: 'smp-c1', name: 'Linda Perez', link: location.origin + '/binder/?c=sample', request: 1, photos: [{ url: '/assets/claimphotos/ceiling3.jpg' }, { url: '/assets/claimphotos/sink-cabinet.jpg' }, { url: '/assets/claimphotos/kitchen-floor.jpg' }], letters: [], files: [],
          claim: { title: 'Kitchen water', carrier: 'Citizens', contractor: 'Dry Fast Restoration', offered: ['Marsh Point Roofing'], stage: 'Contacted', town: 'Winter Park', loss: ['Water', 'Kitchen'], docs: ['Declarations'], number: 'SMP-20417', policy_no: 'HO3-555-0142', desk_adjuster: 'Dana Ruiz, (800) 555-0142', ia: 'Mark Ellis, (407) 555-0190', loss_date: 'Nov 30', stands: 'Estimate sent. Waiting on their review.' },
          timeline: [{ who: 'homeowner', text: 'Water came through the kitchen ceiling last night. There is a brown ring now.', at: iso(50) }, { who: 'assistant', text: 'Thank you, Linda. Could you snap a photo of the ring from where you are standing?', at: iso(49.9) }, { who: 'homeowner', kind: 'photo', url: '/assets/claimphotos/ceiling3.jpg', at: iso(49.8) }, { who: 'adjuster', text: 'Your claim folder is ready. Keep every letter from your insurance company in here.', at: iso(30) }, { who: 'homeowner', text: 'A letter from my insurance company came today. I put a photo of it in my binder.', at: iso(2) }] } },
      { id: 'smp-c2', sample: 1, name: 'Robert Hayes', title: 'Roof after the storm', last_activity: 'Inspection Thursday at 10', open_request: false, unseen: 0,
        d: { id: 'smp-c2', name: 'Robert Hayes', link: location.origin + '/binder/?c=sample', request: 0, photos: [{ url: '/assets/claimphotos/roof1.jpg' }, { url: '/assets/claimphotos/roof3.jpg' }, { url: '/assets/claimphotos/roof7.jpg' }], letters: [], files: [],
          claim: { title: 'Roof after the storm', carrier: 'Citizens', contractor: 'Marsh Point Roofing', offered: [], stage: 'Booked', town: 'Orlando', loss: ['Wind', 'Roof'], docs: ['Declarations'], number: 'SMP-31882', policy_no: 'HO3-555-0177', desk_adjuster: '', ia: '', loss_date: 'Dec 2', stands: 'Inspection Thursday at 10.' },
           timeline: [{ who: 'homeowner', text: 'A few shingles came off after the storm. The carrier is sending someone Thursday.', at: iso(80) }, { who: 'homeowner', kind: 'photo', url: '/assets/claimphotos/roof1.jpg', at: iso(79.9) }, { who: 'adjuster', text: 'I will be there Thursday at 10 so someone is on your side.', at: iso(70) }] } }
    ];
    return SMP;
  }
  function host() { return document.getElementById('cbind'); }

  /* Binder tags (Ezekiel Dec 9): semi-automatic, never in the adjuster's face. A quiet chip row near the bottom of the open binder
     (one line, "+N" opens the rest), "+ Tag" for a free-text tag, tap a tag to remove it (yours) or hide it (added for you).
     A "Tags" row on the list filters every binder with that tag, with its count ("everybody I sent to Marsh Point Roofing").
     Auto-tags: documents (Declarations), the carrier, the contractor the homeowner picked (offered-but-not-picked is never tagged),
     the loss (Wind, Water, Kitchen, HVAC), the stage (New, Contacted, Booked, Won, Appraisal, Legal) and the town.
     SAMPLE binders derive their tags here and filter locally; adding or removing on a sample is a toast.
     Real: GET/POST /api/app/binders/:id/tags, GET /api/app/tags, GET /api/app/binders?tag= (Atlas is building these). A 404 hides the tag UI. */
  var TG = {}, tagsOk = true, allTags = null, tfilter = null, tfIds = null, tgOpen = null, tgAll = {}, tgNew = null;
  function uniq(a) { var o = [], k = {}; a.forEach(function (x) { x = String(x || '').trim(); if (x && !k[x.toLowerCase()]) { k[x.toLowerCase()] = 1; o.push(x); } }); return o; }
  function smpDerive(c) { var f = (c.d && c.d.claim) || {}; return uniq([].concat(f.docs || [], [f.carrier], [f.contractor], f.loss || [], [f.stage], [f.town])); }
  function tg(id) {
    if (!TG[id] && /^smp-/.test(String(id))) { var c = smpList().filter(function (x) { return x.id === id; })[0]; TG[id] = { auto: c ? smpDerive(c) : [], manual: [], hidden: [] }; }
    return TG[id] || null;
  }
  function vis(id) { var t = tg(id); if (!t) return []; return uniq(t.auto.filter(function (x) { return t.hidden.indexOf(x) < 0; }).concat(t.manual)); }
  function loadTags(id) {
    if (!tagsOk || !real()) return;
    /* TODO(server, Atlas): GET /api/app/binders/:id/tags -> { ok, tags:[{ tag, auto }], hidden:[tag] } */
    api('GET', '/api/app/binders/' + encodeURIComponent(id) + '/tags').then(function (j) {
      if (!j || j.__s === 404) { tagsOk = false; return paint(); }
      if (!j.ok) return; var a = j.tags || [];
      TG[id] = { auto: a.filter(function (x) { return x.auto; }).map(function (x) { return x.tag || x.name; }), manual: a.filter(function (x) { return !x.auto; }).map(function (x) { return x.tag || x.name; }), hidden: j.hidden || [] };
      paint();
    }).catch(function () {});
  }
  function loadAllTags() {
    if (!tagsOk) return; if (L && L.length && L[0].sample) { allTags = null; return; }
    /* TODO(server, Atlas): GET /api/app/tags -> { ok, tags:[{ tag, count }] } */
    api('GET', '/api/app/tags').then(function (j) { if (!j || j.__s === 404) { tagsOk = false; return paint(); } if (j.ok) { allTags = j.tags || []; paint(); } }).catch(function () {});
  }
  function tagCounts() {
    if (L && L.length && L[0].sample) { var n = {}, order = []; L.forEach(function (c) { vis(c.id).forEach(function (t) { if (!n[t]) { n[t] = 0; order.push(t); } n[t]++; }); }); return order.map(function (t) { return { tag: t, count: n[t] }; }).sort(function (a, b) { return b.count - a.count; }); }
    return (allTags || []).map(function (x) { return { tag: x.tag || x.name, count: x.count || 0 }; });
  }
  function tagShown() {
    if (!tfilter) return null;
    if (L && L.length && L[0].sample) return L.filter(function (c) { return vis(c.id).indexOf(tfilter) >= 0; }).map(function (c) { return String(c.id); });
    return tfIds;
  }
  function setFilter(t) {
    tfilter = t; tfIds = null; if (!t) return paint();
    if (L && L.length && L[0].sample) return paint();
    paint();
    /* TODO(server, Atlas): GET /api/app/binders?tag= -> { ok, binders:[{ id }] } (claim folders carrying that tag) */
    api('GET', '/api/app/binders?tag=' + encodeURIComponent(t)).then(function (j) {
      if (!j || j.__s === 404) { tagsOk = false; tfilter = null; return paint(); }
      tfIds = ((j.binders || j.claims || []).map(function (b) { return String(b.id); })); paint();
    }).catch(function () {});
  }
  function tagFilterHtml() {
    if (!tagsOk || !L || !L.length) return ''; var all = tagCounts(); if (!all.length) return '';
    var h = '<div class="cbtf" role="toolbar" aria-label="Filter by tag"><span>Tags</span>';
    if (tfilter) { var sh = tagShown(), n = sh ? sh.length : null; h += '<button type="button" class="cbchip on" data-cbtf="" aria-label="Clear the tag filter">&times; ' + esc(tfilter) + (n == null ? '' : ' <i>' + n + '</i>') + '</button>'; }
    all.forEach(function (x) { if (x.tag !== tfilter) h += '<button type="button" class="cbchip" data-cbtf="' + esc(x.tag) + '">' + esc(x.tag) + ' <i>' + x.count + '</i></button>'; });
    h += '</div>';
    if (tfilter) { var s2 = tagShown(); h += '<div class="cbe">' + (s2 == null ? 'Finding every binder tagged ' + esc(tfilter) + '...' : s2.length + (s2.length === 1 ? ' binder' : ' binders') + ' tagged ' + esc(tfilter) + '.') + '</div>'; }
    return h;
  }
  function tagRowHtml(d) {
    var id = d.id; if (!tagsOk || !tg(id)) return '';
    var t = tg(id), v = vis(id), all = !!tgAll[id], MAX = 2, h = '<div class="cbtg"><div class="cbtl' + (all ? ' all' : '') + '">';
    (all ? v : v.slice(0, MAX)).forEach(function (x) { h += '<button type="button" data-smpok class="cbchip' + (t.manual.indexOf(x) >= 0 ? ' mn' : '') + (tgOpen === x ? ' on' : '') + '" data-cbtag="' + esc(x) + '">' + esc(x) + '</button>'; });
    if (!all && v.length > MAX) h += '<button type="button" data-smpok class="cbchip fx" data-cbtgmore aria-label="Show all tags">+' + (v.length - MAX) + '</button>';
    else if (all && v.length > MAX) h += '<button type="button" data-smpok class="cbchip fx" data-cbtgmore aria-label="Fewer tags">Less</button>';
    h += '<button type="button" data-smpok class="cbchip ad fx" data-cbtgnew>+ Tag</button></div>';
    if (tgOpen && v.indexOf(tgOpen) >= 0) { var mine = t.manual.indexOf(tgOpen) >= 0;
      h += '<div class="cbta"><span>' + esc(tgOpen) + (mine ? ' · your tag' : ' · added for you') + '</span><button type="button" data-smpok class="pri" data-cbtgshow>Every binder with it</button><button type="button" data-cbtgdel>' + (mine ? 'Remove' : 'Hide') + '</button><button type="button" data-smpok data-cbtgx>Close</button></div>'; }
    if (tgNew === id) h += '<div class="cbta"><input data-cbtgin maxlength="40" placeholder="New tag, like Marsh Point Roofing" aria-label="New tag"><button type="button" class="pri" data-cbtgadd>Add</button><button type="button" data-smpok data-cbtgx>Cancel</button></div>';
    return h + '</div>';
  }
  function tagSave(id, body, done) {
    if (/^smp-/.test(String(id))) { if (window.ctSample) window.ctSample.toast(); return; }
    /* TODO(server, Atlas): POST /api/app/binders/:id/tags { add } | { remove } (remove on an auto-tag hides it for this binder) */
    api('POST', '/api/app/binders/' + encodeURIComponent(id) + '/tags', body).then(function (j) {
      if (j && j.__s === 404) { tagsOk = false; return paint(); }
      if (j && j.ok) { done(); allTags = null; loadAllTags(); } else msg = (j && j.error) || 'Tag not saved. Try again.';
      paint();
    }).catch(function () { msg = 'Tag not saved. Check your connection.'; paint(); });
  }
  function tagAdd(id) {
    var i = host() && host().querySelector('[data-cbtgin]'), v = i ? String(i.value || '').trim() : ''; if (!v) return;
    tagSave(id, { add: v }, function () { var t = tg(id); if (t && t.manual.indexOf(v) < 0) t.manual.push(v); if (t) t.hidden = t.hidden.filter(function (x) { return x !== v; }); tgNew = null; });
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('#cbind [data-cbtf],#cbind [data-cbtag],#cbind [data-cbtgmore],#cbind [data-cbtgnew],#cbind [data-cbtgshow],#cbind [data-cbtgdel],#cbind [data-cbtgx],#cbind [data-cbtgadd]'); if (!b) return;
    e.preventDefault(); e.stopPropagation(); var id = openId, v;
    /* iPhone taps don't move focus off the tag box; paint() skips while a box inside the card has focus */
    try { var ae = document.activeElement; if (ae && ae !== document.body && host() && host().contains(ae) && ae.blur) ae.blur(); } catch (x) {}
    if (b.hasAttribute('data-cbtf')) { setFilter(b.getAttribute('data-cbtf') || null); return; }
    if ((v = b.getAttribute('data-cbtag'))) { tgOpen = tgOpen === v ? null : v; tgNew = null; return paint(); }
    if (b.hasAttribute('data-cbtgmore')) { tgAll[id] = !tgAll[id]; return paint(); }
    if (b.hasAttribute('data-cbtgnew')) { tgNew = tgNew === id ? null : id; tgOpen = null; paint(); var i = host() && host().querySelector('[data-cbtgin]'); if (i) i.focus(); return; }
    if (b.hasAttribute('data-cbtgx')) { tgOpen = null; tgNew = null; return paint(); }
    if (b.hasAttribute('data-cbtgshow')) { var t0 = tgOpen; tgOpen = null; setFilter(t0); var h0 = host(); if (h0) h0.scrollIntoView({ block: 'start', behavior: 'smooth' }); return; }
    if (b.hasAttribute('data-cbtgadd')) return tagAdd(id);
    if (b.hasAttribute('data-cbtgdel')) { var x = tgOpen, t = tg(id); if (!x || !t) return; var mine = t.manual.indexOf(x) >= 0;
      return tagSave(id, mine ? { remove: x } : { remove: x, auto: true }, function () { if (mine) t.manual = t.manual.filter(function (y) { return y !== x; }); else t.hidden.push(x); tgOpen = null; }); }
  }, true);
  document.addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.target && e.target.matches && e.target.matches('#cbind [data-cbtgin]') && openId && !/^smp-/.test(String(openId))) { e.preventDefault(); tagAdd(openId); } });
  function scr() { return document.getElementById('cbscr'); }
  function place() {
    var s = scr(), h = host();
    if (s) { if (!h) { h = document.createElement('div'); h.id = 'cbind'; h.className = 'cbw'; } if (h.parentNode !== s) { s.appendChild(h); paint(); load(true); } return; }
    if (!real()) return;
    var w = document.getElementById('wlook') || document.getElementById('lnow');
    if (!w) return; if (!h) { h = document.createElement('div'); h.id = 'cbind'; h.className = 'cbw'; w.parentNode.insertBefore(h, w.nextSibling); paint(); load(true); }
  }
  function listHtml() {
    if (!L) return '';
    var n = L.reduce(function (a, c) { return a + (c.unseen || 0); }, 0);
    var smp = L.length && L[0].sample, sg = window.ctSample ? window.ctSample.tag : '';
    var h = '<div class="cbh"><b>Claim folders</b><small>' + (L.length ? L.length + (L.length === 1 ? ' claim' : ' claims') + (n ? ', ' + n + ' new' : '') : 'none yet') + '</small></div>';
    if (!L.length) h += '<div class="cbe">When you set an appointment, her front desk chat becomes her claim folder: your messages, the timeline, her letters and a photo request she answers from under the sink. Open someone in Messages or Who\'s looking and tap Set appointment.</div>';
    if (smp && window.ctSample) h += '<div class="cbe">' + sg + window.ctSample.what() + '</div>';
    h += tagFilterHtml();
    var shown = tagShown();
    L.forEach(function (c) {
      if (shown && shown.indexOf(String(c.id)) < 0) return;
      h += '<div class="cbr" data-cb="' + c.id + '"><div class="cbx"><b>' + (c.sample ? sg : '') + esc(c.name) + ' · ' + esc(c.title) + '</b><small>' + esc(c.last_activity) + '</small></div>' + (c.open_request ? '<span class="cbq">PHOTO ASKED</span>' : '') + (c.unseen ? '<span class="cbn">' + c.unseen + '</span>' : '') + '</div>';
      if (openId === c.id && one) h += c.sample ? detail(one).replace('<div class="cbd" data-cbd>', '<div class="cbd" data-smprow>') : detail(one);
    });
    if (msg) h += '<div class="cbm">' + esc(msg) + '</div>';
    return h;
  }
  /* CT-CFOLD 20261229: the contractor block of the claim folder: who was picked and when, their photos, their invoice. Nothing here sends: Text and Email open his own apps with the words ready. */
  css.textContent += '.cbw .cbk{border:1px solid var(--ln);border-radius:12px;padding:8px 10px;margin:8px 0}.cbw .cbk p{margin:2px 0;overflow-wrap:anywhere}.cbw .cbk .cbkc+.cbkc{border-top:1px solid var(--ln);margin-top:8px;padding-top:8px}.cbw .cbkg{display:flex;flex-wrap:wrap;gap:8px;margin:6px 0}.cbw .cbkg div{width:72px;font-size:13px;color:var(--mu);text-align:center}.cbw .cbkg img{display:block;width:72px;height:72px;object-fit:cover;border-radius:8px;margin-bottom:4px}' +
    '.cbw .cbkf{display:flex;align-items:center;gap:8px;min-height:36px}.cbw .cbkf a{flex:1;min-width:0;display:inline-flex;align-items:center;min-height:32px;color:inherit;font-weight:600;overflow-wrap:anywhere}.cbw .cbkf small{flex:none;font-size:13px;color:var(--mu)}.cbw .cbk button{min-height:32px;border:1px solid var(--ln);background:transparent;color:inherit;border-radius:9px;padding:0 10px;font:600 13px Inter,system-ui;cursor:pointer}.cbw .cbk button:disabled{opacity:.55}';
  function ctrDay(x) { try { return new Date(x).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }); } catch (e) { return ''; } }
  function ctrBlock(d) {
    var F = (d.contractors && d.contractors.folder) || []; if (!F.length) return '';
    var sh = function (i) { return i.shared ? 'Shared' : i.ref ? '<button type="button" data-tip="cbk" data-cbks="' + esc(i.ref) + '" data-l="' + esc(i.link_id) + '" aria-label="Share ' + esc(i.name || i.kind) + ' with the homeowner">Share</button>' : ''; };
    return '<div class="cbk" data-cbk><p><b>Contractor</b></p>' + F.map(function (k) {
      var ph = k.items.filter(function (i) { return i.kind === 'photo'; }), fl = k.items.filter(function (i) { return i.kind !== 'photo'; }).sort(function (a, b) { return (b.kind === 'invoice') - (a.kind === 'invoice'); });
      var h = '<div class="cbkc"><p><b>' + esc(k.name) + '</b></p><p class="k">' + esc(k.trade) + '</p><p class="k">' + (k.at ? 'Homeowner picked ' + ctrDay(k.at) : '') + (k.until ? ', changed ' + ctrDay(k.until) : k.opened ? ', job opened' : '') + '</p>';
      if ((k.held || []).length) h += '<p>Message ready, you send it</p><div class="cbb">' + k.held.map(function (n) { return '<a href="' + esc(n.href) + '">' + (n.channel === 'sms' ? 'Text' : 'Email') + '</a>'; }).join('') + '</div>';
      if (ph.length) h += '<div class="cbkg">' + ph.map(function (i) { return '<div><a href="' + esc(i.url) + '" target="_blank" rel="noopener"><img src="' + esc(i.url) + '" alt="Photo from ' + esc(k.name) + '" loading="lazy"></a>' + sh(i) + '</div>'; }).join('') + '</div>';
      fl.forEach(function (i) { h += '<div class="cbkf"><a href="' + esc(i.url) + '" target="_blank" rel="noopener">' + (i.kind === 'invoice' ? 'Invoice: ' : '') + esc(i.name || i.kind) + '</a>' + (i.shared ? '<small>Shared</small>' : sh(i)) + '</div>'; });
      return h + (k.items.length ? '' : '<p class="k">No photos or invoice yet</p>') + '</div>';
    }).join('') + '</div>';
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('#cbind [data-cbks]'); if (!b || b.disabled) return; e.preventDefault(); b.disabled = true;
    api('POST', '/api/app/ctr-binder/claims/' + openId + '/share', { link_id: +b.getAttribute('data-l'), ref: b.getAttribute('data-cbks'), action: 'share' }).then(function (j) { return after(j, 'Shared with the homeowner'); }).catch(function () { msg = 'Not shared, try again'; paint(); });
  });
  function detail(d) {
    var f = d.claim, h = '<div class="cbd" data-cbd>';
    h += '<p><span class="k">Her claim folder link (you send it, we never do):</span><br><input type="text" readonly value="' + esc(d.link) + '" data-cblink aria-label="Her claim folder link"></p>';
    h += '<div class="cbb"><button type="button" class="cbcall" data-cbcall="voice">Call her</button><button type="button" class="cbcall" data-cbcall="video">Video</button></div>';
    /* Dec 9 ("No binder, no claim"): content is made from inside the binder. Real: opens the content flow for this binder. SAMPLE: a sample of it, nothing saved. Freemium: crown, upgrade. */
    if (window.__ctClaimEngine && window.__ctClaimEngine.button) h += window.__ctClaimEngine.button({ id: d.id, first: String(d.name || '').split(' ')[0], label: f.title || '', town: f.town || '', sample: /^smp-/.test(String(d.id)) }) + '<div style="display:flex;justify-content:flex-end">'+(window.ctInfo?ctInfo('Claim folder','Sophia watches every claim folder. New photos, voice notes and letters become answer pages waiting for your thumb.'):'')+'</div>';
    h += '<a href="/api/app/esther-plan/claim/' + esc(d.id) + '" style="display:flex;align-items:center;min-height:40px;font:700 14px Inter,system-ui;color:inherit">Her chat</a><a href="/api/app/schedule" style="display:flex;align-items:center;min-height:40px;font:700 14px Inter,system-ui;color:inherit">Schedule</a>'; h += '<a class="cbstory" href="/api/app/binder-story/' + esc(d.id) + '" style="display:flex;align-items:center;min-height:40px;font:700 14px Inter,system-ui;color:inherit">Story and scans</a>'; /* binder-story */
    h += '<div class="cbb"><button type="button" data-cbcopy>Copy link</button><a href="' + esc(d.link) + '" target="_blank" rel="noopener"' + (/^smp-/.test(String(d.id)) ? ' data-smpok' : '') + '>See it as she does</a></div>';
    h += ctrBlock(d);
    h += '<div class="cbt" data-cbt>' + d.timeline.slice(-40).map(function (m) { var who = m.who === 'homeowner' ? (d.name || 'She') : m.who === 'adjuster' ? 'You' : m.who === 'system' ? '' : 'Assistant'; return '<div' + (m.id != null ? ' id="m' + esc(m.id) + '"' : '') + (window.CTBecame ? window.CTBecame.attr(m) : '') + (m.private ? ' style="opacity:.7"' : '') + '>' + (m.private ? '<small>Private</small> ' : '') + (m.handed_off ? '<small>Sophia has it</small> ' : '') + (m.away && m.away.general ? '<small>' + (m.away.corrected ? 'Corrected' : 'General information') + '</small> ' : '') + (who ? '<b>' + esc(who) + ':</b> ' : '') + (m.kind === 'photo' && m.url ? '<img src="' + esc(m.url) + '" alt="Her photo" loading="lazy" style="display:block;width:132px;height:99px;object-fit:cover;border-radius:10px;margin:3px 0">' : esc(m.kind === 'photo' ? '[a photo or letter]' : m.text)) + ' <small>' + ago(m.at) + '</small>' + (m.away && m.away.general && !m.away.corrected ? ' <button type="button" data-cbcorr="' + esc(m.id) + '" style="font-size:13px;padding:2px 8px;border-radius:99px">Correct</button>' : '') + '</div>'; }).join('') + '</div>';
    if (d.photos.length || d.letters.length) h += '<div class="cbp">' + d.photos.concat(d.letters).slice(-12).map(function (p) { return '<a href="' + esc(p.url) + '" target="_blank" rel="noopener"><img src="' + esc(p.url) + '" alt="Her photo or letter" loading="lazy"></a>'; }).join('') + '</div>';
    if (d.binder_email) h += '<p><span class="k">Binder email (CC it once on the carrier thread; replies land here, your eyes only):</span><br><input type="text" readonly value="' + esc(d.binder_email) + '" data-cbmail aria-label="Binder email"></p><div class="cbb"><button type="button" data-cbmailcopy data-sig="' + esc((d.reply_all_signature && d.reply_all_signature.block) || '') + '">Copy for carrier emails</button></div>';
    if (d.files && d.files.length) h += '<div class="cbt">' + d.files.slice(-12).map(function (f) { return '<div><a href="' + esc(f.url) + '" target="_blank" rel="noopener">' + esc(f.name) + '</a> <small>' + (f.who === 'adjuster' ? 'You' : esc(d.name || 'She')) + ' · ' + Math.max(1, Math.round((f.bytes || 0) / 1024)) + ' KB · ' + ago(f.at) + '</small></div>'; }).join('') + '</div>';
    h += '<div class="cbb"><button type="button" data-cbfile>Send a file</button><input type="file" data-cbfilein hidden></div>';
    h += '<textarea rows="2" data-cbsay placeholder="Write to her (she sees it in her claim folder)" maxlength="1000" aria-label="Your message"></textarea>';
    h += '<div class="cbb"><button type="button" class="pri cbsd" data-cbsend' + (/^smp-/.test(String(d.id)) ? ' data-smpok' : '') + ' aria-label="Send"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 3 10 14"/><path d="M21 3l-7 18-4-7-7-4z"/></svg></button><label style="display:inline-flex;align-items:center;gap:6px;min-height:40px;font:600 13px Inter,system-ui"><input type="checkbox" data-cbpriv style="width:20px;height:20px"> Keep private</label><button type="button" data-cbhand>Sophia, take this</button><button type="button" data-cbask>' + (d.request ? 'Ask again for a photo' : 'Ask for a photo') + '</button></div>';
    h += '<input type="text" data-cbreq value="' + esc(DEFAULT_REQ) + '" maxlength="300" aria-label="What to photograph">';
    h += '<div class="cbf"><label>Claim</label><input data-cbi="title" value="' + esc(f.title || '') + '" maxlength="80"><label>Insurance company</label><input data-cbi="carrier" value="' + esc(f.carrier || '') + '" maxlength="60"><label>Claim number</label><input data-cbi="claim_no" value="' + esc(f.number || '') + '" maxlength="40"><label>Policy number</label><input data-cbi="policy_no" value="' + esc(f.policy_no || '') + '" maxlength="40"><label>Desk adjuster</label><input data-cbi="desk_adjuster" value="' + esc(f.desk_adjuster || '') + '" maxlength="80"><label>Field adjuster</label><input data-cbi="ia" value="' + esc(f.ia || '') + '" maxlength="80"><label>Date of loss</label><input data-cbi="loss_date" value="' + esc(f.loss_date || '') + '" maxlength="30"><label>Where it stands (she sees this)</label><input data-cbi="stands" value="' + esc(f.stands || '') + '" maxlength="200">';
    h += '<div class="cbb"><button type="button" data-cbsave>Save the facts</button></div></div>' + tagRowHtml(d) + '</div>';
    return h;
  }
  /* Dec 9 (founder): claim folders are Pro, not freemium. Freemium gets the homeowner chat. A freemium account still sees the Claim folders
     screen: a crowned Pro card on top (See Pro opens Plans) and the two SAMPLE binders under it, so the adjuster feels what Pro adds.
     Real: the server answers 403 for freemium. Demo: the demo's plan switch (freemium unless switched to Pro). */
  function freeAcct() { if (real()) return !pro; try { var p = window.__ct.state().plan; return !p || p === 'free'; } catch (e) { return false; } }
  function upHtml() {
    return '<div class="cbup"><div class="cbh"><b>Claim folders</b></div><p>Your system includes the claim folder. The day you take a claim, her chat with you becomes her claim folder: your messages, the timeline, her photos and letters, and photo requests she answers from home, on both phones. How many drive-backs for one picture would that save you?</p><div class="cbb"><button type="button" class="pri" data-go="plans" data-smpok>See my price</button></div></div>';
  }
  function paint() {
    var h = host(); if (!h) return; if (L === null) { h.innerHTML = ''; return; }
    var onScr = scr() && scr().contains(h);
    if (freeAcct()) { if (!onScr) { h.innerHTML = ''; return; } var a0 = document.activeElement; if (a0 && h.contains(a0) && a0.tagName !== 'BUTTON') return; h.innerHTML = upHtml() + (L.length ? '<div class="cbc">' + listHtml() + '</div>' : ''); return; }
    var a = document.activeElement; if (a && h.contains(a) && a.tagName !== 'BUTTON') return;
    h.innerHTML = '<div class="cbc">' + listHtml() + '</div>';
  }
  function load(force) {
    if (!real()) { if (L === null && scr()) { L = smpList(); paint(); } return; }
    if (busy) return; if (!force && Date.now() - last < 9000) return; busy = true; last = Date.now();
    api('GET', '/api/app/claim-binders.json').then(function (j) {
      busy = false;
      if (j && j.__s === 403) { pro = false; L = smpOn() ? smpList() : []; paint(); return; }
      if (!j || !j.ok) return; pro = true; L = j.claims || []; if (!L.length && smpOn()) L = smpList(); loadAllTags(); if (openId) return open(openId, true); paint();
    }).catch(function () { busy = false; });
  }
  window.__ctBinderData = function (id) { return one && String(one.id) === String(id) ? one : null; };
  function open(id, quiet) {
    if (!/^smp-/.test(id)) loadTags(id);
    if (/^smp-/.test(id)) { openId = id; one = (smpList().filter(function (c) { return c.id === id; })[0] || {}).d || null; return Promise.resolve(); }
    openId = id; return api('GET', '/api/app/claim-binders/' + id + '.json').then(function (j) { if (j && j.ok) { one = j; if (!quiet) msg = ''; var a = document.activeElement, h = host(); if (!(a && h && h.contains(a) && a.tagName !== 'BUTTON')) paint(); } });
  }
  function after(j, ok) { msg = j && j.ok ? ok || '' : (j && j.error) || 'That did not work. Try again.'; return open(openId, true).then(function () { paint(); load(true); }); }
  window.addEventListener('ct-claim-open', function (e) { place(); open(e.detail.id).then(function () { var h = host(); if (h) h.scrollIntoView({ block: 'center', behavior: 'smooth' }); }); });
  document.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('#cbind [data-cb],#cbind [data-cbcall],#cbind [data-cbcopy],#cbind [data-cbsend],#cbind [data-cbask],#cbind [data-cbsave]'); if (!t) return;
    e.preventDefault(); var h = host(), v;
    if ((v = t.getAttribute('data-cb'))) { if (openId === v) { openId = null; one = null; return paint(); } one = null; return open(v).then(paint); }
    if (t.hasAttribute('data-cbcall')) { if (window.CTOfficeCalls) window.CTOfficeCalls.dial(openId, (one && one.name) || 'Her', t.getAttribute('data-cbcall') === 'video'); return; }
    if (t.hasAttribute('data-cbcopy')) { var inp = h.querySelector('[data-cblink]'); try { navigator.clipboard.writeText(inp.value); } catch (x) { inp.select(); document.execCommand('copy'); } t.textContent = 'Copied'; setTimeout(function () { t.textContent = 'Copy link'; }, 1500); return; }
    if (t.hasAttribute('data-cbsend')) { var ta = h.querySelector('[data-cbsay]'), tx = ta.value.trim(); if (!tx) return; if (window.__cbcorr) { var rid = window.__cbcorr; window.__cbcorr = null; return api('POST', '/api/app/claim-binders/' + openId + '/away-correct', { reply_id: rid, t: tx }).then(function (j) { return after(j, 'Your correction stands under her answer.'); }); } var pv = h.querySelector('[data-cbpriv]'), priv = !!(pv && pv.checked); if (/^smp-/.test(String(openId)) && one) { (one.timeline = one.timeline || []).push({ who: 'adjuster', text: tx, private: priv, at: new Date().toISOString() }); msg = priv ? 'Saved. Only you see it.' : 'Sent.'; return paint(); } return api('POST', '/api/app/claim-binders/' + openId + '/say', { t: tx, share: !priv }).then(function (j) { return after(j, priv ? 'Saved. Only you and Sophia see it.' : 'Sent. She sees it in her claim folder.'); }); }
    if (t.hasAttribute('data-cbask')) { return api('POST', '/api/app/claim-binders/' + openId + '/request', { t: h.querySelector('[data-cbreq]').value }).then(function (j) { return after(j, 'Asked. She sees a photo request in her claim folder.'); }); }
    if (t.hasAttribute('data-cbsave')) { var b = {}; [].forEach.call(h.querySelectorAll('[data-cbi]'), function (i) { b[i.getAttribute('data-cbi')] = i.value; }); return api('POST', '/api/app/claim-binders/' + openId + '/info', b).then(function (j) { return after(j, 'Saved.'); }); }
  }, true);
  function boot() { if (!document.body) return setTimeout(boot, 200); new MutationObserver(function () { place(); }).observe(document.body, { childList: true, subtree: true }); setInterval(function () { place(); if (real()) load(false); }, 10000); place(); }
  boot();

  /* Batch 13: binder email copy and Send a file (any file; the server refuses programs and web pages) */
  document.addEventListener('click', function (e) {
    var t = e.target;
    if (t.closest && t.closest('[data-cbmailcopy]')) { var i = document.querySelector('[data-cbmail]'); if (!i) return; var sig = t.getAttribute('data-sig') || i.value; try { navigator.clipboard.writeText(sig).then(function () { t.textContent = 'Copied'; setTimeout(function () { t.textContent = 'Copy for carrier emails'; }, 1600); }); } catch (x) { i.select(); try { document.execCommand('copy'); } catch (y) {} } return; }
    if (t.closest && t.closest('[data-cbfile]')) { var f = document.querySelector('[data-cbfilein]'); if (f) f.click(); }
  });
  document.addEventListener('change', function (e) {
    var inp = e.target; if (!inp.matches || !inp.matches('[data-cbfilein]') || !inp.files || !inp.files[0] || !openId) return;
    var file = inp.files[0], btn = document.querySelector('[data-cbfile]'); if (btn) { btn.textContent = 'Sending...'; btn.disabled = true; }
    fetch('/api/app/claim-binders/' + encodeURIComponent(openId) + '/file?name=' + encodeURIComponent(file.name) + '&share=' + ((document.querySelector('[data-cbpriv]') || {}).checked ? '0' : '1'), { method: 'POST', credentials: 'same-origin', headers: { 'X-CT-App': '1', 'Content-Type': file.type || 'application/octet-stream' }, body: file })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { j.__s = r.status; return j; }); })
      .then(function (j) { msg = j.ok ? 'File sent. She sees it in her claim folder.' : (j.error || (j.__s === 413 ? 'That file is too big.' : 'Not sent. Try again.')); open(openId); })
      .catch(function () { msg = 'Not sent. Check your connection.'; paint(); });
  });

  /* Item 9: "Sophia, take this" hands her latest message to Sophia; he gets one reminder in the app later */
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-cbhand]'); if (!b || !openId || b.disabled) return;
    b.disabled = true; b.textContent = 'Handing to Sophia...';
    fetch('/api/app/claim-binders/' + encodeURIComponent(openId) + '/hand-off', { method: 'POST', credentials: 'same-origin', headers: { 'X-CT-App': '1', 'Content-Type': 'application/json' }, body: '{}' })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { j.__s = r.status; return j; }); })
      .then(function (j) { msg = j.ok ? (j.already ? 'Sophia already has her last message.' : 'Sophia has it. She answers from the claim file, and you get a reminder in an hour.') : (j.error || 'Not handed off. Try again.'); open(openId); })
      .catch(function () { msg = 'Not handed off. Check your connection.'; paint(); });
  });

  /* Lane E: correct one of Sophia's general-information answers; his words stand under hers */
  document.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-cbcorr]'); if (!b) return; window.__cbcorr = b.getAttribute('data-cbcorr'); var ta = document.querySelector('[data-cbsay]'); if (ta) { ta.placeholder = 'Your correction (it shows right under her answer)'; ta.focus(); } });
})();
