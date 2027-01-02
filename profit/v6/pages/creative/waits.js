/* What a card waits for, in words, and which cards are stuck (Cole's question: "What is stuck, and who has it?"). Pure: no
   DOM, no network, nothing imported, so model.js and the tests can both read it. The server works out the step (card.at_step,
   account-health cardstep.js: { id, step, what, since, by, due, due_by, rejected }); who has the card is the name on it. This
   file only says both in words. It never picks or changes a person.
     waitLine(card, today)        the one line on a card: "Review the ads, waiting since Tue", "2 of 5 ads in, waiting since ...",
                                  "1 ad to fix, 3 notes, ...", "2 files stayed in Frame, ...", "Fix what Meta rejected, ...".
                                  '' = the card waits for nothing, or the server has not worked its step out yet (no at_step at
                                  all: the card looks as it always did)
     boardLine(card, today)       the same on a board card, always what it waits for and short enough for one row (ROW):
                                  "Review the ads, since Tue", "2 of 5 ads in, since Tue", "1 ad to fix, 3 notes"
     cardLine(card, today)        the same on the card itself, with who has it: "Meta rejected the ad, waiting on Jordan since Wed."
     withClient(since, today)     "With the client since Fri": the one way this is said, on the board, the list and the card
     fixSay(card, still)          "1 ad to fix, 3 notes": the ads that were asked to change and have no newer file, and the notes on
                                  them nobody ticked off yet (card.fix_notes, the server's count). The same words everywhere;
                                  still = it is in review without them: "1 ad still to fix, 3 notes"
     isStuck(card, today)         STUCK_DAYS working days on one step, or its day has passed. An approved ad whose launch day is
                                  still to come is where it should be: never stuck before that day
     stuckSay(cards, today, me)   the answer at the top of the board: { n, head, rest, ids }; me = whose board it is ("your review").
                                  Up to SHOWN different waits are said one by one, more are counted per person, and every name
                                  that is counted is said: in full when two people share a first name. `parts` is the same
                                  sentence in pieces; a piece with a `key` names who has cards, and `who` has the cards of each key
     sinceWord(iso, today)        "today", "yesterday", "Tuesday", "Dec 20"
     workDays(from, to)           Mondays to Fridays after one day, up to and with the other
     needsLoad, needsReview       the step is that one, in whatever column the card sits. No step worked out: its column says it
     backDay(card, today)         the day a card sent back is asked for, the one the server picks when nobody says a day: the
                                  next working day, or the card's own day when that is later still
     fixMissing(card)             it is in review with a fix that was not made, and no other ad waits for an answer
     byTime(card)                 it goes on by itself at its time: nobody has to do anything
     isAutoDay(card)              the day on it was picked by the app itself (due_by is not 'person'), so nothing is late of it */

/** How many working days a card may sit on one step before it reads as stuck. */
export const STUCK_DAYS = 2;
const SHOWN = 3;                 // different waits said one by one; with more of them the sentence counts per person
const DAY_MS = 864e5;
/* what the server sent, as words: nothing at all never becomes the word "null" */
const txt = v => { const s = v == null ? '' : String(v).trim(); return /^(null|undefined)$/i.test(s) ? '' : s; };
const noon = d => Date.parse(d + 'T12:00:00Z');
const WEEK = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const central = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Chicago', year: 'numeric', month: '2-digit', day: '2-digit' });

/** The Central day of a moment: '2027-01-05'. A plain day stays that day; '' when it cannot be read. */
export function dayOf(v) {
  const s = String(v || '');
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
  const t = Date.parse(/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}/.test(s) ? s.replace(' ', 'T') + 'Z' : s);
  return Number.isFinite(t) ? central.format(new Date(t)) : '';
}
export function workDays(from, to) {
  const a = dayOf(from), b = dayOf(to);
  if (!a || !b || b <= a) return 0;
  let n = 0;
  for (let t = noon(a) + DAY_MS; t <= noon(b); t += DAY_MS) { const d = new Date(t).getUTCDay(); if (d && d !== 6) n++; }
  return n;
}
export function sinceWord(iso, today) {
  const d = dayOf(iso);
  if (!d || !today) return '';
  const n = Math.round((noon(today) - noon(d)) / DAY_MS);
  return n <= 0 ? 'today' : n === 1 ? 'yesterday' : n < 7 ? WEEK[new Date(noon(d)).getUTCDay()] : MON[+d.slice(5, 7) - 1] + ' ' + +d.slice(8);
}

