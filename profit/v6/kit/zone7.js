/* Two small charts for a list of brands (DESIGN 5g), kit parts because more than one page compares brands:
     moneyRank({ rows })   one bar per item on a shared zero line: money made to the right, money lost to the left in red
     zoneLine({ ... })     one item's MER over time on its OK zone (break-even up to the goal), both lines drawn and named
   Colors come from CSS variables (--mr-..., --zl-...) so the same part works on a card and on the dark answer panel.
   The pure parts (moneyScale, zoneGeometry) run in node for the tests. Nothing here reads data. */

import { h, svgNode } from './v7-dom.js';
import { chartHover, tipAt, hideFor } from './hovertip.js';

const okN = v => v != null && v !== '' && isFinite(+v);
const f = v => Math.round(v * 10) / 10;

/* ---------- money made and lost, by item ---------- */
/** Where zero sits and how long each bar is, in percent of the track. One bar more than ten times the next would flatten
    every other one, so it is cut at three times the next and marked (cut: true); its number still says the real value. */
export function moneyScale(values = []) {
  const vs = values.map(v => (okN(v) ? +v : 0)), sizes = vs.map(Math.abs).sort((a, b) => b - a);
  const cap = sizes.length > 1 && sizes[1] > 0 && sizes[0] > sizes[1] * 10 ? sizes[1] * 3 : Infinity;
  const at = vs.map(v => Math.sign(v) * Math.min(Math.abs(v), cap)), hi = Math.max(0, ...at), lo = Math.max(0, ...at.map(v => -v)), span = hi + lo || 1;
  const zero = (lo / span) * 100;
  return { zero, bars: at.map((v, i) => ({ left: v < 0 ? zero + (v / span) * 100 : zero, width: (Math.abs(v) / span) * 100, neg: vs[i] < 0, cut: Math.abs(vs[i]) > cap })) };
}
/** rows: [{ id, label, value, text, tone: 'up' | 'plain' | 'bad', href, tip }]. text is the number printed at the bar's end;
    tip is a hovertip model. A row with an href is a link. */
export function moneyRank({ rows = [], label = 'Money made and lost' } = {}) {
  const S = moneyScale(rows.map(r => r.value));
  const list = h('ol', { class: 'l7-mr' + (S.zero > 0 ? ' loss' : ''), 'aria-label': label, style: '--n:' + Math.max(1, rows.length) });
  rows.forEach((r, i) => {
    const b = S.bars[i], end = b.neg ? `right:calc(${f(100 - b.left)}% + 8px)` : `left:calc(${f(b.left + b.width)}% + 8px)`;
    const row = h(r.href ? 'a' : 'div', { class: 'l7-mr-r', href: r.href || null, 'data-k': r.id ? 'bar-' + r.id : null, 'aria-label': r.label + ', ' + r.text + (r.said ? ', ' + r.said : '') },
      h('span', { class: 'l7-mr-l' }, r.label),
      h('span', { class: 'l7-mr-t', 'aria-hidden': 'true' }, h('i', { class: 'z', style: `left:${f(S.zero)}%` }),
        h('i', { class: 'b ' + (r.tone || 'plain') + (b.neg ? ' neg' : '') + (b.cut ? ' cut' : ''), style: `left:${f(b.left)}%;width:${f(b.width)}%` }), h('b', { style: end }, r.text)));
    if (r.tip) {
      /* the box opens beside the number at the bar's end, not at the far side of the row */
      const show = kbd => { const q = row.querySelector('.l7-mr-t b').getBoundingClientRect(); tipAt(row, r.tip, { x: q.right, y: q.top + q.height / 2, kbd }); };
      row.addEventListener('pointerenter', e => { if (e.pointerType !== 'touch') show(false); }); row.addEventListener('pointerleave', () => hideFor(row));
      row.addEventListener('focus', () => { let on = false; try { on = row.matches(':focus-visible'); } catch {} if (on) show(true); }); row.addEventListener('blur', () => hideFor(row));
    }
    list.append(h('li', null, row));
  });
  return list;
}

/* ---------- a MER line on its OK zone ---------- */
const LABEL = 16;
let UID = 0;
/** points: [{ value }] left to right (null = not read, the line breaks there). The scale is one straight MER scale per
    chart, from a little under its lowest value to a little over its highest, never less than both lines. When the highest
    is over five times the goal it would press both lines flat, so it is cut at three times the goal and marked.
    -> { w, h, xs, ys, d, end, goalY, beY, zone: [top, bottom] | null, labels: [{ id, y }], cut: { x, value } | null } */
