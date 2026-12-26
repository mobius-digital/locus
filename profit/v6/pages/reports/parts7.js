/* The cards for what we learned, the plan, what we need and what we said last week, in the v7 kit (2026-12-21, the
   approved mock). They take partsView's client-safe view (partsmodel.js) and nothing else. Used by report7.js (logged in)
   and public7.js (the client link), so this file imports no session, router or write. */

import { h, ic } from '../../kit/v7-dom.js';
import { card, stateChip, sheet7, statGrid } from '../../kit/v7.js';
import { SAID, planWeek } from './partsmodel.js';
import { addPartsCss } from './partscss.js';

const nWords = n => ['', 'One thing, and what we’re doing about it.', 'Two things, and what we’re doing about each one.', 'Three things, and what we’re doing about each one.'][n] || '';

/** One ad, opened: its picture beside its words and its numbers. */
export function openAd7(ad, win) {
  sheet7({ title: ad.title, wide: true, expand: true, body: h('div', { class: 'wr7-ad' + (ad.thumb ? '' : ' no') },
    ad.thumb ? h('span', { class: 'wr7-ad-pic' }, h('img', { src: ad.thumb, alt: '', referrerpolicy: 'no-referrer' }), ad.video ? h('i', { class: 'wr7-vid' }, 'Video') : null) : null,
    h('div', { class: 'wr7-ad-side' }, ad.body ? h('p', { class: 'wr7-copy' }, ad.body) : h('p', { class: 'l7-wn' }, ad.video ? 'A video ad.' : 'An image ad.'),
      h('section', { class: 'l7-shs' }, h('h3', null, 'Numbers'), statGrid(ad.nums.map(n => ({ label: n.label, value: n.value }))), h('p', { class: 'wr7-src' }, (win ? win + '. ' : '') + 'Sales, ROAS, CPA and orders by Triple Whale last click, the rest by Meta.')))) });
}

/* The first column is one shape on every row: the ad's own picture (press it to open the ad), or the number when the
   learning is not about one ad. */
const slot = (l, win) => {
  if (l.ad) return h('button', { type: 'button', class: 'wr7-pic', 'aria-label': 'Open the ad: ' + l.ad.title, onclick: () => openAd7(l.ad, win) },
    l.ad.thumb ? h('img', { src: l.ad.thumb, alt: '', loading: 'lazy', referrerpolicy: 'no-referrer' }) : h('span', { class: 'wr7-pic-t' }, l.ad.title),
    h('span', { class: 'wr7-pic-o', 'aria-hidden': 'true' }, 'Open'));
  return l.metric ? h('div', { class: 'wr7-pic num' }, h('span', { class: 'l7-num' }, l.metric.value), h('small', null, l.metric.label)) : null;
};
/** What we learned. win = the report's dates, for the ad's pop-up. */
export function learnedCard(learned, { win } = {}) {
  addPartsCss();
  const c = card({ title: 'What we learned', sub: nWords(learned.length), cls: 'wr7-big' });
  c.append(h('ol', { class: 'wr7-ls' }, learned.map(l => { const p = slot(l, win);
    return h('li', { class: 'wr7-l' + (p ? '' : ' plain') + (l.doing ? '' : ' nodo') }, p,
      h('div', { class: 'wr7-w' }, h('h3', null, l.title), l.text ? h('p', null, l.text) : null, l.ad && l.metric ? h('p', { class: 'wr7-m' }, h('b', { class: 'l7-num' }, l.metric.value), h('span', null, l.metric.label)) : null),
      l.doing ? h('div', { class: 'wr7-do' }, h('b', null, 'What we’re doing'), h('p', null, l.doing)) : null); })));
  return c;
}
const steps = xs => h('ol', { class: 'wr7-plan' }, xs.map((x, i) => h('li', null, h('i', { class: 'wr7-no', 'aria-hidden': 'true' }, i + 1), h('b', null, x.title), x.text ? h('span', null, x.text) : null)));
/** The plan's week, day by day: a step's number sits on each day its words name. null when no step names a day. */
export function weekStrip(plan, start) {
  addPartsCss();
  const wk = planWeek(plan, start);
  if (!wk) return null;
  return h('ol', { class: 'wr7-week', 'aria-label': 'The plan by day' }, wk.map(d => h('li', { class: d.steps.length ? 'on' : null, 'data-n': d.steps.join(' ') || null }, h('small', null, d.day), h('b', { class: 'l7-num' }, d.date),
    h('span', { class: 'wr7-dots' }, d.steps.map(n => h('i', { class: 'wr7-no', title: plan[n - 1].title, 'aria-label': 'Step ' + n }, n))))));
}
/** Plan for <dates>. start = the plan's Monday. */
export function planCard7(plan, dates, start) {
  addPartsCss();
  const c = card({ title: 'Plan for ' + dates, cls: 'wr7-big' });
  if (!plan.length) c.append(h('p', { class: 'l7-ans' }, 'No new plan in this report.'));
  else { const w = weekStrip(plan, start); if (w) c.append(w); c.append(steps(plan)); }
  return c;
}
/** What we said last Monday, and what happened to each line. */
export function lastCard(last) {
  addPartsCss();
  const c = card({ title: 'What we said last Monday', cls: 'wr7-big' });
  c.append(h('ul', { class: 'wr7-said' }, last.map(x => h('li', null, h('b', null, x.title), stateChip(SAID[x.status].tone, SAID[x.status].text, { arrow: false }), x.note ? h('span', { class: 'wr7-note' }, x.note) : null))));
  return c;
}
/** The plan with last Monday beside it, as [card, width in twelfths]. need = put the needs in here too (the Reports page;
 *  the client link sets them beside the Summary instead). */
export function planCards(p, dates, { start, need = false } = {}) {
  const plan = p.plan.length || p.last.length ? planCard7(p.plan, dates, start) : null, last = p.last.length ? lastCard(p.last) : null;
  if (need) return plan ? [[plan, 7], [needCard(p.need), 5], ...(last ? [[last, 12]] : [])] : p.need.length ? [[needCard(p.need), 12]] : [];
  return plan ? (last ? [[plan, 7], [last, 5]] : [[plan, 12]]) : [];
}
export function needCard(need) {
  addPartsCss();
  const c = card({ title: 'What we need from you', id: 'need', cls: need.length ? 'wr7-big wr7-need' : 'wr7-big' });
  c.append(need.length ? h('ul', { class: 'wr7-asks' }, need.map(x => h('li', null, h('b', null, x.title), x.text ? h('span', null, x.text) : null))) : h('p', { class: 'l7-ans' }, 'Nothing this week.'));
  if (need.length) c.append(h('p', { class: 'wr7-how' }, 'Answer us where we sent you this report.'));
  return c;
}
