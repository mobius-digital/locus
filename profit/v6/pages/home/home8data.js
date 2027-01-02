/* The new Home's words and shapes (pages/home/home8.js draws them). Pure: no DOM, no network; tests/home8.mjs.
   One rule everywhere: a number that did not load is null here and is SAID as missing on the page, never drawn as 0.
   MER on this page is online store sales over ad spend without Amazon ads (Cole's definition), whatever a brand's
   "sales channels that count in MER" setting says; the other channels are one line under it. */

import { landingFrom } from '../../metrics.js';
import { APP_NAME } from '../../config.js';
import { endOf, layerOf } from '../plan/model.js';

const okN = v => v != null && v !== '' && isFinite(+v);
const div = (a, b) => (okN(a) && okN(b) && +b !== 0 ? +a / +b : null);
const r2 = v => (okN(v) ? Math.round(+v * 100) / 100 : null);
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const MONTH = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const shift = (iso, n) => { const t = new Date(iso + 'T12:00:00Z'); t.setUTCDate(t.getUTCDate() + n); return t.toISOString().slice(0, 10); };
export const md = d => (d ? MON[+d.slice(5, 7) - 1] + ' ' + +d.slice(8, 10) : '');
export const monthOf = d => (d ? MONTH[+d.slice(5, 7) - 1] : '');
const nextMonth = d => { const y = +d.slice(0, 4), m = +d.slice(5, 7); return m === 12 ? y + 1 + '-01' : y + '-' + String(m + 1).padStart(2, '0'); };
const plural = (n, one, many = one + 's') => (n === 1 ? one : many);

/* ---------- formats ---------- */
export const usd = v => (!okN(v) ? null : (v < 0 ? '−' : '') + '$' + Math.abs(Math.round(+v)).toLocaleString('en-US'));
/** A round figure for an estimate: $2,013 -> "$2,000", $146,883 -> "$146,900", $340 -> "$340". */
export const about = v => { if (!okN(v)) return null; const a = Math.abs(+v), step = a >= 10000 ? 100 : a >= 1000 ? 100 : 10; return usd(Math.round(+v / step) * step); };
export const rat = v => (!okN(v) ? null : (+v).toFixed(2));
export const pct2 = v => (!okN(v) ? null : (v * 100).toFixed(2) + '%');
export const cnt = v => (!okN(v) ? null : Math.round(+v).toLocaleString('en-US'));
const usd2 = v => (!okN(v) ? null : Math.abs(+v) < 20 && Math.abs(+v) % 1 > 0.004 ? '$' + Math.abs(+v).toFixed(2) : usd(v));

/* ---------- the headline ---------- */
/** { word, rest, tone } : tone 'up' (at or over goal), 'mid' (between break-even and goal), 'bad' (under break-even),
    'none' (no goal or no number). */
export function verdict({ mer, goal, breakEven }) {
  if (!okN(mer)) return { word: '', rest: 'MER is not in yet.', tone: 'none' };
  if (!okN(goal) || !(goal > 0)) {
    if (okN(breakEven)) return +mer < +breakEven ? { word: 'Under', rest: ' break-even.', tone: 'bad' } : { word: 'Above', rest: ' break-even.', tone: 'up' };
    return { word: '', rest: 'No MER goal set.', tone: 'none' };
  }
  if (r2(mer) >= r2(goal)) return { word: r2(mer) === r2(goal) ? 'At' : 'Above', rest: ' the MER goal.', tone: 'up' };
  if (okN(breakEven) && +mer < +breakEven) return { word: 'Under', rest: ' break-even.', tone: 'bad' };
  return { word: 'Under', rest: ' the MER goal.', tone: 'mid' };
}

/** The line under the headline, as parts so the number can be bold: [{ t, b }]. "it" is the line the headline names: the
    goal, or break-even when the week is under it (then the days under break-even are counted, not the days that beat
    the goal). */
/** Past this share of the budget the page says how much over, not just that it is spent. */
const FAR = 0.1;
/** Dollars past the budget worth naming; 0 when it is spent to within half a percent. */
const pastBudget = (spent, plan) => (okN(spent) && okN(plan) && spent - plan > Math.max(50, plan * 0.005) ? r2(spent - plan) : 0);
/*  The budget is not said here: "Needs you" and the month card own it (one fact, one place). The dollars are said
    here on every screen: they are the answer. A phone drops the month's MER, for room. */
/** The day a long stretch turned: from there on at least 3 of 4 days are on the losing side of the line, and before it most
    were not. Only for more than 14 days, and only when the turn is 5 or more days old. -> the date, or null */
