/* The words a client reads beside ONE ad (2026-12-26).
   The client's approval screen showed the FIRST headline in the brief under every ad, so ad 3 was approved against ad 1's
   words. This reads the brief line by line and asks one thing of every line that holds words: WHOSE is it?
     an ad's     under that ad's own name, however the team writes it: "434-2", "Ad 2: The belt", "Copy Version 2"
     the card's  before the first ad, or after the last one in a section that goes with every ad ("Ad copy (Meta)")
     nobody's    under another item ("Video 2"), a heading between two ads that names no ad, or a line two ads can claim
   An ad shows its own lines, else the one line the whole card shares, else nothing. Never another ad's words: when the
   page does not say whose a line is, no ad shows it.
   A post runs on over the next paragraphs until a label, a heading or an empty line, where the loader that sends copy
   to Meta stops too. The loader is a SEPARATE reader (account-health launch.js briefCopy) and knows fewer ways to name
   an ad: "Ad 1: The problem" is an ad here and not there, so what it sends can still differ from what is shown here.
   The team's own reading of the same page (board7-model.js briefParts) is a separate one and is not changed. */

import { unHtml, stripTemplate, labelOf } from './board7-model.js';

const KEYS = ['head', 'post', 'sub', 'link'];
/* labels a brief uses that are not an ad's words: they end what came before and fill nothing */
const OTHER = /^(why|idea|angle|product|creator|script|notes?|rules?|format|concept|hook|testing|what we'?re testing|what we are testing|video to edit|eyebrow|description|priority|persona|awareness|files?|[a-z' ]+ headline)$/i;
/* one of those labels is also how an ad's own words start: right under "Headline" or "Primary text", "Offer: 2 for 1" is
   the words. The others are the team's notes to each other and never reach a client. */
const SAID = /^offer\s*:\s*\S/i;
const PART = /^(slide|card|frame|panel|scene|shot|image|picture|photo)\s*#?\d{1,2}$/i;   // a part of one ad, not an item of its own
const bare = l => String(l || '').trim().replace(/\s*#?\d{1,2}$/, '');                      // "Headline 2" is a headline
const keyOf = l => (/^goes to$/i.test(String(l || '').trim()) ? 'link' : labelOf(bare(l)));
const known = l => !!keyOf(l) || PART.test(l) || OTHER.test(bare(l));
/* a section that holds the words going with an ad; a section that is the whole card's */
const COPY = /\b(copy|captions?|post|text)\b|\bmedia\s*buyer\b/i;
const CARD = /\b(all|every|each|both|shared|meta|facebook|instagram|offer|landing|links?)\b|^for\b/i;
/* a line that names something numbered which is no ad of ours: "Video 2", "Concept 3: The belt" -> ['Video', '2'] */
const ITEM = /^([A-Za-z][A-Za-z ]{1,24}?)\s*#?(\d{1,2})(?![\d%])\s*(?:$|[:(|\u2013\u2014-])/;
const itemOf = l => { const m = l.lone && ITEM.exec(l.t); return m && !keyOf(m[1]) && !PART.test(m[1] + ' ' + m[2]) ? m : null; };
const LEAD = '(?:(?:ad|copy)\\s+)?(?:ads?|cop(?:y|ies)|variations?|variants?|versions?)';
const AD = /\bads?\s*#?\s*\d/i;
const SEP = /^\s*(?:$|[:(|\u2013\u2014-])/;
const tail = t => String(t).replace(/^[\s:.|\u2013\u2014-]+/, '').trim();

/** One line of the page: { heading, bold: the bold words it starts with, lone: nothing else on it, t: its words, inner }. */
function lineOf(inner, heading) {
  const b = /^\s*<(strong|b)\b[^>]*>([\s\S]*?)<\/\1>\s*([\s\S]*)$/i.exec(inner);
  return { heading, inner, t: unHtml(inner), bold: b ? unHtml(b[2]) : '', rest: b ? b[3] : '', lone: heading || !!(b && !unHtml(b[3])) };
}
/** "Headline: words" -> { key, val, html }, a label alone -> val '', a label that is not an ad's words -> key '', else null. */
function labelled(l) {
  const m = /^([A-Za-z][A-Za-z' ]{1,28}?(?:\s*#?\d{1,2})?)\s*:\s*([\s\S]*)$/.exec(l.t);
  if (m && known(m[1])) {
    let i = 0;
    for (let tag = false; i < l.inner.length; i++) { const c = l.inner[i]; if (c === '<') tag = true; else if (c === '>') tag = false; else if (c === ':' && !tag) break; }
    return { key: keyOf(m[1]), val: m[2], html: l.inner.slice(i + 1) };
  }
  if (known(l.t)) return { key: keyOf(l.t), val: '', html: '' };
  if (l.bold && !l.lone && known(l.bold)) return { key: keyOf(l.bold), val: unHtml(l.rest), html: l.rest };
  return l.bold && !l.heading && /:$/.test(l.bold) ? { key: '', val: '', html: '' } : null;
}
/** What a label's words are: a link is its address, a post keeps its line breaks. */
function valueOf(key, val, html) {
  if (key === 'link') return unHtml((/href="([^"]+)"/i.exec(html) || /(https?:\/\/[^\s<"]+)/i.exec(unHtml(html)) || [])[1] || val);
  return key === 'post' ? String(html).split(/<br\s*\/?>/i).map(unHtml).join('\n').trim() : val.trim();
}
const nameOf = (num, n) => `${num ? num + '-' : ''}${+n}`;
/** How a card's ads are named -> named(line): { ads, rest, full, sure } or null. full: the ad itself ("434-2", "Ad 2");
    "Copy 2" can also be a second copy inside another ad. sure: the name alone, a heading or bold words; a plain sentence
    that begins with a name is not sure, and counts only when nothing surer names that ad. */
