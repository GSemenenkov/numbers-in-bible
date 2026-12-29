'use strict';
// Select the artwork before the first paint, including when opened via file://.
const siteTheme = (() => {
  const system = matchMedia('(prefers-color-scheme: light)');
  const key = 'numbers-site-theme';
  const valid = value => value === 'light' || value === 'dark';
  let choice = new URL(location.href).searchParams.get('theme');
  if (!valid(choice)) {
    try { choice = localStorage.getItem(key); } catch {}
  }
  function apply() {
    const mode = valid(choice) ? choice : system.matches ? 'light' : 'dark';
    const photo = 'assets/jerusalem-' + mode + '.webp';
    const root = document.documentElement;
    root.dataset.theme = mode;
    document.querySelector('meta[name=theme-color]').content = mode === 'light' ? '#fffaf0' : '#06101e';
    const panorama = document.getElementById('panorama');
    if (panorama) {
      panorama.href = photo;
      root.style.setProperty('--panorama', 'url(' + photo + ')');
    }
  }
  apply();
  system.addEventListener('change', () => {
    if (!valid(choice)) apply();
  });
  return {
    toggle() {
      choice = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light';
      try { localStorage.setItem(key, choice); } catch {}
      const url = new URL(location.href);
      if (url.searchParams.has('theme')) {
        url.searchParams.set('theme', choice);
        try { history.replaceState(null, '', url); } catch {}
      }
      apply();
    }
  };
})();
