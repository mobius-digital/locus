/* Creative > Production, sample world only: what each sample card waits for (the worker's cardstep.js, told on invented
   cards), so every state of a step can be seen: written, made with some ads in, sent back with fixes left, in review, with
   the client, to load, to turn on (one switch, a switch ads share, and one Meta said no to), going on by itself, and one
   card whose step has not been worked out yet. Nothing here is real and nothing is sent anywhere.
     STEP_SEED(d, iso)           since when, who did the step before, per card
     stepIn(world, card)         card.at_step as the board gets it (undefined = not worked out yet, null = waits for nothing)
     stepOn(world, card)         the same on the card page, with the switches that are off and what Meta said
     metaAnswer(world, name, b)  meta.check, meta.write and meta.undo for those switches
     fixesOf, notesOf, backOf    the fixes that are left, the notes on them nobody ticked off, and what came back with the card */

import { APP_NAME } from '../../config.js';
import { askLines, notesFor } from './board7-model.js';

/* the server's word for a day it picked itself */
const AUTO = APP_NAME.toLowerCase();
const WHEN = iso => new Date(iso).toLocaleString('en-US', { timeZone: 'America/Chicago', weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }) + ' CT';
const REJECTED = 'Meta rejected the ad. Change it, or ask Meta to look again.';
const isAd = t => ['meta', 'tiktok', 'google'].includes(t || 'meta');
const LOAD = { meta: 'Load the ads', tiktok: 'Load it in TikTok', google: 'Load it in Google Ads', amazon: 'Put it on Amazon' };
const what = (step, type) => (step === 'load' ? LOAD[type || 'meta'] || 'Put it in use' : { write: 'Write the brief', make: isAd(type) ? 'Make the ads' : 'Make it', fix: 'Make the changes', review: isAd(type) ? 'Review the ads' : 'Review it', turn_on: 'Turn it on', client: 'Answer' }[step]);

export const STEP_SEED = (d, iso) => ({
  card_438: [iso(d(-1), 15), 'Sam Rivera'], card_483: [iso(d(-4), 15), 'Casey Brooks'], card_431: [iso(d(-1), 14), 'Sam Rivera'], card_430: [iso(d(-4), 17), 'Sam Rivera'],
  card_434: [iso(d(-3), 17), 'Casey Brooks'], card_435: [iso(d(-4), 16), 'Riley Chen'], card_424: [iso(d(-1), 20), 'The client'], card_426: [iso(d(-5), 16), 'Avery'], card_427: [iso(d(-1), 18), 'Jordan Lee'],
  card_420: [iso(d(-2), 18), 'Jordan Lee'], card_428: [iso(d(-1), 19), 'Jordan Lee'], card_445: [iso(d(-5), 18), 'Sam Rivera'], card_446: [iso(d(-5), 15), 'Riley Chen'], card_447: [iso(d(-5), 17), 'Sam Rivera'],
  card_212: [iso(d(-1), 15), 'Sam Rivera'], card_214: [iso(d(-4), 15), 'Casey Brooks'], card_209: [iso(d(-1), 16), 'Avery'], card_88: [iso(d(-1), 14), 'Avery'], card_90: [iso(d(-1), 14), 'Avery'], card_86: [iso(d(-2), 14), ''],
});

const adsOf = (w, c) => (w.sheets[c.id] || {}).ads || [];
export const fixesOf = (w, c) => adsOf(w, c).filter(a => a.status === 'changes').length;
/** The lines that are left on those ads, as the server counts them (prodwork.js notesLeft): every line of an ask whose own note is
    not ticked, and the open notes nobody asked with yet. */
export const notesOf = (w, c) => adsOf(w, c).filter(a => a.status === 'changes').reduce((n, a) => {
  const s = w.sheets[c.id], ids = s.files.filter(f => f.ad === a.ad).map(f => f.id), on = s.comments.filter(x => ids.includes(x.file_id) && !x.deleted && !x.parent_id), asks = on.filter(x => x.kind === 'change_request' && !x.fixed).slice(-1), notes = notesFor(s, a.ad);
  return n + asks.flatMap(x => askLines(x.body, notes).filter(l => !(l.own || x).fixed)).length + on.filter(x => x.kind === 'note' && !x.fixed && !asks.some(y => y.body.includes(x.body))).length;
}, 0);
/** What came back with the card, only what is left of it (prodwork.js): gone once every fix is in. A note ticked since it came
    back stays on the list, as done. */
export function backOf(w, c) {
  const b = (w.back || {})[c.id], s = w.sheets[c.id];
  if (!b || !['brief', 'making'].includes(c.board)) return null;
  const notes = adsOf(w, c).filter(a => a.status === 'changes').flatMap(a => {
    const ids = ((s && s.files) || []).filter(f => f.ad === a.ad).map(f => f.id), x = s.comments.filter(y => y.kind === 'change_request' && ids.includes(y.file_id)).pop();
    return x ? [{ id: x.id, ad: a.ad, by: x.who, client: x.who === 'The client', body: x.body, file_id: x.file_id, ...(x.fixed ? { fixed: true } : {}) }] : [];
  });
  const since = ((s && s.files) || []).some(f => f.kind === 'version' && f.created_at > b.at);   // the written line is done once something new is in
  return notes.length || (b.why && !since) ? { by: b.by, at: b.at, why: since ? '' : b.why, notes } : null;
}
const offOf = (w, c) => (w.meta[c.id] || []).filter(x => x.off);

