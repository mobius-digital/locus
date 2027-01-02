/* Paste briefs (2026-12-24, Ahsan: "take the brief from my doc and automate the uploading"; one card per person).
   Paste a brief doc (or a Google Doc link) -> the AI reads it into cards (POST /api/production/import/read, nothing made
   yet) -> check them here: brand, name, who makes it, each ad's headline; remove a wrong one -> Create all runs the same
   three writes a New brief runs (board7-model newBriefWrites), one card after another so the numbers come in order.
   Undo on the last toast deletes every card it made (archived, Undo-able, nothing destroyed). */

import { h, ic, swap, button, select, sheet, toast } from '../../kit.js';
import { send, why } from './reads.js';
import { newBriefWrites, FORMATS } from './board7-model.js';

const plural = (n, w) => n + ' ' + w + (n === 1 ? '' : 's');
const isUrl = v => /^https?:\/\/\S+$/i.test(String(v || '').trim());

/** The form one card saves as: an inspo that is not a link moves to "On it" so the New brief check never refuses it. */
export function cardForm(c = {}) {
  const ads = (c.ads || []).map(a => {
    const x = { head: a.head || '', post: a.post || '', link: a.link || '', sub: a.sub || '', cta: a.cta || '', vis: a.vis || '', els: a.els || '', inspo: a.inspo || '', owner: a.owner || '', due: a.due || '' };
    if (x.inspo && !isUrl(x.inspo)) { x.els = [x.els, 'Inspo: ' + x.inspo].filter(Boolean).join('. '); x.inspo = ''; }
    if (x.link && !isUrl(x.link)) { x.els = [x.els, 'Landing page: ' + x.link].filter(Boolean).join('. '); x.link = ''; }
    return x;
  });
  return { title: c.title || 'Brief', act: c.act || '', product: c.product || '', format: FORMATS.includes(c.format) ? c.format : 'Static', awareness: c.awareness || '', angle: c.angle || '',
    testing: c.testing || '', owner: c.owner || '', due: c.due || '', priority: c.priority || 'Medium', idea: c.idea || '', why: c.why || '', offer: c.offer || '', link: isUrl(c.link) ? c.link : '', rules: c.rules || '', ads, watch: c.watch || [] };
}
/** "7 cards: William 4, Noma 3" */
export function whoSummary(cards = []) {
  const by = new Map();
  for (const c of cards) { const k = c.owner || 'Nobody yet'; by.set(k, (by.get(k) || 0) + 1); }
  return plural(cards.length, 'card') + ': ' + [...by].map(([k, n]) => k + ' ' + n).join(', ');
}

