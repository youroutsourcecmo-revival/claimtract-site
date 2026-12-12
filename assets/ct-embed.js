/* Put your assistant on your own website (Dec 12, Ezekiel on the call). The adjuster copies one line from the app (Your assistant > Put her on your website):
   <script src="https://claimtract.app/assets/ct-embed.js" data-adjuster="SLUG" async></script>
   It adds the same corner bubble his ClaimTract pages have. Tapping it opens his own card chat (/<slug>/card/?float=1) in a panel, so chats land in his Front Desk
   exactly like the ones from his ClaimTract pages. Her name and photo come from /api/pages/<slug>/assistant, so a rename in the app (Esther -> Janet) shows here too.
   Everything lives in a shadow root so the outside site's styles can't bend it, and the outside site can't read the chat. */
(function () {
  var cs = document.currentScript; if (!cs || window.__ctEmbed) return;
  var slug = String(cs.getAttribute('data-adjuster') || '').toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 80); if (!slug) return; window.__ctEmbed = 1;
  var base; try { base = new URL(cs.src).origin } catch (e) { base = 'https://claimtract.app' }
  var A = { name: 'Esther', photo: base + '/assets/assistant.webp' };
  function boot() {
    var host = document.createElement('div'); host.id = 'claimtract-assistant';
    host.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;z-index:2147483000';
    var r = host.attachShadow ? host.attachShadow({ mode: 'closed' }) : host;
    r.innerHTML = '<style>' +
      ':host{all:initial}*{box-sizing:border-box;font-family:Inter,system-ui,-apple-system,Segoe UI,Roboto,sans-serif}' +
      '.fab{position:fixed;right:18px;bottom:calc(18px + env(safe-area-inset-bottom));display:flex;align-items:center;gap:8px;border:0;background:none;padding:0;cursor:pointer}' +
      '.fab i{display:block;width:58px;height:58px;border-radius:50%;border:2px solid #F5A524;overflow:hidden;background:#1F2430;box-shadow:0 6px 16px rgba(0,0,0,.3);animation:b 4.5s ease-in-out infinite;position:relative}' +
      '.fab img{width:100%;height:100%;object-fit:cover;display:block}' +
      '.fab i:after{content:"";position:absolute;right:3px;bottom:3px;width:11px;height:11px;border-radius:50%;background:#5BD48A;border:2px solid #fff}' +
      '.fab b{order:-1;background:#fff;color:#14161A;font-size:14px;font-weight:700;padding:9px 13px;border-radius:14px 14px 4px 14px;box-shadow:0 4px 14px rgba(0,0,0,.18);white-space:nowrap}' +
      '@keyframes b{0%,100%{box-shadow:0 6px 16px rgba(0,0,0,.3),0 0 0 0 rgba(245,165,36,0)}50%{box-shadow:0 6px 16px rgba(0,0,0,.3),0 0 12px 4px rgba(245,165,36,.55)}}' +
      '@media (prefers-reduced-motion:reduce){.fab i{animation:none}}' +
      '.fp{position:fixed;right:18px;bottom:18px;width:380px;height:min(640px,calc(100vh - 36px));display:flex;flex-direction:column;background:#fff;border-radius:16px;overflow:hidden;box-shadow:0 18px 50px rgba(0,0,0,.35)}' +
      '.fh{display:flex;align-items:center;gap:8px;background:#14161A;color:#fff;padding:8px 8px 8px 12px;font-size:14px;font-weight:700}' +
      '.fh img{width:28px;height:28px;border-radius:50%;object-fit:cover}.fh span{flex:1}' +
      '.fh button{border:0;background:none;color:#fff;font-size:26px;line-height:1;width:40px;height:40px;cursor:pointer}' +
      '.fp iframe{flex:1;width:100%;border:0;background:#fff}' +
      '[hidden]{display:none!important}' +
      '@media (max-width:560px){.fab b{display:none}.fp{inset:0;width:auto;height:auto;border-radius:0}.fh{padding-top:calc(8px + env(safe-area-inset-top))}}' +
      '</style>' +
      '<button class="fab" type="button"><b></b><i><img alt=""></i></button>' +
      '<div class="fp" hidden><div class="fh"><img alt=""><span></span><button type="button" aria-label="Close">&times;</button></div></div>';
    var fab = r.querySelector('.fab'), fp = r.querySelector('.fp'), fr = null;
    function dress() {
      var nm = String(A.name || 'Esther').slice(0, 20);
      fab.querySelector('b').textContent = 'Questions? Ask ' + nm;
      fab.setAttribute('aria-label', 'Chat with ' + nm);
      fp.querySelector('.fh span').textContent = nm;
      [fab.querySelector('img'), fp.querySelector('.fh img')].forEach(function (im) { im.onerror = function () { im.onerror = null; im.src = base + '/assets/assistant.webp' }; im.src = A.photo });
    }
    dress();
    fab.addEventListener('click', function () {
      if (!fr) { fr = document.createElement('iframe'); fr.title = 'Chat with ' + A.name; fr.allow = 'camera; microphone; autoplay; clipboard-write';
        fr.src = base + '/' + slug + '/card/?float=1&resume=1&from=site&site=' + encodeURIComponent(location.hostname.slice(0, 80)); fp.appendChild(fr) }
      fp.hidden = false; fab.hidden = true;
    });
    fp.querySelector('.fh button').addEventListener('click', function () { fp.hidden = true; fab.hidden = false });
    document.body.appendChild(host);
    try {
      fetch(base + '/api/pages/' + encodeURIComponent(slug) + '/assistant', { credentials: 'omit', cache: 'no-store' }).then(function (x) { return x.ok ? x.json() : null }).then(function (j) {
        if (!j || !j.ok) return; if (j.name) A.name = String(j.name); if (j.photo) A.photo = /^https?:/.test(j.photo) ? j.photo : base + j.photo; dress();
      }).catch(function () {});
    } catch (e) { /* the default look stays */ }
  }
  if (document.body) boot(); else document.addEventListener('DOMContentLoaded', boot);
})();
