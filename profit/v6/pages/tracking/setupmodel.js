/* Tracking > Setup (2026-12-19, Cole): per brand, every place a sale can come from, in one list: is it tracked, can
   the app set it, and the steps where a person has to. Modelled on Triple Whale's Tracking Settings (a platform, its
   state, the exact string with Copy, the steps), but one brand on one sheet instead of a picker.
   Pure: no DOM, no network, so tests/tracking-setup.mjs runs it. Reads only what the Tags and Pixel tabs already read
   (the nightly tag snapshot and the pixel list) plus the source counts (profit /api/attr/sources: joined orders in 14
   days with a tagged click from each source). A count above zero is proof; zero says "Not seen", never "not tracked",
   because a brand may simply not use that source. Platforms the app cannot read say "Not checked", never a guess. */

import { APP_NAME } from '../../config.js';

const n0 = v => (Number.isFinite(+v) ? +v : 0);
const many = (n, one, more) => n + ' ' + (n === 1 ? one : more || one + 's');

/* The tag strings a person pastes. Same keys as account-health adtags.js (lc_*) plus Triple Whale's (tw_*), so both
   keep working side by side. Macros for Snapchat, Pinterest and Bing are each platform's own documented names; none is
   checked against a live click yet, which the sheet says. */
export const PASTE = {
  tiktok: 'utm_source=tiktok&utm_medium=paid&utm_campaign=__CAMPAIGN_NAME__&utm_term=__AID_NAME__&utm_content=__CID__&lc_src=tiktok&lc_adid=__CID__&lc_asid=__AID__&lc_cid=__CAMPAIGN_ID__&tw_source=tiktok&tw_adid=__CID__',
  snapchat: 'utm_source=snapchat&utm_medium=paid&utm_content={{ad.id}}&lc_src=snapchat&lc_adid={{ad.id}}&lc_cid={{campaign.id}}&tw_source=snapchat&tw_adid={{ad.id}}',
  pinterest: 'utm_source=pinterest&utm_medium=paid&utm_content={adid}&lc_src=pinterest&lc_adid={adid}&lc_asid={adgroupid}&lc_cid={campaignid}&tw_source=pinterest&tw_adid={adid}',
  bing: 'utm_source=bing&utm_medium=cpc&utm_content={AdId}&lc_src=bing&lc_adid={AdId}&lc_asid={AdGroupId}&lc_cid={CampaignId}&tw_source=bing&tw_adid={AdId}',
  bio: '?utm_source=instagram&utm_medium=bio&lc_src=bio&lc_pl=instagram',
};
export const MACRO_NOTE = 'These tags are not checked against a real click yet. After the first ads run, the Pixel tab shows whether visits arrive with them.';

/** The groups, in the order a buyer thinks about them. */
export const GROUPS = [
  { id: 'ads', label: 'Ad platforms', keys: ['meta', 'google', 'tiktok', 'snapchat', 'pinterest', 'bing'] },
  { id: 'msg', label: 'Email and SMS', keys: ['klaviyo', 'attentive'] },
  { id: 'own', label: 'Our own links', keys: ['creator', 'bio'] },
  { id: 'store', label: 'The store', keys: ['pixel', 'amazon'] },
];
export const NAME = { meta: 'Meta', google: 'Google Ads', tiktok: 'TikTok', snapchat: 'Snapchat', pinterest: 'Pinterest', bing: 'Microsoft Ads (Bing)',
  klaviyo: 'Klaviyo', attentive: 'Attentive', creator: 'Creator links', bio: 'Bio and organic links', pixel: 'Store pixel', amazon: 'Amazon' };
/** Which source logo each row carries (sources.js ids); null = no logo. */
export const LOGO = { meta: 'meta', google: 'google', tiktok: 'tiktok', snapchat: 'snapchat', pinterest: 'pinterest', bing: 'microsoft', klaviyo: 'klaviyo', attentive: 'attentive', creator: 'link', bio: 'instagram', pixel: 'shopify', amazon: 'amazon' };

