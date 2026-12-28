/* ClaimTract Set up: the one place the adjuster sets everything up (Ezekiel 12/5).
   Photo, name and license, logo, hours, service area, his four videos (each script flips open,
   he records it on camera, hits Send, and it attaches), Get found kit, Google account, assistant.
   Real mode posts to /api/app/me/photo and /api/app/me/video/<slot>; the sample keeps it on this device. */
(function () {
  'use strict';
  var C = window.__ct; if (!C || !C.reg) return;
  function st() { try { return C.state() || {}; } catch (e) { return {}; } }
  function real() { var s = st(); return !!(s.R && s.ME) && !/[?&]demo=/.test(location.search); }
  function me() { return st().ME || null; }
  function first() { var m = me(), n = m && m.profile && (m.profile.first_name || (m.profile.name || '').split(' ')[0]); return n || 'Cedric'; }
  function full() { var m = me(), p = m && m.profile; return (p && (p.name || ((p.first_name || '') + ' ' + (p.last_name || '')).trim())) || 'Cedric Moore'; }
  function esc(x) { return String(x == null ? '' : x).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function ls(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }
  function raw(m, u, b, ct) { var h = { 'X-CT-App': '1' }; if (ct) h['Content-Type'] = ct; return fetch(u, { method: m, credentials: 'include', headers: h, body: b }).then(function (r) { return r.json().catch(function () { return { ok: false, error: 'Try again.' }; }); }); }
  var VS = null; function loadVids() { if (!real() || VS) return; VS = {}; raw('GET', '/api/app/me/videos').then(function (j) { if (j && j.ok) { VS = j.status_by_slot || {}; Object.keys(j.videos || {}).forEach(function (k) { if (j.videos[k]) VS[k] = VS[k] || 'ready'; }); refresh(); } }); }
  function toast(t, m) { var el = document.getElementById('sutoast'); if (!el) { el = document.createElement('div'); el.id = 'sutoast'; (document.getElementById('app') || document.body).appendChild(el); } el.innerHTML = '<b>' + esc(t) + '</b><span>' + esc(m || '') + '</span>'; el.className = 'on'; clearTimeout(el._t); el._t = setTimeout(function () { el.className = ''; }, 2600); }

  var SLOTS = [
    { k: 'intro', t: 'Before the visit', where: 'Plays on your before-the-visit card and at the top of your website', len: '30 seconds',
      s: function () { return 'Hi, I\'m ' + full() + ', a Florida licensed public adjuster. I work for you, not the insurance company. There\'s no obligation, and nothing comes out of your pocket. I\'ll see you soon.'; } },
    { k: 'thanks', t: 'After the visit', where: 'Plays on your thank-you card after every appointment', len: '15 seconds',
      s: function () { return 'Thank you for having me today. Please share this with every homeowner you know.'; } },
    { k: 'testimonial', t: 'Ask for a testimonial', where: 'You send it to a client\'s binder when the claim goes well', len: '20 seconds',
      s: function () { return 'Thank you for trusting me with your claim. Would you record a short video on your phone and say how it went? Just tap the button under this video.'; } },
    { k: 'welcome', t: 'Welcome to my website', where: 'Sits on your website for anyone reading your pages', len: '45 seconds',
      s: function () { return 'I\'m a Florida licensed public insurance adjuster. I specialize in helping homeowners get what they actually deserve when they\'re dealing with an insurance loss. Look around, read the answers, and if something here sounds like your house, send me a photo.'; } }
  ];
  function vidDone(k) { if (real()) { loadVids(); return !!(VS && (VS[k] === 'ready' || VS[k] === 'processing')); } return ls('ct_su_vid_' + k) === '1'; }
  function photoSrc() { var m = me(); return (m && m.profile && m.profile.photo_url) || window.__suPhoto || ls('ct_su_photo') || '/assets/cedric-headshot.jpg'; }
  function hasPhoto() { var m = me(); return !!((m && m.profile && m.profile.photo_url) || window.__suPhoto || ls('ct_su_photo') || !real()); }
  function gfDone() { try { var v = JSON.parse(ls(real() ? 'ct_gfk_' + me().adjuster.id : 'ct_gfk_demo') || 'null'); if (Array.isArray(v)) return v.filter(Boolean).length; } catch (e) {} return real() ? 0 : 2; }

  /* builder items done-state: GET /api/app/me/tasks (real), else the saved profile, else this phone (ct_daytask) */
  var TK = null; function loadTasks() { if (!real() || TK) return; TK = { done: [] }; raw('GET', '/api/app/me/tasks').then(function (j) { if (j && j.ok && Array.isArray(j.done)) { TK = j; refresh(); } }); }
  function pf(k) { var m = me(), p = (m && m.profile) || {}; if (p[k] != null && p[k] !== '' && !(Array.isArray(p[k]) && !p[k].length)) return p[k]; try { var d = JSON.parse(ls('ct_daytask') || '{}'); return d[k] != null && d[k] !== '' ? d[k] : ''; } catch (e) { return ''; } }
  function tdone(k, test) { if (real()) { loadTasks(); if (TK && TK.done && TK.done.indexOf(k) >= 0) return true; } return !!test(); }
  function anyKey(re) { var m = me(), p = (m && m.profile) || {}, d = {}; try { d = JSON.parse(ls('ct_daytask') || '{}'); } catch (e) {} return Object.keys(p).concat(Object.keys(d)).some(function (k) { return re.test(k) && (p[k] || d[k]); }); }
  function siteItem() {
    var m = me(), pg = m && m.page;
    if (real() && !pg) return { id: 'site', t: 'Build my site', d: 'About two minutes. Your license fills most of it in.', ok: false, fn: 'build' };
    if (real()) return { id: 'site', t: 'Your website', d: (pg.status === 'live' ? 'Live' : (pg.status || 'Pending')) + ' · ' + String(pg.url || '').replace(/^https?:\/\//, ''), ok: true, go: 'mypage' };
    return { id: 'site', t: 'Your website', d: 'Live · claimtract.app/cedric-moore · see how it was built', ok: true, fn: 'build' };
  }
  function items() {
    var m = me(), lic = m && m.license, logo = !!window.__logo || !!(m && (m.logo || (m.profile && (m.profile.logo || m.profile.logo_url))));
    var vids = SLOTS.filter(function (x) { return vidDone(x.k); }).length, R = real();
    var area = pf('ar') || (m && m.profile && (m.profile.service_area || m.profile.city)) || '';
    var HOME = (window.ctInstall && window.ctInstall.isSaved && !window.ctInstall.isSaved()) ? [{ id: 'home', t: 'Save ClaimTract to your home screen', d: 'Job one · it opens like any app, one tap away', ok: false, fn: 'install' }] : [];
    return HOME.concat([
      siteItem(),
      { id: 'google', t: 'Google account', d: (R && !(m && m.google)) ? 'Sign in with Google: your laptop login, Meet links and calendar' : 'Signed in · your laptop login, Meet links and calendar', ok: R ? !!(m && m.google) : true, go: 'edit' },
      { id: 'photo', t: 'Your photo', d: hasPhoto() ? 'On your website, cards and QR' : 'Homeowners want to see who is coming', ok: hasPhoto() },
      { id: 'lic', t: 'Name and license', d: lic && lic.number ? full() + ' · ' + lic.number + ' · verified' : (R ? 'Not verified yet' : full() + ' · W123456 · verified'), ok: R ? !!(lic && lic.verified_at) : true, go: 'edit' },
      { id: 'badge', opt: 1, t: 'Licensed since and record link', d: tdone('license', function () { return pf('lsy') && pf('dfs'); }) ? 'Badge and "Verify my license" button are on' : 'Optional · a badge and a "Verify my license" button', ok: tdone('license', function () { return pf('lsy') && pf('dfs'); }), task: 'license' },
      { id: 'logo', opt: 1, t: 'Your logo', d: logo ? 'Added' : 'Optional · your initials show until you add one', ok: logo, go: 'logo' },
      { id: 'hours', t: 'Working hours', d: (m && m.profile && m.profile.hours) || 'Mon to Fri, 9 AM to 5 PM', ok: R ? !!(m && m.profile && m.profile.hours) : true, go: 'hours' },
      { id: 'area', t: 'Service area and specialties', d: area ? String(area) : (R ? 'Add the counties you work' : 'Duval, St. Johns, Clay'), ok: R ? !!area : true, task: 'areas' },
      { id: 'about', opt: 1, t: 'About you', d: (pf('ab') || pf('story')) ? 'Your "About me" section is on' : (R ? 'Optional · turns on your "About me" section' : 'Your "About me" section is on'), ok: R ? !!(pf('ab') || pf('story')) : true, task: 'about' },
      { id: 'office', opt: 1, t: 'Office, reply speed, languages', d: tdone('office', function () { return pf('oad') || pf('rpl') || pf('hrs'); }) ? 'On your website' : 'Optional · hours line, directions button, languages', ok: tdone('office', function () { return pf('oad') || pf('rpl') || pf('hrs'); }), task: 'office' },
      { id: 'vids', t: 'Your videos', d: vids + ' of 4 recorded · you talk, it attaches', ok: vids === 4 },
      { id: 'photos', opt: 1, t: 'Cover and more photos', d: tdone('photos', function () { return ls('ct_su_photos') === '1'; }) ? 'Added' : 'Optional · you, your truck, your work', ok: tdone('photos', function () { return ls('ct_su_photos') === '1'; }), task: 'photos' },
      { id: 'social', opt: 1, t: 'Social links', d: tdone('social', function () { return anyKey(/^so_/); }) ? 'Your icons are on your website' : 'Optional · Facebook, Instagram, Google and more', ok: tdone('social', function () { return anyKey(/^so_/); }), task: 'social' },
      { id: 'links', opt: 1, t: 'Your link buttons', d: tdone('links', function () { return anyKey(/^lu[0-4]$/); }) ? 'Your buttons are on your website' : 'Optional · reviews, a guide, a booking page', ok: tdone('links', function () { return anyKey(/^lu[0-4]$/); }), task: 'links' },
      { id: 'found', t: 'Get found on Google', d: gfDone() + ' of 5 steps', ok: gfDone() >= 5, go: 'found' },
      { id: 'asst', t: 'Your assistant', d: 'Pick her look and name', ok: true, go: 'asst' }
    ]);
  }
  var open = null, rec = null;

  function slotHtml(x) {
    var on = open === 'v:' + x.k, done = vidDone(x.k);
    var h = '<div class="sui' + (on ? ' on' : '') + '"><div class="suh" data-su="v:' + x.k + '"><i class="suk' + (done ? ' ok' : '') + '">' + (done ? '&#10003;' : '') + '</i><div><b>' + x.t + '</b><small>' + (done ? 'Recorded · ' : '') + x.where + '</small></div><span class="suc">&#8250;</span></div>';
    if (on) {
      h += '<div class="sub"><p class="sus">Say this, or say it your way. About ' + x.len + '.</p><div class="sutp">' + esc(x.s()) + '</div>' +
        '<div class="suv" id="suv-' + x.k + '" hidden><video playsinline muted></video><div class="sutl"></div></div>' +
        '<div class="sua" id="sua-' + x.k + '"><button class="cta" data-surec="' + x.k + '">&#9679; ' + (done ? 'Record it again' : 'Record it') + '</button></div></div>';
    }
    return h + '</div>';
  }
  function view() {
    var L = items(), n = L.filter(function (i) { return i.ok; }).length;
    var h = '<div class="card" style="padding:12px"><div style="display:flex;justify-content:space-between;align-items:center"><b style="font-size:13px">' + (n === L.length ? 'You\'re all set, ' : 'Let\'s finish, ') + esc(first()) + '</b><span style="font-size:11px;color:var(--mu)">' + n + ' of ' + L.length + ' done</span></div><div class="subar"><i style="width:' + Math.round(n / L.length * 100) + '%"></i></div><small style="display:block;margin-top:6px;color:var(--mu);font-size:10.5px">Everything you set up lives here. Change anything, any time.</small></div>';
    h += '<div class="card su" style="margin-top:10px">';
    L.forEach(function (i) {
      var isOpen = open === i.id || (i.id === 'vids' && open && open.indexOf('v:') === 0);
      h += '<div class="sui' + (isOpen ? ' on' : '') + '"><div class="suh" ' + (i.go ? 'data-go="' + i.go + '"' : (i.fn || i.task) ? 'data-sua="' + i.id + '"' : 'data-su="' + i.id + '"') + '><i class="suk' + (i.ok ? ' ok' : '') + '">' + (i.ok ? '&#10003;' : '') + '</i><div><b>' + i.t + '</b><small>' + esc(i.d) + '</small></div><span class="suc">' + (i.go || i.fn || i.task ? '&#8250;' : (isOpen ? '&#8963;' : '&#8964;')) + '</span></div>';
      if (isOpen && i.id === 'photo') {
        h += '<div class="sub"><div style="display:flex;gap:12px;align-items:center"><img class="suph" src="' + esc(photoSrc()) + '" alt=""><div style="flex:1"><small style="color:var(--mu);font-size:10.5px;line-height:1.4;display:block">A clear, friendly head-and-shoulders photo. It shows on your website, your cards, your QR code and your printed handout.</small></div></div><button class="cta" data-suphoto style="margin-top:10px">Upload a photo</button></div>';
      }
      if (isOpen && i.id === 'vids') {
        h += '<div class="sub" style="padding:0"><p class="sus" style="padding:10px 12px 0">Four short videos. Open one, read the script on camera, hit Send. It attaches where it belongs.</p>' + SLOTS.map(slotHtml).join('') +
          '<div class="sui"><div class="suh" data-suv="hello"><i class="suk"></i><div><b>Your 5-second card hello</b><small>Closes every card you send</small></div><span class="suc">&#8250;</span></div></div>' +
          '<div class="sui"><div class="suh" data-suv="pieces"><i class="suk"></i><div><b>Your introduction in short pieces</b><small>Plays on your website and for anyone who scans your direct marketing piece</small></div><span class="suc">&#8250;</span></div></div></div>';
      }
      h += '</div>';
    });
    return h + '</div>';
  }
  function refresh() { var el = document.getElementById('tnpv'); if (el && C.cur && C.cur() === 'setup') el.innerHTML = view(); }
  C.reg('setup', 'Set up', view);
  window.__ctSetup = { items: items, refresh: function () { refresh(); }, open: function (id) { open = id; C.go('setup'); } };
  function act(id) {
    var it = items().filter(function (x) { return x.id === id; })[0]; if (!it) return;
    if (it.fn === 'install') { if (window.ctInstall && window.ctInstall.open) window.ctInstall.open('Do this first. Once ClaimTract is on your home screen it opens full screen like any app, and it\'s one tap away when a homeowner calls.'); return; }
    if (it.fn === 'build') { if (window.ctSiteBuild) window.ctSiteBuild.open(); return; }
    if (it.task) {
      if (typeof window.ctDayTask !== 'function') { toast('One moment', 'Try again in a second.'); return; }
      window.ctDayTask(it.task);
      /* the sheet saves itself; when it closes, recheck this list */
      var n = 0, iv = setInterval(function () { if (document.getElementById('dtk') && ++n < 2400) return; clearInterval(iv); if (it.task === 'photos' && !real()) ls('ct_su_photos', '1'); TK = null; refresh(); }, 250);
    }
  }
  function vidExtra(k) {
    if (k === 'hello') { if (typeof window.ctIntroGate === 'function') window.ctIntroGate(function () {}); else toast('One moment', 'Try again in a second.'); return; }
    var go = function () { window.ctIntroPieces.open(); };
    if (window.ctIntroPieces) return go(); var sc = document.createElement('script'); sc.src = '/assets/ct-intro-pieces.js?v=1211sp'; sc.onload = go; document.head.appendChild(sc);
  }

  /* camera */
  function stopRec() { if (rec) { try { rec.mr && rec.mr.state === 'recording' && rec.mr.stop(); } catch (e) {} (rec.st || { getTracks: function () { return []; } }).getTracks().forEach(function (t) { t.stop(); }); clearInterval(rec.tick); } }
  function startRec(k) {
    stopRec(); rec = { k: k };
    var box = document.getElementById('suv-' + k), act = document.getElementById('sua-' + k);
    var MD = navigator.mediaDevices;
    if (!MD || !MD.getUserMedia || !window.MediaRecorder) { act.innerHTML = '<p class="sus">This browser can\'t record video. Try Chrome or Safari.</p>'; return; }
    act.innerHTML = '<p class="sus">Opening your camera...</p>';
    MD.getUserMedia({ video: { facingMode: 'user', width: { ideal: 720 }, height: { ideal: 1280 } }, audio: { echoCancellation: true, noiseSuppression: true } }).then(function (s) {
      rec.st = s; box.hidden = false; var v = box.querySelector('video'); v.srcObject = s; v.muted = true; v.play().catch(function () {});
      act.innerHTML = '<button class="cta" data-sugo="' + k + '">&#9679; Start</button>';
    }).catch(function () { act.innerHTML = '<p class="sus">Your camera or microphone is blocked. Allow them for this site in your browser settings, then try again.</p><button class="ghost" data-surec="' + k + '">Try again</button>'; });
  }
  function go(k) {
    if (!rec || !rec.st) return;
    var mime = ['video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm'].filter(function (m) { return MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(m); })[0] || '';
    var chunks = []; try { rec.mr = new MediaRecorder(rec.st, mime ? { mimeType: mime, videoBitsPerSecond: 1500000 } : {}); } catch (e) { return; }
    rec.mr.ondataavailable = function (e) { if (e.data && e.data.size) chunks.push(e.data); };
    rec.mr.onstop = function () { rec.blob = new Blob(chunks, { type: (rec.mr.mimeType || 'video/webm').split(';')[0] }); review(k); };
    rec.mr.start(1000); rec.secs = 0;
    var tl = document.querySelector('#suv-' + k + ' .sutl'); tl.textContent = '0:00';
    rec.tick = setInterval(function () { rec.secs++; tl.textContent = Math.floor(rec.secs / 60) + ':' + ('0' + rec.secs % 60).slice(-2); if (rec.secs >= 180) stopNow(); }, 1000);
    document.getElementById('sua-' + k).innerHTML = '<button class="cta sustop" data-sustop="' + k + '">&#9632; Stop</button>';
  }
  function stopNow() { if (rec && rec.mr && rec.mr.state === 'recording') { clearInterval(rec.tick); rec.mr.stop(); rec.st.getTracks().forEach(function (t) { t.stop(); }); } }
  function review(k) {
    var box = document.getElementById('suv-' + k), v = box.querySelector('video');
    v.srcObject = null; v.src = URL.createObjectURL(rec.blob); v.muted = false; v.controls = true; v.play().catch(function () {});
    box.querySelector('.sutl').textContent = '';
    document.getElementById('sua-' + k).innerHTML = '<div style="display:flex;gap:8px"><button class="ghost" data-surec="' + k + '" style="flex:1">Redo</button><button class="cta" data-susend="' + k + '" style="flex:2">Send</button></div>';
  }
  function send(k) {
    var x = SLOTS.filter(function (s) { return s.k === k; })[0], b = document.querySelector('[data-susend="' + k + '"]');
    var done = function () { ls('ct_su_vid_' + k, '1'); toast('Attached', x.where + '.'); rec = null; open = 'vids'; refresh(); };
    if (!real()) return done();
    if (b) { b.disabled = true; b.textContent = 'Sending...'; }
    var fd = new FormData(); fd.append('video', rec.blob, k + (rec.blob.type.indexOf('mp4') >= 0 ? '.mp4' : '.webm'));
    var r = new XMLHttpRequest(); r.open('POST', '/api/app/me/video/' + k); r.withCredentials = true; r.setRequestHeader('X-CT-App', '1');
    r.onload = function () { if (r.status >= 200 && r.status < 300) { VS = VS || {}; VS[k] = 'processing'; done(); } else if (r.status === 413) { if (b) { b.disabled = false; b.textContent = 'Send'; } toast('Too long', 'Keep it under 3 minutes, then send again.'); } else { if (b) { b.disabled = false; b.textContent = 'Send'; } toast('Not sent', 'Check your connection and tap Send again.'); } };
    r.onerror = function () { if (b) { b.disabled = false; b.textContent = 'Send'; } toast('Not sent', 'Check your connection and tap Send again.'); };
    r.send(fd);
  }
  function pickPhoto() {
    var i = document.createElement('input'); i.type = 'file'; i.accept = 'image/png,image/jpeg,image/webp';
    i.onchange = function () {
      var f = i.files && i.files[0]; if (!f) return; if (f.size > 5e6) { toast('Too big', 'Your photo must be under 5 MB.'); return; }
      var fr = new FileReader(); fr.onload = function () {
        window.__suPhoto = fr.result;
        if (!real()) { toast('Photo added', 'It now shows on your website and cards.'); refresh(); return; }
        toast('Uploading', 'Adding your photo...');
        raw('POST', '/api/app/me/photo', f, f.type).then(function (j) { if (j && j.ok) { var m = me(); if (m && m.profile && j.photo_url) m.profile.photo_url = j.photo_url; toast('Photo saved', 'Your new photo is on your account.'); } else toast('Not added', (j && j.error) || 'Try again.'); refresh(); });
      }; fr.readAsDataURL(f);
    }; i.click();
  }
  document.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('[data-sua],[data-suv],[data-su],[data-surec],[data-sugo],[data-sustop],[data-susend],[data-suphoto]'); if (!t) return;
    e.stopPropagation(); e.preventDefault();
    if (t.dataset.sua != null) return act(t.dataset.sua);
    if (t.dataset.suv != null) return vidExtra(t.dataset.suv);
    if (t.dataset.su != null) { var id = t.dataset.su; if (id.indexOf('v:') === 0) { stopRec(); rec = null; open = open === id ? 'vids' : id; } else open = open === id ? null : id; refresh(); return; }
    if (t.dataset.surec != null) return startRec(t.dataset.surec);
    if (t.dataset.sugo != null) return go(t.dataset.sugo);
    if (t.dataset.sustop != null) return stopNow();
    if (t.dataset.susend != null) return send(t.dataset.susend);
    if (t.dataset.suphoto != null) return pickPhoto();
  }, true);
  var css = document.createElement('style');
  css.textContent = '.su .sui{border-top:1px solid var(--ln)}.su>.sui:first-child{border-top:0}.suh{display:flex;align-items:center;gap:10px;padding:11px 12px;cursor:pointer}.suh b{font-size:12.5px;display:block}.suh small{font-size:10px;color:var(--mu);display:block;margin-top:1px;line-height:1.35}.suh>div{flex:1;min-width:0}' +
    '.suk{width:20px;height:20px;border-radius:50%;border:1.5px solid var(--ln);display:grid;place-items:center;font-style:normal;font-size:11px;flex:none;color:#111}.suk.ok{background:var(--go);border-color:var(--go)}.suc{color:var(--mu);font-size:16px}' +
    '.sub{padding:2px 12px 12px}.sub .sui{margin:0 -12px;padding:0 12px}.sub .sui .suh{padding:10px 0}.sus{font-size:10.5px;color:var(--mu);margin:0 0 8px;line-height:1.4}' +
    '.sutp{background:var(--cd2);border-radius:12px;padding:12px;font-size:13px;line-height:1.5;font-weight:500;margin-bottom:10px}' +
    '.suv{position:relative;border-radius:14px;overflow:hidden;background:#000;margin-bottom:10px;aspect-ratio:3/4}.suv video{width:100%;height:100%;object-fit:cover;transform:scaleX(-1)}.suv video[controls]{transform:none}.sutl{position:absolute;top:8px;right:10px;background:rgba(220,40,40,.9);color:#fff;font:700 11px Inter;padding:2px 8px;border-radius:99px}.sutl:empty{display:none}' +
    '.sustop{background:#D93636!important;color:#fff!important}.subar{height:6px;border-radius:9px;background:var(--cd2);margin-top:8px;overflow:hidden}.subar i{display:block;height:100%;background:var(--go);border-radius:9px}' +
    '.suph{width:64px;height:64px;border-radius:50%;object-fit:cover;flex:none}' +
    '#sutoast{position:absolute;left:12px;right:12px;bottom:84px;z-index:60;background:#16181C;color:#fff;border-radius:14px;padding:10px 12px;display:flex;flex-direction:column;gap:2px;font-size:11px;opacity:0;transform:translateY(10px);transition:.3s;pointer-events:none}#sutoast b{font-size:12px}#sutoast.on{opacity:1;transform:none}';
  document.head.appendChild(css);
})();
/* Home: a slim "Finish your setup  N of M" row just under the tagline, shown only while required setup items are still open (Ezekiel 12/28).
   It replaces the old banner at the top. Once every required item is checked off it goes away for good (remembered on this device per account).
   Tap opens Esther's note with Take me there. He reopens and changes any item from Settings > Set up. */
(function () {
  var C = window.__ct; if (!C || !C.V || !C.V.home || !window.__ctSetup) return;
  var st = document.createElement('style');
  st.textContent = '.ctsur{display:flex;align-items:center;justify-content:space-between;gap:8px;min-height:40px;margin:4px 0 2px;padding:0 4px 0 6px;border-radius:10px;cursor:pointer;color:#fff;-webkit-tap-highlight-color:transparent}' +
    '.ctsur b{font-size:14px;font-weight:800;line-height:1.2;color:#F5A524}.ctsur span{display:flex;align-items:center;gap:6px;font-size:13px;font-weight:700;white-space:nowrap;color:#fff}.ctsur span i{font-style:normal;font-size:20px;line-height:1;color:#F5A524}';
  document.head.appendChild(st);
  function key() { var s = {}; try { s = C.state() || {}; } catch (e) {} var real = !!(s.R && s.ME) && !/[?&]demo=/.test(location.search); return 'ct_su_done_' + (real ? ((s.ME.adjuster && s.ME.adjuster.id) || 'me') : 'demo'); }
  function gone() { try { return localStorage.getItem(key()) === '1'; } catch (e) { return false; } }
  var _home = C.V.home;
  C.V.home = function () {
    var h = _home.apply(this, arguments).replace('<!--ctsu-->', ''); return h.replace('<!--ctsurow-->', ''); /* Dec 28 (Ezekiel: drop the older Finish your setup row; the welcome checklist on Home replaces it) */
    var L = window.__ctSetup.items(), n = L.filter(function (i) { return i.ok; }).length,
      req = L.filter(function (i) { return !i.opt; }), left = req.filter(function (i) { return !i.ok; }).length;
    if (!left) { try { localStorage.setItem(key(), '1'); } catch (e) {} return h.replace('<!--ctsurow-->', ''); }
    var row = '<div class="ctsur" data-ctw="setup" role="button" tabindex="0" aria-label="Finish your setup, ' + n + ' of ' + L.length + '. Tap to hear why."><b>Finish your setup</b><span>' + n + ' of ' + L.length + '<i aria-hidden="true">&rsaquo;</i></span></div>';
    return h.replace('<!--ctsurow-->', row);
  };
  /* Home can paint a moment before this row is wired in; if so, paint it again once, so the row is never missing */
  [300, 900, 2000, 4000].forEach(function (ms) { setTimeout(function () { try {
    if (!C.cur || C.cur() !== 'home' || document.querySelector('.ctsur')) return;
    var el = document.querySelector('.view[data-v="home"] .scr'); if (!el) return;
    var ae = document.activeElement; if (ae && /^(INPUT|TEXTAREA)$/.test(ae.tagName)) return;
    var h = C.V.home(); if (h.indexOf('class="ctsur"') < 0) return; el.outerHTML = h;
  } catch (e) {} }, ms); });
})();

/* Esther's note for the slim setup row and the website icon (Dec 28). Final approved lines (go-setup, go-mypage). No voice clip is wired. */
(function () {
  var C = window.__ct; if (!C) return;
  var LN = {
    setup: ['Finish your setup', 'This shows how much of your setup is complete and takes you to the next step. I need those details in place to put the whole system to work. Every piece you finish helps your website represent you accurately. Let\u2019s finish the next one.', 'ctw:go:setup'],
    site: ['Your website', 'This opens your live website exactly as homeowners see it, and you can adjust anything right from here. While you work or sleep, I keep your pages standing strong so a stranger feels safe enough to reach out.', 'ctw:go:site'],
    'site:build': ['Your website', 'This opens your live website exactly as homeowners see it, and you can adjust anything right from here. While you work or sleep, I keep your pages standing strong so a stranger feels safe enough to reach out.', 'ctw:go:build']
  };
  var seq = 0;
  function open(k) {
    var d = LN[k], F = window.ctFoundToast; if (!d || !F || !F.add) return false;
    var id = 'CTW_' + (++seq); F.add(id, [d[0], d[1], null, 0, [['Take me there', d[2]]], '/assets/esther-face.png', 'Esther', null]); F.open(id); return true;
  }
  document.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('[data-ctw]'); if (!t || e.target.closest('.ctfz')) return;
    e.preventDefault(); e.stopPropagation(); if (e.stopImmediatePropagation) e.stopImmediatePropagation(); open(t.getAttribute('data-ctw'));
  }, true);
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Enter' && e.key !== ' ') return; var t = e.target.closest && e.target.closest('.ctsur[data-ctw]'); if (!t) return; e.preventDefault(); open(t.getAttribute('data-ctw'));
  }, true);
  function hook() {
    var p = window.ctToastAct; if (!p || p.__ctw) return;
    var w = function (a) {
      a = String(a);
      if (a.indexOf('ctw:go:') === 0) {
        var v = a.slice(7);
        try {
          if (v === 'setup') C.go('setup');
          else if (v === 'site') C.go('mypage');
          else if (v === 'build') { if (!C.cur || C.cur() !== 'setup') C.go('setup'); setTimeout(function () { try { window.ctSiteBuild && window.ctSiteBuild.open(); } catch (x) {} }, 60); }
        } catch (x) {}
        return;
      }
      return p.apply(this, arguments);
    };
    w.__ctw = 1; window.ctToastAct = w;
  }
  hook(); setInterval(hook, 1000);
})();