/** The server's own rule (prodwork.js goBack): the next working day, and the day the card has only when that is later still. */
export function backDay(c, today) {
  let t = noon(today);
  do t += DAY_MS; while ([0, 6].includes(new Date(t).getUTCDay()));
  const next = new Date(t).toISOString().slice(0, 10), own = c ? dayOf(c.due) : '';
  return own > next ? own : next;
}

const stepOf = c => (c && c.at_step && typeof c.at_step === 'object' ? c.at_step : null);
/** The server says who picked the day: a person, or the app itself. Only a person's day can pass. */
const auto = s => !!s.due_by && s.due_by !== 'person';
const byItself = s => s.step === 'turn_on' && auto(s) && /^Goes on by itself/.test(s.what || '');
export const isAutoDay = c => { const s = stepOf(c); return !!s && auto(s); };
export const byTime = c => { const s = stepOf(c); return !!s && byItself(s); };
const column = { brief: 'write', making: 'make', review: 'review', ready: 'load' };
const at = (c, step) => (c && c.at_step !== undefined ? !!stepOf(c) && c.at_step.step === step : !!c && column[c.board] === step);
export const needsLoad = c => at(c, 'load');
export const needsReview = c => at(c, 'review');
/** Meta said no to the ad: it has to be fixed, there is nothing to turn on. */
export const isRejected = c => { const s = stepOf(c); return !!s && s.step === 'turn_on' && !!s.rejected; };
/* approved, and the day it goes live is still to come: it waits for that day, not for a person */
const ahead = (c, s, today) => (s.step === 'load' || s.step === 'turn_on') && !s.rejected && dayOf(c.launch_on) > today;
/** Every ad is approved, so the day it had to be made by is behind it. */
export const pastMaking = c => { const s = stepOf(c); return !!s && (s.step === 'load' || s.step === 'turn_on'); };

const n1 = (n, one, many) => n + ' ' + (n === 1 ? one : many);
const fixesOf = c => Number(c.fixes_left != null ? c.fixes_left : c.revisions) || 0;
export function fixSay(c, still = false) {
  const n = c ? fixesOf(c) : 0, k = c ? Number(c.fix_notes) || 0 : 0;
  return n ? n1(n, 'ad', 'ads') + (still ? ' still' : '') + ' to fix' + (k ? ', ' + n1(k, 'note', 'notes') : '') : '';
}
export const fixMissing = c => !!c && c.board === 'review' && needsReview(c) && fixesOf(c) > 0 && c.ads_wait === 0;
/** Files of this card stayed in Frame, as short as a card says it ('' = none did). The server's own words say why. */
export function stayedInFrame(c) {
  const why = txt(c && c.frame_why);
  if (!why) return '';
  const n = why.split('\n').reduce((k, l) => { const m = /^(\d+) files? .*(?:stayed in Frame|with no ad number are in)|^(\d+) files with no ad number are in/.exec(l.trim()); return k + (m ? +(m[1] || m[3]) : 0); }, 0);
  return n ? n1(n, 'file', 'files') + ' stayed in Frame' : 'Not every file came in from Frame';
}
/* a step with no words of its own still says what it is */
const SAYS = { write: 'Write the brief', make: 'Make the ads', fix: 'Make the changes', review: 'Review the ads', client: 'Answer', load: 'Load the ads', turn_on: 'Turn it on' };
const whatOf = s => txt(s.what) || SAYS[s.step] || '';
/** What is left to do, as short as a card says it. */
function whatLeft(c, s) {
  const plan = Number(c.ads_planned) || 0, inNow = Number(c.ads_in) || 0, stayed = s.step === 'make' || (s.step === 'fix' && /^\d/.test(stayedInFrame(c))) ? stayedInFrame(c) : '', what = whatOf(s);
  if (s.step === 'turn_on' && s.rejected) return 'Fix what Meta rejected';
  if (stayed) return stayed;
  if (s.step === 'fix' && fixesOf(c)) return fixSay(c);
  if (fixMissing(c)) return fixSay(c, true);
  if (s.step === 'make' && plan > inNow) return inNow ? inNow + ' of ' + plan + (/^Make it/.test(what) ? ' in' : ' ads in') : plan > 1 ? what.replace(/^Make the ads$/, 'Make the ' + plan + ' ads') : what;
  return what;
}
/* "Tue" for a day this week, as short as a card says it; then the date */
const sinceDay = (iso, today) => { const d = dayOf(iso), n = d && today ? Math.round((noon(today) - noon(d)) / DAY_MS) : 0; return n > 0 && n < 7 ? WEEK[new Date(noon(d)).getUTCDay()].slice(0, 3) : sinceWord(iso, today); };
export const withClient = (since, today) => { const day = sinceDay(since, today); return 'With the client' + (day ? ' since ' + day : ''); };
export function waitLine(c, today) {
  const s = stepOf(c);
  if (!s) return '';
  if (s.step === 'client') return withClient(s.since, today);
  const day = byItself(s) ? '' : sinceDay(s.since, today), what = whatLeft(c, s);
  return what && day ? what + ', waiting since ' + day : what;
}
/* ---- a board card: one row ---- */
/** How wide a row is on a card of each column where the six stand side by side (board7-css.js), and about how wide words are in
    its bold 12px: near enough to pick the words that fit. */