export function zoneGeometry({ points = [], goal = null, breakEven = null, w = 360, h = 72, right = 104, pad = 6 } = {}) {
  const vals = points.map(p => (p && okN(p.value) ? +p.value : null)), read = vals.filter(v => v != null), G = okN(goal) ? +goal : null, B = okN(breakEven) ? +breakEven : null;
  const marks = [G, B].filter(v => v != null), top0 = Math.max(...read, ...marks, 0.1), most = marks.length ? Math.max(...marks) : Infinity, cap = top0 > most * 5 ? most * 3 : Infinity, top = Math.min(top0, cap);
  const low = Math.min(...read.map(v => Math.min(v, cap)), ...marks, top), hi = top * 1.04, lo = Math.max(0, low - Math.max((hi - low) * 0.18, 0.04));
  const y0 = pad, y1 = h - pad, plot = Math.max(40, w - right), X = i => (vals.length < 2 ? plot / 2 : 4 + (i / (vals.length - 1)) * (plot - 8));
  const Y = v => y1 - ((Math.min(v, top) - lo) / (hi - lo || 1)) * (y1 - y0);
  const xs = vals.map((_, i) => f(X(i))), ys = vals.map(v => (v == null ? null : f(Y(v))));
  let d = '', on = false; vals.forEach((v, i) => { if (v == null) { on = false; return; } d += (on ? 'L' : 'M') + xs[i] + ' ' + ys[i]; on = true; });
  const last = vals.reduce((a, v, i) => (v == null ? a : i), -1), goalY = G == null ? null : f(Y(G)), beY = B == null ? null : f(Y(B));
  /* the two names stand at their own lines, and step apart when the lines are closer than a line of text */
  let labels = [goalY != null ? { id: 'goal', at: goalY } : null, beY != null ? { id: 'be', at: beY } : null].filter(Boolean).sort((a, b) => a.at - b.at);
  if (labels.length === 2 && labels[1].at - labels[0].at < LABEL) { const m = (labels[0].at + labels[1].at) / 2, top_ = Math.max(LABEL / 2, Math.min(h - LABEL * 1.5, m - LABEL / 2)); labels = [{ ...labels[0], y: top_ }, { ...labels[1], y: top_ + LABEL }]; }
  else labels = labels.map(l => ({ ...l, y: Math.max(LABEL / 2, Math.min(h - LABEL / 2, l.at)) }));
  const peak = read.length ? Math.max(...read) : 0, k = peak > cap ? vals.indexOf(peak) : -1;
  return { w, h, plot, xs, ys, d, end: last < 0 ? null : { x: xs[last], y: ys[last] }, goalY, beY, zone: goalY != null && beY != null && goalY < beY ? [goalY, beY] : null, labels: labels.map(l => ({ id: l.id, y: f(l.y) })), cut: k < 0 ? null : { x: xs[k], value: peak } };
}
/** points: [{ value }]; fmt prints a MER; tip(i) -> a hovertip model; bad: this item is losing money now (its last
    point is red). The line is ink, and red only where it runs under break-even. names: the two words beside the lines. Draws itself to the box's width. */
export function zoneLine({ points = [], goal = null, breakEven = null, fmt = v => (+v).toFixed(2), tip = null, bad = false, label = 'MER by day', height = 72, right = 108, names = { goal: 'Goal', be: 'Break-even' } } = {}) {
  const box = h('div', { class: 'l7-zl' + (bad ? ' bad' : ''), tabindex: '0', role: 'group', 'aria-label': label, style: `height:${height}px` });
  let G = null, was = 0; const clip = 'zl7c' + (++UID);
  const paint = w => {
    G = zoneGeometry({ points, goal, breakEven, w, h: height, right });
    const say = { goal: names.goal + ' ' + fmt(goal), be: names.be + ' ' + fmt(breakEven) }, x1 = f(G.plot);
    box.querySelector('svg')?.remove();
    const svg = svgNode(`<svg viewBox="0 0 ${w} ${height}" width="${w}" height="${height}" aria-hidden="true">`
      + (G.zone ? `<rect class="zone" x="0" y="${G.zone[0]}" width="${x1}" height="${f(G.zone[1] - G.zone[0])}"/>` : '')
      + (G.goalY != null ? `<path class="goal" d="M0 ${G.goalY}H${x1}"/>` : '') + (G.beY != null ? `<path class="be" d="M1 ${G.beY}H${x1}"/>` : '')
      + `<path class="run" d="${G.d}"/>` + (G.beY != null && G.ys.some(y => y != null && y > G.beY) ? `<clipPath id="${clip}"><rect x="-4" y="${G.beY}" width="${w + 8}" height="${f(height + 8 - G.beY)}"/></clipPath><path class="run under" d="${G.d}" clip-path="url(#${clip})"/>` : '') + (G.end ? `<circle class="end" cx="${G.end.x}" cy="${G.end.y}" r="4"/>` : '')
      + (G.cut ? `<path class="snip" d="M${f(G.cut.x - 6)} 2l4 8M${f(G.cut.x)} 2l4 8"/><text class="cut" x="${f(G.cut.x > 96 ? G.cut.x - 12 : G.cut.x + 16)}" y="12" text-anchor="${G.cut.x > 96 ? 'end' : 'start'}">up to ${fmt(G.cut.value)}</text>` : '')
      + G.labels.map(l => `<text class="${l.id}" x="${f(x1 + 8)}" y="${f(l.y + 4)}">${say[l.id]}</text>`).join('') + '</svg>');
    box.prepend(svg);
    if (tip) chartHover(box, svg, { n: () => points.length, dotKind: bad ? 'bad' : 'slate', plotPx: () => [0, height], xPx: (i, r) => (G.xs[i] / w) * r.width, yPx: (i, r) => (G.ys[i] == null ? null : (G.ys[i] / height) * r.height),
      pick: e => { const r = svg.getBoundingClientRect(), x = ((e.clientX - r.left) / r.width) * w; let k = 0, m = 1e9; G.xs.forEach((q, i) => { const a = Math.abs(q - x); if (a < m) { m = a; k = i; } }); return k; }, content: tip });
  };
  const fit = () => { const w = Math.round(box.clientWidth); if (w > 60 && w !== was) { was = w; paint(w); } };
  if (typeof ResizeObserver !== 'undefined') new ResizeObserver(fit).observe(box);
  if (typeof requestAnimationFrame === 'function') requestAnimationFrame(fit);
  return box;
}
