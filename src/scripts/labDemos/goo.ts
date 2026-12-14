// Lab demo: a goo-filter sandbox. Three blobs, blurred and then sharpened by an SVG filter, so they fuse and stretch like
// liquid when they get close. This is the same technique as the liquid marker in this site's sidebar.
// Loaded only when the visitor presses "Run the demo". Returns a function that tears it down.
const NS = 'http://www.w3.org/2000/svg';
const W = 600, H = 280;

const el = <K extends keyof SVGElementTagNameMap>(tag: K, attrs: Record<string, string | number> = {}) => {
  const e = document.createElementNS(NS, tag);
  for (const k in attrs) e.setAttribute(k, String(attrs[k]));
  return e;
};

export default function mount(host: HTMLElement): () => void {
  const id = 'goo-lab-' + Math.random().toString(36).slice(2, 7);
  const blobs = [
    { x: 210, y: 140, r: 46, name: 'Blob one' },
    { x: 330, y: 120, r: 34, name: 'Blob two' },
    { x: 410, y: 170, r: 26, name: 'Blob three' },
  ];
  const start = blobs.map((b) => ({ x: b.x, y: b.y }));
  let blur = 12, threshold = 0.45;

  // --- the picture ---
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'group', 'aria-label': 'Goo filter sandbox. Three circles you can move.' });
  svg.setAttribute('class', 'goo-svg');
  const blurNode = el('feGaussianBlur', { in: 'SourceGraphic', stdDeviation: blur, result: 'b' });
  const matrix = el('feColorMatrix', { in: 'b', type: 'matrix', values: '' });
  const filter = el('filter', { id, x: '-20%', y: '-20%', width: '140%', height: '140%', 'color-interpolation-filters': 'sRGB' });
  filter.append(blurNode, matrix);
  const defs = el('defs'); defs.append(filter);
  const goo = el('g', { filter: `url(#${id})`, fill: 'currentColor' });
  const shapes = blobs.map((b) => { const c = el('circle', { r: b.r }); goo.append(c); return c; });
  // Invisible handles on top (unfiltered), so each blob can be focused and dragged, and shows a clean focus ring.
  const handles = blobs.map((b) => {
    const h = el('circle', { r: b.r, class: 'goo-handle', tabindex: 0, role: 'img', 'aria-label': `${b.name}. Drag it, or use the arrow keys.` });
    return h;
  });
  svg.append(defs, goo, ...handles);

  function apply() {
    const M = 30;
    blurNode.setAttribute('stdDeviation', String(blur));
    matrix.setAttribute('values', `1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 ${M} ${(-M * threshold).toFixed(2)}`);
    blobs.forEach((b, i) => { for (const n of [shapes[i], handles[i]]) { n.setAttribute('cx', String(b.x)); n.setAttribute('cy', String(b.y)); } });
  }

  // --- moving the blobs: pointer drag, and arrow keys ---
  const clamp = (v: number, lo: number, hi: number) => Math.min(Math.max(v, lo), hi);
  const place = (i: number, x: number, y: number) => { blobs[i].x = clamp(x, blobs[i].r, W - blobs[i].r); blobs[i].y = clamp(y, blobs[i].r, H - blobs[i].r); apply(); };
  const toSvg = (e: PointerEvent) => { const r = svg.getBoundingClientRect(); return { x: ((e.clientX - r.left) / r.width) * W, y: ((e.clientY - r.top) / r.height) * H }; };
  handles.forEach((h, i) => {
    let grab = { dx: 0, dy: 0 };
    h.addEventListener('pointerdown', (e) => { const p = toSvg(e); grab = { dx: blobs[i].x - p.x, dy: blobs[i].y - p.y }; h.setPointerCapture(e.pointerId); e.preventDefault(); h.focus(); });
    h.addEventListener('pointermove', (e) => { if (h.hasPointerCapture(e.pointerId)) { const p = toSvg(e); place(i, p.x + grab.dx, p.y + grab.dy); } });
    h.addEventListener('keydown', (e) => {
      const step = e.shiftKey ? 24 : 8;
      const d = ({ ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] } as Record<string, number[]>)[e.key];
      if (!d) return;
      e.preventDefault(); place(i, blobs[i].x + d[0], blobs[i].y + d[1]);
    });
  });

  // --- controls ---
  const controls = document.createElement('div');
  controls.className = 'goo-controls';
  const slider = (label: string, min: number, max: number, step: number, value: number, on: (v: number) => void, hint: string) => {
    const wrap = document.createElement('label');
    const top = document.createElement('span'); top.className = 'goo-label';
    const name = document.createElement('span'); name.textContent = label;
    const out = document.createElement('output'); out.textContent = String(value);
    top.append(name, out);
    const input = document.createElement('input'); input.type = 'range'; input.min = String(min); input.max = String(max); input.step = String(step); input.value = String(value);
    input.addEventListener('input', () => { const v = Number(input.value); out.textContent = String(v); on(v); apply(); });
    const small = document.createElement('span'); small.className = 'goo-hint'; small.textContent = hint;
    wrap.append(top, input, small);
    return { wrap, input, out };
  };
  const blurCtl = slider('Blur', 0, 24, 1, blur, (v) => (blur = v), 'How far each blob spreads before the filter sharpens it.');
  const thrCtl = slider('Threshold', 0.2, 0.8, 0.05, threshold, (v) => (threshold = v), 'Lower makes the liquid fatter and stickier. Higher makes it thinner.');
  const reset = document.createElement('button');
  reset.type = 'button'; reset.className = 'goo-reset'; reset.textContent = 'Reset';
  reset.addEventListener('click', () => {
    blur = 12; threshold = 0.45;
    blurCtl.input.value = '12'; blurCtl.out.textContent = '12'; thrCtl.input.value = '0.45'; thrCtl.out.textContent = '0.45';
    start.forEach((s, i) => { blobs[i].x = s.x; blobs[i].y = s.y; });
    apply();
  });
  controls.append(blurCtl.wrap, thrCtl.wrap, reset);

  host.replaceChildren(svg, controls);
  apply();
  return () => host.replaceChildren();
}
