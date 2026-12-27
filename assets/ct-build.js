/* Dec 21: a page left open picks up a newer build by itself. When the tab comes to the front (and every couple of minutes while it is in front) the page
   asks the server for its own page, compares the list of script versions with the ones it is running, and reloads once, quietly, if they differ.
   It never reloads while a sheet, a conversation or the guide is open, and never more than once for the same build. */
(function () {
  'use strict';
  if (window.top !== window || /[?&]stage=1/.test(location.search)) return;
  function mine() { return [].map.call(document.scripts, function (s) { return s.getAttribute('src') || ''; }).filter(function (x) { return /\?v=/.test(x); }).sort().join('|'); }
  var first = mine(), busy = false;
  function openThing() { return !!document.querySelector('.ssh.in,.avsh.in,.cvo,#ctlf,#qm.on,#sx.on,#sx.show,.gb [data-g="skip"],#deskx .dke.dkopen,.ctwin.dragging') || /#thread|#claim/.test(location.hash); }
  function theirs(t) { var o = [], re = /<script[^>]+src="([^"]*\?v=[^"]*)"/g, m; while ((m = re.exec(t))) o.push(m[1]); return o.sort().join('|'); }
  function check() {
    if (busy || document.hidden) return; busy = true;
    fetch(location.pathname + location.search, { cache: 'no-store', credentials: 'same-origin' }).then(function (r) { return (r.ok && !r.redirected && r.url.split('#')[0].split('?')[0] === location.href.split('#')[0].split('?')[0]) ? r.text() : ''; }).then(function (t) {
      busy = false; if (!t) return;
      var n = theirs(t); if (!n || n === first) return;
      if (openThing()) return;
      try { if (sessionStorage.getItem('ct_build_rl') === n) return; sessionStorage.setItem('ct_build_rl', n); } catch (e) {}
      location.reload();
    }).catch(function () { busy = false; });
  }
  document.addEventListener('visibilitychange', function () { if (!document.hidden) setTimeout(check, 400); });
  window.addEventListener('focus', function () { setTimeout(check, 400); });
  setInterval(check, 120000);
  setTimeout(check, 5000);
})();
