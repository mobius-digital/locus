/* A prospect's store report (2026-12-21), drawn on the team's Prospects page. Team only: there is no prospect-facing
   page (Cole, 2026-12-23). Pure drawing: it takes the report and the team's nodes, and never reads or writes.

   Top to bottom: Our read (typed by us, for the team), the hero (what a new customer
   spends in their first year, the curve from the first order to a year, four tiles), subscriptions or one-time,
   when they come back, what they can pay for a new customer (break-even from the margin), how it is calculated. */

import { h } from '../../kit/v7-dom.js';
import { card, tile, fig, barChart, stackBar, heroPanel, howFold7, stateBox } from '../../kit/v7.js';
import * as M from './model.js';

export const CSS = `
.pv{display:grid;gap:16px;min-width:0}
.pv-two{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px;min-width:0}
@media(max-width:900px){.pv-two{grid-template-columns:minmax(0,1fr)}}
.pv-two{align-items:start}
.pv-two>.l7-card{display:flex;flex-direction:column;min-width:0}
.pv .l7-hero{min-height:0}
.pv .pv-hsub{padding:0 12px 24px;max-width:68ch;color:var(--hero-ink);opacity:.82;font-size:var(--t2);text-wrap:pretty}
.pv .pv-curve{padding:8px 4px 16px}
.pv .pv-split{padding:4px 0 8px}
.pv .pv-split .l7-key{display:none}
.pv .pv-srows{flex:1;display:grid;align-content:start;padding:4px 12px 12px}
.pv .pv-srow{display:grid;grid-template-columns:auto minmax(0,1fr) auto;align-items:center;gap:4px 12px;padding:14px 0;border-top:1px solid var(--line)}
.pv .pv-srow:first-child{border-top:0}
.pv .pv-srow i{width:10px;height:10px;border-radius:50%;align-self:center}
.pv .pv-srow span{color:var(--ink-2);font-weight:600}
.pv .pv-srow b{font-family:var(--display);font-size:var(--t4,28px);font-weight:700;font-variant-numeric:tabular-nums;line-height:1}
.pv .pv-srow small{grid-column:2 / -1;color:var(--muted);font-size:var(--t1)}
.pv .l7-hero .l7-xl,.pv .l7-hero .l7-gl span{color:var(--hero-ink-2)}
.pv .l7-hero .l7-val{left:50%;right:auto;transform:translateX(-50%);padding:2px 7px;border-radius:999px;opacity:1;color:var(--ink);background:color-mix(in oklab,var(--surface) 82%,transparent)}
.pv .l7-hero .l7-col:last-child .l7-flag{left:50%;right:auto;transform:translateX(-50%)}
:root[data-theme="dark"] .pv .l7-hero h2{text-shadow:0 1px 14px rgba(0,0,0,.55)}
@media (prefers-color-scheme: dark){:root:not([data-theme="light"]) .pv .l7-hero h2{text-shadow:0 1px 14px rgba(0,0,0,.55)}}
:root[data-theme="light"] .pv .l7-hero .l7-col:not(.best) .l7-bar{filter:brightness(.88)}
@media (prefers-color-scheme: light){:root:not([data-theme="dark"]) .pv .l7-hero .l7-col:not(.best) .l7-bar{filter:brightness(.88)}}
.pv ::placeholder{color:var(--muted);opacity:1}
.pv .pv-gaps{padding:0 4px 8px}
.pv .pv-bew{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:16px 24px;padding:0 12px 16px;align-items:start}
@media(max-width:760px){.pv .pv-bew{grid-template-columns:minmax(0,1fr)}}
.pv .pv-mtile{justify-self:end;width:min(100%,300px)}
@media(max-width:760px){.pv .pv-mtile{justify-self:stretch;width:auto}}
.pv .pv-margin{justify-self:end;width:min(100%,360px);padding:14px;border-radius:var(--r2);background:color-mix(in oklab,var(--ink) 4%,transparent)}
@media(max-width:760px){.pv .pv-margin{justify-self:stretch;width:auto}}
.pv .pv-bn{display:flex;align-items:baseline;gap:10px;flex-wrap:wrap}
.pv .pv-bn b{font-family:var(--display);font-size:var(--t5,44px);font-weight:700;letter-spacing:-.02em;line-height:1;font-variant-numeric:tabular-nums}
.pv .pv-bn span{color:var(--ink-2);font-weight:600}
.pv .pv-ladder{list-style:none;margin:16px 0 0;padding:0;display:grid;gap:10px}
.pv .pv-ladder li{display:grid;grid-template-columns:minmax(96px,auto) minmax(0,1fr) auto;align-items:center;gap:12px;font-size:var(--t2);color:var(--ink-2)}
.pv .pv-ladder i{display:block;height:10px;border-radius:999px;background:color-mix(in oklab,var(--ink) 22%,var(--surface))}
.pv .pv-ladder li:last-child i{background:linear-gradient(90deg,var(--ember-hi),var(--ember))}
.pv .pv-ladder li:last-child{color:var(--ink);font-weight:600}
.pv .pv-ladder b{font-variant-numeric:tabular-nums;font-weight:650;letter-spacing:0;color:var(--ink)}
.pv .pv-margin{display:grid;gap:8px;align-content:start}
.pv .pv-margin-r{display:flex;flex-wrap:wrap;align-items:flex-end;gap:8px}
.pv .pv-margin .l7-field{width:140px}
.pv .pv-margin p{margin:0;color:var(--muted);font-size:var(--t1);max-width:40ch}
.pv .pv-ed{padding:0 12px 12px;display:grid;gap:8px;max-width:744px}
.pv .pv-ed textarea{width:100%;min-height:96px;resize:vertical;font:inherit;font-size:15px;line-height:1.5;transition:min-height var(--d-fast,.15s) ease}
.pv .pv-ed textarea:focus,.pv .pv-ed.has textarea{min-height:132px}
.pv .pv-ed .l7-field>label{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
.pv .pv-ed-foot{display:flex;flex-wrap:wrap;align-items:center;gap:8px 12px}
.pv .pv-ed-foot small{color:var(--muted);font-size:var(--t1)}
.pv .pv-howrow{padding:4px 0;color:var(--muted);font-size:var(--t1);display:grid;gap:4px}
.pv .pv-howrow p{margin:0;max-width:72ch}
.pv .pv-howrow .l7-how{margin:0}
.pv .pv-howrow .l7-how summary{padding-left:0;margin-left:0}
`;

