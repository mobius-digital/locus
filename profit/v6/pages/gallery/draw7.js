/* #/gallery: how the gallery hands its numbers to the real chart parts (kit/v7.js, the line chart every page draws from
   pages/metric/v7.js, and kit/sankey.js), so a chart here looks exactly like the one on the page it names. Every chart
   gets its Table view from the same rows. Bars are gray with ember on the one best; parts of a whole are steps of ink;
   a platform's money wears the platform's color; a goal is a line with its words.
   Three small drawings have no shared part yet and live here: days on a ruler, the month grid and the 24 hour strip. */

import { h } from '../../kit.js';
import * as K from '../../kit/v7.js';
import { sankey } from '../../kit/sankey.js';
import { linesChart } from '../metric/v7.js';
import { numText, columnFormatter } from '../../kit/number.js';
import { fmtValue } from '../../fmt.js';
import { pointName } from '../../kit/ember.js';

const ok = v => v != null && v !== '' && isFinite(+v);
export const say = f => v => (ok(v) ? numText(+v, f) : 'No data');
const axisOf = f => v => fmtValue(v, f, { compact: true });
/** Steps of ink, dark to light: the parts of a whole that are not platforms. */
export const INK = [78, 54, 36, 23, 14, 8].map(p => `color-mix(in oklab, var(--ink) ${p}%, var(--surface))`);
/** A color for the parts of one whole: the platform's own when it is a platform, else the next step of ink. */
const wear = parts => { let k = 0; const byPlatform = parts.some(p => K.PLATFORM[p.id]); return parts.map(p => ({ ...p, color: p.color || (byPlatform ? K.channelColor(p.id) : INK[Math.min(INK.length - 1, k++)]) })); };
const col = (key, label, f, rows, more) => { const say1 = columnFormatter(rows.map(r => r[key]), f); return { key, label, num: true, keep: true, fmt: v => (ok(v) ? say1(v) : ''), ...more }; };
const first = (label, more) => ({ key: 't', label, sort: false, ...more });
const phone = () => typeof matchMedia === 'function' && matchMedia('(max-width: 600px)').matches;
function tipOn(el, parts) {
  const on = () => { const r = el.getBoundingClientRect(); K.showTip(r.left + r.width / 2, r.top, parts); };
  el.addEventListener('pointerenter', on); el.addEventListener('focus', on); el.addEventListener('pointerleave', K.hideTip); el.addEventListener('blur', K.hideTip);
  return el;
}

/* ---------- over time ---------- */
/** rows: [{ label (on the axis), t (the whole name), value, prev, next, note, ...more }]. more: [{ key, label, f }] other
    numbers at the same point: in the tooltip and the table. Up to 14 bars carry the days before as a dashed line. */
export function bars(rows, { f = 'money', name = 'Value', when = 'Day', prevName, more = [], goal, goalName = 'Goal', best = true, bestLabel = 'Best day', height = 220, labelEvery, table = true } = {}) {
  const P = say(f), prev = !!prevName && rows.some(r => ok(r.prev)), manyBest = best && rows.filter(r => +r.value > 0).length > 1;
  const chart = K.barChart({ axis: axisOf(f), height, labelEvery, best: manyBest, bestLabel, goal: ok(goal) ? { value: +goal, label: goalName + ' ' + P(goal) } : null,
    points: rows.map(r => ({ label: r.label, sub: r.sub, value: r.value, prev: prev ? r.prev : null, next: r.next, tip: { t: r.t || r.label, s: r.note,
      rows: [{ name, value: r.next ? 'Too new' : P(r.value), on: true }, prev && { name: prevName, value: P(r.prev), cmp: true }, ...more.map(m => ({ name: m.label, value: say(m.f)(r[m.key]) }))].filter(Boolean) } })),
    legend: manyBest || prev ? [h('span', null, h('i', { class: 'sw' }), name), manyBest ? h('span', null, h('i', { class: 'sb' }), bestLabel) : null, prev && rows.length <= 14 ? h('span', null, h('i', { class: 'ds' }), prevName) : null] : null });
  return table ? K.withTable(chart, rowsTable(rows, { f, name, when, prevName: prev ? prevName : null, more })) : chart;
}
/** The Table view behind a chart over time. */
export const rowsTable = (rows, { f = 'money', name, when = 'Day', prevName, more = [] }) => ({
  cols: [first(when), col('value', name, f, rows), prevName ? col('prev', prevName, f, rows) : null, ...more.map(m => col(m.key, m.label, m.f, rows))].filter(Boolean),
  rows: rows.map(r => ({ ...r, t: r.t || r.label })) });
