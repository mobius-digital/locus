/* Agency > Prospects (the new look only, 2026-12-21). A sales prospect is a store that is not a client yet: Cole sends
   the Mobius Digital Shopify app's install link after the call, the store installs, the app reads every order it ever had
   (profit worker prospects.js, the hourly history read) and this page shows the team the report before the proposal.
   TEAM ONLY (Cole, 2026-12-23: "just a Mobius thing"): there is no prospect-facing page and no link to send them.

   Two views on one address (#/agency/all/prospects/index, ?p=<prospect id> for one prospect):
     list     the answer line, Add a prospect (name, store, margin -> the install link to copy), Who has the link (ready
              first; a row copies its link or opens its report), the three steps
     report   Our read (typed by us, for the team), the report (view.js), their margin (saved on the prospect), and
              Make them a client (New client in the old app with the name and store filled in; once the brand exists,
              Move the report onto it)
   Reads: profit GET /api/prospects, GET /api/prospects/report?id=. Writes: prospects.add / save / convert. */

import { h, ic } from '../../kit/v7-dom.js';
import { card, tile, btn, stateBox, skeleton7, pageAsk, field, toast7, select7, rise } from '../../kit/v7.js';
import { addStyles } from '../../kit.js';
import { isSample } from '../../data.js';
import { load } from '../../reads.js';
import { write, setWriter } from '../../write.js';
import { localDate } from '../../window.js';
import { APP_NAME } from '../../config.js';
import { reportCards, howRow, CSS as VIEW_CSS } from './view.js';
import { sampleProspects, sampleReport } from './sample.js';
import * as M from './model.js';

let TICKET = 0, OFF = null;
const errText = e => (e && (e.message || e.error)) || 'That did not go through. Try again.';
const query = () => new URLSearchParams(String(location.hash).split('?')[1] || '');
const pageHref = id => '#/agency/all/prospects/index' + (id ? '?p=' + encodeURIComponent(id) : '');

