import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createStore } from '../site/shared/storage.js';
import { siteStreak } from '../site/shared/streak.js';
import { addDays } from '../site/shared/day.js';
import * as L from '../site/ten-stories/logic.js';
import { TEN_STORIES_LAUNCH as LAUNCH, SPECIALS, dayOf, latestQuiz, loadQuiz, quizFor } from '../site/ten-stories/quizzes.js';
import { barFor, dayKey, dayState, homeStatus, loadDay, loadStats, saveDay } from '../site/ten-stories/state.js';
import { checkChanges, checkQuiz, checkQuizzes, checkSpecial, readQuizzes } from '../tools/quizzes/check.mjs';
import { fileURLToPath } from 'node:url';

const QUIZZES = readQuizzes(fileURLToPath(new URL('../site/ten-stories', import.meta.url)));
const QUIZ = QUIZZES[0].quiz;
const store = () => createStore({ data: new Map(), getItem(k) { return this.data.get(k) ?? null; }, setItem(k, v) { this.data.set(k, v); } });

/** A game with `right` right answers and the rest wrong, stopping after `count`. */
function play(right, count = 10) {
  let game = L.newGame();
  for (let i = 0; i < count; i++) {
    const { answer, wrong } = QUIZ.questions[i];
    game = L.answer(L.ask(game, 1000), QUIZ, i < right ? answer : wrong[0], 2000);
  }
  return game;
}

test('every quiz is well formed', () => {
  assert.deepEqual(checkQuizzes(QUIZZES, LAUNCH), []);
});

test('the special quizzes are the ones the page looks for', () => {
  assert.deepEqual(QUIZZES.filter(q => q.pictures).map(q => q.day), SPECIALS);
});

// ---- rules ----

test('options are shuffled the same way every time, and not always alike', () => {
  const places = new Set();
  for (let n = 1; n <= 20; n++) {
    for (let i = 0; i < 10; i++) {
      const options = L.optionsFor(QUIZ, n, i);
      assert.deepEqual(options, L.optionsFor(QUIZ, n, i));
      assert.deepEqual([...options].sort(), [QUIZ.questions[i].answer, ...QUIZ.questions[i].wrong].sort());
      places.add(options.indexOf(QUIZ.questions[i].answer));
    }
  }
  assert.equal(places.size, 4);
});

test('a question is right, wrong or out of time', () => {
  const asked = L.ask(L.newGame(), 1000);
  const { answer, wrong } = QUIZ.questions[0];
  assert.deepEqual(L.answer(asked, QUIZ, answer, 15999).correct, [true]);
  assert.deepEqual(L.answer(asked, QUIZ, wrong[0], 2000).correct, [false]);
  const late = L.answer(asked, QUIZ, answer, 16000);
  assert.deepEqual([late.answers, late.correct, late.asked], [[null], [false], null]);
  assert.equal(L.answer(late, QUIZ, answer, 16001), late, 'nothing is being asked');
});

test('the clock runs on through a reload, and asking again does not restart it', () => {
  const game = L.validGame(JSON.parse(JSON.stringify(L.ask(L.newGame(), 1000))));
  assert.equal(L.timeLeft(L.ask(game, 9000), 9000), 7000);
  assert.equal(L.timeLeft(game, 99999), 0);
  assert.equal(L.timeLeft(game, 0), 15000, 'a clock put back gives no more than the full time');
  assert.equal(L.timeLeft(L.ask(L.newGame(), 0, L.EXTRA_SECONDS), 10000), 20000);
});

test('a bad record starts afresh', () => {
  for (const bad of [null, 'x', { answers: 3 }, { answers: ['a'], correct: [] }, { answers: ['a'], correct: ['yes'] }, { answers: Array(11).fill('a'), correct: Array(11).fill(true) }]) {
    assert.deepEqual(L.validGame(bad), L.newGame());
  }
});

test('the result to share', () => {
  let game = play(8, 9);
  game = L.answer(L.ask(game, 0), QUIZ, 'late', 60000);
  assert.equal(L.shareText(3, game), 'Ten Stories #3 · 8/10\n🟩🟩🟩🟩🟩🟩🟩🟩🟥⏰\ngames.govier.uk');
});

