/* What the four Tracking lists share: the question, a row of tiles and one card with a row per brand, all from the kit.
   On a phone each brand is a stacked row (stackCols), never a hidden table. */
import { h } from '../../kit/v7-dom.js';
import { card, tile, table7, stackCols, stateChip } from '../../kit/v7.js';

export const ask7 = (q, a) => h('div', { class: 'l7-ask' }, h('b', null, q), a ? h('span', { class: 'l7-ask-a' }, a) : null);
/** figs: [label, value words, line under it]. */
export const tiles7 = figs => h('div', { class: 'l7-krow' + (figs.length === 4 ? ' l7-k4' : ''), role: 'group', 'aria-label': 'Totals' },
  figs.map(([label, text, sub]) => tile({ label, text: text === '' || text == null ? 'No data' : String(text), sub: sub ? h('span', { class: 'l7-wn' }, sub) : null })));
/** One card, one row per brand. phone: how many numbers sit side by side on a phone. */
export function brandCard({ title = 'Every brand', win, sub, answer, cols, rows, onRow, note, phone = 3 }) {
  const c = card({ title, win, sub, answer });
  c.append(stackCols(table7({ caption: title, cols: [{ key: 'name', label: 'Brand', sort: false }, ...cols.map(x => ({ sort: false, keep: true, ...x }))], rows, onRow }), phone));
  if (note) c.append(h('p', { class: 'l7-csub tk-note' }, note));
  return c;
}
/** The old pill tones in the new look: good and bad keep their color, everything else is neutral. */
export const chip7 = (tone, words) => stateChip(tone === 'good' ? 'done' : tone === 'bad' ? 'bad' : null, words);