export function turnedOn(days, line) {
  const read = (days || []).filter(d => okN(d.value) && (!d.to || d.to === d.date));
  if (!okN(line) || read.length < 15) return null;
  const under = read.map(d => +d.value < +line), share = (a, b) => under.slice(a, b).filter(Boolean).length / Math.max(1, b - a);
  for (let i = 5; i <= read.length - 5; i++) if (under[i] && under[i + 1] && share(i, read.length) >= 0.75 && share(0, i) <= 0.4) return read[i].date;
  return null;
}
export function subline({ days = [], goal, mer = null, breakEven = null, month, monthMer, profit = null, presetDays = false }) {
  const v = verdict({ mer, goal, breakEven }), low = v.tone === 'bad', line = low || !okN(goal) ? breakEven : goal;
  const read = days.filter(d => okN(d.value)), hit = okN(line) ? read.filter(d => (low ? +d.value < +line : r2(d.value) >= r2(line))).length : null;
  const out = [];
  const n = days.length, week = days.some(d => d.to && d.to !== d.date), unit = week ? 'week' : 'day';
  if (hit != null && n > 1 && read.length) {
    const span = presetDays && !week ? `the last ${n} days` : `the ${n} ${unit}s`;
    const miss = n - read.length, tie = read.some(d => r2(d.value) === r2(line));
    out.push({ t: (miss ? `${hit} of the ${read.length} ${unit}s read` : hit === n ? `All ${n} ${unit}s` : hit === 0 ? `None of ${span}` : `${hit} of ${span}`) + (hit === 1 ? ' was ' : ' were ') + (low ? 'under it.' : (tie ? 'at or above ' : 'above ') + (okN(goal) ? 'the goal.' : 'break-even.')) });
    if (miss) out.push({ t: ` ${miss} ${plural(miss, unit + ' has', unit + 's have')} no numbers yet.` });
  }
  const turn = turnedOn(days, breakEven);
  if (turn) out.push({ t: ` Most days since ${md(turn)} lost money.` });
  const bare = !out.length, sp = bare ? '' : ' ', has = okN(profit), side = on => (has ? { on } : {});
  if (has) out.push({ t: sp }, { t: usd(Math.abs(profit)), b: true }, { t: +profit < 0 ? ' lost after ads.' : ' profit after ads.' });
  if (month && okN(monthMer) && bare) out.push({ t: (has ? ' ' : sp) + month + ' MER is ', ...side('desk') }, { t: rat(monthMer), b: true, ...side('desk') }, { t: '.', ...side('desk') });
  return out;
}

/* ---------- the week chart ---------- */
/** Days to bars. Up to 31 days: a bar a day. Longer: a bar a week (sales over spend for the week, never an average of
    ratios). den/num: [{ date, value }] by day. -> [{ date, to, value, sales, spend }] */
export function barsOf(sales = [], spend = [], win) {
  if (!win) return [];
  const S = new Map(sales.map(p => [p.date, p.value])), A = new Map(spend.map(p => [p.date, p.value]));
  const dates = []; for (let d = win.from; d <= win.to && dates.length < 800; d = shift(d, 1)) dates.push(d);
  const step = dates.length > 31 ? 7 : 1, out = [];
  for (let i = 0; i < dates.length; i += step) {
    const g = dates.slice(i, i + step).filter(d => okN(S.get(d)) && okN(A.get(d)));
    const s = g.length ? g.reduce((t, d) => t + +S.get(d), 0) : null, a = g.length ? g.reduce((t, d) => t + +A.get(d), 0) : null;
    out.push({ date: dates[i], to: dates[Math.min(i + step, dates.length) - 1], sales: r2(s), spend: r2(a), value: a > 0 ? s / a : null });
  }
  return out;
}

/** The chart's geometry on a w x h box. Every bar stands on zero, so a taller bar is always a better day (the reader
    test, Dec 31: bars that hung under the goal were read as "longer means worse"). A day that would flatten every other
    day is cut at the top and keeps its true number on it. left = the room of the big number beside the bars, right =
    the names of the two lines. compact = phone: the number sits above the bars. legend =
    no room at the end of the lines, so their names stand beside the number. */
export const LINE_AFTER = 14;
export function weekGeometry({ cur = [], prev = [], goal, breakEven, prevBreakEven = null, w = 692, h = 272, compact = false, legend = compact, left = 262, right = 96 }) {
  const g = okN(goal) && goal > 0 ? +goal : null, be = okN(breakEven) && breakEven > 0 ? +breakEven : null;
  /* the week before had its own costs, so its days are judged on its own break-even */
  const pbe = okN(prevBreakEven) ? +prevBreakEven : be;
  const line = cur.length > LINE_AFTER, some = prev.some(d => okN(d.value)), showPrev = some && !line, ghost = some && line;
  const vals = [...cur, ...(some ? prev : [])].map(d => d.value).filter(okN).map(Number), sorted = vals.slice().sort((a, b) => b - a);
  const hi = sorted[0] ?? 0, next = Math.max(sorted[1] ?? hi, g ?? 0, be ?? 0), cut = sorted.length > 2 && hi > 2 * next ? 1.3 * next : null;
  const top = Math.max(cut ?? hi, (g ?? 0) * 1.12, (be ?? 0) * 1.12, 0.1);
  const L = compact ? 0 : left, R = legend || (g == null && be == null) ? 0 : right, head = (compact ? 96 : 36) + (ghost ? 22 : 0) /* the dashed line's name takes one row over the chart */, foot = compact ? 28 : 32, yb = h - foot, u = (yb - head) / top;
  const full = w - L - R, n = cur.length || 1, pn = prev.length || 1;
  const prevW = showPrev ? full * 0.27 : 0, gap = showPrev ? 16 : 0, curW = full - prevW - gap, CP = curW / n, PP = showPrev ? prevW / pn : 0;
  const CW = Math.min(compact ? 26 : 34, CP * 0.76), PW = Math.min(14, PP * 0.72);
  const bar = (d, x, bw, isPrev) => {
    if (!okN(d.value)) return { ...d, x, w: bw, cx: x + bw / 2, missing: true, prev: isPrev };
    const v = +d.value, clipped = cut != null && v > cut, hh = Math.max((clipped ? cut : v) * u, 3), e = isPrev ? pbe : be;
    return { ...d, x, w: bw, cx: x + bw / 2, y: yb - hh, h: hh, over: g != null && r2(v) >= r2(g), clipped, under: e != null && r2(v) < r2(e), prev: isPrev };
  };
  const P = showPrev ? prev.map((d, i) => bar(d, L + i * PP + (PP - PW) / 2, PW, true)) : [];
  const C = cur.map((d, i) => bar(d, L + prevW + gap + i * CP + (CP - CW) / 2, CW, false));
  /* the days before under a line: the same day of the period, on the same spot */
  const before = ghost ? prev.slice(0, C.length).map((d, i) => ({ ...d, cx: C[i].cx, y: okN(d.value) ? yb - Math.min(cut ?? 1e9, +d.value) * u : null })) : [];
  return { w, h, yb, head, yg: g == null ? null : yb - g * u, ybe: be == null ? null : yb - be * u, u, left: L, right: w - R, goal: g, be, pbe, prev: P, cur: C, cut, showPrev, compact, legend, pitch: CP, before, line };
}

