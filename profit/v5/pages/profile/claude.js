/* Your profile > Connect Claude (team only, 2026-12-24). A teammate links their own Claude to Locus, read only, as
   themselves: one button makes the link (shown once, with Copy), one turns it off. Making a new link turns the old one off.
   Real mode: account-health GET /api/mcp-link (is one live, made, last used; never the link itself),
   POST /api/mcp-link (make it; the link is in that one answer), POST /api/mcp-link/off (turn it off). The worker side
   is account-health/worker/src/mcptoken.js and the personal mode of mcp.js.
   Clients connect their AI under Connect your AI instead (connect-ai.js), so a client never gets this tab. */

import { h, put, card, button, empty, statusDot, toast, relativeTime, addStyles, em } from '../../kit.js';
import { APP_NAME } from '../../config.js';
import { seenAsClient, clientsOwn, staleHold, ownGet, noEmail } from './_own.js';

const CSS = `
.lx-mcl{display:grid;gap:var(--sp-6);max-width:760px}
.lx-mcl p{margin:0;color:var(--ink-2);line-height:1.55}
.lx-mcl-row{display:flex;gap:var(--sp-3);align-items:center;flex-wrap:wrap;margin-top:var(--sp-4)}
.lx-mcl code{flex:1 1 320px;min-width:0;padding:10px 12px;border-radius:var(--r-md,10px);background:var(--band);font:12.5px/1.4 ui-monospace,SFMono-Regular,Menlo,monospace;overflow-wrap:anywhere;user-select:all}
.lx-mcl-once{padding:10px 12px;border-radius:var(--r-md,10px);background:rgba(255,166,43,.14);color:var(--ink);font-size:13.5px;margin-top:var(--sp-4)}
.lx-mcl ol{margin:var(--sp-3) 0 0;padding-left:20px;color:var(--ink-2);line-height:1.6}
.lx-mcl b{color:var(--ink);font-weight:600}
`;
const day = iso => (iso ? new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '');

async function fetchAll(ctx, signal) {
  if (seenAsClient(ctx)) return { preview: true };       // the team looking as a client: no call is made
  return { status: await ownGet(ctx, '/api/mcp-link', signal) };
}

async function copy(text) {
  try { await navigator.clipboard.writeText(text); toast('Link copied'); }
  catch { toast('Could not copy. Select it and copy by hand.', { tone: 'bad' }); }
}

function draw(el, data, ctx) {
  addStyles('lx-mcl-css', CSS);
  data = data || {};
  if (seenAsClient(ctx) || ctx.isClient) return clientsOwn(el);
  if (staleHold(el, data, ctx, c => fetchAll(c), draw)) return;
  const st = data.status || {};
  if (st.no_email) return noEmail(el);
  const live = st.live || null;
  const sample = () => { if (ctx.sample) { toast('Sample numbers: nothing is saved.'); return true; } return false; };
  const reload = async () => { try { draw(el, await fetchAll(ctx), ctx); } catch {} };
  const shown = h('div');

  const make = button(live ? 'Make a new link' : 'Make my Claude link', { primary: true, onclick: async () => {
    if (sample()) return;
    make.disabled = true;
    try {
      const r = await ctx.api('/api/mcp-link', { worker: 'ah', method: 'POST', body: {} });
      /* the one time the link is on screen: kept in this box until the page is drawn again */
      put(shown, h('div', null,
        h('div', { class: 'lx-mcl-row' }, h('code', null, r.url), button('Copy', { onclick: () => copy(r.url), aria: 'Copy your Claude link' })),
        h('p', { class: 'lx-mcl-once' }, 'This is the only time the link is shown. Copy it now. It works like a password: anyone with it reads ' + APP_NAME + ' as you. Lost it? Make a new one, and the old one stops.')));
      make.disabled = false;
      toast(live ? 'New link made. The old one stopped working.' : 'Link made');
    } catch (e) { toast(e.message || 'Could not make the link.', { tone: 'bad' }); make.disabled = false; }
  } });
  const off = live ? button('Turn off', { ghost: true, onclick: async () => {
    if (sample()) return;
    try { await ctx.api('/api/mcp-link/off', { worker: 'ah', method: 'POST', body: {} }); toast('Link turned off'); reload(); }
    catch (e) { toast(e.message || 'That did not work.', { tone: 'bad' }); }
  } }) : null;

  put(el, h('div', { class: 'lx-mcl' },
    card({ title: 'Your Claude link', note: live ? null : 'None yet' },
      h('p', null, 'Ask your own Claude about your brands. It reads ', APP_NAME, ' as you, with your brands only, and ', h('b', null, 'it cannot change anything'), ': no budgets, no ads, no cards, no Slack posts.'),
      live ? h('div', { class: 'lx-mcl-row' }, statusDot('good', 'Working, starts ' + live.starts_with), h('span', { class: 'lx-foot' }, 'Made ' + day(live.created_at) + ', last used ' + (live.last_used_at ? relativeTime(live.last_used_at) : 'never'))) : null,
      h('div', { class: 'lx-mcl-row' }, make, off),
      shown),
    card({ title: 'Add it to Claude' },
      h('ol', null,
        h('li', null, 'In Claude, open ', h('b', null, 'Settings'), ', then ', h('b', null, 'Connectors'), ', and press ', h('b', null, 'Add custom connector'), '.'),
        h('li', null, 'Name it ', h('b', null, APP_NAME), ', paste your link as the server address, and press ', h('b', null, 'Add'), '. No sign in and no header are needed: the link carries it.'),
        h('li', null, 'Ask it: "What brands can you see in ' + APP_NAME + '?"')))));
}

export default {
  title: ['Connect ', em('Claude')],
  eyebrow: 'Your profile',
  ranges: false,
  load: ctx => fetchAll(ctx, ctx.signal),
  render: draw,
};
