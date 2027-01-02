/* Turn an ad on from its card (2027-01-01). A card whose ads are all loaded and off waits for exactly this (card.at_step
   step turn_on; its off list, board7-model.js offSwitches). The same door as the switch in Ads: meta.check (a dry run), then
   meta.write with the line the client reads, so it lands in the Change Log with Undo for 24 hours. The card asks first,
   because here one press starts spend: what goes on, what else goes on with it, and the client's line, word for word. A switch
   somebody turned off by hand a short while ago asks why it goes back on, as it does in Ads. Every sentence is here; the
   bodies and the checks are the Ads page's own (pages/ads/edit-model.js), read only when somebody presses.
     canSwitch(act, session)            may this person change Meta for that brand? (not a brand we keep our hands off)
     switchWords(sw)                    { btn, title, text } for one switch, in words
     turnOn(sw, { act, onDone })        -> true when it went on. onDone runs after it, and again after an Undo */
import { h, toast, confirm } from '../../kit.js';
import { field } from '../../kit/v7.js';
import { isSample } from '../../data.js';
import { can } from '../../session.js';
import { send } from './reads.js';

const KIND = { ad: 'ad', adset: 'ad set', campaign: 'campaign' };
export const canSwitch = (act, s) => can(s) && !(((s && s.brands) || []).find(b => b.id === act) || {}).handsOff;
export function switchWords(sw) {
  const kind = KIND[sw.level] || 'campaign', n = (sw.ads || []).length, name = '"' + (sw.name || kind) + '"';
  if (!sw.more) return { btn: 'Turn it on', kind, title: 'Turn this ad on?', text: name + ' starts to spend from its ad set\'s budget.' };
  return { btn: 'Turn on its ' + kind, kind, title: 'Turn on the ' + kind + '?', text: 'This turns on more than ' + (n === 1 ? 'this ad' : 'these ' + n + ' ads') + ': every ad in ' + name + ' that is switched on starts to spend.' };
}

export async function turnOn(sw, { act, onDone = async () => {} } = {}) {
  const [E, V, A] = await Promise.all([import('../ads/edit-model.js'), import('../ads/v7-model.js'), import('../ads/act.js')]);
  const bad = text => { toast(text, { tone: 'bad', ms: 8000 }); return false; };
  const line = V.clientWhy({ kind: 'resume', level: sw.level, name: sw.name });
  const check = (over = '') => E.checkEdit(send, E.statusBody(act, { level: sw.level, id: sw.object }, 'resume', line, over), { sample: isSample() });
  let plan = await check();
  const held = plan.need === 'over_pause' ? plan.held || {} : null;
  if (plan.error && !held) return bad(plan.error);
  const w = switchWords(sw);
  let again = () => {};
  const why = held && field({ label: 'Why it goes back on', hint: (held.by || 'Someone') + ' turned it off on ' + (held.day || 'a recent day') + (held.why ? ': ' + String(held.why).replace(/\.$/, '') : ', with no reason given') + '.', onInput: () => again() });
  const yes = await confirm({ title: w.title, text: w.text, yes: 'Turn it on', cls: 'c4-onq',
    lacks: why && (() => (why.value().trim().length < 4 ? 'Say why first.' : '')),
    body: (done, look) => { again = look; return h('div', { class: 'l7 c4-onb' }, h('p', null, h('span', null, 'Your client reads: '), line), why && why.el); } });
  if (!yes) return false;
  if (held) { plan = await check(why.value().trim()); if (plan.error) return bad(plan.error === 'need over_pause' ? 'Say why it goes back on.' : plan.error); }
  const r = await E.makeEdit(send, plan, line);
  if (r.error) return bad(r.error);
  await onDone();
  toast(line, { tone: 'good', ms: 12000, undo: r.writes.length ? () => A.undoWrites(act, r.writes, ok => { if (ok) onDone(); }).then(() => false) : null });
  return true;
}