/** One line in ink, the days before dashed, a goal as a dashed level line. solid: the other line is not the days before
    (a usual, a median), so it is a plain lighter line. xs: real positions (days since something), mark: a named moment. */
export function line(rows, { f = 'money', name = 'Value', when = 'Day', prevName, solid = false, more = [], goal, goalName = 'Goal', fit = false, height = 220, xs, mark, table = true } = {}) {
  const P = say(f), prev = prevName && rows.some(r => ok(r.prev)) ? rows.map(r => (ok(r.prev) ? +r.prev : null)) : null;
  const chart = linesChart({ cur: rows.map(r => (ok(r.value) ? +r.value : null)), prev, labels: rows.map(r => r.label), format: f, goal: ok(goal) ? +goal : null, goalLabel: goalName, height, fit, prevSolid: solid, xs, marker: mark, names: { cur: name, prev: prevName, title: name },
    tipTitle: (i, v, p) => ({ title: rows[i].t || rows[i].label, note: rows[i].note, lines: [{ cls: 'cur', label: name, value: P(v) }, prev && { cls: 'cmp', label: prevName, value: P(p) }, ...more.map(m => ({ cls: 'none', label: m.label, value: say(m.f)(rows[i][m.key]) }))] }) });
  const box = h('div', { class: 'gx7-line' }, h('div', { class: 'l7-one-lg' }, h('span', null, h('i', { class: 'sw ln' }), name), prev ? h('span', null, h('i', { class: solid ? 'sw ln gx7-part' : 'sw dsh' }), prevName) : null, ok(goal) ? h('span', null, h('i', { class: 'sw gl' }), goalName) : null), chart);
  return table ? K.withTable(box, rowsTable(rows, { f, name, when, prevName: prev ? prevName : null, more })) : box;
}