/* First thing after he signs in with Google: Set up opens on its own, once, until it's finished (Ezekiel 12/5) */
(function () {
  var C = window.__ct; if (!C || !window.__ctSetup) return;
  var n = 0, iv = setInterval(function () {
    n++; if (n > 40) return clearInterval(iv);
    var s = {}; try { s = C.state() || {}; } catch (e) {}
    if (!(s.R && s.ME) || /[?&]demo=/.test(location.search)) return;
    clearInterval(iv);
    var id = (s.ME.adjuster && s.ME.adjuster.id) || 'me', k = 'ct_su_first_' + id;
    var L = window.__ctSetup.items(), done = L.filter(function (i) { return i.ok; }).length;
    try { if (localStorage.getItem(k) || done >= L.length) return; localStorage.setItem(k, '1'); } catch (e) { return; }
    if (!C.cur || C.cur() === 'home') C.go('setup');
  }, 500);
})();

/* Dec 28 (Ezekiel): the whole top icon grid on Home is bare icons, no box, circle or border; rows are kept even (no lone icon on a last row), none hidden. */
(function () {
  var st = document.createElement('style');
  st.textContent = 'html .app .ctbd .ctbd-i,html .app .ctbd .ctbd-i[data-seeds],html .app .ctbd .ctbd-i[aria-pressed],html .app .ctbd .ctbd-i.on{border:0!important;background:none!important;border-radius:0!important;box-shadow:none!important;outline:0}' +
    'html .app .ctbd .hd.ctbd-t{grid-template-columns:34px repeat(var(--ctc,5),minmax(0,1fr))!important}' +
    'html .app .ctbd .hd.ctbd-t>.ver{grid-column:2/-1!important}html .app .ctbd .hd.ctbd-t .ctbd-tg{grid-column:1/-1!important}';
  document.head.appendChild(st);
  var tm = 0;
  function fix() {
    tm = 0;
    document.querySelectorAll('.ctbd-t').forEach(function (t) {
      var n = 0, k = t.children, i; for (i = 0; i < k.length; i++) if (k[i].classList.contains('ctbd-i') && k[i].offsetParent !== null) n++;
      if (!n) return; var c = Math.max(6, Math.ceil(n / 2)) - 1; if (t.style.getPropertyValue('--ctc') !== String(c)) t.style.setProperty('--ctc', c);
    });
  }
  function q() { if (!tm) tm = setTimeout(fix, 60); }
  new MutationObserver(q).observe(document.documentElement, { childList: true, subtree: true });
  window.addEventListener('resize', q); q();
})();
