// What each season adds beyond its artwork, which is in season.css: the
// homepage's greeting and the colours of a win. season-init.js picks the season.

export const SEASONS = {
  'new-year': { greeting: 'Happy New Year!', colours: ['#ffd36e', '#f4f1ff', '#a6b4ff', '#e3c6ff'] },
  valentines: { greeting: 'Happy Valentine’s Day!', colours: ['#f0567a', '#ff9db5', '#ffd6e0', '#fffdf7'] },
  easter: { greeting: 'Happy Easter!', colours: ['#ffe066', '#9fd8a4', '#c9b3f5', '#ffb8cf'] },
  halloween: { greeting: 'Happy Halloween!', colours: ['#ff9130', '#9a78e0', '#8fd05a', '#fffdf7'] },
  bonfire: { greeting: 'Remember, remember!', colours: ['#ff7a3d', '#ffd36e', '#ff5470', '#6fc3ff'] },
  christmas: { greeting: 'Merry Christmas!', colours: ['#e0483e', '#3f9e54', '#ffd36e', '#fffdf7'] },
};

/** Today's season, or undefined on an ordinary day. */
export function currentSeason() {
  return SEASONS[document.documentElement.dataset.season];
}
