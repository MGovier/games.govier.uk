// Runs in <head> before the page paints, to dress the site up for the day
// before, the day of and the day after a UK holiday. Sets
// <html data-season="…">, which season.css and season.js go by, and keeps it
// right if the page is open when the UK day changes. Add ?season=halloween
// (or another name) to an address to preview a season on that page.
(function () {
  var DAYS = {
    'new-year': ['12-31', '01-01', '01-02'],
    valentines: ['02-13', '02-14', '02-15'],
    halloween: ['10-30', '10-31', '11-01'],
    bonfire: ['11-04', '11-05', '11-06'],
    christmas: ['12-24', '12-25', '12-26'],
  };

  /** Easter Sunday in `y`, as UTC milliseconds (the anonymous Gregorian algorithm). */
  function easterSunday(y) {
    var a = y % 19;
    var b = Math.floor(y / 100);
    var c = y % 100;
    var g = Math.floor((8 * b + 13) / 25);
    var h = (19 * a + b - Math.floor(b / 4) - g + 15) % 30;
    var l = (32 + 2 * (b % 4) + 2 * Math.floor(c / 4) - h - (c % 4)) % 7;
    var m = Math.floor((a + 11 * h + 22 * l) / 451);
    var n = h + l - 7 * m + 114;
    return Date.UTC(y, Math.floor(n / 31) - 1, (n % 31) + 1);
  }

  function seasonOn(y, m, d) {
    for (var name in DAYS) if (DAYS[name].indexOf(m + '-' + d) >= 0) return name;
    return Math.abs(Date.UTC(y, m - 1, d) - easterSunday(+y)) <= 86400000 ? 'easter' : '';
  }

  var format = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/London', year: 'numeric', month: '2-digit', day: '2-digit' });
  var asked = new URLSearchParams(location.search).get('season');
  var preview = asked === 'easter' || Object.keys(DAYS).indexOf(asked) >= 0 ? asked : '';
  var root = document.documentElement;

  function update() {
    var p = {};
    format.formatToParts(new Date()).forEach(function (x) { p[x.type] = x.value; });
    var season = preview || seasonOn(p.year, p.month, p.day);
    if ((root.dataset.season || '') === season) return;
    if (season) root.dataset.season = season;
    else delete root.dataset.season;
    document.dispatchEvent(new CustomEvent('seasonchange'));
  }

  update();
  setInterval(update, 60000);
  document.addEventListener('visibilitychange', update);
  window.addEventListener('pageshow', update);
})();
