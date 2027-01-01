// Ten Stories page: asks the questions against the clock, then shows the
// score and the stories behind them. The rules live in logic.js.

import {
  answer, ask, isDone, optionsFor, score, shareText, timeLeft, verdict, EXTRA_SECONDS, QUESTIONS, SECONDS,
} from './logic.js';
import { TEN_STORIES_LAUNCH, latestQuiz, loadQuiz, tenStoriesNumber } from './quizzes.js';
import { barFor, dayKey, dayState, editionOf, loadEdition, loadStats, saveDay, BARS } from './state.js';
import { createStore } from '../shared/storage.js';
import { chosenDay, ukDate, longDate, shortDate, msUntilNextUkMidnight } from '../shared/day.js';
import { watchForChanges } from '../shared/changes.js';
import { watchForNewDay } from '../shared/new-day.js';
import { initCalendar } from '../shared/calendar.js';
import { currentTheme, initThemeToggle } from '../shared/theme.js';
import { play, celebrate, initSky, motionOK } from '../shared/effects.js';

const store = createStore();
const today = ukDate(new Date());
const day = chosenDay(location.search, TEN_STORIES_LAUNCH, today); // the quiz's day, today's unless ?day= says otherwise
const n = tenStoriesNumber(day);

// Set if the quiz couldn't be loaded; the page then says so.
let failed = false;
const quiz = await loadQuiz(day).catch(() => { failed = true; return null; });
document.querySelector('.game').classList.remove('loading');
const edition = editionOf(quiz);
let game = loadEdition(store, n, edition);
let stale = false; // another tab has moved on, so this page must not save

const $ = id => document.getElementById(id);

function el(tag, className, text) {
  const e = document.createElement(tag);
  if (className) e.className = className;
  if (text != null) e.textContent = text;
  return e;
}

// ---------- messages ----------

function toast(text, ms = 1500) {
  const t = el('div', 'toast', text);
  $('toasts').append(t);
  if (motionOK()) t.animate([{ transform: 'scale(.6)', opacity: 0 }, { transform: 'scale(1.06)', opacity: 1 }, { transform: 'scale(1)' }], { duration: 260, easing: 'ease-out' });
  setTimeout(() => {
    const done = () => t.remove();
    if (!motionOK()) return done();
    t.animate([{ opacity: 1 }, { opacity: 0, transform: 'translateY(-8px)' }], { duration: 250 }).finished.then(done, done);
  }, ms);
}

function announce(text) {
  $('announce').textContent = text;
}

// ---------- playing ----------

const EXTRA_KEY = 'ten-stories:extra-time';
const HURRY = 5; // seconds left when the clock changes colour
let ticking;

function save() {
  if (!stale) saveDay(store, n, game, quiz.previous, ukDate(new Date()), edition);
}

function show(id) {
  for (const part of ['start', 'play', 'review', 'no-puzzle']) $(part).hidden = part !== id;
}

function showStart() {
  const done = game.answers.length;
  if (done) {
    $('lead').textContent = `You’ve answered ${done} of ${QUESTIONS}. Ready for the next one?`;
    $('begin').textContent = 'Carry on';
  } else if (edition === 2 && isDone(loadEdition(store, n, 1))) {
    $('lead').textContent = 'This quiz has ten new questions. Have another go, and your new score will replace your first one.';
  }
  show('start');
}

// A special quiz can have pictures, which are fetched while the start screen shows.
const pictureUrl = file => `/ten-stories/specials/pictures/${file}`;
const PATIENCE = 4000; // ms to wait for a picture before asking its question without it
const pictures = (quiz?.questions ?? []).map(q => {
  if (!q.image) return null;
  const img = new Image();
  img.src = pictureUrl(q.image.file);
  return img.decode().catch(() => {});
});

let waiting = false;

