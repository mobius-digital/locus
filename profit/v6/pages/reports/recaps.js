/* Reports > Sale recaps (audit 12-06: the tab was an empty stub). One row per sale that RAN and has finished: the
   sales on Plan > Calendar marked confirmed (plan/model.js ranSales; a penciled "Plan B" never ran), each with the
   store's own numbers over its own dates (metrics.js eventResults: store sales, ad spend, Store MER, the same reads
   as every other page). Sales that share days say so, so a shared day is never read as two sales' money. A brand
   with no finished sale on the calendar gets one plain line and the way to add one, never a made up recap. */
import { h } from '../../kit/v7-dom.js';
import { card, table7, stateBox, stackCols, nameCell } from '../../kit/v7.js';
import { clientView } from '../../kit/blocks.js';
import { isSample } from '../../data.js';
import { hashQuery } from '../plan/style.js';
import { money, ratio } from '../store/v7parts.js';
import { addReport7Css } from './style7.js';
import { session } from '../../session.js';
import { localDate } from '../../window.js';
import { eventResults, merChannelsFor } from '../../metrics.js';
import { readCalendar } from '../plan/reads.js';
import { forViewer, ranSales, span, isClientView } from '../plan/model.js';
import { recapRows, merRuleText } from './model.js';

export default {
  title: 'Reports',
  controls: [],
  async load(ctx) {
    const b = ctx.brand;
    if (!b) return { none: true };
    const today = localDate(b.tz);
    const client = isClientView({ session: ctx.session, query: hashQuery(), sample: isSample() }) || clientView() || (session() || {}).role === 'client';
    const cal = await readCalendar(b, today, { full: false }).catch(e => ({ error: String((e && e.message) || e), items: [] }));
    if (cal.error && !(cal.items || []).length) return { error: cal.error };
    const ran = ranSales(forViewer(cal, { client }).items, today, 12);
    const results = await Promise.all(ran.map(e => eventResults(b, e).catch(e2 => ({ state: 'error', stateNote: String((e2 && e2.message) || e2) }))));
    /* the brand's MER channels (Brand settings), so the rule sentence says what the numbers counted */
    const inc = await merChannelsFor(b).catch(() => []);
    return { rows: recapRows(ran.map((e, i) => ({ event: e, result: results[i] }))), inc };
  },
  render(root, ctx, d) {
    addReport7Css();
    ctx.setHead({ title: 'Reports', ownPeriod: { label: 'By sale', reason: 'Recaps go by sale' } });
    const put = (...kids) => root.append(h('div', { class: 'l7 rp7' }, ...kids));
    if (!ctx.brand || (d && d.none)) { put(stateBox({ title: 'Pick a brand', text: 'Sale recaps go one brand at a time.' })); return; }
    if (d && d.error) { put(stateBox({ kind: 'error', title: 'The calendar did not answer', text: d.error })); return; }
    const c = card({ title: 'Sale recaps', cls: 'rp7-recap', sub: 'Sales that ran, from Plan > Calendar. Store numbers over each sale\'s own dates.' });
    put(c);
    const rows = ((d && d.rows) || []).map(r => ({ ...r, dates: span(r.from, r.to) }));
    if (!rows.length) {
      c.append(stateBox({ title: 'No finished sale on the calendar yet', text: 'A sale shows here once it is on Plan > Calendar as confirmed and its last day has passed: its store sales, ad spend and Store MER over its own dates.',
        action: 'Open Plan > Calendar', onAction: () => { location.hash = `#/brand/${encodeURIComponent(ctx.brand.slug)}/plan/calendar`; } }));
      return;
    }
    const cols = [{ key: 'name', label: 'Sale', fmt: (v, r) => nameCell({ label: v, sub: [r.dates, r.note].filter(Boolean).join('. ') }) }, { key: 'sales', label: 'Store sales', num: true, keep: true, fmt: v => (v == null ? '' : money(v)) },
      { key: 'spend', label: 'Ad spend', num: true, keep: true, fmt: v => (v == null ? '' : money(v)) }, { key: 'mer', label: 'Store MER', num: true, keep: true, fmt: v => (v == null ? '' : ratio(v)) }];
    c.append(stackCols(table7({ cols, rows, caption: 'Sale recaps' }), 3),
      h('p', { class: 'l7-note' }, merRuleText((d && d.inc) || []) + ' The same rule as every report. Sales that share days each count those days.'));
  },
};