function which(w, c) {
  const ads = adsOf(w, c), s = w.sheets[c.id];
  if (c.needs_client && ['brief', 'making', 'review', 'ready'].includes(c.board)) return 'client';
  if (c.board === 'brief') return ads.length || (s && s.brief && s.brief.html) ? 'make' : 'write';
  if (c.board === 'making') return fixesOf(w, c) || backOf(w, c) ? 'fix' : 'make';
  if (c.board === 'review') return 'review';
  if (c.board === 'scheduled') return 'turn_on';
  if (c.board === 'ready') { const in_ = w.meta[c.id] || [], left = ads.filter(a => a.status === 'approved' && !in_.some(x => x.file_id === a.file_id)).length; return !in_.length || left ? 'load' : offOf(w, c).length ? 'turn_on' : null; }
  if (c.board === 'live') {   // an ad that runs got a new version: it is reviewed, then loaded (cardstep.js notDone)
    const files = ((w.sheets[c.id] || {}).files || []), newer = ads.filter(a => a.file_id && !(w.meta[c.id] || []).some(x => x.file_id === a.file_id) && files.some(f => f.ad === a.ad && f.id !== a.file_id && (w.meta[c.id] || []).some(x => x.file_id === f.id)));
    if (newer.length) return newer.some(a => a.status === 'changes') ? 'fix' : newer.some(a => a.status !== 'approved') ? 'review' : 'load';
  }
  if (c.board === 'live') return offOf(w, c).length || (w.meta[c.id] || []).some(x => x.rejected) ? 'turn_on' : null;
  return null;
}
export function stepIn(w, c) {
  if (c.unread) return undefined;
  const step = which(w, c), had = w.steps[c.id];
  if (!step) { delete w.steps[c.id]; return null; }
  if (!had || had.step !== step || had.board !== c.board) w.steps[c.id] = { step, board: c.board, n: ((had && had.n) || 0) + 1, since: had ? new Date().toISOString() : (w.seed[c.id] || [])[0] || new Date().toISOString(), by: had ? w.by || '' : (w.seed[c.id] || [])[1] || '' };
  const h = w.steps[c.id], auto = c.board === 'scheduled', launch = step === 'load' || step === 'turn_on' ? c.launch_on : '';
  const due = (step === 'client' ? c.client_due : launch || c.due) || '', no = step === 'turn_on' && !offOf(w, c).length && (w.meta[c.id] || []).some(x => x.rejected);
  return { id: 'st_' + c.num + '_' + h.n, step, what: auto ? 'Goes on by itself ' + WHEN(c.launch_on + 'T06:00:00Z') : no ? 'Fix what Meta rejected' : what(step, c.type), ...(no ? { rejected: true } : {}), since: h.since, by: h.by, due, due_by: !due ? '' : auto || (launch && c.launch_auto) || (due === c.due && due === c.due_auto) ? AUTO : 'person' };
}
export function stepOn(w, c) {
  const s = stepIn(w, c);
  if (!s || s.step !== 'turn_on') return s;
  const off = offOf(w, c), no = off.length ? [] : (w.meta[c.id] || []).filter(x => x.rejected);
  return { ...s, off: off.map(x => ({ ad_id: x.ad_id, name: x.name, switch: { level: x.level, object: x.object, name: x.on } })), note: no.length ? REJECTED : '',
    ...(no.length ? { no: no.map(x => ({ ad_id: x.ad_id, name: x.name, ad: (adsOf(w, c).find(a => a.file_id === x.file_id) || {}).ad || '', url: 'https://adsmanager.facebook.com/adsmanager/manage/ads?selected_ad_ids=' + x.ad_id })) } : {}) };
}

/** The Ads page's own door, for the switches these cards wait for: a dry run, the write, its Undo. null = not one of them. */
export function metaAnswer(w, name, b = {}) {
  const undo = name === 'meta.undo', log = w.metaLog = w.metaLog || {};
  if (undo) {
    const one = log[b.write];
    if (!one) return null;
    if (one.undone) return { error: 'Already undone.' };
    one.undone = true;
    one.hits.forEach(x => { x.off = true; });
    const c = w.cards.find(x => x.id === one.card);
    if (one.was) Object.assign(c, { board: one.was, since: one.since });
    if (one.step) w.steps[one.card] = one.step;   // what it waited for goes on where it was
    w.by = 'Sam Rivera';
    return { ok: true, note: 'Undone.', sample: true };
  }
  for (const [card, list] of Object.entries(w.meta)) {
    const hits = list.filter(x => x.off && x.level === b.level && x.object === String(b.object));
    if (!hits.length) continue;
    const c = w.cards.find(x => x.id === card), held = hits[0].held;
    if (held && String(b.over_pause || '').trim().length < 4) return { error: held.by + ' turned this off on ' + held.day + '. Say why it goes back on.', need: 'over_pause', held };
    const step = [{ field: 'status', from: 'PAUSED', to: 'ACTIVE' }];
    if (name === 'meta.check') return { ok: true, dry: true, name: hits[0].on, before: { status: 'PAUSED' }, step, sample: true };
    hits.forEach(x => { x.off = false; });
    const id = 'mw_c' + (Object.keys(log).length + 1);
    log[id] = { card, hits, was: c.board === 'ready' ? 'ready' : '', since: c.since, step: w.steps[card] && { ...w.steps[card] } };
    w.by = 'Sam Rivera';
    /* loaded is not on: the card goes to Live once every approved ad is loaded and one is really on */
    if (c.board === 'ready' && !adsOf(w, c).some(a => a.status === 'approved' && !list.some(x => x.file_id === a.file_id))) Object.assign(c, { board: 'live', since: w.today, late: false });
    return { ok: true, write: id, summary: c.brand + ': Turned on "' + hits[0].on + '".', level: b.level, object: String(b.object), name: hits[0].on, after: { status: 'ACTIVE' }, sample: true };
  }
  return null;
}
