/* The owner's Today page (built 2026-12-31): the rules. Pure, no DOM and no network; tests/today8.mjs.
     piecesOf(bell)     every single thing behind the badge's rows, one by one. It starts from the rows the badge counts,
                        so nothing the badge knows about can be missing here
     RULES              who has a thing, decided by the first rule that fits. Written down once, here
     splitUp(d)         each piece in exactly one place: needs you today, has your name but someone else could do it
                        (named), yours later, with someone, or set aside with a reason
     rowsOf(split, W)   what the page draws: a thing shows once, worked out money first, then the other ad changes, then late, then
                        the longest wait. namedOf(split, W) is the same for the named ones
     pileOf(split)      the picture at the top: everything that came in, by where it went
     headline, subline, asideText, badgeText, peopleOf      the words, worked out from the list
   Every dollar figure can be checked against the words beside it. A cut's `stake` (GET /api/buyer-list) is worked out from
   spend and goal. An AI row's `stake` is a bare guess with no sum behind it, and a row the AI changed (`changed`) still
   carries the stake of the bigger move, so neither is shown: those rows show the spend or the cost per sale their own reason
   gives. They come after the worked out ones and never lead the headline. */

import { APP_NAME } from '../../config.js';
import { DEFAULT_TZ } from '../../window.js';
import { hrefFor } from '../../bell-model.js';
import { moveOf, actRow, moveText, blocked } from '../ads/act-model.js';
import { usd, md, monthOf, listOf, sentence } from '../home/home8data.js';
import { count, cap, some } from '../all-brands/all8data.js';
import { firstName, sameOwner } from './model.js';

const okN = v => v != null && v !== '' && isFinite(+v);
const plain = t => [].concat(t || '').map(p => (p && typeof p === 'object' ? p.b : p)).join('');
const many = (n, one, more = one + 's') => n + ' ' + (n === 1 ? one : more);
const day = v => { const s = String(v || ''); return /^\d{4}-\d\d-\d\d/.test(s) ? s.slice(0, 10) : ''; };
const dayAt = ms => { try { return new Date(ms).toLocaleDateString('en-CA', { timeZone: DEFAULT_TZ }); } catch { return ''; } };
const before = (a, b) => (!a ? b : !b ? a : a < b ? a : b);
const dayAfter = d => { const t = new Date(d + 'T12:00:00Z'); t.setUTCDate(t.getUTCDate() + 1); return t.toISOString().slice(0, 10); };
const shortDay = (d, today) => md(d) + (d.slice(0, 4) === String(today || d).slice(0, 4) ? '' : ', ' + d.slice(0, 4));
const quote = t => '“' + String(t || '').trim() + '”';

/* ---------- 1. every single thing behind the badge ---------- */
const AGENCY = { calls: 'adcall', send: 'update', war: 'warcheck', review: 'card', load: 'card', requests: 'ask' };
const noticeKind = n => (n.kind === 'alert' ? 'alert' : n.kind === 'proposal' || n.kind === 'release' ? 'answer' : n.button && n.button.kind === 'card' ? 'cardnote' : 'note');
/** -> [{ kind, raw, row, act, card, counted, week, hid }]. counted: behind a row the badge counts. week: due later this
    week. hid: the person hid the row for today. A row of a kind nobody has written a rule for still gives one piece. */
export function piecesOf(bell) {
  const out = [];
  const take = (r, x) => {
    const add = (kind, raw, act, card = '') => out.push({ kind, raw: raw || {}, row: r, act: act || '', card: card ? String(card) : '', ...x });
    if (r.notice) add(noticeKind(r.notice), r.notice, r.notice.brand_id || (r.notice.button || {}).brand_id, (r.notice.button || {}).card);
    else if (r.prod) add('cardnote', r.prod, r.prod.act_id, r.prod.card_id);
    else if (r.items && r.items.length) r.items.forEach(it => add(it.source || 'other', it, it.act_id, it.source === 'card' ? it.ref : ''));
    else if (r.item) add(r.item.source || 'other', r.item, r.item.act_id, r.item.source === 'card' ? r.item.ref : '');
    else if (r.agency) { const k = AGENCY[r.kind] || r.kind || 'other'; (r.of && r.of.length ? r.of : [{ act_id: r.act_id }]).forEach(o => add(k, o, o.act_id, k === 'card' ? o.id : '')); }
    else add('other', r, r.act_id);
  };
  ((bell && bell.needs) || []).forEach(r => take(r, { counted: true }));
  ((bell && bell.watching) || []).forEach(r => { if (r.hid) take(r, { hid: true }); else if (r.item || r.items) take(r, { week: true }); });
  return out;
}

/* ---------- 2. what the rules need to know ---------- */
const OPEN = new Set(['brief', 'making', 'review', 'ready']);
const startOf = r => day(r.date || r.period_start);
const periodOf = r => (r.period ? String(r.period) : 'daily');
/** d: { bell, reads: { calls, standing, briefs, reports, board, requests, notices }, plan (the check-in board), tasks, now } */
export function worldOf({ bell, reads = {}, plan = null, tasks = null, today, brands = [], built, now = Date.now() } = {}) {
  const board = reads.board && Array.isArray(reads.board.cards) ? reads.board.cards : null, newest = new Map();
  for (const r of [...((reads.briefs || {}).rows || []), ...((reads.reports || {}).rows || [])]) { const k = r.act_id + '|' + periodOf(r); if (startOf(r) > (newest.get(k) || '')) newest.set(k, startOf(r)); }
  const names = new Map(brands.map(b => [b.id, b.name]));
  return { today: today || (bell && bell.today) || dayAt(now), now, brands, built, me: firstName(bell && bell.person && bell.person.name),
    offers: reads.offers || null, callsOwner: firstName((reads.calls || {}).owner), strategists: ((plan && plan.people) || []).filter(p => (p.roles || []).includes('strategist')).map(p => firstName(p.name)),
    cards: board ? new Map(board.map(c => [String(c.id), c])) : null, newest, checked: day((((reads.standing || {}).standing) || {}).at),
    tasks: new Map((((tasks || {}).items) || []).map(t => [String(t.id), t])), nameOf: id => names.get(id) || '', mineCards: new Map() };
}
const owners = v => String(v || '').split(/\s*(?:\+|,|&|\band\b)\s*/).filter(Boolean);
const isMe = (name, W) => !!W.me && owners(name).some(n => sameOwner(n, W.me));
/* what is known about a card: the board's row, else what the list or the notice said */
export function cardOf(p, W) {
  const c = W.cards && W.cards.get(p.card), r = p.raw || {}, said = /^Card (\d+) ["“](.*)["”] (?:is|was)\b/.exec(r.title || '') || [];
  return { num: String((c && c.num) || r.num || said[1] || '').trim(), title: (c && c.title) || (p.kind === 'cardnote' ? said[2] || r.title : r.text) || '', at: (c && c.board) || r.column || r.board || '', who: c ? c.assignee || '' : null,
    due: day((c && c.due) || r.due || (p.row || {}).due) || (/\bdue (\d{4}-\d\d-\d\d)/.exec(r.title || '') || [])[1] || '', live: day(c && c.launch_on), moved: day((c && c.since) || r.since), known: !!c };
}

