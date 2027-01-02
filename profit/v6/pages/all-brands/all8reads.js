/* The new All brands: the reads. Each brand is read BY ITS OWN NEW HOME (pages/home/home8.js NewHome, 7 days, the online
   store): the same methods, so a row cannot disagree with the Home it opens, and opening that Home costs no new request.
     weekOf      MER, goal, break-even, sales, ad spend and profit after ads for the last 7 days (the row)
     monthOf30   the last 30 days by day: the line, the 7 days before, and since when most days lost money
     todayOf     today's online sales so far
     whyReads    the one brand that needs someone: its days, and Home's own list of what needs you
   Every one answers, even when the read broke: a row then carries the reason, never a zero. No writes. */

import { NewHome, budgetKey, profitOf, breakEvenOf } from '../home/home8.js';
import { needsFor, barsOf } from '../home/home8data.js';
import { windowFor, localDate } from '../../window.js';
import { settingNow } from '../../data.js';
import * as M from '../../metrics.js';
import { todayUnread } from './model.js';
import { todayProbe } from './reads.js';
import { rolling, weekBefore } from './all8data.js';

const okN = v => v != null && v !== '' && isFinite(+v), num = v => (okN(v) ? +v : null);
const quiet = p => Promise.resolve(p).catch(e => ({ value: null, state: 'error', stateNote: String((e && e.message) || e) }));
export const costsHref = slug => `#/brand/${encodeURIComponent(slug)}/settings/index?s=costs`;

/** The brand's new Home on the last 7 days. The week alone, with nothing to compare. */
export function homeOf(brand, { attribution, now = Date.now() } = {}) {
  const home = new NewHome(null, { win: windowFor(brand, { preset: '7d' }, now), compare: 'none', attribution }, { brand, today: localDate(brand.tz, now) });
  home.setHead = () => {};   // it only reads here: this page has its own head
  return home;
}
/** The row: exactly the numbers the top of that Home prints. */
export async function weekOf(home) {
  const b = home.b, slug = b.slug, at = { id: b.id, name: b.name, slug, color: b.color || null, tz: b.tz, href: home.at('home/index'), win: home.win };
  /* MER first: the other three are worked out from the same answers, so they cost no request of their own */
  const mer = await quiet(home.mer()), [goal, pf] = await Promise.all([quiet(home.goal()), quiet(home.profit())]), be = await home.breakEven();
  const st = (pf.now && pf.now.statement) || { state: 'error', stateNote: pf.stateNote }, t = st.totals || {}, held = st.state !== 'ok';
  const spend = num(t.spend), noAds = spend === 0 && !held && num(t.sales) > 0;
  /* no MER: with sales and no ad spend that is simply a week without ads. Otherwise a read is missing (or there is nothing
     yet), so nothing of this brand is added up: its profit would be too high */
  if (mer.value == null && !noAds) {
    const broke = mer.state === 'error' || !mer.state || (mer.missing || []).length > 0;
    return { ...at, mer: null, goal: num(goal.value), breakEven: null, sales: null, spend: null, profit: null, broke, note: mer.stateNote || (broke ? 'The numbers did not load' : 'No numbers for these 7 days yet') };
  }
  /* break-even and profit come from the same costs: without one there is no other */
  const line = num(be.value), none = held || (line == null && !noAds);
  return { ...at, mer: num(mer.value), goal: num(goal.value), breakEven: none ? null : line, sales: num(t.sales), spend, profit: none ? null : num(t.cm),
    broke: none && (held ? st.state : be.state) === 'error', noCosts: none && (held ? st.state === 'no_costs' : be.state !== 'error'), note: none ? (held ? st.stateNote : be.stateNote) || 'The product costs did not load' : null,
    everyChannel: !!mer.scope && !/^web/.test(mer.scope) };
}
/** The last 30 days, day by day: { days, breakEven, line, before, loose }. loose: some ad spend has no day on it, so Home
    leaves its own day chart out; the small line here is still drawn (it is never more than a tenth off) and says so. */
export async function monthOf30(home, row, now = Date.now()) {
  const win = windowFor(home.b, { preset: '30d' }, now);
  let days = await Promise.resolve(home.days(win)).catch(() => []), loose = false;
  if (!days.some(d => okN(d.spend))) {
    const O = { noInclude: true, webOnly: true, compare: 'none', goal: false, breakdown: false, series: true };
    const [s, a] = await Promise.all([quiet(M.storeSales(home.b, win, O)), quiet(M.adSpend(home.b, win, O))]), sum = (a.series || []).reduce((t, d) => t + (+d.value || 0), 0);
    if (okN(a.value) && +a.value > 0 && Math.abs(sum - a.value) <= a.value * 0.1) { days = barsOf(s.series || [], a.series, win); loose = true; }
  }
  const pf = await quiet(profitOf(home.b, win, 'none')), be = await breakEvenOf(home.b, win);
  /* the last 7 days are the week's own days, the ones its MER is made of */
  const W = new Map((await Promise.resolve(home.days(home.win)).catch(() => [])).filter(d => okN(d.sales) && okN(d.spend)).map(d => [d.date, d]));
  const P = new Map(((pf.now && pf.now.statement.state === 'ok' && pf.now.days.series) || []).map(d => [d.date, d.value]));
  const list = days.map(d => ({ ...d, ...W.get(d.date), profit: num(P.get(d.date)) }));
  /* with ad spend that has no day on it the days would say too much profit, so that brand's 7 days before are read whole,
     the same read its Home compares with */
  const whole = async () => { const s = ((await quiet(profitOf(home.b, home.win, 'previous'))).then || {}).statement; return s && s.state === 'ok' && okN(s.totals.cm) ? { sales: num(s.totals.sales), spend: num(s.totals.spend), profit: num(s.totals.cm) } : null; };
  return { days: list, breakEven: num(be.value), line: rolling(list, row), before: loose ? await whole() : weekBefore(list, home.win.from), loose };
}
export async function todayOf(brand, now = Date.now()) {
  const win = windowFor(brand, { preset: 'today' }, now);
  const t = await quiet(M.storeSales(brand, win, { noInclude: true, webOnly: true, compare: 'none', goal: false, breakdown: false, series: false }));
  const value = t.state === 'error' || t.state === 'not_connected' ? null : num(t.value), probe = await todayProbe(brand, win, t).catch(() => null);
  return { value, broke: t.state === 'error', unread: todayUnread({ metrics: { today: t }, probe, tz: brand.tz }, new Date(now)) };
}
/** The brand that needs someone: { week, needs }. week: its last 7 days. needs: the list its own Home shows (the ad budget,
    the next offer), with the owner's saved answer to the budget call. */
export async function whyReads(home) {
  const week = await Promise.resolve(home.days(home.win)).catch(() => []), found = await home.findNeeds(['budget', 'offer']).then(x => x.found).catch(() => null);
  const saved = settingNow(budgetKey(home.b.id, home.today), null);
  return { week, needs: found ? needsFor('owner', { ...found, wear: null, asks: null, plan: null }).list.map(n => (n.id === 'budget' && saved ? { ...n, pick: saved.keep ? 'You chose to keep the ads on.' : 'You chose to stop the ads. It is in Tasks.' } : n)) : [] };
}