export const WORD = { yes: 'Tracked', part: 'Partly', no: 'Not tracked', wait: 'Waiting', unchecked: 'Not checked', unseen: 'Not seen', none: 'Not used', never: 'Cannot be tracked' };
export const TONE = { yes: 'good', part: 'warn', no: 'bad', wait: 'warn', unchecked: 'quiet', unseen: 'quiet', none: 'quiet', never: 'quiet' };
/** How it gets set: auto (the app does it, no button needed), button (the app does it on a press), hand (a person does it). */
export const HOW = { auto: APP_NAME + ' does this', button: APP_NAME + ' does this, one press', hand: 'A person does this', none: '' };
/* where the person does it, so the label says the place */
const HAND = { tiktok: 'You do this in TikTok', snapchat: 'You do this in Snapchat', pinterest: 'You do this in Pinterest', bing: 'You do this in Microsoft Ads',
  klaviyo: 'You do this in Klaviyo', attentive: 'You do this in Attentive', pixel: 'You do this in Shopify', bio: 'You paste it into each bio', google: 'You do this in Google Ads' };

/* The steps a person follows. Plain words, one action a line, the place named the way the platform names it. */
export const STEPS = {
  tiktok: ['In TikTok Ads Manager, open the ad and scroll to Destination.', 'Under URL parameters (or Tracking), paste the tags below at the end of the website link, starting with ? or & if the link already has some.', 'Save. Do it on new ads only: changing a live ad sends it back to learning.'],
  snapchat: ['In Snapchat Ads Manager, open the ad and find Website URL.', 'Add the tags below to the end of the link (start with ? or &).', 'Save. Do it on new ads only.'],
  pinterest: ['In Pinterest Ads Manager, open the ad (Pin) and find Destination URL.', 'Add the tags below to the end of the link (start with ? or &).', 'Save. Do it on new ads only.'],
  bing: ['In Microsoft Advertising, open Settings > Account level options > Tracking template (or Final URL suffix).', 'Paste the tags below into Final URL suffix.', 'Save. One account setting tags every ad.'],
  klaviyo: ['In Klaviyo, open Settings > UTM Tracking.', 'Turn on "Automatically add UTM parameters to links".', 'Add a custom parameter lc_src with the value klaviyo for both campaigns and flows.', 'Add a custom parameter lc_cid: campaign id for campaigns, flow id for flows.', 'Leave the Triple Whale ones (tw_source, tw_profile_id, tw_medium) as they are. Save.'],
  attentive: ['In Attentive, open Settings > Link Tracking.', 'Add a custom link parameter lc_src with the value attentive for campaigns and journeys.', 'Add a custom link parameter lc_cid with Message ID for campaigns and journeys.', 'Leave the Triple Whale ones (tw_source, tw_campaign) as they are. Save.'],
  creator: [APP_NAME + ' will add the tags to every creator link it makes, with the creator\'s handle, so each creator\'s visits and sales show on their own.', 'Nothing to do yet: this is the next build.'],
  bio: ['Copy the tags below and add them to the end of the store link in the Instagram bio.', 'For TikTok, YouTube or Linktree, use the same tags and change instagram to tiktok, youtube or linktree in both places.', 'Visits from those links then show as their own source instead of "direct".'],
  pixel: ['The store owner opens the Mobius Digital app inside Shopify and presses Turn on visit tracking.', 'Shopify asks them to allow two permissions. Once they do, ' + APP_NAME + ' switches the pixel on by itself.'],
  embed: ['In Shopify, open Online Store > Themes and press Customize on the live theme.', 'Open App embeds (the puzzle piece on the left) and switch on ' + APP_NAME + ' visit tracking.', 'Press Save, then open the store in a new window: a visit shows on the Pixel tab within a minute.'],
  amazon: ['Amazon does not allow a pixel on its pages, so no click on Amazon can be tied to an ad here. Triple Whale cannot either.', 'Amazon orders still count in sales through Shopify and Triple Whale.'],
};

