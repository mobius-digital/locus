/* Which Home the OWNER opens (Cole approved the look 2026-12-31; the default since 2027-01-01). The new Home, the new All
   brands and the new Today come on together. "Back to the old Home" in the page's own ⋯ turns all three off, "Try the new
   Home" on the old Home turns them back on, and the pick is remembered for that person (settings in data.js, by email, in this
   browser). ?home=old or ?home=new in the address does the same. A teammate, a client login, "See as client" and a guest keep
   the pages they have, whatever was saved or typed in the address. Pure part (homeFrom) runs in node for tests/home8.mjs. */

import { settingNow, saveSetting } from '../../data.js';
import { session, can } from '../../session.js';
import { menuItem } from '../../topbar7.js';

export const NEW_HOME_KEY = 'home_new';
/** flag: 'new' | 'old' | null (address); saved: true | false | null; owner: the signed in person is the owner.
    The owner gets the new pages until they ask for the old ones; nobody else ever does. */
export const homeFrom = (flag, saved, owner) => (owner !== true ? false : flag === 'new' ? true : flag === 'old' ? false : saved !== false);

const urlFlag = () => { try { return new URLSearchParams(location.search).get('home'); } catch { return null; } };
export const mayPickHome = (s = session()) => { try { return !!can(s, 'owner') && !s.asClient && !s.preview; } catch { return false; } };

export function newHomeOn(s = session()) {
  const owner = mayPickHome(s), flag = urlFlag();
  if (owner && (flag === 'new' || flag === 'old') && settingNow(NEW_HOME_KEY, null) !== (flag === 'new')) saveSetting(NEW_HOME_KEY, flag === 'new');
  return homeFrom(flag, settingNow(NEW_HOME_KEY, null), owner);
}
/** Turn it on or off, drop an address flag that would undo the pick, and draw again. */
export function setNewHome(on) {
  if (!mayPickHome()) return;
  saveSetting(NEW_HOME_KEY, !!on);
  try {
    const u = new URL(location.href);
    if (u.searchParams.has('home')) { u.searchParams.delete('home'); history.replaceState(history.state, '', u.toString()); }
  } catch {}
  try { location.reload(); } catch {}
}
/** The line that takes the owner back, for the page's own ⋯ menu. null for everyone else. */
export const backToOld = () => (mayPickHome() ? menuItem('Back to the old Home', 'All brands and Tasks too', { onPick: () => setNewHome(false) }) : null);