/* what a line about a card asks for: 'mention' (a comment tags you), 'pick' (the card moved on with nobody on it), 'asana'
   (the name picked was not taken). Since 2027-01-01 whoever moved a card picks who has it next, and only they are asked. */
const askOf = p => (p.kind !== 'cardnote' ? '' : p.raw.button ? p.raw.button.for || '' : p.raw.kind || '');

/* ---------- 3. the rules ---------- */
const mine = (row, thing) => ({ to: 'mine', row, thing: thing || row });
/* it has your name, and nothing about it needs you: whoever is free can do it. Its own folded list, still counted */
const named = (row, thing) => ({ to: 'named', row, thing: thing || row });
const later = thing => ({ to: 'later', thing });
const other = (who, thing) => ({ to: 'other', who, thing });
const aside = (reason, thing) => ({ to: 'aside', reason, thing });
export const STRATEGISTS = '#strategists';
const cardWho = (p, W) => (W.mineCards.has(p.card) ? W.me : p.card && W.cards && W.cards.get(p.card) ? W.cards.get(p.card).assignee || '' : W.me);
const LEAVE = /^\s*(leave|keep)\b/i;
const callKey = r => String(r.key || [r.act_id, r.name, r.action].join('|'));
/* what the Suggestions panel offers on this row, by its own rule (calls.js, pages/ads/act-model.js). undefined: not known */
const offerOf = (r, W) => (W.offers ? W.offers.get(String(r.key)) : undefined);

/** First match wins. say: the rule in words. Every piece ends at one of them: the last one takes whatever is left. */
export const RULES = Object.freeze([
  { id: 'hidden', say: 'You hid it for today. It comes back tomorrow.', is: p => p.hid, to: p => aside('hidden', p) },
  { id: 'tag', say: 'A comment on a card that tags you waits on you, whoever has the card.', is: p => askOf(p) === 'mention', to: p => mine('tag|' + p.raw.id) },
  { id: 'card-over', say: 'A card that is live, off or handed over has nothing left to do. The board answer holds every open card, so a notice about a card that is not in it is over too.',
    is: (p, W) => { if (!p.card || !W.cards) return false; const c = W.cards.get(p.card); return c ? !OPEN.has(c.board) : p.kind === 'cardnote'; }, to: p => aside('finished', 'card:' + p.card) },
  { id: 'card-pick', say: 'A card you moved on that nobody was picked for waits on you: only you were asked.', is: p => /^(pick|asana)$/.test(askOf(p)), to: p => mine('pick|' + p.card, 'card:' + p.card) },
  { id: 'card-nobody', say: 'An open card with no name on it is nobody’s yet.', is: (p, W) => !!p.card && !cardWho(p, W), to: p => other('', 'card:' + p.card) },
  { id: 'card-theirs', say: 'An open card is its assignee’s.', is: (p, W) => !!p.card && !isMe(cardWho(p, W), W), to: (p, W) => other(firstName(cardWho(p, W)), 'card:' + p.card) },
  { id: 'card-ready', say: 'An approved card with your name on it waits to be loaded, and anyone on the team can load it. One line per brand.', is: (p, W) => !!p.card && cardOf(p, W).at === 'ready', to: p => named('ready|' + p.act, 'card:' + p.card) },
  { id: 'card-review', say: 'A card in Review with your name on it waits on your yes.', is: (p, W) => !!p.card && cardOf(p, W).at === 'review', to: p => mine('review|' + p.card, 'card:' + p.card) },
  { id: 'card-late', say: 'A card with your name on it whose due date is here waits to be written or made, and someone else could. One line per brand.',
    is: (p, W) => { if (!p.card) return false; const c = cardOf(p, W); return c.due ? c.due <= W.today : !p.week && !c.known; }, to: p => named('late|' + p.act, 'card:' + p.card) },
  { id: 'card-later', say: 'A card with your name on it that is not due yet waits under Yours, later.', is: p => !!p.card, to: p => later('card:' + p.card) },
  { id: 'later', say: 'Your own item due later this week waits under Yours, later.', is: p => p.week, to: p => later(p) },
  { id: 'call-leave', say: 'A suggestion to leave things as they are has nothing to say yes to.', is: p => p.kind === 'adcall' && !p.raw.do && (LEAVE.test(p.raw.action || '') || !!p.raw.kept_by), to: p => aside('nothing', 'call:' + callKey(p.raw)) },
  { id: 'call-off', say: 'A suggestion no page offers (it asks for a spend minimum) has nothing to say yes to.', is: (p, W) => p.kind === 'adcall' && offerOf(p.raw, W) === null, to: p => aside('nothing', 'call:' + callKey(p.raw)) },
  { id: 'call-hands', say: 'On a hands off brand someone else buys the ads, so the suggestion is read only.', is: (p, W) => p.kind === 'adcall' && !!(offerOf(p.raw, W) || {}).handsOff, to: p => aside('hands', 'call:' + callKey(p.raw)) },
  { id: 'call-wait', say: 'A suggestion on an ad that has not spent enough to judge waits.', is: (p, W) => p.kind === 'adcall' && (offerOf(p.raw, W) || {}).kind === 'wait', to: p => aside('wait', 'call:' + callKey(p.raw)) },
  { id: 'call-brief', say: 'A suggestion to brief a new ad is a strategist’s work, not a yes on money.', is: (p, W) => p.kind === 'adcall' && (p.raw.do === 'brief' || (!!p.raw.do && (offerOf(p.raw, W) || {}).kind === 'refresh')), to: p => other(STRATEGISTS, 'call:' + callKey(p.raw)) },
  { id: 'call-theirs', say: 'The ad suggestions belong to the person named on that list as its owner.', is: (p, W) => p.kind === 'adcall' && !!W.callsOwner && !!W.me && !sameOwner(W.callsOwner, W.me), to: (p, W) => other(W.callsOwner, 'call:' + callKey(p.raw)) },
  { id: 'call-yes', say: 'A suggestion that changes an ad is a yes on money: yours.', is: p => p.kind === 'adcall' && !!p.raw.do, to: p => mine('call|' + callKey(p.raw), 'call:' + callKey(p.raw)) },
  { id: 'call-idea', say: 'A suggestion with nothing to press is an idea to read, and it needs no yes. All of them are one line.', is: p => p.kind === 'adcall', to: p => named('ideas', 'call:' + callKey(p.raw)) },
  { id: 'update-old', say: 'A client update with a newer one after it, for the same client, is over.', is: (p, W) => p.kind === 'update' && startOf(p.raw) < (W.newest.get(p.raw.act_id + '|' + periodOf(p.raw)) || ''), to: p => aside('old', updateKey(p.raw)) },
  { id: 'update', say: 'A client update goes out in the owner’s name, so it waits on the owner’s yes. One line.', is: p => p.kind === 'update', to: p => mine('updates', updateKey(p.raw)) },
  { id: 'check-old', say: 'A sale check-in from before yesterday is over.', is: (p, W) => p.kind === 'warcheck' && !!W.checked && dayAfter(W.checked) < W.today, to: p => aside('check', 'check:' + p.act) },
  { id: 'check', say: 'A sale check-in asks for a yes on a budget: yours. One line.', is: p => p.kind === 'warcheck', to: p => mine('check', 'check:' + p.act) },
  { id: 'ask', say: 'A client’s request goes to the strategists.', is: p => p.kind === 'ask', to: p => other(STRATEGISTS, 'ask:' + (p.raw.id || p.act)) },
  { id: 'alert', say: 'An alert is work in the ad account that anyone who runs the ads can do. The same kind on one brand is one line.', is: p => p.kind === 'alert', to: p => named(alertKey(p)) },
  { id: 'answer', say: 'A message or a change that waits for a yes is an approval: yours.', is: p => p.kind === 'answer', to: p => mine('answer|' + p.raw.id) },
  { id: 'slack', say: 'A Slack message that tags you waits on you. The app cannot tell a question from a heads up, so all of them stay, in one line.', is: p => p.kind === 'slack', to: p => mine('slack', String(p.raw.id || plain(p.row.text))) },
  { id: 'task', say: 'A task with your name on it is yours.', is: p => p.kind === 'task', to: p => mine('task|' + (p.raw.ref || p.raw.id)) },
  { id: 'creators', say: 'Creator videos to review or load, and creators to answer, are the creator team’s kind of work.', is: p => p.kind === 'creators', to: p => named('own|creators|' + (p.raw.id || plain(p.row.text))) },
  { id: 'rest', say: 'Anything else on your own list stays on it: the page never guesses that a thing it does not know can go to someone else.', is: () => true, to: p => mine('own|' + p.kind + '|' + (p.raw.id || p.act + plain(p.row.text))) },
]);
const updateKey = r => 'update:' + [r.act_id, periodOf(r), startOf(r)].join('|');
const alertKey = p => 'alert|' + p.act + '|' + (p.raw.type || String(p.raw.title || '').replace(/[\d$,.]+/g, '#').replace(/ since .*$/, ''));

