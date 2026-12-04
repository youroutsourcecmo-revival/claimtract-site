/* Lane B 0224: the Claim Engine in the adjuster's Back office (free/app). Real mode only (signed in). Pro and founder.
   One claim becomes a pillar article, the answer pages around it and a Facebook / Instagram / Google Business Profile post set.
   Add photos and talk over them -> Sophia writes -> your thumb approves (Approve, Send back, or talk a minute) -> share.
   Everything he says is stripped of names, addresses, phones, numbers and carrier adjusters before the writer sees it.
   Talks to /api/app/claims* (lib/claimengine.js). Posts nothing anywhere and sends nothing to anyone. */
(function () {
  'use strict';
  function real() { try { return !!(window.__ct && window.__ct.api) && !/[?&]demo=/.test(location.search) && window.top === window.self; } catch (e) { return false; } }
  function plan() { try { var m = window.__ct.state().ME; return (m && m.plan) || 'free'; } catch (e) { return 'free'; } }
  function isPro() { var p = plan(); return p === 'pro' || p === 'founder'; }
  function upgrade() { try { if (typeof window.__ctUpgrade === 'function') window.__ctUpgrade(); else window.__ct.go('plans'); } catch (e) {} }
  function esc(x) { return String(x == null ? '' : x).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function chips(t) { return esc(t).replace(/\[(name|address|phone|email|number|date|link)\]/g, '<i class="cxr">removed</i>'); }
  function call(method, url, body, raw, ct) {
    var h = { 'Accept': 'application/json' }; if (method !== 'GET') h['X-CT-App'] = '1';
    var o = { method: method, credentials: 'same-origin', headers: h };
    if (body != null) { if (raw) { o.body = body; h['Content-Type'] = ct || 'application/octet-stream'; } else { o.body = JSON.stringify(body); h['Content-Type'] = 'application/json'; } }
    return fetch(url, o).then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { j = j || {}; j._status = r.status; return j; }); });
  }
  var STAT = { waiting: ['Waiting on your thumb', 'w'], approved: ['Live', 'l'], sent_back: ['Sent back', 's'], hidden_by_request: ['Taken down on request', 's'] };

  var css = document.createElement('style');
  css.textContent = '#cex{position:fixed;inset:0;z-index:2147483000;background:var(--bg,#F6F6F2);color:var(--tx,#111);overflow:auto;-webkit-overflow-scrolling:touch;display:none;font:14px/1.45 Inter,system-ui,sans-serif}' +
    '#cex.on{display:block}#cex .cxw{max-width:640px;margin:0 auto;padding:0 14px calc(40px + env(safe-area-inset-bottom))}' +
    '#cex .cxh{position:sticky;top:0;z-index:2;display:flex;align-items:center;gap:8px;padding:calc(12px + env(safe-area-inset-top)) 0 10px;background:var(--bg,#F6F6F2)}#cex .cxh b{flex:1;font-size:16px}' +
    '#cex button{font:inherit;cursor:pointer}#cex .cxb{border:0;border-radius:11px;min-height:40px;padding:10px 14px;background:#111;color:#fff;font-weight:800;font-size:13px}#cex .cxb.g{background:#EEEEEA;color:#111}#cex .cxb.y{background:#F5A524;color:#111}#cex .cxb.r{background:#E5484D;color:#fff}#cex .cxb[disabled]{opacity:.45}' +
    '#cex .cxx{border:0;background:transparent;font-size:22px;line-height:1;padding:4px 8px}' +
    '#cex .cxc{background:var(--cd,#fff);border:1px solid var(--ln,#E6E6E0);border-radius:16px;padding:12px;margin:0 0 10px}#cex .cxc p{margin:0 0 8px}#cex small,#cex .cxm{color:var(--mu,#6B6F78);font-size:12px}' +
    '#cex input[type=text],#cex textarea,#cex select{width:100%;box-sizing:border-box;border:1px solid var(--ln,#E6E6E0);border-radius:10px;padding:10px;font:inherit;background:#fff;color:#111;margin:4px 0 10px}#cex textarea{min-height:90px}' +
    '#cex .cxrow{display:flex;gap:8px;align-items:center;flex-wrap:wrap}#cex .cxrow>.grow{flex:1;min-width:0}#cex .cxr4{flex-wrap:nowrap;gap:6px}#cex .cxr4 .cxb{flex:1 1 auto;min-width:0;padding:10px 6px;white-space:normal;line-height:1.15}#cex .cxr4 .cxb.y{flex:0 0 auto;padding:10px 12px}' +
    '#cex .cxl{display:flex;gap:10px;align-items:center;padding:11px 0;border-top:1px solid var(--ln,#E6E6E0);cursor:pointer}#cex .cxl:first-child{border-top:0}#cex .cxl b{display:block}' +
    '#cex .cxt{display:flex;gap:6px;margin:0 0 10px}#cex .cxt button{flex:1;border:1px solid var(--ln,#E6E6E0);background:#fff;border-radius:10px;padding:9px 4px;font-weight:700;font-size:12.5px}#cex .cxt button.on{background:#111;color:#fff;border-color:#111}' +
    '#cex .cxg{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin:8px 0}#cex .cxg div{position:relative;aspect-ratio:1;border-radius:10px;overflow:hidden;background:#ddd;outline:2px solid transparent}#cex .cxg div.on{outline-color:#F5A524}#cex .cxg img{width:100%;height:100%;object-fit:cover;display:block}#cex .cxg span{position:absolute;left:3px;bottom:3px;background:rgba(0,0,0,.65);color:#fff;border-radius:6px;font-size:10px;padding:1px 5px}' +
    '#cex .cxs{display:inline-block;font:800 9.5px/1 Inter,system-ui;letter-spacing:.05em;text-transform:uppercase;padding:4px 7px;border-radius:6px;color:#fff;background:#4C7DD8;white-space:nowrap}#cex .cxs.w{background:#E58A00}#cex .cxs.l{background:#2E9E5B}#cex .cxs.s{background:#E5484D}' +
    '#cex .cxr{font-style:normal;background:#EEEEEA;border-radius:5px;padding:0 5px;color:#6B6F78;font-size:11px}#cex .cxn{border-top:1px solid var(--ln,#E6E6E0);padding:8px 0;font-size:13px}#cex .cxn:first-of-type{border-top:0}' +
    '#cex .cxrec{display:flex;align-items:center;gap:10px}#cex .cxrec .dot{width:10px;height:10px;border-radius:50%;background:#E5484D;animation:cxp 1s infinite}@keyframes cxp{50%{opacity:.25}}' +
    '#cex .cxart h2{font-size:18px;margin:2px 0 8px}#cex .cxart p{margin:0 0 10px;font:15.5px/1.6 Georgia,serif}#cex .cxart h3{font:700 15px Inter,system-ui;margin:14px 0 4px}' +
    '#cex .cxwarn{background:#FFF4DB;border:1px solid #F5D58A;border-radius:12px;padding:9px 11px;margin:0 0 10px;font-size:12.5px}#cex .cxok{background:#E6F6EC;border:1px solid #AEDDBF;border-radius:12px;padding:9px 11px;margin:0 0 10px;font-size:12.5px}' +
    '#cex .cxh .cxx{min-width:40px;height:40px;font-size:15px;padding:0}#cex .cxt button{height:40px;padding:0 4px;font-size:13px;line-height:1.1}#cex .cxb{height:40px;padding:0 12px}#cex small,#cex .cxm{font-size:13px}#cex .cxs{font:800 13px/1 Inter,system-ui;letter-spacing:normal;text-transform:none}' +
    '#cex .cxsoc textarea{min-height:110px}.cxcard{display:flex;align-items:center;gap:10px;cursor:pointer}.cxcard b{display:block;font-size:13px}.cxcard small{display:block;color:var(--mu);font-size:11px}.cxcard .cxcr{flex:none;font:800 8.5px/1 Inter,system-ui;letter-spacing:.06em;padding:4px 6px;border-radius:6px;background:#F5A524;color:#111}';
  document.head.appendChild(css);

  var root = null, S = { view: 'list', claims: null, pro: true, claim: null, tab: 'add', page: null, sel: null, busy: '', msg: '', err: '', rec: null, sendback: false, editing: false };
  function ensureRoot() { if (root) return; root = document.createElement('div'); root.id = 'cex'; document.body.appendChild(root); root.addEventListener('click', onClick); root.addEventListener('change', onChange); }
  function open() { ensureRoot(); S.view = 'list'; S.msg = S.err = ''; root.classList.add('on'); document.documentElement.style.overflow = 'hidden'; loadList(); }
  function close() { stopRec(true); if (root) root.classList.remove('on'); document.documentElement.style.overflow = ''; }
  function say(m, e) { S.msg = e ? '' : (m || ''); S.err = e ? m : ''; }

  function loadList() { draw(); return call('GET', '/api/app/claims').then(function (j) { if (j.ok) { S.claims = j.claims; S.pro = j.pro; } else say(j.error || 'Could not load your claims.', 1); draw(); }); }
  function loadClaim(id, keepTab) { return call('GET', '/api/app/claims/' + id).then(function (j) { if (j.ok) { S.claim = j.claim; S.view = 'claim'; if (!keepTab) S.tab = (j.claim.pages && j.claim.pages.length) ? 'pages' : 'add'; if (S.page != null && !j.claim.pages.some(function (p) { return p.n === S.page; })) S.page = null; } else say(j.error || 'Could not open that claim.', 1); draw(); }); }

  function head(title, back) { return '<div class="cxh">' + (back ? '<button class="cxx" data-cxback aria-label="Back">&#8592;</button>' : '') + '<b>' + esc(title) + '</b><button class="cxx" data-cxclose aria-label="Close">&times;</button></div>'; }
  function notes() { return (S.err ? '<div class="cxwarn">' + esc(S.err) + '</div>' : '') + (S.msg ? '<div class="cxok">' + esc(S.msg) + '</div>' : '') + (S.busy ? '<div class="cxc cxm">' + esc(S.busy) + '</div>' : ''); }

  function drawList() {
    var h = head('Claim Engine', false) + '<div class="cxw">' + notes();
    h += '<div class="cxc"><p><b>One claim becomes your marketing department.</b></p><p class="cxm">Add the photos from a claim you are working, or one you closed years ago, and talk over them like you are telling the homeowner. Sophia writes a main article and the answer pages around it. Names, addresses and carrier adjusters are stripped out first. Nothing goes live until you approve it.</p><button class="cxb" data-cxnew>New claim</button></div>';
    if (S.claims === null) h += '<p class="cxm">Loading...</p>';
    else if (!S.claims.length) h += '<p class="cxm">No claims yet. Start with one you already closed.</p>';
    else h += '<div class="cxc">' + S.claims.map(function (c) {
      return '<div class="cxl" data-cxopen="' + c.id + '"><div class="grow" style="flex:1;min-width:0"><b>' + esc(c.title) + '</b><small>' + (c.town ? esc(c.town) + ' &middot; ' : '') + c.photos + ' photo' + (c.photos === 1 ? '' : 's') + ' &middot; ' + c.notes + ' note' + (c.notes === 1 ? '' : 's') + (c.written ? ' &middot; ' + c.live + ' live, ' + c.waiting + ' waiting on you' : '') + '</small></div>' + (c.waiting ? '<span class="cxs w">' + c.waiting + ' to approve</span>' : c.live ? '<span class="cxs l">live</span>' : '') + '</div>';
    }).join('') + '</div>';
    return h + '</div>';
  }
  function drawNew() {
    return head('New claim', true) + '<div class="cxw">' + notes() + '<div class="cxc"><label class="cxm">A short name only you will see</label><input type="text" id="cxn_t" maxlength="100" placeholder="Roof, Atlantic Beach">' +
      '<label class="cxm">What kind of claim</label><select id="cxn_k"><option value="">Pick one</option>' + ['roof', 'water', 'wind', 'hurricane', 'fire', 'mold', 'plumbing leak', 'flood', 'lightning', 'theft', 'other'].map(function (k) { return '<option>' + k + '</option>'; }).join('') + '</select>' +
      '<label class="cxm">Town (this stays on the article)</label><input type="text" id="cxn_w" maxlength="60" placeholder="Orlando">' +
      '<label class="cxm">Names to keep out (optional): the homeowner, the carrier\'s adjuster</label><input type="text" id="cxn_p" maxlength="200" placeholder="Brenda, Johnson, Dana Whitfield"><p class="cxm">These are only used to strip them out. They are never published and never sent to the writer.</p>' +
      '<button class="cxb" data-cxcreate>Start this claim</button></div></div>';
  }
  function drawClaim() {
    var c = S.claim, h = head(c.title, true) + '<div class="cxw">' + notes();
    h += '<div class="cxt">' + [['add', 'Photos and talk'], ['pages', 'Pages' + (c.pages.length ? ' (' + c.pages.length + ')' : '')], ['share', 'Share']].map(function (t) { return '<button data-cxtab="' + t[0] + '" class="' + (S.tab === t[0] ? 'on' : '') + '">' + t[1] + '</button>'; }).join('') + '</div>';
    if (S.tab === 'add') h += tabAdd(c); else if (S.tab === 'pages') h += tabPages(c); else h += tabShare(c);
    return h + '</div>';
  }
  function tabAdd(c) {
    var h = '<div class="cxc"><p><b>1. Photos</b> <small>(' + c.photos.length + ')</small></p>';
    h += '<div class="cxg">' + c.photos.map(function (p) { return '<div data-cxph="' + p.id + '" class="' + (S.sel === p.id ? 'on' : '') + '"><img loading="lazy" src="' + esc(p.url) + '" alt="Photo ' + p.no + '"><span>' + p.no + '</span></div>'; }).join('') + '</div>';
    h += '<label class="cxb g" style="display:inline-block">Add photos<input type="file" accept="image/*" multiple id="cxfile" style="display:none"></label> <small>Location and camera details are removed from every photo.</small></div>';
    h += hintsCard(c);
    h += '<div class="cxc"><p><b>2. Talk over them</b></p><p class="cxm">Tell Sophia what she is looking at, like you are telling the homeowner. ' + (S.sel ? 'This note goes with photo ' + photoNo(c, S.sel) + ' (tap it again to talk about the whole claim).' : 'Tap a photo first if the note is about one photo.') + '</p>';
    if (S.rec) h += '<div class="cxrec"><span class="dot"></span><b id="cxtime">0:00</b><button class="cxb r" data-cxstop>Stop and add</button><button class="cxb g" data-cxcancelrec>Cancel</button></div>';
    else h += '<div class="cxrow"><button class="cxb y" data-cxrec' + (S.busy ? ' disabled' : '') + '>Record a voice note</button></div>' + '<textarea id="cxtext" placeholder="Or type it here (names and addresses get stripped either way)"></textarea><button class="cxb g" data-cxaddtext' + (S.busy ? ' disabled' : '') + '>Add typed note</button>';
    h += '</div>';
    if (c.notes.length) h += '<div class="cxc"><p><b>What Sophia will work from</b> <small>(names, addresses and numbers already removed)</small></p>' + c.notes.map(function (n) { return '<div class="cxn">' + (n.photo_no ? '<small>Photo ' + n.photo_no + '</small><br>' : '') + chips(n.text) + '</div>'; }).join('') + '</div>';
    var words = c.notes.reduce(function (a, n) { return a + n.text.split(/\s+/).length; }, 0);
    h += '<div class="cxc"><p><b>3. Sophia writes</b></p><p class="cxm">A main article and as many answer pages as this claim supports, plus your Facebook, Instagram and Google post. It takes about a minute.' + (c.pages.length ? ' Writing again replaces the pages that are not live.' : '') + '</p><button class="cxb" data-cxwrite' + (S.busy || words < 25 ? ' disabled' : '') + '>' + (c.pages.length ? 'Write it again' : 'Write it') + '</button>' + (words < 25 ? ' <small>Talk for about a minute first.</small>' : '') + '</div>';
    return h;
  }
  /* Row 51: photo hints, building code and Florida statute notes for the selected photo (private; never on a public page) */
  function hintsCard(c) {
    var ph = null, i; for (i = 0; i < c.photos.length; i++) if (c.photos[i].id === S.sel) ph = c.photos[i];
    if (!ph) ph = c.photos[0]; if (!ph || !ph.hints || !ph.hints.length || !c.hint_cards) return '';
    var h = '<div class="cxc" data-cxhints><p><b>Hints for photo ' + ph.no + '</b> <small>(only you see these)</small></p>';
    ph.hints.forEach(function (id) { var k = c.hint_cards[id]; if (!k) return;
      h += '<details class="cxn"><summary><b>' + esc(k.title) + '</b></summary><p class="cxm">Look for:</p><ul style="margin:0 0 6px 18px;padding:0">' + k.look.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' +
        '<p class="cxm"><b>Florida Building Code</b></p><ul style="margin:0 0 6px 18px;padding:0">' + k.code.map(function (x) { return '<li><b>' + esc(x.ref) + '</b>: ' + esc(x.text) + '</li>'; }).join('') + '</ul>' +
        '<p class="cxm"><b>Florida statute</b></p><ul style="margin:0 0 6px 18px;padding:0">' + k.law.map(function (x) { return '<li><b>' + esc(x.ref) + '</b>: ' + esc(x.text) + '</li>'; }).join('') + '</ul>' +
        '<p class="cxm"><b>Ask the carrier:</b> ' + esc(k.ask) + '</p><small>' + esc(k.note) + '</small></details>'; });
    return h + '</div>';
  }
  function photoNo(c, id) { for (var i = 0; i < c.photos.length; i++) if (c.photos[i].id === id) return c.photos[i].no; return ''; }
  function stat(p) { var s = STAT[p.status] || [p.status, 'w']; return '<span class="cxs ' + s[1] + '">' + s[0] + '</span>'; }
  function tabPages(c) {
    if (!c.pages.length) return '<div class="cxc"><p>Nothing written yet.</p><button class="cxb" data-cxtab="add">Back to photos and talk</button></div>';
    if (S.page != null) { var p = null; c.pages.forEach(function (x) { if (x.n === S.page) p = x; }); if (p) return reader(c, p); }
    var waiting = c.pages.filter(function (p) { return p.status === 'waiting' && !p.needs_look; }).length;
    var h = (c.strip_report ? '<div class="cxok">' + reportLine(c.strip_report) + '</div>' : '');
    h += '<div class="cxc">' + c.pages.map(function (p) { return '<div class="cxl" data-cxpage="' + p.n + '"><div style="flex:1;min-width:0"><small>' + (p.kind === 'pillar' ? 'Main article' : 'Answer page ' + p.n) + '</small><b>' + esc(p.title) + '</b></div>' + stat(p) + '</div>'; }).join('') + '</div>';
    if (waiting) h += '<button class="cxb" data-cxall>Approve the ' + waiting + ' waiting page' + (waiting === 1 ? '' : 's') + '</button> <small>Read each one first.</small>';
    return h;
  }
  function reportLine(r) {
    var f = r.from_what_you_said || {}, bits = [], lab = { name: 'name', address: 'address', phone: 'phone number', email: 'email', number: 'number', date: 'date', link: 'link' };
    Object.keys(f).forEach(function (k) { bits.push(f[k] + ' ' + (f[k] === 1 ? lab[k] : k === 'address' ? 'addresses' : lab[k] + 's')); });
    return '<b>Kept out of the writing:</b> ' + (bits.length ? bits.join(', ') : 'nothing needed removing') + ' from what you said' + (r.photo_metadata_removed ? '; location and camera data removed from ' + r.photo_metadata_removed + ' photo' + (r.photo_metadata_removed === 1 ? '' : 's') : '') + (r.caught_on_the_way_out ? '; ' + r.caught_on_the_way_out + ' more caught in the writing itself' : '') + '.';
  }
  function paras(b) { return String(b).split(/\n\s*\n/).map(function (x) { x = x.trim(); if (!x) return ''; if (/^##\s+/.test(x)) return '<h3>' + esc(x.replace(/^##\s+/, '')) + '</h3>'; return '<p>' + esc(x).replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>') + '</p>'; }).join(''); }
  function reader(c, p) {
    var h = '<div class="cxrow" style="margin-bottom:8px"><button class="cxb g" data-cxlist>All pages</button><span style="flex:1"></span>' + stat(p) + '</div>';
    if (p.needs_look) h += '<div class="cxwarn"><b>Read this one closely.</b> The last check took something out of it (a name, a number or an address). Fix any gap below if you want, then approve.</div>';
    if (p.status === 'sent_back' && p.note) h += '<div class="cxwarn"><b>You sent it back:</b> ' + esc(p.note) + '</div>';
    if (p.status === 'hidden_by_request') h += '<div class="cxwarn">Someone asked for this page to come down, so it is down. Read it again; approve it only if you are sure it is fine.</div>';
    h += '<div class="cxc cxart"><small>' + (p.kind === 'pillar' ? 'Main article' : 'Answer page ' + p.n) + '</small>';
    if (S.editing) h += '<input type="text" disabled value="' + esc(p.title) + '"><textarea id="cxedit" style="min-height:300px">' + esc(p.body) + '</textarea><div class="cxrow"><button class="cxb" data-cxsaveedit>Save my edits</button><button class="cxb g" data-cxnoedit>Cancel</button></div>';
    else h += '<h2>' + esc(p.title) + '</h2>' + paras(p.body);
    h += '</div>';
    if (S.sendback) h += '<div class="cxc"><label class="cxm">What should Sophia fix? One line is enough.</label><textarea id="cxnote" placeholder="Mention that I always ask for the inspection date in writing."></textarea><div class="cxrow"><button class="cxb r" data-cxsend' + (S.busy ? ' disabled' : '') + '>Send back and redo</button><button class="cxb g" data-cxnosend>Cancel</button></div></div>';
    else if (S.rec && S.rec.kind === 'talk') h += '<div class="cxc cxrec"><span class="dot"></span><b id="cxtime">0:00</b><button class="cxb r" data-cxstop>Stop and work it in</button><button class="cxb g" data-cxcancelrec>Cancel</button></div>';
    else if (!S.editing) {
      h += '<div class="cxrow cxr4">';
      if (p.status !== 'approved') h += '<button class="cxb" data-cxapprove' + (S.busy ? ' disabled' : '') + '>' + (p.needs_look ? 'I read it, approve' : 'Approve') + '</button>';
      else h += '<button class="cxb g" data-cxunpub>Take it down</button>';
      h += '<button class="cxb g" data-cxsendback>Send back</button><button class="cxb g" data-cxedit>Edit</button><button class="cxb y" data-cxtalk' + (S.busy ? ' disabled' : '') + '>Talk</button></div>';
      if (p.publish_locked) h += '<button class="cxb g" data-cxlock disabled style="display:block;width:100%;margin-top:8px">Publishes after your pillar</button>';
      if (p.url) h += '<p class="cxm" style="margin-top:8px">Live at <a href="' + esc(p.url) + '" target="_blank" rel="noopener">' + esc(p.url.replace('https://', '')) + '</a></p>';
    }
    return h;
  }
  function tabShare(c) {
    if (!c.social) return '<div class="cxc"><p>The post set is written with your pages.</p><button class="cxb" data-cxtab="add">Back to photos and talk</button></div>';
    var s = c.social, h = '<div class="cxc"><p><b>One article, four places</b></p><p class="cxm">' + (s.live ? 'Your article is live at <a href="' + esc(s.link) + '" target="_blank" rel="noopener">' + esc(s.link.replace('https://', '')) + '</a>. Each post below is ready. Facebook, Instagram and Google do not let an app post for you, so each one is a tap or a paste.' : 'The links fill in once you approve the main article. The posts are ready to read now.') + '</p></div>';
    h += '<div class="cxc cxsoc"><p><b>1. Your website</b></p><p class="cxm">' + (s.live ? 'Live now.' : 'Approve the main article on the Pages tab and it goes live.') + '</p></div>';
    h += '<div class="cxc cxsoc"><p><b>2. Facebook</b></p><textarea id="cxs_fb" readonly>' + esc(s.facebook) + '</textarea><div class="cxrow"><button class="cxb" data-cxcopy="cxs_fb">Copy</button>' + (s.live ? '<a class="cxb y" style="text-decoration:none" target="_blank" rel="noopener" href="https://www.facebook.com/sharer/sharer.php?u=' + encodeURIComponent(s.link) + '">Share on Facebook</a>' : '') + '</div></div>';
    h += '<div class="cxc cxsoc"><p><b>3. Instagram</b></p><textarea id="cxs_ig" readonly>' + esc(s.instagram) + '</textarea><div class="cxrow"><button class="cxb" data-cxcopy="cxs_ig">Copy caption</button>' + (s.photo_for_instagram ? '<a class="cxb g" style="text-decoration:none" target="_blank" rel="noopener" href="' + esc(s.photo_for_instagram) + '">Open a photo to save</a>' : '') + '</div><p class="cxm" style="margin-top:6px">Paste the caption in Instagram and pick a photo without a house number, street sign, face or license plate.</p></div>';
    h += '<div class="cxc cxsoc"><p><b>4. Google Business Profile</b></p><textarea id="cxs_gb" readonly>' + esc(s.gbp) + '</textarea><div class="cxrow"><button class="cxb" data-cxcopy="cxs_gb">Copy</button><a class="cxb g" style="text-decoration:none" target="_blank" rel="noopener" href="https://business.google.com/">Open your Google profile</a></div>' + (s.live ? '<p class="cxm" style="margin-top:6px">When Google asks for a button link, use: ' + esc(s.link) + '</p>' : '') + '</div>';
    return h;
  }
  function draw() {
    if (!root) return; var keepScroll = root.scrollTop, ta = {};
    ['cxtext', 'cxnote', 'cxedit'].forEach(function (i) { var e = document.getElementById(i); if (e) ta[i] = e.value; });
    root.innerHTML = S.view === 'new' ? drawNew() : S.view === 'claim' && S.claim ? drawClaim() : drawList();
    Object.keys(ta).forEach(function (i) { var e = document.getElementById(i); if (e) e.value = ta[i]; });
    root.scrollTop = keepScroll;
  }

  // ---- recording
  var MR = null, chunks = [], tmr = null, t0 = 0;
  function mime() { var c = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg;codecs=opus']; for (var i = 0; i < c.length; i++) { try { if (window.MediaRecorder && MediaRecorder.isTypeSupported(c[i])) return c[i]; } catch (e) {} } return ''; }
  function startRec(kind) {
    if (!navigator.mediaDevices || !window.MediaRecorder) { say('This phone cannot record here. Type the note instead.', 1); return draw(); }
    navigator.mediaDevices.getUserMedia({ audio: true }).then(function (stream) {
      chunks = []; var mt = mime(); MR = mt ? new MediaRecorder(stream, { mimeType: mt, audioBitsPerSecond: 32000 }) : new MediaRecorder(stream);
      MR.ondataavailable = function (e) { if (e.data && e.data.size) chunks.push(e.data); };
      S.rec = { kind: kind, stream: stream, mt: MR.mimeType || mt || 'audio/webm' }; t0 = Date.now(); MR.start(1000);
      tmr = setInterval(function () { var s = Math.floor((Date.now() - t0) / 1000), el = document.getElementById('cxtime'); if (el) el.textContent = Math.floor(s / 60) + ':' + ('0' + (s % 60)).slice(-2); if (s >= 210) finishRec(); }, 500);
      say(''); draw();
    }).catch(function () { say('We need the microphone to hear you. Allow it in your browser settings, or type the note.', 1); draw(); });
  }
  function stopRec(discard) { try { clearInterval(tmr); } catch (e) {} if (MR && MR.state !== 'inactive') { try { if (discard) MR.ondataavailable = null; MR.stop(); } catch (e) {} } if (S.rec && S.rec.stream) S.rec.stream.getTracks().forEach(function (t) { t.stop(); }); if (discard) { S.rec = null; chunks = []; } }
  function finishRec() {
    var r = S.rec; if (!r || !MR) return; var kind = r.kind;
    MR.onstop = function () { var blob = new Blob(chunks, { type: r.mt }); S.rec = null; chunks = []; r.stream.getTracks().forEach(function (t) { t.stop(); }); send(kind, blob, r.mt); };
    try { clearInterval(tmr); MR.stop(); } catch (e) {}
  }
  function send(kind, blob, mt) {
    var c = S.claim; if (blob.size < 1500) { say('That was too short. Try again.', 1); return draw(); }
    if (blob.size > 2.9e6) { say('That recording is too long (about four minutes is the most). Record it in two parts.', 1); return draw(); }
    S.busy = 'Listening to your recording and stripping it...'; draw();
    var url = kind === 'talk' ? '/api/app/claims/' + c.id + '/pages/' + S.page + '/talk' : '/api/app/claims/' + c.id + '/voice' + (S.sel ? '?photo=' + S.sel : '');
    if (kind === 'talk') S.busy = 'Sophia is working your story into the page (about 30 seconds)...';
    call('POST', url, blob, true, mt).then(function (j) { S.busy = ''; if (j.ok) { say(kind === 'talk' ? 'Worked in. Read it, then approve.' : 'Added. Names and numbers were stripped.'); return loadClaim(c.id, true); } say(j.error || 'That did not work. Please try again.', 1); draw(); })
      .catch(function () { S.busy = ''; say('No connection. Please try again.', 1); draw(); });
  }

  // ---- photos: shrink on the phone (also drops all camera and location data), then upload one at a time
  function shrink(file) {
    return new Promise(function (res, rej) {
      var url = URL.createObjectURL(file), im = new Image();
      im.onload = function () { var m = 1600, w = im.naturalWidth, h = im.naturalHeight, k = Math.min(1, m / Math.max(w, h)), cv = document.createElement('canvas'); cv.width = Math.round(w * k); cv.height = Math.round(h * k); cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height); URL.revokeObjectURL(url); cv.toBlob(function (b) { b ? res(b) : rej(new Error('encode')); }, 'image/jpeg', 0.82); };
      im.onerror = function () { URL.revokeObjectURL(url); rej(new Error('read')); }; im.src = url;
    });
  }
  function uploadPhotos(files) {
    var c = S.claim, list = [].slice.call(files), n = 0, bad = 0;
    (function next() {
      if (!list.length) { S.busy = ''; say(n + ' photo' + (n === 1 ? '' : 's') + ' added' + (bad ? ', ' + bad + ' could not be added' : '') + '. Location and camera data removed.', !n && bad); return loadClaim(c.id, true); }
      var f = list.shift(); S.busy = 'Adding photo ' + (n + bad + 1) + ' of ' + (n + bad + 1 + list.length) + '...'; draw();
      shrink(f).then(function (b) { return call('POST', '/api/app/claims/' + c.id + '/photo', b, true, 'image/jpeg'); }).then(function (j) { if (j.ok) n++; else { bad++; S.err = j.error || ''; } next(); }).catch(function () { bad++; next(); });
    })();
  }

  // ---- clicks
  function pageAct(action, extra) {
    var c = S.claim, body = { action: action }; if (extra) for (var k in extra) body[k] = extra[k];
    S.busy = 'Saving...'; draw();
    return call('POST', '/api/app/claims/' + c.id + '/pages/' + S.page, body).then(function (j) { S.busy = ''; if (j.ok) { S.editing = false; say(action === 'approve' ? 'Approved. It is live.' : action === 'unpublish' ? 'Taken down. It is back waiting on you.' : 'Saved.'); } else say(j.error || 'That did not work.', 1); return loadClaim(c.id, true); });
  }
  function onChange(e) { if (e.target.id === 'cxfile' && e.target.files && e.target.files.length) uploadPhotos(e.target.files); }
  function onClick(e) {
    var t = e.target.closest ? e.target.closest('button,[data-cxopen],[data-cxpage],[data-cxph],a') : null; if (!t || t.tagName === 'A') return;
    var d = t.dataset, c = S.claim;
    if ('cxclose' in d) return close();
    if ('cxback' in d) { stopRec(true); S.sendback = S.editing = false; if (S.view === 'claim' && S.page != null && S.tab === 'pages') { S.page = null; return draw(); } S.view = 'list'; S.claim = null; S.page = null; say(''); return loadList(); }
    if ('cxnew' in d) { S.view = 'new'; say(''); return draw(); }
    if ('cxcreate' in d) { var v = function (i) { return document.getElementById(i).value; }; if (!v('cxn_t').trim()) { say('Give the claim a short name first.', 1); return draw(); } t.disabled = true; return call('POST', '/api/app/claims', { title: v('cxn_t'), claim_type: v('cxn_k'), town: v('cxn_w'), private_names: v('cxn_p') }).then(function (j) { if (j.ok) { say(''); S.tab = 'add'; return loadClaim(j.id); } say(j.error || 'Could not start it.', 1); draw(); }); }
    if ('cxopen' in d) { say(''); S.page = null; return loadClaim(d.cxopen); }
    if ('cxtab' in d) { S.tab = d.cxtab; S.page = null; say(''); return draw(); }
    if ('cxph' in d) { var id = +d.cxph; S.sel = S.sel === id ? null : id; return draw(); }
    if ('cxrec' in d) return startRec('claim');
    if ('cxtalk' in d) { var tp = null; c.pages.forEach(function (x) { if (x.n === S.page) tp = x; }); location.href = '/free/app/talk/?k=claim&ref=' + c.id + '.' + S.page + '&t=' + encodeURIComponent(tp ? tp.title : ''); return; } // Dec 3: Talk now rewrites the whole page, held for his thumb; the live page stays as it is
    if ('cxstop' in d) return finishRec();
    if ('cxcancelrec' in d) { stopRec(true); return draw(); }
    if ('cxaddtext' in d) { var tx = (document.getElementById('cxtext').value || '').trim(); if (tx.length < 3) { say('Type something first.', 1); return draw(); } S.busy = 'Stripping and saving...'; draw(); return call('POST', '/api/app/claims/' + c.id + '/note', { text: tx, photo_id: S.sel }).then(function (j) { S.busy = ''; if (j.ok) { say('Added. Names and numbers were stripped.'); document.getElementById('cxtext') && (document.getElementById('cxtext').value = ''); return loadClaim(c.id, true); } say(j.error || 'That did not work.', 1); draw(); }); }
    if ('cxwrite' in d) { S.busy = 'Sophia is writing your pages and posts. This takes about a minute. You can leave this open.'; say(''); draw(); return call('POST', '/api/app/claims/' + c.id + '/write', {}).then(function (j) { S.busy = ''; if (j.ok) { S.claim = j.claim; S.tab = 'pages'; S.page = null; say('Written. Read each page, then approve what you like. Nothing is live yet.'); } else say(j.error || 'The writer did not come back. Your notes are saved.', 1); draw(); }); }
    if ('cxpage' in d) { S.page = +d.cxpage; S.sendback = S.editing = false; say(''); root.scrollTop = 0; return draw(); }
    if ('cxlist' in d) { S.page = null; S.sendback = S.editing = false; say(''); return draw(); }
    if ('cxapprove' in d) { var pp = S.claim.pages.filter(function (x) { return x.n === S.page; })[0]; return pageAct('approve', pp && pp.needs_look ? { confirm_looked: true } : null); }
    if ('cxunpub' in d) return pageAct('unpublish');
    if ('cxedit' in d) { S.editing = true; return draw(); }
    if ('cxnoedit' in d) { S.editing = false; return draw(); }
    if ('cxsaveedit' in d) return pageAct('edit', { text: document.getElementById('cxedit').value });
    if ('cxsendback' in d) { S.sendback = true; return draw(); }
    if ('cxnosend' in d) { S.sendback = false; return draw(); }
    if ('cxsend' in d) {
      var note = (document.getElementById('cxnote').value || '').trim(); if (!note) { say('Tell Sophia what to fix first.', 1); return draw(); }
      S.busy = 'Sending it back to Sophia and redoing it (about 30 seconds)...'; draw();
      return call('POST', '/api/app/claims/' + c.id + '/pages/' + S.page, { action: 'send_back', note: note }).then(function (j) {
        if (!j.ok) { S.busy = ''; say(j.error || 'That did not work.', 1); return draw(); }
        return call('POST', '/api/app/claims/' + c.id + '/pages/' + S.page + '/redo', { note: note }).then(function (k) { S.busy = ''; S.sendback = false; if (k.ok) say('Redone with your note. Read it, then approve.'); else say((k.error || 'Sophia could not redo it.') + ' Your note is saved; try Send back again.', 1); return loadClaim(c.id, true); });
      });
    }
    if ('cxall' in d) {
      var todo = c.pages.filter(function (p) { return p.status === 'waiting' && !p.needs_look; }); S.busy = 'Approving...'; draw();
      return todo.reduce(function (pr, p) { return pr.then(function () { return call('POST', '/api/app/claims/' + c.id + '/pages/' + p.n, { action: 'approve' }); }); }, Promise.resolve()).then(function () { S.busy = ''; say(todo.length + ' page' + (todo.length === 1 ? '' : 's') + ' approved and live.'); return loadClaim(c.id, true); });
    }
    if ('cxcopy' in d) { var ta = document.getElementById(d.cxcopy); if (!ta) return; var txt = ta.value; var done = function () { t.textContent = 'Copied'; setTimeout(function () { t.textContent = d.cxcopy === 'cxs_ig' ? 'Copy caption' : 'Copy'; }, 1500); }; if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(done, function () { ta.select(); try { document.execCommand('copy'); done(); } catch (x) {} }); else { ta.select(); try { document.execCommand('copy'); done(); } catch (x) {} } return; }
  }
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && root && root.classList.contains('on') && !S.rec) close(); });

  // ---- the card on Today (under Live now)
  function cardHtml() {
    var pro = isPro();
    return '<div class="cxcard card" data-cxcard style="padding:11px 12px;border-radius:16px"><div style="flex:1;min-width:0"><b>Claim Engine' + (pro ? '' : ' <span class="cxcr">&#128081; PRO</span>') + '</b><small>' + (pro ? 'Turn a claim into articles and posts, with your thumb on every one' : 'Upload a claim, talk over it, and Sophia writes the articles. Tap to see') + '</small></div><span style="color:var(--mu)">&#8250;</span></div>';
  }
  setInterval(function () {
    if (!real()) return;
    var ln = document.getElementById('lnow'); if (!ln || !ln.parentNode) return;
    var have = ln.parentNode.querySelector('#cengine'); if (have) return;
    var w = document.createElement('div'); w.id = 'cengine'; w.style.margin = '0 0 10px'; w.innerHTML = cardHtml(); ln.parentNode.insertBefore(w, ln.nextSibling);
  }, 600);
  document.addEventListener('click', function (e) { var c = e.target.closest ? e.target.closest('[data-cxcard]') : null; if (!c) return; if (!real()) return; if (isPro()) open(); else upgrade(); });
  window.__ctClaimEngine = { open: open };
})();
/* pillar-first */