/* What a source count says. k = the bucket, label = how a click from it is named, s = the brand's sources row. */
const seen = (s, k, label, extra = {}) => ({ state: 'yes', proof: `${many(n0(s[k]), 'order')} in the last ${s.days || 14} days came through a tagged ${label}.`, ...extra });
const noOrders = s => !s || !n0(s.orders);

/** One brand's rows. o = its nightly tag snapshot row (overviewRows shape), p = its pixel row (pixelRows shape),
 *  s = its sources row (profit /api/attr/sources, plus days), or null when that read failed. */
export function setupRows(o = null, p = null, s = null) {
  const rows = {};
  const c = o && o.counts;
  /* Meta: new ads get the tags at launch (Cole 12-19: new ads only, never re-tag a live ad). */
  if (!o || !o.meta) rows.meta = { state: 'none', how: 'auto', proof: 'No Meta ad account connected.' };
  else if (!c) rows.meta = { state: 'unchecked', how: 'auto', proof: 'Not read yet. The tag check runs every night.' };
  else {
    const missing = c.partial + c.untagged, tied = c.standard + c.legacy;
    rows.meta = { state: !c.live ? 'none' : missing ? 'part' : 'yes', how: 'auto',
      proof: !c.live ? 'No live ads right now.' : `${tied} of ${many(c.live, 'live ad')} carry tags${missing ? `; ${missing} older ${missing === 1 ? 'ad does' : 'ads do'} not` : ''}. Every new ad ${APP_NAME} makes gets them at launch.`,
      note: missing ? 'Older ads stay as they are: re-tagging a live ad sends its ad set back to learning.' : null };
  }
  /* Google: one account setting (the final URL suffix) tags every click. */
  const g = o && o.google;
  rows.google = !o || !g || g === 'not_connected' ? { state: 'none', how: 'button', proof: 'No Google Ads account connected.' }
    : g === 'ok' ? { state: 'yes', how: 'button', proof: `Every click carries our tags (one account setting).${o.googleOverrides ? ` ${many(o.googleOverrides, 'campaign has', 'campaigns have')} its own tags, which win.` : ''}` }
      : g === 'other' ? { state: 'part', how: 'button', proof: 'Checked last night: the account\'s tracking setting carries tags someone else set. Ours are not on it, so ' + APP_NAME + ' cannot tell which Google ad sold.', action: 'google', fix: 'Add our tags to Google links' }
        : g === 'error' ? { state: 'unchecked', how: 'button', proof: 'Could not read the Google Ads account last night.' }
          : { state: 'no', how: 'button', proof: 'Clicks carry no tags yet. One account setting fixes every campaign.', action: 'google', fix: 'Add our tags to Google links' };
  /* TikTok: connected = counted; else a paste by hand. */
  const tk = o && o.tiktok;
  const noRead = { state: 'unchecked', proof: 'No joined orders in the last 14 days to read yet.' };
  const adRow = (k, label, base) => (noOrders(s) ? { ...base, ...noRead } : n0(s[k]) ? { ...base, ...seen(s, k, label) }
    : { ...base, state: 'unseen', proof: 'No tagged ad click on an order in the last 14 days.' });
  rows.tiktok = tk === 'connected' ? { state: 'yes', how: 'auto', proof: 'Connected. New ads are checked for our tags every night.' }
    : adRow('tiktok', 'TikTok ad click', { how: 'hand', paste: PASTE.tiktok, steps: STEPS.tiktok, check: MACRO_NOTE });
  for (const k of ['snapchat', 'pinterest', 'bing']) rows[k] = adRow(k, `${NAME[k]} ad click`, { how: 'hand', paste: PASTE[k], steps: STEPS[k], check: MACRO_NOTE });
  /* Klaviyo: a saved key means the brand sends from Klaviyo, so zero tagged clicks is a real gap, not "not used". */
  const kBase = { how: 'hand', steps: STEPS.klaviyo };
  rows.klaviyo = noOrders(s) ? { ...kBase, ...noRead }
    : n0(s.klaviyo) ? { ...kBase, ...seen(s, 'klaviyo', 'Klaviyo link') }
      : s.klaviyo_connected ? { ...kBase, state: 'no', proof: 'Klaviyo is connected, but no order in the last 14 days came through a tagged Klaviyo link. Turn on UTM tracking in Klaviyo.', fix: 'Turn on UTM tracking in Klaviyo' }
        : { ...kBase, state: 'unseen', proof: 'No Klaviyo account connected to ' + APP_NAME + ' and no tagged Klaviyo click on an order in the last 14 days.' };
  const aBase = { how: 'hand', steps: STEPS.attentive };
  rows.attentive = noOrders(s) ? { ...aBase, ...noRead }
    : n0(s.attentive) ? { ...aBase, ...seen(s, 'attentive', 'Attentive link') }
      : { ...aBase, state: 'unseen', proof: 'No tagged Attentive click on an order in the last 14 days. If the brand texts through Attentive, add the link tags there.' };
  rows.creator = { state: 'unchecked', how: 'auto', proof: 'Creator links carry no ' + APP_NAME + ' tags yet, so their visits read as referral or direct. Tagging every creator link ' + APP_NAME + ' makes is the next build.', steps: STEPS.creator };
  const bBase = { how: 'hand', paste: PASTE.bio, steps: STEPS.bio };
  rows.bio = noOrders(s) ? { ...bBase, ...noRead } : n0(s.bio) ? { ...bBase, ...seen(s, 'bio', 'bio link') }
    : { ...bBase, state: 'unseen', proof: 'Bio links show as "direct" unless they carry tags. None was seen on an order in the last 14 days. ' + APP_NAME + ' gives the link; a person pastes it.' };
  /* the store pixel: the same states as the Pixel tab */
  rows.pixel = !p ? { state: 'none', how: 'button', proof: 'This brand\'s store does not have the Mobius Digital app.' }
    : p.state === 'on' ? { state: 'yes', how: 'button', proof: `On. ${n0(p.events24h).toLocaleString('en-US')} visits in the last 24 hours.${p.embedSeen ? '' : ' The theme embed is not seen yet (it adds a backup join through the cart).'}`, note: p.emailMatch ? 'Email matching is on: the same shopper on two devices joins up.' : 'Email matching is off for this store.' }
      : p.state === 'quiet' ? { state: 'part', how: 'hand', proof: 'On, but no visit arrived in 24 hours. Check the theme embed is switched on in the store.', steps: STEPS.embed, fix: 'Switch on the theme embed' }
        : p.state === 'scopes' ? { state: 'wait', how: 'hand', proof: 'Waiting on the store owner to approve two Shopify permissions in the app: web pixels and customer events.', steps: STEPS.pixel, fix: 'Store owner approves visit tracking' }
          : { state: 'no', how: 'button', proof: 'Visit tracking is off for this store.', action: 'pixel', fix: 'Turn on visit tracking' };
  rows.amazon = { state: 'never', how: 'none', proof: 'Amazon allows no pixel. Its orders still count in sales.', steps: STEPS.amazon };
  /* the one-line proof under each state on the board (the sheet says it in full) */
  const sh = { meta: c && c.live ? `${c.standard + c.legacy} of ${many(c.live, 'live ad')}` : null,
    google: g === 'ok' ? 'One account setting' : g === 'other' ? 'Someone else\'s tags' : g && g !== 'not_connected' && g !== 'error' ? 'No tags on clicks' : null,
    klaviyo: s && n0(s.orders) ? `${many(n0(s.klaviyo), 'order')} in ${s.days || 14} days` : null,
    attentive: s && n0(s.orders) ? `${many(n0(s.attentive), 'order')} in ${s.days || 14} days` : null,
    pixel: !p ? null : p.state === 'on' ? `${n0(p.events24h).toLocaleString('en-US')} visits a day` : p.state === 'quiet' ? 'No visits in a day' : p.state === 'scopes' ? 'Owner must approve' : 'Off' };
  for (const k of Object.keys(sh)) if (rows[k] && sh[k]) rows[k].short = sh[k];
  for (const k of Object.keys(rows)) Object.assign(rows[k], { key: k, name: NAME[k], logo: LOGO[k], word: WORD[rows[k].state], tone: TONE[rows[k].state], howWord: rows[k].how === 'hand' ? HAND[k] || HOW.hand : HOW[rows[k].how] || '' });
  /* Meta partly tagged is by design (older live ads are never re-tagged), so it reads calm, not as a fix. */
  if (rows.meta.state === 'part') Object.assign(rows.meta, { word: 'New ads tagged', tone: 'good', icon: 'check' });
  return GROUPS.map(g => ({ ...g, rows: g.keys.map(k => rows[k]) }));
}