/* ---------- the four numbers ---------- */
/* better: which way is good. unit: how the change is said. team: never on a client's page. */
export const NUMBERS = Object.freeze({
  cpa: { label: 'CPA', better: 'down', unit: 'usd', fmt: usd2, hint: 'Ad spend over orders' },
  new_customers: { label: 'New customers', better: 'up', unit: 'cnt', fmt: cnt, hint: 'People who bought for the first time' },
  conversion: { label: 'Conversion', better: 'up', unit: 'pts', fmt: pct2, hint: 'Online store orders over sessions' },
  aov: { label: 'AOV', better: 'up', unit: 'usd', fmt: usd2, hint: 'Sales over orders' },
  orders: { label: 'Orders', better: 'up', unit: 'cnt', fmt: cnt, hint: 'Online store orders' },
  cac: { label: 'Cost per new customer', better: 'down', unit: 'usd', fmt: usd2, hint: 'Ad spend over new customers' },
  meta_roas: { label: 'Meta ROAS', better: 'up', unit: 'rat', fmt: rat, team: true, hint: 'Sales Triple Whale credits to Meta over Meta spend' },
  meta_cpa: { label: 'Meta CPA', better: 'down', unit: 'usd', fmt: usd2, team: true, hint: 'Meta spend over the orders Triple Whale credits to Meta' },
  meta_cpm: { label: 'CPM', better: 'down', unit: 'usd2', fmt: v => (!okN(v) ? null : '$' + (+v).toFixed(2)), team: true, hint: 'Meta spend for 1,000 views' },
  meta_ctr: { label: 'CTR', better: 'up', unit: 'pts', fmt: pct2, team: true, hint: 'Meta clicks over views' },
  best_ad: { label: 'Best ad, orders', say: 'Orders on the best ad', better: 'up', unit: 'cnt', fmt: cnt, team: true, hint: 'Orders credited to the Meta ad with the most' },
  top4: { label: 'Top 4 ads, share of orders', better: null, unit: 'pp', fmt: v => (!okN(v) ? null : Math.round(v * 100) + '%'), team: true, hint: 'How much of Meta’s orders come from four ads' },
  wearing: { label: 'Ads wearing out', better: 'down', unit: 'cnt', fmt: cnt, team: true, hint: 'Ads whose clicks fell while the same people kept seeing them' },
});
export const ROLES = Object.freeze({
  owner: { label: 'Owner', four: ['cpa', 'new_customers', 'conversion', 'aov'], needs: ['budget', 'offer', 'wear', 'asks', 'plan'] },
  buyer: { label: 'Media buyer', four: ['meta_roas', 'meta_cpa', 'meta_cpm', 'meta_ctr'], needs: ['budget', 'wear', 'plan'] },
  strategist: { label: 'Strategist', four: ['best_ad', 'top4', 'wearing', 'meta_ctr'], needs: ['wear', 'offer', 'asks'] },
  client: { label: 'Client', four: ['new_customers', 'orders', 'conversion', 'aov'], needs: ['offer', 'asks'], fixed: true },
});
/** The four on screen: the person's own pick when it is four known, different numbers they may see; else the role's. */
export function fourFor(role, saved) {
  const R = ROLES[role] || ROLES.owner;
  if (R.fixed) return R.four.slice();
  const ok = Array.isArray(saved) && saved.length === 4 && new Set(saved).size === 4 && saved.every(k => NUMBERS[k]);
  return ok ? saved.slice() : R.four.slice();
}
export const pickable = role => Object.keys(NUMBERS).filter(k => role !== 'client' || !NUMBERS[k].team);

