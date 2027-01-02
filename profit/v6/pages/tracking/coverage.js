/* Tracking > Coverage (own tracking PR 3): how many web orders the order join tied to the visits before them, the last
   14 days. One row per brand (GET /api/attr/coverage?act=all), the least covered first; a row opens the brand per day
   (?act=<brand>) with the source that joined each order. Read only. */

import { h, swap, pill, empty } from '../../kit.js';
import { sheet } from '../../kit/overlay.js';
import { numText } from '../../kit/number.js';
import { style as abStyle } from '../all-brands/style.js';
import { style as apStyle } from '../approvals/style.js';
import { coverageBrands, coverageDays, coverageLine, liveVias, coverageAsk, VIAS, VIA_WORD, VIA_HELP } from './model.js';
import { span as dates, shortDay } from '../approvals/model.js';
import { loadCoverage, loadPixel } from './reads.js';
import { goalCell } from '../../kit/v7.js';
import { ask7, tiles7, brandCard, chip7 } from './parts.js';

const num = v => (v == null ? '' : numText(v, 'count'));
const share = p => (p == null ? '' : p + '%');
const tone = p => (p == null ? 'quiet' : p >= 90 ? 'good' : p >= 70 ? 'warn' : 'bad');
const SHOWN = ['pixel', 'checkout_token', 'cart_attr', 'person', 'shopify_journey', 'landing_site'];

export function coveragePage(el, ctx, data) {
  const rows = coverageBrands(data && data.cov, (data && data.names) || {});
  const sum = coverageLine(rows.reduce((t, r) => {
    t.web_orders += r.web; t.joined += r.joined; t.no_touch += r.noTouch; t.cross_device += r.cross; t.with_paid += r.paid;
    for (const v of VIAS) t.via[v] = (t.via[v] || 0) + r.via[v];
    return t;
  }, { web_orders: 0, joined: 0, no_touch: 0, cross_device: 0, with_paid: 0, via: {} }));
  const span = data && data.cov ? dates(data.cov.from, data.cov.to) : '';
  const ask = coverageAsk(sum, rows);
  const q = ask7(ask.q, ask.a);
  /* the source columns with an order on some brand; No touch is the brand's own untouched count (audit 12-06: the
     column read the join's 'none' source, 1 and 0, while the tile said 68 with none) */
  const shown = liveVias(rows, SHOWN);
  const head = tiles7([
    ['Web orders', num(sum.web), span],
    ['With a touch', share(sum.touchedPct), `${num(sum.noTouch)} with none`],
    ['From our pixel', share(sum.web ? Math.round(((sum.via.pixel + sum.via.checkout_token + sum.via.cart_attr) / sum.web) * 100) : null), 'Pixel, checkout or cart tag'],
    ['With a paid click', share(sum.paidPct), `${num(sum.cross)} cross device`]]);
  if (!rows.length) return swap(el, h('div', { class: 'l7 tk7' }, q, head, empty({ title: 'No orders joined yet', text: 'Brands show here once their store sends orders and the join has run.', icon: 'grid' })));
  const table = brandCard({ rows, win: span, onRow: r => openBrand(r),
    note: 'Every web order is joined to the visits before it, strongest source first: our pixel, the checkout, the cart tag, the same person on another device, Shopify\u2019s journey, then the landing page alone.',
    cols: [{ key: 'web', label: 'Web orders', num: true, fmt: num }, { key: 'touchedPct', label: 'With a touch', num: true, fmt: v => goalCell(share(v), tone(v) === 'bad' ? 'bad' : null) },
      ...shown.map(v => ({ key: v, label: VIA_WORD[v], hint: VIA_HELP[v], num: true, drop: true, fmt: (x, r) => num(r.via[v]) })),
      { key: 'noTouch', label: 'No touch', hint: VIA_HELP.none, num: true, fmt: (v, r) => num(r.noTouch) }, ...(sum.cross ? [{ key: 'cross', label: 'Other device', num: true, drop: true, fmt: num }] : [])] });
  swap(el, h('div', { class: 'l7 tk7' }, q, head, table));
}

function openBrand(r) {
  const body = h('div', { class: 'ap-sheet' }, h('p', { class: 'ap-note' }, 'Reading the days...'));
  loadCoverage(r.act).then(a => {
    const { days, total } = coverageDays(a);
    swap(body,
      h('p', { class: 'ap-where' }, `${num(total.web)} web orders, ${share(total.touchedPct)} tied to a visit, ${num(total.noTouch)} not.`),
      ...VIAS.filter(v => total.via[v]).map(v => h('p', { class: 'ap-note' }, `${VIA_WORD[v]}: ${num(total.via[v])}. ${VIA_HELP[v]}`)),
      h('div', { class: 'ab-scroll' }, h('table', { class: 'ab-t' },
        h('thead', null, h('tr', null, ['Day', 'Web orders', 'With a touch', 'Our pixel', 'Shopify journey', 'No touch'].map(x => h('th', { scope: 'col' }, x)))),
        h('tbody', null, days.map(d => h('tr', null, h('td', null, shortDay(d.day)), h('td', null, num(d.web)), h('td', null, share(d.touchedPct)),
          h('td', null, num(d.via.pixel + d.via.checkout_token + d.via.cart_attr)), h('td', null, num(d.via.shopify_journey)), h('td', null, num(d.noTouch))))))));
  }).catch(e => swap(body, h('p', { class: 'ap-err' }, (e && e.message) || 'Could not read the days.')));
  return sheet({ title: r.name, sub: 'Order coverage, by day', body });
}

export default {
  title: 'Tracking',
  controls: [],
  async load() {
    const [cov, px] = await Promise.all([loadCoverage('all'), loadPixel().catch(() => null)]);
    const names = Object.fromEntries((((px && px.brands) || [])).map(b => [b.act_id, b.name]));
    return { cov, names };
  },
  render(el, ctx, data) {
    abStyle(); apStyle();
    coveragePage(el, ctx, data);
  },
};
