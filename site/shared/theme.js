// The sun/moon button. The choice is remembered in this browser; switching
// brings the new theme down from the top where the browser supports view
// transitions.

import { createStore } from './storage.js';
import { motionOK } from './effects.js';

const store = createStore();

/** 'light' (Sketchbook) or 'dark' (Starlight). */
export function currentTheme() {
  return document.documentElement.classList.contains('dark') ? 'dark' : 'light';
}

/**
 * Give the iPhone status bar a theme's colour. Safari only looks at it again
 * when a fixed element comes or goes, so swap the strip it reads for a copy.
 * Without a theme, the copy keeps the colour it has.
 */
function colourStatusBar(theme) {
  for (const strip of document.querySelectorAll('.status-bar')) {
    const copy = strip.cloneNode(true);
    if (theme) copy.dataset.theme = theme;
    strip.replaceWith(copy);
  }
}

// An open dialog dims the page but not the status bar, so each has a strip of
// its own in the dimmed colour. Safari finds it when the dialog opens.
for (const dialog of document.querySelectorAll('dialog')) {
  const strip = document.createElement('div');
  strip.className = 'status-bar';
  strip.setAttribute('aria-hidden', 'true');
  dialog.append(strip);
}

// Leave a strip that already has the colour: swapping it while a transition
// plays makes Safari drop to the page's background colour, too dark for the sky.
document.addEventListener('themechange', () => {
  const theme = currentTheme();
  if (document.querySelector('.status-bar')?.dataset.theme !== theme) colourStatusBar(theme);
});

function label(button) {
  button.setAttribute('aria-label', currentTheme() === 'dark' ? 'Switch to light theme' : 'Switch to dark theme');
}

export function initThemeToggle(button) {
  label(button);
  document.addEventListener('themechange', () => label(button));
  button.addEventListener('click', () => {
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
    // Safari holds the status bar's colour while a transition plays, so change it
    // first. The second frame starts once Safari has the first.
    colourStatusBar(next);
    const play = () => {
      const root = document.documentElement;
      const transition = document.startViewTransition(() => {
        // Safari fills the area behind its toolbar with this colour, so hold the
        // old one until the new theme gets down there. The page covers the rest.
        root.style.backgroundColor = getComputedStyle(root).getPropertyValue('--page');
        root.dataset.switching = '';
        apply();
      });
      transition.finished.then(() => {
        root.style.backgroundColor = '';
        delete root.dataset.switching;
        colourStatusBar(); // in case Safari lost it
      }, () => {});
      transition.ready.then(() => {
        root.animate(
          { clipPath: ['inset(0 0 100% 0)', 'inset(0)'] },
          { duration: 700, easing: 'cubic-bezier(.4,0,.2,1)', pseudoElement: '::view-transition-new(root)' },
        );
      }, () => {}); // the browser skipped it; the theme still changes
    };
    requestAnimationFrame(() => requestAnimationFrame(play));
  });
}
