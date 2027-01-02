/* The library's facts, worked out from what the worker sends. No page and no network here, so profit/v6/tests/photo-library.mjs can
   run it. A tag comes from, in this order: a person (f.m), then a folder, a file name or a tag someone put in Air, then
   the picture read (f.r). `club` and `doing` come from a person only: those guesses were wrong too
   often to show. Nothing here makes up a value: with no source, a tag is empty.
   The worker imports this file too (account-health/worker/src/library.js), so a look-only link is cut by these same
   rules. A change here reaches those links with the worker's next deploy. */

export const KINDS = [
  { id: 'product', label: 'Product', ask: 'Which product is this?', many: true },
  { id: 'color', label: 'Color', ask: 'What color is it?', many: true },
  { id: 'place', label: 'Place', ask: 'Where is this?', start: ['On the course', 'Outdoors', 'Studio', 'White background', 'Indoors', 'Graphic'] },
  { id: 'people', label: 'People', ask: 'How many people?', start: ['No people', 'One person', 'Two or more'] },
  { id: 'shot', label: 'Type of shot', ask: 'What kind of shot is it?', start: ['Product shot', 'Close up', 'Person shot', 'Wide view'] },
  { id: 'club', label: 'Type of club', ask: 'What type of club is it?', only: true, start: ['Wedge', 'Iron', 'Putter', 'Driver', 'Hybrid'] },
  { id: 'doing', label: 'Action', ask: 'What is the action?', only: true, start: ['Swinging', 'Putting', 'Setting up', 'Holding the club', 'Walking', 'Posing'] },
  { id: 'tag', label: 'Your own', ask: 'Add your own tag', many: true, own: true },
];
/* Ready to use or raw is not a tag, but a person can correct it the same way, with the same Undo. */
export const READY = 'Ready to use', RAW = 'Raw';
export const PICK = ['Best', 'No'], ADS = ['OK for ads', 'Ask first', 'Not for ads'];
/* pick and ads are a person's word only, saved and undone like a tag. They are not in KINDS: no picture read guesses them. */
export const KIND = { ...Object.fromEntries(KINDS.map(k => [k.id, k])), state: { id: 'state', label: 'Status', ask: 'Is it ready to use?', start: [READY, RAW] },
  pick: { id: 'pick', label: 'Pick', ask: 'Is this one of the best?', only: true, start: PICK }, ads: { id: 'ads', label: 'Ads', ask: 'Can this run in ads?', only: true, start: ADS } };
/** Marked as one to leave out: it never goes on a photo link and does not count as ready. */
export const held = f => f.pick === 'No' || f.ads === 'Not for ads';
export const isReady = f => f.state === 'ready' && !held(f);
/** It came in on an upload link and nobody here has said ready or raw yet. */
export const NEW = 'New, not checked';
export const isNew = f => !!f.up && !f.m?.state?.[0] && f.state !== 'archive';
export const NONE = 'No product';
/* The picture read says "Product" and "Person" for the type of shot. On screen those would look like the Product and People tags. */
const SHOT = { Product: 'Product shot', Person: 'Person shot' };

/* __proto__: null, here and in SAME: "constructor" is a word someone can type, not something these lists hold. */
const COLORS = { __proto__: null, gold: 'Gold', black: 'Black', white: 'White', green: 'Green', navy: 'Navy', silver: 'Silver', tan: 'Tan', cream: 'Cream', pink: 'Pink', teal: 'Teal', gray: 'Gray', red: 'Red', blue: 'Blue', 'baby-blue': 'Baby blue', 'deep-teal': 'Deep teal' };
export const COLOR_LIST = Object.values(COLORS);
/* The names our products use for a color that is on the list under another name. */
const ALSO = { __proto__: null, charcoal: 'Gray', grey: 'Gray', forest: 'Green', mint: 'Green', oatmeal: 'Cream', coral: 'Pink' };
const colorWords = s => words(s).join(' ').replace(/\bbaby blue\b/g, 'baby-blue').replace(/\bdeep teal\b/g, 'deep-teal').split(' ').filter(Boolean).map(w => COLORS[w] || ALSO[w]);
/** The color a file's own name or its product's name states: "LuckyGolf_Driver-Cover_White-Gold_Front", "Navy Players Hoodie".
 *  In the file name only the part right after the product counts, and only when it is colors and nothing else, because
 *  "Front-White" further on is the background. */
export function namedColors(name, products) {
  const part = String(name || '').split('_').slice(1, 3).map(colorWords).find(l => l.length && l.every(Boolean)) || [];
  return [...new Set(part.length ? part : products.flatMap(colorWords).filter(Boolean))];
}
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
export const words = s => String(s || '').replace(/([a-z])([A-Z])/g, '$1 $2').toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
export const plain = s => String(s || '').replace(/^\d+\s+/, '');                       // "01 Products" -> "Products"
const nice = s => (s && s === s.toUpperCase() ? s[0] + s.slice(1).toLowerCase() : s);     // "ACTION" -> "Action"

/** Which part of the library a top folder is. */
export function areaOf(top) {
  const t = plain(top).toLowerCase();
  return /^products/.test(t) ? 'products' : /^shoots/.test(t) ? 'shoots' : /^creators/.test(t) ? 'creators' : /^brand/.test(t) ? 'brand' : /^campaigns/.test(t) ? 'campaigns' : /^archive/.test(t) ? 'archive' : 'other';
}
/** "2026-10 Chris Weidt" -> { title: "October 2026", who: "Chris Weidt" }. A shoot name that only repeats its month says nothing. */
export const shortMonth = t => t.replace(/^([A-Z][a-z]{2})[a-z]+ (\d{4})$/, '$1 $2');
export function shootName(raw) {
  const m = /^(\d{4})-(\d{2})(?:-\d{2})?\s*(.*)$/.exec(raw || '');
  if (!m || +m[2] < 1 || +m[2] > 12) return { title: raw || 'Untitled', who: '', when: '' };
  /* only the month itself: "Sept shoot" says nothing, "Marcus Lee" in March is a person */
  const month = MONTHS[+m[2] - 1], who = m[3].replace(new RegExp(`^(?:${month}|${month.slice(0, 3)}${+m[2] === 9 ? '|sept' : ''})(?![\\p{L}\\p{M}\\d'’])\\.?\\s*(?:shoot\\b)?`, 'iu'), '').trim();
  return { title: `${month} ${m[1]}`, who, when: `${m[1]}-${m[2]}` };
}
/** The file's own name, readable: "LuckyGolf_Carver-02_Gold_On-Course_2026-11-01_DSC08007" -> "Carver 02, gold, on course DSC08007". */
export function niceName(n, brand = '') {
  const own = brand.replace(/[^a-z0-9]/gi, '');
  let s = String(n || '').replace(new RegExp(`^${own}[_\\s-]*`, 'i'), '').replace(/_?\d{4}-\d{2}(?:-\d{2})?(?=[_\s]|$)_?/, '_').replace(/^_|_$/g, '');
  if (!/_/.test(s)) return s.trim() || String(n || 'Untitled');
  const p = s.split('_').map(x => x.replace(/([a-z])([A-Z])/g, '$1 $2').replace(/-/g, ' ').trim()).filter(Boolean);
  /* "Video, b roll, BROLL TY 1" says it three times */
  for (let i = p.length; i--;) { p[i] = p[i].replace(/^b ?roll\b/i, 'B roll'); if (p.length > 1 && (/^(raw )?video$/i.test(p[i]) || (p[i] === 'B roll' && p.some((x, k) => k !== i && /^b ?roll\b/i.test(x))))) p.splice(i, 1); }
  const last = p.length > 1 && /^[A-Z]{0,4}\d{1,6}[a-z]?$/.test(p[p.length - 1]) ? ' ' + p.pop() : '';
  const said = p.map((x, i) => (i ? x.toLowerCase().replace(/\b4k\b/, '4K') : x[0].toUpperCase() + x.slice(1))).join(', ') + last;
  return said || n;
}

/* Words about how a file was made. They stay in the file name, which is on the photo's own page. */
const HOW = /\s*\([^)]*\d{4}-\d{2}-\d{2}[^)]*\)|-?\b[\da-f]{4,8}(?:-[\da-f]{4}){2,3}-[\da-f]{12}\b|,?\s*\b(?:(?:tina )?render|relit(?: light)?|v\d{1,2}|composite|multi|retouched|4k|\d{1,2}x(?:\d{1,2})?|(?:dsc|img)[_ ]?\d{3,5}|(?:lg[a-z]|lpgp)\d{2}|(?=[a-f]*\d)(?=\d*[a-f])[\da-f]{8}|copy(?! of))\b|(?<=\b\w{3} \d\d) \d{4}, \d.*$/gi;

/** What to call a file on screen. A camera's own name ("DSC08034", "Raw DSC00749", "6") says nothing, so the product or
 *  the shoot goes in front of it. */
export const caption = f => { const c = named(f), t = c.replace(HOW, '').replace(/ {2,}/g, ' ').replace(/^[,\s]+|[,\s]+$/g, ''); const s = t.length > 2 ? t : c; return f.tags.people[0] === 'Two or more' && !/group/i.test(s) ? `${s}, group photo` : s; };
/** The two lines under a picture: what it is, then the rest. A clip leads with the shot, because ten clips in a row are all
 *  by the same person with the same club. A brand file says its kind, because one logo comes as four files. */
export function lines(f, big = '') {
  const c = caption(f);
  if (f.areas.has('brand')) return [c.replace(/(?<=\w)-(?=\w)/g, ' ').replace(/[-\s]+$/, ''), [(f.x || '').toUpperCase(), big].filter(Boolean).join(', ')];
  if (!f.areas.has('creators') || !f.creator || !f.tags.product.length) return [c];
  const known = [f.creator, f.tags.product.filter(p => p !== NONE).join(' and '), ...(f.tags.color.length === 1 ? f.tags.color : [])].map(x => x.toLowerCase());
  const shot = c.split(', ').filter(x => !known.includes(x.toLowerCase())).join(', ');
  return shot ? [shot[0].toUpperCase() + shot.slice(1).replace(/\bpov\b/g, 'POV'), [f.creator, known[1] && f.tags.product.filter(p => p !== NONE).join(' and ')].filter(Boolean).join('\n')] : [f.creator, c.split(', ').filter(x => x.toLowerCase() !== f.creator.toLowerCase()).join(', ')];
}
/* A creator's file whose name is only a code: a camera number, a phone's long id, or the brand's own name typed in a hurry. */
const junk = (n, own) => { if (/^(copy[_ ])?[\da-f]{8}-[\da-f]{4}|^(copy of )?(img|mvi|vid|dsc)[_ -]?\d+|^[A-Z]{1,3} ?\d{1,4}$/i.test(n)) return true;
  const l = n.toLowerCase().replace(/[\d\s_]|jan|feb|mar|apr|may|jun|jul|aug|sept?|oct|nov|dec/g, ''), b = words(own || '')[0] || '';
  return !!b && !!l && (l.replace(/(.)\1+/g, '$1') === b || near(l, b)); };