// ---- loading ----

test('a day without a quiz is null, and a failure can be tried again', async () => {
  const day = k => addDays(LAUNCH, k);
  const get = async url => (url.includes(day(50)) ? { ok: true, status: 200, json: async () => QUIZ } : { ok: false, status: 404 });
  await assert.rejects(loadQuiz(day(50), async () => ({ ok: false, status: 503 })), /503/);
  await assert.rejects(loadQuiz(day(50), async () => { throw new Error('offline'); }), /offline/);
  assert.equal(quizFor(day(50)), undefined);
  assert.deepEqual(await latestQuiz(day(52), get), { day: day(50), quiz: QUIZ });
  assert.equal(quizFor(day(52)), null);
  assert.equal(await latestQuiz(day(70), get), null);
  assert.equal(await loadQuiz(day(-1), () => assert.fail('before the first')), null);
});

test('a special quiz takes the place of the news, and names itself on the homepage', async () => {
  const [day] = SPECIALS;
  const { quiz } = QUIZZES.find(q => q.day === day);
  await loadQuiz(day, async url => {
    assert.equal(url, `/ten-stories/specials/${day}.json`);
    return { ok: true, status: 200, json: async () => quiz };
  });
  assert.deepEqual(homeStatus(store(), day), { state: 'unplayed', label: 'Play today →', marks: [], blurb: quiz.title });
  assert.equal(L.verdict(10, quiz.verdicts), quiz.verdicts[0]);
  assert.equal(L.verdict(0, quiz.verdicts), quiz.verdicts[4]);
  assert.equal(L.verdict(10), 'Front-page stuff!');
});

// ---- progress ----

test('a finished quiz is kept, and counts for the site streak on its own day', () => {
  const s = store();
  saveDay(s, 1, play(3, 4), null, LAUNCH);
  assert.equal(dayState(s, 1), 'playing');
  assert.equal(siteStreak(s, LAUNCH), 0);
  saveDay(s, 1, play(7), null, LAUNCH);
  saveDay(s, 1, play(10), null, LAUNCH);
  assert.equal(L.score(loadDay(s, 1)), 7);
  assert.equal(dayState(s, 1), 'won');
  assert.equal(siteStreak(s, LAUNCH), 1);
  assert.equal(dayState(s, 0), 'none');
});

test('the streak passes over a day with no quiz, but not one that was missed', () => {
  const s = store();
  const latest = (n, previous) => ({ day: dayOf(n), quiz: { previous } });
  const finish = (n, previous, on = n) => saveDay(s, n, play(6), previous, dayOf(on));
  const streak = (n, l) => { const { current, best } = loadStats(s, dayOf(n), l); return [current, best]; };
  finish(1, null);
  finish(2, dayOf(1));
  assert.deepEqual(streak(3, latest(3, dayOf(2))), [2, 2], 'today is still to play');
  assert.deepEqual(streak(3, latest(2, dayOf(1))), [2, 2], 'there is none today');
  finish(4, dayOf(2)); // day 3 had no quiz
  assert.deepEqual(streak(4, latest(4, dayOf(2))), [3, 3]);
  assert.deepEqual(streak(6, latest(5, dayOf(4))), [0, 3], 'day 5 was missed, and day 6 has none');
  finish(5, dayOf(4), 6); // caught up late
  finish(6, dayOf(5));
  assert.deepEqual(streak(6, latest(6, dayOf(5))), [1, 3]);
  assert.deepEqual(streak(7, null), [1, 3], 'the latest could not be loaded');
});

