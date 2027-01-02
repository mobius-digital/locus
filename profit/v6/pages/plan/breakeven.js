/* Plan > Break-even (Dec 14 2026, Rob's ask on the Yak call): the break-even calculator from the old app's Scenarios >
   ROAS (profit/calc.js roasMath), in the new look and open to a client login for its own brand.
   The one question: what MER do the ads need before they make money, and what does the month's goal leave per order?
   Top to bottom:
     ask       the question in one line
     inputs    average order, product margin, shipping per order, payment fees, monthly ad spend and the MER to test,
               filled from the brand's last 30 days (Store numbers) and the month's Store MER goal; every one editable
     answer    four tiles: break-even MER, break-even cost per order, profit per order at the MER tested, profit a month
     grid      profit a month for the spend at MER across and product margin down, the tested cell filled solid (no table until there is a margin)
   Math (beMath, pure, tests/breakeven.mjs): what an order keeps before ads = margin - fees - shipping / order, per dollar of
   sales. Break-even MER = 1 / that. Break-even cost per order = order x that. Profit = spend x (MER x that - 1).
   Reads: /api/client for this brand only (Profit's own read, reads.js readClient, so both pages know the same product cost) and goals.js goalFor for the MER goal. Writes nothing. */

import { h } from '../../kit/v7-dom.js';
import { addStyles } from '../../kit.js';
import { card, tile, field } from '../../kit/v7.js';
import { num } from '../../reads.js';
import { readClient } from './reads.js';
import { goalFor } from '../../goals.js';
import { localDate, addDays } from '../../window.js';
import { numText } from '../../kit/number.js';
import { addPlan7Css, planAsk } from './style7.js';

const fin = v => v != null && v !== '' && isFinite(+v);
const money = v => (fin(v) ? numText(+v, 'money') : '-');
const money2 = v => (fin(v) ? numText(+v, 'money_precise') : '-');
const ratio = v => (fin(v) ? numText(+v, 'ratio') : '-');
const signed = v => (fin(v) ? (v < 0 ? '−' : '') + money(Math.abs(v)) : '-');

/** The break-even math. In: { aov, margin (%), ship ($ an order), fees (%), spend ($ a month), mer (x) }.
    Out: { keep (share of each sales dollar left before ads), beMer, beCpa, perOrder, monthProfit, monthSales, orders,
    impossible (nothing left before ads) }. Pure. */
export function beMath({ aov, margin, ship = 0, fees = 0, spend = 0, mer } = {}) {
  const A = +aov || 0, m = (+margin || 0) / 100, f = (+fees || 0) / 100, s = +ship || 0;
  const keep = A > 0 ? m - f - s / A : null;
  const impossible = keep == null || keep <= 0;
  const beMer = impossible ? null : 1 / keep;
  const beCpa = impossible ? null : A * keep;
  const M = +mer || 0, S = +spend || 0;
  const monthSales = S * M, orders = A > 0 ? monthSales / A : null;
  const cpa = M > 0 && A > 0 ? A / M : null;
  const perOrder = keep == null || cpa == null ? null : A * keep - cpa;
  const monthProfit = keep == null ? null : S * (M * keep - 1);
  return { keep, beMer, beCpa, perOrder, monthProfit, monthSales, orders, cpa, impossible };
}

/** The starting numbers from a /api/client answer (store numbers, the web_ split when there is one). Pure.
    No product cost on the days: the brand's flat margin, as on Profit. It already holds delivery and fees, so those start at 0. */
export function startFrom(c) {
  const T = (c && c.totals) || {};
  const w = k => (T['web_' + k] != null ? T['web_' + k] : T[k]);
  const sales = num(w('sales')), orders = num(w('orders')), cogs = num(w('cogs')), fees = num(w('fees')), ship = num(w('ship_cost')), spend = num(T.spend);
  const r1 = v => Math.round(v * 10) / 10;
  const own = sales > 0 && cogs != null && cogs > 0 ? r1((1 - cogs / sales) * 100) : null;
  const flat = own == null && c && num(c.margin_pct) > 0 ? r1(num(c.margin_pct) * 100) : null;
  return {
    aov: sales > 0 && orders > 0 ? Math.round(sales / orders) : null,
    margin: own ?? flat, flat: flat != null,
    fees: flat != null ? 0 : sales > 0 && fees != null && fees > 0 ? r1(fees / sales * 100) : 3,
    ship: flat != null ? 0 : orders > 0 && ship != null && ship > 0 ? Math.round(ship / orders * 100) / 100 : 0,
    spend30: spend > 0 ? Math.round(spend) : null,
    planSpend: c && c.goals_planned && c.goals && num(c.goals.spend) > 0 ? Math.round(+c.goals.spend) : null,
  };
}

