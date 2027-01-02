/* #/gallery: every chart the app uses, on one page, grouped by the page it lives on (Home, Ads, Creative, Store,
   Customers, Plan, Reports, Agency). Every chart is the kit's own part (draw7.js hands the numbers over), so it looks here
   the way it looks on its page.
   Real data where a source exists: live GET reads through data.js read() and metrics.js (the brand in the address,
   yesterday and the days before it), and the customer journey files the local preview proxy serves (journeys.js).
   Everything else is marked Sample and drawn from sample.js (Northlake Golf, made up). Read only: no write, no
   approve, no send. Every chart has its exact values on hover, by keyboard and in its Table view. */

import { h, addStyles, swap } from '../../kit.js';
import * as K from '../../kit/v7.js';
import { numText } from '../../kit/number.js';
import { median } from '../../kit/gallery.js';
import { grainFor, bucketize, bucketRatio, bucketLabel, bucketTick } from '../../kit/grain.js';
import { openAd } from '../../kit/adcard.js';
import { videoPlayer } from '../../kit/admedia.js';
import { paceRow, paceWord } from '../../kit/monthpace.js';
import { pointName, dayTag } from '../../kit/ember.js';
import { sourceLogo } from '../../icons.js';
import { read, isSample } from '../../data.js';
import { session } from '../../session.js';
import { localDate, addDays, windowFor } from '../../window.js';
import { dayHours, adsTable, ads, metaDaily, changes, allBrandsMer, breakEven, adCreatives, storeRead, scopeOf, STORE_SCOPE } from '../../metrics.js';
import { goalFor } from '../../goals.js';
import { creditBySource, seasonOf, upcoming, hourTrend, LAST7_CAPTION } from '../home/homedata.js';
import { V7_CSS } from '../metric/v7.js';
import { addPlan7Css } from '../plan/style7.js';
import * as S from './sample.js';
import * as J from './journeys.js';
import { say, bars, line, rowsTable, stacks, pairs, split, walk, toGoal, tiles, heat, flow, ruler, month, hourStrips } from './draw7.js';
import { GALLERY7_CSS } from './style7.js';
import { newLookOnly } from '../kit/newlook.js';

const GROUPS = [['home', 'Home'], ['ads', 'Ads'], ['addetail', 'Ad detail'], ['creative', 'Creative'], ['store', 'Store'], ['customers', 'Customers'], ['plan', 'Plan'], ['saleday', 'Sale day'], ['reports', 'Reports'], ['agency', 'Agency']];
/* page book charts not drawn here yet (said on the page, so the lead line never overclaims) */
const TO_COME = ['Ad detail: lettered change pins between stacked panels', 'Customers > Overlap: survey vs last click, the pause test lanes, Meta spend by customer type', 'Customers > Repeat: customers by orders and days since last order, subscriptions', 'Store > Website: the funnel by device and landing page'];
/* change log words in plain English (the Changes page will own this map) */
const PLAIN = [[/campaign_group/gi, 'campaign'], [/adgroup|ad_set|adset/gi, 'ad set'], [/Campaign status updated:\s*Active/i, 'Campaign turned on'], [/Campaign status updated:\s*Paused/i, 'Campaign turned off'], [/Ad set status updated:\s*Active/i, 'Ad set turned on'], [/Ad set status updated:\s*Paused/i, 'Ad set turned off'], [/Ad status updated:\s*Active/i, 'Ad turned on'], [/Ad status updated:\s*Paused/i, 'Ad turned off'], [/\bstatus updated\b/i, 'status changed'], [/_/g, ' ']];
const plainChange = t => PLAIN.reduce((s, [re, to]) => s.replace(re, to), String(t || '')).replace(/\s+/g, ' ').trim().replace(/^./, c => c.toUpperCase());
const sum = (a, k) => a.reduce((t, r) => t + (+r[k] || 0), 0);
const div = (a, b) => (b > 0 && a != null ? a / b : null);
const range = (a, b) => (a === b ? pointName(a) : pointName(a) + ' to ' + pointName(b));
const settle = p => Promise.resolve().then(() => p).then(v => ({ ok: true, v }), e => ({ ok: false, e: String((e && e.message) || e) }));
const qParam = k => { try { return new URLSearchParams(String(location.hash).split('?')[1] || '').get(k); } catch { return null; } };

/* ---------- load: every real read at once, each allowed to fail on its own ---------- */
async function loadAll(ctx) {
  const s = session();
  const b = ctx.brand || (s.brands || [])[0] || null;
  const adsSlug = qParam('ads');
  const ab = (adsSlug && (s.brands || []).find(x => x.slug === adsSlug || x.id === adsSlug)) || b;
  const journeys = J.loadJourneys();
  if (!b) return { b: null, journeys: await journeys };
  const tz = b.tz || 'America/Chicago', y = addDays(localDate(tz), -1);
  const W = (from, to, br = b) => windowFor(br, { preset: 'custom', from, to });
  const id = encodeURIComponent(b.id);
  const [d90, store7, hy, hlw, metaY, ads7, meta7, ch, standing, goal, be, roasGoal, jr] = await Promise.all([
    /* store sales through storeRead: the online store figure when the read carries one (metrics.js STORE_SCOPE) */
    settle(read(`/api/client?act=${id}&from=${addDays(y, -89)}&to=${y}`).then(storeRead)),
    settle(read(`/api/hub/store?act=${id}&from=${addDays(y, -6)}&to=${y}&cmp=prev`)),
    settle(dayHours(b, y)), settle(dayHours(b, addDays(y, -7))),
    settle(adsTable(ab, 'meta', W(y, y, ab), {})),
    settle(ads(b, W(addDays(y, -6), y), {})),
    settle(metaDaily(ab, W(addDays(y, -6), y, ab), { compare: 'previous' })),
    settle(changes(b, W(addDays(y, -13), y))),
    settle(allBrandsMer()),
    settle(goalFor(b, 'store_mer', { date: y })), settle(breakEven(b, 'store_mer')), settle(goalFor(b, 'roas')),
    journeys]);
  /* Sources, Coming up, Sale day and By hour every brand on real reads (the same reads Home uses) */
  const today = localDate(tz);
  const others = (s.brands || []).filter(x => x && x.id && x.status !== 'paused').slice(0, 10);
  const [credit7, season, hToday, allHours] = await Promise.all([
    settle(creditBySource(b, W(addDays(y, -6), y), 'lastPlatformClick')), settle(seasonOf(b)), settle(dayHours(b, today)),
    Promise.all(others.map(x => settle(dayHours(x, localDate(x.tz || tz))).then(r => ({ b: x, r }))))]);
  /* a week's Meta read can come back too long to read in one answer: then read it a day at a time and join the days */
  let meta7d = meta7;
  if (!(meta7.ok && meta7.v && meta7.v.state === 'ok' && meta7.v.series.length)) {
    const days = await Promise.all(Array.from({ length: 7 }, (_, i) => addDays(y, i - 6)).map(d => settle(metaDaily(ab, W(d, d, ab), {}))));
    const series = days.flatMap(r => (r.ok && r.v && r.v.state === 'ok' ? r.v.series : []));
    if (series.length >= 5) meta7d = { ok: true, v: { state: 'ok', series, prev: null, byDay: true } };
  }
  /* thumbnails: the creative read, for the ads the wall and the stages table show */
  if (ads7.ok && Array.isArray(ads7.v) && ads7.v.length) {
    const top = ads7.v.slice().sort((p, q) => (q.spend || 0) - (p.spend || 0)).slice(0, 16);
    const cre = await adCreatives(top.map(a => a.id)).catch(() => new Map());
    top.forEach(a => { const c = cre.get(String(a.id)); if (c && c.thumb && !a.thumb) a.thumb = c.thumb; });
  }
  return { b, ab, y, tz, today, d90, store7, hy, hlw, metaY, ads7, meta7: meta7d, ch, standing, goal, be, roasGoal, journeys: jr, credit7, season, hToday, allHours };
}

/* ---------- one gallery item: a card with its question, the chart, then real or sample, whose numbers, and its page ---------- */
const money = say('money'), ratio = say('ratio'), count = say('count'), pct = say('pct');
const ok = v => v != null && v !== '' && isFinite(+v);
const svg = str => h('span', { html: str }).firstChild;
const tag = real => K.stateChip(real ? null : 'dash', real ? 'Real' : 'Sample');
function item(o, ...kids) {
  const c = K.card({ title: o.title, win: o.range, sub: o.answers, how: o.source.split(' · ').map(t => t.replace(/^./, x => x.toUpperCase()) + (/[.?]$/.test(t) ? '' : '.')), cls: o.wide ? 'wide' : '' });
  c.append(...kids.flat().filter(Boolean), h('p', { class: 'gx7-cap' }, tag(o.real), h('span', null, (o.real ? o.who : o.why || S.SAMPLE_BRAND) + '. On ' + o.page + '.')));
  return c;
}
const group = (id, label, items) => h('section', { class: 'gx7-group', id: 'gx-' + id, 'aria-labelledby': 'gx-h-' + id }, h('h2', { id: 'gx-h-' + id }, label), h('div', { class: 'gx7-grid' }, items.filter(Boolean)));
const tools = (...kids) => h('div', { class: 'gx7-tools' }, kids);
const note = (...kids) => h('p', { class: 'l7-note' }, kids);
const big = (value, f, ...kids) => h('div', { class: 'gx7-one' }, K.fig(value, say(f)), kids);
const jump = id => e => { e.preventDefault(); const t = document.getElementById(id); if (t) t.scrollIntoView({ block: 'start' }); };

export default {
  title: 'Chart gallery',
  controls: [],
  async load(ctx) { return newLookOnly() ? null : loadAll(ctx); },
  render(el, ctx, D) {
    const old = newLookOnly();
    if (old) { ctx.setHead({ title: 'Chart gallery' }); el.append(old); return; }
    addStyles('mx-v7-styles', V7_CSS); addPlan7Css(); addStyles('gallery-v7', GALLERY7_CSS);
    ctx.setHead({ title: 'Chart gallery' });
    const G = build(D);
    el.append(h('div', { class: 'l7 gx7' },
      h('div', { class: 'gx7-head' }, h('p', null, 'Every chart the app uses, grouped by the page it lives on. ', tag(true), ' reads live data. ', tag(false), ' has no source yet.'),
        h('details', null, h('summary', null, 'Still to come (' + TO_COME.length + ')'), h('ul', null, TO_COME.map(t => h('li', null, t)))),
        h('nav', { class: 'gx7-nav', 'aria-label': 'Page groups' }, [['themes', 'Light and dark'], ...GROUPS].map(([id, label]) => h('a', { class: 'l7-chip', href: '#gx-' + id, onClick: jump('gx-' + id) }, label)))),
      G.themes, ...GROUPS.map(([id, label]) => group(id, id === 'ads' && G.adsBrand ? label + ', ' + G.adsBrand : label, G[id]))));
  },
};

