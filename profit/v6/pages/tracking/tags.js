/* Tracking > Tags: per brand a row of tag counts (standard, old tags, some tags, no tags), the Google state and the
   TikTok state. A row opens the brand: its live ads by tag state with a Check per ad (a dry run), a Check for the next
   untagged and partial ads, and Apply for the owner only after a Check of the same ads. The Learning warning is always
   on screen. Nothing applies without the owner's tap. */

import { h, swap, button, pill, empty } from '../../kit.js';
import { sheet, toast, confirm } from '../../kit/overlay.js';
import { numText } from '../../kit/number.js';
import { overviewRows, totals, adRows, resultLine, applyToast, stager, googleStager, tagsAsk, STATE_WORD, STATE_TONE, STATE_HELP, GOOGLE_WORD, GOOGLE_TONE, WARNING, RULES, TIKTOK_NOTE } from './model.js';
import { loadBrand, send } from './reads.js';
import { ask7, tiles7, brandCard, chip7 } from './parts.js';
import { can } from '../../session.js';
import { isV7 } from '../../look.js';

const num = v => (v == null ? '' : numText(v, 'count'));
const say = e => toast((e && e.message) || 'Something went wrong.', { tone: 'bad' });

export function overview(el, ctx, data) {
  const rows = overviewRows((data && data.brands) || []);
  const t = totals(rows);
  const ask = tagsAsk(t);
  const q = ask7(ask.q, ask.a), head = tiles7([
    ['Live Meta ads', num(t.live), t.unread ? `${t.unread} ${t.unread === 1 ? 'brand' : 'brands'} not read yet` : `${t.brands} brands`],
    ['Tagged', num(t.standard), 'Each sale tied to its ad'],
    ['Old tags', num(t.legacy), 'The older style, left alone'],
    ['Need tags', num(t.partial + t.untagged), `${t.untagged} with none`]]);
  if (!rows.length) return swap(el, h('div', { class: 'l7 tk7' }, q, head, empty({ title: 'No brands to show', text: 'Brands with a Meta ad account show here after the nightly tag check.', icon: 'grid' })));
  const count = (key, label) => ({ key, label, num: true, fmt: (v, r) => (r.counts ? num(r.counts[key]) : r.meta ? 'Not read yet' : 'None') });
  const table = brandCard({ rows, onRow: r => openBrand(r, ctx), phone: 2, note: `New ads get our tags at launch. ${WARNING}`,
    cols: [count('live', 'Live ads'), count('standard', 'Tagged'), count('legacy', 'Old tags'), count('partial', 'Some tags'), count('untagged', 'No tags'),
      { key: 'google', label: 'Google', fmt: v => (v ? chip7(GOOGLE_TONE[v], GOOGLE_WORD[v] || v) : 'None') },
      { key: 'tiktok', label: 'TikTok', fmt: v => (v === 'connected' ? chip7('good', 'Connected') : v ? chip7('quiet', 'Tagged by hand') : 'None') }] });
  swap(el, h('div', { class: 'l7 tk7' }, q, head, table));
}

function openBrand(r, ctx) {
  const owner = ctx && ctx.session && ctx.session.role === 'owner';
  const body = h('div', { class: 'ap-sheet' }, h('p', { class: 'ap-note' }, 'Reading the live ads...'));
  /* the new look: no Read again in the sheet; the one Refresh at the top (lx:refresh) reads this brand again live */
  const v7 = isV7();
  const onRefresh = () => load(true);
  const sh = sheet({ title: r.name, sub: 'Tracking tags', body, onClose: v7 ? () => removeEventListener('lx:refresh', onRefresh) : null });
  if (v7) addEventListener('lx:refresh', onRefresh);
  /* Check and Apply write (adtags.*, google.suffix): no button for a view only teammate (2026-12-01 recheck) */
  const may = can(ctx && ctx.session);
  const load = fresh => loadBrand(r.act, { fresh }).then(d => swap(body, ...brandBody(r, d, { owner, may, reload: () => load(true) }))).catch(e => swap(body, h('p', { class: 'ap-err' }, (e && e.message) || 'Could not read the ads.')));
  load(false);
  return sh;
}

