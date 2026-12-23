// Checks Ten Stories' quizzes, which are written each night without anyone
// reading them first. `make test` runs checkQuizzes on every quiz. CI also runs
//
//   node tools/quizzes/check.mjs <old site/ten-stories> <new site/ten-stories> <changes>
//
// where <changes> is a file with the output of `git diff --name-status
// --no-renames`. A change to a quiz must change nothing else, so that a night's
// quiz, written from other people's web pages, can't bring anything with it.
//
// It can't tell whether an answer is true. docs/quiz-guide.md covers that.

import { readFileSync, readdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { addDays, ukDate } from '../../site/shared/day.js';
import { QUESTIONS } from '../../site/ten-stories/logic.js';

// Where a question's source may link to, subdomains included.
export const HOSTS = [
  'bbc.co.uk', 'bbc.com', 'theguardian.com', 'news.sky.com', 'itv.com', 'channel4.com', 'reuters.com', 'apnews.com',
  'independent.co.uk', 'standard.co.uk', 'metoffice.gov.uk', 'gov.uk', 'nasa.gov', 'esa.int', 'nhm.ac.uk', 'guinnessworldrecords.com',
  'eurogamer.net',
];
export const LIMITS = { question: 130, option: 40, fact: 190 };
const HEADLINES = [2, 5]; // the fewest and most questions on the day's major news
const FRESH = 14; // quizzes that mustn't share a story
const FOLDER = 'site/ten-stories/quizzes/';

const isText = (x, most) => typeof x === 'string' && x.length > 0 && x.length <= most && x === x.trim() && !/[\p{Cc}\p{Cf}<>]/u.test(x);
const keys = x => (x && typeof x === 'object' && !Array.isArray(x) ? Object.keys(x).sort().join() : '');
const plain = s => String(s).toLowerCase().replace(/[^\p{L}\p{N}£$%]+/gu, ' ').trim();

function checkSource(source) {
  if (keys(source) !== 'name,url' || !isText(source.name, 40)) return 'needs a source with a name and a url';
  let url;
  try { url = new URL(source.url); } catch { return `"${source.url}" is not a web address`; }
  if (url.protocol !== 'https:' || url.username || url.port) return `${source.url} must be a plain https address`;
  if (!HOSTS.some(h => url.hostname === h || url.hostname.endsWith(`.${h}`))) return `${url.hostname} is not one of the allowed sources`;
  return null;
}

/** Problems with one `quiz`; empty if none. */
export function checkQuiz(quiz) {
  if (keys(quiz) !== 'previous,questions' || !Array.isArray(quiz.questions)) return ['It should have "previous" and "questions", and nothing else.'];
  const problems = [];
  if (quiz.questions.length !== QUESTIONS) problems.push(`It has ${quiz.questions.length} questions, not ${QUESTIONS}.`);
  quiz.questions.forEach((q, i) => {
    const bad = text => problems.push(`Question ${i + 1} ${text}.`);
    if (keys(q) !== 'answer,fact,kind,question,source,wrong') return bad('should have kind, question, answer, wrong, fact and source, and nothing else');
    if (!['light', 'headline'].includes(q.kind)) bad('should be "light" or "headline"');
    if (!isText(q.question, LIMITS.question) || !q.question.endsWith('?')) bad(`should be a question of up to ${LIMITS.question} characters`);
    if (!isText(q.fact, LIMITS.fact)) bad(`needs a fact of up to ${LIMITS.fact} characters`);
    const options = [q.answer, ...(Array.isArray(q.wrong) ? q.wrong : [])];
    if (options.length !== 4 || !options.every(o => isText(o, LIMITS.option))) bad(`needs an answer and three wrong ones of up to ${LIMITS.option} characters`);
    else if (new Set(options.map(plain)).size !== 4) bad('has the same option twice');
    const source = checkSource(q.source);
    if (source) bad(source);
  });
  const headlines = quiz.questions.filter(q => q?.kind === 'headline').length;
  if (headlines < HEADLINES[0] || headlines > HEADLINES[1]) problems.push(`It has ${headlines} headline questions, not ${HEADLINES.join(' to ')}.`);
  return problems;
}

/** Problems with all the `quizzes`, each { day, quiz }, in order; empty if none. */
export function checkQuizzes(quizzes, launch) {
  const problems = [];
  if (quizzes[0]?.day !== launch) problems.push(`The first quiz should be for ${launch}.`);
  const asked = new Map(); // question to its day
  const used = new Map(); // story to the index of the last quiz with it
  quizzes.forEach(({ day, quiz }, i) => {
    const own = checkQuiz(quiz);
    problems.push(...own.map(p => `${day}: ${p}`));
    if (own.length) return;
    const previous = quizzes[i - 1]?.day ?? null;
    if (quiz.previous !== previous) problems.push(`${day}: "previous" should be ${JSON.stringify(previous)}, not ${JSON.stringify(quiz.previous)}.`);
    for (const { question, source } of quiz.questions) {
      const text = plain(question);
      if (asked.has(text)) problems.push(`${day}: "${question}" was also asked on ${asked.get(text)}.`);
      asked.set(text, day);
      const { hostname, pathname } = new URL(source.url);
      const story = hostname + pathname;
      if (used.has(story) && i - used.get(story) < FRESH) problems.push(`${day}: ${source.url} was used on ${quizzes[used.get(story)].day}.`);
      used.set(story, i);
    }
  });
  return problems;
}

/** Every quiz in the game's folder `dir`, as { day, quiz }, in order. Throws if a file isn't one. */
export function readQuizzes(dir) {
  return readdirSync(join(dir, 'quizzes')).sort().map(file => {
    const day = file.replace(/\.json$/, '');
    if (!/^\d{4}-\d{2}-\d{2}\.json$/.test(file) || addDays(day, 0) !== day) throw new Error(`${file} is not named after a day`);
    return { day, quiz: JSON.parse(readFileSync(join(dir, 'quizzes', file), 'utf8')) };
  });
}

/** Problems with `changes`, the lines of `git diff --name-status --no-renames`, made on `today`. */
export function checkChanges(changes, today) {
  const files = changes.filter(Boolean).map(line => line.split('\t'));
  const quizzes = files.filter(([, path]) => path.startsWith(FOLDER));
  if (!quizzes.length) return [];
  const problems = files.filter(f => !quizzes.includes(f)).map(([, path]) => `${path} can't change along with a quiz. Give it a pull request of its own.`);
  for (const [status, path] of quizzes) {
    const day = path.slice(FOLDER.length).replace(/\.json$/, '');
    if (status === 'D') problems.push(`The quiz for ${day} can't be removed.`);
    if (status === 'A' && day !== today && day !== addDays(today, 1)) problems.push(`A new quiz must be for today or tomorrow, not ${day}.`);
  }
  return problems;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const [oldDir, newDir, changes] = process.argv.slice(2);
  if (!changes) {
    console.error('Usage: node tools/quizzes/check.mjs <old game folder> <new game folder> <changes file>');
    process.exit(2);
  }
  const launch = async dir => (await import(pathToFileURL(resolve(dir, 'quizzes.js')).href)).TEN_STORIES_LAUNCH;
  const [before, after] = [await launch(oldDir), await launch(newDir)];
  const problems = checkChanges(readFileSync(changes, 'utf8').split('\n'), ukDate(new Date()));
  if (before !== after) problems.push(`TEN_STORIES_LAUNCH changed from ${before} to ${after}. It must never change.`);
  for (const p of problems) console.error(p);
  process.exit(problems.length ? 1 : 0);
}
