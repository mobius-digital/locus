/* Agency > Notes: every note sent with "Send a note", by page, with who sent it and its status (New, Fixing, Fixed,
   Won't fix). Team and owner only (menu who: 'team'). Today is the default view: what goes to the 9pm fix run.
   A status change (and an optional reply the sender reads) goes through write.js 'notes.status'. */

import { addStyles, swap } from '../../kit.js';
import { h } from '../../kit/v7-dom.js';
import { card, btn, seg, select7, stateBox, noPic } from '../../kit/v7.js';
import { toast, lightbox } from '../../kit/overlay.js';
import { relativeTime } from '../../fmt.js';
import { inbox, whoLine, STATUSES, STATUS_WORD } from './model.js';
import { loadNotes, setNoteStatus, loadShot } from './reads.js';
import { showShot } from './sheet.js';
import { CSS } from './styles.js';

const VIEWS = [['today', 'Today'], ['open', 'Open'], ['all', 'All']];
const LS = 'lx6_notes_view';
const viewNow = () => { try { const v = localStorage.getItem(LS); return VIEWS.some(x => x[0] === v) ? v : 'today'; } catch { return 'today'; } };

/* A picture is up to about 1MB: it loads only when someone opens it, then stays in this page's memory. */
const SHOTS = new Map();
function shotButton(n) {
  const b = h('button', { type: 'button', class: 'ni-shot', disabled: n.has_shot ? null : true, 'aria-label': n.has_shot ? 'Open the picture' : 'No picture' }, n.has_shot ? 'See picture' : noPic({ words: 'No picture' }));
  if (n.has_shot) {
    const thumb = url => swap(b, h('img', { src: url, alt: 'Picture sent with the note' }));
    if (SHOTS.has(n.id)) thumb(SHOTS.get(n.id));
    b.addEventListener('click', async () => {
      if (!SHOTS.has(n.id)) { const url = await loadShot(n.id).catch(() => null); if (url) { SHOTS.set(n.id, url); thumb(url); } }
      if (SHOTS.has(n.id)) lightbox([{ kind: 'image', url: SHOTS.get(n.id), name: 'Picture sent with the note' }]); else showShot(n.id);
    });
  }
  return b;
}

function row(n, redraw) {
  const reply = h('input', { class: 'l7-in', type: 'text', placeholder: 'Reply the sender reads (optional)', value: n.reply || '', 'aria-label': 'Reply to ' + (n.name || 'the sender') });
  const save = async (status, r) => {
    try { await setNoteStatus(n.id, status, r); n.status = status; n.status_word = STATUS_WORD[status]; if (r !== undefined) n.reply = r; toast('Saved: ' + STATUS_WORD[status], { tone: 'good' }); redraw(); }
    catch (e) { toast((e && e.message) || 'Not saved.', { tone: 'bad' }); }
  };
  const sel = select7({ value: n.status, label: 'Status', options: STATUSES.map(s => ({ value: s, label: STATUS_WORD[s] })), onChange: v => save(v, reply.value.trim() || null) });
  return h('div', { class: 'ni-row' },
    shotButton(n),
    h('div', { class: 'ni-body' },
      h('p', null, n.text),
      h('div', { class: 'ni-meta' }, [whoLine(n), relativeTime(n.created_at), n.version].filter(Boolean).join(' · '),
        n.pr_url ? h('span', null, ' · ', h('a', { href: n.pr_url, target: '_blank', rel: 'noopener' }, 'Fix PR')) : null,
        n.dup_of ? ' · same as another note' : null),
      h('div', { class: 'ni-reply' }, reply, btn('Save reply', { onClick: () => save(n.status, reply.value.trim() || null) }))),
    h('div', { class: 'ni-side' }, sel.el));
}

export default {
  title: 'Notes',
  controls: [],
  async load() { return loadNotes({}); },
  render(el, ctx, data) {
    addStyles('notes', CSS);
    let view = viewNow();
    const notes = (data && data.notes) || [];
    const root = h('div', { class: 'l7 ni' });
    const draw = () => {
      const { groups, counts, total } = inbox(notes, { view, today: data && data.today });
      const which = seg({ label: 'Which notes', value: view, items: VIEWS.map(([id, label]) => ({ id, label })), onChange: id => { view = id; try { localStorage.setItem(LS, id); } catch {} draw(); } });
      const newToday = inbox(notes, { view: 'today', today: data && data.today }).counts.new;
      const head = h('div', { class: 'ni-bar' }, which,
        h('div', { class: 'ni-counts' }, STATUSES.filter(s => counts[s]).map(s => h('span', { class: 'l7-win l7-cnt' }, `${counts[s]} ${STATUS_WORD[s]}`))),
        h('span', { class: 'ni-night' }, newToday ? `${newToday} new today go to the 9pm fix run.` : 'Nothing new today for the 9pm fix run.'));
      const body = total
        ? groups.map(g => { const c = card({ title: g.label, win: `${g.notes.length} note${g.notes.length === 1 ? '' : 's'}`, cls: 'ni-group' }); c.append(...g.notes.map(n => row(n, draw))); return c; })
        : [stateBox({ kind: 'empty', title: view === 'today' ? 'No notes today' : 'No notes here', text: 'Notes sent with the Send a note button on any page land here, grouped by page.' })];
      swap(root, head, ...body);
    };
    draw();
    el.append(root);
  },
};