test('a second edition can be played by those who finished the first, without losing it', () => {
  const s = store();
  const today = dayOf(60); // no other test loads this quiz
  const at = (right, count, edition, on = today) => saveDay(s, 60, play(right, count), dayOf(59), on, edition);
  const latest = { day: today, quiz: { previous: dayOf(59) } };
  const now = () => { const { played, average, current } = loadStats(s, today, latest); return [played, average, current]; };
  at(3, 10, 1);
  at(9, 4, 2);
  assert.equal(dayState(s, 60), 'won');
  assert.deepEqual(now(), [1, 3, 1], 'the first counts until the second is finished');
  at(9, 10, 2, dayOf(61));
  assert.deepEqual(now(), [1, 9, 1], 'it counts once, and keeps the streak even if finished later');
  at(1, 10, 2);
  assert.equal(L.score(loadDay(s, 60)), 9);

  const fresh = store();
  saveDay(fresh, 60, play(1, 2), dayOf(59), today, 2);
  assert.equal(dayState(fresh, 60), 'playing');
  saveDay(fresh, 60, play(6), dayOf(59), today, 2);
  assert.equal(L.score(loadDay(fresh, 60)), 6);
});

test('the homepage offers a second edition', async () => {
  const day = dayOf(90);
  const s = store();
  await loadQuiz(day, async () => ({ ok: true, status: 200, json: async () => ({ ...QUIZ, edition: 2 }) }));
  assert.equal(homeStatus(s, day).label, 'Play today →');
  saveDay(s, 90, play(4), null, day);
  assert.deepEqual(homeStatus(s, day), { state: 'unplayed', label: 'Try the new questions →', marks: [] });
  saveDay(s, 90, play(8), null, day, 2);
  assert.equal(homeStatus(s, day).label, '8 out of 10');
  assert.deepEqual(checkQuiz({ ...QUIZ, edition: 2 }), []);
  assert.match(checkQuiz({ ...QUIZ, edition: 3 }).join(), /nothing else/);
});

