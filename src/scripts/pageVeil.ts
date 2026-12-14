// Opening a page "from inside" something (a dot on the landing page, a picture on the Projects page). Both do the same three things: build a window with
// the page already loading inside it, grow that window until it fills the screen, then keep it on top across the page change and fade it away once the
// new page has settled, so there is no flash and no second entrance. This file is the shared part; each caller supplies only its own motion.
import { navigate } from 'astro:transitions/client';

// The colour of the dark pages. Every page a dot or picture leads to is dark, so the window uses it even when it is opened from a light page.
const darkBackground = () => getComputedStyle(document.documentElement).getPropertyValue('--dark-bg').trim() || '#0d0d0d';

/** A full-screen window with the page at `href` loading inside it. It starts hidden; `loaded` resolves when the page has finished loading. */
export function createPageVeil(href: string, clip = 'circle(0px at 0px 0px)') {
  const bg = darkBackground();
  const veil = document.createElement('div');
  veil.className = 'dive-veil';
  veil.style.cssText = 'position:fixed;inset:0;z-index:60;pointer-events:none;overflow:hidden;visibility:hidden;background:' + bg + ';clip-path:' + clip;
  const frame = document.createElement('iframe');
  frame.src = href; frame.tabIndex = -1; frame.setAttribute('aria-hidden', 'true'); // left to scroll like a real page, so it has a scrollbar exactly when the real page will
  frame.style.cssText = 'position:absolute;left:0;top:0;width:' + innerWidth + 'px;height:' + innerHeight + 'px;border:0;pointer-events:none;background:' + bg;
  const loaded = new Promise<void>((resolve) => frame.addEventListener('load', () => resolve(), { once: true }));
  veil.appendChild(frame);
  document.body.appendChild(veil);
  return { veil, loaded };
}

/** Waits for the page to be ready, but never longer than `ms`. */
export const whenReady = (loaded: Promise<void>, ms = 700) => Promise.race([loaded, new Promise((resolve) => setTimeout(resolve, ms))]);

/** Moves the window out of the old page so it survives the page change, goes to `href`, and fades the window away once the new page has settled. */
export async function handOff(veil: HTMLElement, href: string, onDone?: () => void) {
  const done = () => { veil.remove(); document.documentElement.removeAttribute('data-astro-diving'); onDone?.(); };
  // The new page is already showing inside the window, so it must not "enter" again: its entrance animations are switched off for this arrival.
  document.addEventListener('astro:after-swap', () => document.documentElement.classList.add('dive-arrival'), { once: true });
  document.addEventListener('astro:page-load', () => {
    const settled = Promise.all([document.fonts.ready, new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))]);
    settled.then(() => setTimeout(() => veil.animate({ opacity: [1, 0] }, { duration: 450, easing: 'ease-out', fill: 'forwards' }).finished.then(done, done), 160));
  }, { once: true });
  setTimeout(done, 9000); // never leave it behind
  document.documentElement.appendChild(veil);
  try { await navigate(href); } catch { window.location.href = href; }
}
