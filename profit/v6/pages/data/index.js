/* #/data: the proof page. Every metric for the brand on screen as a plain table, with its source, window, as-of,
   state, compare and whether its breakdown adds up; then the goals, the calls and the changes. The kit's cards and
   tables, like every page; no page CSS of its own. */

import { CATALOG } from '../../defs.js';
import { metrics, changes, todayByHour } from '../../metrics.js';
import { goalFor, breakEvenFor } from '../../goals.js';
import { callsFor, toDecide, warRoomCall } from '../../calls.js';
import { fmtValue, relativeTime, pct, NONE } from '../../fmt.js';
import { modelLabel } from '../../sources.js';
import { session } from '../../session.js';
import { h } from '../../kit/v7-dom.js';
import { card, table7, cell2, nameCell, stateChip, pageAsk } from '../../kit/v7.js';

const sumOf = bd => bd.rows.reduce((t, r) => t + (r.negative ? -r.value : r.value), 0);
const addsUp = m => {
  const bd = m.breakdown;
  if (!bd) return '';
  if (bd.kind === 'formula') return 'formula';
  return Math.abs(sumOf(bd) - (m.value || 0)) < 0.011 ? `yes (${bd.rows.length} rows)` : `NO: ${sumOf(bd).toFixed(2)}`;
};
/* every number has its own line on a phone too: the columns all stay (keep), stacked under the name */
const all = cols => cols.map((c, i) => (i ? { keep: true, ...c } : c));
const sheet = (title, cols, rows, empty, sub = null) => { const c = card({ title, sub }); c.append(table7({ cols: all(cols), rows, empty, facts: cols.length > 5 })); return c; };

