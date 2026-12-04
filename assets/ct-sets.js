/* CT-SETS (mailbox 2105, North Star 9bh, 9bp, 9cn, 9cv): makes /free/build/?view=preview honor set=roof|water. STAGED.
   Replaces the old generic pillar with the set's pillar and 12 questions, with his details; &a=c3 opens one article.
   A missing detail shows nothing. Adds the link to the other set, back through the bridge. */
(function () {
  var q = new URLSearchParams(location.search), set = q.get('set'), at = q.get('a');
  if (q.get('view') !== 'preview' || !/^(roof|water)$/.test(set)) return;
  var other = set === 'roof' ? 'water' : 'roof', data = null, pv = document.getElementById('pv');
  var css = document.createElement('style');
  css.textContent = '#pv .cts{padding:12px 16px;font-size:16px;line-height:1.55;overflow-wrap:anywhere}#pv .cts h1{font-size:24px;line-height:1.2;margin:8px 0}#pv .cts h2{font-size:18px;line-height:1.25;margin:16px 0 8px}#pv .cts p,#pv .cts ul,#pv .cts ol{margin:0 0 12px}#pv .cts .by,#pv .cts .eb{font-size:13px}' +
    '#pv .cts ul.more{list-style:none;padding:0}#pv .cts .more a,#pv .cts .more span,#pv .cts .back{display:block;min-height:24px;padding:6px 0;font-size:15px}' +
    '#cts-bar#cts-bar{display:flex!important}.cts-other{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:8px;padding:4px 12px;background:#fff;color:#111;font:600 14px Inter,sans-serif}.cts-other a{display:inline-flex;align-items:center;min-height:40px;color:#111;text-decoration:underline}.cts-other small{font-size:13px;background:#FFE873;border-radius:8px;padding:2px 8px}';
  /* density (mailbox 2347): footer and template small text, big text, small taps and tall buttons on the preview pages */
  css.textContent += '#pv .cts .more a,#pv .cts .more span{font-size:14px;line-height:1.3;padding:4px 0}' +
    '#pv .ctf-ok,#pv .ctf-chips span,#pv .ctf-bot,#pv .ctf-bot span,#pv .ctf-bot a,#pv .wcta small,#pv .hsh-g span{font-size:13px!important}' +
    '#pv .ctf li a,#pv .ctf div>a,#pv .ctf span>a,#pv .ctf-bot a.ctf-gfp{display:inline-flex!important;align-items:center;min-height:24px;min-width:48px}' +
    '#pv .hero2 .lead,#pv p.big,#pv .rot i,#pv .hero2 .rot{font-size:16px!important}' +
    '#pv .cta a,#pv #hshMms,#pv #vcfBtn,#pv #qrBtn,#pv #shBtn{box-sizing:border-box;height:40px!important;min-height:0!important;padding-top:0!important;padding-bottom:0!important;font-size:14px!important;display:inline-flex;align-items:center;justify-content:center}' +
    '#pv .gd summary{font-size:15px!important;min-height:24px}' +
    '#pv .hsh-g{display:flex!important;flex-wrap:wrap}#pv .hsh-g a{flex:none;height:40px;justify-content:center;padding:0 8px}#pv .hsh-g i{display:none}' +
    '#pv .pab-nm,#pv .pab-g b{font-size:16px!important}#pv .pab-bd,#pv .pab-ok,#pv .pab-g i,#pv .pab-x i,#pv .pab-x span{font-size:13px!important;letter-spacing:normal!important}' +
    '#pv .sec{padding-top:16px!important;padding-bottom:16px!important}#pv .sec h4,#pv .ctf h4,#pv .rot,#pv .rot i{text-transform:none!important;letter-spacing:normal!important}';
  document.head.appendChild(css);

  function val(id) { var n = document.getElementById(id); return n ? n.value.trim() : ''; }
  function who() {
    var d = val('ph').replace(/\D/g, '').slice(-10);
    return { name: (val('fn') + ' ' + val('ln')).trim(), city: val('ci'), lic: val('lic'), tel: d.length === 10 ? d : '', phone: d.length === 10 ? '(' + d.slice(0, 3) + ') ' + d.slice(3, 6) + '-' + d.slice(6) : '' };
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  /* fill plain text; a line that needs a detail we do not have is dropped (signature lines) or reworded */
  function fill(s, w) {
    if (!w.city) s = s.replace(/ in \[City\]/g, '').replace(/\[City\], Florida/g, 'Florida').replace(/your \[City\]/g, 'your').replace(/,? ?\[City\]/g, '');
    if (!w.lic) s = s.replace(/,? ?Florida License \[License #\]/g, '');
    if (!w.phone) s = s.replace(/,? ?\[Phone\]/g, '');
    return s.replace(/\[City\]/g, w.city).replace(/\[License #\]/g, w.lic).replace(/\[Phone\]/g, w.phone).replace(/\[Adjuster Name\]/g, w.name || 'your adjuster');
  }
  function url(a) { var p = new URLSearchParams(location.search); if (a) p.set('a', a); else p.delete('a'); return location.pathname + '?' + p.toString(); }
  function inline(s, w, list) {
    return esc(fill(s, w)).replace(/\*\*(?:Read: )?([^*]+)\*\*/g, function (m, t) {
      var hit = list.filter(function (a) { return a.body !== '' && esc(fill(a.title, w)) === t; })[0];
      return hit ? '<a href="' + esc(url(hit.id === 'pillar' ? '' : hit.id)) + '">' + t + '</a>' : '<b>' + t + '</b>';
    });
  }
  function md(body, w, list) {
    return body.split(/\n{2,}/).map(function (block) {
      var lines = block.split('\n').filter(Boolean);
      if (!lines.length) return '';
      if (/^#{2,6} /.test(lines[0])) return '<h2>' + inline(lines[0].replace(/^#+ /, ''), w, list) + '</h2>' + (lines.length > 1 ? md(lines.slice(1).join('\n'), w, list) : '');
      var li = /^\s*(?:[-*]|\d+\.)\s+/;
      if (lines.every(function (l) { return li.test(l); })) { var tag = /^\s*\d/.test(lines[0]) ? 'ol' : 'ul'; return '<' + tag + '>' + lines.map(function (l) { return '<li>' + inline(l.replace(li, ''), w, list) + '</li>'; }).join('') + '</' + tag + '>'; }
      return '<p>' + lines.map(function (l) { return inline(l, w, list); }).filter(function (l) { return l.trim(); }).join('<br>') + '</p>';
    }).join('');
  }
  function html(w) {
    var s = data[set], list = [{ id: 'pillar', title: s.pillar.title, body: s.pillar.body }].concat(s.children);
    var a = s.children.filter(function (c) { return c.id === at && c.body; })[0];
    var by = w.name ? '<p class="by">By ' + esc(w.name) + ', Licensed Public Adjuster' + (w.lic ? ', Florida License ' + esc(w.lic) : '') + '</p>' : '';
    if (a) {
      return '<a class="back" href="' + esc(url('')) + '">Back to the main page</a><h1>' + esc(fill(a.title, w)) + '</h1>' + by + md(a.body, w, list);
    }
    var p = s.pillar;
    return '<p class="eb">' + esc(fill(p.title, w)) + '</p><h1>' + esc(fill(p.headline, w)) + '</h1><p>' + esc(fill(p.sub, w)) + '</p>' + by + md(p.body, w, list) +
      '<h2>More answers</h2><ul class="more">' + s.children.map(function (c) {
        var t = esc(fill(c.title, w));
        return '<li data-q="' + c.id + '">' + (c.body ? '<a href="' + esc(url(c.id)) + '">' + t + '</a>' : '<span>' + t + '</span>') + '</li>';
      }).join('') + '</ul>';
  }
  function each(sel, f) { Array.prototype.forEach.call(document.querySelectorAll(sel), f); }
  function apply() {
    if (!data) return;
    var team = pv.querySelector('.sec.team');
    if (!team || team.classList.contains('cts')) return;
    var w = who(), box = document.createElement('div');
    box.className = 'sec team cts'; box.innerHTML = html(w);
    team.replaceWith(box);
    /* the old generic related list, FAQ and the SAMPLE stamp on a card go; SAMPLE stays on stand-in photos only */
    each('#pv .rel, #pv .faq, #pv .smpl', function (n) { n.remove(); });
    if (at) Array.prototype.forEach.call(box.parentNode.children, function (n) { if (n !== box && !n.matches('nav,.nv,footer,style,script')) n.style.display = 'none'; });
    if (!w.tel) each('#pv a[href^="tel:"], #pv a[href^="sms:"]', function (n) { n.remove(); });
    if (!w.lic) each('#pv .pab', function (n) { n.remove(); });
    var bar = document.querySelector('body > .pvbar > span'); if (bar) bar.textContent = 'These are your real pages.';
    if (w.name) document.title = (at ? box.querySelector('h1').textContent + ' · ' : '') + w.name;
  }
  function otherLink() {
    var back = '';
    try { back = sessionStorage.getItem('ct_bridge_back') || ''; } catch (e) {}
    var u = new URL(/^\/free\/bridge\//.test(back) ? back : '/free/bridge/', location.origin);
    if (!back) ['lid', 'fn', 'ln', 'lic', 'city', 'c'].forEach(function (k) { if (q.get(k)) u.searchParams.set(k, q.get(k)); });
    u.searchParams.set('set', other);
    var d = document.createElement('div'); d.id = 'cts-bar'; d.className = 'cts-other';
    d.innerHTML = '<small>Only you see this</small><a id="cts-other" href="' + esc(u.pathname + u.search) + '">See my ' + other + ' site</a>';
    var bar = document.querySelector('body > .pvbar');
    document.body.insertBefore(d, bar ? bar.nextSibling : document.body.firstChild);
  }
  try { sessionStorage.setItem('ct_seen_set_' + set, '1'); } catch (e) {}
  otherLink();
  fetch('/assets/ct-sets.json').then(function (r) { return r.ok ? r.json() : Promise.reject(new Error('sets ' + r.status)); }).then(function (d) {
    data = d; apply();
    /* the builder renders again when his record arrives by link code */
    new MutationObserver(apply).observe(pv, { childList: true, subtree: true });
  }).catch(function (e) { console.warn(e.message); });
})();
