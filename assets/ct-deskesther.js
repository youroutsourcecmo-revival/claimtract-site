/* Back office on a desktop or laptop (Ezeke Dec 13).
   1. The top bar is a plain search bar: a magnifier, no face, no greeting. It finds screens, people, articles and conversations.
   2. Esther lives in the round bubble at the lower right, with her headshot. Tapping it opens her chat, small, above the bubble,
      beside the workspaces. She greets the adjuster by first name and opens what they ask for (the same index as the search bar).
   3. Notifications come in three colours (set in ct-desktour.js): gold, dark blue, white. */
(function () {
  'use strict';
  var D = document;
  if (!D.getElementById('deskx')) return;
  var css = D.createElement('style');
  css.textContent = [
    /* plain search */
    "#deskx .dkrow .dkes.dkbar::before{background:url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23C9D1DC' stroke-width='2.2' stroke-linecap='round'%3E%3Ccircle cx='11' cy='11' r='7'/%3E%3Cpath d='M20 20l-4-4'/%3E%3C/svg%3E\") center/22px no-repeat!important;box-shadow:none!important;border-radius:0!important}",
    "#deskx .dkrow .dkes.dkbar input{border-color:rgba(255,255,255,.22)!important}",
    "#deskx .dkrow.off .tmd{display:none!important}",
    /* results: headers, article rows, a list that scrolls */
    "#dkr{overflow:auto!important;max-height:calc(100vh - 150px)!important;overscroll-behavior:contain}",
    "#dkr .dkg{position:sticky;top:0;z-index:1;background:#16181C;padding:9px 14px 5px;font:700 10.5px Inter,sans-serif;letter-spacing:.07em;text-transform:uppercase;color:#F5A524;border-bottom:1px solid rgba(255,255,255,.06)}",
    "#dkr button.dka{align-items:flex-start}#dkr button.dka span{flex:1;min-width:0;line-height:1.3}#dkr button.dka small{display:block;margin:2px 0 0!important;font-size:12px!important;color:#9AA3AF!important}",
    "#dkr .dkst{flex:none;width:9px;height:9px;border-radius:50%;margin-top:5px;background:#9AA3AF}#dkr .dkst.ready,#dkr .dkst.back{background:#F5A524}#dkr .dkst.approved{background:#34A853}#dkr .dkst.live{background:#4A9BE0}",
    /* notification colours: gold = needs him now (prospects; a client after 15 minutes), dark blue = can wait (articles, website activity; a client at first), white = insurance companies */
    ".ctn.lv-p{background:#F5A524!important;border-color:#F5A524!important;color:#111!important}.ctn.lv-p small,.ctn.lv-p time{color:#2B2205!important}.ctn.lv-p:hover{background:#FFB840!important}",
    ".ctn.lv-b{background:#0E1626!important;border-color:#3D6EA5!important;color:#fff!important}.ctn.lv-b small{color:#D6E4F5!important}.ctn.lv-b time{color:#A9BDD6!important}.ctn.lv-b:hover{background:#16233B!important}",
    ".ctn.lv-i{background:#FFFFFF!important;border-color:#E3E1DA!important;color:#1D1F23!important}.ctn.lv-i small,.ctn.lv-i time{color:#45484F!important}.ctn.lv-i:hover{background:#F4F2EC!important}",
    ".ctn.lv-i img,.ctn.lv-p img{filter:brightness(.15)}.ctn{transition:background .6s,opacity .5s,transform .5s!important}",
    /* Esther's bubble and chat */
    "#esb{position:fixed;right:22px;bottom:18px;z-index:40;width:60px;height:60px;border-radius:50%;border:0;padding:0;cursor:pointer;background:#1b1d22 url(/assets/esther-face.png) center/cover no-repeat;box-shadow:0 0 0 3px #F5A524,0 14px 40px rgba(0,0,0,.5);transition:transform .2s}",
    "#esb:hover{transform:scale(1.06)}#esb i{position:absolute;right:1px;top:1px;width:14px;height:14px;border-radius:50%;background:#34A853;box-shadow:0 0 0 2px #0E0F12}",
    "#esc{position:fixed;right:90px;bottom:18px;z-index:41;width:272px;height:min(330px,calc(100vh - 230px));display:flex;flex-direction:column;background:#14161A;border:1px solid rgba(255,255,255,.14);border-radius:12px;box-shadow:0 18px 50px rgba(0,0,0,.6);font-family:Inter,system-ui,sans-serif;color:#E9EDEF;zoom:var(--tz,1);animation:escin .25s cubic-bezier(.2,.9,.2,1)}",
    "#esc[hidden]{display:none}@keyframes escin{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}",
    "#esc .eh{display:flex;align-items:center;gap:7px;padding:5px 6px 5px 8px;border-bottom:1px solid rgba(255,255,255,.08)}#esc .eh img{width:22px;height:22px;border-radius:50%;object-fit:cover;box-shadow:0 0 0 2px #F5A524}#esc .eh b{flex:1;font-size:12.5px}",
    "#esc .eh button{width:24px;height:24px;border-radius:50%;border:0;background:rgba(255,255,255,.1);color:#E9EDEF;font-size:15px;line-height:1;cursor:pointer}#esc .eh button:hover{background:rgba(255,255,255,.16);color:#fff}",
    "#esc .el{flex:1;overflow:auto;padding:7px;display:flex;flex-direction:column;gap:5px}",
    "#esc .m{max-width:90%;padding:5px 8px;border-radius:9px;font-size:12.5px;line-height:1.35}#esc .m.e{align-self:flex-start;background:#22252B;border-bottom-left-radius:4px}#esc .m.u{align-self:flex-end;background:#F5A524;color:#111;border-bottom-right-radius:4px}",
    "#esc .ch{display:flex;flex-direction:column;gap:3px;align-self:stretch}#esc .ch button{text-align:left;border:1px solid rgba(255,255,255,.14);background:#1A1D22;color:#E9EDEF;border-radius:7px;padding:4px 8px 4px 7px;font:500 12px/1.25 Inter,sans-serif;cursor:pointer;display:flex;gap:6px;align-items:flex-start}#esc .ch button>span{flex:1;min-width:0}#esc .ch i{flex:none;width:7px;height:7px;border-radius:50%;margin-top:4px;background:#3D6EA5}#esc .ch i.p{background:#F5A524}#esc .ch i.i{background:#fff}#esc .ch i.g{background:#3DD68C}#esc .ch button:hover{background:#262A31}#esc .ch small{display:block;color:#9AA3AF;font-size:11px;margin-top:1px}#esc .sg{display:flex;flex-wrap:wrap;gap:4px}#esc .sg button{border:1px solid rgba(245,165,36,.5);background:none;color:#F5A524;border-radius:999px;padding:2px 8px;font:600 11px Inter,sans-serif;cursor:pointer}",
    "#esc form{display:flex;gap:5px;padding:6px;border-top:1px solid rgba(255,255,255,.08)}#esc input{flex:1;min-width:0;height:28px;border-radius:7px;border:1px solid rgba(255,255,255,.18);background:#0E0F12;color:#E9EDEF;padding:0 8px;font:400 12.5px Inter,sans-serif}",
    "#esc form button{height:28px;padding:0 9px;border-radius:7px;border:0;background:#F5A524;color:#111;font:700 12px Inter,sans-serif;cursor:pointer}",
    "@media (max-width:759px){#esb,#esc{display:none!important}}",
    "html.ctstage #esb,html.ctstage #esc{display:none!important}",
    /* Ezeke Dec 13, second density pass inside a workspace: less padding, tighter rows and messages, content fills the window */
    "html.ctstage #app .top,html.ctstage #app .top.tsub{padding:4px 10px 3px!important;min-height:0!important;gap:6px!important}",
    "html.ctstage #app .scr{padding:2px 8px 10px!important}",
    "html.ctstage #app .card{border-radius:10px!important}html.ctstage #app .card>*:first-child{margin-top:0}",
    "html.ctstage .msi{padding:5px 8px!important;gap:8px!important}",
    "html.ctstage .mtc{gap:3px!important;padding:0!important}html.ctstage .mtr{gap:4px!important}html.ctstage .mtm{max-width:88%!important}",
    "html.ctstage .mtn{margin:2px auto!important;padding:3px 8px!important}",
    "html.ctstage #app h2{margin-top:6px!important;margin-bottom:4px!important}html.ctstage #app p{margin-top:0}"
  ].join('');
  D.head.appendChild(css);
  var q = D.getElementById('dkq');
  function plain() { if (q && q.placeholder !== 'Search people, screens, articles, conversations') q.placeholder = 'Search people, screens, articles, conversations'; }
  plain(); var pn = 0, pi = setInterval(function () { plain(); if (++pn > 120) clearInterval(pi); }, 1000);

  var b = D.createElement('button'); b.id = 'esb'; b.type = 'button'; b.setAttribute('aria-label', 'Chat with Esther'); b.title = 'Esther'; b.innerHTML = '<i></i>';
  var c = D.createElement('div'); c.id = 'esc'; c.hidden = true; c.setAttribute('role', 'dialog'); c.setAttribute('aria-label', 'Esther');
  c.innerHTML = '<div class="eh"><img src="/assets/esther-face.png" alt=""><b>Esther</b><button type="button" aria-label="Close">&times;</button></div><div class="el"></div><form><input type="text" placeholder="Ask Esther" aria-label="Message Esther"><button type="submit">Send</button></form>';
  D.body.appendChild(c); D.body.appendChild(b);
  var el = c.querySelector('.el'), inp = c.querySelector('input'), greeted = false;
  function first() { var n = window.__ctFirst; if (!n) { try { var s = window.__ct.state(), p = s && s.ME && s.ME.profile; n = p && (p.first_name || (p.name || '').split(' ')[0]); } catch (e) {} } if (!n) { try { n = (window.__boProf || {}).first; } catch (e) {} } return n || ''; }
  function esc(x) { return String(x == null ? '' : x).replace(/[&<>"]/g, function (ch) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]; }); }
  function add(who, html) { var d = D.createElement('div'); d.className = 'm ' + who; d.innerHTML = html; el.appendChild(d); el.scrollTop = el.scrollHeight; return d; }
  function greet() { if (greeted) return; greeted = true; var n = first(); add('e', esc((n ? 'Hi ' + n + '. ' : 'Hi. ') + 'Ask me anything.')); var g = D.createElement('div'); g.className = 'sg'; ['What\'s waiting on me?', 'What am I waiting on?'].forEach(function (q2) { var x = D.createElement('button'); x.type = 'button'; x.textContent = q2; x.onclick = function () { add('u', esc(q2)); setTimeout(function () { answer(q2); }, 250); }; g.appendChild(x); }); el.appendChild(g); }
  function T() { try { return (window.__ctMsg && window.__ctMsg.all()) || []; } catch (e) { return []; } }
  function nm(id) { var x = T().filter(function (y) { return y.id === id; })[0]; return x ? x.name : ''; }
  /* "what's waiting on me": what needs the adjuster, gold first. Only when asked: no unprompted rundowns (Ezeke Dec 13). */
  function onMe() {
    var L = [];
    T().forEach(function (t) { if (t.kind === 'lead' && t.unread) L.push(['p', t.name + ' · new prospect', t.last || '', 'th:' + t.id]); });
    T().forEach(function (t) { if (t.kind === 'client' && t.unread) L.push(['b', t.name + ' · client message', t.last || '', 'th:' + t.id]); });
    if (nm('m4')) L.push(['i', 'Citizens letter on ' + nm('m4') + '\'s claim', 'Needs you · in her binder', 'th:m4']);
    var rq = window.ctReq ? window.ctReq.list() : [];
    rq.filter(function (r) { return r.role === 'esther'; }).forEach(function (r) { L.push(['i', nm(r.tid) + ' is missing a ' + r.items[0].n.toLowerCase(), 'Esther asks: want her to follow up? · in the binder', 'th:' + r.tid]); });
    rq.filter(function (r) { return r.role === 'me'; }).forEach(function (r) { L.push(['b', r.items[0].n, 'Your reminder · ' + window.ctReq.left(r.due) + ' · ' + nm(r.tid), 'th:' + r.tid]); });
    var n = 0; try { n = window.ctArts.all().filter(function (a) { return a.st === 'ready'; }).length; } catch (e) {}
    if (n) L.push(['b', n + ' articles ready for approval', 'Opens the list', 'q:approve']);
    var o = { p: 0, i: 1, b: 2 }; L.sort(function (x, y) { return o[x[0]] - o[y[0]]; });
    return L;
  }
  /* "what am I waiting on": open requests, and what homeowners, contractors and carriers owe */
  function onThem() {
    var L = [], rq = window.ctReq ? window.ctReq.list() : [];
    rq.filter(function (r) { return r.role !== 'me' && r.role !== 'esther'; }).sort(function (x, y) { return x.due < y.due ? -1 : 1; }).forEach(function (r) { var miss = r.items.filter(function (x) { return !x.got; }).map(function (x) { return x.n; }); L.push([r.due <= new Date().toISOString().slice(0, 10) ? 'p' : 'b', r.to + ' · ' + miss.join(', '), window.ctReq.left(r.due) + ' · ' + nm(r.tid) + ', ' + r.tab, 'th:' + r.tid]); });
    if (nm('m4')) L.push(['i', 'Citizens · field adjuster reinspection', 'Friday at 1 · ' + nm('m4'), 'th:m4']);
    if (nm('m5')) L.push(['i', 'Universal · supplement review', 'Sent Nov 28, 10 to 14 days · ' + nm('m5'), 'th:m5']);
    if (nm('m8')) L.push(['i', 'Heritage · desk adjuster assignment', 'Asked Tue · ' + nm('m8'), 'th:m8']);
    return L;
  }
  function list(intro, L) {
    if (!L.length) { add('e', 'Nothing right now.'); return; }
    add('e', esc(intro)); var box = D.createElement('div'); box.className = 'ch';
    L.forEach(function (d) { var x = D.createElement('button'); x.type = 'button'; x.innerHTML = '<i class="' + d[0] + '"></i><span>' + esc(d[1]) + (d[2] ? '<small>' + esc(d[2]) + '</small>' : '') + '</span>'; x.onclick = function () { go(d[3]); }; box.appendChild(x); });
    el.appendChild(box); el.scrollTop = el.scrollHeight;
  }
  function go(a) {
    if (a.indexOf('q:') === 0) { if (q) { q.value = a.slice(2); q.focus(); q.dispatchEvent(new Event('input', { bubbles: true })); } return; }
    var R = window.__ctRun; if (R) R(a, ''); var k = a.split(':'); try { if (window.__ctWS && (k[0] === 'th' || k[0] === 'go')) window.__ctWS.open({ k: k[0], v: k.slice(1).join(':') }); } catch (e) {}
  }
  function answer(t) {
    var lo = t.toLowerCase();
    if (/am i waiting|i'?m waiting|waiting for|owed|owe me|outstanding|requests?\b|chasing/.test(lo)) return list('Here\'s what you\'re waiting on:', onThem());
    if (/waiting on me|needs? me|on my plate|my plate|what needs|to do|todo|needs my/.test(lo)) return list('Here\'s what\'s waiting on you:', onMe());
    var F = window.__ctFind, R = window.__ctRun, L = [];
    try { L = (F ? F(t) : []).filter(function (d) { return d[2] !== 'hd:' && d[2].indexOf('ms:') !== 0; }); } catch (e) {}
    if (!L.length) { add('e', 'I couldn\'t find that. Try other words, like a name, a screen or an article topic.'); return; }
    var m = add('e', L.length === 1 ? 'Here it is:' : 'Here\'s what I found:'), box = D.createElement('div'); box.className = 'ch';
    L.slice(0, 8).forEach(function (d) { var x = D.createElement('button'); x.type = 'button'; x.innerHTML = esc(d[0]) + (d[1] ? '<small>' + esc(d[1]) + '</small>' : ''); x.onclick = function () { if (R) R(d[2], t); var k = d[2].split(':'); try { if (window.__ctWS && (k[0] === 'th' || k[0] === 'go')) window.__ctWS.open({ k: k[0], v: k.slice(1).join(':') }); } catch (e) {} }; box.appendChild(x); });
    if (L.length > 8) { var more = D.createElement('div'); more.className = 'm e'; more.textContent = 'There are ' + L.length + ' in all. Type it in the search bar up top to see the whole list.'; el.appendChild(box); el.appendChild(more); el.scrollTop = el.scrollHeight; return; }
    el.appendChild(box); el.scrollTop = el.scrollHeight;
  }
  b.addEventListener('click', function () { c.hidden = !c.hidden; if (!c.hidden) { greet(); setTimeout(function () { inp.focus(); }, 30); } });
  c.querySelector('.eh button').addEventListener('click', function () { c.hidden = true; });
  c.querySelector('form').addEventListener('submit', function (e) { e.preventDefault(); var t = inp.value.trim(); if (!t) return; inp.value = ''; add('u', esc(t)); setTimeout(function () { answer(t); }, 350); });
  D.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !c.hidden) c.hidden = true; });
})();
