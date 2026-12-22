// Counts games started and finished: site/shared/tally.js posts to
// /count/<game>/<event>, and this adds one to a total for the day.
//
// Only totals are kept. The IP address is used to limit how fast one address
// can add to them, and the user agent to tell phones from computers; neither is
// stored or logged. Everything outside /count/ is served as a static file
// without running this.

import { ukDate } from '../site/shared/day.js';

// The games' folders. tests/count.test.mjs checks them against site/games.js.
export const GAMES = ['five-letters', 'sorted', 'one-line', 'mini-crossword', 'ten-stories'];
const EVENTS = ['started', 'completed'];

const ADD = `INSERT INTO tally (day, game, event, device, country, total) VALUES (?, ?, ?, ?, ?, 1)
  ON CONFLICT (day, game, event, device, country) DO UPDATE SET total = total + 1`;

const reply = status => new Response(null, { status, headers: { 'Cache-Control': 'no-store' } });

/** 'mobile' for phones and tablets, or 'desktop'. An iPad may say it is a Mac, so can count as desktop. */
export const deviceOf = userAgent => (/Mobi|Android|iPhone|iPad/i.test(userAgent) ? 'mobile' : 'desktop');

const isBot = userAgent => !userAgent || /bot\b|crawl|spider|headless/i.test(userAgent);

export default {
  async fetch(request, env) {
    const { pathname, origin } = new URL(request.url);
    const [, root, game, event, ...rest] = pathname.split('/');
    if (root !== 'count' || rest.length || !GAMES.includes(game) || !EVENTS.includes(event)) return reply(404);
    if (request.method !== 'POST') return reply(405);
    if (request.headers.get('Origin') !== origin) return reply(403);

    const userAgent = request.headers.get('User-Agent') ?? '';
    if (isBot(userAgent)) return reply(204);
    const { success } = await env.LIMIT.limit({ key: request.headers.get('CF-Connecting-IP') ?? '' });
    if (!success) return reply(429);

    const country = /^[A-Z]{2}$/.test(request.cf?.country) ? request.cf.country : 'XX';
    await env.DB.prepare(ADD).bind(ukDate(new Date()), game, event, deviceOf(userAgent), country).run();
    return reply(204);
  },
};