/* whole: both numbers print as whole dollars, so the change does too ($26 was $49 is $23, never $22.74) */
function changeText(key, d, whole) {
  const u = NUMBERS[key].unit, s = d > 0 ? 'up ' : 'down ', a = Math.abs(d);
  if (u === 'usd') return s + (whole ? usd(a) : '$' + a.toFixed(2));
  if (u === 'usd2') return s + '$' + a.toFixed(2);
  if (u === 'pts') return s + (a * 100).toFixed(2) + ' pts';
  if (u === 'pp') return s + Math.round(a * 100) + ' pts';
  if (u === 'rat') return s + a.toFixed(2);
  return s + cnt(a);
}
/** One row: value and what it was, in words, and how far it moved. A row with no number keeps its place and says why. */
/** A missed goal says by how much: "$12 over" for a cost, "0.40 under" for a number that should be high. */
function missOf(N, value, goal) {
  if (!okN(value) || !okN(goal) || !(goal > 0) || !N.better || N.fmt(value) === N.fmt(goal)) return null;
  const up = N.better === 'up', off = up ? goal - value : value - goal;
  if (off <= 0) return null;
  const whole = !/\./.test(N.fmt(value)) && !/\./.test(N.fmt(goal)) && N.unit !== 'pp';
  return N.fmt(whole ? Math.abs(Math.round(+value) - Math.round(+goal)) : off) + (up ? ' under' : ' over');
}
export function numberRow(key, { value, was = null, goal = null, note = null, sub = null } = {}) {
  const N = NUMBERS[key], base = { key, label: N.label, hint: N.hint, goal: okN(goal) && goal > 0 ? 'goal ' + N.fmt(goal) : null, miss: missOf(N, value, goal), sub };
  if (!okN(value)) return { ...base, value: null, text: 'No data', was: null, note: note || 'Not read for these dates', pct: null, good: null, by: null };
  const shown = v => (N.unit === 'pts' ? Math.round(v * 1e4) / 1e4 : N.unit === 'pp' ? Math.round(v * 100) / 100 : N.unit === 'cnt' ? +v : r2(v));
  const d = okN(was) ? shown(+value) - shown(+was) : null;
  const whole = N.unit !== 'pp' && !/\./.test(N.fmt(value)) && !/\./.test(N.fmt(was) || '');
  /* under half a percent is not a change: no bar, no arrow, and never a rounded-up 1% */
  const flat = d != null && N.fmt(value) !== N.fmt(was) && +was !== 0 && Math.abs(d / +was) < 0.005, same = flat || (d != null && N.fmt(value) === N.fmt(was));
  const pct = d == null ? null : same ? 0 : +was !== 0 ? (d / Math.abs(+was)) * 100 : null;
  return { ...base, value: +value, text: N.fmt(value), was: okN(was) ? 'was ' + N.fmt(was) : null, note, pct,
    good: d == null || same || !N.better ? null : N.better === 'up' ? d > 0 : d < 0, dir: d == null || same ? 0 : d > 0 ? 1 : -1, pctText: pct ? (d > 0 ? 'up ' : 'down ') + Math.round(Math.abs(pct)).toLocaleString('en-US') + '%' : null, by: d == null ? null : flat ? 'about the same' : same ? 'no change' : changeText(key, whole ? Math.round(+value) - Math.round(+was) : d, whole) };
}
/** One scale for all four bars: where the "7 days before" line stands and how many px 1% is. A move over 100% is drawn
    as 100% with an open end (its label says the real change). A move with no good side draws no bar, only its change: the bar's side means better or worse. */
export function trackScale(rows, w = 280, label = 84) {
  const cap = v => Math.min(100, Math.abs(v || 0));
  const bad = Math.max(0, ...rows.filter(r => r.good === false).map(r => cap(r.pct))), good = Math.max(0, ...rows.filter(r => r.good === true && r.pct).map(r => cap(r.pct)));
  const room = w - label - (bad ? label - 6 : 34);
  const k = Math.min(w / 147, room / Math.max(1, bad + good));
  const c = Math.max(w * 0.34, Math.min(w * 0.62, (bad ? label - 6 : 34) + bad * k));
  const k2 = Math.min(k, bad ? (c - (label - 6)) / bad : k, good ? (w - label - c) / good : k);
  return { c: Math.round(c), k: Math.max(0, k2), w, len: p => Math.max(6, cap(p) * k2), open: p => Math.abs(p || 0) > 100 };
}
/** The one plain sentence under the four. Only what the numbers say; nothing when nothing moved. */
/** Why MER moved, from the two numbers it is made of. Only arithmetic: it never guesses at a cause. */
export function whyLine({ mer, was, sales, salesWas, spend, spendWas } = {}) {
  if (![mer, was, sales, salesWas, spend, spendWas].every(okN) || !(salesWas > 0) || !(spendWas > 0) || rat(mer) === rat(was)) return '';
  const p = (a, b) => Math.round((a / b - 1) * 100), s = p(sales, salesWas), a = p(spend, spendWas);
  const ads = a === 0 ? 'about the same ad spend' : `${Math.abs(a).toLocaleString('en-US')}% ${a > 0 ? 'more' : 'less'} ad spend`;
  if (s === a && s !== 0) return `Sales and ad spend both ${s > 0 ? 'rose' : 'fell'} ${Math.abs(s).toLocaleString('en-US')}%.`;
  return s === 0 ? (a === 0 ? '' : `Sales held steady on ${ads}.`) : `Sales ${s > 0 ? 'rose' : 'fell'} ${Math.abs(s).toLocaleString('en-US')}% on ${ads}.`;
}
export function fourSentence(rows, { spend, spendWas, profit, profitWas } = {}) {
  const by = k => rows.find(r => r.key === k), ds = okN(spend) && okN(spendWas) && spendWas > 0 ? spend / spendWas - 1 : null;
  const nc = by('new_customers'), out = [], said = () => out.join(' ');
  const size = v => Math.round(Math.abs(v) * 100) + '%';
  if (nc && nc.pct != null && ds != null && Math.abs(ds) >= 0.1 && Math.abs(nc.pct) >= 5) {
    const cv = by('conversion');
    /* the longest bar beside new customers is named first: it is the closest thing to a reason on this card */
    const most = rows.filter(r => r.key !== 'new_customers' && r.good != null && r.pct != null && Math.abs(r.pct) >= 20).sort((a, b) => Math.abs(b.pct) - Math.abs(a.pct))[0];
    if (most && !(most.key === 'conversion' && nc.pct < 0 && ds < 0 && -most.pct / 100 > -ds)) out.push(`${NUMBERS[most.key].say || most.label} ${most.pct > 0 ? 'rose' : 'fell'} ${size(most.pct / 100)}.`);
    /* a bigger drop in conversion than in spend is the likelier reason, so it is named first */
    if (nc.pct < 0 && ds < 0 && cv && cv.pct != null && -cv.pct / 100 > -ds) out.push(`Conversion fell ${size(cv.pct / 100)} and ad spend was cut by ${size(ds)}. New customers fell with them.`);
    else if (nc.pct < 0 && ds < 0) out.push(`New customers fell with ad spend, which was cut by ${size(ds)}.`);
    else if (nc.pct > 0 && ds > 0) out.push(`New customers rose with ad spend, which went up ${Math.round(ds * 100)}%.`);
    else if (nc.pct < 0 && ds > 0) out.push(`New customers fell while ad spend went up ${Math.round(ds * 100)}%.`);
    else out.push(`New customers rose while ad spend was cut by ${size(ds)}.`);
  } else {
    const moved = rows.filter(r => r.good != null && r.pct != null && Math.abs(r.pct) >= 5).sort((a, b) => Math.abs(b.pct) - Math.abs(a.pct));
    const g = moved.find(r => r.good), b = moved.find(r => !r.good);
    if (g) out.push(`${NUMBERS[g.key].say || g.label} ${moved.filter(r => r.good).length > 1 ? 'improved the most' : 'improved'}, ${g.pctText || g.by}.`);
    if (b) out.push(`${NUMBERS[b.key].say || b.label} ${moved.filter(r => !r.good).length > 1 ? 'got worse the most' : 'got worse'}, ${b.pctText || b.by}.`);
  }
  if (okN(profit) && okN(profitWas) && nc) {
    if (profitWas !== 0 && Math.abs((profit - profitWas) / profitWas) < 0.005) out.push('Profit after ads stayed about the same.');
    else if (profit < 0 && profitWas < 0) out.push(profit > profitWas ? 'The loss after ads got smaller.' : 'The loss after ads got bigger.');
    else if (profit > profitWas) out.push('Profit after ads ' + (/customers fell/.test(said()) ? 'still rose.' : /customers rose/.test(said()) ? 'rose too.' : 'rose.'));
    else if (profit < profitWas) out.push('Profit after ads ' + (profit < 0 ? 'went under zero.' : 'fell.'));
  }
  return out.join(' ');
}

