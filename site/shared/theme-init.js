// Runs in <head> before the page paints, so the right theme shows at once.
// Sets <html class="light|dark"> and follows the device setting until the
// visitor picks a theme with the sun/moon button.
(function () {
  function pickTheme(stored, prefersDark) {
    if (stored === 'light' || stored === 'dark') return stored;
    return prefersDark ? 'dark' : 'light';
  }

  function stored() {
    try {
      return JSON.parse(localStorage.getItem('gg:v1:theme'));
    } catch (e) {
      return null;
    }
  }

  var query = window.matchMedia('(prefers-color-scheme: dark)');
  var root = document.documentElement;
  root.className = pickTheme(stored(), query.matches);
  query.addEventListener('change', function () {
    if (stored()) return;
    root.className = pickTheme(null, query.matches);
    document.dispatchEvent(new CustomEvent('themechange'));
  });
})();
