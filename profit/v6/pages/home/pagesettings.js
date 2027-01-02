/* Page settings, the first line of Home's own part of the bar's one ⋯ menu (Cole 2026-12-14: "where we choose if TikTok
   Shop and Amazon sales are included"; 2026-12-31: one ⋯ in the bar, not two). The boxes ARE the brand's setting (Brand
   settings > Goals and ad rules, mer_channels), so everyone sees the same Store MER; ticking one saves it and redraws Home.
   Clients see the boxes but cannot change them. The old Home and the new one open the same sheet. */

import { h } from '../../kit.js';
import { popover } from '../../kit/overlay.js';
import { menuItem } from '../../topbar7.js';
import { session } from '../../session.js';
import { saveMerChannels } from '../settings/reads.js';
import { MER_CHANNEL_CHOICES, merChannelsOf, merChannelsNext, merChannelsText } from '../settings/model.js';
import * as M from '../../metrics.js';

export function pageSettings(anchor, brand) {
  return menuItem('Page settings', 'Which sales count in MER, and costs', { onPick: () => {
    anchor.click();   // ⋯ closes first, then its button holds the settings
    const who = (() => { try { return session(); } catch { return {}; } })();
    const ro = who.role === 'client' || !!who.asClient;
    let cur = merChannelsOf(M.includeChannels(brand));
    const say = h('small', { class: 'hm7-pm-say', role: 'status' }, 'Counted now: ' + merChannelsText(cur) + '.');
    const line = (label, note, box) => h('label', { class: 'hm7-pm-row' }, box, h('span', null, h('b', null, label), h('small', null, note)));
    const store = h('input', { type: 'checkbox', checked: '', disabled: '', 'aria-label': 'Online store counts in MER' });
    const boxes = MER_CHANNEL_CHOICES.map(c => {
      const x = h('input', { type: 'checkbox', disabled: ro ? '' : null, 'aria-label': c.label + ' counts in MER' });
      x.checked = cur.includes(c.id);
      x.addEventListener('change', async () => {
        const next = merChannelsNext(cur, c.id, x.checked);
        x.disabled = true;
        try {
          await saveMerChannels(brand, next);
          cur = next; say.textContent = 'Counted now: ' + merChannelsText(cur) + '. Updating Home...';
          location.reload();
        } catch (e) { x.checked = !x.checked; x.disabled = false; say.textContent = 'Not saved: ' + ((e && e.message) || 'try again'); }
      });
      return line(c.label, c.note, x);
    });
    const costs = h('a', { class: 'hm7-pm-link', href: `#/brand/${encodeURIComponent(brand.slug)}/settings/index?s=costs` }, 'Edit costs');
    costs.addEventListener('click', () => pop.close(true));
    const body = h('div', { class: 'hm7-pm-list', role: 'dialog', 'aria-label': 'Page settings' },
      h('div', { class: 'hm7-pm-h' }, 'Sales that count in MER'),
      line('Online store', 'Always counts', store), ...boxes, say,
      ro ? h('small', { class: 'hm7-pm-say' }, 'The agency team sets this.') : null,
      h('div', { class: 'hm7-pm-h' }, 'Costs'), costs);
    const pop = popover(anchor, body, { placement: 'bottom-end', label: 'Page settings', sheetOnPhone: true });
  } });
}
