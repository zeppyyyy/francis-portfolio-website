// Opening a page by zooming into a picture. The picture zooms toward you, and a window grows out of the picture's own rectangle until it fills the
// whole screen; the page being opened is already loaded inside that window, so when it is full the screen already is the page. The window then
// stays on top across the page change and fades away once the real page has settled, so there is no flash and no second entrance.
// (The landing page's dots use the same hand-over; see GraphView.astro.)
import { navigate } from 'astro:transitions/client';

type Options = { href: string; from: HTMLElement; zoom?: HTMLElement; radius?: number };

let busy = false;

export async function zoomOpen({ href, from, zoom, radius = 14 }: Options) {
  if (busy) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced || !href.startsWith('/')) { navigate(href); return; }
  busy = true;

  const r = from.getBoundingClientRect();
  const bg = getComputedStyle(document.body).backgroundColor;
  const start = 'inset(' + r.top + 'px ' + (innerWidth - r.right) + 'px ' + (innerHeight - r.bottom) + 'px ' + r.left + 'px round ' + radius + 'px)';

  // the window, with the page already loading inside it
  const veil = document.createElement('div');
  veil.className = 'dive-veil';
  veil.style.cssText = 'position:fixed;inset:0;z-index:60;pointer-events:none;overflow:hidden;background:' + bg + ';clip-path:' + start;
  const frame = document.createElement('iframe');
  frame.src = href; frame.tabIndex = -1; frame.setAttribute('aria-hidden', 'true'); // left to scroll like a real page, so it has a scrollbar exactly when the real page will
  frame.style.cssText = 'position:absolute;left:0;top:0;width:' + innerWidth + 'px;height:' + innerHeight + 'px;border:0;background:' + bg + ';pointer-events:none';
  const loaded = new Promise<void>((res) => frame.addEventListener('load', () => res(), { once: true }));
  veil.appendChild(frame);
  veil.style.visibility = 'hidden';
  document.body.appendChild(veil);
  document.dispatchEvent(new CustomEvent('sidebar:preview', { detail: href })); // the sidebar's matching item lights up now
  await Promise.race([loaded, new Promise((res) => setTimeout(res, 700))]); // start once the page is ready (or after a moment)
  veil.style.visibility = 'visible';
  document.documentElement.setAttribute('data-astro-diving', '');

  const ease = 'cubic-bezier(0.65, 0, 0.35, 1)';
  const growth = veil.animate([{ clipPath: start }, { clipPath: 'inset(0px 0px 0px 0px round 0px)' }], { duration: 820, delay: 140, easing: ease, fill: 'forwards' });
  const rush = (zoom ?? from).animate([{ transform: 'scale(1)' }, { transform: 'scale(1.6)' }], { duration: 960, easing: 'cubic-bezier(0.5, 0, 0.9, 0.4)', fill: 'forwards' });

  const done = () => { veil.remove(); document.documentElement.removeAttribute('data-astro-diving'); busy = false; };
  document.addEventListener('astro:after-swap', () => document.documentElement.classList.add('dive-arrival'), { once: true });
  document.addEventListener('astro:page-load', () => {
    const settled = Promise.all([document.fonts.ready, new Promise((r2) => requestAnimationFrame(() => requestAnimationFrame(r2)))]);
    settled.then(() => setTimeout(() => veil.animate({ opacity: [1, 0] }, { duration: 450, easing: 'ease-out', fill: 'forwards' }).finished.then(done, done), 160));
  }, { once: true });
  setTimeout(done, 9000); // never leave it behind

  try {
    await Promise.all([growth.finished, rush.finished]);
    document.documentElement.appendChild(veil); // out of this page, so it survives the page change
    await navigate(href);
  } catch { window.location.href = href; }
}
