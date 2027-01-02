/* Who's next (Cole, Jan 1, 2027: "William needs to assign it to the next person"). Every press that hands a card on asks
   it in the same press: a drag, Move to, an approval that finishes the card, changes asked, a new version. The column and
   the name go in one write and come back with one Undo. No name is filled in: the person picked last for that brand
   at that step is first in the list and says so, and that is all.
     callGoesTo(sheet, card, call)                  the column an approval, changes asked or a reopen takes the card to, or ''
     filesGoTo(sheet, card, ads)                    the same for new files: ads = the ad each of them becomes
     nextChoices(info, step, team, { now, made })   the list: [{ name, note, has }]. info = the brand's entry in the server's
                                                    `next` { last, named, off } (account-health whosnext.js pickerInfo);
                                                    has = the card is theirs now
     asksNext(card, to, me)                         does this move hand the card to somebody?
     whoNext({ card, to, info, team, me, text })    asks: a name, '' = No one yet, null = Cancel (nothing moves),
                                                    undefined = this move asks nobody
     picker(choices, { onPick, onChange, on, none })  the list itself, the one row everywhere: the name, then "Last time" or
                                                    "Has it now" in words. A press answers; with no onPick it is a pick kept for
                                                    the form around it (value(), onChange). on = the name ticked when it opens (a
                                                    field that has a value), none = what No one yet means here
     askWho(text, choices, { title, none, on })     the question itself, for a press that is not a move (Make more)
     goesBack(card, to)                             does this move take it back to be made again?
     askBack({ card, to, info, team, me, text, need, day, today })   then the question has one more line, what needs to change,
                                                    which can be skipped (need: it cannot), and with a day, when it should be
                                                    back: { next, why, due } or null = Cancel
     backWords(card, answer, next, me)              what the toast says after Send it back now
     whoMenu(anchor, choices, { on, none, text })   the same question as a field's own menu: under it on a desktop, the same
                                                    sheet on a phone. A name, '' = No one yet, null = closed with no press
     noOne(text)                                    a card with nobody on it, said the same way on every screen
     movedWords(card, to, next, me, answer)         what the toast says; answer = the server's, which says when Asana did not
                                                    take the name
   Team only: a client's screens never load this file. */
import { h, ic, addStyles, confirm, popover } from '../../kit.js';
import { statusOf, shortDay } from './board7-model.js';
import { field } from '../../kit/v7.js';
import { APP_NAME } from '../../config.js';

/** Somebody works on a card in these columns; the others follow Meta or are finished. */
export const STEPS = Object.freeze(['brief', 'making', 'review', 'ready']);
export const NO_ONE = 'No one yet';
export const ASK = "Who's next?";
const HAS_IT = 'Has it now', KEPT = 'Nobody is told. Your bell keeps a line until somebody is picked.';
/** Nobody has it: a dashed ring where the person goes, and the words in plain ink. Never a warning color: the line in the
    mover's bell is what asks. */
export const noOne = (text = 'No one picked', cls = '') => h('span', { class: 'wn-no' + (cls ? ' ' + cls : '') }, ic('nobody'), h('span', null, text));
const first = n => String(n || '').trim().split(/\s+/)[0];
const same = (a, b) => !!first(a) && first(a).toLowerCase() === first(b).toLowerCase();
const ownerOf = c => String((c && (c.owner != null ? c.owner : c.assignee)) || '');

export function nextChoices(info, step, team = [], { now = '', made = '' } = {}) {
  const { last = {}, named = {}, off = [] } = info || {};
  const onTeam = n => team.find(t => same(t, n)) || '', lastOne = onTeam(last[step]), maker = step === 'making' ? onTeam(made) : '';
  return [...new Set([lastOne, maker, onTeam(named[step]), ...team].filter(Boolean))].filter(n => !off.some(o => same(o, n)))
    .map(name => ({ name, note: name === lastOne ? 'Last time' : name === maker ? 'Added the ads' : same(name, now) ? HAS_IT : '', has: same(name, now) }));
}