/* ---------- where the ad money went ---------- */
export const SMALL_SHARE = 0.05;
/** rows: [{ id, label, value }] ad spend by platform; amazon rides apart (its sales are on Amazon, not the online
    store). results: Map id -> { roas, cpa, purchases, note }. Platforms under 5% of spend share one row. */
export function channelRows(rows = [], results = new Map(), lost = [], floor = 0) {
  /* spend typed in by hand in Triple Whale has a long name there; here it is one word on a narrow row */
  const paid = rows.filter(r => r && okN(r.value) && +r.value > 0).map(r => (r.label === 'Custom ad spend' ? { ...r, label: 'Other ads' } : r)), amazon = paid.filter(r => r.id === 'amazon');
  const main = paid.filter(r => r.id !== 'amazon').sort((a, b) => b.value - a.value), total = main.reduce((t, r) => t + +r.value, 0);
  if (!(total > 0)) return { total: 0, rows: [], amazon: amazon.length ? +amazon[0].value : null };
  const big = main.filter((r, i) => i === 0 || +r.value / total >= SMALL_SHARE), small = main.filter(r => !big.includes(r));
  /* a platform that did not answer: its row stays with no numbers, and nobody gets a share of a total nobody knows */
  const part = lost.length > 0, gone = lost.map(l => ({ id: 'lost-' + l, label: l, lost: true }));
  const out = big.map(r => { const x = results.get(r.id) || {}; const few = +r.value < floor; return few ? { id: r.id, label: r.label, spend: +r.value, share: part ? null : +r.value / total, small: true } : { id: r.id, label: r.label, spend: +r.value, share: part ? null : +r.value / total, roas: okN(x.roas) ? +x.roas : null, cpa: okN(x.cpa) ? +x.cpa : null, note: x.note || null }; });
  if (small.length) out.push({ id: 'small', label: small.map(r => r.label).join(', '), spend: small.reduce((t, r) => t + +r.value, 0), share: part ? null : small.reduce((t, r) => t + +r.value, 0) / total, small: true });
  out.push(...gone);
  return { total, rows: out, amazon: amazon.length ? amazon.reduce((t, r) => t + +r.value, 0) : null };
}

/* ---------- the month ---------- */
/** "a", "a and b", "a, b and c". */
export const listOf = a => (a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]);
/** A note as a sentence: one full stop at the end. */
export const sentence = t => (t ? String(t).trim().replace(/[.\s]*$/, '.') : '');
/** A read's own note in this page's words. Every platform saying the same thing is said once. */
export function plainNote(t) {
  const bits = String(t || '').split(/\.\s+/).map(x => x.replace(/\.$/, '')), same = bits.length > 0 && bits.every(x => /(^|: )Not synced for this window yet$|has not synced (\d+) of \2 days yet$/.test(x));
  return same ? 'No numbers for these dates yet' : String(t || '').replace(/Not synced for this window yet/g, 'no numbers for these dates yet');
}
/** A store with sales and no product cost in them: profit and break-even would be far too good, so both are held back (the
    rule metrics.js netProfitFrom has). statement: profitStatementFrom. */
