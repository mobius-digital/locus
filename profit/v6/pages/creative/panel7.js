/* Creative > Production in the new look: one card in a centred pop-up (the kit sheet; on a phone the kit's bottom
   sheet). The address keeps ?card=<id>. Rebuilt 2026-12-07 after Cole: "When I click into stuff ... it's a little
   clunky ... I'm trying to understand where to upload stuff ... and the hierarchy." One column, read top to bottom
   (PANEL_ORDER in board7-model.js), like an Asana task or a Linear issue:
     1 head      Brand · Static (the number is the pop-up title, Card 434), then the name (edit in place), then whose turn it
                 is: what the card waits for, who has it and since when, and the one thing to press (Upload the fix, Review
                 ads, Load into Meta, Turn it on, Fix it when Meta rejected the ad, ⋯ for the client link, Asana and the
                 rest). A card that waits for nothing has no such line: See the ads stands with the ads, ⋯ beside the brand.
                 Under it what keeps the work away: files that stayed in Frame, and what to change, a line and a tick per note
     2 facts     Status (opens Move to), Assigned to, Due, then Goes live and Type
     3 brief     what to make; Edit turns it into plain lines ("Offer: Buy one") and Save writes it (BRIEF_WRITE)
     4 files     ONE drop zone, always open: "Drop files or click to upload", and where it goes ("A new version of
                 434-1" or "A new ad, 434-5"); the ads as thumbs, the chosen one big (video plays), Approve / Ask for
                 changes beside it, its versions under it
     5 comments  people talking: threads, @name picks a teammate (the worker DMs them)
     6 activity  what happened (uploads, moves, approvals the system wrote), newest first, folded past six
   Every write is a write.js name through reads.js send(), so each one lands in the Change Log:
     prod.move { id, to, next }   prod.field { id, owner | due | launch_on | format | title }   prod.save { id, brief }
     prod.decide { id, file_id, ok, reset, body, next } / { id, all: true, next }   prod.comment { id, body }
     prod.send { id, what }   prod.share { id }   prod.commentedit { comment_id, body }   prod.commentdelete { comment_id, soft: true }
     prod.fixed { comment_id, fixed }   a note ticked off in What to change
     prod.handin { id, next }   prod.sendback { id, why, due, next }   prod.framepull { ids: [id] }
     meta.check, meta.write, meta.undo   an ad turned on from its card, the Ads page's own door (turnon7.js)
     prod.upload   the file, ?id&kind=version&ad&log=1&next (over 20 MB in parts, up to 10 GB, Cancel upload drops it)
   next: a move, a call or a new version that hands the card on asks "Who's next?" in the same press (whosnext.js).
   A file dropped anywhere on the pop-up goes up too. Leaving the page while a file goes up asks first. openPanel's
   `at` scrolls to one comment (Mentions). */

import { h, ic, swap, button, select, skeleton, empty, sheet, toast, confirm, popover, avatar, menuButton, statusDot } from '../../kit.js';
import { relativeTime } from '../../fmt.js';
import { briefLines, lineOf, adState, fileOf, isLate, typeKey } from './model.js';
import { cardLine, sinceWord, needsLoad, needsReview, backDay, byTime, isRejected, fixMissing } from './waits.js';
import { turnOn, canSwitch, switchWords } from './turnon7.js';
import { cardFor, send, why, uploadVersion, uploadRef } from './reads.js';
import { menu as menu7, stateChip, playMark, warn7, tickRow, keepFocus } from '../../kit/v7.js';
import { openReview7, openLightbox7, priorityMark } from './review7.js';
import { CARD4_CSS } from './card4-css.js';
import { BOARD7_CSS } from './board7-css.js';
import { openLoad } from './load.js';
import { aiSection, AIPICS_CSS } from './aipics7.js';
import { addStyles } from '../../kit.js';
import { mark, said, setParam, query, oldCardLink, approveAllWords, commentWords, plural } from './sheet.js';
import { whoNext, whoMenu, askWho, askBack, backWords, goesBack, callGoesTo, filesGoTo, nextChoices, movedWords, noOne, isIn } from './whosnext.js';
import { whoName } from '../../session.js';
import { panelFields, cardLinks, statusOf, moveChoices, mentionAt, mentionText, FORMATS, shortDay, threads,
  versionsOf, nextAdName, uploadProblem, dragHasFiles, progressWords, briefEdit, cleanBrief, briefHasBody, splitFeed, panelOrder, dropWords,
  metaOf, showsResult, adRows, adPill, refsOf, lightboxOf, notesFor, stayedWords, canHandOver, handWords, toChange, frameLink, frameWhy, pulledWords, offSwitches, PRIORITIES, TESTING, RESULTS, TAG_IDEAS, resultTone } from './board7-model.js';
/** a test's result as the kit's label: Winner green, Loser red, anything else gray */
export const resultChip = r => stateChip({ good: 'good', bad: 'bad' }[resultTone(r)] || null, r, { arrow: false });

/* The brief write. prod.save is the route the current app saves the brief through; the backend source-of-truth
   pass (claude/prod-replace-asana, prod-api.md) keeps that shape, so the panel writes the same body either way. */
export const BRIEF_WRITE = 'prod.save';

/** A picture for the board and the panel: the real thumb, the sample's own color block, or a quiet mark. big: the picture
    across a board card (the play mark is its full size); without it, a row's small thumb. */
export function thumb({ src, art, video = false, alt = '', big = false } = {}) {
  const el = h('div', { class: 'b7-thumb', style: art && art.bg ? { background: art.bg } : null });
  if (src) {
    /* draggable false: a mouse drag on the picture must move the card, not start the browser's own image drag */
    const img = h('img', { src, alt, loading: 'lazy', decoding: 'async', referrerpolicy: 'no-referrer', draggable: 'false' });
    img.addEventListener('dragstart', e => e.preventDefault());
    img.addEventListener('error', () => img.replaceWith(ic(video ? 'video' : 'image')), { once: true });
    el.append(img);
  } else if (art && art.kind === 'ad' && art.text) el.append(h('span', { class: 'pr-art' }, art.text));
  else el.append(ic(video ? 'video' : 'image'));
  if (video && (src || art)) el.append(playMark({ small: !big }));
  return el;
}
/** The owner's face (photo when the team has one) or an empty ring for nobody. */
export function face(name, photos = {}, size = 22) {
  if (!name) return h('span', { class: 'b7-nobody', title: 'Nobody has it', 'aria-label': 'Nobody has it' }, ic('users'));
  /* a photo when the team has one, else the first name in neutral ink (DESIGN 5g: never an initials avatar) */
  if (!photos[name]) return h('span', { class: 'b7-person', title: name }, String(name).trim().split(/\s+/)[0]);
  const a = avatar({ name, photo: photos[name] }, { size });
  a.title = name;
  return a;
}
/** A photo beside a name that is already written out, or nothing (no initials stand-in). */
export const photoOf = (name, photos = {}, size = 22) => (name && photos[name] ? avatar({ name, photo: photos[name] }, { size }) : null);

/** The Move to menu at an anchor. onPick(to). Arrow keys move, Enter picks, Esc closes. */
export function moveMenu(anchor, card, onPick, { extra = [] } = {}) {
  const menu = h('div', { class: 'b7-menu', role: 'menu', 'aria-label': 'Move to' }, h('div', { class: 'cap' }, 'Move to'));
  let pop = null, went = false;
  for (const m of moveChoices(card)) {
    const b = h('button', { type: 'button', role: 'menuitem', tabindex: '-1', 'aria-disabled': m.ok ? null : 'true' },
      h('i', { class: 'b7-dot ' + m.id, 'aria-hidden': 'true' }), h('span', null, m.label), m.here ? ic('check') : null);
    /* the menu is gone, and focus back on its button, before the move asks who is next: a dialog opened under a closing
       menu lost the keyboard to that button */
    b.addEventListener('click', () => { if (!m.ok || went) return; went = true; pop.close(true).then(() => onPick(m.id)); });
    menu.append(b);
  }
  if (card.board === 'scheduled' || card.board === 'live') menu.append(h('div', { class: 'cap' }, statusOf(card).label + ' follows Meta by itself.'));
  for (const x of extra) {
    const b = h('button', { type: 'button', role: 'menuitem', tabindex: '-1' }, h('span', null, x.label));
    b.addEventListener('click', () => { anchor.focus({ preventScroll: true }); pop.close(false); x.onPick(); });
    menu.append(b);
  }
  menu.addEventListener('keydown', e => {
    const all = [...menu.querySelectorAll('[role=menuitem]')], i = all.indexOf(document.activeElement);
    if (e.key === 'ArrowDown') { e.preventDefault(); all[(i + 1) % all.length].focus(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); all[(i - 1 + all.length) % all.length].focus(); }
    else if (e.key === 'Tab') pop.close(false);
  });
  pop = popover(anchor, menu, { placement: 'bottom-end', role: 'presentation', title: 'Move to', sheetOnPhone: true, onClose: () => anchor.setAttribute('aria-expanded', 'false') });
  anchor.setAttribute('aria-expanded', 'true');
  (menu.querySelector('[role=menuitem]:not([aria-disabled])') || menu.querySelector('[role=menuitem]')).focus();
  return pop;
}

const VERB = { approval: 'approved', change_request: 'asked for changes', reopen: 'reopened it', system: '', reply: 'replied' };
const ICON = { status: 'board', owner: 'users', due: 'calendar', launch: 'clock', brand: 'store', format: 'image' };

/** openPanel(ctx, card, { act, today, team, photos, canWrite, brandName, onChange, onGone, onMove }) -> the sheet api.
    onMove(id, to, { undone }) runs the board's optimistic move (so the board and the panel move together, an Undo too). */
