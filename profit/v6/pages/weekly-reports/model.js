/* Weekly reports, the approval screen: the pure half (no DOM, no reads). tests/weeklyreports.mjs. */

const shiftDays = (s, n) => new Date(Date.parse(s + 'T12:00:00Z') + n * 864e5).toISOString().slice(0, 10);
export const addDays = shiftDays;
/** The Monday that starts the last finished week, for a day in Central time (YYYY-MM-DD). */
export const lastWeek = today => { const d = new Date(today + 'T12:00:00Z'); return shiftDays(today, -((d.getUTCDay() + 6) % 7) - 7); };

/** sent | skipped | approved | open */
export const stageOf = r => (r.status === 'sent' ? 'sent' : r.status === 'skipped' || r.status === 'skip' ? 'skipped' : r.read_status === 'approved' ? 'approved' : 'open');
export const STAGE = { open: { tone: 'warn', text: 'To read' }, approved: { tone: 'good', text: 'Approved, not sent' }, sent: { tone: 'good', text: 'Sent' }, skipped: { tone: null, text: 'Not sending' } };

/** Where the words came from, in one line, or the mark for a brand the call never got to. */
export function fromLine(r) {
  const p = r.parts || {}, calls = (p.calls || []).map(c => c.title).filter(Boolean);
  if (p.talked === false) return { quiet: true, text: 'Not talked about on the call. This is the rough draft from the numbers.' };
  if (p.edited_at) return { text: 'Edited by hand.' + (calls.length ? ` First written from ${calls.join(' and ')}.` : '') };
  if (p.written_at) return { text: `Written from ${calls.join(' and ') || 'the call'}.` };
  if (calls.length) return { text: `Talked about on ${calls.join(' and ')}. The words here were already yours, so they were left alone.` };
  return { quiet: true, text: r.rough ? 'A rough draft from the numbers. The call has not been read yet.' : 'Written before the call.' };
}
/** The one line at the top: how many are left. The list beside it says the rest. */
export function countLine(list) {
  const n = list.filter(r => stageOf(r) === 'open').length, a = list.filter(r => stageOf(r) === 'approved').length;
  return n ? `${n} left to read` : a ? `All read. ${a} approved, not sent.` : 'Nothing left to read.';
}
const secs = at => { const m = /^(?:(\d+):)?(\d{1,2}):(\d{2})$/.exec(String(at || '').trim()); return m ? (+m[1] || 0) * 3600 + +m[2] * 60 + +m[3] : null; };
/** The moments of the call this report was written from, oldest first, one list per call: [{ call, at: [{ key, at, sec, quote }] }].
 *  key = 'learnings:l1', the line it became. A line with no time is left out: nothing is guessed. */
export function moments(parts) {
  const by = new Map();
  for (const k of ['learnings', 'plan', 'need']) for (const x of parts[k] || []) {
    const sec = x.quote ? secs(x.at) : null;
    if (sec == null) continue;
    const c = x.call || 'The call';
    if (!by.has(c)) by.set(c, []);
    by.get(c).push({ key: k + ':' + x.id, at: x.at, sec, quote: x.quote });
  }
  return [...by].map(([call, at]) => ({ call, at: at.sort((a, b) => a.sec - b.sec) }));
}
/** Learnings nobody could tie to an ad yet. */
export const openPicks = parts => (parts.learnings || []).filter(l => l.sure === false && !l.ad_id).length;

/** The ad picker's choices: the week's ads by what they show, then the platforms, then none. value 'ad:<id>', 'ch:<id>', ''. */
export function pickOptions(r) {
  const money = v => '$' + Math.round(v || 0).toLocaleString('en-US');
  return [...(r.ads || []).map(a => ({ value: 'ad:' + a.ad_id, label: a.headline || a.name, note: `${a.name} · ${money(a.spend)} spent${a.orders != null ? ` · ${Math.round(a.orders)} sales` : ''}` })),
    ...(r.campaigns || []).map(c => ({ value: 'cp:' + c.id, label: 'The whole campaign', note: c.name })),
    ...(r.channels || []).map(c => ({ value: 'ch:' + c.id, label: 'All of ' + c.name, note: 'Not one ad' })),
    { value: '', label: 'Not about one ad', note: 'No picture beside it' }];
}
export const pickValue = l => (l.ad_id ? 'ad:' + l.ad_id : l.about && l.about.type === 'campaign' ? 'cp:' + l.about.id : l.about && l.about.type === 'channel' ? 'ch:' + l.about.id : l.sure === false ? '?' : '');
export function setPick(l, v) {
  const [k, id] = [String(v).slice(0, 2), String(v).slice(3)];
  l.sure = true; l.ad_id = k === 'ad' ? id : null;
  l.about = k === 'cp' ? { type: 'campaign', id } : k === 'ch' ? { type: 'channel', id } : null;
  return l;
}
/** What is sent back: the words and the picks. The quotes stay on the server (it keeps its own). */
export function toSend(p) {
  const line = x => ({ id: x.id, title: (x.title || '').trim(), text: (x.text || '').trim() });
  const some = x => x.title || x.text;
  return {
    learnings: (p.learnings || []).map(x => ({ ...line(x), doing: (x.doing || '').trim(), metric: x.metric || null, ad_id: x.ad_id || null, about: x.about || null, sure: x.sure !== false })).filter(some),
    plan: (p.plan || []).map(line).filter(some), need: (p.need || []).map(line).filter(some),
    last: (p.last || []).map(x => ({ title: x.title, text: x.text || '', status: x.status || null, note: (x.note || '').trim() || null })),
  };
}
/** An id for a line the team adds: from 100 up, so it never takes the id (and the quote) of a drafted line taken out. */
export const newId = (list, k) => k + (Math.max(99, ...list.map(x => +String(x.id || '').slice(1) || 0)) + 1);
