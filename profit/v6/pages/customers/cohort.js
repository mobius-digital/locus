/* The month table of Customers (Coming back by first order month, Value by first order month): the kit's cohortTable with
   the line that names its columns, and its phone form. On a phone every month stacks like every other table (DESIGN 5:
   never a sideways scroll): the month and how many customers on the first line, then its numbers in even columns, each
   with its own label. The columns line up from month to month, so the shade still reads down the page. */

import { h } from '../../kit/v7-dom.js';
import { cohortTable } from '../../kit/v7.js';
import { addStyles } from '../../kit.js';

const CSS = `
.cu-coh { container-type: inline-size; min-width: 0; }
.cu-coh .cu-coh-k { display: none; margin: 0 3px 4px; max-width: none; font-size: var(--t1); font-weight: 600; color: var(--muted); }
.cu-coh .l7-coh { table-layout: fixed; }
.cu-coh .l7-coh .cu-coh-o :is(th, td) { height: 24px; background: none; } .cu-coh .l7-coh .cu-coh-o th { text-align: center; }
@media (max-width: 700px) { .cu-coh-blank { display: none; } }  /* stacked, a month too new has no cell at all */
.cu-coh .l7-coh td.nil { color: var(--muted); font-weight: 500; }
@container (max-width: 760px) { .cu-coh .l7-coh :is(th, td) { padding: 0 4px; } }
@container (max-width: 640px) { .cu-coh .cu-coh-k { display: block; } }  /* the months stack themselves (v7-system.css .l7-cohw) */
`;

/** monthTable(opts): cohortTable's own options, plus over (the line above the columns: "Ordered again within") and
    short(col) (a column's label on a phone: "1 month" -> "1 mo"). */
export function monthTable({ over, short = c => c, ...o }) {
  addStyles('customers-cohort', CSS);
  const el = cohortTable({ ...o, short }), n = o.cols.length;
  /* the words over the columns stand over the months only, not over the first column; stacked on a phone they lead the list */
  if (over) {
    el.querySelector('thead').prepend(h('tr', { class: 'cu-coh-o' }, h('td', { colspan: '2' }), h('th', { scope: 'colgroup', colspan: String(n) }, over)));
    /* one even width for every month, or the browser gives the room to the two columns under the empty cell */
    el.querySelector('caption').after(h('colgroup', null, h('col'), h('col'), o.cols.map(() => h('col', { style: `width:${(78 / n).toFixed(2)}%` }))));
  }
  return h('div', { class: 'cu-coh' }, over ? h('p', { class: 'cu-coh-k', 'aria-hidden': 'true' }, over) : null, el);
}