const CUT = /^(clean|edited|copy|final|\d+|(?=\w*\d)[\da-f]{8})$/i;
/** "Edited_Patrick_Carver02Gold_swing_38a6d107" -> "Patrick, Carver Wedge, gold, swing". Empty when the name is a real one. */
function theirName(f) {
  const made = /^(clean|edited)_/i.test(f.n), bare = !made && junk(f.n, f.own);
  if (!f.creator && !bare) return '';
  const known = words([f.creator, ...f.tags.product].join(' '));
  const rest = made ? f.n.split('_').slice(1).filter(x => !CUT.test(x) && x.toLowerCase() !== (f.creator || '').toLowerCase() && !words(x.replace(/\d+/g, ' ')).every(w => known.includes(w) || COLORS[w]))
    .map(x => x.replace(/broll/gi, 'b roll').replace(/[-]+/g, ' ').toLowerCase()).join(', ') : '';
  const what = [f.tags.product.filter(p => p !== NONE).join(' and '), f.tags.product.length && f.tags.color.length === 1 ? f.tags.color[0].toLowerCase() : ''].filter(Boolean);
  const number = !made && !bare ? (/(\d{1,3})$/.exec(f.n) || [])[1] : '';
  const lead = [f.creator, ...what, rest].filter(Boolean), kind = f.t === 'video' ? 'clip' : 'photo';
  if (!lead.length) return `Creator ${kind}`;
  return lead.join(', ') + (rest ? '' : `, ${kind}${number ? ' ' + +number : ''}`);
}
function named(f) {
  const theirs = (f.areas?.has('creators') || f.creator) && theirName(f); if (theirs) return theirs;
  /* a person said it is another product than the file name does: their answer leads */
  const said = f.by.product && f.tags.product[0];
  if (said && said !== NONE && !words(said).every(w => words(f.title).includes(w))) return `${said} ${(f.title.match(/[a-z]*\d+$/i) || [''])[0]}`.trim();
  const roll = /^b[ -]?roll\b[ ,-]*/i; if (roll.test(f.title)) return f.tags.product[0] ? `${f.tags.product[0]}, b roll ${f.title.replace(roll, '').toLowerCase()}`.trim() : f.title;
  const bare = /^(raw[ ,]*)?(copy of )?(copy, [\da-f]{8} |dsc|img|_?\d|[a-z]{0,3}\d|lpgp\d|photo \w{3} \d|ab \d|set \d)/i.test(f.title);
  if (!bare) return f.title;
  const s = shootName(f.shoot), lead = f.tags.product[0] || (!f.shoot ? '' : f.up && s.who && (f.from || !person(s.who)) && !/^Shoot \d/.test(s.who) ? s.who : s.title), short = f.title.replace(/^raw[ ,]*/i, '').replace(/^copy of /i, '').replace(/^copy, ([\da-f]{4}).*/i, '$1').replace(/^photo (?=\w{3} \d)/i, '');
  return lead ? `${lead} ${short}` : f.title;
}

/* A tag in Air names a product when its words fit exactly one product ("eclipse-blade", "carver"). A tag of color words
   only names none. */
const LOOSE = new Set([...Object.keys(COLORS).flatMap(c => c.split('-')), 'classic', 'patriot', 'studio', 'detail', 'cover', 'club', 'original', 'ready', 'raw']);
/* These say what kind of club it is, never whose: "wedge" in a creator's file name can be anybody's wedge. */
const TYPE = /^(?:wedge|iron|driver|putter|hybrid|wood|mallet|blade)s?$/;
/* A product added by hand is known by its whole name only, and is never counted when one of the others is looked for: adding
   "Havoc Hybrid" must not make "havoc" fit two. */
const byHand = (said, hand) => { const s = ` ${said.join(' ')} `; return hand.filter(p => s.includes(` ${p.l.join(' ')} `)).map(p => p.name); };
function tagProducts(tags, products, hand) {
  const out = new Set();
  for (const t of tags) {
    const w = words(t); if (!w.length || w.every(x => LOOSE.has(x) || /^\d+$/.test(x))) continue;
    const fit = products.filter(p => w.every(x => p.w.has(x)));
    if (fit.length === 1) out.add(fit[0].name);
    for (const p of byHand(w, hand)) out.add(p);
  }
  return [...out];
}

/* A creator clip or an upload often says its product in its own name: "Carver02Gold", "EclipseMallet". A piece of the name
 *  counts only when all its words fit one product, one of them is the product's own word, and it is a club's or the whole name. */
function fromName(n, products, codes, hand) {
  const out = new Set(byHand(words(n), hand)), color = new Set();
  for (const part of String(n || '').split(/[_()]+/)) {
    const code = (/^(lg[a-z]|lpgp)\d{2}\b/i.exec(part) || [])[1];
    if (code && codes.get(code.toLowerCase())) out.add(codes.get(code.toLowerCase()));
    const all = words(part.replace(/\d+/g, ' ')), w = all.filter(x => !LOOSE.has(x));
    if (w.every(x => TYPE.test(x))) continue;
    const fit = products.filter(p => w.every(x => p.w.has(x)) && (p.club || [...p.w].every(x => LOOSE.has(x) || all.includes(x))));
    if (fit.length === 1) { out.add(fit[0].name); for (const x of all) if (COLORS[x] && !fit[0].w.has(x)) color.add(COLORS[x]); }
  }
  return { product: [...out], color: [...color] };
}
/* A code in the names means a product only when every file that carries it is filed under that one product. */
function codesOf(files) {
  const by = new Map();
  for (const f of files) {
    const code = (/^(lg[a-z]|lpgp)\d{2}\b/i.exec(f.n) || [])[1], filed = [...new Set((f.at || []).filter(p => areaOf(p[0]) === 'products' && p[2]).map(p => p[2]))];
    if (code && filed.length) { const k = code.toLowerCase(); by.set(k, filed.length === 1 && (!by.has(k) || by.get(k) === filed[0]) ? filed[0] : ''); }
  }
  return by;
}
/** The creator's first name, from "Edited_Patrick_...", "brand-videos-tyler" or a folder that reads as a full name. */
function creatorOf(raw, areas, productWords) {
  const m = /^(?:clean|edited)_([a-z]+)_/i.exec(raw.n) || /(?:^|_)[a-z]+-videos-([a-z]+)(?=[-_]|$)/i.exec(raw.n);
  const folder = areas.has('creators') && [...(raw.at || []).filter(p => areaOf(p[0]) === 'creators').flatMap(p => p.slice(1))].find(x => person(x) && someone(x, productWords));
  const w = m ? m[1] : folder ? folder.split(' ')[0] : '';
  return w && !COLORS[w.toLowerCase()] && !productWords.has(w.toLowerCase()) ? w[0].toUpperCase() + w.slice(1) : '';
}
/** The brand as file names start, with no spaces: from the brand when it is given, else the start most of the files share
 *  (the worker does not give it). Never a product's word, and nothing when less than half agree. */
export function ownName(files, brand = '', productWords = new Set()) {
  if (brand) return brand.replace(/[^a-z0-9]/gi, '');
  const n = new Map(); for (const f of files) { const m = /^([A-Z][A-Za-z0-9]{4,})_/.exec(f.n || ''); if (m && !productWords.has(m[1].toLowerCase()) && !/^(photo|clean|edited|video)$/i.test(m[1])) n.set(m[1], (n.get(m[1]) || 0) + 1); }
  const top = [...n].sort((a, b) => b[1] - a[1])[0];
  return top && top[1] > 2 && top[1] * 2 > files.length ? top[0] : '';
}
const CAMERA = /^(arw|cr[23]|nef|dng|raf|rw2)$/i;
export function build(data, brand = '') {
  const groups = new Map(), shoots = new Map(), byId = new Map(), from = new Map((data.links || []).map(l => [l.id, l.who || '']));
  for (const f of data.files) for (const p of f.at || []) if (areaOf(p[0]) === 'products' && p[2]) { if (!groups.has(p[1])) groups.set(p[1], new Set()); groups.get(p[1]).add(p[2]); }
  /* products added in the library itself, with no folder in Air. "irons" and " Irons" are the Irons we have. */
  const same = s => s.toLowerCase().replace(/\s+/g, ' ').trim(), known = new Set([...groups.values()].flatMap(s => [...s].map(same))), added = new Set();
  for (const p of data.products || []) { const name = String(p.name || '').trim(), g = p.group || 'Other'; if (!name || known.has(same(name))) continue; known.add(same(name)); added.add(name); if (!groups.has(g)) groups.set(g, new Set()); groups.get(g).add(name); }
  const groupOf = new Map([...groups].flatMap(([g, set]) => [...set].map(p => [p, g]))), all = [...groupOf.keys()].map(name => ({ name, l: words(name), w: new Set(words(name)), club: groupOf.get(name) === 'Clubs' }));
  const products = all.filter(p => !added.has(p.name)), hand = all.filter(p => added.has(p.name) && !p.l.every(x => LOOSE.has(x) || TYPE.test(x)));
  const codes = codesOf(data.files), productWords = new Set(products.flatMap(p => [...p.w])), own = ownName(data.files, brand, productWords);
  /* whose = the words that are a product's and so nobody's name. Not those of one added by hand: a "Chris Cup" does not make Chris a product. */
  groupOf.own = own; groupOf.whose = productWords;
  const files = data.files.map(raw => {
    const at = raw.at || [], areas = new Set(at.map(p => areaOf(p[0]))), low = (raw.st || []).map(t => t.toLowerCase());
    const orig = p => /^originals?$/i.test(p[p.length - 1] || '');
    const f = { ...raw, areas, title: niceName(raw.n, own), own, sent: !!raw.up, from: raw.lw || from.get(raw.lk) || '', base: { pick: raw.pick ? [raw.pick] : [], ads: raw.ads ? [raw.ads] : [] } };
    f.creator = creatorOf(raw, areas, productWords);
    /* Raw = a camera's raw file, or a file whose only folder is called Originals or Raw. Everything else counts as ready to use, until a person says otherwise. */
    f.state0 = areas.size === 1 && areas.has('archive') ? 'archive' : CAMERA.test(raw.x) || (at.length && at.every(p => orig(p) || areaOf(p[0]) === 'archive')) || (!at.length && !raw.up) || (raw.up && /(^|\/)\s*(originals?|raws?)\s*(\/|$)/i.test(raw.sf || '')) ? 'original' : 'ready';
    /* The shoot, and the photographer's own folder inside it. */
    const s = at.find(p => areaOf(p[0]) === 'shoots' && p[1]), shoot = raw.sh || (s && s[1]);
    if (shoot) { f.shoot = shoot; f.part = raw.sh ? raw.sf || '' : s.slice(2).filter(x => !/^originals?$/i.test(x)).map(x => nice(x.replace(/\s*-?\s*\d.*$/, '').trim() || x)).join(', '); }
    const filed = [...new Set(at.filter(p => areaOf(p[0]) === 'products' && p[2]).map(p => p[2]))];
    f.base.product = filed.length ? filed : raw.p ? [raw.p] : tagProducts(low, products, hand);
    const said = !f.base.product.length && (areas.has('creators') || raw.up) ? fromName(raw.n, products, codes, hand) : null;
    if (said) f.base.product = said.product;
    f.base.color = [...new Set(low.map(t => COLORS[t]).filter(Boolean))];
    if (!f.base.color.length) f.base.color = said?.color.length ? said.color : namedColors(raw.n, f.base.product);
    if (!f.base.color.length) f.seen = true, f.base.color = [...new Set((raw.r?.color || []).filter(c => COLOR_LIST.includes(c)).map(c => (PALE.has(c) && f.base.product.some(p => groupOf.get(p) === 'Clubs') ? 'Gold' : c)))];
    for (const k of ['place', 'people', 'shot']) f.base[k] = raw.r && raw.r[k] ? [raw.r[k]] : [];
    f.base.club = []; f.base.doing = []; f.base.tag = [];
    byId.set(f.id, f); apply(f, groupOf);
    return f;
  });
  /* A shirt, a hat or a hoodie comes in one color for each name: where only the picture says which, its photos vote. */
  const votes = new Map(), worn = files.filter(f => f.seen && f.base.product.length === 1 && WORN.has(groupOf.get(f.base.product[0])));
  for (const f of worn) if (f.base.color.length) { const v = votes.get(f.base.product[0]) || {}; v[f.base.color[0]] = (v[f.base.color[0]] || 0) + 1; votes.set(f.base.product[0], v); }
  for (const f of worn) { const v = votes.get(f.base.product[0]); if (v) { f.base.color = [Object.entries(v).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))[0][0]]; apply(f, groupOf); } }
  for (const f of files) if (f.shoot) { const s = shoots.get(f.shoot) || { key: f.shoot, ...shootName(f.shoot), files: [], last: '' }; s.files.push(f); if ((f.ad || '') > s.last) s.last = f.ad || ''; shoots.set(f.shoot, s); }
  for (const s of shoots.values()) { s.when = s.when || s.last.slice(0, 7); for (const f of s.files) f.when = s.when; }
  /* who took it: the person the shoot or the upload link names. f.by stays "who set each tag". */
  for (const f of files) f.shotBy = photographer(f, productWords);
  return { files, byId, groupOf, named: productWords, groups: [...groups].map(([name, set]) => ({ name, products: [...set].sort() })).sort((a, b) => rank(a.name) - rank(b.name) || a.name.localeCompare(b.name)), products: all.map(p => p.name).sort(),
    shoots: [...shoots.values()].sort((a, b) => b.when.localeCompare(a.when) || b.last.localeCompare(a.last)), links: data.links || [], changes: data.changes || [], synced: data.synced_at, owner: !!data.owner };
}
const PALE = new Set(['Cream', 'Tan']);   // no club comes in these: it is our gold in low sun
const WORN = new Set(['Polos', 'Hats', 'Hoodies', 'Quarter Zips']);
const ORDER = ['Clubs', 'Accessories', 'Polos', 'Hats', 'Hoodies', 'Quarter Zips'];
const rank = g => (g === 'Other' ? 99 : ORDER.indexOf(g) < 0 ? 98 : ORDER.indexOf(g));