export const NO_COGS = 'No product costs are in yet, so profit would read too high';
export function withCogs(s) {
  if (!s || s.state !== 'ok' || s.flat != null || !s.totals || !(s.totals.sales > 0) || (s.rows || []).some(r => r.id === 'cogs' && +r.value > 0)) return s;
  return { ...s, state: 'no_costs', stateNote: NO_COGS, totals: { ...s.totals, gross: null, cm: null, net: null } };
}
/** Ad spend only when every connected platform answered. With one missing the sum is a part, and a part is never shown,
    budgeted or shared out as if it were the whole. */
export const wholeSpend = m => (m && okN(m.value) && !m.partial && !(m.missing || []).length ? +m.value : null);
const PLATFORM = { meta: 'Meta', google: 'Google', tiktok: 'TikTok', pinterest: 'Pinterest', snapchat: 'Snapchat', microsoft: 'Microsoft', amazon: 'Amazon' };
/** The platforms an ad spend read is missing, by name. */
export const lostSpend = m => ((m && m.missing) || []).map(x => (typeof x === 'string' ? PLATFORM[x] || x : x.label || x.name || '')).filter(Boolean);
/** Where the month ends two ways, from the forecast's own measured rates (pages/plan/reads.js loadPace):
    keep = ads keep spending like the last 7 days; stop = ads stop at the budget. mer is online sales over the ad spend
    MER counts (Amazon ads out, in the month's own proportion). null when the rates or the pace did not load. */
export function monthEnds(P) {
  const m = P && P.pace && P.pace.adMoney, basis = P && P.forecast && P.forecast.basis;
  const sold = P && P.sales && P.sales.value, spent = wholeSpend(P && P.spend), mer = P && P.mer && P.mer.value;
  if (!P || !P.current || !m || !okN(sold) || !okN(spent)) return null;
  const day = P.today, dim = P.pace.dim, openDays = dim - +day.slice(8, 10) + 1;
  const today = ((P.sales.series || []).find(p => p.date === day) || {}).value || 0;
  const part = okN(mer) && mer > 0 && spent > 0 ? Math.min(1, sold / mer / spent) : 1;
  const end = go => {
    if (!okN(go)) return null;
    const L = landingFrom({ sold, soldToday: today, openDays, rates: basis, spend: go, webShare: P.webShare });
    const spend = Math.max(+spent, m.closed + go);
    return L ? { sales: L.value, spend: r2(spend), mer: div(L.value, spend * part) } : { sales: null, spend: r2(spend), mer: null };
  };
  return { openDays, daysLeft: dim - +day.slice(8, 10), keep: end(okN(m.perDay) ? m.perDay * openDays : null), stop: m.plan != null ? end(Math.max(0, m.plan - m.closed)) : null };
}
/** The two bars on one scale: 1.0 is the plan (the lit line). Each: done, rest (to the plan), over (past it). */
export function monthBars(P, ends) {
  const plan = P.plan || {}, one = (now, goal, end, bad) => {
    if (!okN(now) || !(goal > 0)) return null;
    const d = now / goal, e = Math.max(d, okN(end) ? end / goal : d);
    return { done: d, rest: Math.max(0, (bad ? Math.min(e, 1) : e) - d), over: bad ? Math.max(0, e - Math.max(1, d)) : 0, spentOver: bad && d > 1 ? d - 1 : 0, won: !bad && d > 1 ? d - 1 : 0 };
  };
  const a = one(P.sales && P.sales.value, plan.sales, ends && ends.keep && ends.keep.sales, false), b = one(wholeSpend(P.spend), plan.spend, ends && ends.keep && ends.keep.spend, true);
  const far = Math.max(1, ...[a, b].filter(Boolean).map(x => x.done + x.rest + x.over));
  return { sales: a, spend: b, max: far * 1.056, line: 1 / (far * 1.056) };
}
/** The part of the month's ad spend MER leaves out (Amazon ads: their sales are on Amazon, not in the online store). */
export const amazonShare = P => { const mer = P.mer && P.mer.value, sold = P.sales && P.sales.value, spent = wholeSpend(P.spend); return okN(mer) && mer > 0 && okN(sold) && okN(spent) ? Math.max(0, spent - sold / mer) : 0; };
/** rung: whose goal it is (goals.js). A sale's or this month's own goal is named, because the top of the page can read
    last month's. breakEven: said when that goal sits under it (the top of the page says it of its own goal). */
export function monthSentence(P, ends, name, goal = null, rung = '', breakEven = null) {
  const out = [], mer = P.mer && P.mer.value, k = ends && ends.keep;
  const spent = wholeSpend(P.spend), lost = lostSpend(P.spend), kept = amazonShare(P);
  if (okN(mer)) out.push({ t: 'MER so far ' }, { t: rat(mer), b: true }, { t: (okN(goal) ? `, ${r2(mer) >= r2(goal) ? 'above' : 'under'} ${rung === 'month' ? name + '’s' : 'the'} ${rat(goal)} ${rung === 'sale' ? 'sale goal' : 'goal'}.${okN(breakEven) && r2(goal) < r2(breakEven) ? ` That goal is under the ${rat(breakEven)} break-even.` : ''}` : '.') + (kept > Math.max(25, spent * 0.005) ? ` MER leaves out ${about(kept)} of Amazon ads.` : '') });
  if (lost.length) { out.push({ t: `${lost.join(' and ')} spend did not load, so the month’s ad spend and MER are left out.` }); return out; }
  if (k && okN(k.sales) && okN(k.mer) && ends.daysLeft > 0) out.push({ t: ` At the last 7 days’ pace ${name} ends at ` }, { t: rat(k.mer), b: true }, { t: `, with about ${about(k.sales)} in sales on ${about(k.spend)} of ads.` });
  else if (P.current && !(ends && ends.daysLeft === 0)) out.push({ t: P.forecastError || !P.forecast ? ' The forecast did not load, so there is no month end here.' : String(P.today || '').slice(8, 10) === '01' ? ` ${name} just began, so there is no month end yet.` : ` There is not enough yet to say where ${name} ends.` });
  return out;
}

