/* Agency > All brands > Best sends and ads (Hiro's picture tab). One question: what worked best across every brand?
   One job: see the winning ads and emails side by side, as pictures, and open the one to copy from.

   Top to bottom:
     the question, the span toggle (Last 7 days | Last 30 days, ?days=30)
     Best ads       the 12 Meta ads with the most credited sales across every brand: the cover, the brand, the name,
                    sales, ROAS, spend. A tile opens the ad in its brand's Ads > Meta.
     Best emails    the 8 Klaviyo campaign sends with the most sales: a small picture of the email (a text shows its
                    words), the brand, the subject, sales and sales per person sent to. A tile opens the send.
     each card says which brands were not counted and why (a failed read is never a zero)
   Reads: best-reads.js. Ranking and words: best-model.js. No writes. The team and the owner only. */

import { h } from '../../kit/v7-dom.js';
import { card, seg, stateBox, pageAsk, rise, skeleton7, noPic, adTile, adWall } from '../../kit/v7.js';
import { addStyles, empty, put, swap, errorState } from '../../kit.js';
import { isV7 } from '../../look.js';
import { refresh } from '../../router.js';
import { adCreatives } from '../../metrics.js';
import { money as fmtMoney, x as fmtX } from '../../fmt.js';
import { canOpen } from '../approvals/model.js';
import { hashQuery, setParams } from '../plan/style.js';
import { messageFor } from '../email/reads.js';
import { FRAME_SANDBOX, safeDoc, shortDay } from '../email/v7-model.js';
import { addAgency7Css } from '../approvals/style7.js';
import { loadBest } from './best-reads.js';
import { setChoice } from '../../window.js';
import { SPANS, spanFrom, bestAds, bestSends, leaderLine, mixedCurrency } from './best-model.js';

const money = (v, cur) => fmtMoney(v, { cur, cents: false });
const perPersonFmt = (v, cur) => fmtMoney(v, { cur, cents: true });

const CSS = `
.bs7 .bs7-miss { margin: 4px 0 12px; color: var(--muted); font-size: var(--t1); line-height: 1.5; }
.bs7 .bs7-src { margin: 4px 0 12px; color: var(--muted); font-size: var(--t1); line-height: 1.5; max-width: 90ch; }
.bs7 .bs7-empty { padding: 8px 20px 16px; }
`;

const missLine = missed => (missed.length ? h('p', { class: 'bs7-miss' }, 'Not counted: ' + missed.map(m => m.name + ' (' + m.why + ')').join(', ') + '.') : null);
/* the kit's ad tile, with the brand over the name and its place in the row on the picture; the whole tile is the link */
const adOf = (r, i) => adTile({ ad: { id: r.id, name: r.name, thumb: r.thumb, mediaType: r.video ? 'video' : 'image' }, over: r.brand, rank: i + 1, href: r.href, set: r.set || null,
  stats: [{ label: 'Sales', value: money(r.sales, r.cur) }, { label: 'ROAS', value: r.roas != null ? fmtX(r.roas) : 'No data' },
    { label: 'Orders', value: r.orders != null ? String(Math.round(r.orders)) : 'No data' }, { label: 'Spend', value: r.spend != null ? money(r.spend, r.cur) : 'No data' }] });

function sendOf(r, i) {
  const stage = h('span', { class: 'l7-mail' }, skeleton7('line'));
  const a = adTile({ ad: { name: r.name }, pic: stage, over: r.brand, rank: i + 1, href: r.href, mail: true,
    stats: [{ label: 'Sales', value: money(r.sales, r.cur) }, r.perPerson != null ? { label: 'Per person', value: perPersonFmt(r.perPerson, r.cur) } : null].filter(Boolean),
    tags: [r.sent ? { text: shortDay(r.sent) } : null, { text: r.channel === 'sms' ? 'Text' : 'Email' }].filter(Boolean) });
  return { a, stage, r };
}

/* the email pictures: read two at a time (the worker keeps each sent message 30 days); a text shows its words */
function fillSends(slots, alive) {
  let i = 0;
  const next = () => {
    const x = slots[i++];
    if (!x || !alive()) return;
    messageFor(x.r.brandRef, x.r.messageId).then(res => {
      const msg = res && res.data;
      if (!msg || res.error) x.stage.replaceChildren(noPic({ words: 'No picture from Klaviyo' }));
      else if (msg.html && x.r.channel !== 'sms') x.stage.replaceChildren(h('iframe', { inert: '', onload: e => e.target.classList.add('on'), title: 'The email: ' + x.r.name, sandbox: FRAME_SANDBOX, referrerpolicy: 'no-referrer', tabindex: '-1', 'aria-hidden': 'true', srcdoc: safeDoc(msg.html) }));
      else x.stage.replaceChildren(h('span', { class: 'l7-mail-t' }, msg.text || 'No text'));
    }).catch(() => x.stage.replaceChildren(noPic({ words: 'No picture from Klaviyo' }))).finally(next);
  };
  next(); next();
}

