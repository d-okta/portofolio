// Dijalankan sebelum render agar bahasa dan mode gerak tidak berkedip.
(function () {
  var d = document.documentElement;
  try { var l = localStorage.getItem('lang'); if (l === 'en' || l === 'id') d.lang = l; } catch (e) {}
  d.classList.add('js');
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) d.classList.add('motion');
  if (d.classList.contains('motion') && !location.hash && /^\/(index\.html)?$/.test(location.pathname)) {
    const navigation = performance.getEntriesByType('navigation')[0]?.type;
    try {
      if (navigation !== 'back_forward' && !sessionStorage.getItem('curtain') && (!sessionStorage.getItem('seen') || navigation === 'reload')) {
        d.classList.add('is-loading');
        if (navigation === 'reload') history.scrollRestoration = 'manual';
        setTimeout(function () {
          if (!d.classList.contains('lenis')) {
            d.classList.remove('is-loading', 'motion');
            history.scrollRestoration = 'auto';
          }
        }, 5000);
      }
    } catch {}
  }
})();