const CSS = VIEW_CSS + `
.ps{display:grid;gap:16px;min-width:0}
.ps .ps-grid{display:grid;grid-template-columns:minmax(0,7fr) minmax(0,5fr);gap:16px;align-items:start}
.ps .ps-ans{margin:-4px 0 4px;font-family:var(--display);font-size:clamp(22px,16px + 1.2vw,28px);font-weight:650;letter-spacing:-.01em;line-height:1.2;color:var(--ink);max-width:40ch;text-wrap:pretty}
.ps ::placeholder{color:var(--muted);opacity:1}
.ps .ps-hint{margin:0;padding:0 12px 14px;color:var(--muted);font-size:var(--t1);max-width:52ch}
@media(max-width:1000px){.ps .ps-grid{grid-template-columns:minmax(0,1fr)}}
.ps .ps-form{display:grid;gap:12px;padding:0 12px 12px}
.ps .ps-link{margin:0 12px 12px;padding:14px;border-radius:var(--r2);background:var(--surface-2,rgba(127,127,127,.08));display:grid;gap:10px;min-width:0}
.ps .ps-link b{font-size:var(--t1);color:var(--ink-2)}
.ps .ps-link code{font-size:13px;overflow-wrap:anywhere;color:var(--ink)}
.ps .ps-acts{display:flex;flex-wrap:wrap;gap:8px}
.ps .ps-rows{display:grid;padding:0 12px 8px}
.ps .ps-row{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:8px 16px;padding:14px 0;border-top:1px solid var(--line)}
.ps .ps-rn{display:flex;flex-wrap:wrap;align-items:center;gap:6px 10px}
.ps .ps-row:first-child{border-top:0}
.ps .ps-row b{font-weight:650;overflow-wrap:anywhere}
.ps .ps-row small{display:block;margin-top:2px;color:var(--muted);font-size:var(--t1);overflow-wrap:anywhere}
@media(max-width:560px){.ps .ps-row{grid-template-columns:minmax(0,1fr)}.ps .ps-row>.l7-btn{justify-self:start}}
.ps .ps-chip{display:inline-flex;align-items:center;gap:6px;font-size:var(--t1);font-weight:600;white-space:nowrap;padding:4px 10px;border-radius:999px;background:color-mix(in oklab,var(--ink) 7%,transparent);color:var(--ink-2)}
.ps .ps-chip i{width:8px;height:8px;border-radius:50%;background:var(--muted)}
.ps .ps-chip.good{color:var(--good)}.ps .ps-chip.good i{background:var(--good)}
.ps .ps-chip.warn i{background:var(--ink-2)}
.ps .ps-chip.bad{color:var(--bad)}.ps .ps-chip.bad i{background:var(--bad)}
.ps .ps-steps{list-style:none;margin:0;padding:0 12px 12px;display:grid;gap:12px;counter-reset:s}
.ps .ps-steps li{display:grid;grid-template-columns:28px minmax(0,1fr);gap:10px;align-items:start;color:var(--ink-2);counter-increment:s}
.ps .ps-steps li::before{content:counter(s);display:grid;place-items:center;width:28px;height:28px;border-radius:50%;background:color-mix(in oklab,var(--ember) 16%,transparent);color:var(--ink);font-weight:700;font-size:13px}
.ps .ps-back{justify-self:start;display:inline-flex;align-items:center;gap:6px;color:var(--ink-2);text-decoration:none;font-weight:600;font-size:var(--t2);padding:4px 0}
.ps .ps-back .ic{width:16px;height:16px}
.ps .ps-top{display:grid;gap:6px}
.ps .ps-top h1{font-family:var(--display);font-size:clamp(28px,22px + 1.6vw,40px);font-weight:700;letter-spacing:-.02em;line-height:1.1;margin:0}
.ps .ps-top p{color:var(--ink-2);max-width:62ch;margin:0;font-size:18px;line-height:1.45;text-wrap:pretty}
.ps .ps-top .ps-meta{color:var(--muted);font-size:var(--t1)}
.ps .ps-readrow{display:flex;flex-wrap:wrap;align-items:center;gap:8px 12px;padding:0 12px 12px}
.ps .ps-readrow small{color:var(--muted);font-size:var(--t1)}
.ps .ps-foot{padding:0 12px 12px;display:grid;gap:12px}
.ps .ps-foot p{margin:0;color:var(--ink-2);max-width:68ch}
.ps .ps-move{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
.ps .ps-move > :first-child{width:auto;flex:0 1 280px;min-width:0}
.ps .ps-move small{flex-basis:100%;color:var(--muted);font-size:var(--t1)}
`;

async function copy(text, said) {
  try { await navigator.clipboard.writeText(text); toast7({ text: said }); }
  catch { toast7({ text: 'Could not copy. Press and hold the link to copy it.', tone: 'bad' }); }
}
const chip = p => h('span', { class: 'ps-chip ' + M.stageTone(p) }, h('i', { 'aria-hidden': 'true' }), M.stageText(p));

/* the sample world keeps its writes in memory */
function sampleWriter(state) {
  return async (name, body) => {
    const today = localDate('America/Chicago');
    if (name === 'prospects.add') {
      const shop = M.shopOf(body.shop), handle = shop.replace('.myshopify.com', '');
      const p = { id: 'prospect_' + handle, name: body.name, shop, margin: M.marginOf(body.margin), status: 'open', stage: 'link', created_at: today + ' 12:00:00', install_url: 'https://admin.shopify.com/store/' + handle + '/oauth/install?client_id=sample', our_read: '' };
      state.prospects.unshift(p);
      return { ok: true, prospect: p };
    }
    const p = state.prospects.find(x => x.id === body.id);
    if (name === 'prospects.save' && p) { if (body.margin !== undefined) p.margin = M.marginOf(body.margin); if (body.our_read !== undefined) p.our_read = M.readLines(body.our_read).join('\n'); return { ok: true, prospect: p }; }
    return { ok: true };
  };
}

