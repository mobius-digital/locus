/* Creative > Production for a client (a client login, the team's See as client, or ?as=client in the sample world).
   "Which of these ads are good to go?" What waits on the client, one ad at a time, with that ad's own words.
   Approve and Request changes go through prod.decide { id, file_id, ok, body }. In See as client both buttons are
   drawn but off: a team press would answer as the team and take the card off the client's list.
   No owner names, no team notes count, no team buttons. */

import { h, swap, button, statusDot, empty, toast } from '../../kit.js';
import { btn } from '../../kit/v7.js';
import { ic } from '../../kit/v7-dom.js';
import { clientLists, briefLines, adState, fileOf, reviewKind, decideBody } from './model.js';
import { safeHref } from './lib/model.js';
import { adWords, adText, sameWords } from './ad-words.js';
import { cardFor, send, why } from './reads.js';
import { picture, plural, day, said } from './sheet.js';

/** The client's data: the two lists and the sheets of the first three waiting cards a client can answer (ads to
    look at, or an idea sent with no ads yet). A card still with no files is read, skipped and not counted. */
export async function loadReview(answer, { max = 3, reads = 8 } = {}) {
  const { needs, coming } = clientLists(answer);
  const sheets = {};
  let n = 0;
  for (const need of needs.slice(0, reads)) {
    if (n >= max) break;
    try { const sh = await cardFor(need.id); if (reviewKind(need, sh)) { sheets[need.id] = sh; n++; } }
    catch { /* the list still draws */ }
  }
  return { needs, coming, sheets };
}

/* one ad's words are read once per sheet (the brief is parsed for each) */
const WORDS = new WeakMap();
function wordsOf(sh, adName, need) {
  let m = WORDS.get(sh);
  if (!m) WORDS.set(sh, m = new Map());
  if (!m.has(adName)) m.set(adName, adWords(sh, adName, need));
  return m.get(adName);
}
const answered = s => (s === 'approved' ? ' is approved.' : s === 'changes' ? ' has changes asked.' : ' needs your answer.');
/** The answer bar: one sentence and the two buttons, or, once Request changes is pressed, the question, a box for the
    answer and Send to the team. plain = nothing to say but "needs your answer" (a phone shows the buttons only, and more:
    the line over them that says what is still unread). onNext = another ad still waits, so an approved one leads there.
    all = said first once every ad has its answer. A note whose save failed is still in the box. */
function answerBar({ what, state, offWhy, plain, off, asking, approved, note, more = null, all = '', onAsk, onYes, onNo, onSend, onNext = null }) {
  if (asking) {
    const ta = h('textarea', { class: 'l7-in l7-ta', rows: '3', id: 'rv-note', disabled: off });
    ta.value = note || '';
    setTimeout(() => ta.focus(), 30);
    return h('div', { class: 'rv-bar is-ask' }, h('label', { for: 'rv-note' }, `What should change on ${what[0].toLowerCase() + what.slice(1)}?`), h('div', { class: 'l7 rv-ta' }, ta),
      btn('Cancel', { disabled: off, onClick: onNo }),
      btn('Send to the team', { kind: 'yes', disabled: off, onClick: () => { const t = ta.value.trim(); if (t) onSend(t); else ta.focus(); } }));
  }
  const no = btn('Request changes', { disabled: off, onClick: onAsk });
  const yes = !approved ? btn('Approve', { kind: 'yes', icon: 'check', disabled: off, onClick: onYes }) : onNext ? btn('Next ad to review', { kind: 'yes', onClick: onNext }) : null;
  if (offWhy) { no.title = offWhy; if (yes && !approved) yes.title = offWhy; }
  return h('div', { class: 'rv-bar' + (plain ? ' is-plain' : '') + (yes ? '' : ' is-done') }, h('p', null, all, h('b', null, what), state, offWhy ? ' ' + offWhy : ''), plain ? more : null, no, yes);
}