/** Work out a file's tags again after a person set one. f.tags[kind] = the values, f.by[kind] = who set it. */
export function apply(f, groupOf) {
  const m = f.m || {}; f.tags = {}; f.by = {}; f.who = [...new Set(Object.values(m).map(x => x[1] || 'Someone'))];
  for (const k of KINDS) {
    const mine = m[k.id];
    let v = mine ? (mine[0] ? [mine[0]] : []) : (f.base[k.id] || []).filter(x => !(k.many && m[`${k.id}+${x}`] && !m[`${k.id}+${x}`][0]));
    /* the extra ones a person added: `product+Classic Polo` */
    if (k.many) for (const [key, x] of Object.entries(m)) if (x[0] && key.startsWith(k.id + '+') && !v.includes(x[0])) v = [...v, x[0]];
    if (k.id === 'shot') v = v.map(x => SHOT[x] || x);
    if (v.length > 1) v = v.filter(x => x !== NONE);
    f.tags[k.id] = v; if (mine) f.by[k.id] = mine[1] || 'Someone';
  }
  f.state = f.state0 !== 'archive' && m.state?.[0] ? (m.state[0] === RAW ? 'original' : 'ready') : f.state0;
  for (const [k, list] of [['pick', PICK], ['ads', ADS]]) { const v = m[k] ? m[k][0] : f.base[k]?.[0]; f[k] = list.includes(v) ? v : ''; if (m[k]) f.by[k] = m[k][1] || 'Someone'; }
  f.group = [...new Set(f.tags.product.map(p => groupOf.get(p)).filter(Boolean))];
  f.text = null;
  return f;
}
/** What to save so a file gains a value, or loses one: [kind, value] pairs. The first value of a kind replaces the guess;
 *  the next ones sit beside it. */
export function plus(f, kind, v) { const k = KIND[kind]; return k.many && (k.own || f.tags[kind].some(x => x !== NONE)) ? [[`${kind}+${v}`, v]] : [[kind, v]]; }
export function minus(f, kind, v) { const m = f.m || {}; return KIND[kind].many && !(m[kind] && m[kind][0] === v) ? [[`${kind}+${v}`, '']] : [[kind, '']]; }
/** One value for another. A single save when nothing else sits on the file. */
export function swap(f, kind, was, v) {
  const [off] = minus(f, kind, was), k = KIND[kind];
  if (!k.many || (f.tags[kind].length < 2 && !(f.m && f.m[`${kind}+${was}`]?.[0]))) return [[kind, v]];
  return [off, ...plus({ ...f, tags: { ...f.tags, [kind]: f.tags[kind].filter(x => x !== was) } }, kind, v)];
}
/** The orders a person can pick. The date is the day it was taken, or the day it was added when the camera did not say. */
export const SORTS = [['new', 'Newest first'], ['old', 'Oldest first'], ['name', 'Name, A to Z'], ['big', 'Biggest file first']];
/** Only a search has this one, and it starts with it: the order search() hands its files back in. */
export const BEST = ['best', 'Best match'];
export const dateOf = f => f.d || f.ad || '';
/** The day to go by: the camera's as it stands, and the day it was added in the person's own time. Added at 7:30 in the evening
 *  is today here, and already tomorrow in the time the worker keeps. */
const day = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const dayOf = f => ((f.d && f.d !== f.ad) || !/T\d/.test(f.ad || '') || !Date.parse(f.ad) ? dateOf(f).slice(0, 10) : day(new Date(f.ad)));
/** say = the name people see under a picture. A to Z goes by that, not by the name the file came in with. */
export function inOrder(list, how, say = caption) {
  if (how === BEST[0]) return [...list];
  const az = (a, b) => a.localeCompare(b, 'en', { numeric: true, sensitivity: 'base' }), name = (a, b) => az(a.title, b.title);
  if (how === 'name') { const said = new Map(list.map(f => [f, say(f)])); return [...list].sort((a, b) => az(said.get(a), said.get(b)) || dateOf(a).localeCompare(dateOf(b)) || name(a, b)); }
  const when = (a, b) => monthKey(a).localeCompare(monthKey(b)) || dateOf(a).localeCompare(dateOf(b));
  const by = { old: (a, b) => when(a, b) || name(a, b), big: (a, b) => (b.b || 0) - (a.b || 0) || name(a, b) }[how] || ((a, b) => when(b, a) || name(a, b));
  return [...list].sort(by);
}
/** "2026-10". A file in a shoot goes by its shoot's month, so a shoot is never split and "Find it in" agrees with the heading. */
export const monthKey = f => f.when || (/^\d{4}-\d{2}/.exec(dayOf(f)) || [''])[0];
const monthName = k => `${MONTHS[+k.slice(5, 7) - 1]} ${k.slice(0, 4)}`;
export const monthOf = f => (monthKey(f) ? monthName(monthKey(f)) : 'No date');
/** Names that read the same on one list get a short number, in date then name order: Map of id -> name. Hand it every file
 *  (not a filtered list) and a file keeps its number. A number that would make a name another file has is passed over. */
export function numbered(list, say = caption) {
  const by = new Map(), out = new Map();
  for (const f of list) { const n = say(f), k = n.toLowerCase(); if (!by.has(k)) by.set(k, []); by.get(k).push([f, n]); }
  const taken = new Set([...by].filter(([, l]) => l.length < 2).map(([k]) => k));
  for (const [, l] of [...by].sort(([a], [b]) => (a < b ? -1 : 1))) {
    let i = 0; const next = (f, n) => { for (;;) { i++; const s = f.t === 'video' && !/\bclip$/i.test(n) ? `${n}, clip ${i}` : `${n}${/\d$/.test(n) ? ',' : ''} ${i}`; if (!taken.has(s.toLowerCase())) { taken.add(s.toLowerCase()); return s; } } };
    l.sort(([a], [b]) => dateOf(a).localeCompare(dateOf(b)) || String(a.n).localeCompare(String(b.n), 'en', { numeric: true }) || String(a.id).localeCompare(String(b.id)));
    for (const [f, n] of l) out.set(f.id, l.length < 2 ? n : next(f, n));
  }
  return out;
}
/** The camera's own number at the end of a name pairs an edit with its raw, inside one shoot and within half a day: the
 *  number starts over, so a long shoot has two photos called DSC09737 (2 of 13 pairs were wrong before 2026-12-31). */
export function twins(files, f) {
  const n = x => (/(?:DSC|IMG_?)(\d{4,5})$/i.exec(x.n) || [])[1], mine = n(f); if (!mine || !f.shoot) return [];
  const near = x => (!f.d && !x.d) || Math.abs(Date.parse(x.d) - Date.parse(f.d)) < 432e5;
  return files.filter(x => x !== f && x.shoot === f.shoot && n(x) === mine && near(x) && x.state !== f.state && x.state !== 'archive');
}
/** A photo or clip that should have a product and has none. Logos, fonts, creator clips and the archive are not asked. */
export const needsProduct = f => f.state !== 'archive' && !!f.shoot && !f.tags.product.length && !f.m?.product?.[0];   // one a person took off waits for an answer again
/** The two kinds only a person can tag, and only where the question makes sense. */
export const asks = (f, kind) => f.t === 'photo' && f.state !== 'archive' && !f.tags[kind].length && !(f.m && f.m[kind])
  && (kind === 'doing' ? f.tags.people.some(p => p !== 'No people') && f.tags.shot.includes('Person shot') : !f.tags.product.length && f.tags.shot.some(s => s === 'Product shot' || s === 'Close up') && !!f.shoot);

/** Files with no answer, in groups one answer can likely file: the same shoot and folder, a person or a product in the
 *  frame (a golfer and a club on the ground are different questions), and shots taken close together. */
export function piles(files) {
  const by = new Map();
  for (const f of files) { const k = `${f.shoot || ''}|${f.part || ''}|${f.t}|${f.tags.people.some(p => p !== 'No people')}`; if (!by.has(k)) by.set(k, []); by.get(k).push(f); }
  const out = [];
  for (const list of by.values()) {
    list.sort((a, b) => (a.d || '').localeCompare(b.d || '') || a.n.localeCompare(b.n));
    let cur = null, was = 0;
    for (const f of list) { const t = Date.parse(f.d) || 0; if (!cur || (!f.part && t - was > 5 * 60e3)) out.push(cur = []); cur.push(f); was = t; }
  }
  return out.flatMap(l => (l[0].part ? [l] : cut(l))).sort((a, b) => b.length - a.length);
}
/* A long run with no folder name mixes products. It is cut at its longest pauses until one look can judge each piece. */
const cut = (l, max = 40) => {
  if (l.length <= max) return [l];
  let at = l.length >> 1, best = 0; const edge = Math.min(8, l.length >> 2);
  for (let i = edge; i <= l.length - edge; i++) { const gap = (Date.parse(l[i].d) || 0) - (Date.parse(l[i - 1].d) || 0); if (gap > best) { best = gap; at = i; } }
  return [...cut(l.slice(0, at), max), ...cut(l.slice(at), max)];
};

/* ---- search ---- */
const SKIP = new Set('a an the and or of in on at with for to from my our your all any it its is are has have just some me i we you can get give show find want need looking please that this these those there them shot shots file files by where his her he she they what whats who do does only something anything everything like taken but not without except dont doesnt didnt isnt arent wont cant'.split(' '));
/* The picture read calls wedges putters, so its club words never answer a search. */
const CLUBS = /\b(driver|iron|wedge|putter|hybrid|wood|club|clubhead)s?\b/gi;
const stem = w => (w.length > 4 && w.endsWith('ies') ? w.slice(0, -3) + 'y' : w.length > 3 && w.endsWith('s') && !w.endsWith('ss') ? w.slice(0, -1) : w);
const SAME = { __proto__: null, hitting: ['swing'], fairway: ['course'], outdoor: ['course'], outside: ['outdoor', 'course'], video: ['clip'], grey: ['gray'], gray: ['grey'], closeup: ['close'],
  headcover: ['cover'], shirt: ['polo'], cap: ['hat'], sweatshirt: ['hoodie'], pullover: ['zip'], club: ['clubs'] };   // what people call our products