/** Show the next question once its picture is ready, as its clock starts straight away. */
async function askNext() {
  if (waiting) return;
  const picture = pictures[game.answers.length];
  if (picture) {
    waiting = true;
    await Promise.race([picture, new Promise(r => setTimeout(r, PATIENCE))]);
    waiting = false;
  }
  if (!stale) showQuestion();
}

function showPicture(image) {
  $('picture').hidden = !image;
  $('picture').alt = image?.alt ?? '';
  if (image) $('picture').src = pictureUrl(image.file);
  else $('picture').removeAttribute('src');
}

/** Put the next question on the page, and start its clock if it isn't already running. */
function showQuestion() {
  const i = game.answers.length;
  if (game.asked === null) {
    game = ask(game, Date.now(), $('extra').checked ? EXTRA_SECONDS : SECONDS);
    save();
  }
  $('progress').textContent = `Question ${i + 1} of ${QUESTIONS}`;
  $('question').textContent = quiz.questions[i].question;
  showPicture(quiz.questions[i].image);
  $('options').replaceChildren(...optionsFor(quiz, n, i).map(option => {
    const b = el('button', 'option');
    b.type = 'button';
    b.dataset.option = option;
    b.append(el('span', '', option));
    return b;
  }));
  $('after').hidden = true;
  show('play');
  scrollTo(0, 0);
  $('question').focus({ preventScroll: true });
  clearInterval(ticking);
  ticking = setInterval(tick, 100);
  tick();
}

function drawClock(ms) {
  const seconds = Math.ceil(ms / 1000);
  if ($('time').textContent !== String(seconds)) $('time').textContent = seconds;
  $('fuse').style.transform = `scaleX(${ms / (game.seconds * 1000)})`;
  $('play').classList.toggle('hurry', seconds <= HURRY);
}

function tick() {
  const ms = timeLeft(game, Date.now());
  drawClock(ms);
  if (ms === 0) choose(null);
}

function choose(option) {
  if (stale || game.asked === null) return;
  const now = Date.now();
  clearInterval(ticking);
  drawClock(timeLeft(game, now));
  const i = game.answers.length;
  game = answer(game, quiz, option, now);
  save(); // before anything moves, so leaving now loses nothing

  const { answer: right, fact } = quiz.questions[i];
  const chosen = game.answers[i];
  for (const b of $('options').children) {
    b.disabled = true;
    const mark = b.dataset.option === right ? ['correct', '✓', 'right answer'] : b.dataset.option === chosen ? ['absent', '✗', 'your answer'] : null;
    if (!mark) continue;
    b.classList.add(mark[0]);
    const tick = el('span', '', mark[1]);
    tick.setAttribute('aria-hidden', 'true');
    b.append(tick);
    b.setAttribute('aria-label', `${b.dataset.option}, ${mark[2]}`);
    play(b, currentTheme(), mark[0] === 'correct' ? 'win' : 'shake');
  }
  const outcome = game.correct[i] ? 'Correct!' : chosen === null ? 'Time’s up!' : 'Not quite.';
  $('outcome').textContent = outcome;
  $('fact').textContent = fact;
  announce(`${outcome} ${game.correct[i] ? '' : `The answer is: ${right}. `}${fact}`);
  $('next-question').textContent = isDone(game) ? 'See your score' : 'Next question';
  $('after').hidden = false;
  // The option chosen is disabled now, which drops its focus.
  $('next-question').focus({ preventScroll: true });
  $('after').scrollIntoView({ block: 'nearest', behavior: motionOK() ? 'smooth' : 'auto' });
}

