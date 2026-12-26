/* ClaimTract: Pages from this claim (Ezekiel Dec 6).
   Tap the article or its Facebook / Google / Instagram chip and the piece opens dressed like the real thing, with Edit and Approve at the bottom.
   Approved pieces go into a queue: no more than one article, one Facebook, one Instagram and one Google post go out per day.
   Anything already approved shows the date it goes out. Sample data; real mode will read the adjuster's own queue.
   Dec 11 (founder): a post chip opens "Ready to post", a carousel like HeyGen's: on a light panel the current platform's post sits in the
   center as the real thing (Facebook, Instagram, Google Business Profile update), the other two peek in faded at the sides. Pills
   Facebook / Instagram / Google and a pause/play button; it moves on every 3 seconds until paused, a pill is tapped, or it is swiped.
   Tap the post's words to edit them. Bottom row: Not now, and the gold Approve (approves that platform's post, then moves to the next one
   still waiting). The account on every card is the adjuster's own name and photo. The article chip keeps its own sheet. */
(function () {
  'use strict';
  var C = window.__ct; if (!C || !C.reg) return;
  function esc(x) { return String(x == null ? '' : x).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function who() { try { var s = C.state(), m = s && s.ME, p = m && m.profile; return (p && (p.name || p.first_name)) || 'Cedric Moore'; } catch (e) { return 'Cedric Moore'; } }
  function photo() { try { var s = C.state(), m = s && s.ME; if (m) return (m.adjuster && m.adjuster.photo_url) || ''; } catch (e) {} return '/assets/cedric-headshot.jpg'; }
  function ini(nm) { var p = String(nm || '').split(/\s+/).filter(Boolean); return ((p[0] || '?')[0] + ((p[1] || '')[0] || '')).toUpperCase(); }
  function av(nm) { var u = photo(); return u ? '<img src="' + esc(u) + '" alt="">' : '<span class="pqav">' + esc(ini(nm)) + '</span>'; }
  var ORD = ['f', 'i', 'g'], paused = false, tmr = null, cx0 = null;
  var CH = { a: ['Article', '#F5A524', 'A'], f: ['Facebook', '#1877F2', 'f'], g: ['Google', '#34A853', 'G'], i: ['Instagram', 'linear-gradient(45deg,#F58529,#DD2A7B,#8134AF)', 'ig'] };
  var IMG = ['/assets/bg-ceiling.jpg', '/assets/bg/bg-roof-table.jpg', '/assets/bg/sally-finds-cedric.jpg', '/assets/bg/bg-roof-yard.jpg', '/assets/bg/hero-portrait.jpg'];
  var P = [['Main', 'Water through the ceiling: what one Mandarin family did next'], ['Answer', 'Will insurance pay for a ceiling leak from the AC?'], ['Answer', 'Is mold covered after a slow leak?'], ['Answer', 'How long does water damage take to show?'], ['Answer', 'Do I have to keep the wet drywall?'], ['Answer', 'What is a supplement, and when should one be sent?'], ['Answer', 'Why was my first check smaller than the repair estimate?'], ['Answer', 'Does the hallway count if the water started in the kitchen?'], ['Answer', 'Should I let the mitigation company start before the adjuster comes?'], ['Answer', 'What photos should I take of a ceiling stain?'], ['Answer', 'Can the insurance company deny a leak as long-term?'], ['Answer', 'Who pays for the moisture readings?'], ['Answer', 'How long does the insurance company have to answer a supplement?']];
  function texts(t) {
    return {
      a: t,
      f: t + '\n\nHomeowners around Mandarin ask me this more than almost anything else. The short answer fits in a post, but the full one could change what your claim pays. It\'s on my page, written for you, not the insurance company.',
      g: t + ' Read the full answer on my page, written for homeowners, not insurance companies.',
      i: t + '\n\nThe full answer is on my page. Link in bio.\n#homeowners #insuranceclaim #waterdamage #publicadjuster'
    };
  }
  var items = null, sel = null, editing = false, note = '';
  /* a real account has no queue of its own yet: these are samples (tagged, nothing saved) */
  function smp() { return !!(window.ctSample && ctSample.realAcct() && ctSample.want(true)); }
  function init() { if (items) return; items = P.map(function (p, n) { var tx = texts(p[1]); return { k: p[0], t: p[1], img: IMG[n % IMG.length], txt: tx, ok: {}, at: {} }; }); }
  var DN = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], MN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  function dayLabel(off) { if (off === 0) return 'Today'; if (off === 1) return 'Tomorrow'; var d = new Date(); d.setDate(d.getDate() + off); return DN[d.getDay()] + ' ' + MN[d.getMonth()] + ' ' + d.getDate(); }
  function nextFree(c) { var used = {}; items.forEach(function (x) { if (x.at[c] != null) used[x.at[c]] = 1; }); var o = 0; while (used[o]) o++; return o; }
  function approve(x, c) { if (x.ok[c]) return; x.ok[c] = 1; x.at[c] = nextFree(c); }
  function chip(x, n, c) { var d = CH[c], on = x.ok[c]; return '<button class="pqc' + (on ? ' on' : '') + '" data-pq="' + n + ':' + c + '" style="background:' + d[1] + '" aria-label="' + d[0] + (on ? ', goes out ' + dayLabel(x.at[c]) : '') + '">' + d[2] + (on ? '<i>&#10003;</i>' : '') + '</button>'; }
  function view() {
    init();
    var total = items.length, okA = items.filter(function (x) { return x.ok.a; }).length;
    var allSvg = '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 13l4 4 8-9M10 15l2 2 9-10"/></svg>';
    var h = '<div class="card pqh"><span class="so"><span>S</span></span><div><b>' + total + '</b><small>&#10003; ' + okA + '</small></div>' + (window.ctInfo ? ctInfo('Pages from this claim', '1 main article, ' + (total - 1) + ' answers. One article, one Facebook, one Instagram and one Google post go out a day. The rest wait their turn. Approve a page or a post and it lands in the schedule with its day.') : '') + '<button type="button" class="pqall" data-pqall="1" aria-label="Approve everything and queue it" style="margin-left:auto;min-width:44px;min-height:44px;border:0;background:none;color:#F2A600;padding:0;display:inline-flex;align-items:center;justify-content:center">' + allSvg + '</button></div>';
    var S = smp(); if (S) h += ctSample.what();
    h += '<div class="card pql">' + items.map(function (x, n) {
      var dates = ['a', 'f', 'g', 'i'].filter(function (c) { return x.ok[c]; }).map(function (c) { return CH[c][0] + ' ' + dayLabel(x.at[c]); });
      return '<div class="pqi"><div class="pqt" data-pq="' + n + ':a"><small>' + (S ? ctSample.tag : '') + (/^main$/i.test(x.k) ? esc(x.k.toUpperCase()) : '') + (x.ok.a ? ' · <em>&#10003; ' + esc(dayLabel(x.at.a)) + '</em>' : '') + '</small><b>' + esc(x.t) + '</b>' + (dates.length ? '<span class="pqd">' + esc(dates.join(' · ')) + '</span>' : '') + '</div><div class="pqs">' + chip(x, n, 'f') + chip(x, n, 'g') + chip(x, n, 'i') + '</div></div>';
    }).join('') + '</div>';
    var sched = {};
    items.forEach(function (x) { ['a', 'f', 'g', 'i'].forEach(function (c) { if (x.ok[c]) (sched[x.at[c]] = sched[x.at[c]] || []).push([c, x.t]); }); });
    var days = Object.keys(sched).map(Number).sort(function (a, b) { return a - b; });
    h += (days.length ? '<div class="card pqsch" style="margin-top:10px">' + days.map(function (d) { return '<div class="pqday"><b>' + esc(dayLabel(d)) + '</b>' + sched[d].sort(function (a, b) { return 'afgi'.indexOf(a[0]) - 'afgi'.indexOf(b[0]); }).map(function (r) { return '<div><span class="pqdot" style="background:' + CH[r[0]][1] + '">' + CH[r[0]][2] + '</span>' + esc(r[1]) + '</div>'; }).join('') + '</div>'; }).join('') + '</div>' : '');
    h += sheet();
    return h;
  }
  function sheet() {
    if (!sel) return '<div class="pqsh" id="pqsh"></div>';
    var x = items[sel.n], c = sel.c, d = CH[c], nm = who(), body = esc(x.txt[c]).replace(/\n/g, '<br>');
    var txt = editing ? '<textarea id="pqed" rows="6">' + esc(x.txt[c]) + '</textarea>' : '<p class="pqtx">' + body + '</p>';
    if (c !== 'a') return carousel(x, c, nm);
    var card = '<div class="pqart"><img src="' + x.img + '" alt=""><small>' + esc(x.k.toUpperCase()) + ' · ' + esc(nm) + '</small>' + (editing ? txt : '<h3>' + esc(x.txt.a) + '</h3><p class="pqtx">The full page opens on your website once it goes out. Sophia wrote it from this claim; your words shape it before it does.</p>') + '</div>';
    var status = x.ok[c] ? '<p class="pqst">&#10003; Approved. Goes out ' + esc(dayLabel(x.at[c])) + '.</p>' : '';
    return '<div class="pqsh on" id="pqsh"><div class="pqbar"><span class="pqdot" style="background:' + d[1] + '">' + d[2] + '</span><b>' + d[0] + '</b><button data-pqx="1" aria-label="Close">&times;</button></div><div class="pqbd">' + card + status + (note ? '<p class="pqst">' + esc(note) + '</p>' : '') + '</div><div class="pqab">' + (editing ? '<button data-pqact="save">Save</button>' : '<button data-pqact="edit">Edit</button>') + (x.ok[c] ? '<button data-pqact="next" class="go">Next</button>' : '<button data-pqact="ok" class="go">Approve</button>') + '</div></div>';
  }
  /* one platform's post, dressed like the real thing */
  function postCard(x, c, nm) {
    var ed = editing && sel && sel.c === c, body = ed ? '<textarea id="pqed" rows="6">' + esc(x.txt[c]) + '</textarea><button class="pqsv" data-pqact="save">Save my words</button>' : '<p class="pqtx" data-pqtap="1" title="Tap to edit">' + esc(x.txt[c]).replace(/\n/g, '<br>') + '</p>';
    var ok = x.ok[c] ? '<span class="pqok">&#10003; ' + esc(dayLabel(x.at[c])) + '</span>' : '', h;
    if (c === 'f') h = '<div class="pqhd">' + av(nm) + '<div><b>' + esc(nm) + '</b><small>Just now · &#127758;</small></div>' + ok + '</div>' + body + '<img class="pqim" src="' + x.img + '" alt=""><div class="pqfa"><span>&#128077; Like</span><span>&#128172; Comment</span><span>&#8599; Share</span></div>';
    else if (c === 'i') h = '<div class="pqhd">' + av(nm) + '<b>' + esc(nm.toLowerCase().replace(/[^a-z0-9]+/g, '')) + '</b>' + ok + '</div><img class="pqim sq" src="' + x.img + '" alt=""><div class="pqia"><svg viewBox="0 0 24 24"><path d="M12 21s-7-4.6-9.3-9.1C1.2 8.8 3 5 6.6 5c2.1 0 3.6 1.2 4.4 2.6l1 1.4 1-1.4C13.8 6.2 15.3 5 17.4 5 21 5 22.8 8.8 21.3 11.9 19 16.4 12 21 12 21z"/></svg><svg viewBox="0 0 24 24"><path d="M21 12a8.5 8.5 0 0 1-12.4 7.5L3 21l1.6-5.3A8.5 8.5 0 1 1 21 12z"/></svg><svg viewBox="0 0 24 24"><path d="M22 3 11 13M22 3l-7 18-4-8-8-4z"/></svg><i></i><svg viewBox="0 0 24 24"><path d="M6 3h12v18l-6-4-6 4z"/></svg></div>' + body.replace('class="pqtx"', 'class="pqtx pqcap"').replace('<p class="pqtx pqcap" data-pqtap="1" title="Tap to edit">', '<p class="pqtx pqcap" data-pqtap="1" title="Tap to edit"><b>' + esc(nm.toLowerCase().replace(/[^a-z0-9]+/g, '')) + '</b> ');
    else h = '<div class="pqhd">' + av(nm) + '<div><b>' + esc(nm) + ', Public Adjuster</b><small>Update · Google Business Profile</small></div>' + ok + '</div><img class="pqim" src="' + x.img + '" alt="">' + body + '<span class="pqlm">Learn more</span>';
    return '<div class="pqcd pq' + ({ f: 'fb', i: 'ig', g: 'gb' })[c] + '" data-pqcd="' + c + '">' + h + '</div>';
  }
  function carousel(x, c, nm) {
    var i = ORD.indexOf(c);
    return '<div class="pqsh on pqcar" id="pqsh"><div class="pqbar"><div class="pqbt"><b>Ready to post</b><small>' + esc(x.t) + '</small></div><button data-pqx="1" aria-label="Close">&times;</button></div>' +
      '<div class="pqstage" id="pqstage">' + ORD.map(function (k) { return postCard(x, k, nm); }).join('') + '</div>' +
      (note ? '<p class="pqst pqnote">' + esc(note) + '</p>' : '') +
      '<div class="pqpills">' + ORD.map(function (k) { return '<button type="button" data-pqpill="' + k + '">' + ({ f: 'Facebook', i: 'Instagram', g: 'Google' })[k] + '</button>'; }).join('') +
      '<button type="button" class="pqpp" data-pqpp="1" aria-label="Pause"></button></div>' +
      '<div class="pqab pqab2"><button data-pqx="1" class="pqnn">Not now</button><button data-pqact="ok" class="go" id="pqgo">Approve</button></div></div>';
  }
  var PLAY = '<svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>', PAUSE = '<svg viewBox="0 0 24 24"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
  /* place the three cards around the current one and dress the pills and the gold button */
  function place() {
    var st = document.getElementById('pqstage'); if (!st || !sel || sel.c === 'a') return;
    var i = ORD.indexOf(sel.c), x = items[sel.n];
    [].forEach.call(st.querySelectorAll('[data-pqcd]'), function (el) { var k = ORD.indexOf(el.dataset.pqcd), d = (k - i + 3) % 3; el.className = el.className.replace(/ (cur|nx|pv)\b/g, '') + (d === 0 ? ' cur' : d === 1 ? ' nx' : ' pv'); el.setAttribute('aria-hidden', d === 0 ? 'false' : 'true'); });
    [].forEach.call(document.querySelectorAll('[data-pqpill]'), function (b) { b.classList.toggle('on', b.dataset.pqpill === sel.c); b.setAttribute('aria-pressed', String(b.dataset.pqpill === sel.c)); });
    var pp = document.querySelector('[data-pqpp]'); if (pp) { pp.innerHTML = paused ? PLAY : PAUSE; pp.setAttribute('aria-label', paused ? 'Play' : 'Pause'); }
    var go = document.getElementById('pqgo'); if (go) { var all = ORD.every(function (k) { return x.ok[k]; }); go.textContent = x.ok[sel.c] ? (all ? 'Next' : 'Approved \u2713') : 'Approve'; go.dataset.pqact = x.ok[sel.c] ? (all ? 'next' : 'skip') : 'ok'; }
  }
  function step(d) { if (!sel || sel.c === 'a') return; sel.c = ORD[(ORD.indexOf(sel.c) + d + 3) % 3]; if (editing) { editing = false; return refresh(); } place(); }
  function tick() { clearInterval(tmr); tmr = setInterval(function () { var st = document.getElementById('pqstage'); if (!st || !sel || sel.c === 'a') { clearInterval(tmr); tmr = null; return; } if (paused || editing || document.hidden) return; step(1); }, 3000); }
  function refresh() { var el = document.getElementById('tnpv'); if (el && C.cur && C.cur() === 'articles') { var st = el.scrollTop; el.innerHTML = view(); el.scrollTop = st; } if (sel && sel.c !== 'a') { place(); tick(); } else { clearInterval(tmr); tmr = null; } }
  function nextOpen() { for (var n = 0; n < items.length; n++) for (var j = 0; j < 4; j++) { var c = 'afgi'[j]; if (!items[n].ok[c]) return { n: n, c: c }; } return null; }
  C.reg('articles', 'Pages from this claim', view);
  document.addEventListener('click', function (e) {
    if (!C.cur || C.cur() !== 'articles') return;
    var t = e.target.closest && e.target.closest('[data-pq],[data-pqx],[data-pqact],[data-pqall],[data-pqpill],[data-pqpp],[data-pqtap],[data-pqcd]'); if (!t) return;
    e.stopPropagation();
    if (t.dataset.pq) { var p = t.dataset.pq.split(':'); sel = { n: +p[0], c: p[1] }; editing = false; note = ''; paused = false; return refresh(); }
    if (t.dataset.pqx) { sel = null; editing = false; return refresh(); }
    if (t.dataset.pqpill) { paused = true; if (editing) { editing = false; sel.c = t.dataset.pqpill; return refresh(); } sel.c = t.dataset.pqpill; return place(); }
    if (t.dataset.pqpp) { paused = !paused; return place(); }
    if (t.dataset.pqcd) { if (t.classList.contains('cur')) return; paused = true; sel.c = t.dataset.pqcd; return place(); }
    if (t.dataset.pqtap) { var cd = t.closest('[data-pqcd]'); if (!cd || !cd.classList.contains('cur')) { if (cd) { paused = true; sel.c = cd.dataset.pqcd; place(); } return; } paused = true; editing = true; note = ''; refresh(); var ta = document.getElementById('pqed'); if (ta) try { ta.focus({ preventScroll: true }); } catch (x) {} return; }
    if (smp() && (t.dataset.pqall || t.dataset.pqact === 'save' || t.dataset.pqact === 'ok')) { if (t.dataset.pqact === 'save') { editing = false; refresh(); } ctSample.toast(); return; }
    if (t.dataset.pqall) { items.forEach(function (x) { ['a', 'f', 'g', 'i'].forEach(function (c) { approve(x, c); }); }); note = ''; return refresh(); }
    var x = sel && items[sel.n]; if (!x) return;
    var a = t.dataset.pqact;
    if (a === 'edit') { editing = true; return refresh(); }
    if (a === 'save') { var ed = document.getElementById('pqed'); if (ed) x.txt[sel.c] = ed.value; editing = false; note = 'Saved. Approve it when it reads right.'; return refresh(); }
    if (a === 'ok') { if (editing) { var ed2 = document.getElementById('pqed'); if (ed2) x.txt[sel.c] = ed2.value; editing = false; } approve(x, sel.c); note = '';
      if (sel.c !== 'a') { paused = true; var w = ORD.filter(function (k) { return !x.ok[k]; }); if (w.length) sel.c = w[0]; } return refresh(); }
    if (a === 'skip') { var w2 = ORD.filter(function (k) { return !x.ok[k]; }); if (w2.length) { paused = true; sel.c = w2[0]; place(); } return; }
    if (a === 'next') { sel = nextOpen(); editing = false; note = ''; paused = false; return refresh(); }
  }, true);
  /* swipe the stage left or right */
  document.addEventListener('touchstart', function (e) { var st = e.target.closest && e.target.closest('#pqstage'); cx0 = st && !e.target.closest('textarea') ? [e.touches[0].clientX, e.touches[0].clientY] : null; }, { passive: true });
  document.addEventListener('touchend', function (e) { if (!cx0) return; var t = e.changedTouches[0], dx = t.clientX - cx0[0], dy = t.clientY - cx0[1]; cx0 = null; if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.3) { paused = true; step(dx < 0 ? 1 : -1); } }, { passive: true });
  document.addEventListener('keydown', function (e) { if (!document.getElementById('pqstage') || editing) return; if (e.key === 'ArrowRight') { paused = true; step(1); } else if (e.key === 'ArrowLeft') { paused = true; step(-1); } else if (e.key === 'Escape') { sel = null; refresh(); } });
  var css = document.createElement('style');
  css.textContent = '.pqh{display:flex;gap:9px;align-items:flex-start;padding:10px 11px}.pqh b{font-size:12px;display:block}.pqh small{display:block;color:var(--mu);font-size:9.5px}.pqh .pqr{margin-top:3px;line-height:1.35}' +
    '.pql{margin-top:8px}.pqi{display:flex;align-items:center;gap:8px;padding:8px 10px;border-top:1px solid var(--ln)}.pqi:first-child{border-top:0}.pqt{flex:1;min-width:0;cursor:pointer}.pqt small{font:700 8.5px Inter;letter-spacing:.5px;color:var(--go)}.pqt small em{font-style:normal;color:var(--gr)}.pqt b{display:block;font-size:11.5px;line-height:1.3;margin-top:1px}.pqd{display:block;font-size:9px;color:var(--gr);margin-top:2px}' +
    '.pqs{display:flex;gap:5px;flex:none}.pqc{position:relative;width:28px;height:28px;border:0;border-radius:8px;color:#fff;font:800 10.5px Inter;cursor:pointer;display:grid;place-items:center}.pqc.on{opacity:.55}.pqc i{position:absolute;right:-4px;bottom:-4px;width:13px;height:13px;border-radius:50%;background:#2DB36A;color:#fff;font:800 8px/13px Inter;font-style:normal}' +
    '.pqsch{padding:4px 10px}.pqday{padding:7px 0;border-top:1px solid var(--ln)}.pqday:first-child{border-top:0}.pqday>b{font-size:11px;display:block;margin-bottom:3px}.pqday>div{display:flex;gap:6px;align-items:center;font-size:10.5px;margin:2px 0;min-width:0}.pqday>div{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
    '.pqdot{flex:none;width:17px;height:17px;border-radius:5px;color:#fff;font:800 8px/17px Inter;text-align:center}' +
    '.pqsh{position:absolute;left:0;right:0;bottom:var(--gnh,58px);top:10%;z-index:60;background:var(--bg);border-radius:18px 18px 0 0;box-shadow:0 -12px 32px rgba(0,0,0,.4);display:flex;flex-direction:column;transform:translateY(105%);transition:transform .3s cubic-bezier(.2,.8,.2,1)}.pqsh.on{transform:none}' +
    '.pqbar{display:flex;align-items:center;gap:7px;padding:10px 12px;border-bottom:1px solid var(--ln)}.pqbar b{flex:1;font-size:12.5px}.pqbar button{background:none;border:0;color:inherit;font:400 24px/1 Inter;cursor:pointer;padding:0 4px}' +
    '.pqbd{flex:1;min-height:0;overflow-y:auto;padding:10px 12px}.pqab{display:flex;gap:6px;padding:7px 12px max(8px,calc(env(safe-area-inset-bottom) - 12px));border-top:1px solid var(--ln)}.pqab button{flex:1;border-radius:9px;padding:7px 10px;font:700 11.5px Inter;cursor:pointer;border:1px solid var(--ln);background:var(--cd);color:inherit}.pqab button.go{background:var(--go);color:#111;border-color:transparent}' +
    '.pqfb,.pqig,.pqgb,.pqart{background:#fff;color:#111;border-radius:12px;overflow:hidden;border:1px solid #E4E6EB}.pqhd{display:flex;gap:8px;align-items:center;padding:9px 10px}.pqhd img{width:32px;height:32px;border-radius:50%;object-fit:cover}.pqhd b{font-size:12px;display:block}.pqhd small{font-size:9.5px;color:#65676B}' +
    '.pqtx{margin:0;padding:4px 10px 9px;font-size:12px;line-height:1.45}.pqim{display:block;width:100%;height:160px;object-fit:cover}.pqim.sq{height:auto;aspect-ratio:1/1}.pqfa{display:flex;justify-content:space-around;padding:7px;border-top:1px solid #E4E6EB;font:600 11px Inter;color:#65676B}' +
    '.pqlm{display:block;margin:0 10px 10px;padding:7px;text-align:center;border-radius:8px;background:#E8F0FE;color:#1A73E8;font:700 11px Inter}.pqart img{display:block;width:100%;height:150px;object-fit:cover}.pqart small{display:block;padding:8px 10px 0;font:700 8.5px Inter;letter-spacing:.5px;color:#9A6A00}.pqart h3{margin:3px 10px 4px;font-size:15px;line-height:1.3}' +
    '.pqcar{background:#F3F4F6;color:#111}.pqcar .pqbar{border-bottom:0;padding:10px 12px 4px}.pqbt{flex:1;min-width:0}.pqbt b{display:block;font-size:13.5px}.pqbt small{display:block;font-size:10.5px;color:#6B6F78;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.pqcar .pqbar button{width:36px;height:36px;border-radius:50%;background:#E5E7EB;color:#111;font-size:22px;flex:none}' +
    '.pqstage{position:relative;flex:1;min-height:0;overflow:hidden;margin:4px 0 0;touch-action:pan-y}' +
    'body:has(.pqcar) #wr,body:has(.pqcar) .dlv-pop{display:none!important}.pqcd{position:absolute;top:4px;max-height:calc(100% - 12px);left:50%;width:min(78%,330px);margin-left:calc(min(78%,330px) / -2);box-sizing:border-box;background:#fff;color:#111;border-radius:14px;border:1px solid #E4E6EB;box-shadow:0 8px 24px rgba(17,24,39,.12);overflow:hidden auto;overscroll-behavior:contain;transition:transform .45s cubic-bezier(.2,.8,.2,1),opacity .45s;cursor:pointer}' +
    '.pqcd.cur{transform:none;opacity:1;z-index:2;cursor:default}.pqcd.nx{transform:translateX(86%) scale(.86);opacity:.38;z-index:1}.pqcd.pv{transform:translateX(-86%) scale(.86);opacity:.38;z-index:1}.pqcd.nx *,.pqcd.pv *{pointer-events:none}' +
    '.pqcd .pqhd{position:relative}.pqcd .pqhd>div{min-width:0;flex:1}.pqcd .pqhd b{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.pqav{width:32px;height:32px;border-radius:50%;flex:none;display:grid;place-items:center;background:#F5A524;color:#111;font:800 12px Inter}' +
    '.pqok{flex:none;margin-left:auto;padding:3px 7px;border-radius:10px;background:#E6F6EC;color:#1E8A4C;font:700 10px Inter}.pqcd .pqtx{cursor:text}.pqcd.cur .pqtx:active{background:#FFF8E6}.pqcap b{margin-right:3px}' +
    '.pqcd .pqim{height:130px}.pqcd .pqim.sq{height:auto;aspect-ratio:1/1;max-height:230px}.pqia{display:flex;gap:12px;align-items:center;padding:8px 10px 2px}.pqia svg{width:21px;height:21px;fill:none;stroke:#111;stroke-width:1.8;stroke-linejoin:round;stroke-linecap:round}.pqia i{flex:1}' +
    '.pqsv{display:block;margin:-3px 10px 10px auto;border:0;border-radius:8px;padding:7px 12px;background:#111;color:#fff;font:700 11px Inter;cursor:pointer}.pqnote{margin:2px 14px 0;text-align:center}' +
    '.pqpills{display:flex;gap:6px;justify-content:center;align-items:center;padding:8px 10px 6px;flex-wrap:nowrap}.pqpills button{height:32px;padding:0 12px;border-radius:16px;border:1.5px solid transparent;background:#E5E7EB;color:#374151;font:700 12px Inter,system-ui;cursor:pointer;white-space:nowrap}.pqpills button.on{background:#fff;border-color:#111;color:#111}' +
    '.pqpills .pqpp{width:32px;padding:0;display:grid;place-items:center;flex:none}.pqpp svg{width:14px;height:14px;fill:#111}' +
    '.pqab2{border-top:0;background:#F3F4F6;align-items:center}.pqab2 .pqnn{flex:0 0 auto;border:0;background:none;color:#4B5563;font:700 13px Inter;padding:10px 12px}.pqab.pqab2 button.go{flex:1;min-height:44px;border-radius:12px;font:800 14px Inter;background:#F5A524;color:#111}' +
    '@media (max-width:350px){.pqpills{gap:4px;padding-left:6px;padding-right:6px}.pqpills button{padding:0 8px;font-size:11.5px}.pqcd{width:80%;margin-left:-40%}}' +
    '@media (max-height:620px){.pqcd .pqim.sq{max-height:165px}.pqcd .pqim{height:105px}}@media (prefers-reduced-motion:reduce){.pqcd{transition:none}}' +
    '#pqed{display:block;width:calc(100% - 20px);margin:4px 10px 9px;box-sizing:border-box;border:1px solid #C9CCD1;border-radius:8px;padding:8px;font:12px/1.45 Inter;color:#111;background:#fff}.pqst{margin:8px 2px 0;font-size:11px;color:var(--gr)}';
  document.head.appendChild(css);
})();
