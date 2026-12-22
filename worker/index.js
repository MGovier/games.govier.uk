// The site's only server-side code. wrangler.jsonc runs it for /count/* and
// /stats/data alone; everything else is served as a static file without it.

import { count } from './count.js';
import { stats } from './stats.js';

export default {
  fetch(request, env, ctx) {
    const { pathname } = new URL(request.url);
    return pathname === '/stats/data' ? stats(request, env, ctx) : count(request, env);
  },
};