function showReview() {
  $('review-title').textContent = `You scored ${score(game)} out of ${QUESTIONS}`;
  $('stories').replaceChildren(...quiz.questions.map((q, i) => {
    const li = el('li', 'story');
    const right = game.correct[i];
    const mark = el('span', `mark ${right ? 'correct' : 'absent'}`, right ? '✓' : '✗');
    mark.setAttribute('role', 'img');
    mark.setAttribute('aria-label', right ? 'Right' : 'Wrong');
    const about = el('div');
    about.append(el('h3', '', q.question));
    if (q.image) {
      const img = el('img', 'picture');
      img.src = pictureUrl(q.image.file);
      img.alt = q.image.alt;
      about.append(img, el('p', 'small', `Picture: ${q.image.credit}`));
    }
    about.append(el('p', '', q.answer));
    if (!right) about.append(el('p', 'yours', game.answers[i] === null ? 'You ran out of time' : `You said: ${game.answers[i]}`));
    about.append(el('p', 'small', q.fact));
    // A background question also has the news story it starts from.
    const links = [[`Read more at ${q.source.name}`, q.source]];
    if (q.story) links.push([`In the news at ${q.story.name}`, q.story]);
    for (const [text, { url }] of links) {
      const link = el('a', '', text);
      link.href = url;
      link.target = '_blank';
      link.rel = 'noopener';
      const line = el('p');
      line.append(link);
      about.append(line);
    }
    li.append(mark, about);
    return li;
  }));
  show('review');
  scrollTo(0, 0);
}

function finish() {
  showReview();
  if (score(game) >= 5) celebrate(document.querySelector('.fx'), currentTheme(), $('review-title'));
  toast(verdict(score(game), quiz.verdicts), 2000);
  setTimeout(showResults, motionOK() ? 1500 : 600);
}

$('begin').addEventListener('click', () => {
  store.set(EXTRA_KEY, $('extra').checked);
  askNext();
});
$('options').addEventListener('click', e => {
  const b = e.target.closest('.option');
  if (b && !b.disabled) choose(b.dataset.option);
});
$('next-question').addEventListener('click', () => (isDone(game) ? finish() : askNext()));

// The keys 1 to 4 pick an option.
document.addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey || $('play').hidden || document.querySelector('dialog[open]')) return;
  if (/^[1-4]$/.test(e.key)) $('options').children[e.key - 1]?.click();
});

// ---------- dialogs ----------

function openDialog(d) {
  if (d.open) return;
  d.showModal();
  d.scrollTop = 0; // some browsers keep the place from last time
}

/** The results after a game ends, unless the player has already opened something else. */
function showResults() {
  if (!document.querySelector('dialog[open]')) openResults();
}

for (const d of document.querySelectorAll('dialog')) {
  d.addEventListener('click', e => {
    if (e.target.closest('.panel-close, [data-close]')) return d.close();
    // Clicks on the dialog element itself land either on its padding or on
    // the backdrop; only the backdrop (outside its box) should close it.
    if (e.target !== d) return;
    const b = d.getBoundingClientRect();
    const outside = e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom;
    if (outside) d.close();
  });
}

$('help-open').addEventListener('click', () => openDialog($('help')));
$('stats-open').addEventListener('click', () => openResults());

const calendar = initCalendar({
  dialog: $('calendar'), path: '/ten-stories/', launch: TEN_STORIES_LAUNCH, shownDay: day, stateOf: k => dayState(store, k),
});
$('calendar-open').addEventListener('click', () => calendar.open());
$('results-calendar').addEventListener('click', () => {
  $('results').close();
  calendar.open();
});

let countdownTimer;

