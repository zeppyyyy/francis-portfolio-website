// Count numbers up from 0 once, when they scroll into view. Shared by the About and Leadership pages.
// Markup: <span data-count="700" data-suffix="+" data-count-group="leadership">700+</span>. The final text stays in the HTML,
// so reduced motion, no-JS, and search engines all see the real number.
// A number with a data-count-group counts only when you ENTER that section (first load, or arriving from another
// section). Moving inside it (list -> detail page -> back) shows the final numbers without counting again.
let lastGroup: string | null = null;

function countUp() {
  const pageGroup = document.querySelector<HTMLElement>('[data-count-group]')?.dataset.countGroup ?? null;
  const stayingInSection = pageGroup !== null && pageGroup === lastGroup;
  lastGroup = pageGroup;
  if (stayingInSection || matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) {
    document.querySelectorAll<HTMLElement>('[data-count]').forEach((el) => (el.dataset.counted = '1')); // keep final text
    return;
  }
  const decimals = (v: string) => (v.split('.')[1] ?? '').length;
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      io.unobserve(e.target);
      const el = e.target as HTMLElement;
      const end = Number(el.dataset.count), d = decimals(el.dataset.count!), suffix = el.dataset.suffix ?? '', t0 = performance.now();
      const tick = (now: number) => {
        const p = Math.min((now - t0) / 1000, 1);
        el.textContent = (end * (1 - Math.pow(1 - p, 3))).toFixed(d) + suffix; // ease-out
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
  }, { threshold: 0.6 });
  document.querySelectorAll<HTMLElement>('[data-count]:not([data-counted])').forEach((el) => {
    el.dataset.counted = '1';
    el.textContent = (0).toFixed(decimals(el.dataset.count!)) + (el.dataset.suffix ?? '');
    io.observe(el);
  });
}
countUp();
document.addEventListener('astro:page-load', countUp);