let DRAWN = 0, FOCUS_SPAN = false;
/* a tile opens its brand's page on the same dates as this page, so the ad or send is on it (the dates are saved, like any pick) */
const sameDates = (box, span) => box.addEventListener('click', e => { if (e.target.closest('a.l7-at-open')) setChoice({ preset: span.preset, from: null, to: null }); });
function renderV7(el, ctx, d) {
  addAgency7Css();
  addStyles('best-v7', CSS);
  ctx.setHead({ title: 'All brands' });
  if (!d || d.refused) { el.replaceChildren(h('div', { class: 'l7 ag7' }, stateBox({ kind: 'noaccess', title: 'The team\'s page', text: 'Best sends and ads is for the team.' }))); return; }
  const my = ++DRAWN, alive = () => my === DRAWN && el.isConnected !== false;
  const span = d.span;
  const page = h('div', { class: 'l7 ag7 bs7' });
  const toggle = seg({ label: 'Dates', value: span.id, items: SPANS.map(s => ({ id: s.id, label: s.label })),
    onChange: id => { FOCUS_SPAN = true; setParams({ days: id === '7' ? null : id }); refresh(); } });
  page.append(pageAsk({ q: 'What worked best across every brand?', end: toggle }));

  /* ---- best ads ---- */
  const A = bestAds(d.ads, { top: 12 });
  const ac = card({ title: 'Best ads', win: span.label, cls: 'ag7-w12', sub: 'The Meta ads that were credited with the most sales, across every brand. Press one to open it.',
    answer: A.rows.length ? leaderLine(A.rows, 'ad') : null });
  const tiles = A.rows.map(adOf);
  ac.append(A.rows.length ? adWall(tiles, { label: 'Best ads' }) : h('div', { class: 'bs7-empty' }, stateBox({ kind: 'empty', title: 'No ad was credited with a sale', text: 'No Meta ad across the brands has a credited sale in ' + span.label.toLowerCase() + '.' })));
  put(ac, missLine(A.missed));
  ac.append(h('p', { class: 'bs7-src' }, 'Sales are Triple Whale’s last click credit for each ad, on the day of the order, for every brand. Spend is Meta’s own. Each brand’s own ' + span.label.toLowerCase() + ', in its own time zone. Meta only for now. Opening one sets the dates to ' + span.label.toLowerCase() + '.' + (mixedCurrency(A.rows) ? ' Brands sell in more than one currency; each is ranked on its own numbers, not converted.' : '')));
  page.append(rise(ac, 0));

  /* ---- best emails ---- */
  const S = bestSends(d.sends, { top: 8 });
  const sc = card({ title: 'Best emails and texts', win: span.label, cls: 'ag7-w12', sub: 'The campaign sends that sold the most, across every brand, as people saw them. Press one to open it.',
    answer: S.rows.length ? leaderLine(S.rows, 'send') : null });
  const slots = S.rows.map(sendOf);
  sc.append(S.rows.length ? adWall(slots.map(x => x.a), { label: 'Best emails and texts' }) : h('div', { class: 'bs7-empty' }, stateBox({ kind: 'empty', title: 'No send sold yet', text: 'No campaign send across the brands has Klaviyo sales in ' + span.label.toLowerCase() + '.' })));
  put(sc, missLine(S.missed));
  sc.append(h('p', { class: 'bs7-src' }, 'Sales are Klaviyo’s count for each send (orders Klaviyo ties to the send), not Triple Whale’s. Klaviyo lists each brand’s newest 60 sends. Flows are not included. Opening one sets the dates to ' + span.label.toLowerCase() + '.' + (mixedCurrency(S.rows) ? ' Brands sell in more than one currency; each is ranked on its own numbers, not converted.' : '')));
  page.append(rise(sc, 1));
  sameDates(page, span);
  el.replaceChildren(page);
  if (FOCUS_SPAN) { FOCUS_SPAN = false; const r = toggle.querySelector('[role="radio"][aria-checked="true"]'); if (r) requestAnimationFrame(() => r.focus()); }

  if (slots.length) fillSends(slots, alive);
  /* covers the creative read has not stored yet: asked once, swapped in place */
  const want = A.rows.filter(r => !r.thumb).map(r => r.id);
  if (want.length) adCreatives(want).then(got => {
    if (!alive()) return;
    A.rows.forEach((r, i) => { const c = got.get(r.id); if (c && c.thumb && !r.thumb) { const box = tiles[i].querySelector('.l7-nopic'); if (box) box.replaceWith(h('img', { src: c.thumb, alt: '', loading: 'lazy', decoding: 'async', referrerpolicy: 'no-referrer' })); } });
  }).catch(() => null);
}

export default {
  title: 'Best sends and ads',
  controls: [],
  async load(ctx) {
    if (!canOpen(ctx.session)) return { refused: true };
    if (!isV7()) return { old: true };
    return loadBest(ctx.session.brands, spanFrom(hashQuery()));
  },
  cleanup() { DRAWN++; },
  render(el, ctx, d) {
    if (d && d.old) { ctx.setHead({ title: 'All brands' }); return put(el, empty({ title: 'Best sends and ads is in the new look', text: 'Switch on the new look from the top bar to see every brand’s best ads and emails.' })); }
    el.replaceChildren();
    try { renderV7(el, ctx, d); } catch (e) { console.error(e); swap(el, errorState({ title: 'Could not draw Best sends and ads', text: (e && e.message) || '' })); }
  },
};