async function openResults() {
  // Which quiz is the latest decides whether the streak is still alive.
  const now = ukDate(new Date());
  const stats = loadStats(store, now, await latestQuiz(now).catch(() => null));
  const done = quiz && isDone(game);
  $('results-title').textContent = done ? verdict(score(game), quiz.verdicts) : 'Statistics';

  $('stat-played').textContent = stats.played;
  $('stat-average').textContent = stats.average === null ? '–' : Number(stats.average.toFixed(1));
  $('stat-current').textContent = stats.current;
  $('stat-best').textContent = stats.best;

  const dist = $('dist');
  dist.replaceChildren();
  const most = Math.max(1, ...stats.dist);
  stats.dist.forEach((count, i) => {
    const li = el('li');
    const bar = el('span', 'bar', count);
    bar.style.width = `${Math.max(8, (count / most) * 100)}%`;
    if (done && i === barFor(score(game))) bar.classList.add('today');
    li.append(el('span', '', BARS[i].label), bar);
    dist.append(li);
  });

  $('results-foot').hidden = !done;
  $('next').hidden = day !== today;
  $('results-calendar').hidden = day === today;
  $('copied').textContent = '';
  $('copy-fallback').hidden = true;
  clearInterval(countdownTimer);
  if (done && day === today) {
    const tick = () => {
      const ms = msUntilNextUkMidnight(new Date());
      const s = Math.max(0, Math.floor(ms / 1000));
      $('countdown').textContent = [s / 3600, (s % 3600) / 60, s % 60].map(v => String(Math.floor(v)).padStart(2, '0')).join(':');
    };
    tick();
    countdownTimer = setInterval(tick, 1000);
  }
  openDialog($('results'));
  if (motionOK()) {
    for (const [i, bar] of [...dist.querySelectorAll('.bar')].entries()) {
      bar.animate([{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], { duration: 500, delay: 80 * i, easing: 'cubic-bezier(.3,1.4,.5,1)', fill: 'backwards' });
    }
  }
}

$('results').addEventListener('close', () => clearInterval(countdownTimer));

$('copy').addEventListener('click', async () => {
  const text = shareText(n, game);
  try {
    if (!navigator.clipboard?.writeText) throw new Error('no clipboard');
    await navigator.clipboard.writeText(text);
    $('copied').textContent = 'Copied! Paste it anywhere.';
  } catch {
    const box = $('copy-text');
    box.value = text;
    $('copy-fallback').hidden = false;
    box.focus();
    box.select();
    box.setSelectionRange(0, text.length); // iOS Safari ignores select()
  }
});

// ---------- an out-of-date page ----------

// Set before the new-day watcher, whose move to the new quiz must win when the
// Back button brings back yesterday's page. Reloading can take a moment, so
// mark the page stale first or it could undo what the other tab did.
watchForChanges(dayKey(n, edition), () => { stale = true; location.reload(); });

// A past quiz stays open; today's page moves on to the new day's quiz.
if (day === today) watchForNewDay(day, () => location.replace(location.pathname));

// ---------- start ----------

initSky();
initThemeToggle(document.querySelector('.toggle'));
$('meta').textContent = `${quiz ? `#${n} · ` : ''}${shortDate(day)}`;
$('past').hidden = day === today;
if (quiz?.title) {
  $('title').textContent = quiz.title;
  $('lead').textContent = quiz.lead;
}
$('extra').checked = store.get(EXTRA_KEY, false) === true;

async function showNoQuiz() {
  show('no-puzzle');
  if (n < 1) {
    $('no-puzzle-title').textContent = 'Coming soon';
    $('no-puzzle-text').textContent = `Ten Stories starts on ${longDate(TEN_STORIES_LAUNCH)}.`;
  } else if (failed) {
    $('no-puzzle-title').textContent = 'The quiz didn’t load';
    $('no-puzzle-text').textContent = 'Check your connection, then try again.';
    $('retry').hidden = false;
    $('retry').addEventListener('click', () => location.reload());
  } else {
    if (day !== today) {
      $('no-puzzle-title').textContent = 'There was no quiz that day';
      $('no-puzzle-text').textContent = 'Pick another from the calendar.';
    }
    const latest = await latestQuiz(day).catch(() => null);
    if (!latest) return;
    $('latest').href = `/ten-stories/?day=${latest.day}`;
    $('latest').textContent = `Play ${longDate(latest.day)}’s quiz`;
    $('latest').hidden = false;
  }
}

if (!quiz) {
  showNoQuiz();
} else if (isDone(game)) {
  showReview();
  setTimeout(showResults, 350);
} else if (game.asked !== null) {
  showQuestion(); // its clock has been running since it was first shown
} else {
  showStart();
}