/* Words for someone in the picture. The people tag answers them, so a tag of your own with "people" in it is not a golfer. */
const SOMEONE = new Set('person people human golfer player someone somebody wearing'.split(' '));
/* Who it is, only where the picture read says so in words. "Men's polo" is a shirt. Nothing here guesses it. */
const WOMAN = /\b(?:woman|girl|lady|female)\b|\b(?:women|girls|ladies|females)\b(?!['’])/i, MAN = /\b(?:man|guy|male|gentleman)\b|\b(?:men|guys|males|gentlemen)\b(?!['’])/i;
const WHO = { __proto__: null, woman: WOMAN, women: WOMAN, girl: WOMAN, lady: WOMAN, female: WOMAN, man: MAN, men: MAN, guy: MAN, male: MAN, gentleman: MAN, gentlemen: MAN };
/* "on a model", "being worn": someone is in the picture. "model" alone can be a putter's, so it needs one of these beside it. */
const WORN_BY = /\b(?:(?:being |is )?(?:worn|modell?ed)(?: by (?:an? |the )?(?:models?|persons?|people|someone|golfers?|players?))?|(?:on|with|by) (?:an? |the |real )*(?:models?|persons?|people|someone|body)|(?:models?|someone|somebody|people|persons?|golfers?|players?) (?:is |are )?wearing|(?<=\b(?:polo|shirt|hat|cap|hoodie|zip|glove|apparel|clothes) )models?)\b|^models?$/g;
/* Two names for one place. */
const SPOT = { __proto__: null, 'putting green': /\b(?:putting|practice) (?:green|surface)/i, 'putting surface': /\bputting (?:green|surface)/i, 'driving range': /\b(?:driving|practice) range/i };
/* Short ways to type a thing, swapped in before anything else. */
const SLANG = [[/\bblk\b/g, 'black'], [/\bwht\b/g, 'white'], [/\bq ?zips?\b/g, 'quarter zip'], [/\blids?\b/g, 'hat'], [/\bheadcvrs?\b/g, 'headcover'], [/\bsticks\b/g, 'clubs']];
const TEE = /\b(?:tee ?shirts?|t shirts?|tshirts?)\b/g;
/* What a golfer is doing. A file's own name or a person's tag is sure; the picture's words only make a possible match. */
const ACTION = { putting: ['putting', 'putt', 'putts'], swinging: ['swinging', 'swing', 'swings'], chipping: ['chipping', 'chip', 'chips'], driving: ['driving'], walking: ['walking', 'walk', 'walks'], holding: ['holding', 'holds'] };
const ACT = new Map(Object.entries(ACTION).flatMap(([k, l]) => l.map(w => [w, k])));
const PLACES = /\b(?:putting (?:greens?|surfaces?|mats?)|driving ranges?|walking paths?|swing tags?|hang tags?)\b/gi;   // places and things, not someone doing it
/* An ad idea -> what in the library may fit it. words = a file that says it itself, fits = a possible match. */
const person1 = f => f.tags.people.some(p => p !== 'No people'), seen = re => f => re.test(`${f.n} ${f.r?.words || ''}`.replace(/[_-]+/g, ' '));
const gift = f => isReady(f) && !person1(f) && f.group.some(g => g === 'Accessories' || g === 'Hats'), golfing = f => isReady(f) && person1(f) && f.tags.place.includes('On the course');
const IDEAS = [
  { re: /\bfathers? day\b|\bdads?\b|\bfathers?\b/, words: ['father', 'dad'], fits: f => golfing(f) || gift(f), first: golfing, says: "golfers on the course, and gifts like covers, towels and hats" },
  { re: /\bgifts?(?: ideas?| guide)?\b/, words: ['gift'], fits: gift, says: 'gifts like covers, towels and hats' },
  { re: /\bchristmas\b|\bholidays?\b|\bxmas\b/, words: ['christmas', 'holiday', 'xmas'], fits: seen(/\b(christmas|holiday|ornament|snow|snowy|wreath|gift box|wrapping)\b/i), says: 'pictures with holiday things in them' },
  { re: /\bfall\b|\bautumn\b/, words: ['fall', 'autumn'], fits: seen(/\b(autumn|fall (?:leaves|colors|foliage)|foliage|orange leaves|fallen leaves)\b/i), says: 'pictures with fall leaves or colors' },
  { re: /\bsummer\b/, words: ['summer'], fits: seen(/\b(summer|sunny|palm|palms)\b/i), says: 'sunny pictures and palm trees' },
  { re: /\bsunsets?\b|\bsunrise\b|\bgolden hour\b/, words: ['sunset', 'sunrise'], fits: seen(/\b(sunset|sunrise|dusk|golden (?:hour|light|sun)|low sun|evening)\b/i), says: 'pictures in low, warm sun' },
  { re: /\bfriends?\b|\bbuddies\b|\bfoursome\b/, words: ['friend', 'friends', 'buddies'], fits: f => f.tags.people.includes('Two or more'), says: 'two or more people' },
  { re: /\bstudio\b/, words: ['studio'], fits: f => f.tags.place.includes('White background'), says: 'white backgrounds too' },
];
/* "gold driver no people": the words after no are taken out, and only files with nobody in them stay. */
const NOBODY = /\b(?:(?:no|without|zero) (?:any |an? )?(?:people|persons?|golfers?|one|humans?|faces?|models?)|not (?:(?:on|with) )?(?:an? |any )?(?:models?|persons?|people|golfers?|someone)|not (?:being )?worn|nobody|noone)\b/;
/* Only a person marks what may run in ads. The three answers, and how people ask for them. */
const ADS_SAY = [[/\b(?:not (?:ok|okay|approved|cleared|allowed|safe)(?: to (?:use|run|go))? (?:for|in|as) (?:our |the |an? )?ads?|not for ads?)\b/, ADS[2]], [/\bask first\b/, ADS[1]],
  [/\b(?:ok|okay|okayed|approved|cleared|allowed|safe|usable|ready|marked)(?: to (?:use|run|go|be used))? (?:for|in|as|on) (?:our |the |an? |paid |meta )*ads?\b/, ADS[0]]];