export function openPanel(ctx, card, { act, today, team = [], photos = {}, canWrite = false, brandName = '', onChange, onGone, onMove, at = null } = {}) {
  const box = h('div', { class: 'b7p' }, skeleton('title'), skeleton('row', 5));
  /* editing: the comment being edited; upload: the picker is open; upAd: the ad it goes to; sending: a file in flight */
  const st = { cur: null, open: true, ad: 0, asking: null, askText: {}, note: '', loadAt: 0, at, editing: null, editText: '', upload: false, upAd: '', sending: null, exp: null, editAd: null, editMeta: null, gone: new Set() };
  setParam('card', card.id);
  /* AI pictures (aipics7.js): built once, re-appended under the brief on each repaint so its state survives */
  addStyles('b7-css', BOARD7_CSS);   // the card's own look: it opens from Approvals too, with no board drawn first
  addStyles('card4', CARD4_CSS);
  addStyles('aipics7', AIPICS_CSS);
  const ai = aiSection({ id: card.id, act: act || card.act_id, canWrite, onChange });
  const sh = sheet({ title: [brandName || card.brand, card.num ? '#' + card.num : ''].filter(Boolean).join(' \u00b7 ') || 'Card', body: box, width: 820,
    onClose: () => { st.open = false; if (!st.leaving && query().get('card') === card.id) setParam('card', null); } });
  if (sh.el) sh.el.classList.add('b7p-sheet');
  sh.leave = () => { st.leaving = true; sh.close(true); };
  const id = card.id, me = whoName(ctx.session && ctx.session.me);
  const row = () => ({ ...card, ...((st.cur && st.cur.card) || {}) });
  /* Who's next: a name, '' = no one yet, undefined = this press hands it to nobody, null = Cancel, nothing happens */
  const ask = (to, text = '') => (to ? whoNext({ card: row(), to, info: st.cur && st.cur.next, team, me, text }) : undefined);
  /* one Undo for the column and the name, as the server kept them (a call on the ads also opens those ads again) */
  const undoTo = (was, files = null) => async () => {
    try {
      const body = { id, to: was.board, undo: true };
      await (files ? send('prod.decide', { ...body, undo: true, file_ids: files }) : send('prod.move', { ...body, undo: true }));
      if (st.open) await reread();
      if (onChange) await onChange();   // the message that was pressed says Undone; a second one would say it twice
    } catch (e) { toast(why(e), { tone: 'bad' }); await moved(e); return false; }
  };
  /* somebody else moved the card in the meantime (409): the panel and the board show where it is now */
  const moved = async e => { if (!e || e.status !== 409) return false; if (st.open) await reread(); if (onChange) { try { await onChange(); } catch {} } return true; };

  /* a repaint keeps where each part was scrolled (the body on a phone, the card and the activity columns on a desktop) */
  const paint = () => {
    if (!st.open || !st.cur) return;
    const q = k => box.querySelector(k);
    const y = sh.body.scrollTop, m = q('.b7p-main') ? q('.b7p-main').scrollTop : 0, f = q('.b7p-feed'), fy = f ? f.scrollTop : null;
    swap(box, ...body(st.cur));
    sh.body.scrollTop = y;
    if (q('.b7p-main')) q('.b7p-main').scrollTop = m;
    const f2 = q('.b7p-feed'); if (f2) f2.scrollTop = fy == null || st.feedEnd ? f2.scrollHeight : fy;
    st.feedEnd = false;
    /* a mention opened the card: its comment, scrolled to and marked once */
    if (st.at) {
      const el = box.querySelector('.b7p-c[data-c="' + String(st.at).replace(/[^\w-]/g, '') + '"]');
      st.at = null;
      if (el) { el.classList.add('hl'); el.scrollIntoView({ block: 'center' }); }
    }
  };
  const reread = async () => {
    try { st.cur = await cardFor(id); paint(); }
    catch (e) { swap(box, empty({ title: 'This card could not load', text: why(e), icon: 'alert' })); }
  };
  reread();

  /* a file dropped anywhere on the pop-up: the next version of the ad on screen (or a new ad when there is none) */
  const dropOn = sh.el || box;
  const target = () => st.upAd || ((st.cur && (st.cur.ads || [])[st.ad]) || {}).ad || nextAdName(st.cur, (st.cur && st.cur.card && st.cur.card.num) || card.num);
  if (canWrite) {
    dropOn.addEventListener('dragover', e => { if (!dragHasFiles(e) || !st.cur) return; e.preventDefault(); if (!box.classList.contains('b7p-dropping')) { box.classList.add('b7p-dropping'); const t = box.querySelector('.b7p-dropnote b'); if (t) t.textContent = dropWords(st.cur, target(), (st.cur.card || {}).num || card.num).replace(/^Goes up as /, ''); } });
    dropOn.addEventListener('dragleave', e => { if (!dropOn.contains(e.relatedTarget)) box.classList.remove('b7p-dropping'); });
    dropOn.addEventListener('drop', e => {
      if (!dragHasFiles(e)) return;
      e.preventDefault(); box.classList.remove('b7p-dropping');
      const fs = [...((e.dataTransfer && e.dataTransfer.files) || [])];
      if (fs.length) whereTo(fs);
    });
  }
  /* a pasted picture asks where it goes too (not while typing) */
  const onPaste = e => {
    if (!st.open) { document.removeEventListener('paste', onPaste); return; }
    const a = document.activeElement;
    if (!canWrite || !st.cur || (a && (/INPUT|TEXTAREA/.test(a.tagName) || a.isContentEditable))) return;
    const fs = [...((e.clipboardData && e.clipboardData.files) || [])];
    if (fs.length) { e.preventDefault(); whereTo(fs); }
  };
  document.addEventListener('paste', onPaste);
  /* several files: the first goes where the menu says, each next one becomes a new ad (named after the newest read) */
  async function uploadAll(files, firstAd) {
    if (st.sending) { toast('One upload at a time. Wait for this one to finish.'); return; }
    const bad = files.map(uploadProblem).find(Boolean);
    if (bad) { toast(bad, { tone: 'bad' }); return; }
    /* the files that finish what is missing send it to review: who reviews it is asked before anything goes up, and the
       answer goes with each of them, because the last one in is what moves it. Only the ads these files become count: with
       another fix still to make the card stays, and nobody is asked */
    const had = (st.cur && st.cur.ads) || [], ads = files.slice(1).reduce(l => [...l, { ad: nextAdName({ ads: l }, row().num) }], [...had, { ad: firstAd }]);
    const next = await ask(filesGoTo(st.cur, row(), ads.slice(had.length).map(a => a.ad)));
    if (next === null) return;
    st.queue = files.slice(1);
    let ok = await upload(files[0], firstAd, next);
    while (ok && st.queue && st.queue.length && st.open) {
      const f = st.queue.shift();
      ok = await upload(f, nextAdName(st.cur, (st.cur && st.cur.card && st.cur.card.num) || card.num), next);
    }
    st.queue = [];
  }
  /* card v4: a drop or a paste asks where it goes: the next version of one ad, or a reference (never an ad) */
  function whereTo(files) {
    const anchor = box.querySelector('#c4-ads h3') || box.querySelector('.b7p-title') || box;
    const rows = adRows(st.cur, card);
    const one = files[0] && files[0].name ? files[0].name : 'the file';
    menu7(anchor, { title: 'Where does ' + (files.length > 1 ? 'this go' : one) + '?', note: files.length > 1 ? plural(files.length, 'file') + '. The first goes where you pick; the rest each become a new ad.' : '', items: [
      ...rows.map(r => ({ label: r.label + (r.made ? ', becomes v' + (r.versions + 1) : ', its first version'), note: r.head ? r.head.slice(0, 60) : '', onPick: () => uploadAll(files, r.ad) })),
      { label: 'A new ad, ' + adLabel2(nextAdName(st.cur, (st.cur.card || {}).num || card.num)), onPick: () => uploadAll(files, nextAdName(st.cur, (st.cur.card || {}).num || card.num)) },
      { label: 'A reference', note: 'Inspo or a photo to work from. It never becomes an ad.', onPick: () => refsUp(files, '') },
    ] });
  }
  const adLabel2 = ad => 'Ad ' + (String(ad).split('-')[1] || '');
  /* references go up one by one as kind insp: never an ad, never a move, nobody pinged */
  async function refsUp(files, ad) {
    if (st.sending) { toast('One upload at a time. Wait for this one to finish.'); return; }
    for (const f of files) {
      const bad = uploadProblem(f);
      if (bad) { toast(bad, { tone: 'bad' }); return; }
      const ctrl = new AbortController();
      st.sending = { ad: 'a reference', name: f.name || 'file', sent: 0, total: f.size || 0, ctrl }; paint();
      try { await uploadRef(id, f, ad, { onProgress: p => { if (st.sending && st.sending.ctrl === ctrl) { st.sending.sent = p.sent; st.sending.total = p.total; showProgress(); } }, signal: ctrl.signal }); }
      catch (e) { st.sending = null; paint(); toast(e && e.cancelled ? 'Upload cancelled. Nothing was kept.' : why(e), { tone: e && e.cancelled ? null : 'bad' }); return; }
      st.sending = null;
    }
    await reread();
    if (onChange) { try { await onChange(); } catch {} }
    toast(files.length > 1 ? plural(files.length, 'reference') + ' added. Nothing moved, nobody pinged.' : 'Reference added. Nothing moved, nobody pinged.', { tone: 'good' });
  }
  async function upload(file, ad, next) {
    const bad = uploadProblem(file);
    if (bad) { toast(bad, { tone: 'bad' }); return false; }
    if (st.sending) { toast('One file at a time. Wait for this one to finish.'); return false; }
    const ctrl = new AbortController(), was = row();
    st.sending = { ad, name: file.name || 'file', sent: 0, total: file.size || 0, ctrl }; paint();
    const leaving = e => { e.preventDefault(); e.returnValue = ''; };
    window.addEventListener('beforeunload', leaving);
    const onProgress = p => { if (st.sending && st.sending.ctrl === ctrl) { st.sending.sent = p.sent; st.sending.total = p.total; showProgress(); } };
    try {
      const r = await uploadVersion(id, file, ad, { onProgress, signal: ctrl.signal, next });
      const f = (r && r.file) || {};
      st.sending = null; st.upload = false; st.upAd = '';
      await reread();
      const i = ((st.cur && st.cur.ads) || []).findIndex(a => a.ad === f.ad);
      if (i >= 0) { st.ad = i; paint(); }
      if (onChange) { try { await onChange(); } catch {} }
      /* it went to review, or why it did not: "2 of 5 ads in.", "1 ad still to fix." */
      const stayed = stayedWords(r, was.board);
      toast('Version ' + (f.version || '') + (f.ad ? ' of ' + f.ad : '') + ' is up.' + (r && r.moved ? ' ' + movedWords(was, r.moved, next, me) : stayed ? ' ' + stayed : ''), { tone: r && r.failed ? 'bad' : 'good', undo: r && r.moved ? undoTo(was) : null });
      return true;
    } catch (e) {
      st.sending = null; paint();
      if (e && e.cancelled) toast('Upload cancelled. Nothing was kept.');
      else toast(why(e), { tone: 'bad' });
      return false;
    } finally { window.removeEventListener('beforeunload', leaving); }
  }
  /* the bar, percent and MB move in place (no repaint per part); at 100% the worker makes the file whole */
  function showProgress() {
    const el = box.querySelector('.b7p-prog'), s = st.sending;
    if (!el || !s) return;
    const g = progressWords(s.sent, s.total), whole = s.total > 0 && s.sent >= s.total;
    const bar = el.querySelector('.b7p-bar');
    bar.setAttribute('aria-valuenow', String(g.pct)); bar.firstChild.style.width = g.pct + '%';
    el.querySelector('[data-pct]').textContent = whole ? 'Finishing' : g.text;
    el.querySelector('[data-bytes]').textContent = g.bytes;
    const x = el.querySelector('.b7p-upx'); if (x) x.style.display = whole ? 'none' : '';
  }

  /* one request per press: the button is really disabled while it runs (a double click never sends twice) */
  async function run(btn, name, bodyIn, ok, undo) {
    if (btn && (btn.disabled || btn.dataset.busy)) return null;
    if (btn) { btn.disabled = true; btn.dataset.busy = '1'; btn.setAttribute('aria-disabled', 'true'); }
    try {
      const r = await send(name, bodyIn);
      await reread();
      if (onChange) { try { await onChange(); } catch {} }
      const words = typeof ok === 'function' ? ok(r) : ok;
      toast(name === 'prod.send' ? said(words) : words, { tone: 'good', undo: (undo && undo(r)) || null });
      return r;
    } catch (e) {
      toast(why(e), { tone: 'bad' });
      if (!(await moved(e))) paint();
      return null;
    } finally {
      if (btn) { btn.disabled = false; delete btn.dataset.busy; btn.removeAttribute('aria-disabled'); }
    }
  }

  /* what the card waits on, in words: the server's step (waits.js), who has the card and who did the step before. Before the
     server has worked it out, the column says it, as it always did */
  function nextStep(s, c, waiting) {
    if (c.at_step === null) return '';
    if (c.at_step) return cardLine({ ...c, ads_wait: waiting.length, ...(canWrite && frameWhy(c).length ? { frame_why: '' } : {}) }, today);   // the box under it says what stayed in Frame
    const rows = adRows(s, c), todo = rows.filter(r => !r.made).length;
    const fix = rows.reduce((n, r) => n + (r.made ? notesFor(s, r.ad).filter(x => !x.fixed && x.pinned).length : 0), 0);
    const name = String(c.owner || c.assignee || '').trim().split(/\s+/)[0], who = c.needs_client ? '' : name ? ', with ' + name : ', no one picked';
    if (c.board === 'review') return (waiting.length ? plural(waiting.length, 'ad') + ' waiting on review' : 'Every ad reviewed') + who;
    if (c.board === 'making') return fix ? plural(fix, 'note') + ' to fix' + who : todo ? plural(todo, 'ad') + ' still to make' + who : 'Made. Upload sends it to review.';
    if (c.board === 'brief') return rows.length ? 'Brief written, nothing made yet' : 'Write the brief and its ads';
    if (c.board === 'ready') return 'Every ad approved' + who;
    if (c.board === 'scheduled') return 'Every ad approved';
    if (c.board === 'live') return 'Live in Meta';
    return '';
  }
  /* who has the card, changed by hand (the Assignee field, and the strip while nobody has it): the same list as a move's
     question, in the order of the column the card is in */
  const HANDS = ['making', 'review', 'ready'];   // somebody works on it there: no one on it = a line in the bell of whoever took the name off
  const whoList = (s, c) => nextChoices(s.next, c.board, [...new Set([...team, c.owner || c.assignee || ''].filter(Boolean))], { now: c.owner || c.assignee || '', made: c.made });
  const cardWords = c => 'This card ' + isIn(c) + '.';
  const give = (c, name) => (name == null || name === (c.owner || c.assignee || '') ? null
    : run(null, 'prod.field', { id, owner: name }, name ? (name === me ? 'You have it now.' : name.split(/\s+/)[0] + ' has it now.') : 'No one has it now.'));
  /* the ads that were asked to change and have no newer file */
  const fixesIn = s => ((s && s.ads) || []).filter(a => a.status === 'changes');
  const verOf = a => (a.versions || a.version || 1) + 1;
  /* the fix goes up from the line that asks for it: straight to the ad, or to the one you pick when several wait */
  function fixButton(list) {
    let to = list[0].ad;
    const input = fileInput(f => uploadAll([f], to));
    const b = button('Upload the fix', { kind: 'primary', size: 'sm', icon: 'arrow-up', onClick: () => {
      if (list.length === 1) return input.click();
      menu7(b, { title: 'Which ad is it?', items: list.map(a => ({ label: adLabel2(a.ad) + ', becomes v' + verOf(a), onPick: () => { to = a.ad; input.click(); } })) });
    } });
    return [b, input];
  }
  /* Meta said no: a new version goes up here, and anything else is done where the ad is */
  function rejectedButton(s, c) {
    const no = (c.at_step && c.at_step.no) || [], ads = s.ads || [];
    let to = '';
    const input = fileInput(f => uploadAll([f], to));
    const items = no.flatMap(x => { const a = ads.find(y => y.ad && y.ad === x.ad), one = no.length > 1 ? (a ? adLabel2(a.ad) : x.name) : ''; return [
      a ? { label: 'Upload a new version of ' + adLabel2(a.ad), note: 'It goes to review first', onPick: () => { to = a.ad; input.click(); } } : null,
      x.url ? { label: 'Open ' + (one || 'it') + ' in Ads Manager', note: 'Change it there, or ask Meta to look again', onPick: () => window.open(x.url, '_blank', 'noopener') } : null]; }).filter(Boolean);
    if (!items.length) return null;
    const b = button('Fix it', { kind: 'primary', size: 'sm', onClick: () => menu7(b, { title: 'Meta rejected the ad', items }) });
    return [b, input];
  }
  /* ---------- the action strip: what to do next (2026-12-07: the status moved into the facts row) ----------
     -> { strip, more, see }: a card that waits for nothing has no strip; then `more` (the ⋯) and `see` go somewhere else */
  function bar(s, c) {
    const ads = s.ads || [], fixes = fixesIn(s);
    const waiting = ads.filter(a => a.status === 'review' || !a.status);
    const fixing = fixes.length > 0 && (c.at_step ? c.at_step.step === 'fix' : c.at_step === undefined && c.board === 'making'), no = isRejected(c), missed = fixMissing({ ...c, ads_wait: waiting.length });
    /* the next step, in words, then its one button (card v4): Review ads opens the review screen on the first ad waiting */
    const next = nextStep(s, c, waiting);
    const toReview = waiting.length > 0 && !fixing && !no, first = (toReview ? waiting[0] : fixes[0] || ads[0]) || {};
    const check = ads.length ? button(toReview ? 'Review ads (' + waiting.length + ')' : 'See the ads', { kind: toReview && canWrite && needsReview(c) ? 'primary' : 'secondary', size: 'sm', icon: 'eye',
      title: toReview ? plural(waiting.length, 'ad') + (waiting.length === 1 ? ' waits' : ' wait') + ' for a yes' : 'See the ads full size', onClick: () => openRev(first.ad) }) : null;
    const fixB = canWrite && fixing ? fixButton(fixes) : null, noB = canWrite && no ? rejectedButton(s, c) : null;
    /* an ad on it was asked to change: whoever reviews it can send it back at once, other ads waiting or not */
    const sendItBack = async () => { const a = await backAsk(); if (a) run(null, 'prod.sendback', { id, ...a }, r => backWords(c, r, a.next, me), r => (r.moved ? undoTo(c) : null)); };
    const backB = canWrite && c.board === 'review' && fixes.length && !c.needs_client ? button('Send it back now', { kind: missed ? 'primary' : 'secondary', size: 'sm', onClick: sendItBack }) : null;
    /* some of it is in and some is missing: whoever makes it says it is enough and picks who is next */
    const handOver = async b => {
      const next = await ask('review', handWords(c));
      if (next !== null) run(b, 'prod.handin', { id, next }, r => movedWords(c, r.moved || 'review', next, me, r), r => (r.moved ? undoTo(c) : null));
    };
    /* with a fix still to make it is the third button: a phone has room for two on one line, so there it is in the ⋯ */
    const handIn = canWrite && canHandOver(c), tight = handIn && fixing && matchMedia('(max-width: 767px)').matches;
    const handB = handIn && !tight ? button('Hand it over', { kind: 'secondary', size: 'sm', onClick: () => handOver(handB) }) : null;
    /* one switch is the strip's own button; several are a list under it (offBlock) */
    const offs = canWrite ? offsOf(c) : [], onB = offs.length === 1 ? button(switchWords(offs[0]).btn + (byTime(c) ? ' now' : ''), { kind: byTime(c) ? 'secondary' : 'primary', size: 'sm', onClick: () => flip(onB, offs[0]) }) : null;
    const loadB = canWrite && needsLoad(c) && typeKey(c) === 'meta' ? button('Load into Meta', { kind: 'primary', size: 'sm', icon: 'meta', onClick: () => {
      if (Date.now() - st.loadAt < 1500) return;
      st.loadAt = Date.now();
      openLoad({ sheet: sh, act, card: { ...card, ...c }, onDone: async () => { await reread(); if (onChange) await onChange(); } });
    } }) : null;
    const items = [];
    if (canWrite) {
      if (tight) items.push({ label: 'Hand it over', icon: 'users', onPick: () => handOver(null) });
      if (c.board === 'review' && ads.length && !backB) items.push({ label: 'Send it back now', icon: 'undo', onPick: sendItBack });
      if (c.board === 'review' && waiting.length > 1) items.push({ label: 'Approve all ' + waiting.length, icon: 'check', onPick: async () => {
        const to = callGoesTo(s, c, { all: true }), forThem = c.needs_client ? 'It is waiting on the client. Approving here answers for them. ' : '';
        /* the pick is the yes: one question, not two */
        const next = to ? await ask(to, forThem + 'This approves all ' + waiting.length + ' ads.')
          : (await confirm({ title: 'Approve all ' + waiting.length + ' ads?', text: forThem + 'Once every ad on the card is approved, it moves to Ready.', yes: 'Approve all' })) ? undefined : null;
        if (next === null) return;
        run(null, 'prod.decide', { id, all: true, next }, res => (res && res.moved ? 'Approved all ' + waiting.length + '. ' + movedWords(c, res.moved, next, me) : approveAllWords(res)),
          res => (res && res.moved ? undoTo(c, waiting.map(a => a.file_id)) : null));
      } });
      if (['brief', 'making', 'review', 'ready'].includes(c.board) && frameLink(s, c) && !frameWhy(c).length) items.push({ label: 'Get the ads from Frame', icon: 'refresh', onPick: () => lookInFrame(c) });
      const what = ads.length ? 'ad' : 'idea';
      items.push(c.needs_client
        ? { label: 'Take back from the client', icon: 'undo', onPick: async () => { if (await confirm({ title: 'Take it back from the client?', text: 'It leaves their Needs you list.', yes: 'Take it back' })) run(null, 'prod.send', { id, what: '' }, 'Taken back from the client.'); } }
        : { label: what === 'ad' ? 'Send to the client' : 'Send the idea to the client', icon: 'send', onPick: async () => {
          if (await confirm({ title: what === 'idea' ? 'Send the idea to the client?' : 'Send the ads to the client?', text: what === 'idea' ? 'It goes on their Needs you list for a yes or changes.' : 'The newest version of each ad goes on their Needs you list.', yes: 'Send it' })) run(null, 'prod.send', { id, what }, 'Sent. It is waiting on the client.');
        } });
      items.push({ label: 'Copy client link', icon: 'link', onPick: async () => {
        const r = await run(null, 'prod.share', { id }, 'Client link made.');
        if (!r || !r.url) return;
        try { await navigator.clipboard.writeText(r.url); toast('Client link copied. It opens with no login.'); } catch { toast('The link: ' + r.url, { ms: 9000 }); }
      } });
    }
    for (const l of cardLinks(s, c)) items.push({ label: 'Open ' + l.label.toLowerCase(), icon: 'external', onPick: () => window.open(l.url, '_blank', 'noopener') });
    /* Delete card (2026-12-24, Ahsan: a card made by mistake, or an idea dropped mid-brief): off the board at once,
       nothing destroyed, Undo for 10 seconds puts it back where it was */
    if (canWrite) items.push({ label: 'Delete card', icon: 'close', danger: true, onPick: async () => {
      if (!(await confirm({ title: 'Delete card ' + (c.num ? '#' + c.num : '') + '?', text: 'It comes off the board for everyone. Its brief, files and comments are kept, and Undo puts it back.', yes: 'Delete card', tone: 'bad' }))) return;
      try { await send('prod.delete', { id }); }
      catch (e) { toast(why(e), { tone: 'bad' }); return; }
      sh.leave();
      if (onGone) onGone(id);   // off the board now; the fresh read follows
      if (onChange) Promise.resolve().then(onChange).catch(() => {});
      toast('Card ' + (c.num ? '#' + c.num + ' ' : '') + 'deleted.', { ms: 10000, undo: async () => {
        try { await send('prod.restore', { id }); toast('Card put back.', { tone: 'good' }); if (onChange) Promise.resolve().then(onChange).catch(() => {}); }
        catch (e) { toast(why(e), { tone: 'bad' }); }
      } });
    } });
    items.push({ label: 'Open in the current app', icon: 'external', onPick: () => window.open(oldCardLink(act, id), '_blank', 'noopener') });
    /* somebody has to work on it and nobody has it: the strip that says so is where you pick */
    const whoB = canWrite && HANDS.includes(c.board) && !(c.owner || c.assignee) && !c.needs_client
      ? button("Pick who's next", { kind: 'secondary', size: 'sm', cls: 'b7p-whob', onClick: async () => give(c, await askWho(cardWords(c), whoList(s, c), { none: 'Leaves it as it is. Nobody is told.' })) }) : null;
    const more = menuButton('More actions', items, { iconOnly: true, size: 'sm' });
    const does = [whoB, fixB, noB, missed ? backB : null, check, missed ? null : backB, handB, loadB, onB].filter(Boolean);
    if (!next && does.every(x => x === check)) return { strip: null, more, see: check };
    /* a phone puts the words on their own line, over the buttons */
    return { strip: h('div', { class: 'b7p-acts' + (does.length ? ' many' : ''), role: 'toolbar', 'aria-label': 'Card actions' }, h('span', { class: 'c4-next' }, next), does.flat(), more), more: null, see: null };
  }
  /* ---------- what came back with the card: what to change, until every fix is in ---------- */
  /* a note ticked off by whoever makes the fix: its own list, nothing moves and nobody is told. The card moves on with the file */
  async function tickNote(n, on, t) {
    const back = keepFocus(box);
    try { await send('prod.fixed', { comment_id: n.id, fixed: on }); await reread(); back(); if (onChange) { try { await onChange(); } catch {} } }
    catch (e) { t.set(!on); toast(why(e), { tone: 'bad' }); }
  }
  function changeBlock(s, c) {
    const t = toChange(c, s);
    if (!t) return null;
    const when = t.at ? sinceWord(t.at, today) : '';
    const made = new Set((s.ads || []).map(a => a.ad)), ticks = canWrite && t.notes.some(n => n.id), nums = t.notes.some(n => n.num);
    return h('section', { class: 'b7p-sec c4-chg', 'aria-label': 'What to change' },
      h('h3', null, 'What to change', t.who || when ? h('span', { class: 'n' }, [t.who, when].filter(Boolean).join(', ')) : null),
      t.why ? h('p', { class: 'why' }, t.why) : null,
      t.notes.length ? h('ul', { class: [ticks && 'ticks', nums && 'nums'].filter(Boolean).join(' ') || null }, t.notes.map((n, i) => {
        const again = i > 0 && t.notes[i - 1].ad === n.ad, which = (n.ad ? adLabel2(n.ad) + ', ' : '') + (n.num ? 'note ' + n.num + ', ' : '');   // the ad is named once, over its first line
        const words = [n.ad ? h('b', { 'aria-hidden': again ? 'true' : null }, again ? '' : adLabel2(n.ad)) : null, nums && n.ad ? h('i', { class: 'num' }, n.num ? String(n.num) : '') : null, h('span', null, n.text, n.by && n.by !== t.who ? h('small', null, n.by) : null)];
        let line = h('div', { class: 'c4-chgr' }, words);
        if (n.ad && made.has(n.ad)) {
          line = h('button', { type: 'button', class: 'c4-chgr', 'aria-label': which + 'open it: ' + n.text }, words, ic('chevron-right'));
          line.addEventListener('click', () => openRev(n.ad, n.note || n.id));
        }
        const tick = ticks && n.id ? tickRow({ label: '', checked: n.fixed, onChange: on => tickNote(n, on, tick) }) : null;
        if (tick) tick.input.setAttribute('aria-label', 'Done, ' + which + n.text);
        return h('li', { class: n.fixed ? 'done' : null }, ticks ? (tick ? tick.el : h('span', { class: 'l7-tk' })) : null, line);
      })) : null);
  }
  /* ---------- loaded and off: the switches that are left, when there is more than one ---------- */
  const offsOf = c => (c.at_step && c.at_step.step === 'turn_on' && canSwitch(act || card.act_id, ctx.session) ? offSwitches(c.at_step) : []);
  async function flip(btn, sw) {
    if (btn.disabled) return;
    btn.disabled = true;
    const ok = await turnOn(sw, { act: act || card.act_id, onDone: async () => {
      if (st.open) await reread();
      if (onChange) { try { await onChange(); } catch {} setTimeout(() => onChange(), 1500); }   // the server moves the card a moment after the switch
    } });
    if (!ok) btn.disabled = false;
  }
  function offBlock(c) {
    const offs = canWrite ? offsOf(c) : [];
    if (offs.length < 2) return null;
    return h('section', { class: 'b7p-sec c4-offs', 'aria-label': 'Off in Meta' }, h('h3', null, 'Off in Meta', h('span', { class: 'n' }, plural(offs.length, 'switch', 'switches'))),
      h('ul', null, offs.map(sw => {
        const w = switchWords(sw), b = button('Turn on', { kind: 'secondary', size: 'sm', onClick: () => flip(b, sw) });
        b.setAttribute('aria-label', 'Turn on ' + (sw.more ? 'the ' + w.kind + ' ' : '') + sw.name);
        return h('li', null, h('span', null, sw.name, sw.more ? h('small', null, w.kind.charAt(0).toUpperCase() + w.kind.slice(1) + ', ' + (sw.ads.length === 1 ? 'one ad here waits for it' : sw.ads.length + ' ads here wait for it')) : null), b);
      })));
  }
  /* back to whoever makes it, now, while other ads still wait for their answer. Ads with changes asked say what to fix, so the
     line can be skipped; with none it has to be written */
  async function backAsk() {
    const c = row(), ads = (st.cur && st.cur.ads) || [], ask = ads.filter(a => a.status === 'changes').length, left = ads.filter(a => a.status === 'review' || !a.status).length;
    const a = await askBack({ card: c, to: 'making', info: st.cur && st.cur.next, team, me, need: !ask, day: backDay(c, today), today,
      text: [ask ? plural(ask, 'ad') + (ask === 1 ? ' has' : ' have') + ' changes asked.' : '', left ? plural(left, 'ad') + (left === 1 ? ' still waits' : ' still wait') + ' for a yes.' : ''].filter(Boolean).join(' ') });
    return a && { next: a.next, ...('due' in a ? { due: a.due } : {}), ...(a.why ? { why: a.why } : {}) };
  }
  /* the status as a pill that opens Move to (a card Meta moves shows its status, no menu) */
  function statusPill(c) {
    const stt = statusOf(c);
    const movable = canWrite && moveChoices(c).some(m => m.ok);
    const mv = h('button', { type: 'button', class: 'b7p-move', 'aria-haspopup': movable ? 'menu' : null, 'aria-expanded': movable ? 'false' : null, 'aria-disabled': movable ? null : 'true', 'aria-label': 'Status ' + stt.label + (movable ? ', move to' : '') },
      h('i', { class: 'b7-dot ' + c.board, 'aria-hidden': 'true' }), h('span', null, stt.label), movable ? ic('chevron') : null);
    if (movable) mv.addEventListener('click', () => moveMenu(mv, c, async to => {
      if (onMove) { const r = await onMove(id, to, { undone: () => { if (st.open) reread(); } }); if (r && r.ok) await reread(); else if (!r || !r.cancelled) paint(); }
      else {
        const was = row(), a = goesBack(was, to) ? await askBack({ card: was, to, info: st.cur && st.cur.next, team, me }) : { next: await ask(to) };
        const { next, why: line } = a || { next: null };
        if (next !== null) run(null, 'prod.move', { id, to, next, ...(line ? { why: line } : {}) }, r => movedWords(was, to, next, me, r), () => undoTo(was));
      }
    }));
    return mv;
  }

  /* the line under the fields says that it is with the client, or when it goes on, so the top does not say it again */
  const stateSaid = c => !!c.at_step && (c.at_step.step === 'client' || c.board === 'scheduled');
  /* ---------- 1. who and what: brand, number, type, then the name (edit in place) ---------- */
  function head(s, c, more = null) {
    const ta = h('textarea', { class: 'b7p-title', rows: '1', 'aria-label': 'Card name', readonly: canWrite ? null : 'readonly', maxlength: '300' });
    ta.value = c.title || '';
    const fit = () => { ta.style.height = 'auto'; ta.style.height = ta.scrollHeight + 'px'; };
    ta.addEventListener('input', fit);
    requestAnimationFrame(fit);
    const save = () => {
      const v = ta.value.replace(/\s+/g, ' ').trim();
      if (!v) { ta.value = c.title || ''; toast('A card needs a name.'); return; }
      if (v === (c.title || '')) return;
      run(null, 'prod.field', { id, title: v }, 'Renamed.');
    };
    if (canWrite) {
      ta.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); ta.blur(); } else if (e.key === 'Escape') { ta.value = c.title || ''; e.stopPropagation(); ta.blur(); } });
      ta.addEventListener('blur', save);
    }
    const fmt = (s.brief && s.brief.format) || c.format || '';
    const dot = () => h('span', { class: 'sep', 'aria-hidden': 'true' }, '·');
    return h('div', { class: 'b7p-head' },
      h('div', { class: 'b7p-crumb' + (more ? ' more' : '') }, fmt ? h('span', null, fmt) : null, stateSaid(c) ? null : mark(c, today), more),
      ta);
  }

  /* ---------- 2. the card's fields, like an Asana task: one click each (card v4, 2026-12-16) ----------
     Status, Assignee, Due date (late in red), Priority (a neutral 3-bar mark), Angle, Testing, Type, Goes live (on a Ready
     card), Result and Learning (once Live, or once set), Tags, Watching. Each writes prod.field, so it lands in the Change Log. */
  function fields(s, c) {
    const m = metaOf(s, c);
    const grid = h('div', { class: 'c4-fields', role: 'group', 'aria-label': 'Card fields' });
    const row = (k, v, cls = '') => grid.append(h('span', { class: 'c4-fk' }, k), h('div', { class: 'c4-fvw' + (cls ? ' ' + cls : '') }, v));
    const fv = (kids, { label, onClick, wrap = false, cls = '' } = {}) => {
      const b = h(canWrite ? 'button' : 'span', { type: canWrite ? 'button' : null, class: 'c4-fv' + (wrap ? ' wrap' : '') + (cls ? ' ' + cls : '') + (canWrite ? '' : ' ro'), 'aria-label': canWrite ? label : null, 'aria-haspopup': canWrite && onClick && !wrap ? 'menu' : null }, kids);
      if (canWrite && onClick) b.addEventListener('click', () => onClick(b));
      return b;
    };
    const setM = (key, v, ok) => run(null, 'prod.field', { id, [key]: v }, ok);
    const quiet = t => h('span', { class: 'c4-ph' }, t);
    row('Status', statusPill(c));
    const owner = c.owner || c.assignee || '';
    const shows = [owner ? photoOf(owner, photos, 20) : null, owner || noOne()];
    if (canWrite) {
      const b = h('button', { type: 'button', class: 'b7p-move b7p-who', 'aria-haspopup': 'dialog', 'aria-expanded': 'false', 'aria-label': 'Assignee, ' + (owner || 'no one picked') + '. Change' }, h('span', null, shows), ic('chevron'));
      b.addEventListener('click', async () => give(c, await whoMenu(b, whoList(s, c), { on: owner, none: HANDS.includes(c.board) ? undefined : 'Nobody is told.', text: cardWords(c) })));
      row('Assignee', b);
    } else row('Assignee', h('span', { class: 'c4-fv ro' }, shows));
    /* the due date: the date field opens the calendar; a late card says so in red, in words */
    const late = isLate(c) && c.due ? Math.max(1, Math.round((Date.parse(today + 'T12:00:00Z') - Date.parse(c.due + 'T12:00:00Z')) / 864e5)) : 0;
    const dueText = c.due ? shortDay(c.due) : '';
    if (canWrite) {
      const inp = dateBehind(c.due || '', v => { if (v !== (c.due || '')) run(null, 'prod.field', { id, due: v }, v ? 'Due ' + shortDay(v) + '.' : 'Due date cleared.'); });
      const b = fv([dueText || quiet('Add a date'), late ? h('span', { class: 'c4-late' }, late + (late === 1 ? ' day late' : ' days late')) : null], { label: 'Due date, ' + (dueText || 'none') + (late ? ', ' + late + ' days late' : '') + '. Change', cls: late ? 'late' : '', onClick: () => openPicker(inp) });
      b.removeAttribute('aria-haspopup');
      row('Due date', h('span', { class: 'c4-datew' }, b, inp));
    } else row('Due date', h('span', { class: 'c4-fv ro' + (late ? ' late' : '') }, dueText ? dueText + (late ? ', ' + late + ' days late' : '') : 'No date'));
    row('Priority', fv(m.priority ? [priorityMark(m.priority), m.priority] : quiet('None'), { label: 'Priority, ' + (m.priority || 'none'), onClick: b => menu7(b, { title: 'Priority', items: [
      ...PRIORITIES.map(p => ({ label: p, checked: p === m.priority, onPick: () => p !== m.priority && setM('priority', p, 'Priority ' + p + '.') })),
      { label: 'None', checked: !m.priority, onPick: () => m.priority && setM('priority', '', 'Priority cleared.') }] }) }));
    row('Angle', textField(m, 'angle', 'Add the angle: awareness, then the reason to buy', 'Angle'));
    row('Testing', fv(m.testing || quiet('Pick one'), { label: 'Testing, ' + (m.testing || 'not set'), onClick: b => menu7(b, { title: 'Testing', items: TESTING.map(t => ({ label: t.id, note: t.note, checked: t.id === m.testing, onPick: () => t.id !== m.testing && setM('testing', t.id, 'Testing: ' + t.id + '.') })) }) }));
    const fmt = (s.brief && s.brief.format) || c.format || '';
    row('Type', fv(fmt || quiet('Pick a type'), { label: 'Type, ' + (fmt || 'not set'), onClick: b => menu7(b, { title: 'Type', items: FORMATS.map(f => ({ label: f, checked: f === fmt, onPick: () => f !== fmt && run(null, 'prod.field', { id, format: f }, 'Type set to ' + f + '.') })) }) }));
    if (c.board === 'ready' || c.board === 'scheduled' || c.launch_on) {
      if (canWrite) {
        const li = dateBehind(c.launch_on || '', v => { if (v !== (c.launch_on || '')) run(null, 'prod.field', { id, launch_on: v }, v ? 'Goes live ' + shortDay(v) + '.' : 'Launch date cleared.'); });
        const b = fv(c.launch_on ? shortDay(c.launch_on) : quiet('Add a date'), { label: 'Goes live, ' + (c.launch_on ? shortDay(c.launch_on) : 'no date') + '. Change', onClick: () => openPicker(li) });
        b.removeAttribute('aria-haspopup');
        row('Goes live', h('span', { class: 'c4-datew' }, b, li));
      } else row('Goes live', h('span', { class: 'c4-fv ro' }, shortDay(c.launch_on) || 'No date'));
    }
    if (showsResult(c, m)) {
      row('Result', fv(m.result ? resultChip(m.result) : quiet('Not called yet'), { label: 'Result, ' + (m.result || 'not called'), onClick: b => menu7(b, { title: 'Result', items: [
        ...RESULTS.map(r => ({ label: r, checked: r === m.result, onPick: () => r !== m.result && setM('result', r, m.learning ? 'Result saved.' : 'Result saved. Add the learning so the next brief can use it.') })),
        { label: 'Not called yet', checked: !m.result, onPick: () => m.result && setM('result', '', 'Result cleared.') }] }) }));
      row('Learning', textField(m, 'learning', 'What did this teach us? Numbers first.', 'Learning'));
    }
    const tagList = [...new Set([...m.tags, ...TAG_IDEAS])];
    row('Tags', [...m.tags.map(t => h('span', { class: 'c4-tag' }, t)), canWrite ? fv(m.tags.length ? 'Edit' : quiet('Add tags'), { label: 'Edit tags', cls: 'add', onClick: b => menu7(b, { title: 'Tags', multi: true, items: tagList.map(t => ({ label: t, checked: m.tags.includes(t), onPick: () => setM('tags', m.tags.includes(t) ? m.tags.filter(x => x !== t) : [...m.tags, t], 'Tags saved.') })) }) }) : (m.tags.length ? null : quiet('None'))], 'tags');
    const people = [...new Set([...team, ...m.watch].filter(Boolean))];
    row('Watching', fv(m.watch.length ? [...m.watch.slice(0, 3).map(n => photoOf(n, photos, 20)), m.watch.map(n => String(n).split(/\s+/)[0]).join(', ')] : quiet('Nobody'), { label: 'Watching, ' + (m.watch.join(', ') || 'nobody'), onClick: b => menu7(b, { title: 'Who is watching', multi: true, items: people.map(n => ({ label: n, checked: m.watch.includes(n), onPick: () => setM('watch', m.watch.includes(n) ? m.watch.filter(x => x !== n) : [...m.watch, n], m.watch.includes(n) ? n + ' stopped watching.' : n + ' is watching.') })) }) }));
    return grid;
  }
  /* a date shown in words ("Dec 4"), the browser's own picker behind it */
  function dateBehind(value, onPick) {
    const inp = h('input', { type: 'date', class: 'c4-datein', value, tabindex: '-1', 'aria-hidden': 'true' });
    inp.addEventListener('change', () => onPick(inp.value));
    return inp;
  }
  function openPicker(inp) { try { inp.showPicker(); } catch { inp.focus(); inp.click(); } }
  /* a one-line field you edit in place: click, type, Enter saves, Escape leaves it */
  function textField(m, key, ph, label) {
    if (st.editMeta === key && canWrite) {
      const ta = h('textarea', { class: 'c4-ta', rows: '2', 'aria-label': label, maxlength: key === 'angle' ? '300' : '600', placeholder: ph });
      ta.value = m[key] || '';
      const stop = () => { st.editMeta = null; paint(); };
      const save = () => { const v = ta.value.replace(/\s+/g, ' ').trim(); st.editMeta = null; if (v === (m[key] || '')) { paint(); return; } run(null, 'prod.field', { id, [key]: v }, label + ' saved.'); };
      ta.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); save(); } else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); stop(); } });
      ta.addEventListener('blur', () => { if (st.editMeta === key) save(); });
      setTimeout(() => { ta.focus(); ta.setSelectionRange(ta.value.length, ta.value.length); }, 20);
      return ta;
    }
    const b = h(canWrite ? 'button' : 'span', { type: canWrite ? 'button' : null, class: 'c4-fv wrap' + (canWrite ? '' : ' ro'), 'aria-label': canWrite ? label + ': ' + (m[key] || 'not set') + '. Edit' : null }, m[key] ? m[key] : h('span', { class: 'c4-ph' }, canWrite ? ph : 'Not set'));
    if (canWrite) b.addEventListener('click', () => { st.editMeta = key; paint(); });
    return b;
  }

  /* ---------- 3b. Inspo and photos: references, never ads. Click one to see it big; delete with Undo ---------- */
  function refsBlock(s, c) {
    const refs = refsOf(s, c).filter(r => !st.gone.has(r.key));
    const lb = lightboxOf(refs);
    const tiles = refs.map(r => {
      const open = h('button', { type: 'button', class: 'c4-ref', 'aria-label': r.title + ', ' + (r.kind === 'inspo' ? 'layout inspo' : 'photo to use') + (r.src ? ', open big' : ', open the link') },
        h('span', { class: 'im' + (r.thumb ? '' : ' none') }, r.thumb ? h('img', { src: r.thumb, alt: '', loading: 'lazy', referrerpolicy: 'no-referrer', draggable: 'false' }) : ic('link')),
        h('b', null, r.title), h('span', { class: 'k' }, r.kind === 'inspo' ? 'Inspo' : 'Photo to use'));
      open.addEventListener('click', () => {
        if (r.src) openLightbox7(lb, r.key, { canDelete: x => canWrite && !!x.file, onDelete: x => dropRef(x) });
        else if (r.link) window.open(r.link, '_blank', 'noopener');
      });
      const del = canWrite && r.file ? h('button', { type: 'button', class: 'c4-refx', 'aria-label': 'Delete ' + r.title }, ic('close')) : null;
      if (del) del.addEventListener('click', () => dropRef(r));
      return h('div', { class: 'c4-refw' }, open, del);
    });
    if (canWrite) {
      const input = h('input', { type: 'file', accept: 'image/*,video/*', multiple: '', class: 'c4-filein', tabindex: '-1', 'aria-hidden': 'true' });
      input.addEventListener('change', () => { const fs = [...(input.files || [])]; input.value = ''; if (fs.length) refsUp(fs, ''); });
      const add = h('button', { type: 'button', class: 'c4-ref add', 'aria-label': 'Add inspo or a photo. It never becomes an ad.' }, h('span', { class: 'im' }, ic('plus')), h('b', null, 'Add inspo or a photo'), h('span', { class: 'k' }, 'Never becomes an ad'));
      add.addEventListener('click', () => input.click());
      tiles.push(h('div', { class: 'c4-refw' }, add, input));
    }
    if (!tiles.length) return null;
    return h('div', { class: 'c4-refs' }, h('h4', null, 'Inspo and photos', h('span', null, lb.length ? 'Click one to see it big' : '')), h('div', { class: 'c4-refgrid' }, tiles));
  }
  /* a file that left took the card with it (no ad waits any more, or none is left): say so and let the board read itself again.
     Nobody is asked who is next: whoever has the card keeps it */
  async function went(was, r) {
    if (!r || !r.moved) return;
    toast(movedWords(was, r.moved, undefined, me), { tone: 'good' });
    if (onChange) { try { await onChange(); } catch {} }
  }
  /* delete with Undo: hidden at once, the delete is sent only once the Undo has gone (8 seconds) */
  function dropRef(r) {
    if (!r || !r.file) return;
    st.gone.add(r.key); paint();
    let undone = false;
    toast(r.title + ' deleted.', { undo: () => { undone = true; st.gone.delete(r.key); paint(); }, ms: 8000 });
    setTimeout(async () => {
      if (undone) return;
      const was = row();
      try {
        const res = await send('prod.filedelete', { file_id: r.file.id });
        if (st.open) await reread();
        await went(was, res);
      }
      catch (e) { st.gone.delete(r.key); paint(); toast(why(e), { tone: 'bad' }); }
    }, 8600);
  }

  /* ---------- 4. the ads as subtask rows: thumbnail, name, headline, status, who, due, menu; a row opens its spec ---------- */
  function adsBlock(s, c, see = null) {
    const rows = adRows(s, c);
    const ok = rows.filter(r => r.status === 'approved').length;
    const sec = h('section', { id: 'c4-ads', class: 'b7p-sec', 'aria-label': 'Ads' },
      h('h3', null, 'Ads', rows.length ? h('span', { class: 'n' }, ok + ' of ' + rows.length + ' approved') : null, see));
    if (st.sending) sec.append(picker(s));
    if (!rows.length) sec.append(h('p', { class: 'b7p-quiet' }, canWrite ? 'No ads yet. Add one below, or drop its file on the card.' : 'No ads yet.'));
    const list = h('div', { class: 'c4-rows', role: 'list' }, rows.map(r => adRow(s, c, r)));
    sec.append(list);
    if (canWrite) {
      const add = h('button', { type: 'button', class: 'c4-addrow' }, ic('plus'), 'Add an ad');
      add.addEventListener('click', () => {
        const next = nextAdName({ ads: rows }, (s.card && s.card.num) || card.num);
        st.exp = next;
        openBrief(s, `<h3>${next}</h3><p><strong>Headline:</strong> </p><p><strong>Picture:</strong> </p><p><strong>Inspo:</strong> </p>`);
        toast(adLabel2(next) + ': write it on the brief page, then Save brief.');
      });
      sec.append(add);
    }
    return sec;
  }
  /* read the card's Frame folder now: new ads in it come onto the card */
  const lookInFrame = (c, b = null) => run(b, 'prod.framepull', { ids: [id] }, r => pulledWords(r) + ((((r.detail || [])[0] || {}).moved) ? ' ' + movedWords(c, r.detail[0].moved, undefined, me) : ''));
  /* why its ads stayed in Frame (team only), right under the line that says what the card waits for: the reasons, the folder, and another look */
  function frameBox(s, c) {
    const lines = frameWhy(c);
    if (!canWrite || !lines.length) return null;
    const url = frameLink(s, c);
    const pull = button('Look again', { size: 'sm', icon: 'refresh', onClick: () => lookInFrame(c, pull) });
    return h('div', { class: 'b7p-sec c4-frw' }, warn7(lines.flatMap((l, i) => (i ? [h('br'), l] : [l])), { title: 'Not every file came in', end: h('div', { class: 'c4-frb' }, url ? h('a', { class: 'btn secondary sm', href: url, target: '_blank', rel: 'noopener' }, h('span', { class: 'btn-l' }, 'Open in Frame')) : null, pull) }));
  }
  function fileInput(onPick) {
    const input = h('input', { type: 'file', accept: 'image/*,video/*', class: 'c4-filein', tabindex: '-1', 'aria-hidden': 'true' });
    input.addEventListener('change', () => { const f = (input.files || [])[0]; input.value = ''; if (f) onPick(f); });
    return input;
  }
  function adRow(s, c, r) {
    const notes = r.made ? notesFor(s, r.ad) : [];
    const open = notes.filter(n => !n.fixed).length;
    const pill = adPill(r, open);
    const x = st.exp === r.ad;
    const input = canWrite ? fileInput(f => uploadAll([f], r.ad)) : null;
    const f = r.file || {};
    const pic = r.made
      ? h('button', { type: 'button', class: 'c4-pic', 'aria-label': 'Review ' + r.label }, thumb({ src: f.thumb || (f.video ? null : f.url), art: f.art, video: !!f.video, alt: '' }))
      : h(canWrite ? 'button' : 'span', { type: canWrite ? 'button' : null, class: 'c4-pic none', 'aria-label': canWrite ? 'Upload ' + r.label : null }, ic(canWrite ? 'plus' : 'image'));
    if (r.made) pic.addEventListener('click', () => openRev(r.ad));
    else if (canWrite) pic.addEventListener('click', () => input.click());
    const tt = h('button', { type: 'button', class: 'c4-tt', 'aria-expanded': String(x), 'aria-label': r.label + (r.head ? ', ' + r.head : '') + (x ? ', hide the spec' : ', show the spec') },
      h('span', { class: 'n' }, r.label), h('span', { class: 'hd' + (r.head ? '' : ' none') }, r.head || 'No headline yet'));
    tt.addEventListener('click', () => { st.exp = x ? null : r.ad; paint(); });
    const items = [];
    if (r.made) items.push({ label: 'Open to review', icon: 'eye', onPick: () => openRev(r.ad) });
    if (canWrite) {
      items.push({ label: r.made ? 'Upload v' + (r.versions + 1) : 'Upload the first version', icon: 'arrow-up', onPick: () => input.click() });
      items.push({ label: 'Edit in the brief', icon: 'edit', onPick: () => { st.exp = r.ad; openBrief(s); } });
      if (r.made) items.push({ label: 'This is a reference, not an ad', icon: 'image', onPick: () => toRef(r) });
    }
    const who = r.owner ? h('span', { class: 'c4-who', title: r.owner }, String(r.owner).split(/\s+/)[0]) : h('span', { class: 'c4-who none' }, 'Nobody');
    const line = h('div', { class: 'c4-r1' }, pic, tt,
      h('span', { class: 'c4-pill ' + pill.tone }, pill.tone === 'good' ? ic('check') : null, pill.text),
      who, h('span', { class: 'c4-due' }, r.due ? shortDay(r.due) : ''),
      items.length ? menuButton(r.label + ' options', items, { iconOnly: true, size: 'sm' }) : h('span'), input);
    return h('div', { class: 'c4-row' + (x ? ' x' : ''), role: 'listitem' }, line, x ? adSpecEl(s, r) : null);
  }
  function adSpecEl(s, r) {
    const sp = r.spec || {};
    const kv = (k, v) => (v ? h('div', { class: 'c4-kv' }, h('b', null, k), h('span', null, v)) : null);
    const insp = refsOf(s, card).find(x => x.kind === 'inspo' && x.ad === r.ad);
    const lb = lightboxOf(refsOf(s, card));
    let inspEl = null;
    if (insp && insp.src) { inspEl = h('button', { type: 'button', class: 'c4-inl' }, insp.thumb ? h('img', { src: insp.thumb, alt: '' }) : null, 'Layout inspo'); inspEl.addEventListener('click', () => openLightbox7(lb, insp.key, { canDelete: x => canWrite && !!x.file, onDelete: x => dropRef(x) })); }
    else if (sp.inspo) inspEl = h('a', { class: 'c4-inl', href: sp.inspo, target: '_blank', rel: 'noopener' }, 'Layout inspo', ic('external'));
    const f = r.file;
    const edit = canWrite ? button('Edit in the brief', { kind: 'ghost', size: 'sm', icon: 'edit', onClick: () => openBrief(s) }) : null;
    const has = sp.head || sp.post || sp.link || sp.sub || sp.cta || sp.vis || sp.els;
    return h('div', { class: 'c4-spec' }, has ? null : h('p', { class: 'b7p-quiet' }, 'Nothing written for this ad yet. Write it on the brief page under ' + r.ad + '.'),
      kv('Headline', sp.head), kv('Primary text', sp.post), kv('Landing page', sp.link), kv('Sub', sp.sub), kv('Button', sp.cta), kv('Picture', sp.vis), kv('On it', sp.els),
      h('div', { class: 'c4-meta' }, inspEl, h('span', null, f ? 'v' + (r.version || 1) + (f.by ? ' by ' + f.by : '') + (f.created_at ? ', ' + relativeTime(f.created_at) : '') : 'Not made yet'), h('span', { class: 'sp', style: { flex: '1' } }), edit));
  }
  /* a misfiled ad (Ahsan's 483-1): every version of it moves to Inspo and photos; Undo puts it back */
  async function toRef(r) {
    if (!r.upload) return;
    const was = row();
    try {
      const res = await send('prod.filekind', { file_id: r.upload.file_id, kind: 'insp' });
      await reread(); if (onChange) { try { await onChange(); } catch {} }
      toast(r.label + ' moved to Inspo and photos. It is not an ad any more.' + (res && res.moved ? ' ' + movedWords(was, res.moved, undefined, me) : ''), { tone: 'good', undo: async () => {
        try { const at = row(), b = await send('prod.filekind', { file_id: ((res && res.file_ids) || [r.upload.file_id])[0], kind: 'version' }); await reread(); if (onChange) await onChange(); if (b && b.moved) toast(movedWords(at, b.moved, undefined, me)); } catch (e) { toast(why(e), { tone: 'bad' }); }
      } });
    } catch (e) { toast(why(e), { tone: 'bad' }); }
  }
  /* the review screen (review7.js): tabs per ad, compare, pin and box notes, Approve / Ask for changes */
  function openRev(ad, note = null) {
    if (!st.cur) return;
    openReview7({ sheet: () => st.cur, card, ad, note, canWrite, today,
      write: (name, b) => send(name, b), reread: async () => { await reread(); if (onChange) { try { await onChange(); } catch {} } return st.cur; },
      upload: (file, a) => uploadAll([file], a), ask, askBack: backAsk, me });
  }

  /* the upload under way: the file, its progress and Cancel upload (where it goes was picked on the ad row, from the
     drop's "Where does this go?" menu or the review screen) */
  function picker(s) {
    if (st.sending) {
      const s0 = st.sending, g = progressWords(s0.sent, s0.total), whole = s0.total > 0 && s0.sent >= s0.total;
      const x = button('Cancel upload', { kind: 'ghost', size: 'sm', cls: 'b7p-upx', onClick: () => { if (st.sending === s0) { st.queue = []; s0.ctrl.abort(); } } });
      if (whole) x.style.display = 'none';
      return h('div', { class: 'b7p-up b7p-prog' },
        h('div', { class: 'row' }, h('span', { class: 'b7p-spin', 'aria-hidden': 'true' }), h('span', { class: 'lbl' }, 'Uploading ' + s0.name + ' as ' + s0.ad + (st.queue && st.queue.length ? ', ' + plural(st.queue.length, 'more file') + ' after it' : '')), h('span', { style: { flex: '1' } }), x),
        h('div', { class: 'b7p-bar', role: 'progressbar', 'aria-label': 'Upload progress', 'aria-valuemin': '0', 'aria-valuemax': '100', 'aria-valuenow': String(g.pct) }, h('i', { style: { width: g.pct + '%' } })),
        h('div', { class: 'row b7p-quiet' }, h('b', { 'data-pct': '' }, whole ? 'Finishing' : g.text), h('span', { 'data-bytes': '' }, g.bytes)));
    }
    return null;
  }
  /* ---------- 3. the brief: what to make. Edit in place (the app holds it now, not Asana) ---------- */
  /* The brief is drawn and edited WHOLE (its own html, cleaned by cleanBrief): links, pictures and length kept, never
     cut to a few lines. A long one folds behind "Show the whole brief". */
  /* open the brief page for writing (extra: html added at its end, like a new ad's heading) */
  function openBrief(s, extra = '') {
    if (!canWrite) return;
    const html = cleanBrief(s.brief && s.brief.html);
    st.briefEdit = true; st.briefHtml = html + extra; st.briefOpen = true; paint();
    requestAnimationFrame(() => { const el = document.getElementById('c4-brief'); if (el && el.scrollIntoView) el.scrollIntoView({ block: 'start', behavior: 'smooth' }); });
  }
  function briefBlock(s, c = {}) {
    const html = cleanBrief(s.brief && s.brief.html);
    const has = briefHasBody(html);
    const editB = canWrite && !st.briefEdit ? button(has ? 'Edit' : 'Write the brief', { kind: 'ghost', size: 'sm', icon: 'edit', onClick: () => openBrief(s) }) : null;
    const sec = h('section', { class: 'b7p-sec', id: 'c4-brief', 'aria-label': 'Brief' }, h('h3', null, 'The brief', h('span', { class: 'sp', style: { flex: '1' } }), editB));
    if (st.briefEdit) { sec.append(briefEditor(s)); return sec; }
    /* the big text is the brief (2026-12-24): the whole page, always; the ad rows below are read from it */
    /* brief_note: why a brief kept in a Google Doc is not on the page */
    if (!has || s.brief_note) sec.append(h('p', { class: 'b7p-quiet' }, s.brief_note || (canWrite ? 'No brief yet. Write what to make: the idea, the offer, what must show.' : 'No brief written yet.')));
    if (has) {
      const body = h('div', { class: 'b7p-briefhtml' + (st.briefOpen ? ' open' : '') });
      body.innerHTML = html;
      sec.append(body);
      requestAnimationFrame(() => {
        if (st.briefOpen || body.scrollHeight <= body.clientHeight + 4) { body.classList.add('open'); return; }
        const more = button('Show the whole brief', { kind: 'ghost', size: 'sm', onClick: () => { st.briefOpen = true; body.classList.add('open'); more.remove(); } });
        body.after(more);
      });
    }
    const refs = refsBlock(s, c);
    if (refs) sec.append(refs);
    return sec;
  }
  function briefEditor(s) {
    const ed = h('div', { class: 'b7p-edit b7p-briefed', contenteditable: 'true', role: 'textbox', 'aria-multiline': 'true', 'aria-label': 'The brief', 'data-ph': 'The idea, the offer, what must show, the headline and text. Paste links and pictures right in.' });
    ed.innerHTML = st.briefHtml || '';
    ed.addEventListener('input', () => { st.briefHtml = ed.innerHTML; });
    const stop = () => { st.briefEdit = false; st.briefHtml = ''; paint(); };
    const save = button('Save brief', { kind: 'primary', size: 'sm', onClick: async () => {
      const w = briefEdit(id, ed.innerHTML, s.brief || {});
      if (!w.ok) { toast(w.error, { tone: 'bad' }); ed.focus(); return; }
      const r = await run(save, BRIEF_WRITE, w.body, 'Brief saved.');
      if (r) { st.briefEdit = false; st.briefHtml = ''; paint(); }
    } });
    ed.addEventListener('keydown', e => {
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); stop(); }
      else if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) { e.preventDefault(); save.click(); }
    });
    setTimeout(() => { ed.focus(); try { const r = document.createRange(); r.selectNodeContents(ed); r.collapse(false); const sel = getSelection(); sel.removeAllRanges(); sel.addRange(r); } catch {} }, 30);
    return h('div', { class: 'b7p-editbox' }, ed,
      h('div', { class: 'row' }, save, button('Cancel', { size: 'sm', onClick: stop }), h('span', { class: 'b7p-quiet hint' }, 'The whole brief, links and pictures kept. Ctrl+Enter saves.')));
  }

  /* ---------- activity and comments ---------- */
  function withMentions(text) {
    const out = [];
    let last = 0;
    for (const m of String(text).matchAll(/@[A-Za-z][A-Za-z'-]{1,20}/g)) {
      if (m.index > last) out.push(text.slice(last, m.index));
      out.push(h('span', { class: 'at' }, m[0]));
      last = m.index + m[0].length;
    }
    out.push(text.slice(last));
    return out;
  }
  function comment(x, reply = false) {
    const own = canWrite && !x.deleted && (x.can_edit || x.can_delete);
    const items = own ? [
      x.can_edit ? { label: 'Edit', icon: 'edit', onPick: () => { st.editing = x.id; st.editText = x.body || ''; paint(); } } : null,
      x.can_delete ? { label: 'Delete', icon: 'close', danger: true, onPick: async () => {
        const kids = (x.replies || []).length;
        if (!(await confirm({ title: 'Delete this comment?', text: kids ? 'Its replies stay, under a "Comment deleted." line.' : 'It cannot be brought back.', yes: 'Delete', tone: 'bad' }))) return;
        run(null, 'prod.commentdelete', { comment_id: x.id, soft: true }, 'Comment deleted.');
      } } : null].filter(Boolean) : [];
    const editing = st.editing === x.id;
    return h('div', { class: 'b7p-c' + (x.kind === 'system' ? ' sys' : '') + (reply ? ' reply' : '') + (x.deleted ? ' gone' : ''), dataset: { c: x.id } },
      photoOf(x.who, photos, reply ? 22 : 28),
      h('div', null,
        h('div', { class: 'h' }, h('b', null, x.who || 'Someone'), VERB[x.kind] && !reply ? h('span', { class: 'b7p-quiet' }, VERB[x.kind]) : null,
          x.created_at ? h('time', { datetime: x.created_at }, relativeTime(x.created_at)) : null,
          x.edited_at && !x.deleted ? h('span', { class: 'edited', title: 'Edited ' + relativeTime(x.edited_at) }, 'edited') : null,
          x.kind === 'change_request' ? statusDot(x.fixed ? 'good' : 'warn', x.fixed ? 'Fixed' : 'Open') : null,
          items.length && !editing ? h('span', { class: 'b7p-cmenu' }, menuButton('Comment actions', items, { iconOnly: true, size: 'sm' })) : null),
        editing ? editor(x) : x.body ? h('p', null, x.deleted ? x.body : withMentions(x.body)) : null,
        x.replies && x.replies.length ? h('div', { class: 'b7p-replies', role: 'group', 'aria-label': x.replies.length + ' replies' }, x.replies.map(r => comment(r, true))) : null));
  }
  /* edit in place: Save writes prod.commentedit; Esc or Cancel leaves it as it was */
  function editor(x) {
    const ta = h('textarea', { class: 'b7p-edit', rows: '3', 'aria-label': 'Edit your comment' });
    ta.value = st.editText;
    ta.addEventListener('input', () => { st.editText = ta.value; });
    const stop = () => { st.editing = null; st.editText = ''; paint(); };
    const save = button('Save', { kind: 'primary', size: 'sm', onClick: async () => {
      const text = ta.value.trim();
      if (!text) { ta.focus(); toast('Write the comment, or delete it.'); return; }
      if (text === (x.body || '').trim()) { stop(); return; }
      st.editing = null;
      const r = await run(save, 'prod.commentedit', { comment_id: x.id, body: text }, 'Comment changed.');
      if (!r) { st.editing = x.id; st.editText = text; paint(); }
    } });
    ta.addEventListener('keydown', e => {
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); stop(); }
      else if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) { e.preventDefault(); save.click(); }
    });
    setTimeout(() => { ta.focus(); ta.setSelectionRange(ta.value.length, ta.value.length); }, 30);
    return h('div', { class: 'b7p-editbox' }, ta, h('div', { class: 'row' }, save, button('Cancel', { size: 'sm', onClick: stop })));
  }
  /* ---------- 5. comments: people talking (threads, @mentions) ---------- */
  function commentsBlock(s, kind) {
    const { talk } = splitFeed(s.comments || []);
    const all = threads(talk);
    const feed = h('div', { class: 'b7p-feed' }, all.length ? all.slice(-30).map(x => comment(x)) : h('p', { class: 'b7p-quiet' }, canWrite ? 'No comments yet.' : 'No comments yet.'));
    return h('section', { class: 'b7p-sec b7p-act', 'aria-label': 'Comments' }, h('h3', null, 'Comments', talk.length ? h('span', { class: 'n' }, String(talk.length)) : null), feed, canWrite ? composer(kind) : null);
  }
  /* ---------- 6. activity: what happened (uploads, moves, approvals), newest first, folded past six ---------- */
  function activity(s) {
    const { log } = splitFeed(s.comments || []);
    if (!log.length) return null;
    const shown = st.allLog ? log : log.slice(0, 6);
    const more = log.length > 6 && !st.allLog ? button('Show all ' + log.length, { kind: 'ghost', size: 'sm', onClick: () => { st.allLog = true; paint(); } }) : null;
    return h('section', { class: 'b7p-sec b7p-log', 'aria-label': 'Activity' }, h('h3', null, 'Activity', h('span', { class: 'n' }, String(log.length))),
      h('ol', null, shown.map(x => h('li', null, h('i', { 'aria-hidden': 'true' }), h('span', { class: 't' }, x.body || ''), h('span', { class: 'w' }, [x.who, x.created_at ? relativeTime(x.created_at) : ''].filter(Boolean).join(', '))))), more);
  }
  function composer(kind = 'primary') {
    const ta = h('textarea', { placeholder: 'Write a comment. Type @ to mention someone.', 'aria-label': 'Write a comment' });
    ta.value = st.note || '';
    const pick = h('div', { class: 'b7p-mention', role: 'listbox', 'aria-label': 'Mention someone', hidden: true });
    let opts = [], act0 = 0, at = null;
    const people = [...new Set(team.filter(Boolean))];
    const hide = () => { pick.hidden = true; opts = []; at = null; };
    const choose = name => {
      if (!at) return;
      const caret = ta.selectionStart, ins = mentionText(name) + ' ';
      ta.value = ta.value.slice(0, at.start) + ins + ta.value.slice(caret);
      const p = at.start + ins.length;
      ta.setSelectionRange(p, p); st.note = ta.value; hide(); ta.focus();
    };
    const drawPick = () => {
      swap(pick, ...opts.map((n, i) => {
        const b = h('button', { type: 'button', role: 'option', class: i === act0 ? 'act' : '', 'aria-selected': String(i === act0) }, photoOf(n, photos, 20), n);
        b.addEventListener('pointerdown', e => { e.preventDefault(); choose(n); });
        return b;
      }));
      pick.hidden = !opts.length;
    };
    ta.addEventListener('input', () => {
      st.note = ta.value;
      at = mentionAt(ta.value, ta.selectionStart);
      opts = at ? people.filter(n => n.toLowerCase().split(/\s+/).some(w => w.startsWith(at.q))).sort((x, y) => (y.toLowerCase().startsWith(at.q) - x.toLowerCase().startsWith(at.q))).slice(0, 6) : [];
      act0 = 0; drawPick();
    });
    ta.addEventListener('keydown', e => {
      if (!pick.hidden && opts.length) {
        if (e.key === 'ArrowDown') { e.preventDefault(); act0 = (act0 + 1) % opts.length; drawPick(); return; }
        if (e.key === 'ArrowUp') { e.preventDefault(); act0 = (act0 - 1 + opts.length) % opts.length; drawPick(); return; }
        if (e.key === 'Enter' || e.key === 'Tab') { e.preventDefault(); choose(opts[act0]); return; }
        if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); hide(); return; }
      }
      if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) { e.preventDefault(); post.click(); }
    });
    ta.addEventListener('blur', () => setTimeout(hide, 120));
    const post = button('Comment', { kind, size: 'sm', onClick: async () => {
      if (post.disabled || st.posting) return;   // one comment per press, even on a double click
      const text = ta.value.trim();
      if (!text) { ta.focus(); toast('Write the comment first.'); return; }
      st.note = ''; st.feedEnd = true;
      st.posting = true;
      const r = await run(post, 'prod.comment', { id, body: text }, x => commentWords(x, text).replace('Note added', 'Comment added'));
      st.posting = false;
      if (!r) { st.note = text; paint(); }
    } });
    return h('div', { class: 'b7p-compose' }, pick, ta, h('div', { class: 'row' }, h('span', { class: 'hint' }, '@name sends them a Slack message'), h('span', { style: { flex: '1' } }), post));
  }

  /* top to bottom (PANEL_ORDER): who and what and whose turn it is, the fields, the brief, the files, comments, activity */
  function body(s) {
    const c = { ...card, ...s.card }, b = bar(s, c), own = b.strip && b.strip.querySelector('.btn.primary');   // one orange button on a card: its own, or Comment
    const parts = { head: () => [head(s, c, b.more), b.strip, offBlock(c), frameBox(s, c), changeBlock(s, c)], facts: () => fields(s, c), brief: () => [briefBlock(s, c), ai.el], files: () => adsBlock(s, c, b.see), comments: () => commentsBlock(s, own ? 'secondary' : 'primary'), activity: () => activity(s) };
    return [canWrite ? h('div', { class: 'b7p-dropnote', 'aria-hidden': 'true' }, ic('arrow-up'), h('span', null, 'Drop to upload as ', h('b', null, ''))) : null,
      h('div', { class: 'b7p-main' }, panelOrder({ canWrite }).map(k => parts[k]()),
        !canWrite ? h('p', { class: 'b7p-quiet' }, 'You can look here. Changes are made by the team.') : null)];
  }
  return sh;
}