export default {
  title: 'Prospects',
  controls: [],
  render(el, ctx) {
    const my = ++TICKET;
    const alive = () => my === TICKET && el.isConnected;
    addStyles('prospects', CSS);
    const today = localDate('America/Chicago');
    const sample = isSample();
    const S = sample ? sampleProspects(today) : null;
    if (sample) setWriter(sampleWriter(S));
    const root = h('div', { class: 'l7 ps' });
    el.replaceChildren(root);

    const readList = async () => (sample ? { data: { prospects: S.prospects.slice() } } : load('/api/prospects', 'profit', { maxAge: 0, fresh: true }));
    const readReport = async (id, margin) => {
      if (sample) { const p = S.prospects.find(x => x.id === id); return { data: p ? { prospect: p, report: p.stage === 'link' ? { have: false, reason: 'They have the link but have not installed yet. The report fills in within a few hours of the install.' } : sampleReport(today, margin !== undefined ? margin : p.margin) } : null, error: p ? null : new Error('No such prospect.') }; }
      return load('/api/prospects/report?id=' + encodeURIComponent(id) + (margin != null ? '&margin=' + margin : ''), 'profit', { maxAge: 0, fresh: true });
    };

    /* ---------- the list ---------- */
    async function drawList(justMade) {
      ctx.setHead && ctx.setHead({ title: 'Prospects' });
      root.replaceChildren(pageAsk({ q: 'Who has the install link, and whose report is ready?' }), skeleton7('rows'));
      const r = await readList();
      if (!alive()) return;
      if (!r || !r.data) {
        root.replaceChildren(stateBox({ kind: 'error', title: 'Prospects did not load', text: errText(r && r.error), action: 'Try again', onAction: () => drawList() }));
        return;
      }
      const m = M.listModel(r.data.prospects);

      /* Add a prospect */
      const fName = field({ label: 'Brand name', placeholder: 'For example Happy Moose', required: true });
      const fShop = field({ label: 'Store address', placeholder: 'your-store.myshopify.com', hint: 'Their myshopify address. Ask on the call, or find it in their admin link.',
        validate: v => (!String(v).trim() ? 'Store address is needed.' : M.shopOf(v) ? '' : 'That does not look like a store address. It ends in .myshopify.com.') });
      const fMargin = field({ label: 'Their margin, if they told you', placeholder: 'For example 36%', hint: 'After product, shipping and fees. You can add it later.',
        validate: v => (Number.isNaN(M.marginOf(v)) ? 'Type a margin between 1% and 95%.' : '') });
      const made = h('div');
      const showLink = p => made.replaceChildren(h('div', { class: 'ps-link', role: 'status' },
        h('b', null, 'Install link for ' + p.name), h('code', null, p.install_url),
        h('div', { class: 'ps-acts' }, btn('Copy the link', { kind: 'yes', icon: 'copy', onClick: () => copy(p.install_url, 'Install link copied. Paste it into the recap email.') }))));
      if (justMade) showLink(justMade);
      const add = btn('Make the install link', { kind: justMade || m.ready ? '' : 'yes', icon: 'link', onClick: async () => {
        const okAll = [fName.check(), fShop.check(), fMargin.check()].every(Boolean);
        if (!okAll) return;
        add.disabled = true;
        try {
          const j = await write('prospects.add', { name: fName.value().trim(), shop: M.shopOf(fShop.value()), margin: fMargin.value() });
          toast7({ text: 'Added ' + j.prospect.name + '. The install link is ready to copy.' });
          drawList(j.prospect);
        } catch (e) { add.disabled = false; toast7({ text: errText(e), tone: 'bad' }); }
      } });
      const addCard = card({ title: 'Add a prospect', sub: 'Their name and store address. You get the install link for the recap email.' });
      addCard.append(h('div', { class: 'ps-form' }, fName.el, fShop.el, fMargin.el, h('div', { class: 'ps-acts' }, add)), made,
        m.rows.length ? h('p', { class: 'ps-hint' }, 'Then: they install, ' + APP_NAME + ' reads every order they ever had (no names, emails or addresses), and the report is ready within a few hours.') : null);

      /* Who has the link */
      const whoCard = card({ title: 'Who has the link' });
      whoCard.append(m.rows.length ? h('div', { class: 'ps-rows' }, m.rows.map(p => h('div', { class: 'ps-row' },
        h('div', null, h('div', { class: 'ps-rn' }, h('b', null, p.name), chip(p)), h('small', null, M.rowSub(p, today))),
        p.stage === 'link' || p.stage === 'removed'
          ? btn('Copy link', { icon: 'copy', aria: 'Copy the install link for ' + p.name, onClick: () => copy(p.install_url, 'Install link for ' + p.name + ' copied.') })
          : h('a', { class: 'l7-btn' + (p.stage === 'ready' ? ' yes' : ''), href: pageHref(p.id), 'aria-label': 'Open the report for ' + p.name }, h('span', null, p.stage === 'ready' ? 'Open the report' : 'See progress')))))
        : stateBox({ kind: 'empty', title: 'Nobody has the link yet', text: 'Add a prospect to make their install link.', compact: true }));
      const steps = card({ title: 'How it goes' });
      steps.append(h('ol', { class: 'ps-steps' },
        h('li', null, 'Call, then the recap email with the install link.'),
        h('li', null, 'They install. ' + APP_NAME + ' reads every order they ever had, with no names, emails or addresses.'),
        h('li', null, 'The report is ready within a few hours. Type our read, then the proposal call.')));
      const counts = h('p', { class: 'ps-ans' }, M.listAnswer(m));
      const left = m.rows.length ? whoCard : h('div', { style: 'display:grid;gap:16px;min-width:0' }, whoCard, steps);
      root.replaceChildren(pageAsk({ q: 'Who has the install link, and whose report is ready?' }), counts,
        rise(h('div', { class: 'ps-grid' }, left, addCard), 1));
    }

    /* ---------- one prospect ---------- */
    async function drawReport(id) {
      root.replaceChildren(h('a', { class: 'ps-back', href: pageHref(null) }, ic('chevron-left'), 'All prospects'), skeleton7('tiles'));
      const r = await readReport(id);
      if (!alive()) return;
      if (!r || !r.data) {
        root.replaceChildren(h('a', { class: 'ps-back', href: pageHref(null) }, ic('chevron-left'), 'All prospects'),
          stateBox({ kind: 'error', title: 'This prospect did not load', text: errText(r && r.error), action: 'Try again', onAction: () => drawReport(id) }));
        return;
      }
      let { prospect: p, report } = r.data;
      ctx.setHead && ctx.setHead({ title: p.name, hideTitle: true });

      /* Our read: typed by us, saved on the prospect, for the team only */
      const ta = field({ label: 'Our read', type: 'textarea', rows: 3, value: p.our_read || '', placeholder: 'Three to five plain lines, one point per line.',
        validate: v => (String(v).length > M.READ_MAX ? 'Keep it under ' + M.READ_MAX + ' characters.' : '') });
      const said = h('small', null, 'For the team. The prospect never sees this page.');
      const saveRead = btn('Save our read', { onClick: async () => {
        if (!ta.check()) return;
        saveRead.disabled = true;
        try {
          const j = await write('prospects.save', { id: p.id, our_read: ta.value() });
          p = { ...p, ...j.prospect };
          said.textContent = p.our_read ? 'Saved. For the team only.' : 'Saved empty.';
          toast7({ text: p.our_read ? 'Our read is saved.' : 'Our read is cleared.' });
        } catch (e) { toast7({ text: errText(e), tone: 'bad' }); }
        saveRead.disabled = false;
      } });
      const readNode = card({ title: 'Our read', cls: 'pv-read', sub: 'What these numbers mean for their ads: the cost per customer to aim for on Meta, whether email or reorders come first, the starting budget. Typed by us, never by the app.' });
      const editor = h('div', { class: 'pv-ed' + (p.our_read ? ' has' : '') }, ta.el, h('div', { class: 'pv-ed-foot' }, saveRead, said));
      if (p.our_read) readNode.append(editor);
      else {
        /* empty: one row, so the report is the first thing on the screen; the box opens on the button */
        const open = btn('Add our read', { icon: 'plus', onClick: () => { row.replaceWith(editor); const t = editor.querySelector('textarea'); if (t) t.focus(); } });
        const row = h('div', { class: 'ps-readrow' }, open, h('small', null, 'For the team. The prospect never sees this page.'));
        readNode.append(row);
      }

      /* their margin: saved on the prospect, the break-even card redraws */
      const fm = field({ label: 'Their margin', value: M.marginText(p.margin), placeholder: 'For example 36%', validate: v => (Number.isNaN(M.marginOf(v)) ? 'Between 1% and 95%.' : '') });
      const saveM = btn('Save', { onClick: async () => {
        if (!fm.check()) return;
        saveM.disabled = true;
        try {
          await write('prospects.save', { id: p.id, margin: fm.value() });
          toast7({ text: 'Margin saved.' });
          drawReport(p.id);
        } catch (e) { saveM.disabled = false; toast7({ text: errText(e), tone: 'bad' }); }
      } });
      const marginNode = h('div', { class: 'pv-margin' }, h('div', { class: 'pv-margin-r' }, fm.el, saveM), h('p', null, 'After product, shipping and fees. Saved on the prospect.'));

      /* Make them a client */
      const client = card({ title: 'They said yes?' });
      const foot = h('div', { class: 'ps-foot' }, h('p', null, p.status === 'client' ? 'They are a client now. This report reads from their brand.' : 'Make them a client in New client with their name and store filled in. Once their brand is in ' + APP_NAME + ', move this report onto it so their order history comes with them.'));
      if (p.status !== 'client') {
        foot.append(h('div', { class: 'ps-acts' }, h('a', { class: 'l7-btn', href: M.newClientHref(p) }, h('span', null, 'Make them a client'), ic('arrow'))));
        const brands = ((ctx.session && ctx.session.brands) || []).filter(b => b && b.id && !String(b.id).startsWith('prospect_'));
        if (brands.length) {
          let pick = null;
          const sel = select7({ label: 'Their brand in ' + APP_NAME, value: null, options: [{ value: '', label: 'Pick their brand' }, ...brands.map(b => ({ value: b.id, label: b.name || b.id }))], onChange: v => { pick = v; move.disabled = !v; } });
          const move = btn('Move the report onto it', { disabled: true, onClick: async () => {
            if (!pick) { toast7({ text: 'Pick their brand first.', tone: 'bad' }); return; }
            move.disabled = true;
            try { await write('prospects.convert', { id: p.id, act: pick }); toast7({ text: 'Moved. Their order history now sits on their brand.' }); drawReport(p.id); }
            catch (e) { move.disabled = false; toast7({ text: errText(e), tone: 'bad' }); }
          } });
          foot.append(h('div', { class: 'ps-move' }, sel.button, move));
        }
      }
      client.append(foot);

      const meta = [p.shop, p.installed_at ? 'installed ' + M.day(p.installed_at, today) : 'not installed yet', M.stageText(p)].join(', ');
      const top = h('div', { class: 'ps-top' }, h('a', { class: 'ps-back', href: pageHref(null) }, ic('chevron-left'), 'All prospects'),
        h('h1', null, p.name), h('p', null, M.reportAnswer(report)), h('p', { class: 'ps-meta' }, meta));
      root.replaceChildren(top, rise(h('div', { class: 'pv' }, ...reportCards(report, { readNode, marginNode }), client,
        report && report.have ? howRow(report) : null), 1));
    }

    const route = () => { const id = query().get('p'); if (id) drawReport(id); else drawList(); };
    if (OFF) OFF();
    const onQuery = () => { if (alive()) route(); };
    window.addEventListener('lx:query', onQuery);
    OFF = () => window.removeEventListener('lx:query', onQuery);
    route();
  },
  cleanup() { if (OFF) OFF(); OFF = null; TICKET++; },
};