function brandBody(r, d, { owner, may = true, reload }) {
  const meta = d.meta || {};
  const S = stager(r.act, { owner, send });
  const out = h('div', { class: 'ap-grp' });
  const list = h('div');
  const showResult = res => swap(out, h('p', { class: 'ap-where' }, resultLine(res)),
    ...((res && res.rows) || []).map(x => h('div', { class: 'ap-row' }, h('span', { class: 'ap-what' }, h('b', null, x.name), h('small', null, [x.adset, x.why].filter(Boolean).join(': '))),
      h('span', { class: 'ap-acts' }, pill(STATE_TONE[x.result] || 'quiet', STATE_WORD[x.result] || x.result)))));
  const act = async (ids, btn) => {
    try {
      if (S.step(ids) === 'apply') {
        const n = S.readyIds().length;
        if (!(await confirm({ title: `Tag ${n} live ad${n === 1 ? '' : 's'}?`, text: WARNING, yes: 'Apply tags' }))) return;
        const res = await S.apply(ids); showResult(res); const t = applyToast(res); toast(t.text, { tone: t.tone }); reload();
      } else { showResult(await S.check(ids)); }
    } catch (e) { say(e); }
    drawList(); swap(next, nextBtn());
  };
  const nextBtn = () => !may ? null : button(S.step(null) === 'apply' ? 'Apply to the ready ads' : 'Check the next 10', { kind: S.step(null) === 'apply' ? 'primary' : 'secondary', onClick: e => act(null, e.currentTarget) });
  const next = h('span', null, nextBtn());
  const drawList = () => swap(list, ...(adRows(meta).length ? adRows(meta).map(a => h('div', { class: 'ap-row' },
    h('span', { class: 'ap-what' }, h('b', null, a.name), h('small', null, a.adset)),
    h('span', { class: 'ap-acts' }, pill(a.tone, a.word),
      a.state === 'standard' || !may ? null : button(S.step([a.id]) === 'apply' ? 'Apply' : 'Check', { size: 'sm', kind: S.step([a.id]) === 'apply' ? 'primary' : 'secondary', title: STATE_HELP[a.state], onClick: e => act([a.id], e.currentTarget) })))) : [h('p', { class: 'ap-note' }, meta.connected === false ? 'No Meta ad account connected.' : 'No live ads.')]));
  drawList();
  const c = meta.counts || {};
  const g = d.google || {};
  const G = googleStager(r.act, { owner, on: !!d.google_ok, send });
  const gOut = h('p', { class: 'ap-where' });
  const gBtn = h('span');
  const drawG = () => swap(gBtn, !may ? null : button(G.step() === 'apply' ? 'Tag Google links' : 'Check Google links', { size: 'sm', kind: G.step() === 'apply' ? 'primary' : 'secondary', onClick: async () => {
    try {
      if (G.step() === 'apply' && !(await confirm({ title: 'Add our tags to every Google Ads link?', text: 'Every click on every campaign carries our tracking tags from now on. A campaign with its own tags keeps its own.', yes: 'Tag Google links' }))) return;
      const applying = G.step() === 'apply';
      const res = applying ? await G.apply() : await G.check(); swap(gOut, res.summary || (res.dry ? 'Checked.' : 'Done.'));
      if (applying) { toast('Google links tagged.', { tone: 'good' }); reload(); return; }
    } catch (e) { say(e); }
    drawG();
  } }));
  if (g.connected) drawG();
  const t = d.tiktok || {};
  return [
    h('p', { class: 'ap-warn' }, `${WARNING} ${RULES}`),
    h('p', { class: 'ap-lab' }, 'Meta'),
    h('div', { class: 'ap-acts', style: { justifyContent: 'flex-start', flexWrap: 'wrap' } }, ['standard', 'legacy', 'partial', 'untagged'].map(k => pill(STATE_TONE[k], `${num(c[k] || 0)} ${STATE_WORD[k]}`))),
    h('div', { class: 'ap-btns' }, next, isV7() ? null : button('Read again', { kind: 'ghost', onClick: reload })),
    meta.truncated ? h('p', { class: 'ap-note' }, 'This brand has more live ads than one read covers. The list shows the first ones.') : null,
    out, list,
    h('p', { class: 'ap-lab' }, 'Google'),
    h('p', { class: 'ap-where' }, g.connected === false ? 'No Google Ads account connected.' : g.error ? g.error : `${GOOGLE_WORD[g.state] || g.state}.${g.state === 'ok' ? '' : ' One account setting tags every click.'}${d.google_ok ? '' : ' Off until the owner turns it on after Radhesh confirms.'}`),
    ...(g.overrides || []).map(o => h('p', { class: 'ap-note' }, `"${o.name}" has its own link tags, which win over the account ones.`)),
    ...(g.feed || []).map(o => h('p', { class: 'ap-note' }, `"${o.name}": ${o.note}`)),
    g.connected ? h('div', { class: 'ap-btns' }, gBtn) : null, gOut,
    h('p', { class: 'ap-lab' }, 'TikTok'),
    h('p', { class: 'ap-where' }, t.connected && t.linked ? `${num(t.untagged || 0)} live ads without our tags.` : 'Not connected here. Add this to the end of each ad\'s website link:'),
    t.paste ? h('code', { class: 'ap-note', style: { overflowWrap: 'anywhere' } }, t.paste) : null,
    h('p', { class: 'ap-note' }, TIKTOK_NOTE),
  ];
}