/** openPasteBriefs({ brands: [{value,label}], act, every, team, onDone(made[]) }) */
export function openPasteBriefs({ brands = [], act = '', every = false, team = [], onDone } = {}) {
  const st = { text: '', act: every ? '' : act, cards: [], unsure: '', busy: false };
  const dlg = sheet({ title: 'Paste briefs', sub: 'Paste your brief doc or a Google Doc link. It is split into one card per concept and person. You check them before anything is made.', body: h('div'), width: 720 });
  dlg.el.classList.add('b7n-sheet', 'c4n-sheet', 'pb7-sheet');

  function step1() {
    const area = h('textarea', { rows: '14', placeholder: 'Paste the doc here: brands, concepts, who makes what, headlines, copy, Atria / Drive / inspo links. Or just a Google Doc link.', 'aria-label': 'The brief doc' });
    area.value = st.text;
    area.addEventListener('input', () => { st.text = area.value; });
    const brandSel = select({ label: 'Brand', value: st.act, options: [{ value: '', label: every ? 'Read it from the doc' : 'This brand' }, ...brands], search: brands.length > 8, onChange: v => { st.act = v; } });
    const status = h('p', { class: 'pb7-status', role: 'status' });
    const go = button('Read it', { kind: 'primary', onClick: async () => {
      if (st.busy) return;
      if (!st.text.trim()) { status.textContent = 'Paste the doc first.'; area.focus(); return; }
      st.busy = true; go.setAttribute('aria-disabled', 'true');
      status.textContent = 'Reading the doc. This takes about 20 seconds.';
      try {
        const r = await send('prod.importread', { text: st.text, act: st.act || (every ? '' : act) });
        st.cards = (r.cards || []).map(cardForm); st.unsure = r.unsure || '';
        step2();
      } catch (e) { status.textContent = why(e); }
      finally { st.busy = false; go.removeAttribute('aria-disabled'); }
    } });
    dlg.setBody(h('div', { class: 'c4n pb7' }, every ? h('label', { class: 'f' }, h('span', null, 'Brand ', h('span', { class: 'b7n-opt' }, 'optional')), brandSel.el || brandSel) : null,
      h('label', { class: 'f' }, h('span', null, 'The doc'), area), status));
    dlg.setFooter(h('div', { class: 'b7n-foot' }, button('Cancel', { onClick: () => dlg.close() }), go));
    requestAnimationFrame(() => area.focus());
  }

  function step2() {
    const list = h('div', { class: 'pb7-list' });
    const head = h('p', { class: 'pb7-sum', role: 'status' });
    const brandName = v => (brands.find(b => b.value === v) || {}).label || '';
    const draw = () => {
      head.textContent = st.cards.length ? whoSummary(st.cards) + '. Fix anything below, then Create all.' : 'No cards left. Go back to paste again.';
      swap(list, ...st.cards.map((c, i) => {
        const name = h('input', { type: 'text', value: c.title, maxlength: '300', 'aria-label': 'Card name' });
        name.addEventListener('input', () => { c.title = name.value; });
        const bSel = select({ label: 'Brand', value: c.act, options: [{ value: '', label: 'Pick the brand' }, ...brands], search: brands.length > 8, size: 'sm', onChange: v => { c.act = v; draw(); } });
        const oSel = select({ label: 'Who makes it', value: c.owner, options: [{ value: '', label: 'Nobody yet' }, ...team.map(n => ({ value: n, label: n })), ...(c.owner && !team.includes(c.owner) ? [{ value: c.owner, label: c.owner }] : [])], size: 'sm', onChange: v => { c.owner = v; draw(); } });
        const rm = h('button', { type: 'button', class: 'c4n-rm', 'aria-label': 'Remove card ' + (i + 1) }, ic('close'));
        rm.addEventListener('click', () => { st.cards.splice(i, 1); draw(); });
        const ads = h('ol', { class: 'pb7-ads' }, ...c.ads.map(a => h('li', null, h('b', null, a.head || a.vis.slice(0, 80) || 'Ad'), a.owner && a.owner !== c.owner ? h('span', { class: 'b7n-opt' }, ' · ' + a.owner) : null, a.inspo ? h('span', { class: 'b7n-opt' }, ' · inspo link') : null)));
        return h('fieldset', { class: 'c4n-ad pb7-card' + (c.act ? '' : ' bad') }, h('legend', null, (brandName(c.act) || 'No brand yet') + ' · ' + c.format + ' · ' + plural(c.ads.length, 'ad')), rm,
          h('label', { class: 'f wide' }, h('span', null, 'Name'), name), h('label', { class: 'f' }, h('span', null, 'Brand'), bSel.el || bSel), h('label', { class: 'f' }, h('span', null, 'Who makes it'), oSel.el || oSel),
          c.idea ? h('p', { class: 'wide pb7-idea' }, c.idea) : null, h('div', { class: 'wide' }, ads));
      }));
      create.textContent = 'Create ' + plural(st.cards.length, 'card');
    };
    const create = button('Create', { kind: 'primary', onClick: () => makeAll() });
    const back = button('Back', { onClick: () => step1() });
    dlg.setBody(h('div', { class: 'c4n pb7' }, head, st.unsure ? h('p', { class: 'pb7-unsure' }, ic('info'), ' ' + st.unsure) : null, list));
    dlg.setFooter(h('div', { class: 'b7n-foot' }, back, create));
    draw();

    async function makeAll() {
      if (st.busy || !st.cards.length) return;
      const missing = st.cards.findIndex(c => !c.act);
      if (missing >= 0) { head.textContent = 'Card ' + (missing + 1) + ' needs its brand.'; return; }
      st.busy = true; create.setAttribute('aria-disabled', 'true'); back.setAttribute('aria-disabled', 'true');
      const made = [], failed = [];
      for (let i = 0; i < st.cards.length; i++) {
        const f = st.cards[i];
        head.textContent = 'Making card ' + (i + 1) + ' of ' + st.cards.length + '...';
        const w = newBriefWrites(f);
        let m;
        try { m = await send('prod.create', w.create); } catch (e) { failed.push(f.title + ': ' + why(e)); continue; }
        try { await send('prod.save', w.save(m.id, m.num)); } catch (e) { failed.push('#' + m.num + ' brief: ' + why(e)); }
        const { ads: _n, ...fields } = w.field(m.id, m.num);
        try { await send('prod.field', fields); } catch (e) { failed.push('#' + m.num + ' fields: ' + why(e)); }
        made.push({ ...m, owner: f.owner, act: f.act });
      }
      st.busy = false;
      dlg.close();
      const words = made.length ? plural(made.length, 'card') + ' made in Brief (' + made.map(m => '#' + m.num).join(', ') + ').' : 'No cards were made.';
      toast(words + (failed.length ? ' Not saved: ' + failed.join('; ') : ''), { tone: failed.length ? 'bad' : 'good', ms: 12000, undo: made.length ? async () => {
        for (const m of made) { try { await send('prod.delete', { id: m.id }); } catch {} }
        toast('Removed the ' + plural(made.length, 'card') + '.', { tone: 'good' });
        if (onDone) onDone([]);
      } : null });
      if (onDone) onDone(made);
    }
  }

  step1();
  return dlg;
}

export const PASTEBRIEFS_CSS = `
:root[data-look="v7"] .pb7 textarea { width: 100%; min-height: 260px; padding: 12px; border: 1px solid var(--line-strong); border-radius: var(--r2); background: var(--surface); color: var(--ink); font: inherit; line-height: 1.5; }
:root[data-look="v7"] .pb7-status, :root[data-look="v7"] .pb7-sum { margin: 0; color: var(--ink-2); font-size: var(--t2); }
:root[data-look="v7"] .pb7-sum { color: var(--ink); font-weight: 600; }
:root[data-look="v7"] .pb7-unsure { margin: 0; padding: 12px 12px; border-radius: var(--r2); background: var(--warn-bg); color: var(--warn); font-size: var(--t2); display: flex; gap: 8px; align-items: flex-start; }
:root[data-look="v7"] .pb7-unsure .ic { width: 14px; height: 14px; flex: none; margin-top: 3px; }
:root[data-look="v7"] .pb7-list { display: grid; gap: 12px; }
:root[data-look="v7"] .pb7-card.bad { box-shadow: inset 0 0 0 1.5px var(--warn); }
:root[data-look="v7"] .pb7-idea { margin: 0; font-size: var(--t2); color: var(--ink-2); }
:root[data-look="v7"] .pb7-ads { margin: 0; padding-left: 20px; display: grid; gap: 4px; font-size: var(--t2); }
:root[data-look="v7"] .pb7-ads b { font-weight: 500; }
`;