export default {
  title: 'Data',
  controls: ['range', 'compare', 'attribution', 'mode'],
  async load(ctx) {
    const brand = ctx.brand || (ctx.route.view === 'agency' ? 'all' : session().brands[0] || 'all');
    const win = brand === 'all' ? ctx.win : ctx.win;
    const opts = { compare: ctx.compare, model: ctx.attribution };
    const keys = Object.keys(CATALOG);
    const [list, calls, decide, war, hours, ch, goals, be] = await Promise.all([
      metrics(keys, brand, win, opts),
      callsFor(brand, { win }), toDecide(brand), brand === 'all' ? null : warRoomCall(brand),
      brand === 'all' ? null : todayByHour(brand), changes(brand, win),
      Promise.all(['store_mer', 'roas', 'cpa', 'sales', 'spend'].map(m => goalFor(brand, m, { platform: m === 'roas' || m === 'cpa' ? 'meta' : undefined }))),
      Promise.all(['store_mer', 'roas'].map(m => breakEvenFor(brand, m))),
    ]);
    return { brand, win, list, calls, decide, war, hours, ch, goals, be };
  },
  render(root, ctx, d) {
    const name = d.brand === 'all' ? 'All brands' : d.brand.name;
    const mrows = d.list.map(m => ({ name: m.label, key: m.key, value: m.value, m }));
    const metricCols = [
      { key: 'name', label: 'Metric', fmt: (v, r) => nameCell({ label: v, sub: r.key }) },
      { key: 'value', label: 'Value', num: true, fmt: (v, r) => fmtValue(v, r.m.format, { cur: r.m.currency }) },
      { key: 'before', label: 'Before', num: true, sort: false, fmt: (v, r) => (r.m.compare ? cell2(fmtValue(r.m.compare.value, r.m.format), r.m.compare.deltaPct == null ? NONE : pct(r.m.compare.deltaPct, { signed: true, digits: 1 })) : '-') },
      { key: 'source', label: 'Source', sort: false, fmt: (v, r) => cell2(r.m.source ? r.m.source.name : NONE, r.m.source && r.m.source.note, { wrap: true }) },
      { key: 'dates', label: 'Dates', sort: false, fmt: (v, r) => cell2(r.m.window.dates, r.m.asOf ? relativeTime(r.m.asOf) : null) },
      { key: 'state', label: 'State', sort: false, fmt: (v, r) => cell2(r.m.state === 'error' ? stateChip('bad', r.m.state) : r.m.state, r.m.stateNote, { wrap: true }) },
      { key: 'goal', label: 'Goal', sort: false, fmt: (v, r) => (r.m.goal ? cell2(r.m.goal.name, r.m.goal.rung, { wrap: true }) : '-') },
      { key: 'attr', label: 'Attribution', sort: false, fmt: (v, r) => (r.m.attribution || r.m.includes ? cell2(r.m.attribution ? modelLabel(r.m.attribution, 'meta') : r.m.includes, r.m.attribution ? r.m.includes : null, { wrap: true }) : '-') },
      { key: 'adds', label: 'Adds up', sort: false, fmt: (v, r) => { const s = addsUp(r.m); return cell2(!s ? '-' : /^NO/.test(s) ? stateChip('bad', s) : s, r.m.ordersRoute ? `Orders: ${r.m.ordersRoute.by} ${r.m.ordersRoute.id}` : null, { wrap: true }); } },
    ];
    const grows = [...d.goals, ...d.be].map(g => ({ name: g.name, measure: g.measure, value: g.value, g }));
    const calls = d.war ? [d.war, ...d.calls.calls] : d.calls.calls;
    const words = v => (v ? h('span', { class: 'l7-txt' }, v) : '-');
    const callCols = [
      { key: 'name', label: 'Object', fmt: (v, r) => nameCell({ label: v, sub: [r.c.level, r.c.kind, r.c.origin].filter(Boolean).join(', ') }) },
      { key: 'chip', label: 'Call', sort: false, fmt: (v, r) => r.c.label || '-' },
      { key: 'reason', label: 'Reason', sort: false, fmt: (v, r) => words(r.c.reason) },
      { key: 'rule', label: 'Rule', sort: false, fmt: (v, r) => words(r.c.rule) },
      { key: 'facts', label: 'Facts', sort: false, fmt: (v, r) => words(r.c.facts.map(f => `${f.label}: ${f.value}`).join('; ')) },
      { key: 'goal', label: 'Goal', sort: false, fmt: (v, r) => words(r.c.goal && r.c.goal.name) },
      { key: 'action', label: 'Action', sort: false, fmt: (v, r) => cell2(words(r.c.action ? r.c.action.summary : 'No action'), [r.c.expired ? 'Expired' : null, r.c.handsOff ? 'Hands off' : null].filter(Boolean).join(', '), { wrap: true }) },
      { key: 'ai', label: 'AI note', sort: false, fmt: (v, r) => words(r.c.aiNote) },
    ];
    const hours = d.hours ? d.hours.hours : [];
    root.append(h('div', { class: 'l7 l7-rows' },
      pageAsk({ q: 'Where does every number come from?' }),
      sheet('Metrics', metricCols, mrows, 'No metrics.', `${name}. ${d.win.label}, ${d.win.dates} (${d.win.tz}). Results by ${modelLabel(ctx.attribution, 'meta')}. Mode: ${d.calls.mode}.`),
      sheet('Goals and break-even', [
        { key: 'name', label: 'Goal', fmt: (v, r) => nameCell({ label: v, sub: r.measure }) },
        { key: 'value', label: 'Value', num: true, fmt: (v, r) => (v == null ? NONE : fmtValue(v, r.g.format)) },
        { key: 'rung', label: 'Set by', sort: false, fmt: (v, r) => r.g.rung || '-' },
        { key: 'from', label: 'From', sort: false, fmt: (v, r) => words(r.g.source ? r.g.source.note || r.g.source.name : '') },
      ], grows, 'No goals.'),
      sheet(`Suggestions (${d.decide.count} to decide)`, callCols, calls.map(c => ({ name: c.objectName, c })), d.calls.mode === 'data' ? 'Data only mode: no suggestions' : 'No suggestions'),
      sheet('Today by the hour', [
        { key: 'hour', label: 'Hour' },
        { key: 'sales', label: 'Sales', num: true, fmt: v => fmtValue(v, 'money') }, { key: 'spend', label: 'Spend', num: true, fmt: v => fmtValue(v, 'money') }, { key: 'mer', label: 'MER', num: true, fmt: v => fmtValue(v, 'ratio') },
      ], hours, d.hours ? d.hours.stateNote : 'All brands: per brand only'),
      sheet(`Changes (${d.ch.counts.total}, ${d.ch.counts.folded} folded)`, [
        { key: 'name', label: 'Object', fmt: (v, r) => nameCell({ label: v, sub: r.r.category }) },
        { key: 'at', label: 'At', fmt: v => v },
        { key: 'who', label: 'Who', sort: false, fmt: (v, r) => cell2(r.r.actor, r.r.brandName) },
        { key: 'summary', label: 'What changed', sort: false, fmt: (v, r) => words(r.r.summary) },
        { key: 'echo', label: 'Echo', sort: false, fmt: (v, r) => (r.r.folded ? 'folded ' + r.r.folded : '-') },
      ], d.ch.rows.map(r => ({ name: r.objectName, at: r.at, r })), 'No changes in these dates.')));
    ctx.setHead({ title: 'Data', sub: name + ', every number with its source' });
  },
};