export const ROW = { brief: 146, making: 141, review: 152, ready: 152, scheduled: 152, live: 126 };
export const wide = t => [...t].reduce((n, c) => n + (/[il.,jI ]/.test(c) ? 3.1 : /[tfr1]/.test(c) ? 4.4 : /[szkvx]/.test(c) ? 6.3 : /[mwMW]/.test(c) ? 10.2 : /[A-Z]/.test(c) ? 8.3 : 7.1), 0);
/* the same words, tighter, for a row that is too long with them */
const TIGHT = [[/^Load it in (\w+).*/, 'Load in $1'], [/^Put it /, 'Put '], [/^Turn it on$/, 'Turn on'], [/^(Write|Review|Load|Make) the /, '$1 '], [/^With the client/, 'With client'], [/ ads in$/, ' in']];
export function boardLine(c, today) {
  const s = stepOf(c);
  if (!s) return '';
  if (byItself(s)) return 'Goes on by itself';
  if (s.step === 'turn_on' && s.rejected) return 'Meta rejected the ad';
  const client = s.step === 'client', left = client ? 'With the client' : whatLeft(c, s), day = sinceDay(s.since, today), room = ROW[c.board] || ROW.live;
  if (/^Not every file/.test(left)) return 'Files stayed in Frame';
  const since = t => t + (day ? (client ? ' since ' : ', since ') + day : ''), tight = TIGHT.reduce((t, [a, b]) => t.replace(a, b), left);
  return [since(left), since(tight), left].find(t => wide(t) <= room) || tight;   // no room for the day: the card says since when
}
const first = s => txt(s).split(/\s+/)[0];
export function cardLine(c, today) {
  const s = stepOf(c), line = waitLine(c, today).replace(/^Fix what Meta rejected/, 'Meta rejected the ad');
  if (!s || !line) return '';
  if (!/, waiting since /.test(line)) return line + '.';
  const on = first(c.owner || c.assignee), from = txt(s.by), them = from === 'The client' ? 'the client' : first(from);
  return (on ? line.replace(', waiting since ', ', waiting on ' + on + ' since ') : line + ', no one picked') + '.' + (them && them.toLowerCase() !== on.toLowerCase() ? ' It came from ' + them + '.' : '');
}