/* The ads we made, not a creator's clip that came in for one. */
const MADE = /\b(?:(?:finished|final|our|past|old|live|running|campaign) ads?|(?:campaign|ad|ads) (?:graphics?|creatives?|designs?)|finished (?:campaigns?|graphics?))\b/;
const campaign = f => f.areas.has('campaigns');
/* "not raw", "without the logo", "hats that don't say lucky": what comes next is what they do not want. */
const NOT = '(?:not|without|except|isnt|arent|no|(?:dont|doesnt|didnt)(?: (?:say|have|show|want|need))?)(?: (?:a|an|any|the|my|our|with|really))*';
const HEAD = /\bhead covers?\b/g;
const flat = q => words(String(q || '').replace(/['’]/g, '')).join(' ');
const bag = s => new Set(words(s).flatMap(w => [w, stem(w)]));
export function indexOf(f) {
  if (f.text) return f.text;
  const people = f.tags.people.some(p => p !== 'No people') ? 'people person' : '';
  const own = [...Object.values(f.tags).flat().filter(v => v !== 'No people'), ...f.group, f.shoot && shootName(f.shoot).title, f.part, ...(f.st || []), ...(f.at || []).flat().map(plain)];
  const read = (f.r && f.r.words) || '';
  let act, hue, says, by;
  f.text = { sure: bag([f.title, f.n, f.creator, ...own, f.shoot, f.t === 'video' ? 'clip video' : f.t, people].join(' ')), maybe: bag(read.replace(CLUBS, ' ')), own: [f.creator, ...own],
    /* whose photos they are, for the team: a visitor's copy of a file has no such name on it */
    get by() { return (by ||= new Set([f.from, f.shotBy].flatMap(pieces))); },
    get says() { return (says ||= ` ${words([f.n, f.title, ...own].join(' ')).map(stem).join(' ')} `); },
    get act() { return (act ||= bag(read.replace(PLACES, ' '))); },
    /* what a color word is asked of, on a file with a color tag: not the "White" of a white background in its name or place */
    get hue() { return (hue ||= f.tags.color.length ? bag([...f.tags.color, ...f.tags.product, ...f.tags.tag, ...(f.st || [])].join(' ')) : this.sure); } };
  return f.text;
}
const has = (set, w) => { if (set.has(w)) return true; if (w.length < 3) return false; for (const x of set) if (x.startsWith(w)) return true; return false; };
const reading = f => f.r?.words || '';
/* A person's name in pieces, without accents: "José Núñez" is jose and nunez. */
const pieces = who => (String(who || '').normalize('NFC').match(LETTERS) || []).map(fold);
/* ---- what makes a better match ---- */
/* A logo, a printed pattern or an ad, and not a photo of something: by where it is filed, or by a picture that is a logo on a
   plain background. */
const flatArt = f => campaign(f) || f.areas.has('brand') || f.tags.place.includes('Graphic')
  || (/\b(?:logo|graphic|banner)s?\b/i.test(reading(f).split(/\b(?:with|on|in|featuring|for|at|against|and)\b/i)[0]) && /\bbackground\b/i.test(reading(f)) && !/\b(?:caps?|hats?|polos?|shirts?|hood|hoodies?|zip|garment|gloves?|covers?|clubs?|club ?heads?|heads?|balls?|towels?|bags?|grips?)\b/i.test(reading(f)));
const ART = /\b(?:graphics?|logos?|ads?|campaigns?|carousels?|banners?|brand|fonts?|emblems?|swatch(?:es)?|patterns?|palettes?|icons?|designs?)\b/;
/* Is the product really in the picture? A photo filed under a wedge can be of the cap beside it. */
const LOOKS = { __proto__: null, Clubs: /\b(?:clubs?|club ?heads?|irons?|wedges?|putters?|drivers?|hybrids?|heads?)\b/i, Polos: /\b(?:polos?|shirts?)\b/i, Hats: /\b(?:hats?|caps?|visors?|beanies?)\b/i, Hoodies: /\b(?:hoodies?|hooded|sweatshirts?)\b/i, 'Quarter Zips': /\b(?:zip|zips|zipper|pullovers?|jackets?)\b/i };
const lastWord = p => stem(words(p).pop() || '');
const lastWords = files => new Set([...new Set(files.flatMap(f => f.tags.product))].map(lastWord));
const shows = f => f.group.some(g => LOOKS[g]?.test(reading(f))) || f.tags.product.some(p => has(indexOf(f).maybe, lastWord(p)));
/* The things asked for, by name: "putter cover" asks for a cover, "hat and towel" for both. line = the words as they were typed. */
function asksFor(files, line) {
  const last = lastWords(files), is = w => !!w && [w, ...(SAME[w] || [])].some(x => last.has(x));
  return new Set(line.filter((w, i) => is(w) && !is(line[i + 1])).flatMap(w => [w, ...(SAME[w] || [])]));
}
/* How a picture read says "a white polo": the color, at most three words, then what that product is called there. An "and" ends
   it: a white cap and black polo is not one. */
function colorOf(files, w, next) {
  const mine = next ? [next, ...(SAME[next] || [])] : [], own = new Set([...new Set(files.flatMap(f => f.tags.product))].filter(p => mine.includes(lastWord(p)))), g = new Set(own.size ? files.filter(f => f.tags.product.some(p => own.has(p))).flatMap(f => f.group) : []); if (!g.size) return null;
  return new RegExp(`\\b(?:${[w, ...(SAME[w] || [])].join('|')})\\w*(?: and \\w+)?(?:[ -](?!and\\b)\\w+){0,3}[ -](?:${[...g].map(x => LOOKS[x]?.source).filter(Boolean).concat(`${next}s?\\b`).join('|')})`, 'i');
}
/* Only what was asked for, that and something else, or neither: 0, 1 or 2. */
const among = things => f => { const l = f.tags.product.map(p => things.has(lastWord(p))); return !l.includes(true) ? 2 : l.every(Boolean) ? 0 : 1; };
/* One letter wrong, missing, extra or swapped: "havok" is "havoc". */
function near(a, b) {
  if (Math.abs(a.length - b.length) > 1) return false; let i = 0; while (i < a.length && a[i] === b[i]) i++;
  return a.slice(i + 1) === b.slice(i + 1) || a.slice(i + 1) === b.slice(i) || a.slice(i) === b.slice(i + 1) || (a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2));
}
/* A slip of the finger, and nothing else: one letter left out, two swapped, one typed twice or once too few, or one that sounds
   the same ("havok"). In a word of 6 letters or more also the key next to it, or the wrong vowel. The first letter has to be
   right. Any other letter that differs makes another word: a wallet is no mallet. */
const heard = w => w.replace(/ck|[cq]/g, 'k').replace(/y/g, 'i').replace(/z/g, 's').replace(/(.)\1+/g, '$1');
const ROWS = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'], key = c => { const r = ROWS.findIndex(x => x.includes(c)); return [r, ROWS[r].indexOf(c) + r / 2]; };
const beside = (a, b) => { const [r, x] = key(a), [q, y] = key(b); return Math.abs(r - q) < 2 && Math.abs(x - y) <= 1; }, vowels = /^[aeiou]{2}$/;
const lost = (a, b) => b.length === a.length + 1 && near(a, b), swapped = (a, b) => a.length === b.length && [...a].sort().join() === [...b].sort().join();
function slip(w, x) {
  if (w[0] !== x[0]) return false; if (heard(w) === heard(x)) return true; if (w.length > 5 && lost(heard(w), heard(x))) return true; if (!near(w, x)) return false;
  let i = 0; while (w[i] === x[i]) i++;
  return lost(w, x) || swapped(w, x) || (w.length > 5 && w.length === x.length && (beside(w[i], x[i]) || vowels.test(w[i] + x[i])));
}
/* Real words and first names that are still one slip from a word of ours, or of a product that may come. Found by running a
   dictionary through this. */
const REAL = new Set(('access archie bade band batter battle bet bitter brad butter career carer carved chopper chopping clan classy clever clothed coal coarse cooper corral cram cris cruised cub curse derail dike diver diving drier ellipse fatter fiend fried gary grid hart heat heater ion lather loos lucy maker marco marked market mate matter millet ' +
  'moore mullet packed paced pallet parson path patter patting payer petting pint pitting placer placid played plier pool potter potting quartet redder robber sand shat shout simmer singing slater soot spatter splitter stain stale sticker stoke strike striker subset summed sunray tiller toll tracker waking walling winner').split(' '));
/* A word nothing knows, one letter from exactly one word the library does know (names of products, tags, folders, people). */
function fixed(w, files) {
  if (w.length < 4 || REAL.has(w) || REAL.has(stem(w)) || /\d/.test(w)) return '';
  const can = new Set(); for (const f of files) { const t = indexOf(f); t.known ||= words([...t.own, f.shoot ? shootName(f.shoot).who : ''].join(' ')).filter(x => /^[a-z]{4,}$/.test(x)); for (const x of t.known) if (slip(w, x)) can.add(x); }
  for (const x of [...Object.keys(ACTION), ...IDEAS.flatMap(i => i.words)]) if (x.length > 3 && slip(w, x)) can.add(x);
  if (new Set([...can].map(stem)).size !== 1) return '';
  return [...can].sort((a, b) => Math.abs(a.length - w.length) - Math.abs(b.length - w.length) || a.localeCompare(b))[0];
}
/* ---- words that are really filters ---- */
const THINGS = 'polos?|hats?|hoodies?|covers?|clubs?|drivers?|wedges?|putters?|irons?|hybrids?|gloves?|towels?|shirts?|caps?';
const ON_WHITE = new RegExp(`\\b(?:on (?:a )?white(?: background| backdrop| bg)?|white (?:background|backdrop|bg))\\b(?! (?:${THINGS})\\b)`);
const ON_GREEN = new RegExp(`\\bon (?:the |a )?green\\b(?! (?:${THINGS})\\b)`);
/* No tag says "green", only "On the course". The ones whose picture says it come first. */
const green = f => +/\bputting surface\b|\b(?:on|onto|near|beside|by|off|of|across|to|from) (?:(?:the|a|an|golf|putting|sunlit|manicured) )*green\b(?! (?:grass|turf|fairway|course|background|polo|hoodie|hat|cap))/i.test(f.r?.words || '');
/* What a file has to say before "not that" is sure: one with no place tag may well be on white. */
const told = { __proto__: null, place: f => f.tags.place.length, shot: f => f.tags.shot.length, shape: f => shape(f).length };
/* Takes the filters out of what was typed. now = the day "last month" is counted from. A "not" in front turns one around. */
function filtersIn(s, now) {
  const out = [], take = (re, make) => { s = s.replace(new RegExp(`(?:\\b(${NOT}) )?${re.source}`), (all, no, ...m) => { const f = make(all, ...m); if (!f) return all; out.push({ word: all.trim(), ...f, ...(no ? { value: `Not ${f.value}`, label: `not ${f.label}`, first: undefined, test: x => (f.test(x) ? 0 : told[f.id] && !told[f.id](x) ? 1 : 2) } : {}) }); return ' '; }); };
  const when = (label, test) => ({ id: 'date', value: label, label, test, weight: 10 });
  const monthIs = k => when(monthName(k), f => monthKey(f) === k), days = (label, a, b) => when(label, f => { const d = dayOf(f); return d >= day(a) && d <= day(b); });
  const back = n => { const d = new Date(now); d.setDate(d.getDate() - n); return d; }, monday = (now.getDay() + 6) % 7, ym = (y, m) => day(new Date(y, m, 1)).slice(0, 7);
  take(/\btoday\b/, () => days('Today', now, now));
  take(/\byesterday\b/, () => days('Yesterday', back(1), back(1)));
  take(/\bthis week\b/, () => days('This week', back(monday), now));
  take(/\blast week\b/, () => days('Last week', back(monday + 7), back(monday + 1)));
  take(/\bthis month\b/, () => monthIs(ym(now.getFullYear(), now.getMonth())));
  take(/\blast month\b/, () => monthIs(ym(now.getFullYear(), now.getMonth() - 1)));
  /* "may" and "march" are words too, so they need "from", "in" or a year beside them */
  take(/\b(?:(from|in) )?(january|february|march|april|may|june|july|august|september|october|november|december|jan|feb|apr|jun|jul|aug|sept|sep|oct|nov|dec)\b(?: (20\d\d)\b)?/, (all, from, name, year) => {
    if ((name === 'may' || name === 'march') && !from && !year) return null;
    const m = MONTHS.findIndex(x => x.toLowerCase().startsWith(name.slice(0, 3)));
    return monthIs(ym(+year || now.getFullYear() - (m > now.getMonth() ? 1 : 0), m));
  });
  const one = (id, value, label, test, weight = 40) => ({ id, value, label, test, weight });
  for (const [re, v] of ADS_SAY) take(re, () => ({ ...one('ads', v, v, f => f.ads === v, 200), hard: true }));
  take(ON_WHITE, () => one('place', 'White background', 'on white', f => f.tags.place.includes('White background'), 50));
  for (const [re, v] of [[/\bproduct shots?\b/, 'Product shot'], [/\bperson shots?\b/, 'Person shot'], [/\bclose ?ups?\b/, 'Close up'], [/\bwide (?:views?|shots?)\b/, 'Wide view']]) take(re, () => one('shot', v, v.toLowerCase(), f => f.tags.shot.includes(v), 55));
  take(ON_GREEN, () => ({ ...one('place', 'On the course', 'on the course', f => f.tags.place.includes('On the course'), 50), first: green }));
  /* people say "photos" for anything, so it goes before any word that was typed: "patrick photos" are Patrick's clips */
  take(/\b(?:photos?|pictures?|pics?|images?)\b/, () => one('type', 'Photos', 'photos', f => f.t === 'photo', 50));
  take(/\b(?:clips?|videos?)\b/, () => one('type', 'Clips', 'clips', f => f.t === 'video', 50));
  const footage = f => /(^|_)raw[-_ ]?video/i.test(f.n);
  take(/\braws?\b/, () => one('state', RAW, 'raw', f => f.state === 'original' || footage(f)));
  take(/\bready\b/, () => one('state', READY, 'ready', f => isReady(f) && !footage(f)));
  take(/\b(?:vertical|tall|portrait)\b/, () => one('shape', 'Tall', 'tall', f => shape(f)[0] === 'Tall'));
  take(/\b(?:horizontal|landscape|wide(?! view| shot))\b/, () => one('shape', 'Wide', 'wide', f => shape(f)[0] === 'Wide'));
  take(/\bsquare\b/, () => one('shape', 'Square', 'square', f => shape(f)[0] === 'Square'));
  take(/\bbest\b/, () => one('pick', 'Best', 'best', f => f.pick === 'Best'));
  let sort = '';
  s = s.replace(/\b(?:newest|latest|new)\b/g, () => { sort = 'new'; return ' '; });
  if (sort) out.push({ word: 'newest', id: 'sort', value: 'new', label: 'Newest first' });
  return { s, out, sort };
}
/* Everything typed, taken apart: the filters, the ad ideas, and the words left to find. */
function read(files, q, today) {
  /* a whole name first, before "Park" is a place or "Green" a color, and in any alphabet */
  let who = null, typed = String(q || ''); const plainly = fold(typed);
  for (const p of [...new Set(files.flatMap(f => [f.from, f.shotBy]))].map(pieces).filter(p => p.length > 1 || /[^a-z]/.test(p[0] || '')).sort((a, b) => b.join('').length - a.join('').length)) {
    const m = new RegExp(`(?<![\\p{L}\\p{N}])${p.join("[\\s._'’-]*")}(?![\\p{L}\\p{N}])`, 'u').exec(plainly); if (!m) continue;
    who = { said: m[0], p }; typed = plainly.slice(0, m.index) + ' ' + plainly.slice(m.index + m[0].length); break;
  }
  let s = flat(/[^\x00-\x7f]/.test(typed) ? fold(typed) : typed);
  for (const [re, to] of SLANG) s = s.replace(re, to);
  if (s.match(TEE) && !files.some(f => indexOf(f).sure.has('tee'))) s = s.replace(TEE, 'polo');
  s = s.replace(HEAD, 'headcover');
  const nobody = NOBODY.test(s); s = s.replace(NOBODY, ' ');
  const now = today ? new Date(typeof today === 'string' ? today + 'T12:00:00' : today) : new Date();
  /* a putting green is a place, so it is looked for whole, before "putting" is read as what someone does */
  const spots = [], out = []; s = s.replace(new RegExp(`(?:\\b(${NOT}) )?${PLACES.source}`, 'g'), (all, no) => { (no ? out : spots).push(all); return ' '; });
  const f = filtersIn(s, now); s = f.s;
  let made = '', worn = ''; s = s.replace(MADE, all => { made = all; return ' '; }); s = s.trim().replace(WORN_BY, all => { worn ||= all.trim(); return ' '; });
  s = s.replace(new RegExp(`\\b(${NOT}) (\\w+)`, 'g'), (all, no, w) => { if (SKIP.has(w) || /^no products?$/.test(all)) return all; out.push([w, all]); return ' '; });
  const ideas = [];
  for (const i of IDEAS) { const m = i.re.exec(s); if (m) { ideas.push({ ...i, said: m[0] }); s = s.replace(i.re, ' '); } }
  return { nobody, spots, not: out, filters: f.out, sort: f.sort, ideas, who, made, worn, line: words(s), asked: words(s).filter(w => !SKIP.has(w)) };
}
/** { hit, maybe, next, want, left, read, said, notes, loose, filters, sort, looked }: every word found in the names, folders and
 *  tags, then files where something came only from the picture, each with the best match first. A word no file has is fixed when
 *  it is one letter off (`read`, and `said` = all of it as it was read), or left out (`left`). When nothing has all of it, what
 *  gets in the way is dropped and named (`loose`), the product kept longest. next = { files, out }: when only a few have all of
 *  it, the ones that miss one thing, and what. notes = what else to tell them, in whole sentences. ads = they asked for our ads.
 *  filters = what was understood as a filter, [{ id, value, label, word }], "Not ..." for one turned around; sort = 'new' when they asked for the newest;
 *  looked = what was looked for when the words were an ad idea. today = the day dates are counted from. look = a
 *  visitor's copy, which never holds the ads marks, so it cannot say that nothing is marked. */
export function search(files, q, { today, look } = {}) {
  const { nobody, spots, not, filters, sort, ideas, who, made, worn, line, asked } = read(files, q, today), all = files, left = [], readAs = [], notes = [], terms = [], mended = new Map();
  if (nobody) files = files.filter(f => f.tags.people.includes('No people'));
  const friday = /black\W*friday/i.test(q), names = bag(all.flatMap(f => f.tags.product).join(' ')), colors = new Set([...COLOR_LIST.flatMap(words), 'grey']);
  /* part of a photographer's name finds their photos, unless it is a product or a color too */
  const theirs = (f, w) => !names.has(w) && !colors.has(w) && indexOf(f).by.has(w);
  const inAny = w => all.some(f => { const t = indexOf(f); return has(t.sure, w) || has(t.maybe, w) || theirs(f, w); }), like = w => SAME[w] || [];
  /* someone is what the picture is of, not a hand at its edge */
  const whole = f => person1(f) && f.tags.shot.includes('Person shot'), anyone = (label, quiet) => ({ label, quiet, weight: quiet ? 70 : 80, full: whole, of: f => (person1(f) ? 2 : 0) });
  const wordTerm = (w, next) => {
    const doing = ACT.get(w), forms = doing && ACTION[doing];
    if (doing) return { label: doing, weight: 100, of: f => { const t = indexOf(f); return forms.some(x => t.sure.has(x)) ? 2 : forms.some(x => t.act.has(x)) ? 1 : 0; } };
    if (w === 'ad') return { label: w, weight: 80, first: campaign, of: f => (campaign(f) || ['ad', 'ads'].some(x => indexOf(f).sure.has(x)) ? 2 : indexOf(f).maybe.has(w) ? 1 : 0) };
    if (SOMEONE.has(w)) return { label: w, weight: names.has(w) ? 1000 : 80, full: whole, of: f => { const t = indexOf(f); return person1(f) || (names.has(w) ? has(t.sure, w) : t.sure.has(w)) ? 2 : t.maybe.has(w) ? 1 : 0; } };
    if (WHO[w]) return { label: w, weight: 80, full: whole, of: f => (indexOf(f).sure.has(w) ? 2 : WHO[w].test(reading(f)) ? 1 : 0) };
    const alt = [w, ...like(w)], hue = colors.has(w) && !friday, seen = f => alt.some(x => has(indexOf(f).maybe, x));
    /* "white polo": a white polo in the picture, not a black one under a white cap */
    const on1 = hue && colorOf(all, w, next);
    return { label: w, full: hue ? f => !!f.by.color || (on1 ? on1.test(reading(f)) : f.seen || seen(f)) : alt.some(x => names.has(x)) ? f => shows(f) || seen(f) : undefined, weight: colors.has(w) ? 60 : alt.some(x => names.has(x)) ? 1000 : 80, of: f => { const t = indexOf(f), sure = hue ? t.hue : t.sure; return theirs(f, w) || alt.some(x => has(sure, x)) ? 2 : alt.some(x => has(t.maybe, x)) ? 1 : 0; } };
  };
  const spotTerm = said => {
    const w = words(said).map(stem), whole = w.join(' '), re = SPOT[whole];
    return { label: said, weight: 100, of: f => { const t = indexOf(f); return t.says.includes(` ${whole} `) ? 2 : re?.test(f.r?.words || '') || w.every(x => has(t.maybe, x)) ? 1 : 0; } };
  };
  /* "not black", "no covers": only a tag can say so for sure. A file with no such tag, or whose picture says it all the same, is a
     possible match or none. */
  const notTerm = (word, said) => {
    const w = stem(word), alt = [w, ...like(w)], seen = new Map(), of = (f, k) => (k === 'product' ? [...f.tags.product, ...f.group] : f.tags[k]).filter(v => v !== NONE && v !== 'No people');
    const says = v => { if (!seen.has(v)) { const b = bag(v); seen.set(v, alt.some(x => has(b, x))); } return seen.get(v); }, kinds = (colors.has(w) ? ['color'] : KINDS.map(k => k.id)).filter(k => all.some(f => of(f, k).some(says)));
    return kinds.length && { label: said, weight: 90, hard: true, of: f => (kinds.some(k => of(f, k).some(says)) ? 0 : (kinds.some(k => of(f, k).length) ? 2 : 1) - (!(colors.has(w) && f.tags.color.length) && alt.some(x => has(indexOf(f).maybe, x)) ? 1 : 0)) };
  };
  for (const [i, raw] of asked.entries()) {
    let w = stem(raw);
    if (ACT.has(raw)) w = raw; else if (raw === 'ads') w = 'ad';
    /* "men's polo" is who a shirt is for, not who is in the picture: a tag or a name says it, or nothing does. */
    if (/^(?:wo)?mens$/.test(raw)) { const re = new RegExp(`\\b${raw.slice(0, -1)}['’]?s\\b`, 'i'), of = f => (re.test([f.n, ...Object.values(f.tags).flat()].join(' ')) ? 2 : 0); if (all.some(of)) terms.push({ label: raw, weight: 80, of }); else notes.push(`No tag says ${raw.slice(0, -1)}'s, so that was left out.`); continue; }
    /* a person either way. Which one, only where a picture says so. */
    if (WHO[w]) { const t = wordTerm(w); if (all.some(t.of)) terms.push(t); else notes.push(`No photo says ${raw}. These show a person.`); if (!terms.some(x => x.quiet)) terms.push(anyone(w, true)); continue; }
    if (SOMEONE.has(w) || w === 'ad' ? !all.some(wordTerm(w).of) : !(ACT.has(w) ? all.some(f => ACTION[ACT.get(w)].some(x => indexOf(f).sure.has(x) || indexOf(f).act.has(x))) : inAny(w) || like(w).some(inAny))) {
      const fix = ACT.has(raw) || SOMEONE.has(w) || w === 'ad' ? '' : fixed(raw, all); if (!fix) { left.push(raw); continue; }
      readAs.push(fix); mended.set(raw, fix); w = ACT.has(fix) ? fix : stem(fix);
    }
    terms.push([w, asked[i + 1]]);
  }
  /* made only now, so a color meets the next word as it was read: "blak puter" is "black putter" in every way */
  for (const [i, t] of terms.entries()) if (Array.isArray(t)) terms[i] = wordTerm(t[0], stem(mended.get(t[1]) || t[1] || ''));
  if (who) terms.push({ label: who.said, weight: 500, of: f => { const t = indexOf(f); return who.p.every(x => t.by.has(x) || t.sure.has(x)) ? 2 : 0; } });
  if (made) { if (all.some(campaign)) terms.push({ label: made, weight: 200, of: f => (campaign(f) ? 2 : 0) }); else left.push(made); }
  if (worn) { if (all.some(person1)) terms.push(anyone(worn)); else left.push(worn); }
  const looked = [];
  for (const i of ideas) {
    const own = f => { const t = indexOf(f); return i.words.some(w => t.sure.has(w)); }, t = { label: i.said, weight: 100, says: i.says, first: i.first, full: f => own(f) || bag(reading(f)).has(stem(i.said)), of: f => (own(f) ? 2 : !held(f) && i.fits(f) ? 1 : 0) };
    if (all.some(t.of)) terms.push(t); else left.push(i.said);
  }
  for (const x of filters) if (x.id === 'ads' && !all.some(x.test)) notes.push(look ? 'This link does not say what is OK for ads. Ask before you use one in an ad.' : `No photo is marked ${x.value} yet.`); else if (x.test) terms.push({ label: x.label, weight: x.weight, first: x.first, hard: x.hard || /^Not /.test(x.value), of: f => { const n = x.test(f); return n === true ? 2 : +n; } });
  for (const said of spots) { const t = spotTerm(said); if (all.some(t.of)) terms.push(t); else left.push(said); }
  for (const x of not) { const t = Array.isArray(x) && notTerm(...x); if (t) terms.push(t); else left.push(Array.isArray(x) ? x[1] : x); }
  const chips = filters.map(({ id, value, label, word }) => ({ id, value, label, word }));
  if (nobody) chips.push({ id: 'people', value: 'No people', label: 'No people', word: 'no people' });
  const things = asksFor(all, line.map(w => stem(mended.get(w) || w))), place = among(things), art = ART.test(flat(q)), clips = filters.some(x => x.value === 'Clips');
  /* The best match first: the thing asked for, then how much of what was typed the file has (its tags, its name and its picture
     all say it), then finished before raw, a photo before a clip, and both before a logo or an ad. Then the newest. */
  const best = (l, ask) => {
    if (sort) return inOrder(l, sort); const lead = ask.find(t => t.first)?.first;
    const at = new Map(l.map(f => [f, [things.size ? place(f) : 0, lead && !lead(f) ? 1 : 0, -ask.reduce((n, t) => n + t.of(f) + (!t.full || t.full(f) ? 2 : 0), 0), held(f) ? 2 : f.state === 'original' ? 1 : 0, !art && flatArt(f) ? 2 : (f.t === 'video') === clips ? 0 : 1]]));
    return inOrder(l, 'new').sort((a, b) => { const x = at.get(a), y = at.get(b), i = x.findIndex((n, k) => n !== y[k]); return i < 0 ? 0 : x[i] - y[i]; });
  };
  const named1 = l => l.filter(t => !t.quiet).map(t => t.label), said = [...mended].reduce((t, [a, b]) => t.replace(new RegExp(`\\b${a}\\b`, 'i'), b), String(q || '').trim());
  const done = (hit, maybe, more, ask = []) => ({ hit: best(hit, ask), maybe: best(maybe, ask), next: null, want: named1(terms), left, read: readAs, said: readAs.length ? said : '', notes, filters: chips, sort, looked: looked.join(' '), ads: !!made || asked.some(x => x === 'ad' || x === 'ads'), ...more });
  if (!terms.length) { const whole = sort || (nobody && (!left.length || !asked.length)); return done(whole ? [...files] : [], [], { want: nobody ? ['no people'] : [] }); }
  /* Every file has all of it, some of it or none. The ones with the most are the answer, so what is left out is only what was in
     the way: a color that fits is never lost to two words that do not. */
  const some = new Map(); let most = 0;
  for (const f of files) {
    let sum = 0, which = '', sure = 'hit'; for (const t of terms) { const n = t.of(f); which += n ? 1 : 0; if (n) sum += t.weight; if (n === 1) sure = 'maybe'; }
    if (!sum) continue; if (sum > most) most = sum;
    if (!some.has(which)) some.set(which, { sum, hit: [], maybe: [], ask: terms.filter((t, i) => which[i] === '1') }); some.get(which)[sure].push(f);
  }
  const many = x => x.hit.length + x.maybe.length, worth = x => (x.hit.length ? 5e4 : 0) + many(x), top = l => l.sort((a, b) => b.sum - a.sum || worth(b) - worth(a))[0];
  const got = top([...some.values()]) || { hit: [], maybe: [], ask: terms }, out = x => terms.filter(t => !x.ask.includes(t)), loose = named1(out(got));
  /* Only a few have all of it: then the ones that miss a color or a place are worth a look. Never another product, and never
     what they said they do not want. */
  const also = !loose.length && many(got) && many(got) < FEW && top([...some.values()].filter(x => x !== got && x.sum * 2 > most && !out(x).some(t => t.hard || t.quiet || t.weight >= 500)));
  for (const t of got.ask) if (t.says) looked.push(`For "${t.label}" this shows ${t.says}. Check each one.`);
  return done(got.hit, got.maybe, { loose, next: also ? { files: nearest([...best(also.hit, also.ask), ...best(also.maybe, also.ask)], named1(out(also))), out: named1(out(also)) } : null }, got.ask);
}
const FEW = 8;
/* What looks most like a color we do not have: a blue before a white when somebody asks for navy. */
const KIN = { __proto__: null, navy: ['Blue', 'Deep teal', 'Black'], blue: ['Navy', 'Baby blue', 'Deep teal', 'Teal'], teal: ['Deep teal', 'Blue', 'Green'], green: ['Teal', 'Deep teal'], cream: ['White', 'Tan'], tan: ['Cream', 'Gold'], white: ['Cream', 'Silver'], gray: ['Silver', 'Black'], grey: ['Silver', 'Black'], silver: ['Gray', 'White'], black: ['Navy', 'Gray'], gold: ['Tan'], pink: ['Red'], red: ['Pink'] };
const nearest = (l, out) => { const k = out.map(w => KIN[String(w).toLowerCase()]).find(Boolean); if (!k) return l; const at = new Map(l.map(f => { const i = Math.min(...f.tags.color.map(c => k.indexOf(c)).filter(x => x >= 0)); return [f, i === Infinity ? k.length : i]; })); return [...l].sort((a, b) => at.get(a) - at.get(b)); };
/** "Hats" asks for hats first, then for a hat beside something else, then for what only mentions one: 0, 1 or 2 by the
 *  files' products. "On the green" asks for the ones whose picture says so first. Null when nothing comes first. */
export function called(files, q) {
  const { asked, filters } = read(files, q), raw = asked.pop() || '', last = lastWords(files), known = w => (w ? [w, ...(SAME[w] || [])].filter(x => last.has(x)) : []);
  let mine = known(stem(raw)); if (!mine.length && raw.length > 3 && !REAL.has(raw)) { const near1 = [...last].filter(x => slip(stem(raw), x)); if (near1.length === 1) mine = known(near1[0]); }   // "puter" asks for putters first too
  const place = among(new Set(mine)), first = filters.find(x => x.first)?.first;
  return first ? f => (mine.length ? place(f) * 2 : 0) + (first(f) ? 0 : 1) : mine.length ? place : null;
}
/** Files that carry the same value and sit nearest by name: the ones likely wrong too. */
export function alike(files, f, kind, value, max = 24) {
  const same = files.filter(x => x !== f && x.state !== 'archive' && x.shoot === f.shoot && (f.shoot ? x.part === f.part : x.tags.product[0] === f.tags.product[0]) && !x.by[kind] && x.tags[kind].includes(value));
  const i = f.d || ''; return same.sort((a, b) => Math.abs(Date.parse(a.d) - Date.parse(i)) - Math.abs(Date.parse(b.d) - Date.parse(i)) || a.n.localeCompare(b.n)).slice(0, max);
}
/* ---- a look-only link: what it covers, and what of a file may leave ---- */
const SHOWN = ['products', 'shoots', 'brand', 'campaigns'];
const RAWS = /^(originals?|raws?|unedited)\b/i;
/* In a folder for raw files, at any depth, and no person has said it is ready. */
const rawFolder = f => f.m?.state?.[0] !== READY && [...(f.at || []), String(f.sf || '').split('/')].some(p => p.some(x => RAWS.test(x.trim())));
/** Is a file inside a link ({ kind: all | product | shoot, value, raw })? Photos and clips only, never a document. EVERY
 *  folder it sits in must be one named above, so the archive, a creator's own clips and any new folder in Air stay in.
 *  A set is files a person picked, and still only those the rules let out. One that came in on an upload link stays in
 *  until someone here marks it ready, raw, or picks it by hand. One marked "No" or "Not for ads" never goes. */
export const unseen = f => !!f.up && !f.m?.state?.[0];
export const inLook = (f, { kind, value, raw, ids }) => f.t !== 'document' && !held(f) && (kind === 'set' || !unseen(f)) && (!!f.shoot || f.areas.size > 0) && [...f.areas].every(a => SHOWN.includes(a))
  && (!!raw || (f.state === 'ready' && !rawFolder(f)))
  && (kind === 'product' ? f.tags.product.includes(value) : kind === 'shoot' ? f.shoot === value : kind === 'set' ? !!ids?.has(f.id) : kind === 'all');
/** Why a file stays off a link it was asked for: doc = not a photo or a clip, team = its folder is ours alone, raw = not
 *  edited, and the link is for ready files, no = someone marked it "No" or "Not for ads", new = it came in on an upload link and
 *  nobody said it is ready. Empty when it goes. */
export const whyOut = (f, l) => (inLook(f, l) ? '' : f.t === 'document' ? 'doc' : !(f.shoot || f.areas.size) || ![...f.areas].every(a => SHOWN.includes(a)) ? 'team' : held(f) ? 'no' : !l.raw && (f.state !== 'ready' || rawFolder(f)) ? 'raw' : 'new');
/** A set keeps its files' ids, in the order they were picked, as its value. asLook makes them quick to ask. */
export const asLook = l => { if (l.kind !== 'set') return l; let ids = []; try { ids = JSON.parse(l.value); } catch { /* an empty set shows nothing */ } return { ...l, ids: new Set(Array.isArray(ids) ? ids : []) }; };
/** The files inside a link, a set in the order it was picked. */
export function lookFiles(files, link) {
  const l = asLook(link), list = files.filter(f => inLook(f, l)); if (!l.ids) return list;
  const at = new Map([...l.ids].map((id, i) => [id, i])); return list.sort((a, b) => at.get(a.id) - at.get(b.id));
}
/** The most one link of picked files, or one download, can hold. A plain zip ends just under 4 GiB (4.29 GB). */
export const MOST = 250, MOST_BYTES = 4.28e9;
export const weigh = list => list.reduce((n, f) => n + (+f.b || 0), 0);
export const fits = list => list.length > 0 && list.length <= MOST && weigh(list) <= MOST_BYTES;
/** A short, stable name for a file in a download's address: 40 bits of its id, read back only among files already allowed. */
export const short = f => String(f.id).replace(/^(air|up)-/, '').slice(0, 10);
/** What a file is called once it is on someone's computer. A camera's own name says nothing, so the product
 *  goes in front of it. The number stays: it pairs an edit with its raw. */
const startWith = (n, own) => (!own || n.toLowerCase().startsWith(own.toLowerCase() + '_') ? n : `${own}_${n}`);
const unOwn = (n, own) => (own && n.toLowerCase().startsWith(own.toLowerCase() + '_') ? n.slice(own.length + 1) : n);
export const fileName = f => { const n = unOwn(f.n, f.own); return startWith(/^(copy of )?[_a-z0-9]{0,5}[_ -]?\d{1,6}( ?\(\d+\)| copy)?$|^photo \w{3} \d|^copy_[\da-f]{8}-/i.test(n) ? named({ ...f, n, areas: new Set(), creator: '' }).replace(/[\\/:*?"<>|,]+/g, ' ').replace(/ {2,}/g, ' ') : n, f.own); };
/** Is a shoot called after a person, so its page can say "Photos by"? */
export const person = w => /^\p{Lu}[\p{L}'.-]*(?: \p{Lu}[\p{L}'.-]*){1,3}$/u.test(w) && !words(w).some(x => SAFE.has(x));
/** Who a file may belong to: what its shoot is called after the month, unless those are only words that name nobody, or a
 *  product of ours (named = the words in the products' names), and for a file from an upload link, who the link was for.
 *  It asks once too often rather than once too few. Renders are made for us: one name beside that word is their maker. */
export function photographer(f, named) {
  if (f.from) return f.from;   // a link made for someone: that is who sent it, whatever the shoot is called
  const s = f.shoot ? shootName(f.shoot) : null, full = s ? (s.when ? s.who : s.title).trim() : '', bare = full.replace(/\s*\([^)]*\)/g, '').trim();
  /* "August Green" in August, or a shoot only called "Heather": a color, and a person's name just as well */
  const all = s?.when ? f.shoot.replace(/^\d{4}-\d{2}(?:-\d{2})?\s*/, '').trim() : full, both = (all !== full && COLORS[full.toLowerCase()]) || (FIRST.has(words(full)[0]) && words(full).every(x => FIRST.has(x) || COLORS[x])) ? all : '';
  /* a file someone sent in: who the link was for, else a folder of theirs that reads as a full name */
  const sent = String(f.sf || '').split(/[\/\\]/).find(x => person(x.trim()) && someone(x, named))?.trim() || '';
  return (bare !== full && someone(bare, named) && bare) || (someone(full, named) ? full : both || sent);
}
const someone = (who, named) => {
  const all = who.replace(/([a-z])([A-Z])/g, '$1 $2').toLowerCase().normalize('NFC').match(/[\p{L}\p{M}]+/gu) || [], made = all.some(x => /^renders?$/.test(x)), l = all.filter(x => !/^renders?$/.test(x) && !SAFE.has(x) && !COLORS[x] && !named?.has(x) && !named?.has(x.replace(/s$/, '')));
  return (l.join('').length > 1 || /[^\x00-\x7f]/.test(l.join(''))) && (!made || l.length > 1);
};
/** A shoot is often named after a person, so a visitor sees its month: "2026-10", and the next one "2026-10 Shoot 2". */
export function lookShoots(shoots) {
  const n = new Map(), out = new Map();
  for (const { key } of [...shoots].sort((a, b) => a.key.localeCompare(b.key))) { const m = shootName(key).when, i = (n.get(m) || 0) + 1; n.set(m, i); out.set(key, m ? m + (i > 1 ? ` Shoot ${i}` : '') : `Shoot ${i}`); }
  return out;
}
/* ---- a person's name inside a file's name, in any alphabet ---- */
/* A letter without its accent, so "José" and "Jose" are one name. The ones that are letters of their own are written out. */
const OWN = { __proto__: null, ø: 'o', ł: 'l', đ: 'd', ð: 'd', ı: 'i', ß: 'ss', æ: 'ae', œ: 'oe', þ: 'th' };
const fold = s => s.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').normalize('NFC').replace(/[øłđðıßæœþ]/g, c => OWN[c]);
const LETTERS = /\p{Lu}+(?!\p{Ll})|\p{Lu}?[\p{Ll}\p{Lo}\p{Lm}\p{M}]+|\p{Lu}/gu;   // "JoséNúñez" is two pieces, "JANEROE" and "李雷" are one
/** A file's name without this person in it, however they typed it: "José_Núñez", "JOSENUNEZ", "Nunez-Jose", "JNunez", "josecarver01",
 *  "Jo", "李雷的". ours = words of products and colors, and plain ones like "golf": next to the rest of the name such a word is the
 *  name ("Bo_Carver"), alone it stays. whole = only the whole name, for a file that is not theirs. */
export function nameless(n, who, ours = new Set(), products = [], whole = false) {
  const parts = [...new Set((String(who || '').normalize('NFC').match(LETTERS) || []).map(fold))], last = parts.at(-1), full = new Set(); if (!parts.length) return n;
  for (let i = 0; i < parts.length; i++) for (let k = i + 2; k <= parts.length; k++) full.add(parts.slice(i, k).join(''));
  if (parts.length > 1) for (const x of [last + parts.slice(0, -1).join(''), last + parts[0], parts[0] + last, parts[0][0] + last, parts[0] + last[0]]) full.add(x);
  for (const x of full) if (products.some(p => p.includes(x))) full.delete(x);   // "Carver Wedge" is what it shows, not who sent it
  const mine = whole ? parts.length < 2 ? parts : [] : parts.filter(x => !ours.has(x)), made = s => !s || [...ours].some(w => w.length > 2 && s.startsWith(w) && made(s.slice(w.length)));
  /* run together with something else: a long name or one in another alphabet anywhere, a short one only beside a word of ours */
  const inside = s => [...full, ...mine].sort((a, b) => b.length - a.length).find(x => s.includes(x) && (/[^a-z]/.test(x) || (x.length > 5 && full.has(x)) || (s.startsWith(x) && made(s.slice(x.length))) || (s.endsWith(x) && made(s.slice(0, -x.length)))));
  n = n.normalize('NFC'); const at = [...n.matchAll(LETTERS)].map(m => ({ i: m.index, e: m.index + m[0].length, s: fold(m[0]) })), cut = [];
  for (let a = 0; a < at.length; a++) {
    const { i, e, s } = at[a]; let to = -1;
    for (let b = a, sum = ''; b < at.length && (b === a || /^[\s_.'’-]*$/.test(n.slice(at[b - 1].e, at[b].i))); b++) { sum += at[b].s; if (full.has(sum)) to = b; }
    if (to >= 0) { cut.push([i, at[to].e]); a = to; continue; }
    /* one letter goes only where it stands by itself */
    const alone = s.length > 1 || !/[\p{L}\p{N}]/u.test((n[i - 1] || '') + (n[e] || ''));
    if (mine.some(x => (s === x && alone) || (x.length > 2 && s === x + 's'))) { cut.push([i, e]); continue; }
    const x = inside(s); if (!x) continue;
    const c = [...n.slice(i, e)], say = (p, q) => fold(c.slice(p, q).join('')), p = c.findIndex((_, k) => say(k).startsWith(x)), q = c.findIndex((_, k) => k >= p && say(p, k + 1).length >= x.length);
    cut.push([i + c.slice(0, p).join('').length, i + c.slice(0, q + 1).join('').length]);
  }
  return cut.reduceRight((t, [p, q]) => t.slice(0, p) + t.slice(q).replace(/^['’]s(?!\p{L})/u, ''), n);
}
const PEOPLE = new WeakMap();
/** A file's name for a visitor, with no person in it: not a shoot's own name, not "(William 2026-09-21)", not the maker in
 *  "Mira-Render". A word that is also in a product's name stays. */
export function cleanName(f, groupOf, shoots) {
  if (!PEOPLE.has(shoots)) {
    const keep = groupOf.whose || new Set([...groupOf.keys()].flatMap(words)), who = [...shoots.keys()].map(k => { const s = shootName(k); return [k, words(s.when ? s.who : k)]; });
    /* the whole title, and the title without its plain words: "Chris Weidt Final" also finds "Chris Weidt" */
    const full = who.flatMap(x => [x[1].some(y => PLAIN.has(y)) ? [] : x[1], x[1].filter(y => !SAFE.has(y))]).filter(w => w.length > 1 && !w.some(x => keep.has(x))).sort((a, b) => b.length - a.length).map(w => w.join('[\\s_.-]*'));
    PEOPLE.set(shoots, { full: full.length && new RegExp(full.join('|'), 'gi'), own: new Map(who.map(([k, w]) => [k, new Set(w.filter(x => x.length > 2 && !/^\d+$/.test(x) && !keep.has(x) && !PLAIN.has(x)))])),
      ours: new Set([...keep, ...PLAIN, ...Object.keys(COLORS).flatMap(c => c.split('-')), ...Object.keys(ALSO)]), products: [...groupOf.keys()].map(p => words(p).join('')), far: [...shoots.keys()].map(k => shootName(k)).map(x => (x.when ? x.who : x.title)).filter(x => /[^\x00-\x7f]/.test(x)) });
  }
  const { full, own, ours, products, far } = PEOPLE.get(shoots), mine = own.get(f.shoot);
  /* and no words about how it was made: a visitor gets the photo, not its history */
  let n = String(f.n || '').replace(/[_ -]?[A-Z][a-z]+-Render(?![a-z])/, '').replace(/[_-](?:Relit(?:-Light)?|Retouched|Composite|MULTI)(?=[_.-]|$)|_v\d{1,2}(?=[_.]|$)/g, '').replace(/\s*\([^)]*\d{4}-\d{2}-\d{2}[^)]*\)/g, '');
  /* who the upload link was made for, or whose shoot it is, whole or in part; of the other shoots, the names that words() cannot read */
  const rest = unOwn(n, groupOf.own), start = n.slice(0, n.length - rest.length), by = f.shotBy || ''; let said = rest;   // the brand's own start is nobody's name
  for (const who of new Set([f.lw, f.from, person(by) || !/\s/.test(by) ? by : ''])) said = nameless(said, who, ours, products);   // not the "at" of "Day at LA"
  for (const who of far) said = nameless(said, who, ours, products, true);
  if (said !== rest) n = start + said;
  if (full) n = n.replace(full, '');
  /* a raw file's name can end in whatever its folder was called, often a person: only its number goes out */
  if (/_raw/i.test(n)) n = n.replace(/(_\d{4}-\d{2}(?:-\d{2})?_)(?!(?:dsc|img|mvi|c)[_-]?\d)(?=[^\d]*[a-z]).*?(\d*[a-z]?)$/i, (all, a, z) => a + (/^\d/.test(z) ? z : ''));
  if (mine?.size) n = n.replace(/[A-Z]?[a-z]+|[A-Z]+(?![a-z])/g, w => (mine.has(w.toLowerCase()) ? '' : w));
  if (n !== f.n) n = n.replace(/([_\s-])[_\s-]+/g, '$1').replace(/^[_\s-]+|[_\s-]+(?=\.[a-z0-9]+$|$)/gi, '') || 'Photo';
  return startWith(n === groupOf.own ? 'Photo' : n, groupOf.own);   // nothing left but the start
}
/* What a shoot is often called that names nobody. PLAIN is for a visitor's file names, where a word left in could be someone's name,
 * so it stays short. SAFE is for the question "whose photos are these?", which only the sender sees. */
const PLAIN = new Set('shoot shoots day range course golf studio photo photos video videos content launch team brand product products lifestyle winter spring summer fall black friday holiday the and'.split(' '));
const SAFE = new Set([...PLAIN, ...('christmas on of for with ' +
  'days week weekend morning sunset sunrise night part shot shots selects retakes retouched edits edited final finals raw raws social ads apparel background flat lay hero detail details closeup macro test drop nd st rd th').split(' ')]);
/* Colors and products of ours that are first names too. */
const FIRST = new Set('heather coral hunter olive ruby rose violet jade amber ivory scarlet hazel forest'.split(' '));
const LISTED = { ...Object.fromEntries(['place', 'people', 'shot', 'club', 'doing'].map(k => [k, new Set(KIND[k].start)])), color: new Set(COLOR_LIST) };
/** One file for a visitor, in the library's own shape so build() reads it the same way: the final tags as plain values.
 *  Not who set them, not the folders, and no words a person typed: a tag goes out only when it is one of the built-in ones. */
export function outside(f, groupOf, shoots) {
  const m = { state: [f.state === 'original' ? RAW : READY] }, r = {}, at = [['brand', 'Brand'], ['campaigns', 'Campaigns']].filter(([a]) => f.areas.has(a)).map(x => [x[1]]);
  f.tags.product.filter(p => p !== NONE).forEach((p, i) => { const g = groupOf.get(p); if (g) at.push(['Products', g, p]); if (g && f.by.product) m[i ? `product+${p}` : 'product'] = [p]; });
  const said = k => f.tags[k].filter(v => LISTED[k].has(v));
  /* the color tags exactly as they are here: the file's name must not bring back one a person took off */
  m.color = ['']; for (const c of said('color')) m[`color+${c}`] = [c];
  for (const k of ['club', 'doing']) if (said(k)[0]) m[k] = [said(k)[0]];
  for (const k of ['place', 'people', 'shot']) if (said(k)[0]) r[k] = said(k)[0];
  if (f.r?.words) r.words = f.r.words;
  return { id: f.id, up: f.up, n: cleanName(f, groupOf, shoots), x: f.x, t: f.t, b: f.b, w: f.w, h: f.h, du: f.du, d: f.d, ad: f.d ? undefined : f.ad, sh: shoots.get(f.shoot), at, r, m };
}
export const TYPES = { photo: 'Photos', video: 'Clips', document: 'Documents' };
export const shape = f => { const a = f.w && f.h ? f.w / f.h : 0; return !a ? [] : a > 1.15 ? ['Wide'] : a < .87 ? ['Tall'] : ['Square']; };
export const SIEVE = [{ id: 'type', label: 'Photo or clip', of: f => [TYPES[f.t] || 'Documents'] }, ...KINDS.map(k => ({ id: k.id, label: k.own ? 'Your own tags' : k.label, of: f => f.tags[k.id] })),
  { id: 'pick', label: 'Starred', of: f => (f.pick ? [f.pick] : []) }, { id: 'inads', label: 'In our picture ads', of: f => f.inads || [] }, { id: 'ads', label: 'Ads', of: f => (f.ads ? [f.ads] : []) }, { id: 'shape', label: 'Shape', of: shape }, { id: 'part', label: "The photographer's folder", of: f => (f.part ? [f.part] : []) }];
/* What our own picture ads say about a photo. A photo that came in after the ads were last compared says nothing yet, and a clip
 * never does: only pictures are compared. So it is "No ad found", never "never used". */
export const WINNER = 'Winner', IN_AD = 'In an ad', NO_AD = 'No ad found';
/** Puts what the ads did (d = /api/library/sells) on the files: f.sold = the numbers, f.inads = the words the filter uses.
 *  The raw of an edited photo was used when the edited one was. */
/** The files that get compared with our ads: photos, wherever they came from, but not finished campaign and brand files. */
export const compared = f => f.t === 'photo' && (!!f.up || ['products', 'shoots', 'creators'].some(a => f.areas.has(a)));
export function markAds(L, d) {
  const sold = d?.photos || {}, lent = new Map();
  for (const f of L.files) f.sold = sold[f.id] || null;
  for (const f of L.files) if (f.sold) for (const x of twins(L.files, f)) if (!x.sold) lent.set(x, f.sold);
  for (const [f, s] of lent) f.sold = s;
  for (const f of L.files) f.inads = f.sold ? [...(f.sold.won ? [WINNER] : []), IN_AD] : d?.at && f.cmp && compared(f) ? [NO_AD] : [];
  L.sells = d || null; return L;
}
/** The photos our ads were made from, the best sellers first. One line for each photo, the edited one before its raw. */
export function sellers(L) {
  const l = L.files.filter(f => L.sells?.photos?.[f.id] && f.state !== 'archive').sort((a, b) => b.sold.won - a.sold.won || (b.sold.sales || 0) - (a.sold.sales || 0) || b.sold.spend - a.sold.spend);
  return { won: l.filter(f => f.sold.won), rest: l.filter(f => !f.sold.won) };
}
/** The filter panel for a list and its possible matches: [{ id, label, of, values: [[value, count]] }]. A group shows when
 *  picking one of its values would narrow the list, even if it has only one value. */
export function filterGroups(list, also = []) {
  const all = [...list, ...also];
  return SIEVE.map(k => { const c = new Map(); for (const f of all) for (const v of new Set(k.of(f))) c.set(v, (c.get(v) || 0) + 1); return { ...k, values: [...c].sort((a, b) => b[1] - a[1]) }; }).filter(k => k.values.some(v => v[1] < all.length));
}
export const size = b => (b >= 1e9 ? (b / 1e9).toFixed(1) + ' GB' : b >= 1e6 ? (b / 1e6).toFixed(b >= 1e7 ? 0 : 1) + ' MB' : Math.max(1, Math.round((b || 0) / 1e3)) + ' KB');
/** "photo" when they all are, "clip" when they all are, else "file". */
export const wordFor = list => (list.every(f => f.t === 'photo') ? 'photo' : list.every(f => f.t === 'video') ? 'clip' : 'file');
