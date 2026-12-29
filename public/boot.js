// Dijalankan sebelum render agar bahasa dan mode gerak tidak berkedip.
(function () {
  var d = document.documentElement;
  try { var l = localStorage.getItem('lang'); if (l === 'en' || l === 'id') d.lang = l; } catch (e) {}
  d.classList.add('js');
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) d.classList.add('motion');
  if (d.classList.contains('motion') && !location.hash && /^\/(index\.html)?$/.test(location.pathname)) {
    try {
      if (!sessionStorage.getItem('curtain') && !sessionStorage.getItem('seen')) {
        sessionStorage.setItem('seen', '1');
        d.classList.add('is-loading');
        setTimeout(function () {
          if (!d.classList.contains('lenis')) {
            d.classList.remove('is-loading', 'motion');
          }
        }, 5000);
      }
    } catch {}
  }
})();