const passed = (s, today) => !!s.due && !auto(s) && dayOf(s.due) < today;
export function isStuck(c, today) {
  if (!c || !today) return false;
  if (c.at_step === undefined) return !!c.late && ['brief', 'making', 'review', 'ready'].includes(c.board);   // not worked out yet: only its own day can say it
  const s = stepOf(c);
  return !!s && !byItself(s) && !ahead(c, s, today) && (workDays(s.since, today) >= STUCK_DAYS || passed(s, today));
}

/* ---- the sentence ---- */
/* Who has cards, marked inside the sentence, so its parts can be pressed: the key, then the words it is said with */
const NONE = ' none', CLIENT = ' client';   // not names: a space is never at the start of one
const mark = (key, words = key) => '\u0001' + key + '\u0002' + words + '\u0003';
const plain = t => t.replace(/\u0001[^\u0002]*\u0002|\u0003/g, '');
const pieces = t => t.split(/(\u0001[^\u0003]*\u0003)/).filter(Boolean).map(x => { const m = /^\u0001([^\u0002]*)\u0002([^\u0003]*)/.exec(x); return m ? { text: m[2], key: m[1] } : { text: x }; });
/* who = a name, 'you' for the person who looks, '' = nobody */
function waitsFor(step, what, name, n) {
  const who = name && mark(name), own = name && mark(name, name === 'you' ? 'your' : name + "'s") + ' ', many = t => (n === 1 ? t : t.replace(/\bit\b/, 'them'));
  const to = verb => (who ? 'for ' + who + ' to ' + many(verb) : 'to be ' + { 'load it': 'loaded', 'turn it on': 'turned on', 'make it': 'made' }[verb]);
  if (step === 'client') return 'for ' + mark(CLIENT, "the client's") + ' answer';
  if (step === 'write') return own ? 'for ' + own + (n === 1 ? 'brief' : 'briefs') : n === 1 ? 'for a brief' : 'for briefs';
  if (step === 'fix') return 'for ' + (own || '') + 'changes';
  if (step === 'review') return 'for ' + (own || 'a ') + 'review';
  if (step === 'rejected') return who ? 'for ' + who + ' to fix what Meta rejected' : 'for a fix of what Meta rejected';
  if (step === 'turn_on') return to('turn it on');
  if (step === 'make') return /^Make it/.test(what) ? to('make it') : 'for ' + (own || '') + 'ads';
  if (step === 'load') { const verb = what.replace(/^P/, 'p'); return /^Load/.test(verb) || !verb ? to('load it') : who ? 'for ' + who + ' to ' + many(verb) : 'to be ' + verb.replace(/ it /, ' '); }
  return own ? 'for ' + who : 'with no step';
}
/* The names on these cards, one per person, as the sentence says them: a first name, or the whole name when two people share
   it. A card that only says "Sam" is the one Sam there is; with two of them it stays its own. */
function people(cards, me) {
  const low = s => s.toLowerCase(), full = [...new Map([...cards.map(c => txt(c.assignee || c.owner)), txt(me)].filter(Boolean).map(n => [low(n), n])).values()];
  const of = n => { const same = / /.test(n) ? [] : full.filter(x => / /.test(x) && low(first(x)) === low(n)); return same.length === 1 ? same[0] : n; };
  const all = [...new Map(full.map(of).map(n => [low(n), n])).values()], mine = me ? low(of(txt(me))) : '';
  return name => { const n = of(txt(name)); return !n ? '' : low(n) === mine ? 'you' : all.filter(x => low(first(x)) === low(first(n))).length > 1 ? n : first(n); };
}
/** -> { n, head: "4 cards are stuck", rest, parts, who, ids }. rest = ": 2 wait for Morgan's changes since Tuesday, 2 wait to be loaded with
    no one picked." (the same step and the same person are one part, the biggest first, then the longest waiting), or, when
    there is more than that to say, ": Sam has 3, Riley 2, and 1 is with the client. The oldest is 12 days late, with Riley." */