export function asksNext(card, to, me = '') {
  if (!card || !STEPS.includes(to) || card.board === to) return false;
  const on = ownerOf(card);
  return !(card.board === 'brief' && to === 'making' && on && (card.given || !same(on, me)));   // it has its maker already
}

export function movedWords(card, to, next, me = '', answer = null) {
  const who = next === undefined ? '' : !next ? ' No one is picked.' : same(next, me) ? ' You have it.' : ' ' + first(next) + ' has it now.';
  return 'Moved #' + ((card && card.num) || '') + ' to ' + statusOf({ board: to }).label + '.' + who + (next && answer && answer.asana && answer.asana.name ? ' Asana did not take the name yet. ' + APP_NAME + ' tries again.' : '');
}

/** Where a card is, as the end of a sentence: "is in review", "is in Ready". */
export const isIn = card => { const at = statusOf(card).label; return 'is ' + (/^In /.test(at) ? at.toLowerCase() : 'in ' + at); };

/** Where a call on the ads takes the card ('' = it stays), the worker's rule (prodwork.js decide). It goes once, with the last
    answer: every ad approved = Ready; no ad waits any more and one needs changes = Making. While another ad waits it stays.
    An approved ad opened again on a Ready card = review, and so is the last missing fix that is not needed after all. An idea
    stays. The cases it cannot be sure of stay too: then nobody is asked, and the card's line in the bell does it. */
export function callGoesTo(sheet, card = {}, { file_id = '', ok = false, reset = false, all = false } = {}) {
  const ads = (sheet && sheet.ads) || [], at = card.board;
  if (at === 'brief' || !ads.length) return '';
  const hit = a => (all ? a.status === 'review' || !a.status : a.file_id === file_id), call = reset ? 'review' : ok || all ? 'approved' : 'changes';
  const now = ads.map(a => (hit(a) ? call : a.status || 'review')), is = s => now.includes(s);
  if (reset && at === 'ready') return 'review';
  if (!reset && !is('review') && !is('changes')) return at === 'ready' ? '' : 'ready';
  if (at !== 'making') return reset || is('review') ? '' : 'making';
  const why = card.sent_back && card.sent_back.why;   // what was written when it went back still has to be done
  return call !== 'changes' && ads.some(a => a.ad && a.status === 'changes') && !is('changes') && !why && !card.few ? 'review' : '';
}

/** Where new files take the card (prodwork.js handIn): to review once every ad it plans is in and no asked change is missing;
    a new version on a Ready card makes it a review again. */
export function filesGoTo(sheet, card = {}, names = []) {
  const ads = (sheet && sheet.ads) || [], at = card.board;
  if (at !== 'brief' && at !== 'making') return at === 'ready' ? 'review' : '';
  if (card.few && new Set([...ads.map(a => a.ad), ...names]).size < card.ads_planned) return '';
  return ads.some(a => a.ad && a.status === 'changes' && !names.includes(a.ad)) ? '' : 'review';
}

