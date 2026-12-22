// Animations and celebrations for both themes: Sketchbook (light) stamps,
// wobbles and showers paper scraps; Starlight (dark) shimmers, glows and
// sends up sparkles. With reduced motion, flips become quick fades and the
// decorative effects are skipped. Around a holiday, wins use its colours.

import { currentSeason } from './season.js';

const reduced = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');

export function motionOK() {
  return !reduced?.matches;
}

const rand = (a, b) => a + Math.random() * (b - a);

export const ANIM = {
  light: {
    type: () => [[{ transform: 'scale(1.45) rotate(-10deg)', opacity: 0 }, { transform: 'scale(1) rotate(0)', opacity: 1 }],
      { duration: 240, easing: 'cubic-bezier(.2,1.7,.4,1)' }],
    flipOut: i => [[{ transform: 'rotateX(0)' }, { transform: `rotateX(90deg) rotate(${i % 2 ? 4 : -4}deg)` }],
      { duration: 240, easing: 'ease-in' }],
    flipIn: i => [[{ transform: `rotateX(-90deg) rotate(${i % 2 ? -4 : 4}deg)` }, { transform: 'rotateX(0)' }],
      { duration: 260, easing: 'ease-out' }],
    win: i => [[{ transform: 'translateY(0) rotate(0)' }, { transform: `translateY(-18px) rotate(${i % 2 ? 8 : -8}deg)`, offset: 0.4 }, { transform: 'translateY(0) rotate(0)' }],
      { duration: 520, easing: 'ease-in-out', delay: i * 100 }],
    shake: () => [[
      { transform: 'translateX(0) rotate(0)' }, { transform: 'translateX(-6px) rotate(-1.5deg)' },
      { transform: 'translateX(6px) rotate(1.5deg)' }, { transform: 'translateX(-4px) rotate(-1deg)' },
      { transform: 'translateX(4px) rotate(1deg)' }, { transform: 'translateX(0) rotate(0)' },
    ], { duration: 400, easing: 'ease-in-out' }],
  },
  dark: {
    type: () => [[{ opacity: 0, filter: 'blur(6px) brightness(2)', transform: 'scale(.85)' }, { opacity: 1, filter: 'blur(0) brightness(1)', transform: 'scale(1)' }],
      { duration: 380, easing: 'ease-out' }],
    flipOut: () => [[{ transform: 'rotateY(0)', filter: 'brightness(1)' }, { transform: 'rotateY(90deg)', filter: 'brightness(2.2)' }],
      { duration: 240, easing: 'ease-in' }],
    flipIn: () => [[{ transform: 'rotateY(-90deg)', filter: 'brightness(2.2)' }, { transform: 'rotateY(0)', filter: 'brightness(1)' }],
      { duration: 260, easing: 'ease-out' }],
    win: i => [[{ transform: 'scale(1)', filter: 'brightness(1)' }, { transform: 'scale(1.14) translateY(-6px)', filter: 'brightness(1.5)', offset: 0.5 }, { transform: 'scale(1)', filter: 'brightness(1)' }],
      { duration: 900, easing: 'ease-in-out', delay: i * 100 }],
    shake: () => [[
      { transform: 'translateX(0)', filter: 'brightness(1)' }, { transform: 'translateX(-5px)', filter: 'brightness(.7)' },
      { transform: 'translateX(5px)', filter: 'brightness(.7)' }, { transform: 'translateX(-3px)', filter: 'brightness(.85)' },
      { transform: 'translateX(3px)', filter: 'brightness(.85)' }, { transform: 'translateX(0)', filter: 'brightness(1)' },
    ], { duration: 400, easing: 'ease-in-out' }],
  },
};

const GENTLE = {
  flipOut: () => [[{ opacity: 1 }, { opacity: 0.35 }], { duration: 75, easing: 'linear' }],
  flipIn: () => [[{ opacity: 0.35 }, { opacity: 1 }], { duration: 75, easing: 'linear' }],
};

/** [keyframes, options] for `name` in `theme`, or null when reduced motion skips it. */
export function anim(theme, name, i = 0) {
  if (!motionOK()) return GENTLE[name]?.(i) ?? null;
  return ANIM[theme][name](i);
}

/** Play `name` on `el`. Resolves when done (at once if skipped). */
export function play(el, theme, name, i = 0) {
  const a = anim(theme, name, i);
  if (!a || !el.animate) return Promise.resolve();
  return el.animate(a[0], a[1]).finished.catch(() => {});
}

function spawn(layer, styles) {
  const s = document.createElement('span');
  Object.assign(s.style, styles);
  layer.appendChild(s);
  return s;
}

/** One of the season's pictures, from season.css, among the scraps or sparkles. */
function spawnBit(layer, left, top) {
  const size = `${rand(18, 28)}px`;
  return spawn(layer, { left, top, width: size, height: size, background: 'var(--season-bit) center / contain no-repeat' });
}

function burst(s, keyframes, options) {
  s.animate(keyframes, { fill: 'forwards', ...options }).finished.then(() => s.remove(), () => s.remove());
}

