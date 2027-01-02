/* The new All brands: words and shapes, no DOM and no network (tests/allbrands8.mjs). One row per brand, its numbers read
   by the brand's own new Home (all8reads.js), grouped by where its MER stands and sorted by profit after ads, worst first.
   Every sentence is worked out from the rows under it, so the answer can never say something the rows do not show.
   Whole dollars are added up as they are printed, so the total is always the rows a reader can add up. */

import { rat, usd, about, md, listOf, sentence, subline, turnedOn, whyLine } from '../home/home8data.js';

const okN = v => v != null && v !== '' && isFinite(+v), whole = v => (okN(v) ? Math.round(+v) : null), r2 = v => Math.round(+v * 100) / 100;
const shift = (d, n) => new Date(Date.parse(d + 'T12:00:00Z') + n * 864e5).toISOString().slice(0, 10);
const WORDS = ['none', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'];
/** A count in a sentence: words up to nine, digits after. */
export const count = n => WORDS[n] || String(n);
export const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
const brands = n => count(n) + (n === 1 ? ' brand' : ' brands'), all = n => (n === 2 ? 'Both brands' : 'All ' + brands(n));
const many = (n, one, more) => n.toLocaleString('en-US') + ' ' + (n === 1 ? one : more);

/* ---------- where a brand stands ---------- */
/** The groups, in the order they are shown. say: what being in it means, in a few words. */
export const GROUPS = Object.freeze([
  { id: 'under', title: 'Under break-even', say: 'Lost money after ads' },
  { id: 'zone', title: 'In the OK zone', say: 'Made money, not at goal yet' },
  { id: 'nogoal', title: 'Over break-even, no goal set', say: 'Made money' },
  { id: 'over', title: 'Over goal', say: 'Made money and reached the goal' },
  { id: 'noads', title: 'No ad spend', say: 'No ads ran in these 7 days' },
  { id: 'noprofit', title: 'No break-even yet', say: 'Not counted in the profit' },
  { id: 'none', title: 'No numbers to show', say: 'Left out of the totals' },
]);
/** Profit decides who lost money: MER sits under break-even exactly when profit after ads is under zero. */
export function groupOf(r) {
  if (r.spend === 0 && r.profit != null) return 'noads';
  if (r.mer == null) return 'none';
  if (r.profit == null || r.breakEven == null) return 'noprofit';
  if (r.profit < 0) return 'under';
  if (r.goal == null) return 'nogoal';
  return r2(r.mer) >= r2(r.goal) ? 'over' : 'zone';
}
const byMoney = (a, b) => (a.profit == null) - (b.profit == null) || a.profit - b.profit || (b.spend || 0) - (a.spend || 0) || String(a.name).localeCompare(String(b.name));
/** -> [{ id, title, say, rows }], only the groups that have a brand in them. */
export function grouped(rows) { return GROUPS.map(g => ({ ...g, rows: rows.filter(r => groupOf(r) === g.id).sort(byMoney) })).filter(g => g.rows.length); }

/* ---------- the totals ---------- */
/** The rows added up, as printed. mer: the sales over the ad spend of the brands that have both. noProfit / noNumbers:
    who is left out, by name. */
export function totals(rows) {
  const seen = rows.filter(r => groupOf(r) !== 'none'), paid = seen.filter(r => r.profit != null), sum = (l, k) => l.reduce((t, r) => t + whole(r[k]), 0);
  const both = seen.filter(r => okN(r.sales) && okN(r.spend)), ss = sum(both, 'spend');
  const made = paid.filter(r => whole(r.profit) > 0), lost = paid.filter(r => whole(r.profit) < 0);
  return { n: rows.length, seen: seen.length, sales: both.length ? sum(both, 'sales') : null, spend: seen.length ? sum(seen.filter(r => okN(r.spend)), 'spend') : null, mer: ss > 0 ? r2(sum(both, 'sales') / ss) : null, profit: paid.length ? sum(paid, 'profit') : null,
    paid: paid.length, made: { n: made.length, sum: sum(made, 'profit'), rows: made }, lost: { n: lost.length, sum: -sum(lost, 'profit'), rows: lost }, even: paid.length - made.length - lost.length,
    noProfit: seen.filter(r => r.profit == null).map(r => r.name), noNumbers: rows.filter(r => groupOf(r) === 'none').map(r => r.name) };
}

/* ---------- the answer ---------- */
/** The headline, in parts: { t, on } where on is 'up' (money made) or 'bad' (money lost). left: brands still loading. */
export function headline(rows, { left = 0 } = {}) {
  const T = totals(rows), every = !left && T.paid === T.n && T.n > 1, one = T.paid === 1 && T.n === 1 && rows[0];
  if (!T.paid) return [{ t: left ? 'Reading the brands.' : T.seen ? 'No brand has its product costs in, so no profit can be added up yet.' : T.n === 1 ? `${rows[0].name}’s numbers did not load.` : 'None of the brands loaded.' }];
  if (one) return whole(one.profit) === 0 ? [{ t: `${one.name} broke even after ads.` }] : [{ t: `${one.name} ${one.profit < 0 ? 'lost' : 'made'} ` }, { t: usd(Math.abs(one.profit)), on: one.profit < 0 ? 'bad' : 'up' }, { t: ' after ads.' }];
  const { made, lost, even } = T, out = [];
  if (made.n) out.push({ t: (every && made.n === T.n ? all(made.n) : cap(brands(made.n))) + ' made ' }, { t: usd(made.sum), on: 'up' }, { t: ' after ads.' });
  if (lost.n) out.push({ t: (made.n ? ' ' + cap(count(lost.n)) : every && lost.n === T.n ? all(lost.n) : cap(brands(lost.n))) + ' lost ' }, { t: usd(lost.sum), on: 'bad' }, { t: made.n ? '.' : ' after ads.' });
  if (even) out.push({ t: (out.length ? ' ' : '') + (out.length ? cap(count(even)) : every && even === T.n ? all(even) : cap(brands(even))) + ' broke even' + (out.length ? '.' : ' after ads.') });
  return out;
}
/** The same brands together, against the 7 days before. Only brands with both weeks are compared; the others are named.
    reading: the 7 days before are still coming in, so nothing is compared yet. -> parts [{ t, b }] */
export function together(rows, { reading = false } = {}) {
  const paid = rows.filter(r => r.profit != null && groupOf(r) !== 'none'); if (!paid.length) return [];
  const net = l => l.reduce((t, r) => t + whole(r.profit), 0), sum = net(paid), out = [];
  const say = v => (v < 0 ? 'lost ' : 'made ');
  if (paid.length > 1) out.push({ t: 'Together they ' + say(sum) }, { t: usd(Math.abs(sum)), b: true });
  const both = reading ? [] : paid.filter(r => r.before && okN(r.before.profit)); if (!both.length) return out.length ? [...out, { t: '.' }] : [];
  const now = net(both), was = both.reduce((t, r) => t + whole(r.before.profit), 0), same = both.length === paid.length;
  if (!same) { const miss = paid.filter(r => !both.includes(r)).map(r => r.name); if (out.length) out.push({ t: '. ' }); out.push({ t: `Without ${some(miss)}, which ${miss.length === 1 ? 'has' : 'have'} no earlier numbers, that is ${now < 0 ? usd(Math.abs(now)) + ' lost' : usd(now)}` }); }
  const near = Math.abs(now - was) <= Math.max(50, Math.abs(was) * 0.03), lead = out.length ? ', ' : '', then = 'the 7 days before';
  let c;
  if (near) c = `about the same as ${then}`;
  else if (was < 0) c = `after losing about ${about(-was)} ${then}`;
  else if (now < 0) c = `after making about ${about(was)} ${then}`;
  else c = `${now > was ? 'up' : 'down'} from about ${about(was)} ${then}`;
  if (both.length > 1) {
    const up = both.filter(r => whole(r.before.profit) > 0).length, down = both.filter(r => whole(r.before.profit) < 0).length;
    c += up && down ? `, when ${count(up)} made money and ${count(down)} lost` : up ? ', when ' + (up === both.length ? (up === 2 ? 'both' : `all ${count(up)}`) : count(up)) + ' made money' : down ? ', when ' + (down === both.length ? (down === 2 ? 'both' : `all ${count(down)}`) : count(down)) + ' lost money' : '';
  }
  out.push({ t: (lead ? lead + c : cap(c)) + '.' });
  return out;
}
/** Who the answer leaves out, and why. '' when nobody is. */
export function leftOut(rows, { left = [] } = {}) {
  const T = totals(rows), out = [], their = l => (l.length === 1 ? 'its' : 'their'), be = l => (l.length === 1 ? 'is' : 'are');
  if (left.length) out.push(`Still loading ${some(left)}.`);
  const none = rows.filter(r => groupOf(r) === 'none'), broke = none.filter(r => r.broke).map(r => r.name), empty = none.filter(r => !r.broke).map(r => r.name);
  /* two reasons at once are one line with one count; every name and its reason stands on its own row below */
  if (none.length < T.n && broke.length && empty.length) out.push(`${none.length} brands are left out: ${some(broke)} did not load, and ${empty.length === 1 ? empty[0] + ' has' : empty.length + ' have'} no numbers for these days yet.`);
  else if (none.length < T.n) {
    if (broke.length) out.push(`${some(broke)} ${be(broke)} left out: ${their(broke)} numbers did not load.`);
    if (empty.length) out.push(`${some(empty)} ${be(empty)} left out: no numbers for these days yet.`);
  }
  if (T.noProfit.length && T.paid) out.push(`${some(T.noProfit)} ${T.noProfit.length === 1 ? 'has' : 'have'} no break-even yet, so ${their(T.noProfit)} profit is not counted.`);
  return out.join(' ');
}
/** Names in a sentence: up to three, then how many more (every one is named on its own row below). */
export const some = l => (l.length <= 3 ? listOf(l) : l.slice(0, 2).join(', ') + ` and ${count(l.length - 2)} more brands`);

/* ---------- the brand that needs someone ---------- */
/** Sales the last 7 days were short of the goal, on the same ad spend. */
export const shortOf = r => (okN(r.goal) && okN(r.spend) && okN(r.sales) ? Math.max(0, r2(r.goal) * +r.spend - +r.sales) : 0);
/** Who needs someone, first to last: [{ row, why }]. 'lost': the biggest loss comes first. 'short': under the goal, by how
    far sales were from what the goal asked for. Then the brands nobody can judge yet: 'costs' (no product costs, so no
    break-even; the most ad spend first) and 'goal' (it makes money, but no goal says if that is enough). */
export function queue(rows) {
  const of = (g, f) => rows.filter(r => groupOf(r) === g).sort(f), bySpend = (a, b) => (b.spend || 0) - (a.spend || 0) || String(a.name).localeCompare(String(b.name));
  return [...of('under', byMoney).map(row => ({ row, why: 'lost' })), ...of('zone', (a, b) => shortOf(b) - shortOf(a) || byMoney(a, b)).map(row => ({ row, why: 'short' })),
    ...of('noprofit', bySpend).map(row => ({ row, why: 'costs' })), ...of('nogoal', bySpend).map(row => ({ row, why: 'goal' }))];
}
export const neediest = rows => queue(rows)[0] || null;
/** The same reason in a few words, for the brands after the first. */
export const inShort = ({ row, why }) => (why === 'lost' ? `lost ${usd(Math.abs(row.profit))}` : why === 'short' ? `sales ${usd(shortOf(row))} under goal` : why === 'costs' ? (row.broke ? 'costs did not load' : 'no break-even yet') : 'no goal set');
/** Why it needs someone, from its own numbers only: what happened, how often, since when. Never a cause the reads do not
    show. week: its days (home8 days); month: its last 30 days with the 30 day break-even and the 7 days before (added up
    from days, so said as about). -> [sentence, ...] */
export function reasons({ row, why }, { week = [], month = null } = {}) {
  if (why === 'costs') return [row.broke ? 'Its product costs did not load.' : whyNot(row), `MER is ${rat(row.mer)} on ${usd(row.spend)} of ad spend, and without a break-even nobody can say if that makes money.`];
  if (why === 'goal') return [`Made ${usd(row.profit)} after ads, with no goal to hold it against.`, `MER is ${rat(row.mer)}, over its ${rat(row.breakEven)} break-even.`];
  const out = [], loss = why === 'lost', then = month && month.before, p = then && okN(then.profit) ? whole(then.profit) : null;
  const earlier = p == null ? '' : Math.abs(p) < 5 ? ' It broke even the 7 days before.' : ` It ${p < 0 ? 'lost' : 'made'} about ${about(Math.abs(p))} the 7 days before.`;
  out.push((loss ? `Lost ${usd(Math.abs(row.profit))} after ads in the last 7 days.` : `Made ${usd(row.profit)} after ads, but sales were ${usd(shortOf(row))} short of its goal.`) + earlier);
  /* the daily count is Home's own sentence, on the same line Home uses: break-even for a brand that lost, else the goal */
  const daily = subline({ days: week, goal: row.goal, mer: row.mer, breakEven: row.breakEven, presetDays: true }).map(x => x.t).join('').trim();
  out.push(`MER is ${rat(row.mer)}, under its ${loss ? rat(row.breakEven) + ' break-even' : rat(row.goal) + ' goal'}.` + (daily ? ' ' + daily : ''));
  const turn = loss && month ? turnedOn(month.days, month.breakEven) : null; if (turn) out.push(`Most days since ${md(turn)} lost money.`);
  const moved = then && okN(then.sales) && okN(then.spend) && then.spend > 0 ? whyLine({ mer: row.mer, was: then.sales / then.spend, sales: row.sales, salesWas: then.sales, spend: row.spend, spendWas: then.spend }) : ''; if (moved) out.push(moved);
  return out;
}

/* ---------- the line on a row ---------- */
/** MER over 7 days at a time: each point is the sales of the 7 days ending there over their ad spend (never an average of
    ratios). days: home8 days of the last 30 days. now: the last 7 days' own MER, which the last point must be. A point
    with a day missing is left out, so the line breaks there. -> [{ from, date, sales, spend, value }] */
export function rolling(days = [], now = null) {
  const out = [];
  for (let i = 6; i < days.length; i++) {
    const w = days.slice(i - 6, i + 1), ok = w.every(d => okN(d.sales) && okN(d.spend)), s = ok ? w.reduce((t, d) => t + +d.sales, 0) : null, a = ok ? w.reduce((t, d) => t + +d.spend, 0) : null;
    out.push({ from: w[0].date, date: days[i].date, sales: s, spend: a, value: ok && a > 0 ? s / a : null });
  }
  if (out.length && now && okN(now.mer)) Object.assign(out[out.length - 1], { value: +now.mer, sales: now.sales, spend: now.spend });
  return out;
}
/** The 7 days before the week, added up from the days. null unless every one of them has its profit; sales and ad spend
    are null when a day of theirs is missing. */
export function weekBefore(days = [], from) {
  const w = days.filter(d => d.date >= shift(from, -7) && d.date < from);
  if (w.length !== 7 || !w.every(d => okN(d.profit))) return null;
  const sum = k => (w.every(d => okN(d[k])) ? r2(w.reduce((t, d) => t + +d[k], 0)) : null);
  return { sales: sum('sales'), spend: sum('spend'), profit: sum('profit') };
}
/** Where one point of the line stands, in the page's own words. */
export const placeOf = (v, r) => (!okN(v) ? '' : okN(r.breakEven) && +v < +r.breakEven ? 'Under break-even' : okN(r.goal) && r2(v) >= r2(r.goal) ? 'At or over the goal' : okN(r.goal) && okN(r.breakEven) ? 'In the OK zone' : okN(r.goal) ? 'Under the goal' : okN(r.breakEven) ? 'Over break-even' : '');

/* ---------- small lines ---------- */
/** Why a row has no numbers or no break-even, as a sentence. */
export const whyNot = r => {
  const t = sentence(/^Not synced for this window/.test(r.note || '') ? 'No numbers for these 7 days yet' : String(r.note || '').replace(/^(Store sales|Ad spend): /, '')) || (r.mer == null ? 'The numbers did not load.' : 'The product costs are not in yet.');
  return r.broke && !/did not (load|answer)/i.test(t) ? 'Did not load. ' + t : t;
};
/** "$412 today", or what is wrong with today's number. */
export function todayText(r) {
  const t = r.today; if (!t) return '';
  if (okN(t.value) && !t.unread) return usd(t.value) + ' today';
  return t.broke ? 'Today did not load' : 'No sales read yet today';
}
/** A goal under break-even can be met while losing money, so the row says it. */
export const goalLow = r => okN(r.goal) && okN(r.breakEven) && r2(r.goal) < r2(r.breakEven);
/** Today's sales of every row that has them, and who is missing. */
export function todayTotal(rows) {
  const has = rows.filter(r => r.today && !r.today.unread && okN(r.today.value));
  return { value: has.length ? has.reduce((t, r) => t + whole(r.today.value), 0) : null, missing: rows.filter(r => r.today && !has.includes(r)).map(r => r.name) };
}
export const waitingText = n => many(n, 'waiting on a yes', 'waiting on a yes');
/** Under the count of everything that waits: how much of it is not on a brand's row here, and whether some did not load. */
export const waitingNote = (all, onRows, missing) => [all > onRows ? `${(all - onRows).toLocaleString('en-US')} for no brand in this list` : null, missing ? 'some did not load' : null].filter(Boolean).map((t, i) => (i ? t : cap(t))).join(', ') || null;
export const changesText = n => many(n, 'change', 'changes');