/* ---------- needs you ---------- */
/** The ad budget call. Only when the budget is spent or runs out within 3 days. It says keep going when the last 7
    days are at or over goal, stop when they are not; it never touches an ad account. */
/** The platforms that lose money, when others do not: the advice names them instead of stopping everything. rows: the
    last 7 days by platform, as the ad money table reads them. null = the advice is about all ads. */
export function losingPlatforms(rows, breakEven) {
  const read = (rows || []).filter(r => r && !r.small && !r.lost && okN(r.roas) && okN(r.spend)), bad = read.filter(r => r.roas < breakEven), fine = read.filter(r => r.roas >= breakEven);
  const total = read.reduce((t, r) => t + r.spend, 0);
  return okN(breakEven) && bad.length && fine.length && bad.reduce((t, r) => t + r.spend, 0) / total >= 0.25 ? { bad, fine } : null;
}
export function budgetNeed({ P, ends, weekMer, goal, breakEven, today, platforms = null }) {
  const m = P && P.pace && P.pace.adMoney;
  if (!m || !okN(m.plan) || !P.current || !ends || wholeSpend(P.spend) == null) return null;
  const soon = m.state === 'out' || (m.state === 'runs_out' && m.date && m.date <= shift(today, 3));
  if (!soon) return null;
  const name = monthOf(today), left = ends.daysLeft, over = ends.keep ? Math.max(0, ends.keep.spend - m.plan) : null;
  if (m.state !== 'out' && over != null && over < 1) return null;
  const when = m.state === 'out' ? 'is spent' : 'runs out ' + (m.date === today ? 'today' : m.date === shift(today, 1) ? 'tomorrow' : md(m.date));
  const past = m.state === 'out' ? r2(m.spent - m.plan) : 0, far = past > m.plan * FAR;
  const good = okN(weekMer) && okN(goal) ? r2(weekMer) >= r2(goal) : null, losing = okN(weekMer) && okN(breakEven) && +weekMer < +breakEven;
  const keep = good === true, endMer = ends.keep && okN(ends.keep.mer) ? ends.keep.mer : null, lastDay = left === 0;
  /* on the last day the money sentence says where one more day lands, so the reason under it is only about the goal */
  const oneMore = lastDay && keep && okN(over) && endMer != null;
  const more = okN(over) ? over - past : null, amz = amazonShare(P);
  /* over only because Amazon ads count in the budget: say so, or the call looks bigger than it is */
  const with_ = m.state === 'out' && amz > 25 && m.spent - amz <= m.plan ? '. The extra is all Amazon ads' : '';
  const tail = lastDay && okN(more) && more >= 1 ? `${with_}. Today adds about ${about(more)}.` : with_ + (lastDay ? '.' : `, with ${left} ${plural(left, 'day')} left in ${name}.`);
  /* a budget passed because sales ran past their goal is a different call than a budget passed for nothing */
  const sold = P.sales && P.sales.value, aim = P.plan && P.plan.sales, won = okN(sold) && aim > 0 && sold - aim > aim * 0.01 ? ` Sales are ${about(sold - aim)} over goal.` : '';
  const text = (m.state === 'out' ? `${usd(m.spent)} spent of ${usd(m.plan)}${tail}` : `${usd(m.left)} left of ${usd(m.plan)}${tail}`) + won;
  const ending = endMer == null ? null : `at ${rat(endMer)} MER${r2(endMer) >= r2(goal) ? `, above the ${rat(goal)} goal` : ''}.`;
  const part = losing && !keep ? losingPlatforms(platforms, breakEven) : null;
  const pick = good == null ? null : part ? `${APP_NAME} would stop ${listOf(part.bad.map(r => r.label))} only: ${part.bad.length > 1 ? 'their' : 'its'} last 7 days made ${listOf(part.bad.map(r => rat(r.roas)))} ROAS, under the ${rat(breakEven)} break-even.` : keep ? `${APP_NAME} would keep the ads on: ` + (oneMore ? `${name} ends ${ending}` : okN(over) && ending ? `${name} ends about ${about(over)} over in total, ${ending}` : 'the last 7 days are above the goal.')
    : `${APP_NAME} would stop the ads: the last 7 days made ${rat(weekMer)} MER, ${losing ? 'under break-even' : `under the ${rat(goal)} goal`}.`;
  return { id: 'budget', title: past && pastBudget(m.spent, m.plan) ? `${name} is ${about(past)} over budget` : `${name}’s ad budget ${when}`, text, pick, keep, next: MONTH[+nextMonth(today).slice(5, 7) - 1],
    over: okN(over) ? over : null, losing, stop: part ? listOf(part.bad.map(r => r.label)) : with_ ? 'Amazon' : null, more, last: lastDay, far, plan: m.plan, month: name, spent: m.spent, done: m.state === 'out' };
}

