/* The claim binder always opens in the OPPOSITE theme of the app (owner, Dec 11: "to keep the distinction distinct").
   App light -> binder dark; app dark -> binder light. Follows a live theme switch (it reads the app's own .light class).
   Covers: the Claim binders screen (data-v binders / t_binder, #cbscr), the binder card (#cbind) with its claim tabs and documents (.btb),
   the binder sheet pulled down from a chat (#mbp), and the document viewers (.mdv in a chat, .btv on the card). */
(function () {
  'use strict';
  var LIGHT = '--bg:#F6F5F1;--cd:#FFFFFF;--cd2:#F2F0EA;--ln:#E2DFD6;--mu:#5F646D;--go:#9A6200;--gd:#E3C98C;--gr:#1E8E4E;color:#16181C;color-scheme:light';
  var DARK = '--bg:#0F1115;--cd:#1A1C21;--cd2:#20232A;--ln:#2A2E36;--mu:#A9AEB7;--go:#F5A524;--gd:#5A4512;--gr:#5BD48A;color:#FFFFFF;color-scheme:dark';
  var S = ['[data-v=binders]', '[data-v=t_binder]', '#cbscr', '#cbind', '#mbp', '.mdv', '.btv'];
  function scope(pre) { return S.map(function (s) { return pre + ' ' + s; }).join(','); }
  var css = document.createElement('style'); css.id = 'ctbtheme';
  css.textContent =
    /* html[data-ctbt] is set from the app's theme below, so overlays outside the phone frame (.btv) follow too */
    scope('html[data-ctbt=light]') + '{' + LIGHT + '}' + scope('html[data-ctbt=dark]') + '{' + DARK + '}' +
    'html[data-ctbt] [data-v=binders],html[data-ctbt] [data-v=t_binder],html[data-ctbt] [data-v=binders] .scr,html[data-ctbt] [data-v=t_binder] .scr,html[data-ctbt] #mbp,html[data-ctbt] .mdv{background:var(--bg)!important}' +
    'html[data-ctbt] #cbind,html[data-ctbt] #cbind .card{background:var(--cd)}' +
    'html[data-ctbt] #cbind input,html[data-ctbt] #cbind textarea,html[data-ctbt] #mbp input,html[data-ctbt] #mbp textarea{color:inherit}' +
    'html[data-ctbt] [data-v=binders] .top button.bk,html[data-ctbt] [data-v=t_binder] .top button.bk{background:var(--cd)!important;color:inherit!important;border-color:var(--ln)!important}html[data-ctbt] [data-v=binders] .top,html[data-ctbt] [data-v=t_binder] .top{color:inherit}' +
    'html[data-ctbt=light] .btv{background:rgba(246,245,241,.97);color:#16181C}html[data-ctbt=light] .btv .hd button,html[data-ctbt=light] .btv .ft button,html[data-ctbt=light] .btv .ft a{border-color:rgba(0,0,0,.25);color:#16181C}html[data-ctbt=light] .btv .bd pre{background:#fff;color:#16181C}' +
    'html[data-ctbt=dark] .btv{background:rgba(15,17,21,.96);color:#fff}';
  document.head.appendChild(css);
  function app() { return document.getElementById('app') || document.querySelector('.app'); }
  function sync() { var a = app(); if (!a) return; var appLight = a.classList.contains('light'); var want = appLight ? 'dark' : 'light'; if (document.documentElement.getAttribute('data-ctbt') !== want) document.documentElement.setAttribute('data-ctbt', want); }
  function watch() { var a = app(); if (!a) return setTimeout(watch, 300); sync(); new MutationObserver(sync).observe(a, { attributes: true, attributeFilter: ['class'] }); }
  watch();
})();