const CSS = `
.pl7-be-in { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px 16px; padding: 0 12px 12px; }
.pl7-be-tiles { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); }
.pl7-be-sub { font-size: var(--t1); color: var(--muted); line-height: 1.4; }
.pl7-be-grid { display: grid; gap: 2px; margin: 0 12px 8px; }
.pl7-be-grid > div { padding: 8px 8px; font-size: var(--t2); text-align: right; border-radius: var(--r3); white-space: nowrap; }
.pl7-be-grid .hd { color: var(--muted); font-size: var(--t1); }
.pl7-be-grid .hd.rh { padding-left: 0; text-align: left; align-content: center; }
.pl7-be-grid .c.up { background: color-mix(in srgb, var(--good) 16%, transparent); color: var(--ink); }
.pl7-be-grid .c.dn { background: color-mix(in srgb, var(--bad) 14%, transparent); color: var(--ink); }
.pl7-be-grid .c.on { background: var(--ink); color: var(--surface); font-weight: 600; }
@media (max-width: 760px) { .pl7-be-grid .rh span { display: block; } .pl7-be-in { grid-template-columns: repeat(2, minmax(0, 1fr)); } .pl7-be-tiles { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
`;

const MERS = [1.5, 2, 2.5, 3, 3.5, 4, 5];

function grid(v) {
  const own = +v.margin || 0, mg = Math.round(own);   // the typed margin to the tenth, so the solid cell says what the tile above says
  const margins = [...new Set([mg - 15, mg - 10, mg - 5, own, mg + 5].map(x => (x === own ? x : Math.min(95, Math.max(5, x)))))].sort((a, b) => a - b);
  const mers = [...new Set([...MERS, +(+v.mer).toFixed(2)].filter(x => x > 0))].sort((a, b) => a - b);
  const box = h('div', { class: 'pl7-be-grid l7-xs', role: 'table', 'aria-label': 'Profit a month by MER and margin', style: { gridTemplateColumns: `auto repeat(${mers.length}, minmax(max-content, 1fr))` } });
  box.append(h('div', { class: 'hd rh', role: 'columnheader' }, h('span', null, 'Margin ↓  '), h('span', null, 'MER →')), ...mers.map(x => h('div', { class: 'hd', role: 'columnheader' }, ratio(x))));
  for (const M of margins) {
    box.append(h('div', { class: 'hd rh', role: 'rowheader' }, M + '%'));
    for (const R of mers) {
      const p = beMath({ ...v, margin: M, mer: R }).monthProfit;
      const on = M === own && Math.abs(R - +v.mer) < 0.001;
      box.append(h('div', { class: 'c ' + (p >= 0 ? 'up' : 'dn') + (on ? ' on' : ''), role: 'cell', title: `${ratio(R)} MER at ${M}% margin: ${signed(p)} a month` }, signed(p)));
    }
  }
  return box;
}

