/* Three drawings the old look (?v7=0) of the Plan pages still uses: the cost walk (plan/profit.js), the meter rows and
   the month grid (plan/pace.js). The gallery itself draws with the kit's parts (draw7.js). Each chart is one tab stop
   with a hover and keyboard tooltip of exact values (Left and Right walk the marks). */

import { h, svgNode, tooltip } from '../../kit.js';
import { isV7 } from '../../look.js';
import { chartHover } from '../../kit/hovertip.js';
import { numText } from '../../kit/number.js';
import { pointName } from '../../kit/ember.js';
import { sourceLogo } from '../../icons.js';

const r1 = n => Math.round(n * 10) / 10;
const ok = v => v != null && isFinite(+v);
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const nt = (v, f) => numText(v, f || 'count');
/* drawing width: a phone draws at phone width so the text stays readable when the SVG scales to its box */
const PW = w => (typeof matchMedia === 'function' && matchMedia('(max-width: 600px)').matches ? 380 : w);
const pctText = v => (ok(v) ? numText(v, 'pct') : 'No data');

/* one tooltip per chart: marks carry data-i; hover a mark, or focus the chart and use Left / Right */
function wireMarks(wrap, svg, n, html, { xAt } = {}) {
  /* the new look: the one shared box (kit/hovertip.js); the guide and dot sit on the mark under the pointer */
  if (isV7()) {
    const mark = i => svg.querySelector(`[data-i="${i}"]`);
    return chartHover(wrap, svg, { n, start: 0, content: i => html(i),
      ...(xAt ? { xAt } : { pickOnly: true,
        xPx: (i, r) => { const el = mark(i); if (!el) return r.width / 2; const b = el.getBoundingClientRect(); return b.left - r.left + b.width / 2; },
        yPx: (i, r) => { const el = mark(i); return el ? el.getBoundingClientRect().top - r.top : null; } }),
      pick: e => { const t = e.target.closest && e.target.closest('[data-i]'); return t ? +t.dataset.i : null; },
      onMove: i => { svg.querySelectorAll('.gx-on').forEach(e => e.classList.remove('gx-on')); if (i >= 0) svg.querySelectorAll(`[data-i="${i}"]`).forEach(e => e.classList.add('gx-on')); } });
  }
  const tip = h('div', { class: 'chtip', role: 'status', 'aria-live': 'polite' });
  wrap.append(tip);
  let at = -1;
  const place = (i, px) => {
    const W = wrap.clientWidth;
    const el = svg.querySelector(`[data-i="${i}"]`);
    let x = px;
    if (x == null) {
      if (xAt) x = xAt(i) * (svg.getBoundingClientRect().width || W);
      else if (el) { const r = el.getBoundingClientRect(), w = wrap.getBoundingClientRect(); x = r.left - w.left + r.width / 2; }
      else x = W / 2;
    }
    const tw = tip.offsetWidth || 180, right = x + 16 + tw < W;
    tip.style.left = (right ? Math.min(x + 14, Math.max(0, W - tw)) : Math.max(tw, x - 14)) + 'px';
    tip.classList.toggle('left', !right);
  };
  const show = (i, px) => {
    at = Math.max(0, Math.min(n - 1, i));
    tip.innerHTML = html(at);
    svg.querySelectorAll('.gx-on').forEach(e => e.classList.remove('gx-on'));
    svg.querySelectorAll(`[data-i="${at}"]`).forEach(e => e.classList.add('gx-on'));
    place(at, px); tip.classList.add('on');
  };
  const hide = () => { tip.classList.remove('on'); svg.querySelectorAll('.gx-on').forEach(e => e.classList.remove('gx-on')); };
  svg.addEventListener('pointermove', e => {
    const t = e.target.closest && e.target.closest('[data-i]');
    const r = wrap.getBoundingClientRect();
    if (t) return show(+t.dataset.i, e.clientX - r.left);
    if (xAt) { const sr = svg.getBoundingClientRect(); const f = (e.clientX - sr.left) / sr.width; let best = 0, bd = 9; for (let i = 0; i < n; i++) { const d = Math.abs(xAt(i) - f); if (d < bd) { bd = d; best = i; } } show(best, e.clientX - r.left); }
  });
  svg.addEventListener('pointerleave', () => { if (document.activeElement !== wrap) hide(); });
  wrap.addEventListener('focus', () => { if (wrap.matches(':focus-visible')) show(at < 0 ? 0 : at); });
  wrap.addEventListener('blur', hide);
  wrap.addEventListener('keydown', e => {
    if (['ArrowRight', 'ArrowDown'].includes(e.key)) { e.preventDefault(); show((at < 0 ? -1 : at) + 1); }
    else if (['ArrowLeft', 'ArrowUp'].includes(e.key)) { e.preventDefault(); show((at < 0 ? n : at) - 1); }
    else if (e.key === 'Escape') hide();
  });
}
const chart = (svgStr, title, n, html, o) => {
  const svg = svgNode(svgStr);
  const wrap = h('div', { class: 'chwrap gx-ch', tabindex: '0', 'aria-label': title + '. Use the arrow keys to read each part.' }, svg);
  wireMarks(wrap, svg, n, html, o);
  return wrap;
};
const t3 = pairs => `<div class="t3">${pairs.filter(Boolean).map(([k, v]) => `<span>${esc(k)}</span><b>${esc(v)}</b>`).join('')}</div>`;