/* ======================= the charts ======================= */
const hour = i => ((i % 12) || 12) + (i % 24 < 12 ? ' AM' : ' PM'), hourTick = i => ((i % 12) || 12) + (i < 12 ? 'a' : 'p'), hourSpan = i => hour(i) + ' to ' + hour(i + 1);
function build(D) {
  const b = D.b, bn = b ? b.name : S.SAMPLE_BRAND;
  const realBrand = !isSample();
  /* store days: the real 90 day read, else the sample rows */
  const okRows = D.d90 && D.d90.ok && Array.isArray(D.d90.v.rows) && D.d90.v.rows.length;
  const rows = okRows ? D.d90.v.rows.slice().sort((p, q) => (p.date < q.date ? -1 : 1)) : S.sampleRows(D.y || '2026-11-28');
  const rReal = !!okRows && realBrand;
  const last = rows[rows.length - 1].date;
  const L7 = rows.slice(-7), P7 = rows.slice(-14, -7), L30 = rows.slice(-30), P30 = rows.slice(-60, -30);
  const r7 = range(L7[0].date, last), r30 = range(L30[0].date, last), r90 = range(rows[0].date, last);
  const who = (rng, brand = bn) => `${brand}, ${rng}`;
  const goalMer = D.goal && D.goal.ok && D.goal.v && D.goal.v.value > 0 ? +D.goal.v.value : 2.5;
  const beMer = D.be && D.be.ok && D.be.v && D.be.v.value > 0 ? +D.be.v.value : null;
  const goalReal = !!(D.goal && D.goal.ok && D.goal.v && D.goal.v.value > 0) && realBrand;
  const pts = (A, k) => A.map(r => ({ date: r.date, value: r[k] == null ? null : +r[k] }));
  const merOf = A => div(sum(A, 'sales'), sum(A, 'spend'));
  const beLine = beMer ? note('Break-even is ' + ratio(beMer) + '.') : null;
  /* a day row for a chart: its short name on the axis, the whole name on hover */
  const day = (d, value, more) => ({ label: pointName(d), t: dayTag(d), value, ...more });

  /* ---------- Home ---------- */
  const hy = D.hy && D.hy.ok && D.hy.v && Array.isArray(D.hy.v.sales) ? D.hy.v : null;
  const hlw = D.hlw && D.hlw.ok && D.hlw.v && Array.isArray(D.hlw.v.sales) ? D.hlw.v : null;
  const sh = S.sampleHours();
  const hours = hy ? hy.sales : sh.sales, lw = hlw ? hlw.sales : sh.last, merH = hy ? hy.mer : sh.mer;
  const hReal = !!hy && realBrand;
  const hourTotal = hy ? hy.total : sh.sales.reduce((t, v) => t + v, 0);
  const merEnd = (merH || []).filter(ok).pop();
  const dayName = hy ? dayTag(hy.date) : 'Sat, Nov 28';
  const heroFor = () => [h('p', { class: 'l7-lbl gx7-sub' }, 'Store sales. ' + scopeOf(hy).label + '.'), big(hourTotal, 'money', hlw ? K.vsLine(hourTotal, hlw.total, { fmt: money, word: 'the same day last week' }) : null,
      ok(merEnd) ? K.stateNote(merEnd >= goalMer ? 'good' : 'bad', K.goalWord(merEnd >= goalMer), 'Store MER ' + ratio(merEnd) + ', goal ' + ratio(goalMer) + (beMer ? ', break-even ' + ratio(beMer) : '')) : null),
    bars(hours.slice(0, 24).map((v, i) => ({ label: hourTick(i), t: hourSpan(i), value: v, prev: lw[i], mer: merH ? merH[i] : null })), { name: 'Store sales', when: 'Hour', prevName: 'Same day last week', bestLabel: 'Best hour', more: [{ key: 'mer', label: 'Store MER so far', f: 'ratio' }], height: 240 })];

  const TILES = [
    { label: 'Store sales', k: 'sales', f: 'money', v: A => sum(A, 'sales') },
    { label: 'Orders', k: 'orders', f: 'count', v: A => sum(A, 'orders') },
    { label: 'Ad spend', k: 'spend', f: 'money', v: A => sum(A, 'spend'), good: null },
    { label: 'Store MER', f: 'ratio', v: merOf, day: r => div(r.sales, r.spend) },
    { label: 'New customer MER', f: 'ratio', v: A => div(sum(A, 'new_rev'), sum(A, 'spend')), day: r => div(r.new_rev, r.spend) },
    { label: 'Cost per new customer', f: 'money', v: A => div(sum(A, 'spend'), sum(A, 'new_orders')), day: r => div(r.spend, r.new_orders), good: false },
  ];
  const trend7 = fn => L7.map(r => ({ label: dayTag(r.date), value: fn(r) }));
  const tileOf = t => ({ label: t.label, value: t.v(L7), f: t.f, prev: t.v(P7), word: 'the 7 days before', good: t.good, trend: trend7(r => (t.day ? t.day(r) : +r[t.k] || 0)) });
  /* Tiles on one day (Cole 11-29): store sales, ad spend and Store MER by the hour (running) against the same day last
     week; a metric with no hourly read falls back to the last 7 days by day and says so */
  const hPair = hy ? { d: hy, c: hlw, through: 24 } : { d: { sales: sh.sales, spend: sh.sales.map(v => (v == null ? null : v / 3)), mer: sh.mer, now: null }, c: { sales: sh.last, spend: sh.last.map(v => (v == null ? null : v / 3)), mer: null }, through: 24 };
  const dayTile = (label, key, f, good) => {
    const t = hourTrend(key, hPair, { isToday: false, dayLabel: dayName, cmpLabel: 'same day last week' });
    const v = key === 'store_mer' ? div(sum(hPair.d.sales.map(x => ({ x })), 'x'), sum(hPair.d.spend.map(x => ({ x })), 'x')) : key === 'store_sales' && hPair.d.total != null ? hPair.d.total : t ? t.series[t.series.length - 1].value : null;
    return { label, value: v, f, good, prev: t && t.ghost && t.change ? t.ghost.filter(ok).pop() : null, change: t && t.change ? t.change.deltaPct : null, word: 'the same day last week', trend: t ? t.series.map(p => ({ label: p.tip, value: p.value })) : null, note: t ? t.caption.split(' · ')[0] : 'No hourly read' };
  };
  const day7Tile = (label, f, fn, good) => ({ label, value: fn(L7.slice(-1)[0]), f, good, prev: fn(L7.slice(-2)[0]), word: 'the day before', trend: trend7(fn), note: LAST7_CAPTION });
  const oneDay = [dayTile('Store sales', 'store_sales', 'money', true), dayTile('Ad spend', 'ad_spend', 'money', null), dayTile('Store MER', 'store_mer', 'ratio', true),
    day7Tile('Orders', 'count', r => +r.orders || 0, true), day7Tile('New customer MER', 'ratio', r => div(r.new_rev, r.spend), true), day7Tile('Cost per new customer', 'money', r => div(r.spend, r.new_orders), false)];
  const metaSp = sum(L7, 'meta_spend'), googSp = sum(L7, 'google_spend'), allSp = sum(L7, 'spend');
  const spendRows = [{ id: 'meta', label: 'Meta', value: metaSp }, { id: 'google', label: 'Google', value: googSp }, { id: 'other', label: 'Other ad costs', value: Math.max(0, allSp - metaSp - googSp) }].filter(r => r.value > 0.5);
  /* 90 days: a bar a week, or a line by day */
  const g90 = grainFor({ from: rows[0].date, to: last }), span90 = { from: rows[0].date, to: last };
  const bucket = (x, g) => ({ label: bucketTick(x, g), t: bucketLabel(x, g) + (x.full === false ? ', ' + x.days + (x.days === 1 ? ' day' : ' days') : ''), value: x.value });
  const weekBox = h('div');
  const drawWeek = g => { const R = bucketize(pts(rows, 'sales'), g, span90).map(x => bucket(x, g)), o = { name: 'Store sales', when: g === 'day' ? 'Day' : g === 'week' ? 'Week' : 'Month', bestLabel: 'Best ' + g }; swap(weekBox, R.length > 14 ? line(R, o) : bars(R, o)); };
  drawWeek(g90.grain);
  const merWeek = bucketRatio(pts(rows, 'sales'), pts(rows, 'spend'), 'week', span90).map(x => bucket(x, 'week'));
  const mtd = rows.filter(r => r.date.slice(0, 7) === last.slice(0, 7));
  const goals = okRows && D.d90.v.goals && D.d90.v.goals_planned ? D.d90.v.goals : null;
  const dim = new Date(Date.UTC(+last.slice(0, 4), +last.slice(5, 7), 0)).getUTCDate(), gone = mtd.length / dim;
  const plans = goals ? [{ label: 'Store sales', value: sum(mtd, 'sales'), plan: +goals.sales }, { label: 'Ad spend', value: sum(mtd, 'spend'), plan: +goals.spend }] : [{ label: 'Store sales', value: 186400, plan: 240000 }, { label: 'Ad spend', value: 61200, plan: 80000 }];
  /* a pace is not a win or a miss yet, so it stays in ink; the line on the bar is how much of the month is gone */
  const pace = (r, share, kind, f = 'money') => { const p = paceRow({ value: r.value, plan: r.plan, format: f }); return { label: r.label, value: r.value, goal: r.plan * share, goalName: null, max: Math.max(r.plan, r.value), plain: true, f, note: p.text + ' · ' + paceWord(p, kind) }; };
  const paceKey = note('The line on each bar is how much of the month is gone.');
  const ch = D.ch && D.ch.ok && D.ch.v && D.ch.v.state === 'ok' ? D.ch.v.rows : null;
  const chRows = (ch || []).slice(0, 12).map(c => ({ when: c.at, who: c.actor || '', what: plainChange(c.summary || c.category || ''), on: c.objectName || '' }));
  const changeTable = K.table7({ caption: 'Changes', sortKey: 'when', rows: chRows.length ? chRows : [{ when: '2026-11-28T14:05:00Z', who: 'Maya', what: 'Budget $400 to $520', on: 'BFCM | New people' }, { when: '2026-11-28T09:40:00Z', who: 'Dev', what: 'Ad turned off', on: 'Tour Wedge static B' }],
    cols: [{ key: 'what', label: 'What changed', fmt: (v, r) => K.nameCell({ label: v, sub: r.on }) }, { key: 'who', label: 'Who', keep: true }, { key: 'when', label: 'When', keep: true, fmt: v => new Date(v).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit', timeZone: D.tz || 'America/Chicago' }) }] });

  /* Sources that add up: the hub's credited sales by source over the same 7 days, plus the rest of store sales */
  const cr = D.credit7 && D.credit7.ok && D.credit7.v && D.credit7.v.state === 'ok' ? D.credit7.v.rows : null;
  const SRC_IN = ['meta', 'google', 'tiktok', 'pinterest', 'email', 'klaviyo'];
  const srcReal = !!cr && rReal && cr.some(r => r.revenue > 0);
  const storeL7 = sum(L7, 'sales');
  const srcRows = srcReal ? (() => {
    const inStore = cr.filter(r => r.revenue > 0 && r.id !== 'amazon' && SRC_IN.includes(r.id));
    const credited = inStore.reduce((t, r) => t + r.revenue, 0);
    return [...inStore.map(r => ({ id: r.id, label: r.label || r.id, spend: (spendRows.find(x => x.id === r.id) || {}).value || 0, sales: r.revenue })),
      { id: 'none', label: 'Not credited to an ad', spend: 0, sales: Math.max(0, storeL7 - credited) }];
  })() : S.sampleSources.map(x => (x.id === 'other' ? { ...x, id: 'none' } : x));
  /* Coming up: the sale plan's phases and scheduled changes on a 14 day ruler from today */
  const sv = D.season && D.season.ok && D.season.v && D.season.v.state === 'ok' ? D.season.v : null;
  const today = D.today || last;
  const dIdx = d => Math.round((Date.parse(d + 'T12:00:00Z') - Date.parse(today + 'T12:00:00Z')) / 864e5);
  const upReal = !!sv && realBrand && (sv.phases.length || sv.scheduled.length);
  const lanesReal = upReal ? (() => {
    const ph = sv.phases.filter(p => p.start && dIdx(p.end || p.start) >= 0 && dIdx(p.start) <= 13).map(p => ({ from: Math.max(0, dIdx(p.start)), to: Math.min(13, dIdx(p.end || p.start)), label: p.name || 'Sale phase' }));
    const sc = upcoming({ phases: [], scheduled: sv.scheduled, today: addDays(today, -1), tz: D.tz, days: 14 }).map(x => ({ from: Math.max(0, dIdx(x.date)), to: Math.max(0, dIdx(x.date)), label: x.title }));
    const L = [{ label: 'Sales', items: ph }, { label: 'Changes', items: sc }].filter(l => l.items.length);
    return L.length ? { start: today, days: 14, today: 0, lanes: L } : null;
  })() : null;
  /* Sale day: today's hours (store sales, ad spend, running MER) under the sale phase that holds today */
  const ht = D.hToday && D.hToday.ok && D.hToday.v && Array.isArray(D.hToday.v.sales) ? D.hToday.v : null;
  const sdReal = !!ht && realBrand;
  const todayPhase = sv ? sv.phases.find(p => p.start && p.start <= today && (p.end || p.start) >= today) : null;
  /* Now sits on the last hour with sales (the hour in progress reads $0 until it syncs) */
  const sdNow = sdReal ? ht.sales.reduce((a, v, i) => (v > 0 ? i : a), ht.now != null ? Math.min(ht.now, 0) : 0) : null;
  const saleDayReal = sdReal ? { now: sdNow, phases: todayPhase ? [{ from: 0, to: 24, label: todayPhase.name }] : [],
    panels: [{ label: 'Store sales', values: ht.sales.slice(0, 24), format: 'money' }, { label: 'Ad spend', values: (ht.spend || []).slice(0, 24), format: 'money' }, ...(ht.mer ? [{ label: 'Running MER', values: ht.mer.slice(0, 24), format: 'ratio', kind: 'line' }] : [])] } : null;
  /* By hour, every brand: each brand's own today by hour */
  const bh = (D.allHours || []).filter(x => x.r && x.r.ok && x.r.v && Array.isArray(x.r.v.sales) && x.r.v.sales.some(v => v > 0));
  const bhReal = bh.length > 1 && realBrand;

  const home = [
    item({ title: 'Store sales by hour', range: dayName + ' · by hour', source: 'Bars: store sales, the best hour in ember · running store MER and the same day last week are on hover and in the table', real: hReal, who: who(dayName), answers: 'How did the day run, hour by hour, against goal and break-even?', page: 'Home, and the metric panel on a one day range', wide: true }, heroFor()),
    item({ title: 'Tiles', range: r7 + ' · vs the 7 days before', source: 'Store: Shopify or Triple Whale · spend: each platform', real: rReal, who: who(r7), answers: 'Is each headline number up or down, and how did it move day by day?', page: 'Home tiles, Reports scoreboard', wide: true }, tiles(TILES.map(tileOf))),
    item({ title: 'Tiles on one day', range: dayName + ' · by hour, or the last 7 days by day', source: 'By hour: store sales and ad spend as a running total, Store MER as the running MER, against the same day last week · no hourly read: the last 7 days by day, against the day before', real: hReal, who: who(dayName), answers: 'On a one day range, how did each headline number run through the day?', page: 'Home tiles on Today, Yesterday or any one day', wide: true }, tiles(oneDay)),
    item({ title: 'Store MER against goal', range: r7, source: 'Store sales / all ad spend', real: rReal, who: who(r7) + (goalReal ? '' : ', goal is sample'), answers: 'Is the store MER on goal, and how far over break-even?', page: 'Home MER tile, metric panel header' },
      toGoal([{ label: 'Store MER', value: merOf(L7), goal: goalMer, f: 'ratio', note: beMer ? 'Break-even ' + ratio(beMer) : null }])),
    item({ title: 'Ad spend by source', range: r7, source: 'Each platform’s own spend', real: rReal, who: who(r7), answers: 'Where did the ad money go?', page: 'Home Ad spend tile' }, split([{ parts: spendRows }], { when: 'Source' })),
    item({ title: 'Sources that add up', range: srcReal ? r7 : 'Nov 22 to 28', source: 'Spend: each platform · sales: Triple Whale pixel · the rest: store sales not credited to an ad', real: srcReal, who: who(r7), why: srcReal ? null : 'Sample: the credited sales read did not answer', answers: 'Which source brought the sales, and does it add up to the store total?', page: 'Home Sources block, Reports by platform' },
      split([{ title: 'Share of spend', parts: srcRows.filter(x => x.spend).map(x => ({ id: x.id, label: x.label, value: x.spend })) }, { title: 'Share of sales', parts: srcRows.map(x => ({ id: x.id, label: x.label, value: x.sales })) }], { when: 'Source' })),
    item({ title: 'Month pace', range: (goals ? '' : 'Sample plan · ') + mtd.length + ' of ' + dim + ' days', source: 'Bar: so far · line on the bar: share of the month gone', real: rReal && !!goals, who: who('month to date'), why: rReal ? bn + ' month to date, the plan is sample (no plan typed for this month)' : null, answers: 'Are we ahead of or behind the month’s plan?', page: 'Home Month pace, Plan Pace' }, toGoal(plans.map((r, i) => pace(r, gone, i ? 'spend' : 'sales'))), paceKey),
    item({ title: 'Store sales by day', range: r30, source: 'Solid: these 30 days · dashed: the 30 days before', real: rReal, who: who(r30), answers: 'How did sales move day by day?', page: 'Home, metric panel Chart' }, line(L30.map((r, i) => day(r.date, +r.sales, { prev: P30[i] ? +P30[i].sales || 0 : null })), { name: 'Store sales', prevName: 'The 30 days before' })),
    item({ title: 'Store sales by week', range: r90, source: 'Day and Week switch for 32 to 120 days · up to 14 bars, a line past that', real: rReal, who: who(r90), answers: 'How did sales move week by week (a cut week says how many days it holds)?', page: 'Home, metric panel, Reports month' }, g90.toggle ? tools(K.seg({ label: 'Group by', value: g90.grain, items: g90.toggle.map(g => ({ id: g, label: g[0].toUpperCase() + g.slice(1) })), onChange: drawWeek })) : null, weekBox),
    item({ title: 'Store MER by week', range: r90, source: 'Each week’s sales / that week’s spend, never a mean of daily MERs', real: rReal, who: who(r90), answers: 'Is MER holding week over week against goal?', page: 'Home, Plan Pace' }, bars(merWeek, { f: 'ratio', name: 'Store MER', when: 'Week', goal: goalMer, bestLabel: 'Best week' }), beLine),
    item({ title: 'Changes', range: range(addDays(last, -13), last), source: 'The change log, newest first', real: !!ch && chRows.length > 0 && realBrand, who: who('last 14 days'), answers: 'What did the team change, who, and when?', page: 'Home Changes, Changes page' }, changeTable),
    item({ title: 'Coming up', range: lanesReal ? range(today, addDays(today, 13)) : 'Next 14 days', source: lanesReal ? 'The sale plan’s phases and scheduled changes on one day ruler' : 'Sales, sends, ad switches and stock on one day ruler', real: !!lanesReal, who: who('next 14 days'), answers: 'What is about to happen on this brand?', page: 'Home Coming up, Plan Calendar', wide: true }, ruler({ ...(lanesReal || S.sampleLanes), label: 'Coming up' })),
  ];

  /* ---------- Ads ---------- */
  const m7 = D.meta7 && D.meta7.ok && D.meta7.v && D.meta7.v.state === 'ok' && D.meta7.v.series.length ? D.meta7.v : null;
  const abn = D.ab ? D.ab.name : bn;
  const mSeries = m7 ? m7.series.map(d => ({ date: d.date, spend: +d.spend || 0, revenue: +d.revenue || 0, purchases: +d.purchases || 0 })) : S.sampleRows(last).slice(-7).map(r => ({ date: r.date, spend: r.meta_spend, revenue: r.meta_spend * 2.1, purchases: Math.round(r.meta_spend / 38) }));
  const mReal = !!m7 && realBrand, mr = range(mSeries[0].date, mSeries[mSeries.length - 1].date);
  const mt = { spend: sum(mSeries, 'spend'), revenue: sum(mSeries, 'revenue'), purchases: sum(mSeries, 'purchases') };
  /* credited sales of 0 while spend > 0 is Triple Whale not read for these days, never a true zero */
  const notRead = mReal && mt.spend > 0 && !(mt.revenue > 0) && !(mt.purchases > 0);
  const kpi = (label, value, f, fn, credited) => ({ label, value, f, none: credited && notRead, note: credited && notRead ? 'Triple Whale has no credit for these days yet' : null, trend: mSeries.map(d => ({ label: dayTag(d.date), value: fn(d) })) });
  const mPrev = m7 && !notRead && Array.isArray(m7.prev && m7.prev.series) ? m7.prev.series : null;
  const mRows = mSeries.map((d, i) => day(d.date, d.spend, { sales: d.revenue, prev: mPrev && mPrev[i] ? +mPrev[i].revenue || 0 : null }));
  const roasG = D.roasGoal && D.roasGoal.ok && D.roasGoal.v && D.roasGoal.v.value > 0 ? +D.roasGoal.v.value : 2.5;
  const mt3 = D.metaY && D.metaY.ok && D.metaY.v && D.metaY.v.state === 'ok' && D.metaY.v.campaigns.length ? D.metaY.v : null;
  const yd = D.y ? pointName(D.y) : 'Nov 28';
  const tree = mt3 ? mt3.campaigns.slice().sort((p, q) => (q.spend || 0) - (p.spend || 0)).slice(0, 8) : [
    { id: 'a', name: 'BFCM 2026 | New people', level: 'campaign', spend: 2840, purchases: 61, revenue: 6900, roas: 2.43, cpa: 46.56, platformPurchases: 88, children: [{ id: 'a1', name: 'Black Friday | New people', level: 'adset', spend: 2400, purchases: 52, revenue: 6100, roas: 2.54, cpa: 46.15, platformPurchases: 74 }, { id: 'a2', name: 'Black Friday | Past buyers', level: 'adset', spend: 440, purchases: 9, revenue: 800, roas: 1.82, cpa: 48.89, platformPurchases: 14 }] },
    { id: 'b', name: 'Evergreen | CBO', level: 'campaign', spend: 920, purchases: 19, revenue: 2210, roas: 2.4, cpa: 48.42, platformPurchases: 27 },
    { id: 'c', name: 'Creator videos', level: 'campaign', spend: 210, purchases: 0, revenue: 0, roas: 0, cpa: null, platformPurchases: 2 }];
  const roasCell = v => (ok(v) ? K.goalCell(ratio(v), v >= roasG ? 'good' : 'bad') : '');
  const campCols = [{ key: 'name', label: 'Campaign', name: true }, { key: 'spend', label: 'Spend', num: true, keep: true, fmt: money }, { key: 'purchases', label: 'Sales', num: true, keep: true, fmt: (v, r) => (!v && r.spend > 0 ? K.stateChip(null, 'No sales') : count(v)) },
    { key: 'roas', label: 'ROAS', num: true, keep: true, fmt: roasCell }, { key: 'cpa', label: 'Cost per sale', num: true, keep: true, fmt: v => (ok(v) ? money(v) : '') }];
  const treeTable = K.treeTable7({ caption: 'Meta campaigns', rows: tree, sortKey: 'spend', cols: campCols, kids: r => (r.level === 'campaign' ? 'ad sets' : 'ads') }).el;
  const truth = tree.filter(r => r.platformPurchases != null).slice(0, 6).map(r => ({ name: r.name, says: r.platformPurchases, tw: r.purchases, gap: div(r.platformPurchases, r.purchases) }));
  const truthTable = K.table7({ caption: 'Meta and Triple Whale counts', rows: truth, cols: [{ key: 'name', label: 'Campaign' }, { key: 'says', label: 'Meta says', num: true, keep: true, fmt: count }, { key: 'tw', label: 'Triple Whale', num: true, keep: true, fmt: count }, { key: 'gap', label: 'Gap', num: true, keep: true, shade: 'high', fmt: v => (v == null ? 'No sales' : ratio(v)) }] });
  const gt = S.sampleGoogleTypes;
  const adsG = [
    item({ title: 'Meta headline numbers', range: mr, source: 'Spend: Meta · sales: Triple Whale last platform click' + (notRead ? ' (not read for these days)' : ''), real: mReal, who: who(mr, abn), answers: 'What did Meta spend and return this week, day by day?', page: 'Ads > Meta KPI strip', wide: true },
      tiles([kpi('Spend', mt.spend, 'money', d => d.spend), kpi('Credited sales', mt.revenue, 'money', d => d.revenue, true), kpi('ROAS', div(mt.revenue, mt.spend), 'ratio', d => div(d.revenue, d.spend), true), kpi('Sales', mt.purchases, 'count', d => d.purchases, true), kpi('Cost per sale', div(mt.spend, mt.purchases), 'money', d => div(d.spend, d.purchases), true)], { n: 5 })),
    item({ title: 'Spend and credited sales by day', range: mr, source: notRead ? 'Top: spend · credited sales: Triple Whale not read for these days' : 'Top: spend · bottom: credited sales' + (m7 && m7.byDay ? ' (read a day at a time)' : ', dashed the week before'), real: mReal, who: who(mr, abn), answers: 'Did spend turn into sales each day?', page: 'Ads > Meta daily chart' },
      K.withTable(h('div', null, h('h3', { class: 'gx7-sub' }, 'Spend'), bars(mRows, { name: 'Spend', best: false, height: 110, table: false }), h('h3', { class: 'gx7-sub' }, 'Credited sales'),
        notRead ? note('Credited sales not read.') : bars(mRows.map(r => ({ ...r, value: r.sales })), { name: 'Credited sales', prevName: 'The week before', height: 150, table: false })),
      rowsTable(mRows, { name: 'Spend', more: [{ key: 'sales', label: 'Credited sales', f: 'money' }] }))),
    item({ title: 'Google by type', range: 'Last 7 days', source: 'Share of spend over share of sales', real: false, answers: 'Which Google campaign type takes the money, and which returns it?', page: 'Ads > Google' },
      split([{ title: 'Share of spend', parts: gt.map(x => ({ label: x.label, value: x.spend })) }, { title: 'Share of sales', parts: gt.map(x => ({ label: x.label, value: x.sales })) }], { when: 'Type' })),
    item({ title: 'Budget pace', range: 'November so far', source: 'Bar: spent of the month budget · line on the bar: the month gone', real: false, answers: 'Will each platform land on its budget?', page: 'Ads health line, Plan Pace' }, toGoal(S.sampleBudgets.map(x => pace({ label: x.label, value: x.spent, plan: x.budget }, x.tick, 'spend'))), paceKey.cloneNode(true)),
    item({ title: 'TikTok against goal', range: 'Last 7 days', source: 'Triple Whale last platform click', real: false, answers: 'Is TikTok on goal?', page: 'Ads > TikTok tiles' }, toGoal(S.sampleTikTok.map(x => ({ label: x.label, value: x.value, goal: x.goal, f: x.format, low: x.better === 'down' })))),
    item({ title: 'Campaigns', range: yd, source: 'Spend: Meta · sales: Triple Whale last platform click · ROAS against the goal of ' + ratio(roasG) + ' · no sales flagged', real: !!mt3 && realBrand, who: who(yd, abn), answers: 'Which campaign, ad set and ad is on goal?', page: 'Ads > Meta tree (also Google, TikTok)', wide: true }, treeTable),
    item({ title: 'Truth check', range: yd, source: 'Meta’s own count next to Triple Whale’s, the gap as a ratio', real: !!mt3 && realBrand, who: who(yd, abn), answers: 'How far apart are Meta’s own count and the pixel’s?', page: 'Ads > Meta, Truth check column set' }, truthTable),
    item({ title: 'Search terms spend', range: 'Last 7 days', source: 'Sold, no sale, or not shown by Google', real: false, answers: 'How much search money bought nothing?', page: 'Ads > Google search terms' }, split([{ parts: S.sampleSearchSpend.map(x => ({ label: x.label, value: x.value })) }], { when: 'Search terms' })),
    item({ title: 'Amazon ledger', range: 'Last 7 days', source: 'Ordered sales down to net', real: false, answers: 'What does Amazon leave after fees and ads?', page: 'Ads > Amazon', wide: true }, walk(S.sampleAmazon, { label: 'Amazon ledger' })),
  ];

  /* ---------- Creative ---------- */
  const A7 = D.ads7 && D.ads7.ok && Array.isArray(D.ads7.v) && D.ads7.v.length ? D.ads7.v.slice().sort((p, q) => (q.spend || 0) - (p.spend || 0)) : null;
  const ar = range(addDays(last, -6), last);
  const wall = (A7 || []).slice(0, 8);
  const adCard = a => K.adTile({ ad: a, stats: [{ label: 'ROAS', value: ratio(a.roas) }, { label: 'CPA', value: money(a.cpa) }, { label: 'Sales', value: ok(a.purchases) ? String(Math.round(a.purchases)) : 'No data' }, { label: 'Spend', value: money(a.spend) }], set: a.adsetName ? { name: a.adsetName } : null, onOpen: x => openAd(x, { goal: null, mode: 'data' }), play: (x, done) => videoPlayer(x, { onClose: () => done() }) });
  const stageRows = (A7 || []).slice(0, 16).map(a => ({ ...a, hook: a.mediaType === 'video' ? a.hook : null, hold: a.mediaType === 'video' ? a.hold : null })).sort((p, q) => (q.hook != null) - (p.hook != null)).slice(0, 8);
  const sampleStage = [{ id: 's1', name: 'Tour Wedge UGC, deal on top', hook: 0.31, hold: 0.12, ctr: 0.018, cpa: 34.2 }, { id: 's2', name: 'Range Glove static', hook: null, hold: null, ctr: 0.011, cpa: 48.9 }, { id: 's3', name: 'Founder story video', hook: 0.24, hold: 0.09, ctr: 0.009, cpa: 61.0 }];
  const still = v => (v == null ? 'Still' : pct(v));
  const stageTable = K.table7({ caption: 'Hook, hold, click, buy', rows: stageRows.length ? stageRows : sampleStage, cols: [{ key: 'name', label: 'Ad' }, { key: 'hook', label: 'Hook', num: true, keep: true, shade: 'high', fmt: still }, { key: 'hold', label: 'Hold', num: true, keep: true, shade: 'high', fmt: still }, { key: 'ctr', label: 'CTR', num: true, keep: true, shade: 'high', fmt: pct }, { key: 'cpa', label: 'Cost per sale', num: true, keep: true, shade: 'low', fmt: v => (ok(v) ? money(v) : '') }] });
  const fat = S.sampleFatigue(), fatRows = fat.map((p, i) => ({ label: p.label, value: p.ctr / 100, freq: p.freq, x: i + 1 })), D7 = fatRows.findIndex(p => p.label === 'Day 7');
  const fatLine = (name, f, fn) => [h('h3', { class: 'gx7-sub' }, name + ', ' + say(f)(fn(fatRows[0])) + ' to ' + say(f)(fn(fatRows[fatRows.length - 1]))), line(fatRows.map(p => ({ ...p, value: fn(p) })), { name, f, height: 130, table: false, xs: fatRows.map(p => p.x), mark: { x: 7, y: fn(fatRows[D7]), label: 'Day 7' } })];
  const bySeries = (rs, ids) => rs.map(r => ({ label: r.label, parts: Object.fromEntries(r.parts.map(p => [p.id, p.value]).filter(([id]) => ids.includes(id))) }));
  const slots = 8, ownAt = 3;
  const creative = [
    item({ title: 'The ad wall', range: ar, source: 'Pictures: Meta · sales: Triple Whale last platform click', real: !!A7 && realBrand, who: who(ar), answers: 'Which ads are spending, and what do they bring back?', page: 'Creative > What works, Home Best ads, Reports', wide: true }, wall.length ? K.adWall(wall.map(adCard)) : K.stateBox({ kind: 'empty', title: 'No ads read for this range', compact: true })),
    item({ title: 'Hook, hold, click, buy', range: ar, source: 'Meta delivery · cost per sale: Triple Whale', real: stageRows.length > 0 && realBrand, who: who(ar), answers: 'Where does each ad lose people?', page: 'Creative > What works, Stages', wide: true }, stageTable),
    item({ title: 'New ads and launch pace', range: 'Last 12 weeks', source: 'Reached goal, missed, or still in the wait window', real: false, answers: 'How many new ads went out each week, and how many won?', page: 'Creative > What works' },
      stacks([{ id: 'hit', label: 'Reached goal' }, { id: 'miss', label: 'Missed', color: 'color-mix(in oklab, var(--ink) 30%, var(--surface))' }, { id: 'wait', label: 'Still waiting', color: 'color-mix(in oklab, var(--ink) 12%, var(--surface))' }], bySeries(S.sampleLaunches(), ['hit', 'miss', 'wait']), { f: 'count', when: 'Week', label: 'New ads by week' })),
    item({ title: 'Fatigue', range: 'Last 14 days', source: 'Two lines, each on its own axis · day 7 marked · first and last value in the title', real: false, answers: 'Is an ad wearing out (CTR down while frequency climbs)?', page: 'Creative > What works, ad detail' },
      K.withTable(h('div', null, fatLine('CTR', 'pct', p => p.value), fatLine('Frequency', 'ratio', p => p.freq)), rowsTable(fatRows, { f: 'pct', name: 'CTR', more: [{ key: 'freq', label: 'Frequency', f: 'ratio' }] }))),
    item({ title: 'Before and after a change', range: '7 days before vs since', source: 'Cost per sale', real: false, answers: 'Did the change help?', page: 'Creative changes, Changes, Reports', wide: true },
      pairs([{ id: 'a', label: '7 days before', color: 'var(--before)' }, { id: 'b', label: 'Since', color: 'var(--ink)' }], S.sampleDumbbell.map(r => { const [what, name] = r.label.split(': '); return { label: name, sub: what, t: r.label, parts: { a: r.a, b: r.b } }; }), { when: 'Change', label: 'Cost per sale before and after' })),
    item({ title: 'Creator ladder', range: 'Live now', source: slots + ' squares a creator: filled is live, dashed is waiting · a gap at ' + ownAt + ', where a creator gets their own ad set', real: false, answers: 'Which creators have their own ad set, and who is close?', page: 'Creative > Creators', wide: true },
      h('ul', { class: 'gx7-ladder' }, S.sampleCreators.map(r => h('li', null, h('b', null, r.label), h('span', { class: 'sq', 'aria-hidden': 'true' }, Array.from({ length: slots }, (_, i) => h('i', { class: (i < r.live ? 'on' : i < r.live + (r.waiting || 0) ? 'wait' : '') + (i === ownAt ? ' bar' : '') }))),
        h('small', null, `${r.live} live, ${r.waiting || 0} waiting. ${r.live >= ownAt ? 'Own ad set' : 'Shared ad set'}.`))))),
  ];

  /* ---------- Store ---------- */
  const st = D.store7 && D.store7.ok && D.store7.v && Array.isArray(D.store7.v.brands) && D.store7.v.brands[0] && D.store7.v.brands[0].cur ? D.store7.v.brands[0].cur : null;
  const stReal = !!st && realBrand;
  const cur = st || { gross: 104200, discounts: 14900, returns: 2100, shipping: 4300, revenue: 91500, sessions: 41200, carts: 3480, orders: 1180, new_revenue: 63100, returning_revenue: 28400, new_orders: 820, returning_orders: 360 };
  const NR14 = rows.slice(-14);
  const J0 = D.journeys[0];
  const firstProducts = ((J0.buy_next_product && J0.buy_next_product.top_by_column && J0.buy_next_product.top_by_column.order_1) || []).slice(0, 8);
  const pic = (src, name) => (src ? h('span', { class: 'gx7-pic' }, h('img', { src, alt: '', loading: 'lazy' }), name) : name);
  const heroRows = L30.map((r, i) => day(r.date, +r.sales, { prev: P30[i] ? +P30[i].sales || 0 : null, spend: +r.spend || 0, mer: div(r.sales, r.spend) }));
  /* order values in even $20 steps */
  const ov = S.sampleOrderValues(), step = 20, lo = Math.floor(Math.min(...ov) / step) * step, hi = Math.ceil(Math.max(...ov) / step) * step;
  const ovRows = Array.from({ length: (hi - lo) / step }, (_, i) => { const a = lo + i * step; return { label: '$' + a, t: '$' + a + ' to $' + (a + step), value: ov.filter(v => v >= a && v < a + step).length }; });
  const email = L30.map(r => day(r.date, div(r.email_rev, r.sales))), emailRead = email.some(r => r.value > 0);
  const grow = S.sampleListGrowth(last);
  const store = [
    item({ title: 'Sales, spend and MER by day', range: r30, source: 'Top: store sales, dashed the 30 days before · bottom: store MER against the goal · Store sales: ' + scopeOf(okRows ? D.d90.v : null).label, real: rReal, who: who(r30), answers: 'How did each day sell, and at what MER?', page: 'Store > Sales hero', wide: true },
      K.withTable(h('div', null, line(heroRows, { name: 'Store sales', prevName: 'The 30 days before', height: 200, table: false, more: [{ key: 'spend', label: 'Ad spend', f: 'money' }] }),
        line(heroRows.map(r => ({ ...r, value: r.mer, prev: null })), { name: 'Store MER', f: 'ratio', goal: goalMer, height: 150, table: false })), rowsTable(heroRows, { name: 'Store sales', prevName: 'The 30 days before', more: [{ key: 'spend', label: 'Ad spend', f: 'money' }, { key: 'mer', label: 'Store MER', f: 'ratio' }] })), beLine && beLine.cloneNode(true)),
    item({ title: 'Money walk', range: r7, source: 'Shopify: gross sales to store sales · Store sales: ' + STORE_SCOPE.all.label, real: stReal, who: who(r7), answers: 'What came off gross sales before it reached the store total?', page: 'Store > Sales, metric panel Breakdown', wide: true },
      walk([{ label: 'Gross sales', value: +cur.gross, kind: 'total' }, { label: 'Discounts', value: -cur.discounts }, { label: 'Returns', value: -cur.returns }, { label: 'Shipping charged', value: +cur.shipping }, { label: 'Store sales', value: +cur.revenue, kind: 'total' }], { label: 'Money walk' })),
    item({ title: 'New and returning', range: range(NR14[0].date, last), source: 'Triple Whale new vs returning revenue split', real: rReal, who: who(range(NR14[0].date, last)), answers: 'How much of each day came from new customers?', page: 'Store > Sales, Customers' },
      stacks([{ id: 'new', label: 'New customers' }, { id: 'ret', label: 'Returning', color: 'color-mix(in oklab, var(--ink) 26%, var(--surface))' }], NR14.map(r => day(r.date, null, { parts: { new: +r.new_rev || 0, ret: +r.ret_rev || 0 } })), { label: 'New and returning sales' })),
    item({ title: 'Website funnel', range: r7, source: stReal ? 'Shopify sessions, carts and orders' : 'Sessions to orders', real: stReal, who: who(r7), answers: 'Where do visitors drop out?', page: 'Store > Website' },
      K.funnel({ fmt: count, steps: st ? [{ label: 'Sessions', value: +st.sessions }, { label: 'Added to cart', value: +st.carts }, { label: 'Orders', value: +st.orders }] : S.sampleFunnel })),
    item({ title: 'First orders by product', range: J0.real ? 'Nov 30, 2025 to Nov 29, 2026' : 'Last 12 months', source: 'Each first order labeled by its main line', real: J0.real, who: J0.brand + ', first-time customers', answers: 'Which product brings new customers in?', page: 'Store > Products, Customers > Value' },
      K.rankBars({ label: 'First orders by product', rows: firstProducts.map(p => ({ label: pic(p.image_url, p.name), value: p.customers, valueText: count(p.customers), tip: { t: p.name, v: count(p.customers) + ' customers' } })) })),
    item({ title: 'Website steps, sessions as 100', range: 'Last 7 days', source: 'Each step as a share of sessions', real: false, answers: 'Where do visitors drop out, on one scale?', page: 'Store > Website' }, K.funnel({ steps: S.sampleFunnel, fmt: v => count(v) + ', ' + pct(v / S.sampleFunnel[0].value) })),
    item({ title: 'When people buy', range: 'Last 8 weeks', source: 'Orders by weekday and hour', real: false, answers: 'Which hours and days sell?', page: 'Store > Sales', wide: true }, heat(S.sampleWeekHours(), Array.from({ length: 24 }, (_, i) => hourTick(i)), { label: 'Orders by weekday and hour', when: 'Weekday', keys: ['Calm', 'Busy', 'Peak', 'No data'], keyTitle: 'Orders in the hour', hours: true })),
    item({ title: 'Order value', range: 'Last 7 days', source: ov.length + ' orders in $' + step + ' steps', real: false, answers: 'What do people spend per order?', page: 'Metric panel, AOV' }, bars(ovRows, { f: 'count', name: 'Orders', when: 'Order value', best: false }), note('The middle order is ' + money(median(ov)) + '.')),
    item({ title: 'Email share of store sales', range: r30, source: 'Triple Whale email and SMS revenue / store sales', real: rReal, who: who(r30), answers: 'How much of each day did email carry?', page: 'Store > Email and SMS' }, emailRead ? line(email, { name: 'Email share', f: 'pct' }) : K.stateBox({ kind: 'empty', title: 'No email sales read for these days', compact: true })),
    item({ title: 'Email sales by day', range: 'Last 14 days', source: 'Flows at the base, campaigns on top', real: false, answers: 'What did flows and campaigns each bring in?', page: 'Store > Email and SMS hero' },
      stacks([{ id: 'flows', label: 'Flows', color: K.channelColor('email') }, { id: 'camps', label: 'Campaigns', color: `color-mix(in oklab, ${K.channelColor('email')} 40%, var(--surface))` }], bySeries(S.sampleEmailDays(last), ['flows', 'camps']).map(r => ({ ...r, t: dayTag(r.label), label: pointName(r.label) })), { label: 'Email sales by day' })),
    item({ title: 'List growth', range: 'Last 14 days', source: 'Joined beside left · net is joined less left', real: false, answers: 'Is the list growing?', page: 'Store > Email and SMS' },
      pairs([{ id: 'up', label: 'Joined' }, { id: 'down', label: 'Left', color: 'color-mix(in oklab, var(--ink) 24%, var(--surface))' }], grow.map((r, i) => ({ label: i % 3 === 0 || i === grow.length - 1 ? pointName(r.label) : '', t: dayTag(r.label), net: r.up - r.down, parts: { up: r.up, down: r.down } })), { f: 'count', when: 'Day', label: 'List growth', more: [{ key: 'net', label: 'Net', f: 'count' }] })),
    item({ title: 'Restocks', range: 'Factory orders', source: 'Placed to lands, late orders say by how much', real: false, answers: 'When does stock land, and is any order late?', page: 'Store > Products' },
      ruler({ start: '2026-11-09', days: 46, today: 20, label: 'Restocks', wide: false, lanes: S.sampleRestocks.map(r => ({ label: r.label, items: [{ from: r.from, to: r.to, label: 'Ordered to lands', late: r.late }] })) })),
    item({ title: 'What the pixel saw', range: 'Last 7 days', source: 'Triple Whale pixel against Shopify', real: false, answers: 'How much of the store does the pixel see?', page: 'Store > Website' }, toGoal(S.sampleCoverage.map(r => ({ label: r.label, value: r.value, max: r.max, plain: true, goalName: null, f: 'count', note: 'of ' + count(r.max) + ' · ' + pct(r.value / r.max) })))),
    item({ title: 'Conversion, last week to this week', range: 'This week vs last', source: 'Points of conversion each step added or took away', real: false, answers: 'Which step moved the conversion rate?', page: 'Store > Website', wide: true }, walk(S.sampleBridge.map(r => ({ ...r, value: r.value / 100 })), { f: 'pct', label: 'Conversion bridge' })),
  ];

  /* ---------- Customers (journey files) ---------- */
  const jBox = h('div', { class: 'gx7-jbox' });
  const drawJ = j => swap(jBox, ...customersFor(j));
  drawJ(D.journeys[0]);
  const customers = [h('div', { class: 'wide gx7-jbox' }, D.journeys.length > 1 ? h('div', { class: 'gx7-tools' }, h('span', { class: 'l7-lbl' }, 'Customer journeys for'), K.seg({ label: 'Brand', value: D.journeys[0].key, items: D.journeys.map(j => ({ id: j.key, label: j.brand })), onChange: k => drawJ(D.journeys.find(j => j.key === k)) })) : null, jBox)];

  /* ---------- Plan ---------- */
  const cm = rows.filter(r => r.cm != null);
  const cmRows = (cm.length ? cm : S.sampleRows(last)).slice(-30);
  const cmReal = rReal && cm.length > 0;
  const prof = (cm.length ? L7 : S.sampleRows(last).slice(-7));
  const cumGoal = goals ? +goals.sales : 240000;
  const dates = Array.from({ length: dim }, (_, i) => last.slice(0, 8) + String(i + 1).padStart(2, '0'));
  let sofar = 0; const run = dates.map(d => { const r = mtd.find(x => x.date === d); if (!r) return null; sofar += +r.sales || 0; return sofar; });
  const planLine = dates.map((_, i) => cumGoal * (i + 1) / dim), done = mtd.length;
  const paceEnd = done ? sofar / done * dim : null;
  const proj = done && done < dim ? dates.map((_, i) => (i < done - 1 ? null : sofar + (i - done + 1) * (sofar / done))) : null;
  const paceRows = dates.map((d, i) => ({ label: pointName(d), t: dayTag(d), value: run[i], plan: planLine[i] }));
  const splitNow = [{ id: 'meta', label: 'Meta', value: sum(mtd, 'meta_spend') }, { id: 'google', label: 'Google', value: sum(mtd, 'google_spend') }].filter(x => x.value > 0);
  const nov = last.slice(5, 7) === '11';
  const left = A => sum(A, 'sales') - sum(A, 'cogs') - sum(A, 'ship_cost') - sum(A, 'fees') - sum(A, 'spend');
  const ue = S.sampleUnit, pd = S.sampleProfitDays(last).map(x => ({ label: pointName(x.label), t: dayTag(x.label), value: x.profit, plan: x.plan, short: x.plan > x.profit ? x.plan - x.profit : null, spend: x.spend }));
  const posNeg = (R, more, o) => K.withTable(K.posNegBars({ points: R.map(r => ({ label: r.label, value: r.value, tip: { t: r.t, rows: [{ name: 'Left after ads', value: money(r.value), on: true }, ...more.filter(m => ok(r[m.key])).map(m => ({ name: m.label, value: money(r[m.key]) }))] } })), axis: v => (v < 0 ? '-' : '') + '$' + (Math.abs(v) >= 1000 ? +(Math.abs(v) / 1000).toFixed(1) + 'K' : Math.round(Math.abs(v))), legend: ['Left after ads', 'Best day', 'Lost money'], ...o }), rowsTable(R, { name: 'Left after ads', when: o.when, more }));
  const plan = [
    item({ title: 'Running sales against the plan', range: 'Month to date, by day', source: 'Solid: sales so far · dashed: the plan spread evenly · dotted: the same daily pace to the month end', real: rReal, who: who('month to date') + (goals ? '' : ', plan is sample'), answers: 'Will the month land on plan?', page: 'Plan > Pace hero', wide: true },
      K.withTable(h('div', { class: 'l7-linec', style: { height: '280px' } }, K.paceLine({ days: dates, run, plan: planLine, proj, goal: cumGoal, fmt: money, axis: v => '$' + Math.round(v / 1000) + 'K', from: pointName(dates[0]), to: pointName(dates[dim - 1]), legend: ['Store sales so far', 'Even pace to the plan', proj ? 'At this pace: ' + money(paceEnd) + ' by ' + pointName(dates[dim - 1]) : '', 'Plan ' + money(cumGoal)],
        tip: i => ({ t: dayTag(dates[i]), rows: [{ name: run[i] != null ? 'Sales so far' : 'At this pace', value: money(run[i] != null ? run[i] : proj ? proj[i] : null), on: true }, { name: 'Even pace', value: money(planLine[i]) }] }) })), rowsTable(paceRows.slice(0, done), { name: 'Sales so far', more: [{ key: 'plan', label: 'Even pace', f: 'money' }] }))),
    item({ title: 'The month on a calendar', range: 'This month', source: 'A sales column in every day, one scale', real: rReal, who: who('this month') + (nov ? ', the sale label is sample' : ''), answers: 'Which days carried the month?', page: 'Plan > Calendar month grid' },
      month(dates.map(d => { const r = mtd.find(x => x.date === d); return { date: d, value: r ? +r.sales : null, sale: nov && +d.slice(8) >= 26 && +d.slice(8) <= 30 ? 'BFCM' : null }; }))),
    item({ title: 'Budget split', range: 'This month vs next month', source: 'This month: spent · next month: the plan', real: false, why: rReal ? bn + ' spend so far; next month’s plan is sample' : null, answers: 'How does next month’s money split by platform?', page: 'Plan > Month plan' },
      split([{ title: 'Spent so far', parts: splitNow.length ? splitNow : S.samplePlanSplit.now }, { title: 'Next month plan', parts: S.samplePlanSplit.next }], { when: 'Platform' })),
    item({ title: 'Where each dollar of sales went', range: range(prof[0].date, prof[prof.length - 1].date), source: 'Store sales less product, shipping, fees and ads', real: cmReal, who: who(r7), answers: 'What is left after costs and ads?', page: 'Plan > Profit statement', wide: true },
      walk([{ label: 'Store sales', value: sum(prof, 'sales'), kind: 'total' }, { label: 'Product cost', value: -sum(prof, 'cogs') }, { label: 'Shipping', value: -sum(prof, 'ship_cost') }, { label: 'Fees', value: -sum(prof, 'fees') }, { label: 'Ad spend', value: -sum(prof, 'spend') }, { label: 'Left after ads', value: left(prof), kind: 'total' }], { label: 'Where each dollar went' })),
    item({ title: 'Does each day cover its ads?', range: range(cmRows[0].date, cmRows[cmRows.length - 1].date), source: 'Contribution after ads, above or below $0', real: cmReal, who: who(r30), answers: 'Which days lost money after ads?', page: 'Plan > Profit', wide: true },
      posNeg(cmRows.map(r => day(r.date, +r.cm || 0, { sales: r.sales, spend: r.spend })), [{ key: 'sales', label: 'Store sales', f: 'money' }, { key: 'spend', label: 'Ad spend', f: 'money' }], { label: 'Contribution after ads by day' })),
    /* from the page book, Sample until their sources exist */
    item({ title: 'Profit by day under the spend steps', range: 'Last 21 days', source: 'Top: left after ads, the plan and how short a day fell on hover · bottom: ad spend', real: false, answers: 'Which days fell short of plan after a spend change?', page: 'Plan > Profit', wide: true },
      posNeg(pd, [{ key: 'plan', label: 'Plan', f: 'money' }, { key: 'short', label: 'Short by', f: 'money' }, { key: 'spend', label: 'Ad spend', f: 'money' }], { label: 'Profit by day', height: 180 }), h('h3', { class: 'gx7-sub' }, 'Ad spend'), K.stepChart({ points: pd.map(x => ({ label: x.t, value: x.spend })), fmt: money, axis: v => '$' + (v / 1000) + 'K', label: 'Ad spend by day', from: pd[0].label, to: pd[pd.length - 1].label })),
    item({ title: 'One first order, dollar by dollar', range: 'Last 30 days', source: 'Average first order split into costs and what is left', real: false, answers: 'Does a first order pay for its own costs and the cost of getting it?', page: 'Plan > Profit, Customers > Value', wide: true },
      walk([{ label: 'First order', value: ue.aov, kind: 'total' }, ...ue.parts.map((p, i) => (i === ue.parts.length - 1 ? { label: p.label, value: p.value, kind: 'total' } : { label: p.label, value: -p.value }))], { label: 'One first order' })),
  ];

  /* ---------- Ad detail (Sample) ---------- */
  const ret = S.sampleRetention;
  const addetail = [
    item({ title: 'The ad’s life', range: 'Since launch', source: 'On and off spans, its ad set, and dated changes on one ruler', real: false, answers: 'When was the ad on, and what changed around it?', page: 'Ad detail header', wide: true }, ruler({ ...S.sampleAdLife, label: 'The ad’s life' })),
    item({ title: 'Sales by attribution window', range: 'Last 7 days', source: 'Meta windows next to Triple Whale last click', real: false, answers: 'How much does the count depend on the window?', page: 'Ad detail, Truth check' },
      K.table7({ caption: 'Attribution windows', rows: S.sampleWindows, cols: [{ key: 'window', label: 'Window' }, { key: 'sales', label: 'Sales', num: true, keep: true, shade: 'high', fmt: count }, { key: 'cpa', label: 'Cost per sale', num: true, keep: true, shade: 'low', fmt: money }] })),
    item({ title: 'Its ad set', range: 'Last 7 days', source: 'Share of the ad set’s spend per ad · at 70% or more, one ad is the set’s anchor', real: false, answers: 'Is this ad the anchor of its set?', page: 'Ad detail, ad set first' },
      K.rankBars({ label: 'Share of the ad set', best: false, rows: S.sampleSetSpend.map(x => ({ label: x.label, value: x.value, valueText: pct(x.value), sub: x.value >= 0.7 ? 'The anchor of the set' : null, tip: { t: x.label, v: pct(x.value), s: 'of the ad set’s spend' } })) })),
    item({ title: 'Video retention', range: 'Last 7 days', source: 'Share still watching at each quarter · lighter line: the median of the brand’s videos', real: false, answers: 'Where do people stop watching, against our usual video?', page: 'Ad detail' },
      line(ret.labels.map((l, i) => ({ label: l, t: l + ' watched', value: ret.ad[i], prev: ret.median[i] })), { f: 'pct', name: 'This ad', prevName: 'Median video', solid: true, when: 'Point in the video' })),
    item({ title: 'Spend by placement', range: 'Last 7 days', source: 'Biggest placement first', real: false, answers: 'Where is Meta showing the ad?', page: 'Ad detail' },
      (() => { const t = sum(S.samplePlacements, 'value'); return K.rankBars({ label: 'Spend by placement', best: false, rows: S.samplePlacements.map(p => ({ label: p.label, sub: pct(p.value / t), value: p.value, valueText: money(p.value), tip: { t: p.label, v: money(p.value), s: pct(p.value / t) + ' of spend' } })) }); })()),
    item({ title: 'First click, last click and Meta', range: 'Last 7 days', source: 'First click and last click: Triple Whale · the third bar: Meta’s own count', real: false, answers: 'Does the ad open sales, close them, or only claim them?', page: 'Ad detail, Customers > Overlap', wide: true },
      pairs([{ id: 'a', label: 'First click' }, { id: 'b', label: 'Last click' }, { id: 'c', label: 'Meta says' }], S.sampleClickSplit.map(r => ({ label: r.label, parts: { a: r.a, b: r.b, c: r.c } })), { f: 'count', when: 'Ad', label: 'Sales by credit' })),
  ];

  /* ---------- Sale day ---------- */
  const SD = saleDayReal || S.sampleSaleDay(), upTo = SD.now + 1;
  const sdRow = (p, i) => ({ label: hourTick(i), t: hourSpan(i), value: p.values[i] }), sdHours = Array.from({ length: upTo }, (_, i) => i);
  const saleday = [
    item({ title: 'The sale day by hour', range: 'Today, so far', source: saleDayReal ? 'Store sales, ad spend and running MER share one hour axis (orders by hour are not read yet)' : 'Sales, orders, spend and running MER share one hour axis', real: !!saleDayReal, who: who('today so far'), answers: 'How is the sale day running hour by hour?', page: 'Sale day', wide: true },
      SD.phases.length ? h('p', { class: 'l7-ans' }, SD.phases.map((p, i) => [i ? ', ' : '', h('b', null, p.label), ' ' + hour(p.from) + ' to ' + hour(p.to % 24)]), '.') : null,
      K.withTable(h('div', null, SD.panels.map((p, k) => { const R = sdHours.map(i => sdRow(p, i)), end = R.map(r => r.value).filter(ok).pop();
        return [h('h3', { class: 'gx7-sub' }, p.label + ', ' + say(p.format)(end) + (p.kind === 'line' ? ' so far' : ' in the last hour')), p.kind === 'line' ? line(R, { name: p.label, f: p.format, height: 140, table: false }) : bars(R, { name: p.label, f: p.format, when: 'Hour', best: k === 0, bestLabel: 'Best hour', height: k ? 90 : 180, table: false })]; })),
      { cols: [{ key: 't', label: 'Hour', sort: false }, ...SD.panels.map((p, k) => ({ key: 'v' + k, label: p.label, num: true, fmt: v => (ok(v) ? say(p.format)(v) : '') }))], rows: sdHours.map(i => ({ t: hourSpan(i), ...Object.fromEntries(SD.panels.map((p, k) => ['v' + k, p.values[i]])) })) })),
  ];

  /* ---------- Reports ---------- */
  const weekday = d => new Date(d + 'T12:00:00Z').toLocaleDateString('en-US', { weekday: 'short', timeZone: 'UTC' });
  const wk = L7.map((r, i) => ({ label: weekday(r.date), t: dayTag(r.date), value: +r.sales, prev: P7[i] ? +P7[i].sales : null, spend: +r.spend || 0, mer: div(r.sales, r.spend) }));
  const reports = [
    item({ title: 'Store sales, this week and last', range: r7, source: 'Bars: this week · dashed: the week before', real: rReal, who: who(r7), answers: 'How did this week compare with last, day by day?', page: 'Reports hero' }, bars(wk, { name: 'Store sales', prevName: 'The week before' })),
    item({ title: 'By platform', range: r7, source: 'Spend share, one bar, then the table that adds up', real: rReal, who: who(r7), answers: 'Where did the money go, and does it add up to total spend?', page: 'Reports by platform' },
      K.stackBar({ parts: spendRows.map(r => ({ label: r.label, value: r.value, color: K.channelColor(r.id) })), fmt: money, label: 'Ad spend by platform' }),
      K.table7({ caption: 'By platform', rows: spendRows.map(r => ({ id: r.id, name: r.label, spend: r.value, share: r.value / (allSp || 1) })), total: { name: 'Total', spend: allSp, share: 1 }, cols: [{ key: 'name', label: 'Platform', fmt: (v, r) => (r.id ? K.channelCell({ id: r.id, label: v }) : v) }, { key: 'spend', label: 'Spend', num: true, keep: true, fmt: money }, { key: 'share', label: 'Share', num: true, keep: true, fmt: pct }] })),
    item({ title: 'Day by day with MER', range: r7, source: 'Top: store sales · middle: ad spend · bottom: MER against the goal', real: rReal, who: who(r7), answers: 'What did each day sell and spend?', page: 'Reports day by day (week), week by week (month)', wide: true },
      K.withTable(h('div', { class: 'gx7-three' }, [['Store sales', 'value', 'money', true], ['Ad spend', 'spend', 'money', false], ['Store MER', 'mer', 'ratio', false]].map(([name, key, f, best]) => h('div', null, h('h3', null, name), bars(wk.map(r => ({ ...r, prev: null, value: r[key] })), { name, f, best, goal: key === 'mer' ? goalMer : null, height: 180, table: false })))), rowsTable(wk, { name: 'Store sales', more: [{ key: 'spend', label: 'Ad spend', f: 'money' }, { key: 'mer', label: 'Store MER', f: 'ratio' }] }))),
    item({ title: 'Month pace', range: 'Month to date', source: 'Bar: store sales so far · line on the bar: the plan for today', real: rReal && !!goals, who: who('month to date'), answers: 'Is the month on pace (weekly report only)?', page: 'Reports weekly', wide: true },
      toGoal([{ label: 'Store sales to date', value: sum(mtd, 'sales'), goal: cumGoal * gone, goalName: 'Plan for today', max: Math.max(cumGoal, sum(mtd, 'sales') * 1.1) }])),
  ];

  /* ---------- Agency ---------- */
  const sd = D.standing && D.standing.ok && D.standing.v && D.standing.v.rows && D.standing.v.rows.length ? D.standing.v.rows.filter(r => r.mer != null) : null;
  const AR = sd ? sd.map(r => ({ id: r.id, name: r.name, mer: r.mer, goal: r.goal, sales: r.sales, spend: r.spend })) : S.AGENCY.map((r, i) => ({ id: 'a' + i, ...r }));
  const agency = [
    item({ title: 'All brands now', range: 'Today so far', source: 'The War Room’s stored check-in: store MER against each brand’s KPI', real: !!sd && realBrand, who: 'Every brand, today', answers: 'Which brand is under its KPI right now?', page: 'All brands, the MER strip', wide: true },
      K.table7({ caption: 'All brands', rows: AR, sortKey: 'sales', cols: [{ key: 'name', label: 'Brand' }, { key: 'mer', label: 'Store MER', num: true, keep: true, fmt: (v, r) => (r.goal ? K.goalCell(ratio(v), v >= r.goal ? 'good' : 'bad') : ratio(v)) }, { key: 'goal', label: 'KPI', num: true, keep: true, fmt: v => (ok(v) ? ratio(v) : '') }, { key: 'sales', label: 'Store sales', num: true, keep: true, fmt: money }, { key: 'spend', label: 'Ad spend', num: true, keep: true, fmt: money }] })),
    item({ title: 'By hour, every brand', range: 'Today', source: 'Store sales in 24 slots per brand, each brand’s own time zone', real: bhReal, who: 'Every brand, today so far', answers: 'Is any brand stalling this afternoon?', page: 'All brands By hour' },
      hourStrips(bhReal ? bh.map(x => ({ label: x.b.name, values: x.r.v.sales.slice(0, 24).map(v => v || 0) })) : S.AGENCY.map((r, i) => ({ label: r.name, values: S.sampleBrandHours(i) })))),
    item({ title: 'Team load', range: 'Open work', source: 'Late at the base, the rest of the open work on top', real: false, answers: 'Who is overloaded?', page: 'Team' },
      stacks([{ id: 'late', label: 'Late' }, { id: 'open', label: 'Open', color: 'color-mix(in oklab, var(--ink) 24%, var(--surface))' }], S.sampleTeam.map(t => ({ label: t.label, parts: { late: t.late, open: t.open - t.late } })), { f: 'count', when: 'Person', label: 'Team load' })),
    item({ title: 'Profit by brand', range: 'Month to date', source: 'Contribution after ads, one zero line', real: false, answers: 'Which brands make money after ads?', page: 'All brands Profit, Money', wide: true }, posNeg(S.AGENCY.map(r => ({ label: r.name, t: r.name, value: r.profit })), [], { label: 'Contribution by brand', when: 'Brand', legend: ['Left after ads', 'Best brand', 'Lost money'] })),
    item({ title: 'Margin per client', range: 'This month', source: 'Money in against team cost', real: false, answers: 'Which client is worth the team’s time?', page: 'Money > Margin', wide: true }, pairs([{ id: 'money', label: 'Money in' }, { id: 'cost', label: 'Team cost', color: 'color-mix(in oklab, var(--ink) 24%, var(--surface))' }], S.sampleMargin.map(r => ({ label: r.label, parts: { money: r.money, cost: r.cost } })), { when: 'Client', label: 'Margin per client' })),
    item({ title: 'AI cost by client', range: 'This month', source: 'Dollars per kind', real: false, answers: 'Where does the AI money go?', page: 'Money > AI cost', wide: true }, heat(S.sampleAiCost.rows, S.sampleAiCost.kinds, { f: 'money', label: 'AI cost by client', when: 'Client', keys: ['Low', 'Middle', 'Highest', 'No data'] })),
  ];

  /* ---------- light and dark, side by side ---------- */
  const pane = mode => {
    const day1 = K.card({ title: 'Store sales by hour', win: dayName }); day1.append(...heroFor().filter(Boolean));
    const camp = K.card({ title: 'Campaigns', win: yd }); camp.append(K.table7({ caption: 'Campaigns', rows: tree.slice(0, 5), sortKey: 'spend', cols: campCols.filter(c => ['name', 'spend', 'roas'].includes(c.key)) }));
    return h('div', { class: 'gx7-pane l7 l7-' + mode, 'aria-label': mode === 'dark' ? 'Dark' : 'Light' }, h('p', { class: 'l7-lbl' }, mode === 'dark' ? 'Dark' : 'Light'), day1, camp);
  };
  const themes = h('section', { class: 'gx7-group', id: 'gx-themes', 'aria-labelledby': 'gx-h-themes' }, h('h2', { id: 'gx-h-themes' }, 'Light and dark'),
    h('p', { class: 'gx7-cap', style: { padding: 0 } }, tag(hReal), h('span', null, (hReal ? who(dayName) + ' (table ' + yd + ')' : S.SAMPLE_BRAND) + '. One chart and one table in both themes, whatever the app theme is.')),
    h('div', { class: 'gx7-panes' }, pane('light'), pane('dark')));

  return { adsBrand: abn, themes, home, ads: adsG, addetail, creative, store, customers, plan, saleday, reports, agency };
}

/* ---------- the Customers group for one journey set ---------- */
const REV_DEF = 'Sales without tax: gross sales less discounts plus shipping charged, before refunds (the same line as store sales)';
const daysText = v => (ok(v) ? (Number.isInteger(+v) ? String(+v) : (+v).toFixed(1)) : 'No data');
function customersFor(j) {
  const real = j.real, src = j.brand, rng = (j.days_between && j.days_between.meta && j.days_between.meta.date_range) || { from: '2025-11-30', to: '2026-11-29' };
  const yr = pointName(rng.from) + ', ' + rng.from.slice(0, 4) + ' to ' + pointName(rng.to) + ', ' + rng.to.slice(0, 4);
  const yrP = yr + ' (the last day is partial)';
  const R = k => real && !j['sample_' + k];
  const base = { who: src + ', first orders ' + yr };
  const D = j.days_between || {};
  const steps = (D.steps || []).map(J.binsOf);
  const stepNames = ['1st to 2nd order', '2nd to 3rd order', '3rd to 4th order'];
  const hists = steps.length ? K.withTable(h('div', { class: 'gx7-three' }, steps.map((s, i) => h('div', null, h('h3', null, stepNames[i], h('small', null, count(s.customers) + ' customers' + (ok(s.median) ? ', half within ' + daysText(s.median) + ' days' : ''))),
    bars(s.bins.map(x => ({ label: x.label, t: x.label + ' days', value: x.count, note: x.note })), { f: 'count', name: 'Customers', best: false, height: 180, table: false })))),
  { cols: [{ key: 't', label: 'Days', sort: false }, ...steps.map((s, i) => ({ key: 'v' + i, label: stepNames[i], num: true, keep: true, fmt: count }))], rows: steps[0].bins.map((x, k) => ({ t: x.label, ...Object.fromEntries(steps.map((s, i) => ['v' + i, s.bins[k].count])) })) }) : null;
  const firstN = (D.meta && D.meta.first_order_customers) || null, everN = steps[0] ? steps[0].customers : null;
  const med2 = steps[0] ? steps[0].median : null;
  /* came back by day, on a true day axis: 90 to 180 is three times as wide as 30 to 60 */
  const back = J.cameBack(D).filter(p => ok(p.value)).sort((a, b) => a.days - b.days).map(p => ({ label: 'Day ' + p.days, t: 'By day ' + p.days, days: p.days, value: p.value, n: p.n, k: p.k, note: [ok(p.n) && p.n < 50 ? 'Under 50 customers.' : null, p.note].filter(Boolean).join(' ') || null }));

  /* buy next: product or category, 2 or 3 orders, with or without the no next order ends */
  const phone = typeof matchMedia === 'function' && matchMedia('(max-width: 600px)').matches;
  const fs = { what: 'product', cols: phone ? 2 : 3, all: false };
  const flowBox = h('div');
  const drawFlow = () => swap(flowBox, flow(J.flowOf(fs.what === 'product' ? j.buy_next_product : j.buy_next_category, { cols: fs.cols, withNoNext: fs.all, thumbs: false }), { titles: ['First order', 'Second order', 'Third order'].slice(0, fs.cols), label: fs.what === 'product' ? 'First product to next product' : 'First category to next category', height: fs.cols === 3 ? 420 : 360 }));
  drawFlow();
  const flowTools = tools(K.seg({ label: 'Flow by', value: 'product', items: [{ id: 'product', label: 'By product' }, { id: 'category', label: 'By category' }], onChange: v => { fs.what = v; drawFlow(); } }),
    K.seg({ label: 'Orders', value: String(fs.cols), items: [{ id: '2', label: 'Two orders' }, { id: '3', label: 'Three orders' }], onChange: v => { fs.cols = +v; drawFlow(); } }),
    K.seg({ label: 'Who', value: 'back', items: [{ id: 'back', label: 'Came back only' }, { id: 'all', label: 'Everyone' }], onChange: v => { fs.all = v === 'all'; drawFlow(); } }));

  /* cohorts: the share who ordered again, or money per customer against each month's own cost */
  const cohBox = h('div');
  const size = r => +String(r.note || '').replace(/[^0-9].*$/, '').replace(/,/g, '') || null;
  const drawCoh = mode => {
    const c = J.cohortRows(j.cohort_retention, mode), sizes = new Map((((j.cohort_retention || {}).cohorts) || []).map(x => [J.monthName(x.cohort), x])), isMoney = mode === 'money';
    const paidAt = r => (isMoney && ok(r.cost) ? r.cells.findIndex(v => ok(v) && v >= r.cost) : -1);
    swap(cohBox, K.cohortTable({ label: 'Cohort retention', cols: c.cols, fmtSize: count, fmt: isMoney ? money : pct, shadeFirst: true,
      cohorts: c.rows.map(r => { const x = sizes.get(r.label) || {}, p = paidAt(r); return { label: [r.label + (x.partial ? ', partial' : ''), isMoney && ok(r.cost) ? h('small', { class: 'l7-wn' }, ' cost ' + money(r.cost) + (p >= 0 ? ', paid back in month ' + p : ', not paid back yet')) : null], name: r.label, size: x.size != null ? x.size : size(r), cells: r.cells, cost: r.cost }; }),
      tip: (r, i, v) => ({ t: r.name + ', ' + c.cols[i], v: isMoney ? money(v) + ' a customer so far' : pct(v) + ' ordered again', s: isMoney && ok(r.cost) ? 'Cost per new customer ' + money(r.cost) + (v >= r.cost ? ', paid back' : ', not yet') : null }) }));
  };
  drawCoh('pct');
  const cm = J.cohortRows(j.cohort_retention, 'money').rows.filter(r => r.cost != null && r.cells[3] != null);

  /* what a customer is worth: one line against all first-time customers, on a true day axis, with the cost to win one */
  const L = j.ltv_curves || {}, cost = L.cost && L.cost.cost_per_new_customer != null ? +L.cost.cost_per_new_customer : null;
  const ltvBox = h('div');
  const drawLtv = by => {
    const S1 = J.ltvSeries(L, by).map(s => ({ ...s, points: s.points.filter(p => ok(p.value)) })).filter(s => s.points.length);
    if (!S1.length) return swap(ltvBox, note('No data.'));
    const days = [...new Set(S1.flatMap(s => s.points.map(p => p.days)))].sort((a, b) => a - b), val = (s, d) => s.points.find(p => p.days === d);
    const table = { cols: [{ key: 't', label: 'Days after the first order', sort: false }, ...S1.map((s, k) => ({ key: 'v' + k, label: s.label, num: true, fmt: v => (ok(v) ? money(v) : '') }))], rows: days.map(d => ({ t: 'Day ' + d, ...Object.fromEntries(S1.map((s, k) => ['v' + k, (val(s, d) || {}).value])) })) };
    const chart = h('div');
    const show = k => {
      const s = S1[k], all = k ? S1[0] : null, paid = ok(cost) ? s.points.find(p => p.value >= cost) : null;
      swap(chart, h('div', { class: 'gx7-tools', role: 'group', 'aria-label': 'Whose line' }, S1.map((x, i) => K.chip(x.label, { on: i === k, onClick: () => show(i) }))),
        line(s.points.map(p => ({ label: 'Day ' + p.days, value: p.value, prev: all && val(all, p.days) ? val(all, p.days).value : null, n: p.n, note: 'Only customers old enough to reach the day are counted' })), { name: s.label, prevName: all ? S1[0].label : null, solid: true, goal: cost, goalName: 'Cost per new customer', more: [{ key: 'n', label: 'Customers counted', f: 'count' }], height: 280, table: false, xs: s.points.map(p => p.days) }),
        ok(cost) ? note(paid ? 'Paid back by day ' + paid.days + '.' : 'Not paid back by day ' + s.points[s.points.length - 1].days + '.') : null);
    };
    show(0);
    swap(ltvBox, K.withTable(chart, table));
  };
  drawLtv('product');

  /* first product table with what the same people bought next (from the flow file) */
  const bnx = j.buy_next_product || {}, firsts = ((bnx.top_by_column && bnx.top_by_column.order_1) || []).slice(0, 6);
  const nextOf = name => (bnx.links || []).filter(l => l.from.col === 1 && l.from.name === name && l.to.col === 2 && !/^\(no /.test(l.to.name)).sort((a, b) => b.customers - a.customers);
  const prodTable = K.table7({ caption: 'First products and what came next', rows: firsts.map(f => { const nx = nextOf(f.name); return { name: f.name, img: f.image_url, customers: f.customers, again: nx.reduce((t, l) => t + l.customers, 0) / (f.customers || 1), next: nx.slice(0, 3).map(l => (l.to.name === 'Other' ? 'Other products' : l.to.name) + ' ' + count(l.customers)).join(', ') }; }),
    cols: [{ key: 'name', label: 'First product', fmt: (v, r) => K.nameCell({ mark: r.img ? h('span', { class: 'gx7-pic' }, h('img', { src: r.img, alt: '', loading: 'lazy' })) : null, label: v }) }, { key: 'customers', label: 'Customers', num: true, keep: true, fmt: count }, { key: 'again', label: 'Ordered again', num: true, keep: true, shade: 'high', fmt: pct }, { key: 'next', label: 'Then bought', sort: false, keep: true, cls: 'gx7-next' }] });

  /* overlap */
  const ov = J.overlapPct(j.channel_overlap), cr = J.claimReal(j.channel_overlap), pr = J.pathRows(j.channel_overlap);
  const pathBox = h('div');
  const chain = r => (r.chain ? K.logoRow({ items: r.chain.map(c => ({ label: c.label, mark: c.id === 'other' || c.id === 'direct' ? null : svg(sourceLogo(c.id, 16)) })) }) : null);
  const drawPaths = v => swap(pathBox, v === 'list' ? K.rankBars({ label: 'Most common paths', best: false, rows: pr.rows.map(r => ({ label: r.label, sub: [pct(r.value / (pr.total || 1)), chain(r)], value: r.value, valueText: count(r.value), tip: { t: r.label, v: count(r.value) + ' orders', s: pct(r.value / (pr.total || 1)) + ' of orders' } })) })
    : flow(J.pathFlow(j.channel_overlap), { titles: ['First touch', 'Last touch'], unit: 'orders', label: 'First touch to last touch', height: 300 }));
  drawPaths('list');
  const ovWho = src + ', ' + count(J.ordersOf(j.channel_overlap) || 0) + ' orders with a pixel row, ' + yrP;
  const perOrder = ' · per order, not per customer';
  const twice = cr ? cr.meta + cr.google - cr.real : 0;
  const c90 = J.back90Cols(j);

  /* sample forms the page book asks for */
  const rt = S.sampleReturning, sv = S.sampleSecondValue;
  const share2 = (a, b) => a / ((a + b) || 1);
  const returning = (name, x) => ({ title: name + ', the 30 days before ' + pct(x.prev) + ' returning', parts: [{ label: 'Returning', value: share2(x.back, x.fresh) }, { label: 'New in this range', value: share2(x.fresh, x.back), color: 'color-mix(in oklab, var(--ink) 24%, var(--surface))' }] });
  const giveaway = (g, v, d) => (v == null ? { label: g.label + ', ' + d + ' days', value: 0, text: 'Too new', goal: 1, max: 1.5, goalName: null, note: 'Read from day ' + d } : { label: g.label + ', ' + d + ' days', value: v, goal: 1, max: 1.5, plain: true, goalName: 'Paid back at' });
  const grid = (...items) => h('div', { class: 'gx7-grid' }, items.filter(Boolean)), sub = t => h('h3', null, t);
  const box = h('div', { class: 'gx7-group' },
    sub('Value tab'),
    grid(
      item({ ...base, title: 'Spent per customer', range: 'Days after the first order', source: REV_DEF + ' · a point only counts customers old enough to reach it · cost: all ad spend / first-time website customers', real: R('ltv_curves'), answers: 'What is a new customer worth over time, against what they cost?', page: 'Customers > Value', wide: true },
        tools(K.seg({ label: 'Lines by', value: 'product', items: [{ id: 'product', label: 'By first product' }, { id: 'channel', label: 'By first channel' }, { id: 'matured', label: 'A full year' }], onChange: drawLtv })), ltvBox),
      item({ ...base, title: 'Cohort retention', range: 'By first order month', source: 'Ordered again: share of each month’s new customers with another order that month · Spent: sales without tax per customer so far, beside the month’s own cost and the month it paid back', real: R('cohort_retention'), answers: 'Do newer customers come back and pay back sooner than older ones?', page: 'Customers > Value cohorts', wide: true },
        tools(K.seg({ label: 'Cells show', value: 'pct', items: [{ id: 'pct', label: 'Ordered again' }, { id: 'money', label: 'Spent per customer' }], onChange: drawCoh })), cohBox),
      item({ ...base, title: 'Cost to worth by month 3', range: 'By first order month', source: 'That month’s ad spend per new customer, beside what a customer had spent by month 3', real: R('cohort_retention'), answers: 'Which months’ customers paid back within 3 months?', page: 'Customers > Value cohorts', wide: true },
        pairs([{ id: 'cost', label: 'Cost per new customer', color: 'color-mix(in oklab, var(--ink) 24%, var(--surface))' }, { id: 'worth', label: 'Worth by month 3' }], cm.map(r => ({ label: r.label.replace(/ 20(\d\d)$/, ' $1'), t: r.label, parts: { cost: r.cost, worth: r.cells[3] } })), { when: 'First order month', label: 'Cost to worth by month 3' })),
      item({ ...base, title: 'First products and what came next', range: 'First, then second orders', source: 'Main line of each order · ordered again: share with any second order · then bought: the top 3 second products', real: R('buy_next_product'), answers: 'Which first product brings customers back, and to what?', page: 'Customers > Value, Product table', wide: true }, prodTable),
      item({ title: 'First order source vs repeat order source', range: 'Last 90 days', source: 'Share of first orders over share of repeat orders', real: false, answers: 'Which source finds customers, and which brings them back?', page: 'Customers > Value, Source table' }, split([['First orders', 'a'], ['Repeat orders', 'b']].map(([title, k]) => ({ title, parts: S.sampleSourceMix.map(r => ({ id: { 'Email and SMS': 'email', 'Organic and direct': 'organic' }[r.label] || r.label.toLowerCase(), label: r.label, value: r[k] })) })), { f: 'pct', when: 'Source' })),
      item({ title: 'Giveaway payback', range: 'Per giveaway', source: 'Back per $1 of giveaway spend at 30 and 90 days · line on the bar: $1.00', real: false, answers: 'Did the giveaway money come back?', page: 'Customers > Value, Giveaway payback' }, toGoal(S.sampleGiveaway.flatMap(g => [giveaway(g, g.d30, 30), giveaway(g, g.d90, 90)])))),
    sub('Repeat'),
    grid(
      item({ title: 'Returning in this range', range: 'Last 30 days', source: 'Returning = bought before this range opened', real: false, answers: 'How much of this range came from people who had bought before?', page: 'Customers > Repeat', wide: true }, split([returning('Orders', rt.orders), returning('Sales', rt.sales)], { f: 'pct', when: 'Who' })),
      item({ ...base, title: 'Came back by day', range: 'Days after the first order', source: 'Second paying order by each day · each day counts only customers old enough to reach it', real: R('days_between'), answers: 'What share has come back by day 30, 90, 365?', page: 'Customers > Repeat', wide: true },
        firstN && everN ? h('p', { class: 'l7-ans' }, h('b', null, pct(everN / firstN)), ' came back ever (' + count(everN) + ' of ' + count(firstN) + ', includes customers too new for a year).' + (ok(med2) ? ' Half of them were back by day ' + daysText(med2) + '.' : '')) : null,
        line(back, { f: 'pct', name: 'Came back', when: 'By day', more: [{ key: 'n', label: 'Customers counted', f: 'count' }, { key: 'k', label: 'Came back', f: 'count' }], height: 240, xs: back.map(p => p.days) })),
      item({ ...base, title: 'Days to the next order', range: 'Each order step', source: 'Customers per day bucket (0-7, 8-30, 31-60, 61-90, 91-180, 181-365, 365+), drawn as equal columns', real: R('days_between'), answers: 'How long until people buy a 2nd, 3rd and 4th time?', page: 'Customers > Repeat', wide: true }, hists),
      item({ ...base, title: 'Came back within 90 days, by first order month', range: 'Last 14 first order months', source: 'Same 90 day horizon for every month · dashed: under 90 days old', real: R('cohort_retention') && !!(j.cohort_retention && j.cohort_retention.came_back_90), answers: 'Did a push bring customers who came back?', page: 'Customers > Repeat', wide: true },
        bars(c90.cols.map(c => ({ label: c.label, value: c.value, next: c.tooNew, n: c.n, k: c.k, note: c.fill ? 'Can be read from ' + c.fill : null })), { f: 'pct', name: 'Came back within 90 days', when: 'First order month', goal: c90.ref, goalName: 'All months', bestLabel: 'Best month', more: [{ key: 'n', label: 'First-time customers', f: 'count' }, { key: 'k', label: 'Came back', f: 'count' }] })),
      item({ title: 'Second order value', range: 'All time', source: 'First order average next to the returning order average', real: false, answers: 'Are second orders refills or upgrades?', page: 'Customers > Repeat' },
        h('p', { class: 'l7-ans' }, h('b', null, String(sv.perYear)), ' orders in the first year (' + count(sv.yearCustomers) + ' customers).'),
        K.rankBars({ label: 'Second order value', best: false, rows: [['First order', sv.first], ['Returning order', sv.returning]].map(([label, v]) => ({ label, value: v, valueText: money(v), tip: { t: label, v: money(v) } })) })),
      item({ title: 'Second orders by week', range: 'Last 13 weeks', source: 'Second orders stacked by source group', real: false, answers: 'Which source brings the second order?', page: 'Customers > Repeat' },
        stacks([{ id: 'paid', label: 'Paid ads' }, { id: 'email', label: 'Email and SMS', color: 'color-mix(in oklab, var(--ink) 40%, var(--surface))' }, { id: 'own', label: 'Own (organic, direct)', color: 'color-mix(in oklab, var(--ink) 16%, var(--surface))' }], S.sampleSecondWeeks(rng.to).map(r => ({ label: pointName(r.label), t: 'Week of ' + pointName(r.label), parts: Object.fromEntries(r.parts.map(p => [p.id, p.value])) })), { f: 'count', when: 'Week', label: 'Second orders by week' })),
      item({ ...base, title: 'Buy next', range: 'First, second and third orders', source: 'Each order labeled by its main line; top 8 per column, the rest as Other', real: R('buy_next_product'), answers: 'After the first product, what do people buy next?', page: 'Customers > Repeat, Second order was', wide: true }, flowTools, flowBox)),
    sub('Channel overlap tab'),
    grid(
      cr ? item({ ...base, who: ovWho, title: 'The real count', range: yr, source: 'Triple Whale pixel, every touch' + perOrder + ' · orders with a pixel row, not the Shopify store total', real: R('channel_overlap'), answers: 'How many orders do the platforms count twice?', page: 'Customers > Channel overlap' },
        h('p', { class: 'l7-ans' }, h('b', null, count(twice) + ' orders are counted twice'), ', ' + pct(twice / ((cr.meta + cr.google) || 1)) + ' of what the platforms claim.'),
        K.venn({ label: 'Orders Meta and Google each touched', fmt: count, sets: [{ id: 'meta', label: 'Meta', color: K.channelColor('meta'), logo: sourceLogo('meta', 16) }, { id: 'google', label: 'Google', color: K.channelColor('google'), logo: sourceLogo('google', 16) }],
          regions: [[['meta'], cr.meta - cr.both, 'Meta only'], [['google'], cr.google - cr.both, 'Google only'], [['meta', 'google'], cr.both, 'Both (counted twice)']].map(([members, value, t]) => ({ members, value, valueText: count(value), tip: { t, v: count(value) + ' orders' } })) }),
        K.statGrid([{ label: 'Platforms claim', value: count(cr.meta + cr.google), sub: 'Meta ' + count(cr.meta) + ', Google ' + count(cr.google) }, { label: 'Real orders with a paid click', value: count(cr.real) }, cr.store ? { label: 'Orders with a pixel row', value: count(cr.store) } : null, cr.store ? { label: 'No paid click', value: count(Math.max(0, cr.store - cr.real)) } : null])) : null,
      item({ title: 'Solo and shared, per channel', range: 'Last 30 days', source: 'Solo: only this channel touched the order · shared: another channel did too · one scale for every channel', real: false, answers: 'Which channel mostly shares its orders?', page: 'Customers > Channel overlap, main table' },
        stacks([{ id: 'solo', label: 'Solo' }, { id: 'shared', label: 'Shared', color: 'color-mix(in oklab, var(--ink) 24%, var(--surface))' }], S.sampleSolo.map(c => ({ label: c.label, parts: { solo: c.solo, shared: c.shared } })), { f: 'count', when: 'Channel', label: 'Solo and shared' })),
      item({ title: 'Who opens and who closes', range: 'Last 30 days', source: 'Opens: first click · closes: last click · email and SMS are last click only', real: false, answers: 'Which channel starts the sale and which finishes it?', page: 'Customers > Channel overlap' },
        split(S.sampleRoles.map(c => { const t = c.opens + c.assists + c.closes; return { title: c.label + (c.lastOnly ? ' (last click only)' : ''), parts: [{ label: 'Opens', value: c.opens / t }, { label: 'Assists', value: c.assists / t }, { label: 'Closes', value: c.closes / t }] }; }), { f: 'pct', when: 'Role' })),
      item({ ...base, who: ovWho, title: 'Channel pairs', range: yr, source: 'Share of the row channel’s orders that also touched the column channel' + perOrder, real: R('channel_overlap'), answers: 'Which channel leans on which?', page: 'Customers > Channel overlap' },
        heat(ov.labels.map((label, i) => ({ label, cells: ov.values[i].map((v, k) => (i === k ? null : v)) })), ov.labels, { f: 'pct', label: 'Channel pairs', when: 'Channel', keys: ['Low', 'Middle', 'Highest', 'Itself'] })),
      item({ ...base, who: ovWho, title: 'Most common paths', range: yr, source: 'Channel order by click time, repeats collapsed · the rest and no known touch as Other paths, so shares add to 100%' + perOrder, real: R('channel_overlap'), answers: 'What is the normal way people buy?', page: 'Customers > Channel overlap', wide: true },
        tools(K.seg({ label: 'Show as', value: 'list', items: [{ id: 'list', label: 'List' }, { id: 'flow', label: 'Flow' }], onChange: drawPaths })), pathBox)));
  return [box];
}