/** A win celebration over `layer`, centred on `around` (an element inside it). */
export function celebrate(layer, theme, around = layer) {
  if (!motionOK()) return;
  const W = layer.clientWidth;
  const H = layer.clientHeight;
  const lr = layer.getBoundingClientRect();
  const ar = around.getBoundingClientRect();
  const cx = ar.left - lr.left + ar.width / 2;
  const cy = ar.top - lr.top + ar.height / 2;

  const season = currentSeason();

  if (theme === 'light') {
    const cols = season?.colours ?? ['#ff8a65', '#ffdb5c', '#4a9e42', '#7cc4f2', '#c79bf2', '#fffdf7'];
    for (let i = 0; i < 54; i++) {
      const col = cols[i % cols.length];
      const tri = i % 5 === 0;
      const s = season && i % 3 === 0 ? spawnBit(layer, `${rand(0, W)}px`, '-30px') : spawn(layer, tri
        ? { left: `${rand(0, W)}px`, top: '-20px', width: 0, height: 0, borderLeft: '7px solid transparent', borderRight: '7px solid transparent', borderBottom: `12px solid ${col}` }
        : { left: `${rand(0, W)}px`, top: '-20px', width: `${rand(8, 16)}px`, height: `${rand(6, 12)}px`, background: col, border: '1.8px solid #2b2b2b', borderRadius: i % 3 ? '2px' : '50%' });
      const sway = rand(-60, 60);
      burst(s, [
        { transform: 'translate(0,0) rotate(0)' },
        { transform: `translate(${sway}px, ${H * 0.5}px) rotate(${rand(200, 500)}deg)`, offset: 0.5 },
        { transform: `translate(${-sway}px, ${H + 40}px) rotate(${rand(500, 900)}deg)` },
      ], { duration: rand(2200, 3400), delay: rand(0, 500), easing: 'cubic-bezier(.3,.2,.6,1)' });
    }
    return;
  }

  const cols = season?.colours ?? ['#ffffff', '#ffd36e', '#a6b4ff', '#2fbf83', '#e3c6ff'];
  for (let i = 0; i < 40; i++) {
    const left = `${cx + rand(-170, 170)}px`;
    const top = `${cy + rand(-20, 80)}px`;
    const bit = season && i % 3 === 0;
    const s = bit ? spawnBit(layer, left, top) : spawn(layer, {
      left, top,
      color: cols[i % cols.length], fontSize: `${rand(10, 24)}px`, textShadow: '0 0 10px currentColor',
    });
    if (!bit) s.textContent = i % 4 ? '✦' : '·';
    burst(s, [
      { transform: 'translateY(0) scale(0)', opacity: 0 },
      { transform: 'translateY(-40px) scale(1.2)', opacity: 1, offset: 0.2 },
      { transform: 'translateY(-110px) scale(.6)', opacity: 0.9, offset: 0.7 },
      { transform: 'translateY(-180px) scale(0)', opacity: 0 },
    ], { duration: rand(1600, 2600), delay: rand(0, 600), easing: 'ease-out' });
  }
  const star = spawn(layer, {
    left: '-120px', top: `${Math.max(40, cy - 220)}px`, width: '120px', height: '2px',
    background: 'linear-gradient(90deg, transparent, #fff)', boxShadow: '0 0 8px #fff', borderRadius: '2px',
  });
  burst(star, [
    { transform: 'rotate(18deg) translateX(0)', opacity: 1 },
    { transform: `rotate(18deg) translateX(${W + 260}px)`, opacity: 0 },
  ], { duration: 1100, delay: 300, easing: 'ease-in' });
}

/** The homepage badge appearing on a finished game's card. */
export function popBadge(el, theme) {
  if (!motionOK() || !el.animate) return;
  el.animate([
    { transform: 'scale(0) rotate(-40deg)' }, { transform: 'scale(1.3) rotate(10deg)' }, { transform: 'scale(1) rotate(0)' },
  ], { duration: theme === 'light' ? 450 : 700, easing: 'ease-out' });
  const check = el.querySelector('.check');
  if (check) {
    check.animate([{ strokeDashoffset: 40 }, { strokeDashoffset: 0 }], { duration: 400, delay: 250, fill: 'backwards', easing: 'ease-out' });
  }
}

/**
 * Fill each .sky layer with twinkling stars (shown only in the dark theme) and
 * the bits that drift by around a holiday (shown only then, by season.css).
 */
export function initSky(root = document) {
  for (const sky of root.querySelectorAll('.sky')) {
    if (sky.childElementCount) continue;
    const moon = document.createElement('div');
    moon.className = 'moon';
    sky.appendChild(moon);
    for (let i = 0; i < 70; i++) {
      const d = document.createElement('div');
      d.className = 'twinkle';
      Object.assign(d.style, {
        left: `${rand(0, 100)}%`, top: `${rand(0, 100)}%`,
        animationDelay: `${rand(0, 3)}s`, animationDuration: `${rand(2, 5)}s`,
      });
      sky.appendChild(d);
    }
    for (let i = 0; i < 14; i++) {
      const d = document.createElement('div');
      d.className = 'drift';
      const time = rand(14, 26);
      d.style.setProperty('--at', `${rand(2, 94)}%`);
      d.style.setProperty('--size', `${rand(14, 26)}px`);
      d.style.setProperty('--time', `${time}s`);
      d.style.setProperty('--delay', `${-rand(0, time)}s`); // already under way
      sky.appendChild(d);
    }
  }
}