test('the average and the chart of scores', () => {
  const s = store();
  assert.equal(loadStats(s, LAUNCH, null).average, null);
  saveDay(s, 1, play(2), null, dayOf(3));
  saveDay(s, 2, play(9), dayOf(1), dayOf(3));
  const { played, average, dist } = loadStats(s, dayOf(3), null);
  assert.deepEqual([played, average, dist], [2, 5.5, [1, 0, 0, 0, 1]]);
  assert.deepEqual([0, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(barFor), [0, 0, 1, 1, 2, 2, 3, 3, 4, 4]);
});

test('the homepage card', () => {
  const s = store();
  assert.equal(homeStatus(s, addDays(LAUNCH, -1)).label, 'Starts Tuesday 22 December');
  assert.equal(homeStatus(s, LAUNCH).label, 'Play today →');
  saveDay(s, 1, L.ask(L.newGame(), 5), null, LAUNCH);
  assert.equal(homeStatus(s, LAUNCH).label, 'In progress');
  saveDay(s, 1, play(7), null, LAUNCH);
  assert.deepEqual(homeStatus(s, LAUNCH), { state: 'won', label: '7 out of 10', marks: [['correct', 'correct', 'correct', '', '']] });
  assert.equal(homeStatus(s, addDays(LAUNCH, 52)).label, 'No new quiz today', 'found missing by the test above');
  assert.equal(s.get(dayKey(2), null), null);
});

// ---- checking what the nightly job writes ----

const changed = (i, more) => {
  const quiz = structuredClone(QUIZ);
  Object.assign(quiz.questions[i], more);
  return quiz;
};

test('a badly made quiz is refused', () => {
  const refuse = (quiz, pattern) => assert.match(checkQuiz(quiz).join(), pattern);
  const link = url => ({ source: { name: 'News', url } });
  refuse({ ...QUIZ, extra: 1 }, /nothing else/);
  refuse({ ...QUIZ, questions: QUIZ.questions.slice(1) }, /9 questions/);
  refuse({ ...QUIZ, questions: QUIZ.questions.map(q => ({ ...q, kind: 'light' })) }, /0 headline/);
  refuse(changed(0, { question: 'Not a question.' }), /Question 1 should be a question/);
  refuse(changed(0, { fact: '<b>Hi</b>' }), /needs a fact/);
  refuse(changed(0, { wrong: ['a', 'b'] }), /three wrong/);
  refuse(changed(0, { wrong: ['SEVEN  reindeer', 'b', 'c'] }), /same option/);
  refuse(changed(2, link('https://bbc.co.uk.example.com/news')), /not one of the allowed/);
  refuse(changed(2, link('http://www.bbc.co.uk/news')), /plain https/);
  refuse(changed(2, link('javascript:alert(1)')), /plain https/);
  assert.deepEqual(checkQuiz(changed(2, { wrong: ['£1', '1%', '1'] })), []);
});

test('a background question can cite a reference page, with its news story', () => {
  const wiki = { name: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/James_Blunt' };
  const news = { name: 'BBC News', url: 'https://www.bbc.co.uk/news/articles/example' };
  const i = QUIZ.questions.findIndex(q => q.kind === 'light');
  const check = more => checkQuiz(changed(i, more)).join();
  assert.equal(check({ kind: 'background' }), '', 'the story can be the source');
  assert.equal(check({ kind: 'background', source: wiki, story: news }), '');
  assert.match(check({ kind: 'background', source: wiki }), /not one of the allowed/);
  assert.match(check({ kind: 'background', story: wiki }), /not one of the allowed/);
  assert.match(check({ kind: 'background', story: { name: 'BBC News' } }), /needs a story/);
  assert.match(check({ source: wiki, story: news }), /nothing else/);
  assert.match(check({ source: wiki }), /not one of the allowed/);

  const first = { day: LAUNCH, quiz: { ...changed(i, { kind: 'background', source: wiki, story: news }), previous: null } };
  const again = { day: dayOf(2), quiz: { ...first.quiz, previous: LAUNCH } };
  const problems = checkQuizzes([first, again], LAUNCH).join('\n');
  assert.ok([wiki, news].every(({ url }) => problems.includes(`${url} was used on ${LAUNCH}`)));
});

test('a badly made special quiz is refused', () => {
  const { quiz, pictures } = QUIZZES.find(q => q.pictures);
  const i = quiz.questions.findIndex(q => q.image);
  const refuse = (change, pattern) => {
    const bad = structuredClone(quiz);
    change(bad, bad.questions[i]);
    assert.match(checkSpecial(bad, pictures).join(), pattern);
  };
  assert.deepEqual(checkSpecial(quiz, pictures), []);
  refuse(b => { delete b.title; }, /nothing else/);
  refuse(b => { b.verdicts.pop(); }, /five verdicts/);
  refuse((b, q) => { q.kind = 'light'; }, /nothing else/);
  refuse((b, q) => { q.source.url = 'http://example.com/'; }, /plain https/);
  refuse((b, q) => { delete q.image.credit; }, /a credit/);
  refuse((b, q) => { q.image.file = '../../../og.jpg'; }, /no picture/);
  refuse((b, q) => { q.image.file = 'missing.jpg'; }, /no picture/);
  refuse((b, q) => { q.image.alt = `A still from ${q.answer}.`; }, /gives its answer away/);
  assert.match(checkQuiz(quiz).join(), /nothing else/, 'the nightly quiz can have no pictures');
});

test('quizzes must follow on, and not repeat a question or story', () => {
  const second = { day: dayOf(3), quiz: { ...QUIZ, previous: dayOf(2) } };
  const problems = checkQuizzes([QUIZZES[0], second], LAUNCH).join('\n');
  assert.match(problems, /"previous" should be "2026-12-22", not "2026-12-23"/);
  assert.match(problems, /was also asked on 2026-12-22/);
  assert.match(problems, /was used on 2026-12-22/);
});

test('a quiz changes nothing but itself', () => {
  const quiz = (status, day) => `${status}\tsite/ten-stories/quizzes/${day}.json`;
  const check = (...lines) => checkChanges([...lines, ''], '2026-12-31');
  assert.deepEqual(check('M\tsite/home.js', 'A\tREADME.md'), []);
  assert.deepEqual(check(quiz('A', '2027-01-01')), []);
  assert.deepEqual(check(quiz('A', '2026-12-31'), quiz('M', '2026-12-25')), []);
  assert.match(check(quiz('A', '2027-01-01'), 'M\t.github/workflows/site.yml').join(), /site\.yml can't change along with a quiz/);
  assert.match(check(quiz('A', '2027-01-02')).join(), /today or tomorrow/);
  assert.match(check(quiz('A', '2026-12-30')).join(), /today or tomorrow/);
  assert.match(check(quiz('D', '2026-12-25')).join(), /can't be removed/);
});