/* The order fixes are named in: the store pixel first (no pixel, no join), then Google, then Klaviyo. */
export const FIX_ORDER = ['pixel', 'google', 'klaviyo'];

/** Every brand, joined from the two reads by brand id. Brands in either list show. */
export function setupBrands(overview = [], pixels = [], sources = null) {
  const byAct = new Map();
  const src = sources ? new Map((sources.brands || []).map(r => [r.act_id, { ...r, days: sources.days }])) : null;
  for (const o of overview) byAct.set(o.act, { act: o.act, name: o.name, o, p: null });
  for (const p of pixels) { const b = byAct.get(p.act) || { act: p.act, name: p.name, o: null, p: null }; b.p = p; if (!b.name) b.name = p.name; byAct.set(p.act, b); }
  return [...byAct.values()].map(b => {
    const groups = setupRows(b.o, b.p, src ? (src.get(b.act) || { orders: 0, days: sources.days }) : null);
    const all = groups.flatMap(g => g.rows);
    const pick = k => all.find(r => r.key === k);
    /* Email: whichever of Klaviyo and Attentive the brand shows using, Klaviyo when neither does. */
    const email = pick('attentive').state === 'yes' && pick('klaviyo').state !== 'yes' ? pick('attentive') : pick('klaviyo');
    const core = [pick('meta'), pick('google'), email, pick('pixel')];
    const used = core.filter(r => !['none', 'unseen', 'unchecked'].includes(r.state));
    const done = used.filter(r => r.state === 'yes' || (r.key === 'meta' && r.state === 'part')).length;
    /* A fix is something a person or the app can do now. Meta's older untagged ads are not one: they stay as they are. */
    const fixes = FIX_ORDER.map(k => all.find(r => r.key === k)).filter(r => r && r.fix);
    const todo = fixes.length;
    return { act: b.act, name: b.name || b.act, groups, core: { meta: core[0], google: core[1], email: core[2], pixel: core[3] }, fixes, done, used: used.length, todo,
      ready: used.length > 0 && done === used.length };
  }).sort((a, b) => (b.todo - a.todo) || String(a.name).localeCompare(b.name));
}

/** The page's answer: how many brands are fully tracked, how many fixes wait, and the one to do next (the brand with
 *  the most to fix, its first fix). */
export function setupAsk(brands = []) {
  const ready = brands.filter(b => b.ready).length, fixes = brands.reduce((n, b) => n + b.todo, 0);
  const first = brands.find(b => b.todo);
  const a = !brands.length ? 'No brand to set up yet.'
    : !fixes ? 'Every brand is tracked on Meta, Google, email and the store pixel wherever it uses them.'
      : `${many(fixes, 'fix waits', 'fixes wait')} across ${many(brands.filter(b => b.todo).length, 'brand')}.`;
  return { q: 'Is every place a sale can come from tracked?', a, ready, total: brands.length, fixes,
    next: first ? { act: first.act, brand: first.name, fix: first.fixes[0].fix, more: first.todo - 1 } : null };
}
