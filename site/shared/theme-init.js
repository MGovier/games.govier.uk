// Runs in <head> before the page paints, so the right theme shows at once.
// Sets <html class="light|dark"> and follows the device setting until the
// visitor picks a theme with the sun/moon button. Also catches up with a theme
// picked in another tab, or on a later page before the Back button.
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

  function update() {
    var theme = pickTheme(stored(), query.matches);
    if (root.className === theme) return;
    root.className = theme;
    document.dispatchEvent(new CustomEvent('themechange'));
  }
  query.addEventListener('change', update);
  window.addEventListener('pageshow', function (e) { if (e.persisted) update(); });
  window.addEventListener('storage', function (e) {
    // A null key means everything was cleared.
    if (e.key === null || e.key === 'gg:v1:theme') update();
  });
})();
