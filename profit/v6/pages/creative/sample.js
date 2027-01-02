/* Creative > Production, sample world only: Northlake Golf's board, four card answers, the launch world (three ad
   sets) and a writer that keeps every change in this tab. Every name here is invented; nothing is real and nothing
   is sent anywhere. Dates follow today, so Late and "Due this week" read the same on any day.
     sampleBoard(act)      GET /api/production?act=        (a client gets needs and coming, as the worker answers)
     sampleCard(id)        GET /api/production/card?id=
     sampleWrite(name, b)  write.js setWriter: move, field, decide, comment, send, share, launch.prep, preview, create,
                           and the new look's comment edit and delete, Mentions opened and Update (a new version)
                           hand in, send back and a look in Frame, and the switch that turns an ad on (sample-steps.js)
                           (a move, a call or an upload may carry `next`, who has it from there; undo: true puts both back)
     sampleMentions()      GET /api/production/mentions?act=all: the comments that @mention the sample person (Sam)
     resetSample()         a clean world (tests) */

import { localDate } from '../../window.js';
import { briefLines, lineOf } from './model.js';
import { backDay } from './waits.js';
import { STEP_SEED, stepIn, stepOn, metaAnswer, fixesOf, notesOf, backOf } from './sample-steps.js';

const NL = 'brand_northlake_golf';
const addDays = (s, n) => { const d = new Date(s + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
/** A sample time, never later than now: early in the day a comment from 9:10 would still be to come, and could not be read. */
const iso = (s, h = 16) => { const at = s + 'T' + String(h).padStart(2, '0') + ':10:00.000Z', now = new Date().toISOString(); return at < now ? at : now; };
const copy = v => JSON.parse(JSON.stringify(v));
const fail = (msg, status = 400) => Object.assign(new Error(msg), { status });

const ART = {
  bf: { kind: 'ad', text: 'Buy one belt, get one 50% off', bg: '#14261C' },
  cm: { kind: 'ad', text: 'Cyber Monday: 30% off every belt', bg: '#1B2433' },
  gift: { kind: 'ad', text: 'The gift a golfer wears', bg: '#5A2320' },
  pair: { kind: 'ad', text: 'One for you, one to give', bg: '#1B2433' },
  half: { kind: 'ad', text: 'Second belt, half price', bg: '#2A2F26' },
  green: { kind: 'tone', bg: '#DCE7DD' }, warm: { kind: 'tone', bg: '#F1E7DA' }, slate: { kind: 'tone', bg: '#E3E6EA' },
};

/* Card 483 (card v4, 2026-12-16): the brief of the real card Ahsan got stuck on, told in the sample world (Northlake
   Golf, the Ridge 02 wedge, the sample team), with drawn pictures so the review screen has something to pin notes on.
   A picture is an SVG made here: a 4:5 ad (the headline over a wedge face) or a quieter layout inspo. */
const svg = body => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 500" width="1080" height="1350">${body}</svg>`);
const wrapT = (t, n) => { const w = String(t).split(' '), out = ['']; for (const x of w) { if ((out[out.length - 1] + ' ' + x).trim().length > n) out.push(x); else out[out.length - 1] = (out[out.length - 1] + ' ' + x).trim(); } return out; };
const xml = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const lines = (t, x, y, size, n, fill, weight = 700) => wrapT(t, n).map((l, i) => `<text x="${x}" y="${y + i * size * 1.15}" font-family="Helvetica, Arial, sans-serif" font-size="${size}" font-weight="${weight}" fill="${fill}">${xml(l)}</text>`).join('');
function adPic(head, sub, cta, v = 1, shape = 'face') {
  const face = shape === 'split'
    ? `<rect x="40" y="200" width="150" height="180" rx="14" fill="#C9A44C"/><rect x="210" y="200" width="150" height="180" rx="14" fill="#8C7434"/><circle cx="285" cy="290" r="34" fill="#5E4E24"/>${lines('DAY ONE', 52, 400, 13, 40, '#E9DDB8')}${lines('ONE SEASON LATER', 222, 400, 13, 40, '#E9DDB8')}`
    : `<ellipse cx="200" cy="300" rx="120" ry="92" fill="#C9A44C"/><ellipse cx="200" cy="300" rx="54" ry="40" fill="#7E6A30"/>${[0, 1, 2, 3, 4].map(i => `<line x1="110" y1="${266 + i * 17}" x2="290" y2="${266 + i * 17}" stroke="#9B8540" stroke-width="3"/>`).join('')}${shape === 'rings' ? '<circle cx="200" cy="300" r="70" fill="none" stroke="#F26411" stroke-width="3"/><circle cx="200" cy="300" r="40" fill="none" stroke="#F26411" stroke-width="3"/>' : ''}`;
  return svg(`<rect width="400" height="500" fill="#14261C"/>${lines(head, 32, 64, 26, 24, '#F3EAD0')}${face}${lines(sub, 32, 430, 14, 46, '#B9C7BC', 500)}<rect x="32" y="452" width="${Math.min(300, 40 + cta.length * 8)}" height="30" rx="15" fill="#C9A44C"/>${lines(cta, 48, 472, 13, 60, '#14261C')}${v > 1 ? `<text x="368" y="30" font-family="Helvetica" font-size="12" fill="#B9C7BC" text-anchor="end">v${v}</text>` : ''}`);
}
function inspoPic(title, tone) {
  return svg(`<rect width="400" height="500" fill="${tone}"/><rect x="28" y="28" width="344" height="60" rx="6" fill="#00000022"/>${lines(title, 40, 66, 18, 34, '#1B1A1A')}<rect x="60" y="120" width="280" height="250" rx="12" fill="#00000018"/><circle cx="200" cy="245" r="70" fill="#00000022"/><rect x="28" y="400" width="200" height="16" rx="8" fill="#00000026"/><rect x="28" y="428" width="140" height="28" rx="14" fill="#00000030"/>${lines('Layout inspo', 40, 486, 12, 40, '#1B1A1A', 500)}`);
}
function photoPic() {
  return svg(`<rect width="400" height="500" fill="#E7E2D6"/><ellipse cx="200" cy="250" rx="150" ry="118" fill="#B9974A"/><ellipse cx="205" cy="256" rx="70" ry="54" fill="#6F5C28"/>${[0, 1, 2, 3, 4, 5].map(i => `<line x1="90" y1="${200 + i * 20}" x2="310" y2="${200 + i * 20}" stroke="#8E7A3A" stroke-width="3"/>`).join('')}${lines('Played wedge face, after one season', 28, 460, 14, 50, '#474443', 500)}`);
}
export const CARD483 = Object.freeze({
  title: 'Yes, the gold wears', product: 'Ridge 02', format: 'Static',
  idea: 'Get ahead of the most common complaint. The gold finish wears where you hit the ball and it does not change how the club plays, so we show the wear as proof you play.',
  rules: ['Follow the inspo for layout only', 'Northlake dark green and gold, not lime green', 'Real Ridge 02 photos, no AI generations'],
  angle: 'Product aware: honest objection, the gold finish wears', testing: 'New concept', priority: 'High',
  ads: [
    { head: 'Yes, the gold wears. Right where you hit it.', sub: 'Every mark is a shot that checked up.', cta: 'Start wearing yours in', inspo: 'https://frame.example.com/f/face-rings',
      vis: 'Close-up of a played Ridge 02 face with the gold worn off in the center (the grooves after a season photo).', els: 'Target rings drawn over the worn spot. Small label: "After one season".', shape: 'rings', tone: '#E8E4DC', inspoName: 'Face rings' },
    { head: 'Proof you have been hitting it pure.', sub: 'The gold wears where the ball meets the face. It does not change how it plays.', cta: 'Shop Ridge 02', inspo: 'https://frame.example.com/f/no-fear',
      vis: 'Played gold wedge mid-swing against sky and trees, wear visible on the face.', els: 'Pill: "Forged 1020, CNC-milled grooves".', shape: 'face', tone: '#DCE3EA', inspoName: 'No fear over the ball' },
    { head: 'Day one vs one season later', sub: 'Still forged. Still yours.', cta: 'Shop Ridge 02', inspo: 'https://frame.example.com/f/day-one',
      vis: 'New shiny wedge on the left, worn wedge on the right, same angle.', els: 'Two photos labelled "DAY ONE" and "ONE SEASON LATER". Line under: "The finish wears with play. The performance does not."', shape: 'split', tone: '#EDE3D3', inspoName: 'Pro spin vs Saturday' },
    { head: 'We will tell you what most brands will not: the finish wears.', sub: 'It does not change how it plays. It just shows you have been playing.', cta: 'Try it for 60 days', inspo: 'https://frame.example.com/f/spin',
      vis: 'Low angle of a played gold wedge on grass, scuffs visible.', els: 'Pill: "60 days to try it".', shape: 'face', tone: '#E3E9DF', inspoName: 'Why your wedges do not spin' },
  ],
});

const ADSETS = [
  { id: '9900101', name: '{num} | Holiday | Broad', status: 'ACTIVE', campaign: 'Sales | Testing' },
  { id: '9900102', name: 'Evergreen | Best sellers', status: 'ACTIVE', campaign: 'Sales | Evergreen' },
  { id: '9900103', name: 'Past buyers', status: 'PAUSED', campaign: 'Sales | Evergreen' },
];
const LINK = 'https://northlake.example.com/collections/holiday';

/* a real picture on one card, so the board is tried with a real <img> thumbnail (a drag that starts on it) */
const SHOT = new URL('../_sample/ads/ad-24.jpg', import.meta.url).href;
/* real product photos (the sample ads folder, 4:5) as card pictures and as the ads themselves, so the board and the review
   screen read as they do with real files. Only the ones with no name on the product: 5 6 7 9 13 14 15 16 21 22 23 24 */
const PIC = n => new URL('../_sample/ads/ad-' + String(n).padStart(2, '0') + '.jpg', import.meta.url).href;

let W = null;
function world() {
  if (W) return W;
  const t = localDate('America/Chicago');
  const d = n => addDays(t, n);
  const row = (o) => ({ act_id: NL, brand: 'Northlake Golf', type: 'meta', goes_to: '', delivered_on: null, late: false, launch_on: '', needs_client: '', approved_by: null, since: d(-10), off_on: null, versions: 0, open_notes: 0, thumb: null, ...o });
  const cards = [
    row({ id: 'card_438', num: '438', title: 'Holiday gift guide', board: 'brief', format: 'Carousel', assignee: 'Sam Rivera', due: d(3), art: ART.warm, needs_client: 'idea', client_sent_at: iso(d(-1)), client_due: d(2) }),
    row({ id: 'card_437', num: '437', title: 'Shopping photos, belts', board: 'brief', format: 'Static', assignee: '', due: d(4), unread: true }),
    row({ id: 'card_483', num: '483', title: CARD483.title, board: 'review', format: 'Static', assignee: 'Riley Chen', due: d(-12), late: true, versions: 4, thumb: adPic(CARD483.ads[0].head, CARD483.ads[0].sub, CARD483.ads[0].cta, 1, 'rings'),
      meta: { priority: 'High', angle: CARD483.angle, testing: CARD483.testing, tags: ['Ridge 02', 'Static'], watch: ['Sam Rivera', 'Jordan Lee'], result: '', learning: '', idea: CARD483.idea, rules: CARD483.rules.slice(),
        ads: CARD483.ads.map((a, i) => ({ ad: '483-' + (i + 1), head: a.head, sub: a.sub, cta: a.cta, vis: a.vis, els: a.els, inspo: a.inspo, owner: 'Riley Chen', due: d(-12) })) } }),
    row({ id: 'card_480', num: '480', title: 'Spend the difference on green fees', board: 'live', format: 'Video', assignee: 'Sam Rivera', due: '', since: d(-9), thumb: PIC(23), art: ART.green,
      meta: { priority: 'Medium', tags: ['Ridge 02', 'Video'], testing: 'New angle', result: 'Loser', learning: '0.8% CTR, 3 carts, no sales on $161. Drop the green fees angle, test price proof instead.' } }),
    row({ id: 'card_491', num: '491', title: 'Your 3-iron has not left the ground since 2019', board: 'live', format: 'Static', assignee: 'Riley Chen', due: '', since: d(-2), thumb: PIC(14), art: ART.slate,
      meta: { tags: ['Static'], testing: 'New concept', result: 'Keep running', learning: '$31 a sale against a $40 goal. Read again Friday.' } }),
    row({ id: 'card_431', num: '431', title: 'The belt that does more than a $150 one', board: 'making', format: 'Video', assignee: 'Riley Chen', due: d(2), thumb: PIC(9), art: ART.green, versions: 2,
      meta: { ads: ['More than a belt', 'The $150 one, side by side', 'Seven holes, no holes', 'What the buckle does', 'Ask the cart guy'].map((head, i) => ({ ad: '431-' + (i + 1), head, owner: 'Riley Chen', due: d(2) })) } }),
    row({ id: 'card_430', num: '430', title: 'Christmas order by ads', board: 'making', format: 'Static', assignee: 'Casey Brooks', due: d(-2), late: true, art: ART.warm, thumb: SHOT, asset_url: 'https://f.io/northlake430',
      frame_why: '2 files in "Final" stayed in Frame: the folder is not named for this card, and their names have no ad number.' }),
    row({ id: 'card_434', num: '434', title: 'Holiday sale images', board: 'review', format: 'Static', assignee: 'Casey Brooks', due: d(1), launch_on: d(3), needs_client: 'ad', client_sent_at: iso(d(-3)), client_due: d(1), versions: 4, open_notes: 2, thumb: PIC(6), art: ART.bf }),
    row({ id: 'card_435', num: '435', title: 'Holiday countdown', board: 'review', format: 'Video', assignee: 'Sam Rivera', due: d(1), versions: 2, thumb: PIC(13), art: ART.slate }),
    row({ id: 'card_424', num: '424', title: 'Cyber week statics', board: 'ready', format: 'Static', assignee: 'Jordan Lee', due: d(0), launch_on: d(0), goes_to: 'Sales | Testing, 424 Broad', versions: 3, thumb: PIC(5), art: ART.cm }),
    row({ id: 'card_426', num: '426', title: 'Gift guide stills', board: 'ready', format: 'Static', assignee: 'Jordan Lee', due: d(2), versions: 3, open_notes: 1, thumb: PIC(7), art: ART.gift }),
    row({ id: 'card_427', num: '427', title: 'Last day for ground shipping', board: 'ready', format: 'Static', assignee: 'Jordan Lee', due: d(0), launch_on: d(0), goes_to: 'Sales | Evergreen, Best sellers', versions: 1, thumb: PIC(16), art: ART.half }),
    row({ id: 'card_420', num: '420', title: 'Order by reminder', board: 'scheduled', format: 'Static', assignee: 'Jordan Lee', due: d(-1), launch_on: d(2), goes_to: 'Sales | Evergreen, Best sellers', versions: 2, thumb: PIC(14), art: ART.warm }),
    row({ id: 'card_428', num: '428', title: 'Gifting video', board: 'live', format: 'Video', assignee: 'Jordan Lee', due: '', since: d(-3), versions: 4, thumb: PIC(21), art: ART.green }),
    row({ id: 'card_373', num: '373', title: 'Lifestyle, on the course', board: 'live', format: 'Static', assignee: 'Jordan Lee', due: '', since: d(-20), thumb: PIC(13), art: ART.slate }),
    row({ id: 'card_418', num: '418', title: 'Early sale, 43 ads', board: 'off', format: 'Static', assignee: 'Jordan Lee', due: '', off_on: d(-6) }),
    /* other brands, so the Agency board (act 'all') has more than one brand */
    row({ act_id: 'brand_summit_sticks', brand: 'Summit Sticks', id: 'card_212', num: '212', title: 'Stick bundle, holiday', board: 'making', format: 'Static', assignee: 'Casey Brooks', due: d(1), thumb: PIC(23), art: ART.slate }),
    row({ act_id: 'brand_summit_sticks', brand: 'Summit Sticks', id: 'card_214', num: '214', title: 'Coach tips video', board: 'review', format: 'Video', assignee: 'Riley Chen', due: d(-1), late: true, thumb: PIC(15), art: ART.green }),
    row({ act_id: 'brand_summit_sticks', brand: 'Summit Sticks', id: 'card_209', num: '209', title: 'Gift card statics', board: 'ready', format: 'Static', assignee: 'Jordan Lee', due: d(2), launch_on: d(3), thumb: PIC(6), art: ART.gift }),
    row({ act_id: 'brand_harbor_and_pine', brand: 'Harbor & Pine', id: 'card_88', num: '88', title: 'Winter candles, UGC', board: 'brief', format: 'UGC', assignee: 'Sam Rivera', due: d(5), art: ART.warm }),
    /* one card of every content type (2026-12-19): TikTok and Google ads go Live by hand, other work goes Delivered */
    row({ id: 'card_445', num: '445', type: 'tiktok', title: 'Fit check, creator cut for TikTok', board: 'making', format: 'Video', assignee: 'Casey Brooks', due: d(2), thumb: PIC(22), versions: 2, went: true }),
    row({ id: 'card_446', num: '446', type: 'google', title: 'Holiday search ads, 15 headlines', board: 'review', format: 'Static', assignee: 'Sam Rivera', due: d(1) }),
    row({ id: 'card_447', num: '447', type: 'amazon', title: 'Cap listing photos, 7 images', board: 'ready', format: 'Static', assignee: 'Jordan Lee', due: d(-1), launch_on: d(1), goes_to: 'Amazon listing, Tour cap gray', thumb: PIC(15) }),
    row({ id: 'card_448', num: '448', type: 'organic', title: 'Instagram carousel, how the marker is made', board: 'delivered', format: 'Carousel', assignee: 'Riley Chen', due: '', delivered_on: d(-3), goes_to: 'Instagram, Tuesday post', thumb: PIC(16) }),
    row({ id: 'card_449', num: '449', type: 'oneoff', title: 'Gift guide email header', board: 'delivered', format: 'Static', assignee: 'Sam Rivera', due: '', delivered_on: d(-8), goes_to: 'Klaviyo, Dec 12 gift guide send', thumb: PIC(24) }),
    row({ act_id: 'brand_summit_sticks', brand: 'Summit Sticks', id: 'card_215', num: '215', type: 'tiktok', title: 'Coach tips, TikTok cut', board: 'live', format: 'Video', assignee: 'Riley Chen', due: '', since: d(-4), thumb: PIC(22) }),
    row({ act_id: 'brand_harbor_and_pine', brand: 'Harbor & Pine', id: 'card_90', num: '90', type: 'amazon', title: 'Candle listing, A+ content', board: 'brief', format: 'Static', assignee: 'Sam Rivera', due: d(6) }),
    row({ act_id: 'brand_harbor_and_pine', brand: 'Harbor & Pine', id: 'card_86', num: '86', title: 'Gift set carousel', board: 'live', format: 'Carousel', assignee: 'Jordan Lee', due: '', since: d(-5), thumb: PIC(24), art: ART.cm }),
  ];
  /* heads: one headline per ad under its own "434-2" heading (the text and the address stay the whole card's), so the
     client's approval screen has a card whose ads do not share a headline (2026-12-26) */
  const brief = (offer, head, text, heads = null) => ({ v: 2, format: 'Static', sizes: ['Feed 4:5', 'Story 9:16'],
    html: `<p><strong>Idea:</strong> The Ridge belt as the gift a golfer actually wears.</p><p><strong>Offer:</strong> ${offer}</p><p><strong>Must show:</strong> The real belt and buckle, the Northlake logo.</p>` +
      (head && !heads ? `<p><strong>Headline:</strong> ${head}</p>` : '') + `<p><strong>Text:</strong> ${text}</p><p><strong>Goes to:</strong> northlake.example.com/collections/holiday</p>` +
      (heads || []).map(([ad, words]) => `<h3>${ad}</h3><p><strong>Headline:</strong> ${words}</p>`).join('') });
  /* every version of each ad (the newest is the one the ad points at), so the card shows its version history.
     art is the words of every ad, or a list with one per ad; pics is the photo of each ad, then those of the versions before */
  const shot = n => (n ? { view: PIC(n), thumb: PIC(n) } : { thumb: null });
  const files = (num, n, art, by, vers = {}, pics = []) => Array.from({ length: n }, (_, i) => {
    const ad = num + '-' + (i + 1), v = vers[i + 1] || 1;
    return Array.from({ length: v }, (_, k) => ({ id: `f${num}_${i + 1}_${k + 1}`, kind: 'version', ad, version: k + 1, name: `Northlake_${ad}_4x5_v${k + 1}.jpg`, mime: 'image/jpeg', size: 268000,
      by: k + 1 < v ? 'Riley Chen' : by, created_at: iso(d(-2 - 2 * (v - k - 1))), px: '1080 x 1350', art: Array.isArray(art) ? art[i] : art, url: null, ...shot(pics[k + 1 < v ? n + k : i]), video: false }));
  }).flat();
  const ads = (num, n, status, by, vers = {}) => Array.from({ length: n }, (_, i) => {
    const v = vers[i + 1] || 1, s = typeof status === 'function' ? status(i + 1) : status;
    return { ad: num + '-' + (i + 1), file_id: `f${num}_${i + 1}_${v}`, status: s, version: v, versions: v, by: s === 'review' ? null : by, open: 0 };
  });
  const sheets = {
    card_434: { brief: brief('Buy one belt, get one 50% off. Ends Sunday.', 'Buy one belt, get one 50% off', 'Holiday at Northlake: buy one Ridge belt, get the second half price.',
        [['434-1', ART.bf.text], ['434-2', ART.gift.text], ['434-3', ART.pair.text], ['434-4', ART.half.text]]),
      files: files('434', 4, [ART.bf, ART.gift, ART.pair, ART.half], 'Casey Brooks', { 1: 2 }, [6, 16, 21, 24, 9]), ads: ads('434', 4, i => (i === 1 ? 'approved' : i === 4 ? 'changes' : 'review'), 'Avery', { 1: 2 }),
      comments: [
        { id: 'n1', who: 'Avery', kind: 'change_request', body: 'Make the buckle bigger and move the price up.', file_id: 'f434_4_1', created_at: iso(d(-2), 15), parent_id: null, fixed: false },
        { id: 'n2', who: 'Casey Brooks', kind: 'comment', body: 'Sent to the client for a yes.', created_at: iso(d(-3), 17), parent_id: null },
        { id: 'n4', who: 'Casey Brooks', kind: 'reply', body: 'On it. @Avery new version by tomorrow.', created_at: iso(d(-2), 16), parent_id: 'n1' },
        { id: 'n5', who: 'Avery', kind: 'comment', body: '@Sam can you check the buckle on 434-4 before it goes back to the client?', created_at: iso(d(-1), 11), parent_id: null },
        { id: 'n8', who: 'Sam Rivera', kind: 'comment', body: 'The client wants the price bigger on all four. @Casey can you do that today?', created_at: iso(d(-1), 15), edited_at: iso(d(-1), 16), parent_id: null },
      ] },
    card_483: (() => {
      const files = CARD483.ads.map((a, i) => ({ id: 'f483_' + (i + 1) + '_1', kind: 'version', ad: '483-' + (i + 1), version: 1, name: `Northlake_483-${i + 1}_4x5_v1.png`, mime: 'image/svg+xml', size: 240000,
        by: 'Riley Chen', created_at: iso(d(-2), 15), px: '1080 x 1350', url: adPic(a.head, a.sub, a.cta, 1, a.shape), view: adPic(a.head, a.sub, a.cta, 1, a.shape), thumb: adPic(a.head, a.sub, a.cta, 1, a.shape), video: false }))
        .concat(CARD483.ads.map((a, i) => ({ id: 'i483_' + (i + 1), kind: 'insp', ad: '483-' + (i + 1), version: null, name: a.inspoName, mime: 'image/svg+xml', size: 90000, by: 'Sam Rivera', created_at: iso(d(-13), 10),
          url: inspoPic(a.inspoName, a.tone), view: inspoPic(a.inspoName, a.tone), thumb: inspoPic(a.inspoName, a.tone), video: false })))
        .concat([{ id: 'p483_1', kind: 'insp', ad: '', version: null, name: 'Played wedge face.png', mime: 'image/svg+xml', size: 120000, by: 'Riley Chen', created_at: iso(d(0), 9), url: photoPic(), view: photoPic(), thumb: photoPic(), video: false }]);
      const html = CARD483.ads.reduce((h, a, i) => h + `<h3>483-${i + 1}</h3><p><strong>Headline:</strong> ${a.head}</p><p><strong>Text:</strong> ${a.sub}</p><p><strong>Button:</strong> ${a.cta}</p>`,
        `<p><strong>Idea:</strong> ${CARD483.idea}</p><h3>Rules</h3><ul>${CARD483.rules.map(r => `<li>${r}</li>`).join('')}</ul>`);
      return { brief: { v: 2, format: 'Static', sizes: ['Feed 4:5'], html }, files,
        ads: CARD483.ads.map((a, i) => ({ ad: '483-' + (i + 1), file_id: 'f483_' + (i + 1) + '_1', status: 'review', version: 1, versions: 1, by: null, open: 0 })),
        comments: [
          { id: 'n483a', who: 'Riley Chen', kind: 'system', body: 'Uploaded 4 ads.', created_at: iso(d(-2), 15), parent_id: null },
          { id: 'n483b', who: 'Riley Chen', kind: 'system', body: 'Added a reference: Played wedge face.', created_at: iso(d(0), 9), parent_id: null },
          { id: 'n483c', who: 'Riley Chen', kind: 'comment', body: '@Sam all four are up. The played face photo is in Inspo and photos if you want it on Ad 1 instead.', created_at: iso(d(0), 9), parent_id: null },
        ] };
    })(),
    card_438: { brief: { v: 2, format: 'Carousel', sizes: ['Feed 4:5'], html: '<p><strong>Idea:</strong> Five gifts under $60 for the golfer who has everything, one per card.</p><p><strong>Offer:</strong> Free gift wrap on every order this week.</p><p><strong>Must show:</strong> The Ridge belt, the ball marker set, the travel kit.</p>' },
      files: [], ads: [], comments: [] },
    card_435: { brief: { ...brief('Holiday countdown, three days left.', 'Three days left', 'The Ridge belt sale ends Sunday.'), format: 'Video', sizes: ['Story 9:16'] },
      files: files('435', 1, ART.slate, 'Sam Rivera', { 1: 2 }, [13, 14]).map(f => ({ ...f, video: true, name: `Northlake_435-1_9x16_v${f.version}.mp4`, mime: 'video/mp4', px: '1080 x 1920' })), ads: ads('435', 1, 'review', 'Sam Rivera', { 1: 2 }),
      comments: [{ id: 'n7', who: 'Riley Chen', kind: 'comment', body: 'Cut the intro to two seconds. @Sam does that work for the client?', created_at: iso(d(-3), 14), parent_id: null }] },
    card_431: { brief: { ...brief('None. Full price, no code.', '', 'The Ridge belt does the work of a $150 one.'), format: 'Video' }, files: files('431', 2, ART.green, 'Riley Chen', {}, [9, 5]).map(f => ({ ...f, video: true, name: `Northlake_${f.ad}_9x16_v1.mp4`, mime: 'video/mp4', px: '1080 x 1920' })), ads: ads('431', 2, 'review', ''),
      comments: [{ id: 'placed:f431_2_1', who: 'Riley Chen', kind: 'comment', body: 'Belt cut B.mp4 came in as a new ad, 431-2.', created_at: iso(d(-2), 17), parent_id: null }] },
    card_430: { brief: brief('Free shipping through the 17th.', 'Order by the 17th', 'Order by the 17th and it is under the tree.'), files: [], ads: [], comments: [] },
    card_445: { brief: { ...brief('None.', 'The fit check', 'The cap with everything in the closet.'), format: 'Video', sizes: ['Story 9:16'] },
      files: files('445', 2, ART.slate, 'Casey Brooks, from Frame', {}, [22, 15]).map(f => ({ ...f, video: true, name: `Northlake_${f.ad}_9x16_v1.mp4`, mime: 'video/mp4', px: '1080 x 1920', created_at: iso(d(-6), 15) })), ads: ads('445', 2, i => (i === 1 ? 'approved' : 'changes'), 'Sam Rivera'),
      comments: [{ id: 'n445', who: 'Sam Rivera', kind: 'change_request', body: 'Changes on 445-2: (1) The cap in the first two seconds is last year\u2019s. Use the gray one. (2) Cut the closet shot to one second. (3) The price at the end is $34, not $38.', file_id: 'f445_2_1', created_at: iso(d(-5), 18), parent_id: null, fixed: false },
        ...['The cap in the first two seconds is last year\u2019s. Use the gray one.', 'Cut the closet shot to one second.', 'The price at the end is $34, not $38.'].map((body, i) => ({ id: 'n445p' + (i + 1), who: 'Sam Rivera', kind: 'note', body, file_id: 'f445_2_1', shape: { tool: 'pin', color: 'coral', x: [0.5, 0.3, 0.6][i], y: [0.2, 0.55, 0.85][i] }, created_at: iso(d(-5), 17), parent_id: null, fixed: false })),
        { id: 'back:445', who: 'Sam Rivera', kind: 'system', body: 'Sent it back to Making.', created_at: iso(d(-5), 18), parent_id: null }] },
    card_427: { brief: brief('Ground shipping ends tonight.', 'Last day for ground shipping', 'Order today and it is there in time.'), files: files('427', 1, ART.half, 'Riley Chen', {}, [16]), ads: ads('427', 1, 'approved', 'Avery'), comments: [] },
    card_420: { brief: brief('Order by the 17th.', 'Order by the 17th', 'It gets there in time.'), files: files('420', 2, ART.warm, 'Riley Chen', {}, [14, 9]), ads: ads('420', 2, 'approved', 'Avery'), comments: [] },
    card_428: { brief: { ...brief('Free gift wrap.', 'Wrapped and ready', 'We wrap it, you take the credit.'), format: 'Video' }, files: files('428', 4, ART.green, 'Riley Chen', {}, [21, 15, 6, 23]), ads: ads('428', 4, 'approved', 'Avery'), comments: [] },
    card_86: { brief: { ...brief('The winter set, $48.', 'Three candles, one box', 'Harbor & Pine winter set.'), format: 'Carousel' }, files: files('86', 1, ART.cm, 'Riley Chen', {}, [24]), ads: ads('86', 1, 'approved', 'Avery'), comments: [] },
    card_424: { brief: brief('30% off every belt, Cyber week only.', 'Cyber week: 30% off every belt', 'Every Northlake belt is 30% off until Friday.'),
      files: files('424', 3, ART.cm, 'Jordan Lee', {}, [5, 13, 14]), ads: ads('424', 3, 'approved', 'Avery'), comments: [] },
    card_426: { brief: brief('Free gift wrap on every belt.', 'Free gift wrap on every belt', 'Free gift wrap on every Ridge belt, this week only.'),
      files: files('426', 3, ART.gift, 'Jordan Lee', {}, [7, 23, 16]), ads: ads('426', 3, 'approved', 'Avery'),
      comments: [{ id: 'n3', who: 'Jordan Lee', kind: 'comment', body: 'Ad 426-3 is a test with its own headline, still to write.', created_at: iso(d(-1), 14), parent_id: null },
        { id: 'n6', who: 'Jordan Lee', kind: 'comment', body: '@Sam the 426-3 headline is yours. Something about free gift wrap?', created_at: iso(d(-1), 18), parent_id: null }] },
  };
  /* 426-3 has its own heading in the brief with no headline: it is approved but cannot be loaded */
  const held = { card_426: { '426-3': ['headline'] } };
  /* what is in Meta already, switched off: an ad's own switch, or the ad set two of them share */
  const inMeta = (num, i, o = {}) => ({ file_id: `f${num}_${i}_1`, ad_id: '99' + num + '0' + i, name: `${num}-${i} | Still`, level: 'ad', object: '99' + num + '0' + i, on: `${num}-${i} | Still`, off: true, ...o });
  const shared = { level: 'adset', object: '9900103', on: 'Past buyers' };
  const meta = { card_427: [inMeta('427', 1)], card_420: [inMeta('420', 1), inMeta('420', 2)], card_86: [inMeta('86', 1, { off: false, rejected: true })],
    card_428: [inMeta('428', 1, { off: false }), inMeta('428', 2, { held: { by: 'Jordan Lee', day: 'Monday', why: 'The gift wrap line was wrong' } }), inMeta('428', 3, shared), inMeta('428', 4, shared)] };
  W = { today: t, cards, sheets, held, loaded: {}, made: 0, seen: iso(d(-2), 12), meta, steps: {}, seed: STEP_SEED(d, iso), by: '', back: { card_445: { by: 'Sam Rivera', at: iso(d(-5), 18), why: 'Keep the rest of the cut as it is.' } } };
  W.cards.forEach(c => stepIn(W, c));
  return W;
}
/** A clean world (tests). */
export function resetSample() { W = null; }

const cardRow = id => world().cards.find(c => c.id === id) || null;
/* Who's next (the worker's whosnext.js): who was picked last per brand and step, only for the order of the list */
const TEAM = ['Sam Rivera', 'Riley Chen', 'Casey Brooks', 'Jordan Lee', 'Avery'];
const PICKED = [{ act: NL, step: 'making', card: 'card_431', person: 'Riley Chen' }, { act: NL, step: 'review', card: 'card_434', person: 'Casey Brooks' }, { act: NL, step: 'ready', card: 'card_424', person: 'Jordan Lee' }];
const picks = () => (world().picks = world().picks || copy(PICKED));
const pickInfo = act => ({ last: Object.fromEntries(picks().filter(p => p.act === act).map(p => [p.step, p.person])), named: {}, off: [] });
const nextOf = v => { if (v == null) return undefined; const n = String(v).trim(); if (n && !TEAM.includes(n)) throw fail('Pick somebody on the team, or No one yet.'); return n; };
/* the column and the name, one change; an Undo puts back what the press kept (the worker's last_hand, never sent to a
   page), and is refused once the card moved on */
function goTo(c, to, next, undo = false, by = ME, why = '') {
  world().by = by; c.unread = false;   // somebody did something: what it waits for is worked out again
  const from = c.board, hands = world().hands = world().hands || {}, h = hands[c.id];
  if (undo) {
    if (!h || h.from !== to || h.to !== from || (h.next !== undefined && h.next !== c.assignee)) throw fail((h && h.by !== ME ? h.by.split(' ')[0] + ' moved this card after you' : 'This card has changed since') + ', so nothing was put back.', 409);
    next = h.next === undefined ? undefined : h.had; delete hands[c.id];
    if (h.due !== undefined) Object.assign(c, { due: h.due, due_auto: h.due_auto || '' });
    if (h.back) world().back[c.id] = h.back; else delete world().back[c.id];
    if (h.client) Object.assign(c, h.client);   // it waits for the client again, if the press took it from them
    if (h.step) world().steps[c.id] = h.step;   // since when it waited, and who did the one before, as they were (cardstep.js)
  } else if (from !== to) hands[c.id] = { from, to, had: c.assignee || '', next, by, due: c.due, due_auto: c.due_auto, back: world().back[c.id] || null, step: world().steps[c.id] && { ...world().steps[c.id] }, client: c.needs_client ? { needs_client: c.needs_client, client_sent_at: c.client_sent_at, client_due: c.client_due } : null };
  c.board = to;
  if (!undo && to === 'making' && !['brief', 'making'].includes(from)) c.went = true;   // it went back once: owed
  if (!undo && ['making', 'brief'].includes(to) && !['brief', 'making'].includes(from)) world().back[c.id] = { by, at: new Date().toISOString(), why };
  if (next !== undefined) c.assignee = next;
  const w = world();
  /* moved on with no one picked: the mover's bell keeps a line until somebody is (the worker's pickLine) */
  w.unpicked = (w.unpicked || []).filter(x => x !== c.id).concat(next === '' && !undo ? [c.id] : []);
  if (undo) w.picks = picks().filter(p => !(p.card === c.id && p.step === from));
  else if (next) { w.picks = picks().filter(p => !(p.card === c.id && p.step === to)); w.picks.push({ act: c.act_id, step: to, card: c.id, person: next }); c.given = next !== ME; }
}
const madeBy = id => (((world().sheets[id] || {}).files || []).filter(f => f.kind === 'version').pop() || {}).by || '';
function sheetOf(id) {
  const c = cardRow(id);
  if (!c) return null;
  const s = world().sheets[id];
  const card = { ...copy(c), owner: c.assignee || '', share: null, brief_url: null, meta: metaFull(c.meta), made: madeBy(id), ...owed(c), fixes_left: fixesOf(world(), c), fix_notes: notesOf(world(), c), sent_back: backOf(world(), c), frame_why: c.frame_why || '', asset_url: c.asset_url || '', at_step: stepOn(world(), c) }, next = pickInfo(c.act_id);
  if (!s) return { card, brief: { html: '', format: c.format, blank: true }, files: [], comments: [], ads: [], thin: true, next };
  const out = copy(s);
  out.comments = out.comments.map(mark);
  return { card, ...out, next };
}
/* the sample person is Sam Rivera (pages/_sample/me.json): their own comments carry Edit and Delete, as the worker's do */
const ME = 'Sam Rivera';
const FIXED = ['approval', 'change_request', 'reopen', 'system'];
const mark = x => { const mine = x.who === ME && !x.deleted; return { ...x, mine, can_edit: mine && !FIXED.includes(x.kind), can_delete: mine && !FIXED.includes(x.kind) }; };

/** GET /api/production/mentions?act=all in the sample world: the comments that @mention Sam, newest first. */
export function sampleMentions() {
  const w = world();
  const out = [];
  for (const [id, s] of Object.entries(w.sheets)) {
    const c = cardRow(id);
    if (!c) continue;
    for (const x of s.comments) {
      if (x.who === ME || x.deleted || !/@sam\b/i.test(x.body || '')) continue;
      out.push({ id: x.id, card_id: id, act_id: c.act_id, brand: c.brand, num: c.num, title: c.title, who: x.who, body: x.body, kind: x.kind, file_id: x.file_id || null, parent_id: x.parent_id || null,
        created_at: x.created_at, edited: !!x.edited_at, unread: !w.seen || x.created_at > w.seen });
    }
  }
  out.sort((a, b) => String(b.created_at).localeCompare(String(a.created_at)));
  return copy({ person: 'Sam', mentions: out, unread: out.filter(m => m.unread).length, seen_at: w.seen, sample: true });
}
/* Team alerts (2026-12-07, the shape in prod-api.md as the backend pass documents it): a card given to me, changes
   asked on a card I own, a client answer. Built from the sample cards. */
export function sampleAlerts() {
  const w = world();
  const row = (kind, id, by, text, ago) => { const c = cardRow(id); return c ? { id: 'al_' + kind + '_' + id, kind, card_id: id, act_id: c.act_id, brand: c.brand, num: c.num, title: c.title, by, text, at: new Date(Date.now() - ago * 60e3).toISOString(), read: (w.alertsSeenIds || []).includes(id) } : null; };
  const out = [
    row('changes', 'card_434', 'Casey Brooks', 'asked for changes', 25),
    row('assigned', 'card_437', 'Riley Chen', 'gave you this card', 140),
    ...(w.unpicked || []).map(id => ({ ...row('pick', id, '', 'needs its next person', 0), read: false })),
  ].filter(Boolean);
  return copy({ alerts: out, unread: out.filter(a => !a.read).length, sample: true });
}
/* the server's rule after a call (prodwork.js decide): the card goes once, with the last answer. Every ad approved = Ready; no
   ad waits any more and one needs changes = Making; in Making, the last missing fix that is not needed after all = review.
   `missing` = a fix was missing before the call */
function settle(id, next, missing = false) {
  const c = cardRow(id), s = world().sheets[id];
  if (!c || !s) return false;
  const is = st => s.ads.some(a => (a.status || 'review') === st), all = s.ads.length > 0 && !is('review') && !is('changes');
  if (all && ['making', 'review'].includes(c.board)) { goTo(c, 'ready', next); Object.assign(c, { approved_by: 'Sam Rivera', needs_client: '', late: false }); }
  else if (c.board === 'making') { if (missing && !is('changes') && !owed(c).few) goTo(c, 'review', next); }
  else if (!is('review') && is('changes')) { goTo(c, 'making', next); Object.assign(c, { approved_by: '', needs_client: '' }); }
  return all;
}
/* fewer ads in than the card plans, until it went back once (the worker's stillOwed) */
function owed(c) {
  const ads_planned = metaFull(c.meta).ads.length, ads_in = ((world().sheets[c.id] || {}).ads || []).length;
  return { ads_in, ads_planned, few: ads_in < ads_planned && !c.went };
}

/* card v4: the card's own fields, every key present (the worker's cardMeta) */
const META_KEYS = ['priority', 'angle', 'testing', 'tags', 'watch', 'result', 'learning', 'idea', 'rules', 'ads'];
const metaFull = m => Object.fromEntries(META_KEYS.map(k => [k, m && m[k] != null ? copy(m[k]) : (['tags', 'watch', 'rules', 'ads'].includes(k) ? [] : '')]));
/* the board's few card fields (the worker's boardMeta) */
const boardRow = c => { const m = metaFull(c.meta); const { meta, unread, went, frame_why, asset_url, ...rest } = c, step = stepIn(world(), c); return { ...rest, ads_in: owed(c).ads_in, revisions: fixesOf(world(), c), fix_notes: notesOf(world(), c), ads_wait: ((world().sheets[c.id] || {}).ads || []).filter(a => (a.status || 'review') === 'review').length,
  ...(frame_why && step && ['make', 'fix'].includes(step.step) ? { frame_why } : {}), ...(step === undefined ? {} : { at_step: step }), priority: m.priority, tags: m.tags, watch: m.watch, outcome: m.result, learning: m.learning, ads_planned: m.ads.length, made: madeBy(c.id) }; };
/** GET /api/production?act= in the sample world. A client gets only its two lists, as the worker answers. */
export function sampleBoard(act, { client = false } = {}) {
  const w = world();
  const cards = w.cards.filter(c => act === 'all' || c.act_id === act);
  if (!client) return copy({ cards: cards.map(boardRow), today: w.today, synced_at: new Date(Date.now() - 4 * 60e3).toISOString(), team: TEAM, next: Object.fromEntries([...new Set(cards.map(c => c.act_id))].map(a => [a, pickInfo(a)])) });
  const pick = c => ({ id: c.id, num: c.num, title: c.title, format: c.format, thumb: c.thumb, art: c.art, launch_on: c.launch_on });
  return copy({ client: true, today: w.today,
    needs: cards.filter(c => c.needs_client && c.board !== 'live' && c.board !== 'off').map(c => ({ ...pick(c), what: c.needs_client, due: c.client_due || c.due })),
    coming: cards.filter(c => !c.needs_client && ['brief', 'making', 'review', 'ready', 'scheduled', 'live'].includes(c.board)).map(c => ({ ...pick(c), board: c.board })) });
}
/** GET /api/production/card?id= in the sample world. */
export function sampleCard(id) {
  const s = sheetOf(id);
  if (!s) throw fail('No such card.', 404);
  return s;
}

/* ---------- the launch world ---------- */
function prepFor(act, cardId, adset) {
  const c = cardRow(cardId), s = world().sheets[cardId];
  if (!c || !s) throw fail('No such card.', 404);
  const lines = briefLines(s.brief.html);
  const head = lineOf(lines, /headline/i), text = lineOf(lines, /^(text|primary|copy)/i);
  const sets = ADSETS.map(x => ({ ...x, name: x.name.replace('{num}', c.num) }));
  const pick = sets.find(x => x.id === adset) || sets[0];
  const loaded = world().loaded[cardId] || {};
  const ads = s.ads.filter(a => a.status === 'approved').map(a => {
    const missing = ((world().held[cardId] || {})[a.ad]) || (head ? [] : ['headline']);
    const f = s.files.find(x => x.id === a.file_id) || {};
    return { file_id: a.file_id, ad: a.ad, version: a.version, format: c.format, video: !!f.video, thumb: f.thumb || null, art: f.art || null, name: `${a.ad} | ${c.format === 'Video' ? 'Video' : 'Still'}`,
      headline: missing.includes('headline') ? { value: '', source: 'none' } : { value: head, source: 'shared' },
      primary_text: text ? { value: text, source: 'shared' } : { value: '', source: 'none' },
      link: { value: LINK, source: 'shared' }, missing, launched: loaded[a.file_id] ? [{ ad_name: loaded[a.file_id] }] : [] };
  });
  const nHeld = ads.filter(a => a.missing.length).length;
  return { ok: true, can: true, card: { id: c.id, num: c.num, title: c.title }, adsets: sets, suggested: pick.id,
    why: adset ? 'Your pick.' : 'Its own ad set: the name starts with the card number.', cta: 'SHOP_NOW',
    set: { id: pick.id, name: pick.name, count: pick.id === sets[0].id ? 4 : 9, names: [] }, ads,
    warnings: nHeld ? [`${nHeld} of ${ads.length} ads has no headline in the brief. Write it in the brief, shared or under the ad's own heading, and open this again.`] : [] };
}
function checkBody(b) {
  const p = prepFor(b.act, b.card_id, b.adset);
  const set = p.adsets.find(x => x.id === b.adset);
  if (!set) throw fail('Pick an ad set on this brand.');
  if (!Array.isArray(b.ads) || !b.ads.length) throw fail('Pick at least one ad.');
  if (b.ads.length > 12) throw fail('Up to 12 ads in one go.');
  for (const x of b.ads) {
    const a = p.ads.find(y => y.file_id === x.file_id);
    if (!a) return { error: 'One of the picked ads is not approved on this card.' };
    if (a.missing.length) return { error: `Ad ${a.ad} has no headline in the brief. Nothing was loaded.` };
  }
  return { p, set };
}

/** The sample writer: changes stay in this tab. A refusal the worker sends as HTTP 200 with { error } comes back
    the same way, so the page's send() is tested against it. */
export async function sampleWrite(name, body = {}) {
  const w = world();
  w.by = ME;
  const r = await write1(name, body);
  w.cards.forEach(c => stepIn(w, c));   // what each card waits for is read again after every change, as the worker does
  return r;
}
/* The card's ads changed with no new file (one deleted, moved to Inspo or put back): it goes where its ads now say, and
   nobody is asked who is next (the worker's adsChanged). -> the column it went to, or null */
function adsChanged(c, had) {
  const s = world().sheets[c.id], is = st => s.ads.some(a => (a.status || 'review') === st), from = c.board;
  if (!s.ads.length) { if (['review', 'ready'].includes(from)) goTo(c, 'making'); }
  else if (is('review')) { if (from === 'ready') goTo(c, 'review'); }
  else if (is('changes')) { if (from === 'review') goTo(c, 'making'); }
  else if (from === 'review') goTo(c, 'ready');
  else if (from === 'making' && had) goTo(c, 'review');
  return c.board !== from ? c.board : null;
}
async function write1(name, body) {
  const w = world();
  if (name.startsWith('meta.')) {
    const one = name === 'meta.undo' && (w.made_ || {})[body.write];
    if (one) { delete (w.loaded[one.card] || {})[one.file]; w.meta[one.card] = (w.meta[one.card] || []).filter(x => x.file_id !== one.file); return { ok: true, note: 'Undone.', sample: true }; }
    return metaAnswer(w, name, body) || (name === 'meta.undo' ? { ok: true, sample: true } : { error: 'Meta does not know that one.' });
  }
  /* New card (the new look): the worker's localBrief, the next number on the brand, in Brief */
  if (name === 'prod.create') {
    if (!String(body.act || '')) return { error: 'Pick the brand.' };
    const text = String(body.text || '').trim().slice(0, 300);
    if (!text) return { error: 'Name the brief.' };
    const num = String(Math.max(0, ...w.cards.filter(c => c.act_id === body.act).map(c => +c.num || 0)) + 1);
    const id = 'card_' + num;
    w.cards.push({ act_id: String(body.act), brand: body.act === NL ? 'Northlake Golf' : '', id, num, title: text, board: 'brief', format: 'Static', assignee: String(body.owner || ''), due: /^\d{4}-\d{2}-\d{2}$/.test(body.due || '') ? body.due : '', late: false, launch_on: '', needs_client: '', approved_by: null, since: w.today, off_on: null, versions: 0, open_notes: 0, thumb: null });
    return { ok: true, id, num: +num, url: null, local: true, by: 'Sam Rivera', sample: true };
  }
  if (name === 'prod.framecopy') { const b = body || {}; return { ok: true, act: b.act, on: !!b.on, sample: true }; }
  if (name === 'prod.mentionsseen') { /* the sample's 9am comments are still ahead of a clock just past midnight: read means every one of them */
    w.seen = [new Date().toISOString(), ...sampleMentions().mentions.map(m => m.created_at)].sort().at(-1); return { ok: true, seen_at: w.seen, sample: true }; }
  if (name === 'prod.upload') { if (body.onProgress) await sampleSending(body); return sampleUpload(body); }
  if (name === 'prod.commentedit' || name === 'prod.commentdelete') return sampleComment(name, body);
  if (name === 'prod.fixed') {
    for (const sh of Object.values(w.sheets)) { const x = sh.comments.find(y => y.id === body.comment_id); if (x) { x.fixed = body.fixed !== false; x.fixed_by = x.fixed ? ME : null; return { ok: true, sample: true }; } }
    throw fail('No such note.', 404);
  }
  if (name === 'prod.filedelete' || name === 'prod.filekind') {
    for (const [cid, sh] of Object.entries(w.sheets)) {
      const f = sh.files.find(x => x.id === body.file_id && !x.deleted);
      if (!f) continue;
      const c0 = cardRow(cid), fixes = fixesOf(w, c0);
      if (name === 'prod.filedelete') {
        sh.files = sh.files.filter(x => x !== f);
        sh.comments.push({ id: 'n' + Date.now(), who: ME, kind: 'system', body: 'Deleted ' + (f.name || 'a file') + '.', created_at: new Date().toISOString(), parent_id: null });
        if (f.kind === 'version') {
          const vs = sh.files.filter(x => x.kind === 'version' && x.ad === f.ad).sort((a, b) => b.version - a.version), a = sh.ads.find(x => x.ad === f.ad);
          if (!vs.length) sh.ads = sh.ads.filter(x => x !== a); else if (a && a.file_id === f.id) Object.assign(a, { file_id: vs[0].id, version: vs[0].version, versions: vs.length, status: 'review', by: null });
        }
        return { ok: true, file_id: f.id, moved: f.kind === 'version' ? adsChanged(c0, fixes) : null, sample: true };
      }
      const to = body.kind === 'version' ? 'version' : 'insp';
      const same = to === 'insp' && f.kind === 'version' && f.ad ? sh.files.filter(x => x.kind === 'version' && x.ad === f.ad) : [f];
      same.forEach(x => { x.kind = to; });
      const ad = f.ad;
      if (to === 'insp') sh.ads = sh.ads.filter(a => a.ad !== ad);
      else if (!sh.ads.some(a => a.ad === ad)) { const vs = sh.files.filter(x => x.kind === 'version' && x.ad === ad).sort((a, b) => b.version - a.version); sh.ads.push({ ad, file_id: vs[0].id, status: 'review', version: vs[0].version, versions: vs.length, by: null, open: 0 }); sh.ads.sort((x, y) => x.ad.localeCompare(y.ad, undefined, { numeric: true })); }
      sh.comments.push({ id: 'n' + Date.now(), who: ME, kind: 'system', body: to === 'insp' ? 'Moved ' + (ad || f.name) + ' to Inspo and photos. It is a reference, not an ad.' : 'Put ' + (ad || f.name) + ' back as an ad.', created_at: new Date().toISOString(), parent_id: null });
      return { ok: true, kind: to, file_ids: same.map(x => x.id), card_id: cid, moved: adsChanged(c0, fixes), sample: true };
    }
    throw fail('That file is gone.', 404);
  }
  if (name === 'prod.framepull') {
    const c = cardRow((body.ids || [])[0]), s = c && w.sheets[c.id];
    if (!c) throw fail('No such card.', 404);
    if (!c.frame_why || !s) return { ok: true, cards: 1, added: 0, waiting: 0, detail: [{ act: c.act_id, num: c.num, added: 0, why: [] }], sample: true };
    /* somebody put the ads' numbers on them since: they come in, and the card goes on with nobody asked */
    for (const i of [1, 2]) {
      const ad = c.num + '-' + i, f = { id: 'f' + c.num + '_' + i + '_1', kind: 'version', ad, version: 1, name: `Northlake_${ad}_4x5_v1.jpg`, mime: 'image/jpeg', size: 268000, by: c.assignee ? c.assignee + ', from Frame' : '', created_at: new Date().toISOString(), px: '1080 x 1350', art: c.art, url: null, view: PIC(i === 1 ? 7 : 21), thumb: PIC(i === 1 ? 7 : 21), video: false };
      s.files.push(f); s.ads.push({ ad, file_id: f.id, status: 'review', version: 1, versions: 1, by: null, open: 0 });
    }
    c.frame_why = ''; c.versions = 2; c.late = false;
    w.by = 'Frame'; goTo(c, 'review', undefined, false, 'Frame');
    return { ok: true, cards: 1, added: 2, waiting: 0, detail: [{ act: c.act_id, num: c.num, added: 2, why: [], moved: 'review' }], sample: true };
  }
  if (name.startsWith('prod.')) {
    const c = cardRow(body.id), s = w.sheets[body.id];
    if (!c) throw fail('No such card.', 404);
    if (name === 'prod.move') {
      const to = String(body.to || c.board), ad = ['meta', 'tiktok', 'google'].includes(c.type || 'meta');
      if (to === 'delivered' && ad) throw fail('An ad finishes in Live, not Delivered.', 400);
      if (['live', 'scheduled', 'off'].includes(to) && !ad) throw fail('This is not an ad. It finishes in Delivered.', 400);
      goTo(c, to, body.undo ? undefined : nextOf(body.next), !!body.undo, TEAM.includes(body.by) ? body.by : ME, String(body.why || '').trim().slice(0, 300));   // by: somebody else's press, for a look at what an Undo says then
      if (c.board !== 'review') c.needs_client = '';
      if (c.board === 'ready' && body.launch_on) c.launch_on = String(body.launch_on);
      if (body.goes_to) c.goes_to = String(body.goes_to).slice(0, 160);
      c.delivered_on = to === 'delivered' ? w.today : null;
      if (to === 'live') c.since = w.today;
      return { ok: true, to: c.board, next: c.assignee, at_step: stepIn(w, c), ...(c.board === 'ready' && c.launch_on ? { launch_on: c.launch_on } : {}), ...(c.delivered_on ? { delivered_on: c.delivered_on } : {}), sample: true };
    }
    if (name === 'prod.handin') {
      if (!['brief', 'making', 'review'].includes(c.board)) return { error: 'This card is already past review.' };
      const now = owed(c), fixes_left = fixesOf(w, c), from = c.board;
      if (!now.ads_in) return { error: 'No ads are on this card yet.' };
      goTo(c, 'review', nextOf(body.next));
      return { ok: true, moved: from === 'review' ? null : 'review', ads_in: now.ads_in, ads_planned: now.ads_planned, fixes_left, sample: true };
    }
    if (name === 'prod.sendback') {
      const why = String(body.why || '').trim().slice(0, 300), fixes = fixesOf(w, c), from = c.board;
      if (!why && !fixes) return { error: 'Say what needs to change first.' };
      if (from === 'making') return { ok: true, moved: null, from, next: c.assignee, sent_back: null, sample: true };   // they have all of it
      goTo(c, 'making', nextOf(body.next), false, ME, why);
      /* the worker's rule: the day that was said, else the next working day, or the card's own when that is later. A day the
         app picked makes nobody late (due_auto, read by sample-steps.js) */
      const said = /^\d{4}-\d{2}-\d{2}$/.test(body.due || '') ? body.due : '', own = c.due;
      c.due = said || backDay(c, w.today);
      c.due_auto = said || c.due === own ? '' : c.due;
      Object.assign(c, { needs_client: '', late: false });
      if (s) s.comments.push({ id: 'back:' + Date.now(), who: ME, kind: 'system', body: 'Sent it back to Making.' + (why ? ' ' + why : ''), created_at: new Date().toISOString(), parent_id: null });
      return { ok: true, moved: 'making', from, next: c.assignee, sent_back: { to: c.assignee, due: c.due, notes: fixes }, sample: true };
    }
    if (name === 'prod.field') {
      if ('owner' in body) { c.assignee = String(body.owner || ''); w.unpicked = (w.unpicked || []).filter(x => x !== c.id); }
      if ('due' in body) { c.due = String(body.due || ''); c.due_auto = ''; }
      if ('launch_on' in body) c.launch_on = String(body.launch_on || '');
      if ('goes_to' in body) c.goes_to = String(body.goes_to || '').trim().slice(0, 160);
      if ('type' in body) c.type = String(body.type || 'meta');
      if ('title' in body) { if (!String(body.title || '').trim()) return { error: 'Name the card.' }; c.title = String(body.title).trim(); }
      if ('format' in body) { if (!['Static', 'Video', 'UGC', 'Carousel'].includes(body.format)) return { error: 'Pick a format.' }; c.format = body.format; if (s) s.brief.format = body.format; }
      const keys = META_KEYS.filter(k => k in body);
      if (keys.length) {
        const ok = { priority: ['', 'High', 'Medium', 'Low'], testing: ['', 'New concept', 'New angle', 'Inside a concept'], result: ['', 'Winner', 'Loser', 'Keep running'] };
        for (const k of keys) if (ok[k] && !ok[k].includes(body[k] || '')) return { error: 'Pick one from the list.' };
        c.meta = { ...metaFull(c.meta), ...Object.fromEntries(keys.map(k => [k, copy(body[k] == null ? '' : body[k])])) };
        const said = keys.map(k => ({ priority: 'Set priority to ' + (c.meta.priority || 'none') + '.', testing: 'Testing: ' + (c.meta.testing || 'none') + '.', result: 'Called it: ' + (c.meta.result || 'none') + '.', angle: 'Set the angle.', learning: 'Wrote the learning.', ads: 'Changed the ads in the brief.' })[k]).filter(Boolean).join(' ');
        if (said && s) s.comments.push({ id: 'n' + Date.now() + '_' + (w.n = (w.n || 0) + 1), who: ME, kind: 'system', body: said, created_at: new Date().toISOString(), parent_id: null });
      }
      return { ok: true, sample: true };
    }
    if (name === 'prod.save') {
      const b = body.brief || {};
      w.sheets[c.id] = { ...(s || { files: [], ads: [], comments: [] }), brief: { v: 2, html: String(b.html || ''), format: b.format || c.format, sizes: b.sizes || [] } };
      if (b.format) c.format = b.format;
      return { ok: true, brief: w.sheets[c.id].brief, sample: true };
    }
    if (name === 'prod.comment') {
      if (!String(body.body || '').trim()) return { error: 'Write the note first.' };
      const nid = 'n' + Date.now() + '_' + (w.n = (w.n || 0) + 1);
      if (s) s.comments.push({ id: nid, who: 'Sam Rivera', kind: body.parent_id ? 'reply' : body.file_id ? 'note' : 'comment', body: String(body.body), created_at: new Date().toISOString(), parent_id: body.parent_id || null,
        file_id: body.file_id || null, shape: body.shape ? copy(body.shape) : null, fixed: false });
      c.open_notes = (c.open_notes || 0) + 1;
      return { ok: true, id: nid, mentions: [], sample: true };
    }
    if (name === 'prod.send') {
      const what = String(body.what || '');
      Object.assign(c, { needs_client: what, client_sent_at: what ? new Date().toISOString() : null, client_due: what ? addDays(w.today, 3) : '' });
      if (what === 'ad' && c.board !== 'review') c.board = 'review';
      return { ok: true, needs_client: what, sample: true };
    }
    if (name === 'prod.share') return { ok: true, url: 'https://northlake.example.com/review/' + c.num, sample: true };
    if (name === 'prod.decide') {
      if (!s) return { error: 'This card has no ads yet.' };
      const was = c.board, next = nextOf(body.undo ? null : body.next), missing = s.ads.some(a => a.status === 'changes');
      if (body.undo) {
        goTo(c, String(body.to), undefined, true);
        s.ads.filter(a => (body.file_ids || []).includes(a.file_id)).forEach(a => Object.assign(a, { status: 'review', by: null }));
        return { ok: true, count: (body.file_ids || []).length, moved: c.board !== was ? c.board : null, next: c.assignee, ads: copy(s.ads), sample: true };
      }
      /* an idea sent with no ads: one answer for the whole idea (the worker takes it with no file_id) */
      if (!body.file_id && !body.all && !s.ads.length) {
        if (!c.needs_client && !c.client_sent_at) return { error: 'This card is not waiting for your OK.' };
        if (!body.ok && !body.reset && !String(body.body || '').trim()) return { error: 'Say what needs to change.' };
        s.comments.push({ id: 'n' + Date.now(), who: 'Client', kind: body.ok ? 'approval' : 'change_request', body: body.ok ? 'Approved the idea.' : String(body.body), created_at: new Date().toISOString(), parent_id: null, fixed: false });
        c.needs_client = '';
        return { ok: true, all_approved: !!body.ok, ads: [], sample: true };
      }
      if (body.all) s.ads.forEach(a => { if (a.status === 'review' || !a.status) Object.assign(a, { status: 'approved', by: 'Sam Rivera' }); });
      else {
        const a = s.ads.find(x => x.file_id === body.file_id);
        if (!a) return { error: 'No such ad on this card.' };
        if (!body.ok && !body.reset && !String(body.body || '').trim()) return { error: 'Say what needs to change.' };
        if (body.reset) Object.assign(a, { status: 'review', by: null });
        else if (body.ok) Object.assign(a, { status: 'approved', by: 'Sam Rivera' });
        else {
          Object.assign(a, { status: 'changes', by: 'Sam Rivera' });
          s.comments.push({ id: 'n' + Date.now(), who: 'Sam Rivera', kind: 'change_request', body: String(body.body), file_id: a.file_id, created_at: new Date().toISOString(), parent_id: null, fixed: false });
        }
        if (body.reset && c.board === 'ready') goTo(c, 'review', next);
      }
      const all = settle(body.id, next, missing);
      return { ok: true, all_approved: all, waiting: s.ads.filter(a => (a.status || 'review') === 'review').length, moved: c.board !== was ? c.board : null, next: c.assignee, ads: copy(s.ads), sample: true };
    }
  }
  if (name === 'launch.prep') return prepFor(body.act, body.card_id, body.adset);
  if (name === 'launch.preview') {
    const k = checkBody(body);
    if (k.error) return k;
    const rows = body.ads.map(x => ({ file_id: x.file_id, ok: true, name: x.name, cta: body.cta }));
    return { ok: true, dry: true, adset: k.set.name, before: { adset: k.set.name, ads: k.p.set.count, names: [] }, after: { adset: k.set.name, ads: k.p.set.count + rows.length, names: rows.map(r => r.name) }, rows, warnings: [], sample: true };
  }
  if (name === 'launch.create') {
    const k = checkBody(body);
    if (k.error) return k;
    const loaded = w.loaded[body.card_id] = w.loaded[body.card_id] || {};
    const inMeta = w.meta[body.card_id] = w.meta[body.card_id] || [], log = w.made_ = w.made_ || {};
    const rows = body.ads.map(x => { loaded[x.file_id] = x.name; w.made++; log['sample_' + w.made] = { card: body.card_id, file: x.file_id };
      inMeta.push({ file_id: x.file_id, ad_id: '9988' + w.made, name: x.name, level: 'ad', object: '9988' + w.made, on: x.name, off: true });
      return { file_id: x.file_id, ok: true, name: x.name, launch: { ad_name: x.name, adset_name: k.set.name, write: 'sample_' + w.made }, ads_manager: 'https://www.facebook.com/adsmanager/manage/ads' }; });
    /* the worker's cardToLive: Live only when every approved ad on the card is loaded and one is really on. They go in off */
    const s = w.sheets[body.card_id], c = cardRow(body.card_id);
    const approved = s.ads.filter(a => a.status === 'approved');
    const left = approved.filter(a => !loaded[a.file_id]);
    let card;
    if (left.length) card = { held: true, why: 'Not every ad on this card is loaded yet' };
    else if (inMeta.some(x => !x.off)) { Object.assign(c, { board: 'live', since: w.today, late: false }); card = { to: 'live' }; }
    else card = { held: true, why: 'Loaded and switched off. The card goes to Live when an ad is on' };
    return { ok: true, made: rows.length, failed: 0, adset: k.set.name, rows, card, sample: true };
  }
  return { ok: true, sample: true };
}

/* Update: the worker's fileRow, the next version of the picked ad (the card's first ad when none is picked), a history
   line on the card, and a card whose ads are all in moves to Review. */
/* The sample world shows the bar move too: ten steps over about two seconds, and Cancel upload stops it. */
async function sampleSending({ file = {}, onProgress, signal }) {
  const total = +file.size || 0;
  for (let i = 0; i <= 10; i++) {
    if (signal && signal.aborted) throw Object.assign(new Error('Upload cancelled.'), { status: 0, cancelled: true });
    onProgress({ sent: Math.round((total * i) / 10), total });
    if (i < 10) await new Promise(r => setTimeout(r, 200));
  }
}
function sampleUpload(body) {
  const w = world();
  const q = body.query || {}, c = cardRow(q.id), file = body.file || {};
  if (!c) throw fail('No such card.', 404);
  if (!/^(image|video)\//.test(String(file.type || ''))) return { error: 'Upload an image or a video.' };
  const next = nextOf(q.next);
  const s = w.sheets[c.id] || (w.sheets[c.id] = { brief: { v: 2, html: '', format: c.format, sizes: [] }, files: [], ads: [], comments: [] });
  const pic = (() => { try { return typeof Blob !== 'undefined' && file instanceof Blob && URL.createObjectURL ? URL.createObjectURL(file) : null; } catch { return null; } })();
  if (q.kind === 'insp') {
    const r = { id: 'i' + c.num + '_' + (++w.made), kind: 'insp', ad: /^\d{1,4}-\d{1,2}$/.test(String(q.ad || '')) ? String(q.ad) : '', version: null, name: String(file.name || q.name || 'file'), mime: file.type, size: file.size || 0, by: ME,
      created_at: new Date().toISOString(), url: pic, view: pic, thumb: /^image\//.test(file.type) ? pic : null, video: /^video\//.test(file.type) };
    s.files.push(r);
    s.comments.push({ id: 'n' + Date.now(), who: ME, kind: 'system', body: 'Added a reference: ' + r.name + '.', created_at: r.created_at, parent_id: null });
    return { ok: true, file: copy(r), moved: null, sample: true };
  }
  const ad = /^\d{1,4}-\d{1,2}$/.test(String(q.ad || '')) ? String(q.ad) : c.num + '-1';
  const version = Math.max(0, ...s.files.filter(f => f.kind === 'version' && f.ad === ad).map(f => f.version || 0)) + 1;
  const prev = s.files.filter(f => f.ad === ad).pop();
  const f = { id: `f${c.num}_${ad.split('-')[1]}_${version}_${++w.made}`, kind: 'version', ad, version, name: String(file.name || q.name || 'file'), mime: file.type, size: file.size || 0, by: ME,
    created_at: new Date().toISOString(), art: (prev && prev.art) || c.art || null, url: pic, view: pic, thumb: /^image\//.test(file.type) ? pic : null, video: /^video\//.test(file.type) };
  s.files.push(f);
  const a = s.ads.find(x => x.ad === ad);
  if (a) Object.assign(a, { file_id: f.id, version, versions: version, status: 'review', by: null });
  else { s.ads.push({ ad, file_id: f.id, status: 'review', version, versions: 1, by: null, open: 0 }); s.ads.sort((x, y) => x.ad.localeCompare(y.ad, undefined, { numeric: true })); }
  s.comments.push({ id: 'n' + Date.now(), who: ME, kind: 'system', body: `Uploaded v${version} of ${ad} (${f.name}).`, created_at: f.created_at, parent_id: null });
  c.versions = (c.versions || 0) + 1;
  let moved = null;
  /* the worker's handIn: once every planned ad is in and no asked change is missing; a new version of an approved card too */
  if (c.board === 'ready' || (['brief', 'making'].includes(c.board) && !owed(c).few && !s.ads.some(x => x.status === 'changes'))) { goTo(c, 'review', next); moved = 'review'; }
  const o = owed(c);
  return { ok: true, file: copy(f), moved, next: c.assignee, ads_in: o.ads_in, ads_planned: o.ads_planned, fixes_left: fixesOf(w, c), sample: true };
}
/* Edit or delete your own comment: the author only; a delete with replies leaves a placeholder (soft) */
function sampleComment(name, body) {
  const w = world();
  let s = null, x = null;
  for (const sh of Object.values(w.sheets)) { const hit = sh.comments.find(y => y.id === body.comment_id); if (hit) { s = sh; x = hit; break; } }
  if (!x || x.deleted) throw fail('That comment is gone.', 404);
  if (x.who !== ME || FIXED.includes(x.kind)) throw fail('Only the person who wrote it can change it.', 403);
  if (name === 'prod.commentedit') {
    const text = String(body.body || '').trim();
    if (!text) return { error: 'Write the comment, or delete it.' };
    Object.assign(x, { body: text, edited_at: new Date().toISOString() });
    return { ok: true, id: x.id, edited_at: x.edited_at, sample: true };
  }
  const kids = s.comments.filter(y => y.parent_id === x.id);
  if (body.soft && kids.length) { Object.assign(x, { deleted: true, body: 'Comment deleted.' }); return { ok: true, deleted: 1, soft: true, sample: true }; }
  s.comments = s.comments.filter(y => y.id !== x.id && y.parent_id !== x.id);
  s.comments.push({ id: 'n' + Date.now(), who: ME, kind: 'system', body: 'Sam Rivera deleted a comment.', created_at: new Date().toISOString(), parent_id: null });
  return { ok: true, deleted: 1 + kids.length, sample: true };
}
/* the sample world: opening a card marks its team alerts read (for real the server answers the bell notice) */
export function markAlertSeen(id, seen = true) { const w = world(), rest = (w.alertsSeenIds || []).filter(x => x !== String(id || '')); w.alertsSeenIds = seen ? [...rest, String(id || '')] : rest; }
