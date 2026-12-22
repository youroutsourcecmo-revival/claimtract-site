/* Dec 22 (Ezekiel): sample adjuster site. The Call button shows only while the adjuster is On duty and taking calls in the Command Center (shared through this browser's storage). A tap on it rings his phone in the back office. Sample only. */
(function () {
  function on() { try { return localStorage.getItem('ct_phone') === '1'; } catch (e) { return false; } }
  var st = document.createElement('style'); document.head.appendChild(st);
  function paint() { st.textContent = on() ? '' : 'a[href^="tel:"]{display:none!important}'; }
  paint(); window.addEventListener('storage', function (e) { if (e.key === 'ct_phone') paint(); });
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="tel:"]'); if (!a || !on()) return; e.preventDefault();
    try { localStorage.setItem('ct_call', JSON.stringify({ t: Date.now() })); } catch (x) {}
    var o = a.textContent; a.textContent = 'Calling\u2026'; setTimeout(function () { a.textContent = o; }, 2500);
  }, true);
})();