export const WHOSNEXT_CSS = `
.wn-no { display: inline-flex; align-items: center; gap: 4px; color: var(--ink-2); font-weight: 500; white-space: nowrap; }
.wn-no .ic { flex: none; width: 16px; height: 16px; }
/* the rows of every other list you pick one from (.l7-menu, .l7-lb): 8px corners, a 6% ink fill. The check stands by the
   name, so the hints keep one right edge in every list of names */
.wn { display: grid; grid-auto-rows: max-content; max-height: min(50vh, 420px); overflow-y: auto; overscroll-behavior: contain; scrollbar-width: thin; }
.wn button { display: flex; flex: none; align-items: center; gap: 12px; width: 100%; min-height: var(--hit); padding: 8px 12px; border: 0; border-radius: var(--r2); background: none; color: var(--ink); font: inherit; font-size: var(--t2); font-weight: 600; text-align: left; cursor: pointer; transition: background-color 120ms ease-out, transform 120ms ease-out; }
.wn button > span { min-width: 0; }
.wn button > .ic + small, .wn button > span + small { margin-left: auto; }   /* every hint ends on the right edge, ticked or not */
.wn button small { flex: none; font-size: var(--t1); font-weight: 500; color: var(--muted); white-space: nowrap; }
.wn button > span small { display: block; margin-top: 1px; line-height: 1.35; white-space: normal; text-wrap: pretty; }
.wn button > .ic { flex: none; width: 18px; height: 18px; margin-left: -4px; stroke-width: 2.2; visibility: hidden; }
.wn button:is([aria-checked="true"], [aria-current="true"]) { background: color-mix(in oklab, var(--ink) 6%, transparent); }
.wn button:is([aria-checked="true"], [aria-current="true"]) > .ic { visibility: visible; }
.wn button:active { transform: scale(.985); }
.wn button:focus-visible { outline: 2px solid var(--ink); outline-offset: -2px; }
/* a card that goes back: what to change, the day, then the names */
.wn-back { display: grid; gap: 12px; }
.wn-askl { font-size: var(--t1); font-weight: 600; color: var(--ink-2); }
.wn .none { margin-top: 8px; position: relative; }
.wn .none::before { content: ''; position: absolute; left: 12px; right: 12px; top: -4px; height: 1px; background: var(--line); }
@media (hover: hover) { .wn button:hover { background: color-mix(in oklab, var(--ink) 6%, transparent); } }
.l7-field > .wn { margin-inline: -12px; }  /* under a label: the names start on the label's line */
/* the same list as a field's own menu (the card's Assignee), on a desk; on a phone it is the sheet above */
.pop.wn-pop { width: 320px; padding: 8px; }
.wn-pop > b { display: block; padding: 8px 12px 4px; font-size: var(--t1); font-weight: 600; color: var(--muted); }
@media (prefers-reduced-motion: reduce) { .wn button { transition: none; } .wn button:active { transform: none; } }
`;

export function picker(choices, { onPick = null, onChange = null, label = ASK, on, none = KEPT } = {}) {
  addStyles('whosnext', WHOSNEXT_CSS);
  let val;
  const ticks = !onPick || on !== undefined;   // a question has nothing ticked, so it keeps no room for it
  const pick = (b, name) => { if (onPick) { onPick(name); return; } val = name; rows.forEach(x => x.setAttribute('aria-checked', String(x === b))); if (onChange) onChange(name); };
  const row = ({ name, note = '', has = false }, under) => {
    const b = h('button', { type: 'button', class: name ? null : 'none', role: onPick ? null : 'radio', 'aria-checked': onPick ? null : 'false', 'aria-current': onPick && on !== undefined && (on ? same(on, name) : !name) ? 'true' : null },
      h('span', null, name || NO_ONE, under ? h('small', null, under) : null), ticks ? ic('check') : null, note && note !== HAS_IT ? h('small', null, note) : null,
      has || note === HAS_IT ? h('small', null, HAS_IT) : null);
    b.addEventListener('click', () => pick(b, name));
    return b;
  };
  const rows = [...choices.map(c => row(c)), row({ name: '' }, none)];
  const el = h('div', { class: 'wn', role: onPick ? 'group' : 'radiogroup', 'aria-label': label }, rows);
  /* arrows walk the list, a letter goes to the next name that starts with it */
  const onKey = e => {
    const i = rows.indexOf(document.activeElement);
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); rows[i < 0 ? 0 : (i + (e.key === 'ArrowDown' ? 1 : -1) + rows.length) % rows.length].focus(); }
    else if (/^[a-z]$/i.test(e.key) && !e.metaKey && !e.ctrlKey && !e.altKey) { const at = rows.slice(i + 1).concat(rows.slice(0, i + 1)).find(r => r.textContent.toLowerCase().startsWith(e.key.toLowerCase())); if (at) { e.preventDefault(); at.focus(); } }
  };
  el.addEventListener('keydown', onKey);
  return { el, value: () => val, onKey };
}

