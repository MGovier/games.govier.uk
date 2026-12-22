// The sun/moon button. The choice is remembered in this browser; switching
// plays a circle that spreads from the button where the browser supports
// view transitions.

import { createStore } from './storage.js';
import { motionOK } from './effects.js';

const store = createStore();

/** 'light' (Sketchbook) or 'dark' (Starlight). */
export function currentTheme() {
  return document.documentElement.classList.contains('dark') ? 'dark' : 'light';
}

function label(button) {
  button.setAttribute('aria-label', currentTheme() === 'dark' ? 'Switch to light theme' : 'Switch to dark theme');
}

export function initThemeToggle(button) {
  label(button);
  document.addEventListener('themechange', () => label(button));
  button.addEventListener('click', e => {
    const next = currentTheme() === 'dark' ? 'light' : 'dark';
    const apply = () => {
      document.documentElement.className = next;
      store.set('theme', next);
      document.dispatchEvent(new CustomEvent('themechange'));
    };
    if (motionOK()) {
      button.querySelector('.toggle-icons')?.animate(
        [{ transform: 'rotate(0)' }, { transform: 'rotate(360deg)' }],
        { duration: 600, easing: 'cubic-bezier(.3,1.6,.5,1)' },
      );
    }
    if (!document.startViewTransition || !motionOK()) return apply();
    const rect = button.getBoundingClientRect();
    const x = e.clientX || rect.left + rect.width / 2;
    const y = e.clientY || rect.top + rect.height / 2;
    const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    document.startViewTransition(apply).ready.then(() => {
      document.documentElement.animate(
        { clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
        { duration: 700, easing: 'cubic-bezier(.6,0,.3,1)', pseudoElement: '::view-transition-new(root)' },
      );
    }, () => {}); // the browser skipped it; the theme still changes
  });
}