const curvePoints = r => {
  const pts = [{ label: 'First order', value: r.first_aov, tip: { t: 'First order', v: M.money(r.first_aov), s: 'Average first order' } }];
  for (const c of r.curve || []) {
    if (!M.ok(c.ltv)) continue;
    pts.push({ label: c.days + ' days', value: c.ltv, tip: { t: 'First ' + c.days + ' days', v: M.money(c.ltv), s: M.count(c.customers) + ' customers at least ' + c.days + ' days in' } });
  }
  return pts;
};

/** The report's cards. opts: { readNode (the top card: the team's Our read editor), marginNode (the team's margin box
    inside the break-even card), said (the margin words from the call) } */
export function reportCards(r, { readNode = null, marginNode = null, said = '' } = {}) {
  if (!r || !r.have) return [readNode, stateBox({ kind: 'empty', title: 'No orders to read yet', text: (r && r.reason) || 'The report fills in once their order history has loaded.' })].filter(Boolean);
  const out = [];
  if (readNode) out.push(readNode);

  /* the hero: one number, the curve behind it, the four that explain it */
  const headline = M.ok(r.ltv_365) ? r.ltv_365 : r.ltv_90;
  const head = h('div', { class: 'l7-card-h' }, h('h2', null, M.ok(r.ltv_365) ? 'What a new customer spends in their first year' : 'What a new customer spends in their first 90 days'),
    h('span', { class: 'l7-win' }, 'All order history'));
  const big = h('div', { class: 'l7-hero-n' }, fig(headline, v => M.money(v), { cls: 'l7-hn', label: 'Worth per new customer' }));
  const sub = h('p', { class: 'pv-hsub' }, M.historyLine(r));
  const pts = curvePoints(r);
  const curve = pts.length > 1 ? h('div', { class: 'pv-curve' }, barChart({ points: pts, axis: v => M.money(v, { cents: false }), best: false, bestAt: pts.length - 1, bestLabel: M.money(pts[pts.length - 1].value, { cents: false }), height: 200, labelEvery: 1, values: v => M.money(v, { cents: false }) })) : null;
  const t = (label, text, s) => tile({ label, text, sub: h('div', { class: 'l7-wn' }, s), cls: 'l7-hstat' });
  const back = M.ok(r.repeat_rate_365) ? r.repeat_rate_365 : r.repeat_rate_ever;
  const stats = h('div', { class: 'l7-hstats' },
    t('Worth in 90 days', M.money(r.ltv_90), 'per new customer'),
    t('Come back for a second order', M.pct(back), M.ok(r.repeat_rate_365) ? 'within a year' : 'so far'),
    t('Days to the second order', M.ok(r.days_to_second) ? String(Math.round(r.days_to_second)) : 'Not yet', 'half come back sooner'),
    t('Orders in a year', M.ok(r.orders_per_customer_365) ? String(r.orders_per_customer_365) : 'Not yet', 'per customer a year in'));
  out.push(heroPanel({ label: 'What a new customer is worth', kids: [head, big, sub, curve, stats].filter(Boolean) }));

  const two = h('div', { class: 'pv-two' });
  /* subscriptions or one-time */
  const s = r.subscription;
  const sc = card({ title: 'Subscribers or one-time?', sub: s ? pct2(s.share) + ' of paying orders came from a subscription, read from each order\'s sales channel.' : 'No order came through a subscription app, so every order here is one-time.' });
  if (s) {
    sc.append(h('div', { class: 'pv-split' }, stackBar({ label: 'Subscription or one-time orders', fmt: v => M.count(v) + ' orders', parts: [
      { label: 'Subscription', value: s.orders, color: SUB_C },
      { label: 'One-time', value: s.one_time_orders, color: ONE_C }] })),
    h('div', { class: 'pv-srows' },
      srow(SUB_C, 'Subscription orders, ' + M.pct(s.share), s.orders, s.aov), srow(ONE_C, 'One-time orders, ' + M.pct(100 - s.share), s.one_time_orders, s.one_time_aov)));
  }
  two.append(sc);
  /* when they come back */
  const gaps = (r.gap_buckets || []).filter(b => b.customers > 0 || b.to != null);
  const busy = M.busiestGap(r.gap_buckets);
  const gc = card({ title: 'When do they come back?', sub: busy ? 'Days from the first order to the second. The busiest stretch is ' + busy + '.' : 'No customer has made a second order yet.' });
  if (busy) gc.append(h('div', { class: 'pv-gaps' }, barChart({ points: gaps.map(b => ({ label: M.gapShort(b), value: b.customers, tip: { t: M.gapLabel(b) + ' days', v: M.count(b.customers) + ' customers', s: 'Second order this long after the first' } })),
    axis: v => String(Math.round(v)), best: true, bestLabel: 'Busiest', height: 200, labelEvery: 1 })));
  two.append(gc);
  out.push(two);

  /* what they can pay for a new customer: the year's number loud, the first order and 90 days as the steps to it */
  const be = r.break_even || {};
  const line = M.breakEvenLine(r, { said });
  const bc = card({ title: 'What can they pay for a new customer?', answer: line || (marginNode ? 'Type their margin to see what a new customer pays back.' : null) });
  const yr = M.ok(be.d365) ? be.d365 : be.d90;
  const left = h('div');
  if (M.ok(r.margin) && M.ok(yr)) {
    const steps = [['First order', be.first_order], ['In 90 days', be.d90], ['In a year', be.d365]].filter(([, v]) => M.ok(v));
    const top = Math.max(...steps.map(([, v]) => v), 1);
    left.append(h('div', { class: 'pv-bn' }, h('b', null, M.money(yr)), h('span', null, M.ok(be.d365) ? 'paid back in a year' : 'paid back in 90 days')),
      h('ol', { class: 'pv-ladder', 'aria-label': 'What a new customer pays back' }, steps.map(([k, v]) =>
        h('li', null, h('span', null, k), h('i', { style: 'width:' + Math.max(4, (v / top) * 100).toFixed(1) + '%', 'aria-hidden': 'true' }), h('b', null, M.money(v))))));
  }
  const right = marginNode || (M.ok(r.margin) ? h('div', { class: 'pv-mtile' }, tile({ label: 'Their margin', text: M.marginText(r.margin), sub: h('div', { class: 'l7-wn' }, 'after product, shipping and fees') })) : null);
  bc.append(h('div', { class: 'pv-bew' }, left, right));
  out.push(bc);
  return out;
}

/** Where these numbers come from: a quiet row under the report, not a card. */
export function howRow(r) {
  return h('div', { class: 'pv-howrow' },
    h('p', null, 'Every paying order the store ever took, read straight from Shopify. No names, emails or addresses are read or kept.'),
    howFold7({ lines: [
      'Paying orders only: test, cancelled, unpaid and $0 orders are out, and refunds come off.',
      'A customer is Shopify\'s customer id. Guest checkouts count as orders but not as customers.',
      'Worth in N days is what a customer spent from their first order to N days later, averaged over customers who are at least N days in.',
      'A subscription order is one whose sales channel was a subscription app.',
      'Pays back is worth times the margin.'], limits: r && r.products_note }));
}
const pct2 = v => M.pct(v);
const SUB_C = 'color-mix(in oklab, var(--ink) 72%, var(--surface))', ONE_C = 'color-mix(in oklab, var(--ink) 26%, var(--surface))';
const srow = (c, label, n, aov) => h('div', { class: 'pv-srow' }, h('i', { style: 'background:' + c, 'aria-hidden': 'true' }), h('span', null, label), h('b', null, M.count(n)),
  h('small', null, M.money(aov) + ' average order'));
