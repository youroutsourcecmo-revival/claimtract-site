/* ClaimTract: Pages from this claim (Ezekiel Dec 6).
   Tap the article or its Facebook / Google / Instagram chip and the piece opens dressed like the real thing, with Edit and Approve at the bottom.
   Approved pieces go into a queue: no more than one article, one Facebook, one Instagram and one Google post go out per day.
   Anything already approved shows the date it goes out. Sample data; real mode will read the adjuster's own queue. */
(function () {
  'use strict';
  var C = window.__ct; if (!C || !C.reg) return;
  function esc(x) { return String(x == null ? '' : x).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function who() { try { var s = C.state(), m = s && s.ME, p = m && m.profile; return (p && (p.name || p.first_name)) || 'Cedric Moore'; } catch (e) { return 'Cedric Moore'; } }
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
    var h = '<div class="card pqh"><span class="so"><span>S</span></span><div><b>' + total + ' pages ready</b><small>1 main article, ' + (total - 1) + ' answers · ' + okA + ' approved</small><small class="pqr">One article, one Facebook, one Instagram and one Google post go out a day. The rest wait their turn.</small></div></div>';
    var S = smp(); if (S) h += ctSample.what();
    h += '<div class="card pql">' + items.map(function (x, n) {
      var dates = ['a', 'f', 'g', 'i'].filter(function (c) { return x.ok[c]; }).map(function (c) { return CH[c][0] + ' ' + dayLabel(x.at[c]); });
      return '<div class="pqi"><div class="pqt" data-pq="' + n + ':a"><small>' + (S ? ctSample.tag : '') + esc(x.k.toUpperCase()) + (x.ok.a ? ' · <em>&#10003; ' + esc(dayLabel(x.at.a)) + '</em>' : '') + '</small><b>' + esc(x.t) + '</b>' + (dates.length ? '<span class="pqd">' + esc(dates.join(' · ')) + '</span>' : '') + '</div><div class="pqs">' + chip(x, n, 'f') + chip(x, n, 'g') + chip(x, n, 'i') + '</div></div>';
    }).join('') + '</div>';
    var sched = {};
    items.forEach(function (x) { ['a', 'f', 'g', 'i'].forEach(function (c) { if (x.ok[c]) (sched[x.at[c]] = sched[x.at[c]] || []).push([c, x.t]); }); });
    var days = Object.keys(sched).map(Number).sort(function (a, b) { return a - b; });
    h += '<p class="lb" style="margin:12px 0 6px">Posting schedule</p>' + (days.length ? '<div class="card pqsch">' + days.map(function (d) { return '<div class="pqday"><b>' + esc(dayLabel(d)) + '</b>' + sched[d].sort(function (a, b) { return 'afgi'.indexOf(a[0]) - 'afgi'.indexOf(b[0]); }).map(function (r) { return '<div><span class="pqdot" style="background:' + CH[r[0]][1] + '">' + CH[r[0]][2] + '</span>' + esc(r[1]) + '</div>'; }).join('') + '</div>'; }).join('') + '</div>' : '<p class="s" style="margin:0 2px">Approve a page or a post and it lands here with its day.</p>');
    h += '<button class="ghost pqall" data-pqall="1">Approve everything and queue it</button>';
    h += sheet();
    return h;
  }
  function sheet() {
    if (!sel) return '<div class="pqsh" id="pqsh"></div>';
    var x = items[sel.n], c = sel.c, d = CH[c], nm = who(), body = esc(x.txt[c]).replace(/\n/g, '<br>');
    var txt = editing ? '<textarea id="pqed" rows="6">' + esc(x.txt[c]) + '</textarea>' : '<p class="pqtx">' + body + '</p>';
    var card;
    if (c === 'a') card = '<div class="pqart"><img src="' + x.img + '" alt=""><small>' + esc(x.k.toUpperCase()) + ' · ' + esc(nm) + '</small>' + (editing ? txt : '<h3>' + esc(x.txt.a) + '</h3><p class="pqtx">The full page opens on your website once it goes out. Sophia wrote it from this claim; your words shape it before it does.</p>') + '</div>';
    else if (c === 'f') card = '<div class="pqfb"><div class="pqhd"><img src="/assets/cedric-headshot.jpg" alt=""><div><b>' + esc(nm) + '</b><small>Public Adjuster · Sponsored by you, free</small></div></div>' + txt + '<img class="pqim" src="' + x.img + '" alt=""><div class="pqfa"><span>Like</span><span>Comment</span><span>Share</span></div></div>';
    else if (c === 'i') card = '<div class="pqig"><div class="pqhd"><img src="/assets/cedric-headshot.jpg" alt=""><b>' + esc(nm.toLowerCase().replace(/\s+/g, '')) + '</b></div><img class="pqim sq" src="' + x.img + '" alt="">' + txt + '</div>';
    else card = '<div class="pqgb"><div class="pqhd"><img src="/assets/cedric-headshot.jpg" alt=""><div><b>' + esc(nm) + ', Public Adjuster</b><small>Update on Google</small></div></div><img class="pqim" src="' + x.img + '" alt="">' + txt + '<span class="pqlm">Learn more</span></div>';
    var status = x.ok[c] ? '<p class="pqst">&#10003; Approved. Goes out ' + esc(dayLabel(x.at[c])) + '.</p>' : '';
    return '<div class="pqsh on" id="pqsh"><div class="pqbar"><span class="pqdot" style="background:' + d[1] + '">' + d[2] + '</span><b>' + d[0] + '</b><button data-pqx="1" aria-label="Close">&times;</button></div><div class="pqbd">' + card + status + (note ? '<p class="pqst">' + esc(note) + '</p>' : '') + '</div><div class="pqab">' + (editing ? '<button data-pqact="save">Save</button>' : '<button data-pqact="edit">Edit</button>') + (x.ok[c] ? '<button data-pqact="next" class="go">Next</button>' : '<button data-pqact="ok" class="go">Approve</button>') + '</div></div>';
  }
  function refresh() { var el = document.getElementById('tnpv'); if (el && C.cur && C.cur() === 'articles') { var st = el.scrollTop; el.innerHTML = view(); el.scrollTop = st; } }
  function nextOpen() { for (var n = 0; n < items.length; n++) for (var j = 0; j < 4; j++) { var c = 'afgi'[j]; if (!items[n].ok[c]) return { n: n, c: c }; } return null; }
  C.reg('articles', 'Pages from this claim', view);
  document.addEventListener('click', function (e) {
    if (!C.cur || C.cur() !== 'articles') return;
    var t = e.target.closest && e.target.closest('[data-pq],[data-pqx],[data-pqact],[data-pqall]'); if (!t) return;
    e.stopPropagation();
    if (t.dataset.pq) { var p = t.dataset.pq.split(':'); sel = { n: +p[0], c: p[1] }; editing = false; note = ''; return refresh(); }
    if (t.dataset.pqx) { sel = null; editing = false; return refresh(); }
    if (smp() && (t.dataset.pqall || t.dataset.pqact === 'save' || t.dataset.pqact === 'ok')) { if (t.dataset.pqact === 'save') { editing = false; refresh(); } ctSample.toast(); return; }
    if (t.dataset.pqall) { items.forEach(function (x) { ['a', 'f', 'g', 'i'].forEach(function (c) { approve(x, c); }); }); note = ''; return refresh(); }
    var x = sel && items[sel.n]; if (!x) return;
    var a = t.dataset.pqact;
    if (a === 'edit') { editing = true; return refresh(); }
    if (a === 'save') { var ed = document.getElementById('pqed'); if (ed) x.txt[sel.c] = ed.value; editing = false; note = 'Saved. Approve it when it reads right.'; return refresh(); }
    if (a === 'ok') { if (editing) { var ed2 = document.getElementById('pqed'); if (ed2) x.txt[sel.c] = ed2.value; editing = false; } approve(x, sel.c); note = ''; return refresh(); }
    if (a === 'next') { sel = nextOpen(); editing = false; note = ''; return refresh(); }
  }, true);
  var css = document.createElement('style');
  css.textContent = '.pqh{display:flex;gap:9px;align-items:flex-start;padding:10px 11px}.pqh b{font-size:12px;display:block}.pqh small{display:block;color:var(--mu);font-size:9.5px}.pqh .pqr{margin-top:3px;line-height:1.35}' +
    '.pql{margin-top:8px}.pqi{display:flex;align-items:center;gap:8px;padding:8px 10px;border-top:1px solid var(--ln)}.pqi:first-child{border-top:0}.pqt{flex:1;min-width:0;cursor:pointer}.pqt small{font:700 8.5px Inter;letter-spacing:.5px;color:var(--go)}.pqt small em{font-style:normal;color:var(--gr)}.pqt b{display:block;font-size:11.5px;line-height:1.3;margin-top:1px}.pqd{display:block;font-size:9px;color:var(--gr);margin-top:2px}' +
    '.pqs{display:flex;gap:5px;flex:none}.pqc{position:relative;width:28px;height:28px;border:0;border-radius:8px;color:#fff;font:800 10.5px Inter;cursor:pointer;display:grid;place-items:center}.pqc.on{opacity:.55}.pqc i{position:absolute;right:-4px;bottom:-4px;width:13px;height:13px;border-radius:50%;background:#2DB36A;color:#fff;font:800 8px/13px Inter;font-style:normal}' +
    '.pqsch{padding:4px 10px}.pqday{padding:7px 0;border-top:1px solid var(--ln)}.pqday:first-child{border-top:0}.pqday>b{font-size:11px;display:block;margin-bottom:3px}.pqday>div{display:flex;gap:6px;align-items:center;font-size:10.5px;margin:2px 0;min-width:0}.pqday>div{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
    '.pqdot{flex:none;width:17px;height:17px;border-radius:5px;color:#fff;font:800 8px/17px Inter;text-align:center}.pqall{margin-top:10px}' +
    '.pqsh{position:absolute;left:0;right:0;bottom:var(--gnh,58px);top:10%;z-index:60;background:var(--bg);border-radius:18px 18px 0 0;box-shadow:0 -12px 32px rgba(0,0,0,.4);display:flex;flex-direction:column;transform:translateY(105%);transition:transform .3s cubic-bezier(.2,.8,.2,1)}.pqsh.on{transform:none}' +
    '.pqbar{display:flex;align-items:center;gap:7px;padding:10px 12px;border-bottom:1px solid var(--ln)}.pqbar b{flex:1;font-size:12.5px}.pqbar button{background:none;border:0;color:inherit;font:400 24px/1 Inter;cursor:pointer;padding:0 4px}' +
    '.pqbd{flex:1;min-height:0;overflow-y:auto;padding:10px 12px}.pqab{display:flex;gap:6px;padding:7px 12px max(8px,calc(env(safe-area-inset-bottom) - 12px));border-top:1px solid var(--ln)}.pqab button{flex:1;border-radius:9px;padding:7px 10px;font:700 11.5px Inter;cursor:pointer;border:1px solid var(--ln);background:var(--cd);color:inherit}.pqab button.go{background:var(--go);color:#111;border-color:transparent}' +
    '.pqfb,.pqig,.pqgb,.pqart{background:#fff;color:#111;border-radius:12px;overflow:hidden;border:1px solid #E4E6EB}.pqhd{display:flex;gap:8px;align-items:center;padding:9px 10px}.pqhd img{width:32px;height:32px;border-radius:50%;object-fit:cover}.pqhd b{font-size:12px;display:block}.pqhd small{font-size:9.5px;color:#65676B}' +
    '.pqtx{margin:0;padding:4px 10px 9px;font-size:12px;line-height:1.45}.pqim{display:block;width:100%;height:160px;object-fit:cover}.pqim.sq{height:auto;aspect-ratio:1/1}.pqfa{display:flex;justify-content:space-around;padding:7px;border-top:1px solid #E4E6EB;font:600 11px Inter;color:#65676B}' +
    '.pqlm{display:block;margin:0 10px 10px;padding:7px;text-align:center;border-radius:8px;background:#E8F0FE;color:#1A73E8;font:700 11px Inter}.pqart img{display:block;width:100%;height:150px;object-fit:cover}.pqart small{display:block;padding:8px 10px 0;font:700 8.5px Inter;letter-spacing:.5px;color:#9A6A00}.pqart h3{margin:3px 10px 4px;font-size:15px;line-height:1.3}' +
    '#pqed{display:block;width:calc(100% - 20px);margin:4px 10px 9px;box-sizing:border-box;border:1px solid #C9CCD1;border-radius:8px;padding:8px;font:12px/1.45 Inter;color:#111;background:#fff}.pqst{margin:8px 2px 0;font-size:11px;color:var(--gr)}';
  document.head.appendChild(css);
})();