/** waterfall({ rows: [{ label, value, kind: 'total' | undefined }], format }) a minus value steps left, a total is a
    full bar from zero. Reads down the page like a statement. */
export function waterfall(o = {}) {
  const R = o.rows || [], f = o.format || 'money', W = o.width || PW(560), rowH = 28, padL = o.labelW || 160, padR = 86, H = R.length * rowH + 8;
  let run = 0; const steps = R.map(r => { if (r.kind === 'total') { run = r.value; return { a: 0, b: r.value }; } const a = run; run += r.value; return { a, b: run }; });
  const max = Math.max(1e-9, ...steps.flatMap(x => [x.a, x.b])) * 1.04, min = Math.min(0, ...steps.flatMap(x => [x.a, x.b]));
  const X = v => padL + ((v - min) / (max - min || 1)) * (W - padL - padR);
  let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(o.title || 'Waterfall')}">`;
  R.forEach((r, i) => {
    const y = 4 + i * rowH, st = steps[i], x0 = X(Math.min(st.a, st.b)), x1 = X(Math.max(st.a, st.b));
    s += `<g data-i="${i}"><rect class="gx-hit" x="0" y="${y}" width="${W}" height="${rowH}"/><text class="gx-lab${r.kind === 'total' ? ' b' : ''}" x="${padL - 10}" y="${y + 18}" text-anchor="end">${esc(r.label)}</text><rect class="gx-seg ${r.kind === 'total' ? 's0' : r.value < 0 ? 'neg' : 's1'}" x="${r1(x0)}" y="${y + 6}" width="${r1(Math.max(2, x1 - x0))}" height="${rowH - 12}" rx="4"/><text class="gx-val${r.kind === 'total' ? ' b' : ''}" x="${W - 4}" y="${y + 18}" text-anchor="end">${r.value < 0 ? '−' : ''}${esc(nt(Math.abs(r.value), f))}</text></g>`;
  });
  const first = R.find(r => r.kind === 'total');
  return chart(s + '</svg>', o.title || 'Waterfall', R.length, i => { const r = R[i]; return `<div class="t1">${esc(r.label)}</div><div class="t2">${r.value < 0 ? '−' : ''}${esc(nt(Math.abs(r.value), f))}</div>${first && first.value ? t3([['Share of ' + first.label.toLowerCase(), pctText(Math.abs(r.value) / first.value)]]) : ''}`; });
}

/* ---------- meter rows (budget pace) ---------- */
/** meterRows({ rows: [{ id, label, value, max, tick, tickLabel }], format }) bar = spent of budget, tick = where it
    should be by today. */
export function meterRows(o = {}) {
  const f = o.format || 'money';
  return h('div', { class: 'gx-meters' }, (o.rows || []).map(r => {
    const w = Math.min(1, r.value / (r.max || 1));
    const row = h('div', { class: 'gx-mt', tabindex: '0' },
      h('span', { class: 'gx-mt-l' }, r.id ? svgNode(sourceLogo(r.id, 16)) : null, h('span', null, r.label)),
      h('span', { class: 'gx-mt-bar', 'aria-hidden': 'true' }, h('b', { style: { width: (w * 100).toFixed(1) + '%' } }), ok(r.tick) ? h('i', { style: { left: (r.tick * 100).toFixed(1) + '%' } }) : null),
      h('span', { class: 'gx-mt-v num' }, nt(r.value, f), h('small', null, ' of ' + nt(r.max, f))));
    tooltip(row, () => [h('b', null, r.label), h('span', null, `${nt(r.value, f)} of ${nt(r.max, f)} (${pctText(r.value / r.max)})`), ok(r.tick) ? h('span', null, (r.tickLabel || 'Month gone') + ' ' + pctText(r.tick)) : null], { delay: 0 });
    return row;
  }));
}

/* ---------- month grid (calendar with a sales column per day) ---------- */
export function monthGrid(o = {}) {
  const D = o.days || [], f = o.format || 'money', max = Math.max(1e-9, ...D.map(d => d.value || 0));
  if (!D.length) return h('p', { class: 'muted' }, 'No days');
  const first = new Date(D[0].date + 'T12:00:00Z').getUTCDay(), lead = first;
  const cells = [...Array(lead).fill(null), ...D];
  return h('div', { class: 'gx-cal', role: 'table', 'aria-label': o.title || 'Month' },
    h('div', { class: 'gx-cal-h', role: 'row' }, ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => h('span', { role: 'columnheader' }, d))),
    h('div', { class: 'gx-cal-b' }, cells.map(c => {
      if (!c) return h('span', { class: 'gx-cd nil', 'aria-hidden': 'true' });
      const el = h('span', { class: 'gx-cd' + (c.sale ? ' sale' : ''), tabindex: '0', role: 'cell' }, h('small', null, +c.date.slice(8)), ok(c.value) ? h('i', { style: { height: (c.value / max * 100).toFixed(0) + '%' }, 'aria-hidden': 'true' }) : null, c.sale ? h('em', null, c.sale) : null);
      tooltip(el, () => [h('b', null, pointName(c.date)), h('span', null, ok(c.value) ? nt(c.value, f) + ' store sales' : 'Not over yet'), c.sale ? h('span', null, c.sale) : null], { delay: 0 });
      return el;
    })));
}