export function stuckSay(cards = [], today = '', me = '') {
  const stuck = cards.filter(c => isStuck(c, today));
  if (!stuck.length) return { n: 0, head: 'Nothing is stuck', rest: '.', parts: [{ text: '.' }], who: {}, ids: [] };
  const name = people(stuck, me), groups = new Map();
  const rows = stuck.map(c => {
    const s = stepOf(c) || { step: column[c.board], what: c.board === 'making' && c.type && !['meta', 'tiktok', 'google'].includes(c.type) ? 'Make it' : '', since: '', due: c.due };
    return { step: s.step === 'turn_on' && s.rejected ? 'rejected' : s.step, what: whatOf(s), who: s.step === 'client' ? '' : name(c.assignee || c.owner), since: dayOf(s.since), late: passed(s, today) ? Math.round((noon(today) - noon(dayOf(s.due))) / DAY_MS) : 0 };
  });
  for (const r of rows) {
    const key = [r.step, r.step === 'load' || r.step === 'make' ? r.what.replace(/^Load.*/, '') : '', r.who.toLowerCase()].join('|'), g = groups.get(key) || { ...r, n: 0, since: '9' };
    g.n++; if (r.since && r.since < g.since) g.since = r.since;
    groups.set(key, g);
  }
  const who = {};
  rows.forEach((r, i) => (who[keyOf(r)] = who[keyOf(r)] || []).push(stuck[i].id));
  const say = t => ({ n: stuck.length, head: n1(stuck.length, 'card is stuck', 'cards are stuck'), rest: plain(t), parts: pieces(t), who, ids: stuck.map(c => c.id) });
  const list = [...groups.values()].sort((a, b) => b.n - a.n || a.since.localeCompare(b.since) || a.step.localeCompare(b.step));
  if (list.length <= SHOWN) return say(': ' + list.map(g => g.n + (g.n === 1 ? ' waits ' : ' wait ') + waitsFor(g.step, g.what, g.who, g.n)
    + (g.who || g.step === 'client' ? '' : ' with ' + mark(NONE, 'no one picked'))
    + (g.since !== '9' && workDays(g.since, today) >= STUCK_DAYS ? ' since ' + sinceWord(g.since, today) : g.n === 1 ? ' and is past its day' : ' and are past their day')).join(', ') + '.');
  return say(': ' + perPerson(rows) + '.' + oldest(rows, today));
}
const keyOf = r => (r.step === 'client' ? CLIENT : r.who || NONE);
/* "you have 2, Riley has 2, Casey 1, 1 has no one picked, and 2 are with the client": you first, then whoever has the most */
function perPerson(rows) {
  const n = new Map();
  for (const r of rows) n.set(keyOf(r), (n.get(keyOf(r)) || 0) + 1);
  const rank = k => (k === 'you' ? 0 : k === NONE ? 2 : k === CLIENT ? 3 : 1);
  const all = [...n].sort((a, b) => rank(a[0]) - rank(b[0]) || b[1] - a[1] || a[0].localeCompare(b[0])), one = all.findIndex(([k]) => rank(k) === 1);
  const parts = all.map(([k, v], i) => (k === 'you' ? mark(k) + ' have ' + v : k === NONE ? v + (v === 1 ? ' has ' : ' have ') + mark(k, 'no one picked') : k === CLIENT ? v + (v === 1 ? ' is with ' : ' are with ') + mark(k, 'the client') : mark(k) + (i === one ? ' has ' : ' ') + v));
  return parts.length > 1 ? parts.slice(0, -1).join(', ') + (parts.length > 2 ? ',' : '') + ' and ' + parts[parts.length - 1] : parts[0];
}
/* the one to look at first: the latest against a day somebody picked, else the one that waits the longest */
function oldest(rows, today) {
  const r = rows.slice().sort((a, b) => b.late - a.late || (a.since || '9').localeCompare(b.since || '9'))[0];
  const who = 'with ' + (r.step === 'client' ? mark(CLIENT, 'the client') : r.who ? mark(r.who) : mark(NONE, 'no one picked'));
  if (!r.late && !r.since) return '';
  return ' The oldest ' + (r.late ? 'is ' + n1(r.late, 'day', 'days') + ' late' : 'has waited since ' + sinceWord(r.since, today)) + ', ' + who + '.';
}