/** render(el, data, { canAnswer }) */
export function renderReview(el, data, { canAnswer = false, today = '' } = {}) {
  const ready = data.needs.filter(n => reviewKind(n, data.sheets[n.id]));
  const st = { card: ready[0] && ready[0].id, ad: -1, asking: false, note: '', busy: false, turned: -Infinity };
  const ask = on => { st.asking = on; st.note = ''; };
  /* On a phone the words run on under the floating buttons. The line over the buttons says what is still unread ("Read
     the text and link first") and a tap goes there; each drops off once its first line has been above the buttons.
     (228px: the tab bar, the buttons with this line, and a first line of words.) blocks: [[name, element]] */
  let eye = null;
  function unreadLine(blocks) {
    if (eye) { eye.disconnect(); eye = null; }
    if (!blocks.length || typeof IntersectionObserver !== 'function') return null;
    const left = new Map(blocks), said = h('span');
    const calm = () => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch { return false; } };
    const line = h('button', { type: 'button', class: 'rv-more', hidden: true, onClick: () => { const to = [...left.values()][0]; if (to) to.scrollIntoView({ block: 'center', behavior: calm() ? 'auto' : 'smooth' }); } }, said, ic('chevron'));
    eye = new IntersectionObserver(seen => {
      for (const e of seen) if (e.isIntersecting || e.boundingClientRect.top < 0) for (const [k, el] of left) if (el === e.target) left.delete(k);
      line.hidden = !left.size;
      if (left.size) said.textContent = `Read the ${left.has('headline') ? 'words' : [...left.keys()].join(' and ')} first`;
      else { eye.disconnect(); eye = null; }
    }, { rootMargin: '0px 0px -228px 0px' });
    for (const el of left.values()) eye.observe(el);
    return line;
  }
  const root = h('div', { class: 'rv' });
  const coming = () => (data.coming.length ? h('section', { class: 'eb' }, h('h2', null, 'Coming up'),
    h('div', { class: 'rv-coming' }, data.coming.slice(0, 8).map(c => h('div', null, h('b', null, c.num), h('span', null, c.title), h('span', { class: 'sp' }),
      statusDot(c.stage === 'Live' ? 'good' : 'quiet', c.stage || ''), c.launch ? h('span', { class: 'muted' }, (c.stage === 'Live' ? 'Since ' : 'Goes live ') + day(c.launch)) : null)))) : null);
  if (!ready.length) {
    swap(el, root);
    swap(root, empty({ title: data.needs.length ? plural(data.needs.length, 'card') + ' waiting on you' : 'Nothing is waiting on you',
      text: data.needs.length ? 'Nothing is ready to look at yet. Look again in a few minutes.' : 'When ads are ready for your yes, they show here one at a time.', icon: 'check' }), coming());
    return;
  }
  const next = ads => { const i = ads.findIndex((a, j) => j > st.ad && a.status === 'review'); return i >= 0 ? i : Math.max(0, ads.findIndex(a => a.status === 'review')); };
  /* the next ad's Approve lands where the last press was: the second half of a double press never approves an ad nobody
     has looked at */
  const toNext = ads => { st.ad = next(ads); st.turned = performance.now(); };
  const justTurned = () => performance.now() - st.turned < 600;
  async function answer(need, sh, ad, ok, note) {
    if (st.busy || !canAnswer || (ok && justTurned())) return;
    st.busy = true; st.note = note || ''; draw();
    try {
      const r = await send('prod.decide', decideBody({ id: need.id, fileId: ad ? ad.file_id : null, ok, note }));
      if (!ad) sh.idea = ok ? 'approved' : 'changes';
      else if (r && Array.isArray(r.ads) && r.ads.length) sh.ads = r.ads; else ad.status = ok ? 'approved' : 'changes';
      ask(false); if (ad) toNext(sh.ads);
      toast(said(ok ? (r && r.all_approved ? 'All approved. Thank you.' : 'Approved.') : 'Sent to the team.'), { tone: 'good' });
    } catch (e) { toast('Not saved: ' + why(e), { tone: 'bad' }); }
    st.busy = false; draw();
  }
  /* an idea sent with no ads: the brief as plain lines, one answer for the whole idea */
  function drawIdea(need, sh) {
    const off = !canAnswer || st.busy;
    const offWhy = canAnswer ? null : 'The client answers here. The team sees the buttons only.';
    const lines = briefLines(sh.brief && sh.brief.html);
    const done = answered(sh.idea);
    swap(root,
      chips(need),
      h('div', { class: 'rv-h' }, h('h2', null, (sh.card && sh.card.title) || need.title), h('p', { class: 'muted' }, 'An idea, before any ad is made. ' + (need.due ? 'Please look by ' + day(need.due) + '.' : ''))),
      h('section', { class: 'eb' }, h('h3', null, 'The idea'),
        lines.length ? h('dl', { class: 'ps-brief' }, lines.map(l => [h('dt', null, l.label || ''), h('dd', null, l.text)])) : h('p', { class: 'ps-quiet' }, sh.brief_note || 'The brief is still being written.')),
      answerBar({ what: 'The idea', state: done, offWhy, plain: !offWhy && !sh.idea, off, asking: st.asking, approved: sh.idea === 'approved', note: st.note,
        onAsk: () => { ask(true); draw(); }, onNo: () => { ask(false); draw(); }, onYes: () => answer(need, sh, null, true, ''), onSend: t => answer(need, sh, null, false, t) }),
      coming());
  }
  /* the picture opens the file itself in a new tab: full size, and a video plays (a phone shows a small one, so the words fit) */
  const big = (f, ad, pic) => { const href = safeHref(f.view || f.url); if (!href) return pic; pic.append(h('span', { class: 'rv-zoom', 'aria-hidden': 'true' }, ic('external'))); return h('a', { class: 'rv-open', href, target: '_blank', rel: 'noopener noreferrer', 'aria-label': `Open ad ${ad.ad} ${f.video ? 'and play it' : 'full size'}` }, pic); };
  const chips = need => (ready.length > 1 ? h('div', { class: 'rv-list', role: 'group', 'aria-label': 'Cards waiting on you' }, ready.map(n => h('button', { type: 'button', class: 'chip', 'aria-pressed': String(n.id === need.id),
    onClick: () => { st.card = n.id; st.ad = -1; ask(false); draw(); } }, n.title))) : null);
  function draw() {
    const need = ready.find(n => n.id === st.card) || ready[0], sh = data.sheets[need.id];
    if (reviewKind(need, sh) === 'idea') return drawIdea(need, sh);
    const ads = sh.ads;
    if (st.ad < 0 || st.ad >= ads.length) st.ad = Math.max(0, ads.findIndex(a => a.status === 'review'));
    const ad = ads[st.ad], f = fileOf(sh, ad) || {}, s = adState(ad);
    /* this ad's own words (2026-12-26): the first Headline in the brief used to show under every ad. Text is the post's
       words when the brief has them, else the smaller words on the ad. Nothing shows for a field the brief does not
       give this ad: never another ad's words (ad-words.js). */
    const w = wordsOf(sh, ad.ad, need);
    const word = (label, list, cls) => (list.length ? h('div', { class: 'rv-word' + (cls ? ' ' + cls : '') }, h('span', { class: 'ps-cap' }, label), list.map(t => h('p', null, t))) : null);
    const words = [['headline', word('Headline', w.head, 'is-head')], ['text', word('Text', adText(w))], ['link', word('Goes to', w.link)]].filter(x => x[1]);
    const waits = ads.findIndex((a, i) => i !== st.ad && a.status === 'review');
    const same = sameWords(ads.map(a => wordsOf(sh, a.ad, need)));
    const left = ads.filter(a => a.status === 'review').length;
    const off = !canAnswer || st.busy;
    const offWhy = canAnswer ? null : 'The client answers here. The team sees the buttons only.';
    swap(root,
      chips(need),
      h('div', { class: 'rv-h' }, h('h2', null, (sh.card && sh.card.title) || need.title),
        h('p', { class: 'muted' }, [plural(ads.length, 'ad') + ', ' + (left ? left + ' to go.' : 'all answered.'), need.launch ? 'Goes live ' + day(need.launch) + '.' : '', left && need.due ? 'Please look by ' + day(need.due) + (today && need.due < today ? ', now overdue.' : '.') : ''].filter(Boolean).join(' '))),
      h('div', { class: 'rv-main' },
        h('div', { class: 'rv-stage l7-well' },
          big(f, ad, picture({ src: f.thumb || (f.video ? null : f.url), art: f.art, video: !!f.video, tall: true, alt: 'Ad ' + ad.ad })),
          h('div', { class: 'rv-nav' },
            button('Back', { kind: 'ghost', size: 'sm', icon: 'chevron-left', disabled: st.ad <= 0, onClick: () => { st.ad--; ask(false); draw(); } }),
            h('span', null, `Ad ${ad.ad}, ${st.ad + 1} of ${ads.length}`),
            button('Next', { kind: 'ghost', size: 'sm', iconRight: 'chevron-right', disabled: st.ad >= ads.length - 1, onClick: () => { st.ad++; ask(false); draw(); } }))),
        h('div', { class: 'rv-side' },
          h('section', { class: 'eb rv-says', 'aria-label': 'What this ad says' },
            h('div', { class: 'rv-says-h' }, h('h3', null, 'What this ad says'), statusDot(s[0], s[1] + ((ad.version || 1) > 1 ? ', version ' + ad.version : ''))),
            words.length ? words.map(x => x[1]) : h('p', { class: 'rv-none' }, `No headline, text or link is listed for this ad yet. Approving it covers the ${f.video ? 'video' : 'picture'} only.`),
            same ? h('p', { class: 'ps-quiet' }, same) : null),
          answerBar({ what: 'Ad ' + ad.ad, state: answered(ad.status),
            offWhy, plain: !offWhy && ad.status === 'review', off, asking: st.asking, approved: ad.status === 'approved', note: st.note,
            more: unreadLine(words), all: !left && ads.length > 1 ? `All ${ads.length} ads are answered. ` : '',
            onNext: waits < 0 ? null : () => { toNext(ads); ask(false); draw(); },
            onAsk: () => { ask(true); draw(); }, onNo: () => { ask(false); draw(); }, onYes: () => answer(need, sh, ad, true, ''), onSend: t => answer(need, sh, ad, false, t) }))),
      coming());
  }
  swap(el, root);
  draw();
}