/* ---------- parts of a whole ---------- */
const partRows = (series, rows) => rows.map(r => ({ t: r.t || r.label, ...r.parts, total: series.reduce((a, s) => a + (+r.parts[s.id] || 0), 0) }));
const partTip = (series, r, f, total) => ({ t: r.t || r.label, s: r.note, rows: [...series.map(s => ({ name: s.label, value: say(f)(r.parts[s.id]) })), total && { name: 'Total', value: say(f)(series.reduce((a, s) => a + (+r.parts[s.id] || 0), 0)), on: true }].filter(Boolean) });
/** Columns that stack. rows: [{ label, t, parts: { id: n } }]. */
export function stacks(series, rows, { f = 'money', when = 'Day', label, height = 220 } = {}) {
  const S = wear(series), T = partRows(S, rows);
  return K.withTable(K.stackBars({ series: S, label, height, axis: axisOf(f), points: rows.map(r => ({ label: r.label, parts: r.parts, tip: partTip(S, r, f, true) })) }),
    { cols: [first(when), ...S.map(s => col(s.id, s.label, f, T)), col('total', 'Total', f, T)], rows: T });
}
/** Columns side by side, one color per series. */
export function pairs(series, rows, { f = 'money', when = 'Name', label, height = 220, more = [] } = {}) {
  const S = wear(series), T = rows.map(r => ({ ...r, ...r.parts, t: r.t || r.label }));
  return K.withTable(K.groupBars({ series: S, label, height, axis: axisOf(f), points: rows.map(r => ({ label: r.label, sub: r.sub, values: r.parts, tip: { ...partTip(S, r, f), rows: [...partTip(S, r, f).rows, ...more.map(m => ({ name: m.label, value: say(m.f)(r[m.key]) }))] } })) }),
    { cols: [first(when), ...S.map(s => col(s.id, s.label, f, T)), ...more.map(m => col(m.key, m.label, m.f, T))], rows: T });
}
/** One bar per row, each split into its parts. rows: [{ title, parts: [{ id, label, value }] }]. */
export function split(rows, { f = 'money', when = 'Part' } = {}) {
  const names = [...new Map(rows.flatMap(r => r.parts.map(p => [p.label, p]))).values()], color = new Map(wear(names).map(p => [p.label, p.color]));
  const T = names.map(p => ({ t: p.label, ...Object.fromEntries(rows.map((r, i) => ['v' + i, (r.parts.find(x => x.label === p.label) || {}).value])) }));
  const draw = rows.map(r => ({ title: rows.length > 1 || r.title ? r.title : null, fmt: say(f), parts: r.parts.map(p => ({ ...p, color: color.get(p.label) })) }));
  return K.withTable(rows.length === 1 && !rows[0].title ? K.stackBar({ parts: draw[0].parts, fmt: say(f) }) : K.splitRows(draw),
    { cols: [first(when), ...rows.map((r, i) => col('v' + i, r.title || 'Amount', f, T))], rows: T, ...(f === 'pct' ? {} : { total: { t: 'Total', ...Object.fromEntries(rows.map((r, i) => ['v' + i, r.parts.reduce((a, p) => a + (+p.value || 0), 0)])) } }) });
}
/** A sum walked line by line (the Profit page's own rows): the first and last lines are totals, the rest come off or go on. */
export function walk(rows, { f = 'money', label } = {}) {
  let run = 0;
  const steps = rows.map(r => { const sum = r.kind === 'total', a = sum ? 0 : run, b = sum ? r.value : run + r.value; run = b; return { ...r, sum, a: Math.min(a, b), b: Math.max(a, b) }; });
  const lo = Math.min(0, ...steps.map(s => s.a)), top = Math.max(1e-9, ...steps.map(s => s.b)) - lo, base = steps[0] ? Math.abs(steps[0].value) : 0;
  const P = f === 'pct' ? say(f) : columnFormatter(rows.map(r => r.value), f);
  return h('ul', { class: 'pl7-walk gx7-walk', 'aria-label': label }, steps.map((s, i) => h('li', { class: (s.sum ? 'sum' : 'cost') + (s.sum && i === steps.length - 1 ? (s.value < 0 ? ' neg' : ' hot') : '') },
    h('span', { class: 'lb' }, s.label), h('span', { class: 'l7-track tr', role: 'img', 'aria-label': s.label + ' ' + P(s.value) }, h('i', { style: `left:${((s.a - lo) / top * 100).toFixed(2)}%;width:${Math.max(0.6, (s.b - s.a) / top * 100).toFixed(2)}%` })),
    h('span', { class: 'v' }, P(s.value)), h('span', { class: 'p' }, base && f !== 'pct' ? Math.round(Math.abs(s.value) / base * 100) + '%' : ''))));
}

/* ---------- against a goal ---------- */
/** rows: [{ label, value, goal, goalName, f, low, max, plain, note }]. The number turns green or red against its goal with
    the arrow and the word (plain: a pace, no good or bad), a track in ink, a line at the goal. */
export function toGoal(rows) {
  return h('ul', { class: 'gx7-goal' }, rows.map(r => {
    const P = say(r.f || 'money'), good = r.low ? r.value <= r.goal : r.value >= r.goal, max = r.max || Math.max(+r.value || 0, +r.goal || 0) * 1.1 || 1;
    const track = K.progress7({ done: +r.value || 0, of: max, label: r.label, words: r.label + ' ' + P(r.value) }).el.lastChild;
    return h('li', null, h('span', { class: 'l7-lbl' }, r.label), h('b', null, r.text ? r.text : r.plain ? P(r.value) : K.goalCell(P(r.value), good ? 'good' : 'bad', r.low)),
      h('span', { class: 'bar' }, track, ok(r.goal) ? h('i', { 'aria-hidden': 'true', style: `left:${Math.min(100, r.goal / max * 100).toFixed(2)}%` }) : null),
      h('small', null, [r.goalName === null ? null : (r.goalName || 'Goal') + ' ' + P(r.goal), r.note].filter(Boolean).join(' · ')));
  }));
}
/** Tiles in one row: { label, value, f, prev, word, good: true | false | null, trend: [{ label, value }], note, none }. */
export const tiles = (list, { n = 3 } = {}) => h('div', { class: 'l7-krow gx7-tiles', style: { '--n': String(n) } }, list.map(t => K.tile({ label: t.label, ...(t.none ? { text: 'Not read' } : { value: t.value, fmt: say(t.f) }),
  vs: ok(t.prev) && !t.none ? { before: t.prev, word: t.word, ...(t.change != null ? { change: t.change } : {}), neutral: t.good === null, lowBetter: t.good === false } : null,
  sub: h('div', { class: 'gx7-trend' }, t.trend && !t.none ? K.spark({ points: t.trend, fmt: say(t.f), label: t.label }) : null, t.note ? h('small', null, t.note) : null) })));

