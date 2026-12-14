// Opening a page by zooming into a picture. The picture zooms toward you, and a window grows out of the picture's own rectangle until it fills the
// whole screen; the page being opened is already loaded inside that window, so when it is full the screen already is the page. (The landing page's
// dots open pages the same way; see GraphView.astro. The shared window and hand-over live in pageVeil.ts.)
import { navigate } from 'astro:transitions/client';
import { createPageVeil, handOff, whenReady } from './pageVeil';

type Options = { href: string; from: HTMLElement; zoom?: HTMLElement; radius?: number };

let busy = false;

export async function zoomOpen({ href, from, zoom, radius = 14 }: Options) {
  if (busy) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !href.startsWith('/')) { navigate(href); return; }
  busy = true;

  const r = from.getBoundingClientRect();
  const start = 'inset(' + r.top + 'px ' + (innerWidth - r.right) + 'px ' + (innerHeight - r.bottom) + 'px ' + r.left + 'px round ' + radius + 'px)';
  const { veil, loaded } = createPageVeil(href, start);
  document.dispatchEvent(new CustomEvent('sidebar:preview', { detail: href })); // the sidebar's matching item lights up now
  await whenReady(loaded);
  veil.style.visibility = 'visible';
  document.documentElement.setAttribute('data-astro-diving', '');

  const ease = 'cubic-bezier(0.65, 0, 0.35, 1)';
  const growth = veil.animate([{ clipPath: start }, { clipPath: 'inset(0px 0px 0px 0px round 0px)' }], { duration: 820, delay: 140, easing: ease, fill: 'forwards' });
  const rush = (zoom ?? from).animate([{ transform: 'scale(1)' }, { transform: 'scale(1.6)' }], { duration: 960, easing: 'cubic-bezier(0.5, 0, 0.9, 0.4)', fill: 'forwards' });
  await Promise.all([growth.finished, rush.finished]);
  await handOff(veil, href, () => { busy = false; });
}