/** The next offer. items: the calendar (sales and pushes only count). Says when an offer ends and nothing follows it. */
const curly = s => String(s || '').replace(/(\w)'/g, '$1’');
export function offerNeed({ items, today, brand }) {
  if (!Array.isArray(items)) return null;
  const sales = items.filter(e => e && e.start && layerOf(e) === 'sales' && e.status !== 'miss' && e.status !== 'cancelled');
  const horizon = shift(today, 35), live = sales.filter(e => e.start <= today && endOf(e) >= today), next = sales.filter(e => e.start > today && e.start <= horizon).sort((a, b) => a.start.localeCompare(b.start));
  const openEnd = live.some(e => !e.end);
  if (openEnd) return null;
  const last = live.slice().sort((a, b) => endOf(b).localeCompare(endOf(a)))[0] || null;
  const end = last ? endOf(last) : null;
  if (last && end > shift(today, 14)) return null;
  if (next.length && (!end || next[0].start <= shift(end, 7)) && next[0].start <= shift(today, 14)) return null;
  const from = end ? shift(end, 1) : today, ym = from.slice(8, 10) > '20' ? nextMonth(from) : from.slice(0, 7), name = MONTH[+ym.slice(5, 7) - 1];
  /* the offer runs into the month the gap is in: that month does have one, just not to its end */
  const later = next[0], partly = !!end && end.slice(0, 7) === ym;
  return { id: 'offer', month: name, last: last ? last.name : null, end, brand,
    title: later ? `No offer until ${md(later.start)}` : partly ? `No offer after ${md(end)}` : `${name} has no offer yet`,
    text: partly && !later ? `The “${curly(last.name)}” offer is the last one on the calendar.` : (last ? `The “${curly(last.name)}” offer ends ${end === today ? 'today' : md(end)}` + (later ? ` and “${curly(later.name)}” starts ${md(later.start)}.` : ' and nothing follows it.')
      : later ? `Nothing is live today. “${later.name}” starts ${md(later.start)}.` : 'Nothing is live and nothing is on the calendar for the next 35 days.') };
}

/** An ad's name as a person would say it: "371-2 | Jesse up and down | UGC" -> "Jesse up and down". File tails (dates,
    trybe ids, .jpg) come off, Trybe's joined names are opened up, and an account code (CBO2, DATOS, JD) is never the
    name: with nothing else to say it is the ad's own number, "Ad 235 B". */
export function adSay(name) {
  const parts = String(name || '').split('|').map(s => s.trim()).filter(Boolean), kind = /^(ugc|still|stills|video|static|image|carousel|partnership|feed|story)$/i;
  const clean = p => p.replace(/_?trybe=\w+/i, '').replace(/_?20\d{6}/, '').replace(/\.(jpe?g|png|mp4|mov|webp)$/i, '').replace(/([a-z])([A-Z])/g, '$1 $2').replace(/_+/g, ', ').replace(/[,\s]+$/, '').replace(/\s+/g, ' ').trim();
  const words = parts.map(clean).filter(p => /[A-Za-z]{3}/.test(p) && !kind.test(p) && !/^\d[\w-]*$/.test(p) && !/^[A-Z0-9]{2,8}$/.test(p));
  const s = words[0] || (parts[0] ? 'Ad ' + parts[0].replace(/\s*-\s*/g, '-').replace(/\s+/g, ' ') : 'This ad');
  return s.length > 38 ? s.slice(0, 37).trimEnd() + '…' : s;
}
/** The ad wearing out with the most money on it. rows: ww/watch.js watchRow. */
export function wearNeed(rows = []) {
  const f = rows.filter(r => r && r.state === 'fading' && r.read && okN(r.read.ctr)).sort((a, b) => (b.ad.spend || 0) - (a.ad.spend || 0));
  if (!f.length) return null;
  const r = f[0], d = Math.round(Math.abs(r.read.ctr) * 100), kind = r.ad.mediaType === 'video' ? 'video' : 'ad';
  return { id: 'wear', ad: r.ad, count: f.length, title: (n => (/^(Ad \d|This ad)/.test(n) ? n : `The “${n}” ${kind}`))(adSay(r.ad.name)) + ' is wearing out',
    text: `Click rate is down ${d}% and the same people keep seeing this ${kind}.` + (f.length > 1 ? ` ${f.length - 1} more ${plural(f.length - 1, 'ad is', 'ads are')} fading too.` : '') };
}
/** Client asks and approvals waiting. For a client: what waits on them; for the team: what the client is waiting for. */
export function asksNeed(requests, client) {
  const items = requests && Array.isArray(requests.items) ? requests.items : null;
  if (!items) return null;
  const open = items.filter(i => i && (client ? i.kind === 'approval' && i.status === 'open' : i.kind === 'request' && i.status === 'open'));
  if (!open.length) return null;
  const one = open[0];
  return { id: 'asks', n: open.length, title: client ? `${open.length} ${plural(open.length, 'thing')} to approve` : `${open.length} client ${plural(open.length, 'request')} open`, text: one.title ? 'First: ' + one.title : '' };
}
export function planNeed(P, today) {
  if (!P || !P.current || P.planned !== false && P.plan && P.plan.sales) return null;
  if (P.planError) return null;
  return { id: 'plan', title: `${monthOf(today)} has no goal or budget`, text: 'Home cannot say if the month is on track until a sales goal and an ad budget are saved in Plan.' };
}
export const NEEDS_MAX = 3;
/** In the role's own order, at most three; the rest are counted. A month with no budget has nothing to run out of, so its
    missing plan stands where the budget would. */
export function needsFor(role, found) {
  const R = ROLES[role] || ROLES.owner, list = [...new Set(R.needs.map(k => (k === 'budget' && !found.budget ? 'plan' : k)))].map(k => found[k]).filter(Boolean);
  return { list: list.slice(0, NEEDS_MAX), rest: Math.max(0, list.length - NEEDS_MAX) };
}