/** One verdict per piece. -> { pieces, mine and named: Map(row -> Map(thing -> pieces)), later, others: Map(who -> Map(thing -> pieces)),
    aside: { reason: pieces }, repeats: pieces, all, counted }. pieces.length is always the sum of the six places. */
export function splitUp(pieces, W) {
  /* my own list names its cards: such a card is mine whatever the board's copy of the name says */
  for (const p of pieces) if (p.kind === 'card' && !p.row.agency) W.mineCards.set(p.card, true);
  const out = { pieces, mine: new Map(), named: new Map(), later: new Map(), others: new Map(), aside: {}, repeats: [] };
  const into = (map, key, p) => { const l = map.get(key); if (l) { l.push(p); out.repeats.push(p); } else map.set(key, [p]); };
  const sub = (map, key) => map.get(key) || map.set(key, new Map()).get(key);
  const place = (p, v) => {
    p.verdict = v;
    if (v.to === 'aside') (out.aside[v.reason] = out.aside[v.reason] || []).push(p);
    else if (v.to === 'mine' || v.to === 'named') into(sub(out[v.to], v.row), v.thing, p);
    else if (v.to === 'later') into(out.later, v.thing, p);
    else into(sub(out.others, v.who), v.thing, p);
  };
  const judge = p => { const r = RULES.find(x => x.is(p, W)); p.rule = r.id; return r.to(p, W); };
  const slack = [];
  for (const p of pieces) if (p.kind === 'slack' && !p.hid) slack.push(p); else place(p, judge(p));
  /* a Slack message about a card that already needs you ("I wrote #412") is that card's line, not a second one. A card
     someone else could do never swallows one: a message that tags you stays in front of you */
  for (const p of slack) {
    const nums = [...String(p.raw.text || '').matchAll(/#\s?(\d{1,4})\b/g)].map(m => m[1]);
    const c = nums.length && pieces.find(q => q.card && q.act === p.act && q.verdict && q.verdict.to === 'mine' && nums.includes(cardOf(q, W).num));
    if (c) { p.rule = 'slack-card'; place(p, c.verdict); } else place(p, judge(p));
  }
  out.all = pieces.length; out.counted = pieces.filter(p => p.counted).length;
  return out;
}
export const thingsIn = map => [...map.values()].reduce((t, m) => t + m.size, 0);

/* ---------- 4. one line on the page ---------- */
const GUESS = { pause: 'a week it spends', resume: 'a week if turned on' };
/** The figure a suggestion leads with, one the reader can check against its reason. null: it has none.
    over: worked out for this very change, money already spent past goal. basis: the sum behind it, only when it gives the
    same dollars: { spent, goal, n, what, days, each }. ai: an AI wrote or changed the suggestion, so its figure is the one
    in its own sentence, never its `stake`. waste: spent with no sale to show for it. */
const WASTE = [/\$([\d,]+(?:\.\d+)?)(?: of the set['\u2019]s \$[\d,]+(?:\.\d+)?)? in \d+ days?, (?:0|no) sales\b/i, /\bspent \$([\d,]+(?:\.\d+)?), (?:0|no) sales\b/i];
const EACH = /\$([\d,]+(?:\.\d+)?) (a (?:new customer|sale|lead))\b/i;
export function moneyOf(r) {
  if (!r) return null;
  const cur = String(r.currency || 'USD').toUpperCase(), ai = r.kind === 'ai' || !!r.changed, cut = r.kind === 'cut' || r.kind === 'trim';
  const fmt = x => (cur === 'USD' ? usd(x) : new Intl.NumberFormat('en-US', { style: 'currency', currency: cur, maximumFractionDigits: 0 }).format(x)), num = t => +String(t).replace(/,/g, '');
  if (ai) {
    const says = String(r.why || ''), w = WASTE.map(x => x.exec(says)).find(Boolean), e = EACH.exec(says);
    if (w && num(w[1]) > 0) return { v: num(w[1]), text: fmt(num(w[1])), note: 'spent, no sales', lead: '', ai, over: false, waste: true, basis: null };
    if (cut && okN(r.spend) && +r.spend > 0 && +r.days > 0) return { v: +r.spend, text: fmt(+r.spend), note: `spent by the ad set in ${many(+r.days, 'day')}`, lead: '', ai, over: false, basis: null };
    return e ? { v: num(e[1]), text: fmt(num(e[1])), note: e[2].toLowerCase(), lead: '', ai, over: false, basis: null } : null;
  }
  const more = r.do === 'budget' && okN(r.budget) && okN(r.suggested_budget) ? +r.suggested_budget - +r.budget : 0;   // the two budgets are in the title and on the next screen
  if (more > 0) return { v: more, text: fmt(more), note: 'more a day', lead: '', ai, over: false, basis: null };
  if (r.kind === 'minoff' && +r.min > 0) return { v: +r.min, text: fmt(+r.min), note: 'a day minimum', lead: '', ai, over: false, basis: null };
  if (!okN(r.stake) || Math.round(+r.stake) <= 0) return null;
  const v = +r.stake, n = okN(r.results) ? +r.results : null, past = n === 0 ? 'spent, no sales' : 'spent over goal', aim = okN(r.goal) && n ? +r.goal * n : null;
  const note = cut ? past : 'a week it moves';
  const near = x => x != null && okN(r.spend) && +r.days > 0 && Math.abs(+r.spend - x - v) < 1, sold = okN(r.revenue) ? +r.revenue : okN(r.roas) && okN(r.spend) ? +r.roas * +r.spend : null, back = sold && +r.goal_roas > 0 ? sold / +r.goal_roas : null;
  const each = okN(r.goal) ? (Number.isInteger(+r.goal) ? fmt(+r.goal) : new Intl.NumberFormat('en-US', { style: 'currency', currency: cur }).format(+r.goal)) : '';
  const basis = !cut ? null : near(aim) ? { spent: +r.spend, goal: aim, n, days: +r.days, what: r.metric === 'ncpa' ? 'new customer' : 'sale', each, fmt } : near(back) ? { spent: +r.spend, goal: back, days: +r.days, sold, roas: +r.goal_roas, fmt } : null;
  return { v, text: fmt(v), note, lead: cut ? '' : 'About', ai, over: cut, past, basis };
}
/** The sum in words: "It spent $667 in 7 days for 9 new customers. At the $43 goal those should cost $387." */
const basisText = b => `It spent ${b.fmt(b.spent)} in ${many(b.days, 'day')} ` + (b.roas ? `and sold ${b.fmt(b.sold)}. At the ${b.roas.toFixed(1)}x goal that should cost ${b.fmt(b.goal)}.` : `for ${many(b.n, b.what)}. At the ${b.each} goal ${b.n === 1 ? 'that' : 'those'} should cost ${b.fmt(b.goal)}.`);
export function callTitle(r) {
  const a = String(r.action || '').trim().replace(/\bkeep set\b/i, 'keep the set').replace(/^pause\b/i, 'Turn off'), n = String(r.name || '').trim();
  if (!a) return n || 'Ad suggestion';
  const told = t => (r.level === 'ad' ? t.replace(/^(pause|turn off|turn on|turn|resume) (?=\d)/i, m => m + (/^\D*\S*\d\S* and \d/.test(t) ? 'ads ' : 'ad ')) : t);   // "Turn 364 - 3 back on" does not say it is an ad
  if (n && /\b(this|the) (ad set|ad|campaign)\b/i.test(a)) return told(a.replace(/\b(this|the) (ad set|ad|campaign)\b/i, n));
  return told(n && /^(turn (off|on)|pause|resume)$/i.test(a) ? a + ' ' + n : a);
}
/* the title already names it: the whole name, or the number the name starts with ("512-1 | Gift | Putter tempo") */
const saysIt = (title, name) => { const n = String(name || ''), num = (/^\d+(?:\s*-\s*\d+)?/.exec(n) || [''])[0]; return !n || title.includes(n) || (num.length > 2 && title.includes(num)); };
const callHref = (r, W) => { const h = hrefFor({ to: 'calls', act_id: r.act_id, mode: r.kind === 'ai' ? 'ai' : 'rules' }, W.brands, W.built); return h && h.includes('sg=side') && r.key ? h + '&sgrow=' + encodeURIComponent(r.key) : h; };
/* the campaign list with only this name in it, its switch and its budget beside it */
const listHref = (r, W) => { const h = hrefFor({ to: 'calls', act_id: r.act_id, mode: 'data' }, W.brands, W.built); return h && h + '?' + new URLSearchParams({ q: r.name || '', st: 'all' }); };
const BY_HAND = { resume: 'turn it on with the switch beside its name', pause: 'use the switch beside its name', budget: 'change the budget beside its name', minoff: 'take the minimum off in Ads Manager' };
const cardHref = (id, W) => hrefFor({ to: 'card', card: id }, W.brands, W.built);
const COLUMN = { brief: 'in Brief', making: 'in Making', review: 'in Review', ready: 'Ready' };
const slackDay = (r, today = '') => { if (today && /^today$/i.test(r.when || '')) return today; const t = /:(\d{9,10})(?:\.\d+)?$/.exec(String(r.id || '')); return t ? dayAt(+t[1] * 1000) : ''; };
const names = (things, W) => [...new Set(things.map(t => W.nameOf(t[0].act) || t[0].raw.brand || t[0].row.brand).filter(Boolean))];

/** A single thing as one line in a sheet: { text, sub, late, href, label, out, done } */
export function lineOf(ps, W) {
  const p = ps[0], r = p.raw, brand = W.nameOf(p.act) || r.brand || p.row.brand || '';
  const L = (text, sub, href, label, x = {}) => ({ act: p.act, text, sub: sub.filter(Boolean).join(', '), href, label, out: /^https?:/.test(href || ''), ...x });
  if (p.card) {
    const c = cardOf(p, W), late = !!c.due && c.due < W.today && c.at !== 'ready', talk = ps.find(q => q.kind === 'slack');
    return L(c.title || 'Card ' + c.num, [brand, c.num ? 'card #' + c.num : null, COLUMN[c.at], c.at === 'ready' && c.live ? 'to go live ' + md(c.live) : c.due ? 'due ' + md(c.due) : 'no due date'], cardHref(p.card, W), 'Open card',
      { late, say: talk ? `${talk.raw.from || 'Someone'} in Slack${slackDay(talk.raw) ? ', ' + md(slackDay(talk.raw)) : ''}: ${plain(talk.raw.text)}` : '' });
  }
  /* the ads there miss goal, but the set is one the app never turns off: the work is new ads, in the panel's own words */
  const offer = p.kind === 'adcall' ? offerOf(r, W) : null;
  if (offer && offer.kind === 'refresh' && r.do !== 'brief') return L('Make new ads for ' + (r.name || 'this set'), [brand], callHref(r, W), 'Open it', { say: [sentence(r.why || ''), offer.rule].filter(Boolean).join(' ') });
  if (p.kind === 'adcall') return L(callTitle(r), [brand, callTitle(r).includes(r.name) ? null : r.name], callHref(r, W), 'Open it', { say: sentence(r.why || ''), task: callTitle(r) + (r.name && !callTitle(r).includes(r.name) ? ': ' + r.name : '') });
  if (p.kind === 'update') { const s = startOf(r); return L(`${brand || 'A client'}, ${periodOf(r)} update`, [r.period === 'monthly' ? monthOf(s) : r.period === 'weekly' ? 'week of ' + md(s) : s ? md(s) : null, r.status === 'error' ? 'it failed to send' : null], hrefFor({ to: 'send' }, W.brands, W.built), 'Open'); }
  if (p.kind === 'slack') return L(plain(r.text), [r.from, r.where || brand, /^today$/i.test(r.when || '') ? 'today' : slackDay(r) ? md(slackDay(r)) : r.when], (p.row.btn || {}).href, 'Open in Slack', { done: r.id ? { name: 'mywork.done', body: { key: r.id, done: true }, said: 'Done.' } : null });
  return L(plain(p.row.text), [brand, p.row.by, String(p.row.when || '').replace(/^since (?=\d)/, '')], (p.row.btn || {}).href, 'Open', { say: p.kind === 'alert' ? r.body || '' : '' });
}

const alertBits = ps => {
  const t = ps.map(p => String(p.raw.title || '')), ads = ps.flatMap(p => [...String(p.raw.body || '').matchAll(/"([^"]+)"/g)].map(m => m[1])), uniq = [...new Set(ads)];
  const since = ps.map(p => (/:(\d{4}-\d\d-\d\d)$/.exec(p.raw.thing || '') || [])[1] || day(p.raw.created_at)).sort();
  return { t, ads: uniq, since: since[0], last: since[since.length - 1] };
};
/** One line of your list. things: Map(thing -> pieces). */
export function rowOf(key, things, W) {
  const list = [...things.values()], ps = list.flat(), p = ps[0], r = p.raw, n = list.length, kind = key.split('|')[0];
  const act = ps.every(q => q.act === p.act) ? p.act : '', brand = act ? W.nameOf(act) || r.brand || p.row.brand || '' : '';
  const out = { key, kind, act, brand, n, money: null, late: false, since: '', why: '', then: '', btn: null, second: null, lines: null };
  const see = (label, title) => { out.lines = list.map(x => lineOf(x, W)); out.btn = { label, sheet: title }; };
  const card = p.card ? cardOf(p, W) : null, cards = p.card ? list.map(x => ({ p: x[0], ...cardOf(x[0], W) })) : [];
  if (kind === 'call') {
    out.money = moneyOf(r); out.title = callTitle(r); out.why = out.money && out.money.basis ? basisText(out.money.basis) : sentence(r.why || r.why_full || ''); out.ai = r.kind === 'ai' || !!r.changed; out.guess = okN(r.stake) ? +r.stake : 0; out.move = { pause: 'Turn off', resume: 'Turn on', budget: 'New budget' }[r.do] || 'Ad change'; if (!saysIt(out.title, r.name)) out.on = r.name;
    const c = offerOf(r, W);
    if (c && blocked(c, W.now)) { out.then = `${APP_NAME} has no Yes button for this one: ${r.do === 'pause' && r.level === 'ad' && r.name === r.adset ? 'turn those ads off with the switches inside this ad set' : BY_HAND[r.do] || 'do it by hand'}.`; out.btn = { label: 'Open in Ads', href: listHref(r, W) }; }
    else { out.then = c && moveOf(c, W.now) ? 'On the next screen, ' + moveText(actRow(c), r.suggested_budget || undefined, r.currency || 'USD').replace(/ "([^"]*)"/, (q, t) => (saysIt(out.title, t) ? '' : q)) : ''; out.btn = { label: 'Open and decide', href: callHref(r, W) }; }
  } else if (kind === 'ideas') {
    out.title = n === 1 ? 'Read one ad idea' : `Read ${n} ad ideas`; out.brand = some(names(list, W)); out.why = `${n === 1 ? 'It asks' : 'They ask'} for no yes, so ${n === 1 ? 'it comes' : 'they come'} last.`; out.last = true; see(n === 1 ? 'Read it' : 'Read them', 'Ad ideas');
  } else if (kind === 'ready') {
    const when = cards.map(c => c.live).filter(d => d && d <= W.today).sort()[0] || '', moved = cards.map(c => c.moved).filter(Boolean).sort()[0] || '';
    out.title = n === 1 ? `Load ${quote(card.title)}` : `Load ${n} approved cards`; out.late = !!when && when < W.today; out.since = when || moved;
    out.why = when ? `${n === 1 ? 'It was' : 'The first was'} meant to go live ${when === W.today ? 'today' : md(when)}.` : moved ? `Approved and waiting since ${md(moved)}.` : 'Approved and waiting.';
    out.then = n === 1 ? 'It can run once it is loaded.' : 'They can run once they are loaded.';
    if (n === 1) out.btn = { label: 'Open card', href: cardHref(p.card, W) }; else see(`See the ${n} cards`, `${brand}: approved, not loaded`);
  } else if (kind === 'review') {
    out.title = `Say yes or no to ${quote(card.title)}`; out.since = card.moved; out.late = !!card.due && card.due < W.today; if (out.late) out.since = card.due; out.why = `Card #${card.num || '?'} is in Review with your name on it.`; out.then = 'It can go live after your yes.'; if (ps.some(q => q.kind === 'slack')) out.why += ` ${ps.find(q => q.kind === 'slack').raw.from || 'Someone'} wrote about it in Slack.`; out.btn = { label: 'Open card', href: cardHref(p.card, W) };
  } else if (kind === 'late') {
    const due = cards.map(c => c.due).filter(Boolean).sort()[0] || ''; out.since = due; out.late = !due || due < W.today;
    if (n === 1) { out.title = (card.at === 'brief' ? 'Write the brief for ' : 'Finish ') + quote(card.title); out.why = `Card #${card.num || '?'}${COLUMN[card.at] ? ' is ' + COLUMN[card.at] : ''}${due ? (due === W.today ? ', due today' : ', due ' + md(due)) : ''}.`; out.then = card.at === 'brief' ? 'Nobody can make it before the brief is written.' : 'It can be checked once it is made.'; out.btn = { label: 'Open card', href: cardHref(p.card, W) }; } else {
      const left = ['brief', 'making'].map(k => [cards.filter(c => c.at === k).length, k === 'brief' ? 'to brief' : 'to finish']).filter(x => x[0]);
      out.title = `${n} cards due with your name on them`; out.why = sentence(cap(listOf(left.map(x => x.join(' ')))) + (due ? `, the oldest due ${md(due)}` : '')); out.then = 'Finish them, hand them on or take them off.'; see(`See the ${n} cards`, `${brand}: cards due`); }
  } else if (kind === 'updates') {
    const by = ['daily', 'weekly', 'monthly'].map(k => [ps.filter(q => periodOf(q.raw) === k).length, k]).filter(x => x[0]), who = names(list, W), made = ps.map(q => day(q.raw.generated_at) || (startOf(q.raw) ? dayAfter(day(q.raw.period_end) || startOf(q.raw)) : '')).filter(Boolean).sort();
    out.title = n === 1 ? `Send ${who[0] ? who[0] + '’s' : 'a'} ${by[0][1]} update` : `Send ${n} client updates`; out.brand = some(who); out.since = made[0] || '';
    const bad = ps.filter(q => q.raw.status === 'error').length;
    out.why = (n === 1 ? '' : cap(listOf(by.map(x => x[0] + ' ' + x[1]))) + '.') + (made[0] && made[0] < W.today ? ` ${n === 1 ? 'It' : 'The oldest'} has been ready since ${md(made[0])}.` : '') + (bad ? ` ${bad} failed to send.` : ''); out.why = out.why.trim(); out.then = n === 1 ? 'It goes to the client in your name.' : 'Each goes to its client in your name.';
    out.btn = { label: 'Review and send', href: hrefFor({ to: 'send' }, W.brands, W.built) };
  } else if (kind === 'check') {
    out.title = p.row.text; out.brand = listOf(names(list, W)); out.why = sentence(p.row.by); out.then = 'The budgets change after your yes.'; out.btn = { label: 'Open the War Room', href: (p.row.btn || {}).href };
  } else if (kind === 'alert') {
    const b = alertBits(ps), bare = s => String(s).replace(brand + ': ', '').replace(/ since [A-Z][a-z]{2} \d+$/, ''), sums = b.t.map(x => /^(\d+) ads? (.+)$/.exec(bare(x)));
    const adN = Math.max(b.ads.length, n === 1 && ps.length === 1 && sums[0] ? +sums[0][1] : 0);
    out.title = cap(sums.every(Boolean) && adN ? many(adN, 'ad') + ' ' + sums[sums.length - 1][2] : bare(b.t[0])); out.since = b.since;
    const more = b.ads.length ? '' : sentence(ps[0].raw.body || '');
    out.why = b.ads.length ? sentence(listOf(b.ads.slice(0, 2).map(quote)) + (b.ads.length > 2 ? ` and ${b.ads.length - 2} more` : '')) : more; if (ps.length > 1 && b.last > b.since) out.why += ` ${ps.length} alerts, the newest from ${md(b.last)}.`;
    out.then = /^ad_/.test(r.type || '') ? 'An ad that was turned down does not run until it is fixed or appealed.' : '';
    out.btn = { label: /live-now/.test((r.button || {}).page || '') ? 'Open in Ads' : (p.row.btn || {}).label || 'Open', href: (p.row.btn || {}).href };
    out.second = { label: 'Hide for today', aria: 'Hide for today: ' + out.title, writes: ps.map(q => ({ name: 'notices.done', body: { id: q.raw.id, done: true } })), said: 'Hidden for today. It comes back tomorrow if it is still true.' };
  } else if (kind === 'answer') {
    out.title = r.title; out.why = sentence(String(r.body || '').replace(/\s+/g, ' ')); out.since = day(r.created_at); out.then = r.kind === 'release' ? 'The client sees nothing before your yes.' : ''; out.btn = { label: 'Answer', href: (p.row.btn || {}).href };
  } else if (kind === 'pick' || kind === 'tag') {
    out.title = plain(p.row.text); out.since = day(r.created_at || r.at); out.btn = { label: 'Open card', href: cardHref(p.card, W) };
    out.why = kind === 'tag' ? (r.body ? quote(String(r.body).replace(/\s+/g, ' ')) : '') : 'The card waits until somebody is picked for it.';
    if (kind === 'tag' && p.row.notice) out.second = { label: 'Done', aria: 'Done: ' + out.title, writes: [{ name: 'notices.done', body: { id: r.id, done: true } }], said: 'Done.' };
  } else if (kind === 'slack') {
    const who = [...new Set(ps.map(q => q.raw.from).filter(Boolean))], old = ps.map(q => slackDay(q.raw, W.today)).filter(Boolean).sort()[0] || '';
    out.title = n === 1 ? `${who[0] || 'Someone'} tagged you in Slack` : `${n} Slack messages tag you`; out.brand = n === 1 ? brand : some(names(list, W)); out.since = old;
    out.why = n === 1 ? quote(plain(r.text)) : `From ${listOf(who)}.` + (old ? ` The oldest is from ${old === W.today ? 'today' : md(old)}.` : ''); out.then = n === 1 ? '' : `Some may only be news. ${APP_NAME} cannot tell.`;
    if (n === 1) { const l = lineOf(ps, W); out.btn = { label: 'Open in Slack', href: l.href, out: true }; if (l.done) out.second = { label: 'Done', aria: 'Done: ' + plain(r.text), writes: [l.done], said: l.done.said, tick: plain(r.text) }; } else see('Read them', 'Slack messages that tag you');
  } else if (kind === 'task') {
    const t = W.tasks.get(String(r.ref || '')); out.title = r.text; out.why = sentence(r.detail || ''); out.since = day(r.due) || day(t && t.created_at); out.late = !!r.due && day(r.due) < W.today;
    out.btn = r.ref ? { label: 'Mark done', write: { name: 'actions.done', body: { id: r.ref, done: true } }, tick: r.text, icon: 'check' } : { label: 'Open', href: (p.row.btn || {}).href }; if (r.ref) out.second = { label: 'Edit', aria: 'Edit: ' + r.text, item: String(r.ref) };
  } else {
    const parts = String(r.detail || r.body || p.row.detail || '').split(/;\s+/).filter(Boolean); out.title = plain(p.row.text); out.brand = out.brand || p.row.brand || ''; out.late = r.bucket === 'late'; out.since = day(r.due) || day(r.created_at);
    if (kind === 'own' && p.kind === 'creators') {   /* the server's words: "Northlake Golf 1. 1 video waiting 2 days or more." The brand is on the line already, and the age belongs in front */
      const bare = parts.join('; ').replace(/^[^.\d]+ \d+\. /, ''), old = /waiting (\d+) days or more/.exec(bare); if (old) out.age = { big: old[1] + '+ days', small: 'waiting' }; parts.splice(0, parts.length, old && /^\d+ videos? waiting \d+ days or more\.?$/.test(bare) ? '' : bare); if (/:discord:/.test(r.id || '')) out.go = 'See who'; }
    out.brand = out.brand.replace(/ and (\d+) more$/, (_, x) => ` and ${count(+x)} more ${+x === 1 ? 'brand' : 'brands'}`);
    out.why = sentence(parts.length > 2 ? 'First: ' + parts[0] : parts.join('; ')); out.btn = { label: out.go || goLabel(p.row.btn), href: (p.row.btn || {}).href };
  }
  if (out.btn && out.btn.href && /^https?:/.test(out.btn.href)) out.btn.out = true;
  return out;
}
/* a button says the page it really opens: some of these lines still carry the name of a page from the old app */
const goLabel = b => { const h = (b && b.href) || '', l = (b && b.label) || ''; return /\/approvals\//.test(h) ? 'Open Approvals' : /s=connections/.test(h) ? 'Open connections' : !l || l === 'Open My day' ? 'Open' : l; };
/** Spent over goal first (most first), then the other ad changes (what sold nothing, most first, then the rest by the size the
    suggestion gives itself), then late (the longest first), then the longest wait, then the ideas. */
export function order(a, b) {
  const over = r => !!r.money && r.money.over, tier = r => (r.kind !== 'call' ? 2 : over(r) ? 0 : 1), waste = r => (r.money && r.money.waste ? r.money.v : 0), t = tier(a) - tier(b);
  if (t) return t;
  if (over(a)) return b.money.v - a.money.v || String(a.title).localeCompare(String(b.title));
  return waste(b) - waste(a) || (b.guess || 0) - (a.guess || 0) || (b.late ? 1 : 0) - (a.late ? 1 : 0) || (a.last ? 1 : 0) - (b.last ? 1 : 0) || (a.since || '9').localeCompare(b.since || '9') || String(a.title).localeCompare(String(b.title));
}
const linesOf = (map, W) => [...map].map(([k, things]) => rowOf(k, things, W)).sort(order);
export const rowsOf = (split, W) => linesOf(split.mine, W);
/** The lines with your name on them that someone else could do. */
export const namedOf = (split, W) => linesOf(split.named, W);
/** What those are, in words: "cards to brief or finish, rejected ads and ad ideas". */
export function namedText(split) {
  const has = new Set([...split.named.keys()].map(k => k.split('|')[0]));
  return listOf([['late', 'cards to brief or finish'], ['ready', 'approved cards to load'], ['alert', 'rejected ads'], ['own', 'creator videos and messages'], ['ideas', 'ad ideas']].filter(([k]) => has.has(k)).map(x => x[1]));
}
/** The picture at the top: every line of the old list, by where the sorting put it. Each number is the number of lines the
    reader finds in that part of the page. (That no single thing is lost is splitUp's sum, held by the tests.) */
export function pileOf(split) {
  const aside = asideOf(split).reduce((t, x) => t + x.pieces.length, 0);
  const parts = [['mine', 'need you', split.mine.size], ['named', 'could hand off', split.named.size], ['others', 'with others', thingsIn(split.others)], ['later', 'later', split.later.size], ['aside', 'set aside', aside]].map(([id, label, n]) => ({ id, label: id === 'mine' && n === 1 ? 'needs you' : label, n })).filter(x => x.n);
  const all = parts.reduce((t, x) => t + x.n, 0), each = Math.max(1, Math.ceil(all / 240));
  return { all, each, parts: parts.map(x => ({ ...x, marks: Math.max(1, Math.round(x.n / each)) })) };
}
const ageOf = (row, today) => (row.since && row.since < today ? Math.round((Date.parse(today) - Date.parse(row.since)) / 864e5) : 0);
/** What the row leads with: its dollars, else what the change is, else how long it has waited. */
export function leadOf(row, today) {
  if (row.money) return { big: row.money.text, small: row.money.note, money: true, ai: row.money.ai, soft: !row.money.over && !row.money.waste, lead: row.money.lead };
  if (row.age) return row.age;
  if (row.kind === 'call') return { big: row.move, small: 'no amount given', soft: true };
  const n = ageOf(row, today), since = n ? 'since ' + shortDay(row.since, today) : '';
  if (row.late) return { big: n ? many(n, 'day') : 'Late', small: n ? 'late since ' + shortDay(row.since, today) : '', late: true };
  return n ? { big: many(n, 'day'), small: 'waiting ' + since } : { big: 'Today', small: '' };
}
/** The small bar under it, 0 to 1. Money over goal: the goal's share of what was spent. Else its size beside the biggest of
    its kind: dollars that sold nothing, or days waited (one scale for the whole page, `longest`). null: nothing to compare. */
export function barOf(row, group, today, longest = 0) {
  const b = row.money && row.money.basis; if (b) return { split: b.goal / b.spent };
  const isCall = row.kind === 'call', size = isCall ? r => (r.money && r.money.waste ? r.money.v : 0) : r => ageOf(r, today), all = group.map(size).filter(x => x > 0), v = size(row);
  const top = Math.max(isCall ? 0 : longest, ...all); return v > 0 && (all.length > 1 || (!isCall && top > v)) ? { part: v / top } : null;
}
const overGoal = r => !!r.money && r.money.over;
export const longestWait = (rows, today) => Math.max(0, ...rows.filter(r => r.kind !== 'call').map(r => ageOf(r, today)));
export const GROUPS = Object.freeze([{ id: 'money', title: 'Spent over goal', is: overGoal },
  { id: 'rough', title: 'More ad changes', note: L => { const n = L.filter(r => r.ai).length; return n === L.length ? `${APP_NAME}\u2019s AI suggested ${n === 1 ? 'this, so it comes' : 'these, so they come'} second. Check the numbers before you say yes.` : n ? `${APP_NAME}\u2019s AI had a hand in ${n} of these. Check the numbers before you say yes.` : ''; }, is: r => r.kind === 'call' && !overGoal(r) },
  { id: 'late', title: 'Late', is: r => r.kind !== 'call' && r.late }, { id: 'wait', title: 'Waiting on you', is: r => r.kind !== 'call' && !r.late }]);

/* ---------- 5. the words ---------- */
/** -> { h: [parts], state } parts: { t, on } */
export function headline(rows, { missing = [], blind = false, brand = '' } = {}) {
  const n = rows.length, first = rows[0], on = brand ? ' on ' + brand : '';
  if (!n) return blind ? { state: 'blind', h: [{ t: 'Your list did not load.' }] } : missing.length ? { state: 'part', h: [{ t: 'Nothing found' + on + ', but not everything loaded.' }] } : { state: 'calm', h: [{ t: 'Nothing needs you' + on + ' today.' }] };
  const lead = cap((missing.length ? 'at least ' : '') + (n === 1 ? 'one' : n)) + ` ${n === 1 ? 'job needs' : 'jobs need'} you${on} today`;
  const it = n === 1 ? 'It' : 'The first', c = first.money;
  const tail = c && c.over ? [{ t: ` ${it} is ` }, { t: c.text, on: 'up' }, { t: ` ${c.past}.` }] : !c && first.late && first.since ? [{ t: ` ${it} has been late since ` }, { t: md(first.since), on: 'bad' }, { t: '.' }] : [];
  return { state: 'list', h: [{ t: lead + '.' }, ...tail] };
}
/** Under the headline: why the list is this short. Said only when every list was read. */
export function subline(rows, split, { missing = [] } = {}) {
  if (missing.length || !rows.length) return '';
  const p = pileOf(split), has = id => p.parts.some(x => x.id === id);
  if (p.parts.length === 1) return rows.length === 1 ? 'Nothing else is waiting, on you or anyone else.' : 'Nothing else came in.';
  const rest = p.all - split.mine.size, can = [has('later') ? 'wait' : null, has('named') || has('others') ? 'go to someone else' : null, has('aside') ? 'be ignored' : null].filter(Boolean);
  return `The other ${rest === 1 ? 'one' : rest.toLocaleString('en-US')} on the list can ${listOf(can).replace(' and ', ' or ')}.`;
}
export const REASONS = Object.freeze([
  { id: 'repeats', say: n => `${n} listed more than once`, title: 'Listed more than once', short: 'repeats', why: 'The same card or alert, already on the page once.' },
  { id: 'finished', say: n => `${n} about finished cards`, title: 'About finished cards', short: 'finished cards', why: 'The card is live, off or handed over.' },
  { id: 'old', say: n => `${n} old client ${n === 1 ? 'update' : 'updates'}`, title: 'Old client updates', short: 'old updates', why: 'A newer update for the same client came after each one.' },
  { id: 'nothing', say: n => `${n} with nothing to change`, title: 'Nothing to change', why: 'Ad suggestions to leave things as they are.' },
  { id: 'wait', say: n => `${n} too early to judge`, title: 'Too early to judge', why: 'The ad has not spent enough yet.' },
  { id: 'hands', say: n => `${n} on hands off brands`, title: 'On hands off brands', why: 'Someone else buys the ads there, so these are read only.' },
  { id: 'check', say: n => `${n} from an old check-in`, title: 'From an old check-in', why: 'The sale check-in they came from is over.' },
  { id: 'hidden', say: n => `${n} you hid for today`, title: 'Hidden by you', why: 'They come back tomorrow.' },
]);
/* a reason nobody wrote words for still shows, under its own name: nothing leaves the page without being counted */
export const asideOf = split => [...REASONS, ...Object.keys(split.aside).filter(k => !REASONS.some(x => x.id === k)).map(k => ({ id: k, say: n => `${n} for another reason`, title: 'For another reason', why: '' }))]
  .map(x => ({ ...x, pieces: x.id === 'repeats' ? split.repeats : split.aside[x.id] || [] })).filter(x => x.pieces.length);
export function asideText(list) { const n = list.reduce((t, x) => t + x.pieces.length, 0); return n ? { n, text: cap(listOf([...list.slice(0, 3).map(x => x.short || x.title.toLowerCase()), ...(list.length > 3 ? ['more'] : [])])) } : null; }
/** The set-aside list, line by line. A card that was listed five times is one line that says so; the lines still add up. */
export const asideLines = (x, W) => { const m = new Map(); x.pieces.forEach(p => { const k = p.verdict.thing; m.set(k, [...(m.get(k) || []), p]); });
  return [...m.values()].map(ps => { const l = lineOf(ps, W), n = ps.length, times = n === 1 ? 'once' : n === 2 ? 'twice' : n + ' times'; return { ...l, n, sub: x.id === 'repeats' ? [l.sub, `listed ${times} more`].join(', ') : n > 1 ? [l.sub, `listed ${times}`].join(', ') : l.sub }; }); };
/** Why the badge says another number than the page. */
export const badgeText = (badge, n) => (badge === n ? '' : `The bell counts these differently, so it says ${badge.toLocaleString('en-US')}.`);
/** Who has the rest: nobody first, then the strategists, then the longest list. */
export function peopleOf(split, W) {
  const WHAT = [['ready', x => `${many(x, 'approved card')} to load`], ['review', x => `${many(x, 'card')} to review`], ['card', x => many(x, 'open card')], ['brief', x => `${many(x, 'new ad')} to brief`], ['ask', x => many(x, 'client request')], ['call', x => many(x, 'ad suggestion')]];
  const what = ps => { const p = ps[0]; if (p.card) { const at = cardOf(p, W).at; return at === 'ready' || at === 'review' ? at : 'card'; } return p.kind === 'ask' ? 'ask' : p.rule === 'call-brief' ? 'brief' : 'call'; };
  return [...split.others].map(([who, things]) => { const list = [...things.values()], kinds = list.map(what);
    return { who, name: who === STRATEGISTS ? 'The strategists' : who || 'No one has it', sub: who === STRATEGISTS && W.strategists.length ? listOf(W.strategists) : '', n: list.length,
      what: listOf(WHAT.map(([k, f]) => [kinds.filter(x => x === k).length, f]).filter(x => x[0]).map(([c, f]) => f(c))), lines: () => list.map(x => lineOf(x, W)) }; })
    .sort((a, b) => (a.who ? 1 : 0) - (b.who ? 1 : 0) || b.n - a.n);
}
/** The reads that did not answer, in words. */
export const READS = Object.freeze({ mine: 'your own list', notices: 'alerts and notices', calls: 'ad suggestions', briefs: 'daily updates', reports: 'weekly and monthly updates', board: 'the creative board', requests: 'client requests', standing: 'the sale check-in' });
export const missingOf = (bell, reads) => Object.keys(READS).filter(k => (k === 'mine' ? !!(bell && bell.error) : !reads[k]));
export const missingText = ids => (ids.length ? `${cap(listOf(ids.map(k => READS[k])))} did not load, so what is in ${ids.length === 1 ? 'it' : 'them'} is not counted here.` : '');