export async function whoNext({ card, to, info, team = [], me = '', text = '' } = {}) {
  if (!asksNext(card, to, me)) return undefined;
  return askWho((text ? text + ' ' : '') + '#' + (card.num || '') + ' goes to ' + statusOf({ board: to }).label + '.', nextChoices(info, to, team, { now: ownerOf(card), made: card.made }));
}
/** The question itself: a name, '' = No one yet, null = Cancel. */
export async function askWho(text, list, { title = ASK, none, on } = {}) {
  const v = await confirm({ title, text, yes: null, cls: 'wn-host',
    body: done => { const p = picker(list, { onPick: done, label: title, none, on }); setTimeout(() => { const d = p.el.closest('.confirm'); if (d) d.addEventListener('keydown', e => { if (e.target === d) p.onKey(e); }); }); return p.el; } });
  return v === false ? null : v;
}
/** Back to be made again, from review or later: the one move where a word on what to change helps whoever gets it. */
export const goesBack = (card, to) => !!card && ['making', 'brief'].includes(to) && ['review', 'ready', 'scheduled', 'live', 'off', 'delivered'].includes(card.board);
export const WHY_MAX = 300;
export async function askBack({ card, to = 'making', info, team = [], me = '', text = '', need = false, day = '', today = '' } = {}) {
  let check = () => {};
  const again = () => check();
  const line = field({ label: 'What needs to change', hint: need ? '' : 'One line. You can skip it.', onInput: again });
  line.input.setAttribute('maxlength', String(WHY_MAX));
  /* the month opens over the dialog on a desktop, and inside it on a phone (kit field) */
  const dayIn = day ? field({ label: 'Back by', type: 'date', value: day, min: today, today, future: true, inline: innerWidth < 768 }) : null;
  const who = picker(nextChoices(info, to, team, { now: ownerOf(card), made: card.made }), { onChange: again });
  const said = () => line.value().replace(/\s+/g, ' ').trim();
  const lacks = () => (need && !said() ? 'Say what needs to change.' : who.value() === undefined ? "Pick who's next, or No one yet." : '');
  const v = await confirm({ title: 'Send #' + (card.num || '') + ' back to ' + statusOf({ board: to }).label + '?', text, yes: 'Send it back', cls: 'wn-host', lacks,
    /* a day nobody touched is not sent: the server picks that same day itself, so it stays the app's day and not a promise */
    value: () => (lacks() ? undefined : { next: who.value(), why: said(), ...(dayIn && dayIn.value() !== day ? { due: dayIn.value() } : {}) }),
    body: (done, look) => { check = look; return h('div', { class: 'wn-back l7' }, line.el, dayIn && dayIn.el, h('div', { class: 'l7-field' }, h('b', { class: 'wn-askl' }, ASK), who.el)); } });
  return v || null;
}
export function backWords(card, r, next, me = '') {
  const s = r && r.sent_back;
  return s ? movedWords(card, r.moved || 'making', next, me, r) + (s.due ? ' Back by ' + shortDay(s.due) + '.' : '') : 'They have all of it already.';
}
/** The same list under a field that shows who has the card. */
export function whoMenu(anchor, list, { on = '', none, text = '' } = {}) {
  if (innerWidth < 768) return askWho(text, list, { on, none });
  return new Promise(resolve => {
    let v = null, pop = null;
    const p = picker(list, { on, none, onPick: n => { v = n; pop.close(true); } });
    pop = popover(anchor, [h('b', { 'aria-hidden': 'true' }, ASK), p.el], { cls: 'wn-pop', label: ASK, onClose: () => { anchor.setAttribute('aria-expanded', 'false'); resolve(v); } });
    anchor.setAttribute('aria-expanded', 'true');
    (p.el.querySelector('[aria-current="true"]') || p.el.querySelector('button')).focus({ preventScroll: true });
  });
}