function render(el, ctx, d) {
  addPlan7Css(); addStyles('pl7-be', CSS);
  const v = { aov: d.start.aov ?? '', margin: d.start.margin ?? '', ship: d.start.ship ?? 0, fees: d.start.fees ?? 3,
    spend: d.start.planSpend ?? d.start.spend30 ?? '', mer: d.goal ? +(+d.goal).toFixed(2) : 3 };
  const page = h('div', { class: 'l7 pl7' });
  page.append(planAsk('When do the ads pay for themselves?', 'Type your own numbers. Nothing here changes a goal or a setting.'));

  const out = h('div');
  const draw = () => {
    const m = beMath(v);
    const blank = ['aov', 'margin'].filter(k => v[k] === '' || v[k] == null);
    const tiles = h('div', { class: 'pl7-be-tiles l7-tray' },
      tile({ label: 'Break-even MER', text: blank.length ? '-' : m.impossible ? 'None' : ratio(m.beMer),
        sub: h('div', { class: 'pl7-be-sub' }, blank.length ? 'Needs your numbers above' : m.impossible ? 'Each order keeps nothing before ads: check the margin, fees and shipping.' : 'Store sales over ad spend where the ads stop losing money') }),
      tile({ label: 'Break-even cost per order', text: blank.length ? '-' : m.impossible ? 'None' : money2(m.beCpa), sub: h('div', { class: 'pl7-be-sub' }, 'The most the ads can spend to win one order') }),
      tile({ label: `Profit per order at ${ratio(v.mer)}`, text: blank.length ? '-' : signed(m.perOrder), sub: h('div', { class: 'pl7-be-sub' }, fin(m.cpa) ? `Ads cost ${money2(m.cpa)} an order at this MER` : '') }),
      tile({ label: 'Profit a month', text: blank.length ? '-' : signed(m.monthProfit), sub: h('div', { class: 'pl7-be-sub' }, fin(v.spend) && +v.spend > 0 ? `${money(m.monthSales)} in sales on ${money(v.spend)} of ads, before fixed costs` : 'Type a monthly ad spend') }));
    const say = blank.length ? `Type your ${blank.map(k => (k === 'aov' ? 'average order' : 'product margin')).join(' and ')} to see the break-even.`
      : m.impossible ? 'No MER breaks even with these numbers.'
      : `The ads break even at ${ratio(m.beMer)}. At ${ratio(v.mer)} ${+v.mer >= m.beMer ? 'each order makes' : 'each order loses'} ${money2(Math.abs(m.perOrder))} after its ads.`;
    const gridCard = blank.length ? null : card({ title: 'Profit a month, MER by margin', sub: `The same ${money(v.spend)} of ads a month in every cell. The solid cell is your numbers.`,
      how: { text: 'Profit = ad spend x (MER x what an order keeps - 1). What an order keeps = product margin - payment fees - shipping per order / order value, per dollar of sales. Before fixed costs (rent, salaries, the agency fee).', limits: 'MER here is store sales over all ad spend. Returns and discounts are not taken out unless the margin you type does.' } });
    if (gridCard) gridCard.append(grid(v));
    out.replaceChildren(h('p', { class: 'pl7-say' }, say), tiles, ...(blank.length ? [] : [h('div', { style: { height: 'var(--gap)' } }), gridCard]));
  };

  const inCard = card({ title: 'Your numbers', win: d.win, sub: `Filled from your last 30 days of store numbers${d.goalName ? ' and the ' + d.goalName : ''}. ${d.start.flat ? 'The margin is the flat one set for this brand, which already holds shipping and fees. ' : ''}Change any of them.` });
  const f = (key, label, hint, step) => {
    const x = field({ label, type: 'number', value: v[key] === '' || v[key] == null ? '' : String(v[key]), hint, step, min: 0,
      onInput: val => { v[key] = val === '' ? '' : +val; draw(); },
      validate: val => (val === '' || !isFinite(+val) || +val < 0 ? label + ' needs a number.' : '') });
    return x.el;
  };
  inCard.append(h('div', { class: 'pl7-be-in' },
    f('aov', 'Average order ($)', 'What one order brings in', 1),
    f('margin', 'Product margin (%)', 'Left after what the products cost', 1),
    f('ship', 'Shipping and packing per order ($)', 'What you pay, not what the customer pays', 0.5),
    f('fees', 'Payment fees (%)', 'Shopify and card fees on each sale', 0.1),
    f('spend', 'Ad spend a month ($)', 'All platforms', 100),
    f('mer', 'MER to test (x)', 'Store sales over ad spend', 0.05)));
  page.append(inCard, out);
  draw();
  el.replaceChildren(page);
}

export default {
  title: () => 'Break-even',
  controls: [],
  async load(ctx) {
    if (!ctx.brand) return null;
    const b = ctx.brand, today = localDate(b.tz), to = addDays(today, -1), from = addDays(today, -30);
    const [r, g] = await Promise.all([
      readClient(b, { from, to }),
      goalFor(b, 'store_mer', { date: today }).catch(() => null),
    ]);
    return { start: startFrom(r.data), goal: g && g.value, goalName: g && g.value ? g.name.replace(/^Goal /, 'goal ').replace(/^(\w+) goal/, '$1 goal') : null, win: 'Last 30 days' };
  },
  render(el, ctx, d) {
    if (!d) { el.replaceChildren(h('p', null, 'Pick a brand to see its break-even.')); return; }
    render(el, ctx, d);
  },
};