/* ---------- a grid of numbers ---------- */
/** rows: [{ label, cells }]. Gray, a light ember and ember on the busiest tenth; every number is in the Table view.
    hours: a column per hour; on a phone only every sixth is named. Columns with real names are a table there. */
export function heat(rows, cols, { f = 'count', label, when = '', keys = ['Low', 'Middle', 'Highest', 'No data'], keyTitle, hours = false } = {}) {
  const T = rows.map(r => ({ t: r.label, ...Object.fromEntries(r.cells.map((v, i) => ['v' + i, v])) }));
  const table = { cols: [first(when), ...cols.map((c, i) => col('v' + i, c, f, T))], rows: T };
  if (phone() && !hours) return K.table7({ ...table, density: 'compact', caption: label });
  return K.withTable(K.heatmap({ rows: rows.map(r => r.label), cols, cells: rows.map(r => r.cells), fmt: say(f), label, key: keys, keyTitle, colLabel: hours ? (c, i) => (phone() && i % 6 ? '' : c) : null }), table);
}

/* ---------- where people went next ---------- */
/** columns: [[{ id, label, value }]], links: [{ from, to, value }] (journeys.js flowOf). A phone gets the table. */
export function flow({ columns, links }, { titles, unit = 'customers', label, height = 400 } = {}) {
  const P = say('count'), starts = columns[0].map(n => n.id), names = new Map(columns.flat().map(n => [n.id, n.label]));
  const keyOf = l => (starts.includes(l.from) ? l.from : 'later'), color = k => INK[Math.min(4, Math.max(0, starts.indexOf(k)))] || INK[4];
  const T = links.slice().sort((a, b) => b.value - a.value).map(l => ({ t: names.get(l.from), to: names.get(l.to), value: l.value }));
  const table = { cols: [first(titles[0]), { key: 'to', label: 'Then', keep: true }, col('value', unit[0].toUpperCase() + unit.slice(1), 'count', T, { keep: true })], rows: T };
  if (phone()) {  /* the biggest eight, the rest behind a button */
    const list = h('div'), draw = all => list.replaceChildren(K.table7({ ...table, rows: all ? T : T.slice(0, 8), density: 'compact', caption: label }), ...(all || T.length <= 8 ? [] : [h('button', { type: 'button', class: 'l7-btn gx7-all', onClick: () => draw(true) }, 'Show all ' + T.length)]));
    draw(false); return list;
  }
  const box = h('div', { class: 'gx7-flow' });
  let w = 0;
  const draw = () => { const nw = box.clientWidth; if (!nw || nw === w) return; w = nw;
    box.replaceChildren(sankey({ cols: columns.map((c, i) => c.map(n => ({ id: n.id, label: n.label, sub: P(n.value) + ' ' + unit, value: n.value, key: i === 0 ? n.id : null }))), links: links.map(l => ({ ...l, key: keyOf(l) })), keys: starts, color: k => (k === 'later' ? INK[4] : color(k)), width: w, height, titles, label,
      tip: l => ({ t: names.get(l.from) + ', then ' + names.get(l.to), v: P(l.value) + ' ' + unit }), nodeTip: n => ({ t: n.label, v: n.sub }) })); };
  new ResizeObserver(draw).observe(box);
  return K.withTable(box, table);
}

