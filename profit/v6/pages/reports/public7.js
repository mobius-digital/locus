/* The client's weekly report with what we learned, the plan and what we need (2026-12-21): report.html draws a report
   approved on the approval screen (Agency > Weekly reports) with the v7 cards. Loaded by public.js startPublic ONLY when
   the view carries parts; every other report keeps public.js's own page, untouched. It prints publicView's view and
   nothing else, and imports no session, router, shell or write (tests/reportparts.mjs). */

import { h, ic, svgNode } from '../../kit/v7-dom.js';
import { card, heroPanel, barChart, tile, stateChip, table7, nameCell, adTile, adWall, withTable, btn } from '../../kit/v7.js';
import { numText } from '../../kit/number.js';
import { sourceLogo, mark } from '../../icons.js';
import { datesLabel } from '../../fmt.js';
import { ORG_NAME } from '../../config.js';
import { layoutOrder } from '../../kit/blocks-catalog.js';
import { addReport7Css } from './style7.js';
import { learnedCard, planCards, needCard, openAd7 } from './parts7.js';

const SHEETS = ['app.css', 'kit/kit.css', 'v7.css', 'v7-system.css'];
const addDays = (s, n) => new Date(Date.parse(s + 'T12:00:00Z') + n * 864e5).toISOString().slice(0, 10);
/* the v7 sheets, once, before the first paint of the report */
function sheets() {
  document.documentElement.dataset.look = 'v7';
  return Promise.all(SHEETS.map(f => new Promise(done => {
    if (document.querySelector(`link[href="${f}"]`)) return done();
    const l = h('link', { rel: 'stylesheet', href: f });
    l.addEventListener('load', done); l.addEventListener('error', done); document.head.append(l);
  })));
}
const short = v => (Math.abs(v) >= 1000 ? '$' + (v / 1000).toFixed(Math.abs(v) % 1000 ? 1 : 0) + 'K' : '$' + Math.round(v));
const LOGO = { Meta: 'meta', Google: 'google', TikTok: 'tiktok', 'Email and SMS': 'klaviyo' };
const chip = c => { if (!c) return null; const [, n0, words] = /^(\S+)\s*(.*)$/.exec(c.text) || [null, c.text, '']; const n = n0.replace(/^\+(?=\d)/, 'Up ').replace(/^-(?=\d)/, 'Down '); return h('span', { class: 'l7-vs rp7-vs' }, stateChip(c.tone === 'up' ? 'good' : c.tone === 'down' ? 'bad' : null, n, { arrow: c.tone !== 'flat' }), words ? h('span', { class: 'rp7-lng' }, words) : null); };
const pair = el => { el.classList.add('wr7-pair'); return el; };
const w = (n, el) => { el.classList.add('rp7-w' + n); return el; };

function hero(v) {
  const [sales, ...rest] = v.tiles;
  const cur = x => numText(x, 'money', { cur: v.cur });
  const pts = v.days.filter(x => x.sales != null), phone = matchMedia('(max-width:767px)').matches;
  const need = v.parts.need, more = need.length - 1;
  const ask = !need.length ? '' : phone || need[0].title.length > 44 ? `${need.length} thing${more ? 's' : ''} we need from you` : 'We need: ' + need[0].title.replace(/^(The|A|An|Your)\b/, x => x.toLowerCase()) + (more ? ` and ${more} more` : '');
  const go = btn(ask, { onClick: () => document.getElementById('need')?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'center' }) });
  return heroPanel({ label: v.title, kids: [
    h('div', { class: 'rp7-hhead' }, h('p', { class: 'rp7-eye' }, 'Weekly report', ' · ', v.brand),
      h('div', { class: 'rp7-period' }, h('h1', { class: 'rp7-pname' }, datesLabel(v.start, v.end)), v.parts.need.length ? h('span', { class: 'wr7-go' }, go) : null)),
    h('p', { class: 'rp7-lbl' }, sales.label), h('div', { class: 'l7-hero-n rp7-big' }, h('span', { class: 'l7-hn' }, sales.value), chip(sales.change)),
    pts.length > 1 ? h('div', { class: 'rp7-bars' }, withTable(barChart({ points: pts.map(x => ({ label: x.label.split(' ')[1], sub: x.label.split(' ')[0], value: x.sales, tip: { t: x.label, v: cur(x.sales), s: x.spend != null ? 'Ad spend ' + cur(x.spend) : null } })), axis: short, height: phone ? 180 : 210,
      legend: [h('span', null, h('i', { class: 'sw' }), sales.label), h('span', null, h('i', { class: 'sb' }), 'Best day')] }),
      { cols: [{ key: 'd', label: 'Day', keep: true, sort: false }, { key: 's', label: 'Sales', num: true, keep: true, fmt: cur }, { key: 'p', label: 'Ad spend', num: true, keep: true, fmt: x => (x == null ? '' : cur(x)) }], rows: pts.map(x => ({ d: x.label, s: x.sales, p: x.spend })) })) : null,
    h('div', { class: 'l7-hstats rp7-tiles' }, rest.map(t => tile({ label: t.label, text: t.value, cls: 'l7-hstat', sub: h('div', { class: 'rp7-tsub' }, chip(t.change), t.sub ? h('span', { class: 'l7-wn' }, t.sub) : null) }))),
    h('p', { class: 'rp7-frz' }, ic('lock'), h('span', null, v.meta + ' ' + v.scope + '.' + (v.noCompare ? ' ' + v.noCompare : ''))),
  ] });
}
function channels(v) {
  if (!v.platforms.length && !v.split.length) return null;
  const c = card({ title: 'Where sales came from', win: datesLabel(v.start, v.end), cls: 'rp7-ch' });
  if (v.split.length) c.append(table7({ cols: [{ key: 'label', label: 'Sold on', sort: false }, { key: 'sales', label: 'Sales', num: true, keep: true, sort: false }, { key: 'share', label: 'Share', num: true, keep: true, sort: false, fmt: x => (x < 1 ? 'under 1%' : x + '%') }], rows: v.split, caption: 'Sales by where they were made' }));
  if (v.split.length && v.platforms.length) c.append(h('h3', { class: 'rp7-h3 wr7-h3' }, 'Sales credited to ads and email'));
  if (v.platforms.length) c.append(table7({ cols: [{ key: 'label', label: 'Channel', sort: false, fmt: x => nameCell({ mark: LOGO[x] ? svgNode(sourceLogo(LOGO[x], 18)) : null, label: x }) }, { key: 'spend', label: 'Ad spend', num: true, sort: false, fmt: x => x || 'No ad spend' }, { key: 'sales', label: 'Sales', num: true, keep: true, sort: false, fmt: (x, r) => x || r.note || '' }, { key: 'roas', label: 'ROAS', num: true, keep: true, sort: false, fmt: (x, r) => x || (r.sales && r.note) || (r.spend ? '' : 'n/a') }], rows: v.platforms, caption: 'Sales credited to each channel' }),
    h('p', { class: 'rp7-note' }, ic('info'), h('span', null, 'Ad sales are counted by Triple Whale (last click on each platform), email by Klaviyo. One order can count in more than one row, so compare the rows, do not add them up.')));
  return c;
}
function ads(v) {
  if (!v.topAds.length) return null;
  const val = (a, l) => (a.nums.find(n => n.label === l) || {}).value || '';
  const c = card({ title: 'Top ads', win: datesLabel(v.start, v.end), sub: (v.topAds.some(a => val(a, 'Orders')) ? 'Most sales first.' : 'Most spend first. No sales were credited to single ads this week.') + ' Press one to open it.' });
  c.append(adWall(v.topAds.map(a => adTile({ ad: { name: a.title, thumb: a.thumb, video: a.video }, stats: (val(a, 'Orders') ? [{ label: 'Orders', value: val(a, 'Orders') }, { label: 'CPA', value: val(a, 'CPA') }] : [{ label: 'Spend', value: val(a, 'Spend') }, { label: 'Sales', value: 'Not credited' }]).filter(s => s.value), onOpen: () => openAd7(a, datesLabel(v.start, v.end)) }))));
  return c;
}

