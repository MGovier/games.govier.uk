// The theme to show: a stored choice if there is one, else the device setting.
// theme-init.js carries a copy of this function (a classic script cannot
// import); tests/theme.test.mjs checks the two stay the same.
export function pickTheme(stored, prefersDark) {
  if (stored === 'light' || stored === 'dark') return stored;
  return prefersDark ? 'dark' : 'light';
}