/* ---------- three drawings with no shared part yet ---------- */
const dayAt = (start, i) => { const t = new Date(start + 'T12:00:00Z'); t.setUTCDate(t.getUTCDate() + i); return t.toISOString().slice(0, 10); };
/** Days on a ruler: one row per lane, each item a bar from its first day to its last. late: days past the plan. */
export function ruler({ start, days, today, lanes, label, wide = true }) {
  const step = phone() ? Math.ceil(days / 4) : Math.max(1, Math.round(days / 7)), at = d => (d / days * 100).toFixed(2) + '%', D = i => pointName(dayAt(start, i));
  const items = lanes.flatMap(l => l.items.map(it => ({ lane: l.label, ...it })));
  /* a name that does not fit its bar stands beside it when the lane has room there */
  const px = phone() ? 250 : wide ? 900 : 430, beside = (l, it) => { const need = it.label.length * 6.6 + 16, next = Math.min(days, ...l.items.filter(x => x !== it && x.from >= it.from).map(x => x.from)); return (it.to - it.from + 1) / days * px < need && (next - it.to - 1) / days * px >= need; };
  return K.withTable(h('div', { class: 'gx7-ruler', role: 'group', 'aria-label': label },
    h('div', { class: 'hd', 'aria-hidden': 'true' }, h('span'), h('span', null, Array.from({ length: Math.ceil(days / step) }, (_, i) => h('i', { style: 'left:' + at(i * step) }, D(i * step))))),
    lanes.map(l => h('div', { class: 'ln' }, h('b', null, l.label), h('div', null, ok(today) ? h('u', { 'aria-hidden': 'true', style: 'left:' + at(today + 0.5) }) : null, l.items.map(it => {
      const from = Math.max(0, it.from), to = Math.min(days - 1, it.to), when = D(it.from) + (it.to > it.from ? ' to ' + D(it.to) : '');
      return tipOn(h('span', { tabindex: '0', class: beside(l, it) ? 'out' : '', style: `left:${at(from)};width:${at(to - from + 1)}`, 'aria-label': l.label + ', ' + it.label + ', ' + when + (it.late ? ', late by ' + it.late + ' days' : '') }, h('em', null, it.label + (it.late ? ', ' + it.late + ' days late' : ''))), { t: l.label, v: it.label, s: when + (it.late ? '. Late by ' + it.late + ' days' : '') });
    })))), ok(today) ? h('p', { class: 'l7-wn' }, 'The line is today, ' + D(today) + '.') : null),
  { cols: [first('What'), { key: 'lane', label: 'Row' }, { key: 'from', label: 'From', num: true, keep: true }, { key: 'to', label: 'To', num: true, keep: true }, ...(items.some(i => i.late) ? [{ key: 'late', label: 'Late by', num: true }] : [])],
    rows: items.map(i => ({ t: i.label, lane: i.lane, from: D(i.from), to: D(i.to), late: i.late ? i.late + ' days' : '' })) });
}
/** The month as a calendar: a column in every day on one scale, ember on the best day. */
export function month(days, { f = 'money', name = 'Store sales' } = {}) {
  const P = say(f), max = Math.max(1e-9, ...days.map(d => +d.value || 0)), lead = new Date(days[0].date + 'T12:00:00Z').getUTCDay();
  return K.withTable(h('div', { class: 'gx7-month', role: 'group', 'aria-label': name + ' by day' }, ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => h('b', { 'aria-hidden': 'true' }, d)), Array.from({ length: lead }, () => h('span', { class: 'nil', 'aria-hidden': 'true' })),
    days.map(d => tipOn(h('span', { tabindex: '0', class: ok(d.value) && +d.value === max ? 'best' : '', 'aria-label': pointName(d.date) + ', ' + (ok(d.value) ? P(d.value) : 'not over yet') + (d.sale ? ', ' + d.sale : '') }, h('small', null, String(+d.date.slice(8)), d.sale ? h('em', null, d.sale) : null), ok(d.value) ? h('i', { style: `--h:${(d.value / max).toFixed(3)}` }) : null),
      { t: pointName(d.date), v: ok(d.value) ? P(d.value) : 'Not over yet', s: d.sale || name }))),
  rowsTable(days.filter(d => ok(d.value)).map(d => ({ label: pointName(d.date), value: +d.value })), { f, name }));
}
/** A day in 24 small bars, one row per brand. */
export function hourStrips(rows, { f = 'money' } = {}) {
  const P = say(f), hour = i => ((i % 12) || 12) + (i % 24 < 12 ? ' AM' : ' PM');
  const T = rows.map(r => ({ t: r.label, total: r.values.reduce((a, v) => a + (+v || 0), 0) }));
  return K.withTable(h('ul', { class: 'gx7-hours' }, rows.map(r => { const max = Math.max(1e-9, ...r.values);
    return h('li', null, h('b', null, r.label), h('span', null, r.values.map((v, i) => tipOn(h('i', { style: `height:${Math.max(3, v / max * 100).toFixed(0)}%` }), { t: r.label + ', ' + hour(i) + ' to ' + hour(i + 1), v: P(v) })))); })),
  { cols: [first('Brand'), col('total', 'So far', f, T)], rows: T });
}
