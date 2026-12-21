/* Live Learning — theme toggle (loaded in <head> so there is no flash) */
(function () {
  'use strict';
  var root = document.documentElement;
  try {
    var saved = localStorage.getItem('ll-theme');
    if (saved) root.setAttribute('data-theme', saved);
  } catch (e) { /* storage unavailable: follow the OS theme */ }

  document.addEventListener('DOMContentLoaded', function () {
    var btn = document.getElementById('theme-btn');
    if (!btn) return;
    btn.addEventListener('click', function () {
      var current = root.getAttribute('data-theme');
      var isDark = current ? current === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
      var next = isDark ? 'light' : 'dark';
      root.setAttribute('data-theme', next);
      try { localStorage.setItem('ll-theme', next); } catch (e) { /* ignore */ }
    });
  });
})();