function namer(num) {
  const own = num ? '0*' + String(num).replace(/^0+(?=\d)/, '').replace(/[^\w]/g, '\\$&') : '(?!)';
  const FULL = new RegExp(`^(?:ads?\\s*)?#?${own}-(\\d{1,3})(?![\\d-])`, 'i'), SHORT = new RegExp(`^${LEAD}\\s*#?\\s*(\\d{1,3})(?![\\d.%])`, 'i');
  const one = `#?(?:${own}-)?\\d{1,3}(?![\\d-])`;
  const LIST = new RegExp(`^(?:${LEAD}\\s*)?${one}(?:\\s*(?:,|&|\\+|/|\\u2013|\\u2014|-|\\band\\b|\\bto\\b|\\bthrough\\b)\\s*(?:and\\s+)?(?:${LEAD}\\s*)?${one})+(?=\\s*(?:$|[:(|\\u2013\\u2014-]))`, 'i');
  const numbers = new RegExp(`(?:${own}-)?(\\d{1,3})`, 'gi'), ODD = new RegExp(`^(?:ads?\\s*)?#?${own}-\\w`, 'i'), AGAIN = new RegExp(`\\b${LEAD}\\s*#?\\d|\\b${own}-\\d`, 'i');
  const RANGE = new RegExp(`^${LEAD}\\s*#?\\d{1,3}\\s*-\\s*\\d{1,3}(?![\\d-])(?=\\s*(?:$|[:(|\\u2013\\u2014-]))`, 'i');
  const named = l => {
    const full = FULL.test(l.t), list = ((full || SHORT.test(l.t)) && LIST.exec(l.t)) || (!full && RANGE.exec(l.t));
    if (list) {
      let ns = [...list[0].matchAll(numbers)].map(m => +m[1]);
      if (ns.length === 2 && ns[1] > ns[0] && ns[1] - ns[0] < 40 && /\d\s*(?:-|\u2013|\u2014|to|through)\s*(?:\D*\d+-|\D*)\d+\s*$/i.test(list[0])) ns = Array.from({ length: ns[1] - ns[0] + 1 }, (_, i) => ns[0] + i);
      if (ns.every((n, i) => !i || n > ns[i - 1])) return { ads: ns.map(n => nameOf(num, n)), rest: l.t.slice(list[0].length), full: full || AD.test(list[0]), sure: true };
    }
    const f = FULL.exec(l.t);
    if (f) { const rest = l.t.slice(f[0].length); return { ads: [nameOf(num, f[1])], rest, full: true, sure: l.lone || !!l.bold || !tail(rest) }; }
    /* another card's number is still an ad's heading (a brief copied from it): its lines are not ours */
    const far = /^(?:ad\s*)?(\d+-\d+)\s*(.*)$/i.exec(l.t);
    if (far && (!tail(far[2]) || (l.lone && /^[:(|\u2013\u2014]/.test(far[2])))) return { ads: [far[1]], rest: '', full: true, sure: true };
    const s = SHORT.exec(l.t);
    if (!s) return null;
    const rest = l.t.slice(s[0].length), bold = l.bold && SHORT.exec(l.bold), itself = AD.test(s[0]);
    if (!tail(rest) || (l.lone && !/^\s*of\b/i.test(rest)) || (bold && SEP.test(l.bold.slice(bold[0].length)))) return { ads: [nameOf(num, s[1])], rest, full: itself, sure: true };
    /* a plain sentence: "Ad 2: The belt", "Variation 1 sub: words"; one that goes on to name other ads is only a sentence */
    return (SEP.test(rest) || labelled({ t: tail(rest), inner: tail(rest), bold: '', lone: false })) && !AGAIN.test(rest) ? { ads: [nameOf(num, s[1])], rest, full: itself, sure: false } : null;
  };
  return { named, odd: l => l.lone && ODD.test(l.t) };
}
/** "434-1 One · 434-2 Two" under one label -> [['434-1', 'One'], ['434-2', 'Two']], or null when the words do not start so. */
function perAd(text, num) {
  if (!num) return null;
  const marks = [...String(text).matchAll(new RegExp(`(^|\\n|\\s\\u00b7\\s|\\s\\|\\s|[;,]\\s*)(?:ad\\s*)?${String(num).replace(/[^\w]/g, '\\$&')}-(\\d{1,3})(?![\\d-])\\s*[:.|]?\\s*`, 'gi'))];
  if (!marks.length || marks[0].index !== 0) return null;
  return marks.map((m, i) => [nameOf(num, m[2]), String(text).slice(m.index + m[0].length, marks[i + 1] ? marks[i + 1].index : undefined).trim()]);
}

/** The page's words by owner: { ads: [{ ads: ['434-2'], said }], card: said }; said = { head, post, sub, link }, lists. */
export function readWords(html, num = '') {
  const said = () => ({ head: [], post: [], sub: [], link: [] });
  const card = { ads: [], said: said() }, nobody = { ads: [], said: said() }, ads = [], listed = [];
  const { named, odd } = namer(num);
  /* a paragraph is one line, unless its line breaks start labelled lines (one of them an ad's words) or it names an ad */
  const lines = [];
  for (const m of stripTemplate(html).matchAll(/<(h[1-6]|p|li|div)\b[^>]*>([\s\S]*?)<\/\1>/gi)) {
    const heading = /^h/i.test(m[1]), parts = heading ? [m[2]] : m[2].split(/<br\s*\/?>/i);
    const labels = parts.map(x => labelled(lineOf(x, false))).filter(Boolean);
    const split = parts.length > 1 && (named(lineOf(parts[0], false)) || (labels.length > 1 && labels.some(x => KEYS.includes(x.key))));
    for (const x of split ? parts : [m[2]]) lines.push(lineOf(x, heading));
  }
  const names = lines.map(named), sure = new Set(names.filter(n => n && n.sure).flatMap(n => n.ads));
  const starts = names.map(n => (n && (n.sure || !n.ads.some(a => sure.has(a))) ? n : null));
  const last = starts.reduce((x, n, i) => (n ? i : x), -1);
  /* the ads the page names themselves: surely, and in any way that could be a heading */
  const itself = ok => new Set(names.filter((n, i) => n && n.full && ok(n, i)).flatMap(n => n.ads));
  const fully = itself(n => n.sure), some = itself((n, i) => n.sure || starts[i] || SEP.test(n.rest));
  /* "Test 2" alone over the page is its title; "Video 1" and "Video 2" are items */
  const items = lines.map((l, i) => (starts[i] ? null : itemOf(l))), kind = m => m[1].trim().toLowerCase();
  const isItem = i => !!items[i] && (at !== card || items.some(m => m && kind(m) === kind(items[i]) && m[2] !== items[i][2]));
  /* whose words these are, the label still waiting for its words, a post still running, a label that lists the ads in turn */
  let at = card, open = '', run = false, list = '', each = false, inside = null;
  const give = (key, val, body) => {
    run = false;
    const v = valueOf(key, val, body), by = v && perAd(v, num);
    if (by) { for (const [ad, x] of by) if (x) listed.push({ ads: [ad], said: { ...said(), [key]: [x] } }); return; }
    if (!v || (key === 'link' && at !== card && at.said.link.length)) return;
    at.said[key].push(v); run = key === 'post';
  };
  const take = lab => { run = false; open = ''; if (!KEYS.includes(lab.key)) return; if (lab.val) give(lab.key, lab.val, lab.html); else open = lab.key; };
  /* A name opens its ad's section. When the page names ad 2 itself ("434-2") and also says "Copy 2", is that ad 2's copy, or
     the second copy of the ad it sits in? Its words have an owner only when both readings give the same ad. inside: the
     section an ad's own name opened. Returns false when the line only mentions an ad. */
  const own = who => { ads.push(at = { ads: who, said: said() }); return at; };
  const opens = (n, start) => {
    const x = n.ads[0], one = n.ads.length === 1, mine = one && at.ads.length === 1 && at.ads[0] === x;
    if (one && !n.full && inside && some.has(x)) {
      if (!inside.ads.includes(x)) at = nobody; else if (inside.ads.length === 1) at = inside; else own(n.ads);
      return true;
    }
    if (start) { own(n.ads); if (n.full && (inside || !mine)) inside = at; return true; }   // "Copy 2", then its file "434-2": the copies are still the headings
    if (!one || !n.full || mine || fully.has(x) || !SEP.test(n.rest) || (!inside && at !== card)) return false;
    inside = own(n.ads); at = nobody;                                                      // "434-2: The belt" here, a bold "Copy 2" elsewhere
    return true;
  };
  /* a heading that names no ad: whose are the lines under it? */
  const section = (t, i) => {
    if (at === card) return card;
    if (COPY.test(t)) { if (i < last) { each = true; return at; } return each ? at : card; }
    return i > last && CARD.test(t) ? card : nobody;
  };
  lines.forEach((l, i) => {
    if (!l.t) { run = false; list = ''; return; }
    const n = names[i], start = starts[i];
    /* under one label, a paragraph per ad: "434-1: One", "434-2: Two" */
    if (n && !n.sure && (open || list) && n.ads.length === 1 && tail(n.rest) && !/^\s*\(/.test(n.rest)) {
      list = list || open; open = ''; run = false;
      const words = l.inner.split(/<br\s*\/?>/i).map(unHtml); words[0] = tail(words[0].slice(l.t.length - n.rest.length));
      const v = list === 'link' ? valueOf('link', tail(n.rest), l.inner) : words.join(list === 'post' ? '\n' : ' ').trim();
      if (v && (n.full || !inside || !some.has(n.ads[0]) || inside.ads.includes(n.ads[0]))) listed.push({ ads: n.ads, said: { ...said(), [list]: [v] } });
      return;
    }
    list = '';
    if (n && opens(n, start)) {
      open = ''; run = false;
      const t = tail(n.rest), lab = t && labelled({ t, inner: t, bold: '', lone: false });
      if (lab) take(lab);
      return;
    }
    if (isItem(i) || odd(l)) { at = nobody; open = ''; run = false; return; }
    const words = (open === 'head' || open === 'post') && !l.heading && !l.bold && SAID.test(l.t), lab = words ? null : labelled(l);
    if (lab && lab.val) return take(lab);
    if (/\bfor\s+(?:the\s+)?media\s*buyer\b/i.test(l.t) || (l.heading && (!lab || !lab.key || /^copy:?$/i.test(l.t)))) { at = section(l.t, i); open = ''; run = false; if (at === card) inside = null; return; }
    if (lab) return take(lab);
    if (open) { const k = open; open = ''; return give(k, l.t, l.inner); }
    if (l.lone) { run = false; return; }
    if (run) at.said.post[at.said.post.length - 1] += '\n' + valueOf('post', l.t, l.inner);
  });
  return { ads: [...ads, ...listed], card: card.said };
}

const tidy = list => [...new Set((list || []).map(v => String(v).replace(/[ \t]+/g, ' ').trim()).filter(Boolean))];
const same = a => String(a || '').replace(/^0+(?=\d)/, '').replace(/-0+(?=\d)/, '-');
/** The words a client reads beside ONE ad -> { head, text, post, link }, each a list of lines (often one, [] when the
    brief does not say): the ad's own, else what the page gives a few ads together ("Ads 2 and 3"), else the one line the
    whole card shares. */
export function adWords(sheet, adName, card = {}) {
  const html = (sheet && sheet.brief && sheet.brief.html) || '';
  const num = String((sheet && sheet.card && sheet.card.num) || (card && card.num) || String(adName || '').replace(/-\d+$/, '') || '');
  const page = readWords(html, num), mine = page.ads.filter(a => a.ads.some(x => same(x) === same(adName)));
  const pick = k => {
    const own = mine.filter(a => a.ads.length === 1).map(a => tidy(a.said[k])).find(x => x.length);
    if (own) return own;
    for (const all of [tidy(mine.flatMap(a => a.said[k])), tidy(page.card[k])]) if (all.length) return all.length === 1 ? all : [];
    return [];
  };
  return { head: pick('head'), text: pick('sub'), post: pick('post'), link: pick('link') };
}
/** What an ad's Text line shows: the post's words when the brief has them, else the smaller words on the ad. */
export const adText = w => (w.post.length ? w.post : w.text);
/** Which words every ad in a set carries, as one line ("Same text and link on all 4 ads."), or ''.
    all: adWords of each ad. */
export function sameWords(all) {
  if (!all || all.length < 2) return '';
  const alike = pick => pick(all[0]).length > 0 && all.every(w => pick(w).join('\n') === pick(all[0]).join('\n'));
  const k = [alike(w => w.head) && 'headline', alike(adText) && 'text', alike(w => w.link) && 'link'].filter(Boolean);
  if (!k.length) return '';
  return `Same ${k.length > 1 ? k.slice(0, -1).join(', ') + ' and ' + k[k.length - 1] : k[0]} on ${all.length === 2 ? 'both ads' : `all ${all.length} ads`}.`;
}