/* The Summary opens with its first sentence in bold, when that sentence is short enough to be a headline. */
function summary(read) {
  const c = card({ title: 'Summary' }), m = /^(.{12,110}?[.!?])(?:\s+([\s\S]*))?$/.exec(read[0]);
  c.append(h('div', { class: 'rp7-read' }, m ? [h('p', { class: 'wr7-lead' }, m[1]), m[2] ? h('p', null, m[2]) : null] : h('p', null, read[0]), read.slice(1).map(x => h('p', null, x))));
  return c;
}

export async function renderPublic7(root, v) {
  document.title = `${v.brand}, ${v.title}`;
  await sheets();
  addReport7Css();
  const p = v.parts, order = layoutOrder({ order: Array.isArray(v.order) ? v.order : [] }, 'link', { client: true });
  const read = v.read.filter(Boolean);
  const MAKE = {
    /* the answer, and beside it the one thing only the client can do */
    read: () => [...(read.length && order.includes('plan') ? [w(7, summary(read)), w(5, needCard(p.need))].map(pair) : read.length ? [w(12, summary(read))] : []), p.learned.length ? w(12, learnedCard(p.learned, { win: datesLabel(v.start, v.end) })) : null],
    plan: () => planCards(p, datesLabel(addDays(v.end, 1), addDays(v.end, 7)), { start: addDays(v.end, 1), need: !(read.length && order.includes('read')) }).map(([c, n]) => pair(w(n, c))),
    by_platform: () => [channels(v)].filter(Boolean).map(c => w(12, c)), best_ads: () => [ads(v)].filter(Boolean).map(c => w(12, c)),
  };
  /* the lists sit right under the summary: they are what the client came for */
  const keys = [...['read', 'plan'].filter(k => order.includes(k)), ...order.filter(k => k !== 'read' && k !== 'plan' && MAKE[k])];
  root.className = 'l7 wr7-pub';
  root.replaceChildren(
    h('header', { class: 'wr7-top' }, svgNode(mark(26)), h('b', null, ORG_NAME)),
    ...(v.preview ? [h('p', { class: 'pr-preview', role: 'note' }, h('b', null, 'Preview, not sent yet. '), 'Only the team sees this. The client sees this page once the report is sent.')] : []),
    h('div', { class: 'l7 rp7' }, hero(v), h('div', { class: 'rp7-grid' }, keys.flatMap(k => MAKE[k]()).filter(Boolean)),
      v.earlier.length > 1 ? (c => { c.append(h('nav', { class: 'pr-older', 'aria-label': 'Earlier reports' }, v.earlier.map(x => h('a', { href: x.href, class: x.on ? 'on' : null, 'aria-current': x.on ? 'page' : null }, h('span', null, x.label), h('span', { class: 'pr-quiet' }, x.on ? 'Open now' : x.note))))); return c; })(card({ title: 'Earlier reports' })) : null),
    h('footer', { class: 'pr-foot' }, v.foot));
}
