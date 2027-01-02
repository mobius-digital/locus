/* "Pick who" on a bell line (bell.js pickNext, on the panel and on Notifications): the same question as a move's, for a card
   that waits with no one on it, without opening the card. Loaded only when it is pressed.
     pickFor(cardId, { href, onOpen })  -> 'picked' the card has its name (saved, said, and an open board reads itself again)
                                           'later'  No one yet: the caller puts the line away until tomorrow
                                           null     closed with no answer, or it could not be saved (said) */
import { h, toast } from '../../kit.js';
import { whoName, session } from '../../session.js';
import { boardFor, cardFor, send, why } from './reads.js';
import { askWho, nextChoices, isIn } from './whosnext.js';

export async function pickFor(cardId, { href = '', onOpen = null } = {}) {
  try {
    const s = await cardFor(cardId), c = s && s.card;
    if (!c) throw new Error('That card is not there any more.');
    const team = s.team || (((await boardFor(c.act_id)).data) || {}).team || [], on = c.owner || c.assignee || '';
    let opened = false;
    const open = href ? h('a', { href, style: { whiteSpace: 'nowrap' }, onClick: () => { opened = true; if (onOpen) onOpen(); } }, 'Open the card') : null;
    const next = await askWho(['#' + (c.num || '') + ' ' + (c.title || '') + ' ' + isIn(c) + '. ', open], nextChoices(s.next, c.board, team, { now: on, made: c.made }),
      { none: 'Nobody is told. This line is back in your bell tomorrow.' });
    if (next === null || opened) return null;
    if (!next) return 'later';
    await send('prod.field', { id: c.id || cardId, owner: next });
    toast((next === whoName(session().me) ? 'You have' : next.split(/\s+/)[0] + ' has') + ' #' + (c.num || '') + ' now.', { tone: 'good' });
    window.dispatchEvent(new CustomEvent('lx:cards'));   // an open board shows the name
    return 'picked';
  } catch (e) { toast(why(e), { tone: 'bad' }); return null; }
}
