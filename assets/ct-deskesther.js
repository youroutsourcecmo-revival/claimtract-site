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
    "#esc{position:fixed;right:22px;bottom:92px;z-index:41;width:340px;height:min(460px,calc(100vh - 220px));display:flex;flex-direction:column;background:#14161A;border:1px solid rgba(255,255,255,.14);border-radius:16px;box-shadow:0 28px 80px rgba(0,0,0,.6);font-family:Inter,system-ui,sans-serif;color:#E9EDEF;zoom:var(--tz,1);animation:escin .25s cubic-bezier(.2,.9,.2,1)}",
    "#esc[hidden]{display:none}@keyframes escin{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}",
    "#esc .eh{display:flex;align-items:center;gap:10px;padding:10px 12px;border-bottom:1px solid rgba(255,255,255,.08)}#esc .eh img{width:30px;height:30px;border-radius:50%;object-fit:cover;box-shadow:0 0 0 2px #F5A524}#esc .eh b{flex:1;font-size:14px}",
    "#esc .eh button{width:28px;height:28px;border-radius:50%;border:0;background:rgba(255,255,255,.08);color:#C9D1DC;font-size:16px;cursor:pointer}#esc .eh button:hover{background:rgba(255,255,255,.16);color:#fff}",
    "#esc .el{flex:1;overflow:auto;padding:12px;display:flex;flex-direction:column;gap:8px}",
    "#esc .m{max-width:86%;padding:8px 11px;border-radius:14px;font-size:13.5px;line-height:1.4}#esc .m.e{align-self:flex-start;background:#22252B;border-bottom-left-radius:4px}#esc .m.u{align-self:flex-end;background:#F5A524;color:#111;border-bottom-right-radius:4px}",
    "#esc .ch{display:flex;flex-direction:column;gap:5px;align-self:stretch}#esc .ch button{text-align:left;border:1px solid rgba(255,255,255,.14);background:#1A1D22;color:#E9EDEF;border-radius:10px;padding:7px 10px;font:500 12.5px/1.3 Inter,sans-serif;cursor:pointer}#esc .ch button:hover{background:#262A31}#esc .ch small{display:block;color:#9AA3AF;font-size:11.5px;margin-top:1px}",
    "#esc form{display:flex;gap:6px;padding:10px;border-top:1px solid rgba(255,255,255,.08)}#esc input{flex:1;min-width:0;height:36px;border-radius:10px;border:1px solid rgba(255,255,255,.18);background:#0E0F12;color:#E9EDEF;padding:0 10px;font:400 13.5px Inter,sans-serif}",
    "#esc form button{height:36px;padding:0 12px;border-radius:10px;border:0;background:#F5A524;color:#111;font:700 13px Inter,sans-serif;cursor:pointer}",
    "@media (max-width:759px){#esb,#esc{display:none!important}}",
    "html.ctstage #esb,html.ctstage #esc{display:none!important}"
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
  function greet() { if (greeted) return; greeted = true; var n = first(); add('e', esc((n ? 'Hi ' + n + '. ' : 'Hi. ') + 'What do you need? I can open any screen, person or article for you.')); }
  function answer(t) {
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
