/* 0405: the Course tab inside "Your numbers" (loaded after ct-soon.js). Modules, lessons (text, optional video, Listen button), progress per adjuster.
   The owner (the back office opened from his dashboard) also sees drafts and edit buttons: add, edit, reorder, publish and unpublish. Nothing is ever deleted.
   Listen reads the lesson aloud with the phone's own voice (speechSynthesis); nothing is uploaded or sent. Density law: labels short, text 13px and up, controls 40px at most. */
(function () {
  'use strict';
  function ready(fn) { if (window.__ctSoonH && window.__ctSoonR) fn(); else setTimeout(function () { ready(fn); }, 300); }
  ready(function () {
    var H = window.__ctSoonH, R = window.__ctSoonR, S = window.__ctSoonS, esc = window.__ctSoonEsc, URLS = window.__ctSoonUrls, TABS = window.__ctSoonTabs;
    if (!TABS.some(function (t) { return t[0] === 'course'; })) TABS.push(['course', 'Course']);
    var C = S.course = S.course || { lesson: null, editing: false, newMod: '', f: {}, msg: '', speaking: false };
    URLS.course = function () { return C.lesson ? '/api/app/soon/course/lessons/' + C.lesson + '.json' : '/api/app/soon/course.json'; };
    function embed(u) {
      var m = /youtube\.com\/watch\?v=([\w-]{6,20})/.exec(u) || /youtu\.be\/([\w-]{6,20})/.exec(u) || /youtube\.com\/embed\/([\w-]{6,20})/.exec(u);
      if (m) return '<iframe title="Lesson video" src="https://www.youtube-nocookie.com/embed/' + m[1] + '" allowfullscreen style="width:100%;aspect-ratio:16/9;border:0;border-radius:10px"></iframe>';
      m = /vimeo\.com\/(?:video\/)?(\d{5,12})/.exec(u); if (m) return '<iframe title="Lesson video" src="https://player.vimeo.com/video/' + m[1] + '" allowfullscreen style="width:100%;aspect-ratio:16/9;border:0;border-radius:10px"></iframe>';
      if (/\.(mp4|webm)$/.test(u)) return '<video controls playsinline src="' + esc(u) + '" style="width:100%;border-radius:10px"></video>';
      return '';
    }
    function val(k, d) { return C.f[k] != null ? C.f[k] : (d == null ? '' : d); }
    function lessonView(j) {
      var l = j.lesson, h = '<div class="card">' + H.head('Lesson', 'less', 'Read it, or tap Listen. Tap Done when you have finished.') + H.row(l.title, '') +
        '<p class="mu" data-user>' + l.minutes + ' min' + (l.draft ? ', draft' : '') + (l.published ? '' : ', hidden') + '</p>' + (l.video_url ? embed(l.video_url) : '') +
        l.body.split(/\n\s*\n/).map(function (p) { return '<p data-user>' + esc(p) + '</p>'; }).join('') +
        '<div class="row2"><button data-sx="c-listen">' + (C.speaking ? 'Stop' : 'Listen') + '</button><button class="' + (l.done ? '' : 'go') + '" data-sx="c-done">' + (l.done ? 'Done, undo' : 'Done') + '</button><button data-sx="c-back">Lessons</button>' + (j.owner ? '<button data-sx="c-edit">' + (C.editing ? 'Close edit' : 'Edit') + '</button>' : '') + '</div></div>';
      if (j.owner && C.editing) {
        h += '<div class="card">' + H.head('Edit lesson', 'edl', 'Changes save when you tap Save. Hidden lessons are not shown to adjusters.') +
          '<input data-sx-f="c_title" aria-label="Title" maxlength="120" value="' + esc(val('c_title', l.title)) + '">' +
          '<textarea data-sx-f="c_body" aria-label="Lesson text" rows="5" maxlength="20000">' + esc(val('c_body', l.body)) + '</textarea>' +
          '<input data-sx-f="c_video" aria-label="Video link" placeholder="Video link (optional)" value="' + esc(val('c_video', l.video_url || '')) + '">' +
          '<div class="row2"><button class="go" data-sx="c-save">Save</button><button data-sx="c-pub">' + (l.published ? 'Hide' : 'Publish') + '</button><button data-sx="c-draft">' + (l.draft ? 'Mark final' : 'Mark draft') + '</button><button data-sx="c-up" aria-label="Move up">Up</button><button data-sx="c-down" aria-label="Move down">Down</button></div>' +
          (C.msg ? '<p class="warn" data-user>' + esc(C.msg) + '</p>' : '') + '</div>';
      }
      return h;
    }
    R.course = function (j) {
      if (!j || !j.ok) return H.noData(j);
      if (C.lesson && j.lesson) return lessonView(j);
      if (!j.pro) return '<div class="card lock"><p data-user>' + esc(j.locked) + '</p><div class="row2"><button class="go" data-sx="up">See Pro</button></div></div><div class="card">' + H.head('Modules', 'mods', 'What the course covers.') + j.modules.map(function (m) { return H.row(m.title, 'Locked'); }).join('') + '</div>';
      var h = '<div class="card">' + H.head('Progress', 'prog', 'Lessons you have marked done.') + '<p data-user>' + j.progress.done + ' of ' + j.progress.of + ' lessons (' + j.progress.pct + '%)</p></div>';
      j.modules.forEach(function (m) {
        h += '<div class="card">' + H.head(m.title, 'm' + m.id) + '<p class="mu" data-user>' + m.done + ' of ' + m.of + ' done' + (m.published ? '' : ', hidden') + '</p>' +
          m.lessons.map(function (l) { return H.row(l.title, l.minutes + ' min' + (l.draft ? ', draft' : '') + (l.published ? '' : ', hidden') + (l.video ? ', video' : ''), '<em class="' + (l.done ? 'ok' : '') + '">' + (l.done ? 'Done' : '') + '</em>', 'c-open:' + l.id); }).join('') +
          (j.owner ? '<div class="row2"><button data-sx="c-addl:' + m.id + '">Add lesson</button><button data-sx="c-mpub:' + m.id + ':' + (m.published ? 0 : 1) + '">' + (m.published ? 'Hide' : 'Publish') + '</button><button data-sx="c-mup:' + m.id + '" aria-label="Move up">Up</button><button data-sx="c-mdown:' + m.id + '" aria-label="Move down">Down</button></div>' : '') + '</div>';
      });
      if (j.owner) h += '<div class="card">' + H.head('New module', 'newm', 'A module is a group of lessons. It starts hidden.') + '<input data-sx-f="c_newmod" aria-label="Module title" maxlength="80" value="' + esc(val('c_newmod')) + '"><div class="row2"><button class="go" data-sx="c-addm">Add module</button></div>' + (C.msg ? '<p class="warn" data-user>' + esc(C.msg) + '</p>' : '') + '</div>';
      return h;
    };
    function post(url, b) { return window.__ct.api('POST', '/api/app/soon/' + url, b || {}); }
    function stopSpeech() { try { window.speechSynthesis.cancel(); } catch (e) { /* none */ } C.speaking = false; }
    var prevAct = window.__ctSoonAct, prevInput = window.__ctSoonInput;
    window.__ctSoonInput = function (e, s) { var f = e.target.getAttribute && e.target.getAttribute('data-sx-f'); if (f && f.indexOf('c_') === 0) C.f[f] = e.target.value; if (prevInput) prevInput(e, s); };
    window.__ctSoonAct = function (k, t, s, x) {
      if (k.indexOf('c-') !== 0) return prevAct ? prevAct(k, t, s, x) : false;
      var p = k.split(':'), cmd = p[0], d = s.data.course && s.data.course.j, cur = d && d.lesson;
      function reload() { C.msg = ''; return x.load('course', true).then(x.paint); }
      function fail(j) { C.msg = (j && j.error) || 'Could not save'; x.paint(); }
      if (cmd === 'c-open') { C.lesson = +p[1]; C.editing = false; C.f = {}; stopSpeech(); delete s.data.course; x.paint(); return x.load('course', true).then(x.paint), true; }
      if (cmd === 'c-back') { C.lesson = null; C.editing = false; C.f = {}; stopSpeech(); delete s.data.course; x.paint(); return x.load('course', true).then(x.paint), true; }
      if (cmd === 'c-listen') {
        if (C.speaking) { stopSpeech(); x.paint(); return true; }
        if (!window.speechSynthesis || !cur) { C.msg = 'This phone cannot read aloud.'; x.paint(); return true; }
        var u = new window.SpeechSynthesisUtterance(cur.title + '. ' + cur.body); u.onend = u.onerror = function () { C.speaking = false; x.paint(); };
        C.speaking = true; window.speechSynthesis.speak(u); x.paint(); return true;
      }
      if (cmd === 'c-done' && cur) { post('course/lessons/' + cur.id + '/done', { done: !cur.done }).then(reload); return true; }
      if (cmd === 'c-edit') { C.editing = !C.editing; C.f = {}; x.paint(); return true; }
      if (cmd === 'c-save' && cur) { post('course/lessons/' + cur.id, { title: val('c_title', cur.title), body: val('c_body', cur.body), video_url: val('c_video', cur.video_url || '') }).then(function (j) { if (j && j.ok) { C.f = {}; reload(); } else fail(j); }); return true; }
      if (cmd === 'c-pub' && cur) { post('course/lessons/' + cur.id, { published: !cur.published }).then(reload); return true; }
      if (cmd === 'c-draft' && cur) { post('course/lessons/' + cur.id, { draft: !cur.draft }).then(reload); return true; }
      if ((cmd === 'c-up' || cmd === 'c-down') && cur) { post('course/lessons/' + cur.id, { move: cmd === 'c-up' ? 'up' : 'down' }).then(function () { C.msg = 'Moved'; x.paint(); }); return true; }
      if (cmd === 'c-addm') { post('course/modules', { title: val('c_newmod') }).then(function (j) { if (j && j.ok) { C.f.c_newmod = ''; reload(); } else fail(j); }); return true; }
      if (cmd === 'c-addl') { post('course/lessons', { module_id: +p[1], title: 'New lesson' }).then(function (j) { if (j && j.ok) { C.lesson = j.id; C.editing = true; C.f = {}; delete s.data.course; x.load('course', true).then(x.paint); } else fail(j); }); return true; }
      if (cmd === 'c-mpub') { post('course/modules/' + p[1], { published: p[2] === '1' }).then(reload); return true; }
      if (cmd === 'c-mup' || cmd === 'c-mdown') { post('course/modules/' + p[1], { move: cmd === 'c-mup' ? 'up' : 'down' }).then(reload); return true; }
      return false;
    };

    // ---------- the Course tile on Home, next to Numbers (founders and Pro open it; free adjusters see the lock line inside)
    var CICON = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 19V5"/></svg>';
    function realMode() { try { return !!(window.__ct && window.__ct.api) && !/[?&]demo=/.test(location.search) && window.top === window.self; } catch (e) { return false; } }
    function courseTile() {
      if (!realMode()) return; var gr = document.querySelector('.view .gr'); if (!gr || gr.querySelector('.sxc')) return;
      var t = document.createElement('a'); t.className = 'tl sxt sxc'; t.href = '#'; t.setAttribute('data-soon', 'course'); t.innerHTML = '<span class="ic">' + CICON + '</span>Course';
      t.addEventListener('click', function (e) { e.preventDefault(); C.lesson = null; C.editing = false; delete S.data.course; if (window.__ctSoonOpen) window.__ctSoonOpen('course'); });
      var n = gr.querySelector('.sxt'); gr.insertBefore(t, n && n.nextSibling ? n.nextSibling : null);
    }
    try { new MutationObserver(courseTile).observe(document.body, { childList: true, subtree: true }); } catch (e) { /* tile appears on the next paint */ }
    courseTile();
  });
})();
