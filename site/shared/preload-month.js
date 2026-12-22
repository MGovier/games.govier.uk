// Runs in <head> to start loading the month of puzzles the page will need, so
// that it arrives with the game's code and not after it. `data-games` lists
// the games' folders. It is only a head start: if it is wrong or fails, the
// page still loads the right month itself.
(function () {
  var parts = {};
  new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/London', year: 'numeric', month: '2-digit', day: '2-digit' })
    .formatToParts(new Date()).forEach(function (p) { parts[p.type] = p.value; });
  var today = parts.year + '-' + parts.month + '-' + parts.day;
  var asked = new URLSearchParams(location.search).get('day');
  var day = /^\d{4}-\d{2}-\d{2}$/.test(asked) && asked < today ? asked : today;

  document.currentScript.dataset.games.split(' ').forEach(function (game) {
    var link = document.createElement('link');
    link.rel = 'modulepreload';
    link.href = '/' + game + '/puzzles/' + day.slice(0, 7) + '.js';
    document.head.append(link);
  });
})();
