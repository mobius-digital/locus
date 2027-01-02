/* The bell's rows, pure: no DOM, no network, no imports. A port of v5 bell.js (profit/v5/bell.js), row for row, so
   the count here equals v5's `needs.length` on the same answers (tests/bell.mjs imports both and compares).

     fromMyWork(mw)          GET /api/mywork: late and due today -> Needs you, this week -> Watching, ticked -> Done today
     groupTasks(rows)        2+ late or due tasks fold into ONE row ("2 tasks late, 1 due today")
     fromRequests(rq, b)     a client login: GET /api/requests?act=<brand>
     noticeRows(n, o)        GET /api/notices: open alerts first and urgent; proposal and release wait for an answer;
                             held rows go to Watching; a client never sees an alert; a line that was only read is in no list
     waitingFrom(answers)    what waits on the team across every brand (ad suggestions, client updates, War Room, creative,
                             client requests); a failed source is left out and named in `failed`
     waitingRows(w)          the waiting list as Needs you rows (agency: true)
     mergeBell(base, x)      v5 withNotices order: alerts, other notices, my own list, agency waiting
     bellFrom(answers, o)    the whole bell from the answers, Needs you in turn order
     inTurn(rows)            the order: an open alert, late (longest first), due today, by due date, the rest newest first
     turnOf(r), turnGroups(rows)   whose turn a row is: alert, late, today, next, team; the same rows under those words
     turnWords(bell, list)   the answer itself, the only count in the bell and on Notifications: "1 late, 2 due today, 3 next",
                             then "6 anyone can take", each with the id of its group (turnGroups); "Nothing is yours right now"
                             over what anyone can take, "Nothing is waiting on you" when the list is empty. For the other
                             two lists: "3 to watch", "4 done today", and their sentence (EMPTY) when there is nothing
     myTurn(bell)            how many of those are this person's own turn: what lights the bell's dot
     nextDated(bell)         with nothing left, the next thing with a date: "Next: Putter launch video, due Thu, Jan 7"
     sayRow(r)               what a row says: { name, flag, bold, parts, why, late }. The bell, Notifications and My day ask it
     countOf(bell)           bell.needs.length: rows, not items (My day's number)
     hrefFor(target, brands, built)   a v5 target as its v6 address (v6Home); never an address in v5
     ownHref(link)           a whole address that lands in this app as the address inside it, else null (an outside link)

   Rows carry v5's shape ({ text, brand, by, when, who, btn }), due / late / at (what inTurn reads) and date (the date in
   words, '' when there is none to say: the day a line arrived is not a date), plus `item` / `items` (the My work item behind a row,
   so My day can tick it) and `notice` (the notice itself, so a page can draw its answer buttons). btn.href is
   always resolved here (a v6 address or an outside link). */

const DAY = 864e5;
const cap = s => (s ? s[0].toUpperCase() + s.slice(1) : '');
const ago = (iso, now = Date.now()) => { const t = Date.parse(iso); if (!t) return ''; const d = Math.max(0, Math.round((now - t) / DAY)); return d === 0 ? 'today' : d === 1 ? '1 day' : d + ' days'; };
/* how long a line has waited, for one that has no due date: '' on the day it came */
const waited = when => (/^\d+ days?$/.test(when) ? when + ' ago' : when === 'today' || when === 'done' ? '' : when);
const many = (n, one, more) => n + ' ' + (n === 1 ? one : more || one + 's');
const enc = encodeURIComponent;

export const V5 = '../v5/';
/* The move lines (account-health movelines.js): one grouped row each; `nudge` items never count. */
export const LINE_SOURCES = ['checkin', 'weekplan', 'dates', 'comments', 'newmeta', 'connect', 'creators'];

/* ---------- addresses ----------
   A target says where a row goes: { to: 'calls', act_id } and the like, { v5: '#/...' } (a page of v5) or
   { href } (an outside link). Cross-track pages are addresses only, never imports. */
const brandById = (brands, id) => (brands || []).find(x => x && x.id === id) || null;
const slugOf = b => (b && (b.slug || String(b.name || b.id || '').toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, ''))) || '';
const agency = (line, q) => '#/agency/all/' + line + '/index' + (q ? '?' + q : '');
/** The v6 page for a row. Every page a bell row opens is built in v6 now, so v5 is never a destination (audit 12-06:
    "Open Integrations" dropped the team into the old app, which froze the tab for 20 seconds). `built` is kept for
    callers; the v6 address is always the answer. */
export function linkFor(key, built, v6) { return v6; }
/* the old app's Agency settings pages -> the tabs of v6 Agency settings (pages/settings/agency7.js) */
const SETTINGS_TAB = { integrations: 'connections', team: 'team', clients: 'clients', ask: 'ai', sending: 'sending', messages: 'messages', 'how-we-run-ads': 'ads' };
const brandBySlugIn = (brands, slug) => (brands || []).find(x => x && (slugOf(x) === slug || x.id === slug)) || null;
/** A v5 address ('#/agency/all/a-settings/integrations', '#/brand/<slug>/meta/load-ads') -> its v6 home. Never v5. */
export function v6Home(hash, brands = []) {
  const m = /#\/(brand|agency)\/([^/?]+)\/([a-z-]+)(?:\/([a-z-]+))?/.exec(String(hash || ''));
  if (!m) return agency('my-day');
  const [, view, slug, line, tab = 'index'] = m;
  if (view === 'agency' || slug === 'all') {
    switch (line) {
      case 'a-settings': return agency('settings', 's=' + (SETTINGS_TAB[tab] || 'connections'));
      case 'a-production': return agency('production');
      case 'a-clients': return agency('clients');
      case 'a-requests': return agency('clients', 'tab=requests');
      case 'a-to-send': return agency('approvals', 'kind=messages');
      case 'a-meta': case 'a-creators': return agency('approvals');
      case 'a-status': case 'a-black-friday': case 'a-platforms': return agency('all-brands');
      case 'a-team': return agency('team');
      default: return agency('my-day');
    }
  }
  const b = brandBySlugIn(brands, slug);
  const s = enc(b ? slugOf(b) : slug);
  switch (line) {
    case 'production': return '#/brand/' + s + '/creative/production';
    case 'meta': return '#/brand/' + s + '/ads/meta';
    case 'google': return '#/brand/' + s + '/ads/google';
    case 'requests': return '#/brand/' + s + '/requests/index';
    case 'get-started': case 'brand-settings': return '#/brand/' + s + '/settings/index?s=connections';
    default: return '#/brand/' + s + '/home/index';
  }
}

/** Where a row's button goes, in v6. brands: session brands ({ id, slug, name }). built: router.js BUILT. */
export function hrefFor(t, brands = [], built = new Set()) {
  if (!t) return null;
  const b = t.act_id ? brandById(brands, t.act_id) : null;
  const slug = b ? slugOf(b) : '';
  switch (t.to) {
    case 'my-day': return agency('my-day');
    case 'notifications': return agency('notifications', t.row ? 'row=' + enc(t.row) : '');
    case 'calls': return slug ? '#/brand/' + enc(slug) + '/ads/meta' + (t.mode === 'data' ? '' : '?sg=side&sgmode=' + (t.mode === 'ai' ? 'ai' : 'rules'))
      : agency('approvals');
    case 'send': return agency('approvals', 'kind=messages');
    case 'war': return agency('all-brands');
    case 'review': case 'load': return slug ? '#/brand/' + enc(slug) + '/creative/production' : agency('production');
    case 'requests': return agency('clients', 'tab=requests');
    /* a client's own approvals and questions: the brand's Requests page in this app (pages/requests, 2026-12-07), opened
       on the item when the row names one. Never the old app. The team without a brand opens Clients' asks. */
    case 'client-requests': return slug ? '#/brand/' + enc(slug) + '/requests/index' + (t.item ? '?item=' + enc(t.item) : '') : t.client ? agency('notifications') : agency('clients', 'tab=requests');
    case 'card': return agency('production', t.card ? 'card=' + enc(t.card) : '');
    /* one task, opened on the Tasks page (my-day/myday7.js reads ?item=). My day is Tasks in the new look (the router
       moves the address and keeps what follows the question mark), the same page the worker's Slack link opens */
    case 'task': return agency('my-day', t.item ? 'item=' + enc(t.item) : '');
    case 'onboard': { const s = t.slug || slug; return s ? '#/brand/' + enc(s) + '/settings/index?s=connections' : agency('clients'); }
    case 'alert': {
      /* the worker's alert button names a v5 page: 'meta/live-now' (a brand page) or 'a-status/index' (agency) */
      const page = String(t.page || 'a-status/index').replace(/^\/+|\/+$/g, '');
      return /^a-/.test(page) ? v6Home('#/agency/all/' + page, brands) : slug ? v6Home('#/brand/' + slug + '/' + page, brands) : agency('all-brands');
    }
    default: break;
  }
  if (t.v5) return v6Home(t.v5, brands);
  if (t.href) return ownHref(t.href) || t.href;
  return agency('my-day');
}

/** A whole address that lands in this app, as the address inside it; null for an outside link (Slack, Asana, a doc).
    The worker writes whole addresses because Slack needs them. Two kinds land here: a v6 address, and a task or card
    link that still names the old app (?open=actions&item=, ?open=production&card=, ?open=mywork), which every My work
    row carried until 2026-12-26 and saved rows still do. Opening the old app from the new one is never the answer. */
export function ownHref(link) {
  const s = String(link || '');
  const own = /^https?:\/\/[^/?#]+\/profit\/v6\/(?:index\.html)?(#\/.+)$/.exec(s);
  if (own) return own[1];
  const old = /^https?:\/\/[^/?#]+\/profit\/(?:index\.html)?\?([^#]+)$/.exec(s);
  if (!old) return null;
  const q = new URLSearchParams(old[1]), open = q.get('open');
  if (q.get('old')) return null;
  if (open === 'production' && q.get('card')) return agency('production', 'card=' + enc(q.get('card')));
  if ((open === 'actions' || open === 'tasks') && !q.get('meeting')) return agency('my-day', q.get('item') ? 'item=' + enc(q.get('item')) : '');
  if (open === 'mywork') return agency('my-day');
  return null;
}

/* ---------- my own list (GET /api/mywork) ---------- */
/** A due date in words: "2026-12-04" -> "Fri, Dec 4"; a date already in words stays as it is. */
export function dueWord(d) {
  const s = String(d || '');
  if (!/^\d{4}-\d\d-\d\d$/.test(s)) return s;
  return new Date(s + 'T12:00:00Z').toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', timeZone: 'UTC' });
}
const nextDay = d => { const t = Date.parse(d + 'T12:00:00Z'); return t ? new Date(t + DAY).toISOString().slice(0, 10) : ''; };
/** "due today", "due tomorrow", "due Thu, Jan 7", "was due Dec 30" (the Late mark says the rest); '' with no date. */
export function dueSay(due, today, late = false) {
  if (!due) return '';
  return late ? 'was due ' + dueWord(due).replace(/^\w+, /, '') : due === today ? 'due today' : due === nextDay(today) ? 'due tomorrow' : 'due ' + dueWord(due);
}
/** Late and due tasks as ONE row with a count, opening My day. One task stays its own row. (v5 bell.js:32-42) */
export function groupTasks(rows) {
  const tasks = rows.filter(i => i.source === 'task' && (i.bucket === 'late' || i.bucket === 'today'));
  if (tasks.length < 2) return rows;
  const late = tasks.filter(i => i.bucket === 'late').length, due = tasks.length - late;
  const text = [late ? late + (late === 1 ? ' task late' : ' tasks late') : '', due ? (late ? due + ' due today' : due + (due === 1 ? ' task due today' : ' tasks due today')) : ''].filter(Boolean).join(', ');
  const one = { id: 'tasks', source: 'tasks', bucket: late ? 'late' : 'today', text, from: 'Tasks', brand: '', due: tasks.map(i => i.due).filter(Boolean).sort()[0] || '', n: tasks.length, items: tasks };
  const at = rows.indexOf(tasks[0]);
  const rest = rows.filter(i => !tasks.includes(i));
  rest.splice(Math.min(at, rest.length), 0, one);
  return rest;
}
/* A task and a card open HERE, on the task and on the card (2026-12-26: both rows carried the worker's link, which
   opened the old app in a new tab; 30 of the 35 rows on the owner's list that day). A row with no link keeps My day. */
const targetOf = it => (it.source === 'onboard' && it.slug ? { to: 'onboard', slug: it.slug }
  : it.source === 'tasks' ? { to: 'my-day' }
  : it.source === 'task' && it.ref && it.link ? { to: 'task', item: it.ref }
  : it.source === 'card' && it.ref && it.link ? { to: 'card', card: it.ref }
  : it.v5 ? { v5: it.v5 }
  : it.link ? { href: it.link } : { to: 'my-day' });
const labelOf = it => (it.source === 'onboard' && it.slug ? 'Open' : it.source === 'tasks' ? 'Open My day' : it.v5 ? it.btn_label || 'Open'
  : it.link ? it.btn_label || (it.source === 'slack' ? 'Reply' : it.source === 'card' ? 'Open card' : 'Open') : 'Open My day');

/** A row of Needs you as it reads under Done today. */
export const doneRow = r => ({ ...r, when: 'done', due: '', late: false, date: '', btn: null });
/** (v5 bell.js:43-64) */
export function fromMyWork(mw, { brands = [], built, now = Date.now() } = {}) {
  const items = (mw && mw.items) || [], today = (mw && mw.today) || new Date(now).toISOString().slice(0, 10);
  /* a Slack ask has no due date, so a row from an earlier day says when it was asked (the worker's "Tue Dec 29") */
  const asked = it => (it.source === 'slack' && it.when && it.when !== 'today' && it.when !== dueWord(today).replace(',', '') ? 'asked ' + it.when : '');
  const sent = it => { const m = /^slack:[^:]+:(\d+)/.exec(String(it.id || '')); return m ? new Date(m[1] * 1000).toISOString() : ''; };
  const row = it => ({
    due: it.due || '', late: it.bucket === 'late', at: sent(it), date: it.items ? '' : dueSay(it.due, today, it.bucket === 'late') || asked(it),
    text: it.text, brand: it.brand || '',
    by: it.source === 'onboard' ? 'New client setup' : it.source === 'slack' ? (it.from || 'Slack') : it.source === 'card' ? 'Card ' + String(it.num || '').trim() : it.source === 'call' ? 'Monday call' : (it.from || 'Task'),
    /* one wording for a date (audit 12-06: "late" on some rows, "due Thu, Nov 19" on others): late rows say since when */
    when: it.bucket === 'late' ? (it.due ? 'late, was due ' + dueWord(it.due) : 'late') : it.when || (it.due ? 'due ' + dueWord(it.due) : ''),
    who: it.source === 'slack' && it.from ? { name: it.from, photo: it.from_photo || null } : null,
    ...(it.n ? { n: it.n, kind: it.source } : {}),
    ...(LINE_SOURCES.includes(it.source) ? { kind: it.source, detail: it.detail || '' } : {}),
    /* out = a new tab: only for an address outside this app (a Slack thread, an Asana task), never for a page here */
    btn: (href => ({ label: labelOf(it), href, out: /^https?:/.test(href || '') }))(hrefFor(targetOf(it), brands, built)),
    ...(it.items ? { items: it.items } : { item: it }),
  });
  const open = items.filter(i => !i.done && !i.nudge);
  return {
    needs: groupTasks(open.filter(i => i.bucket === 'late' || i.bucket === 'today').sort((a, b) => (a.bucket === 'late' ? 0 : 1) - (b.bucket === 'late' ? 0 : 1))).map(row),
    watching: open.filter(i => i.bucket === 'week').map(row),
    /* a nudge ("Your plan for today is not in") is a reminder, not work, and a card ticked here was only read (it is finished
       when it moves on in Production): neither shows as done */
    done: items.filter(i => i.done && !i.nudge && i.source !== 'card').map(i => doneRow(row(i))),
  };
}

/** A client login's open approvals and questions on one brand. (v5 bell.js:65-73) */
export function fromRequests(rq, brand, { now = Date.now(), brands = [], built } = {}) {
  const items = (rq && rq.items) || [];
  const row = r => ({ text: r.title, brand: (brand && brand.name) || r.brand || '', by: cap(r.kind || 'request'), when: ago(r.created_at, now), at: r.created_at || '', date: waited(ago(r.created_at, now)), who: null,
    btn: { label: 'Open', href: hrefFor({ to: 'client-requests', act_id: brand && brand.id, item: r.id, client: true }, [...(brands || []), ...(brand ? [brand] : [])], built) }, request: r });
  return {
    needs: items.filter(r => (r.kind === 'approval' || r.kind === 'ask') && r.status === 'open').map(row),
    watching: items.filter(r => r.kind === 'request' && r.status === 'open').map(row),
    done: items.filter(r => r.status === 'done' && now - Date.parse(r.updated_at || r.created_at) < DAY).map(r => ({ ...row(r), btn: null })),
  };
}

/* ---------- notices (GET /api/notices) ---------- */
/** The card a notice is about, '' for any other notice. */
export const cardOf = n => (n && n.button && n.button.kind === 'card' && n.button.card ? String(n.button.card) : '');
function alertList(n) {
  if (Array.isArray(n.alerts)) return n.alerts.filter(r => r && r.title && r.state !== 'done');
  return (n.bell || []).filter(r => r && r.title && r.kind === 'alert' && r.state === 'open');
}
/* A line from the photo library ('Sam Rivers sent 214 files') opens that shoot. */
const shootOf = n => (n && n.button && n.button.kind === 'shoot' && /^https:\/\/[^/]+\/profit\/library\/#\/shoot\//.test(n.button.href || '') ? n.button.href : '');
/** (v5 bell.js:116-146, the real-mode branch) */
export function noticeRows(n, { brands = [], brand = null, client = false, now = Date.now(), built } = {}) {
  const out = { needs: [], watching: [], done: [] };
  if (!n || !Array.isArray(n.bell)) return out;
  const name = id => ((brands || []).find(b => b.id === id) || (brand && brand.id === id ? brand : {})).name || '';
  if (!client) {
    for (const r of alertList(n)) {
      out.needs.push({ text: r.title, brand: name(r.brand_id), by: 'Alert', tone: 'bad', urgent: true, at: r.created_at || '', when: ((a0) => (!a0 || a0 === 'today' ? 'today' : 'since ' + a0 + ' ago'))(ago(r.created_at, now)), who: null, detail: r.body || '', notice: r,
        btn: { label: (r.button && r.button.label) || 'Open', href: hrefFor({ to: 'alert', act_id: r.brand_id || (r.button && r.button.brand_id), page: r.button && r.button.page }, brands, built), primary: true } });
    }
  }
  for (const r of n.bell) {
    if (!r || !r.title) continue;
    if (r.kind === 'alert' && (client || r.state === 'open')) continue;
    if (client && brand && r.brand_id && r.brand_id !== brand.id) continue;
    const waits = r.kind === 'proposal' || r.kind === 'release';
    const held = !!r.held_until && Date.parse(r.held_until) > now;
    const toCard = !client && !!cardOf(r);
    const row = { text: r.title, brand: name(r.brand_id), by: client ? 'From your team' : r.kind === 'alert' ? 'Alert' : toCard ? 'Production' : 'Automation', when: r.when || ago(r.created_at, now), at: r.created_at || '', who: null, detail: r.body || '', notice: r };
    /* Done today is finished work: an answer that was given, an alert that is fixed. A line that was read, or that the worker closed
       when the card moved on, is just gone; an alert hidden for today is still true, so it waits under Watching */
    if (r.state === 'done') {
      if (r.kind === 'tell' || now - Date.parse(r.done_at || r.created_at) >= DAY) continue;
      if (r.answer === 'hidden') out.watching.push({ ...row, when: 'hidden for today', btn: { label: 'Open', href: hrefFor({ to: 'alert', act_id: r.brand_id || (r.button && r.button.brand_id), page: r.button && r.button.page }, brands, built) } });
      else out.done.push({ ...row, when: r.kind === 'alert' ? 'fixed' : 'done', btn: null });
    }
    else if (r.state === 'open') {
      const top = !held && (waits || r.home || client);
      (top ? out.needs : out.watching).push({ ...row, when: held ? 'waits for your morning read' : row.when,
        btn: toCard ? { label: 'Open card', href: hrefFor({ to: 'card', card: r.button.card }, brands, built) } : shootOf(r) ? { label: 'Open the shoot', href: shootOf(r) } : { label: waits ? 'Answer' : 'Open', href: hrefFor({ to: 'notifications', row: r.id }, brands, built), primary: waits } });
    }
  }
  for (const k of ['needs', 'watching', 'done']) out[k] = out[k].map(r => ({ ...r, date: waited(r.when) }));
  return out;
}
/** One card, one row: my card with an open line ("is yours", "is back with you", "has new ads to review"). Late or due, it
    is the row on my list in the line's words; else the line itself, under Needs you whatever its date, and out of
    Watching. Two lines on one card (mine, and mine to review or load): the review or load is shown. A tag is its own
    question and stays. */
function oneRowACard(mine, x) {
  const mineOnly = r => r.notice.button.for === 'assigned', isLine = r => !!cardOf(r.notice) && r.notice.button.for !== 'mention';
  const lines = new Map(x.needs.filter(isLine).sort((a, b) => mineOnly(b) - mineOnly(a)).map(r => [cardOf(r.notice), r]));   // the last one wins
  const lineFor = r => r.item && r.item.source === 'card' && lines.get(String(r.item.ref));
  const later = new Map(mine.watching.filter(lineFor).map(r => [lineFor(r), r])), used = new Set(mine.needs.map(lineFor).filter(Boolean));
  /* "Changes asked on card 12" says again what the line of that card says */
  const again = r => !!(r.item && r.item.cards && r.item.cards.every(id => lines.has(String(id))));
  return [{ ...mine, needs: mine.needs.filter(r => !again(r)).map(r => (lineFor(r) ? { ...r, text: lineFor(r).text, by: lineFor(r).by } : r)), watching: mine.watching.filter(r => !lineFor(r)) },
    { ...x, needs: x.needs.filter(r => !used.has(r) && (!isLine(r) || lines.get(cardOf(r.notice)) === r)).map(r => { const m = later.get(r); return m ? { ...r, ...(m.when ? { when: m.when } : {}), due: m.due, date: m.date, title: m.text } : r; }) }];
}
/** v5 withNotices: alerts first, then the other notices, then the base list (my own, then agency waiting). */
export function mergeBell(base, x) {
  const alerts = x.needs.filter(r => r.urgent), rest = x.needs.filter(r => !r.urgent);
  return { ...base, needs: [...alerts, ...rest, ...base.needs], watching: [...base.watching, ...x.watching], done: [...base.done, ...x.done] };
}

/* ---------- whose turn, and the words of a row ---------- */
/** The jobs that are nobody's yet, in the words every place uses (the bell, Notifications, My day). A client never sees them. */
export const ANYONE = 'Anyone can take these';
/** Where a row stands: an open alert (something is broken now), late, due today or before, next (due later, or with no
    date at all), and last what waits on the whole team. */
export const turnOf = (r, today = '') => (r.urgent && !r.prod ? 'alert' : r.late ? 'late' : r.due ? (r.due <= today ? 'today' : 'next') : r.agency ? 'team' : 'next');
const TURNS = [['alert', 'Alerts'], ['late', 'Late'], ['today', 'Due today'], ['next', 'Next'], ['team', ANYONE]];
/** Needs you in the order to do it: TURNS, late longest first, the rest by due date and then newest first. A tie keeps the
    order it came in. */
export function inTurn(rows, today = '') {
  const turn = r => { const t = turnOf(r, today); return TURNS.findIndex(x => x[0] === t) + (t === 'next' && !r.due ? .5 : 0); };
  const at = r => Date.parse(r.at) || 0;
  return [...(rows || [])].sort((a, b) => turn(a) - turn(b) || (a.due || '').localeCompare(b.due || '') || (!a.due && turnOf(a, today) === 'next' ? at(b) - at(a) : 0));
}
/** The same rows under the word that says whose turn they are: [{ id, label, rows }]. One plain list needs no word over it. */
export function turnGroups(rows, today = '') {
  const out = TURNS.map(([id, label]) => ({ id, label, rows: (rows || []).filter(r => turnOf(r, today) === id) })).filter(g => g.rows.length);
  return out.length === 1 && out[0].id === 'next' ? [{ ...out[0], label: '' }] : out;
}
/** An empty list: the sentence that is its head, and what lands there. */
export const EMPTY = {
  needs: ['Nothing is waiting on you', 'When something is waiting on a yes, a no or a look from you, it shows here.'],
  watching: ['Nothing to watch', 'Work due later, and anything you hide for today, lands here.'],
  done: ['Nothing done yet today', 'What you finish stays here until tomorrow.'],
};
/** What is my turn right now, in words: [{ id, n, say }], "1 late, 2 due today, 3 next" and, last, what anyone on the team
    can take; id is the group it counts, and a part that is zero is left out. A list of tasks counts each task, because the
    row says "2 tasks late". Nothing of mine: "Nothing is yours right now" while there is something anyone can take (or a part
    could not be read), "Nothing is waiting on you" only when the list is empty, and neither when my list could not be read.
    A client has no dates and no team, so its rows are one count. list: the same for the open list, 'watching' or 'done'; an
    empty one is its sentence (EMPTY), never a zero. */
export function turnWords(bell, list = 'needs') {
  const b = bell || {}, rows = b.needs || [], n = (b[list] || []).length;
  if (b.error && !n && list !== 'needs') return [];
  if (list !== 'needs') return [n ? { id: list, n, say: list === 'done' ? 'done today' : 'to watch' } : { id: 'clear', say: EMPTY[list][0] }];
  const c = { alert: 0, late: 0, today: 0, next: 0, team: 0 };
  for (const r of rows) { if (r.items) r.items.forEach(i => c[i.bucket === 'late' ? 'late' : 'today']++); else c[turnOf(r, b.today || '')]++; }
  const part = (id, say) => ({ id, n: c[id], say });
  const mine = (b.client ? [{ id: 'all', n, say: n === 1 ? 'needs you' : 'need you' }] : [part('alert', c.alert === 1 ? 'alert' : 'alerts'), part('late', 'late'), part('today', 'due today'), part('next', 'next')]).filter(x => x.n);
  return [...(mine.length || b.error ? mine : [{ id: 'clear', say: c.team || (b.failed || []).length ? 'Nothing is yours right now' : EMPTY.needs[0] }]), ...(c.team ? [part('team', 'anyone can take')] : [])];
}
/** How many things are this person's own turn (never what anyone can take): the bell's dot, and the way back to the list. */
export const myTurn = bell => turnWords(bell).filter(p => p.n && p.id !== 'team').reduce((s, p) => s + p.n, 0);
/** From an empty list back to what is waiting: "6 are your turn", else "6 anyone can take", else ''. */
export function backWords(bell) {
  const n = myTurn(bell), team = turnWords(bell).find(p => p.id === 'team');
  return n ? n + (n === 1 ? ' is' : ' are') + ' your turn' : team ? team.n + ' ' + team.say : '';
}
/** With nothing left to do, the next thing that has a date: { row, say: 'Next: Putter launch video, due Thu, Jan 7' }, or null. */
export function nextDated(bell) {
  const today = bell && bell.today, r = today && [...(bell.watching || [])].filter(x => x.due > today).sort((a, b) => a.due.localeCompare(b.due))[0];
  return r ? { row: r, say: 'Next: ' + sayRow(r).name + ', ' + dueSay(r.due, today) } : null;
}
/* A card's line as the worker wrote it (handoff.js; Slack says the same words): 'Card 431 "Putter launch video" is yours'
   -> the number, the name, and what is asked ("To review", "Back with you", "Needs its next person"). "Yours" is not said:
   everything on the list is yours, so only a different ask is news. */
const cardLineOf = t => { const m = /^Card (\S+) "(.*)" (.+)$/.exec(t); return m && { num: m[1], name: m[2], ask: cap(m[3].replace(/^is yours(, | |$)|^(is|has) (approved and (?=ready to load))?/, '')) }; };
/* a card with no such line says what it waits for, the server's words (account-health cardstep.js): "Make the changes" */
const stepAsk = it => { const w = String((it && it.at_step && it.at_step.what) || ''); return /^Goes on by itself/.test(w) ? '' : w; };
/** What a row says, for every place that draws one: name (a card's own name, else the row's words), flag ('Late' or
    'Alert', a word in a pill), parts (the gray line, what matters most first because a narrow row drops the end of it), why
    (the words of a tag, or that an owner got the row because nobody has that job) and late. One order for every row: why it is
    your turn ("Back with you"), when ("was due Dec 30"), the brand, where it is from, the card number. bold: the first of
    those words says why or when, so it is the one in bold; a row with neither has nothing in bold. A card is never called by
    its number. under: the word this row already stands under (turnGroups), so it is not said again. */
export function sayRow(r, { hideBrand = false, under = '' } = {}) {
  const text = plainText(r.text), n = r.notice, it = r.item && r.item.source === 'card' ? r.item : null;
  const line = n || it ? cardLineOf(text) : null, over = !!((n && n.state !== 'open') || (it && it.done));
  const card = line || it ? { name: it ? it.text : r.title || line.name, num: line ? line.num : String(it.num || '').trim(), ask: over ? '' : (line && line.ask) || stepAsk(it) }
    : r.prod && r.prod.title ? { name: r.prod.title, num: r.prod.num, ask: cap([String(r.prod.by || '').split(/\s+/)[0], r.prod.text || 'updated'].filter(Boolean).join(' ')) } : null;
  const late = r.late != null ? r.late : /^late/.test(r.when || '');
  /* a source that only says the row's own words again is left out */
  const by = card || cardOf(n) || r.by === 'Alert' || r.items ? '' : r.agency ? String(r.by || '').replace(/^(Suggestions(, )?|Production|Load ads|Requests)/, '') : r.by || '';
  const date = r.date != null ? r.date : late ? '' : String(r.when || '').replace(/\d{4}-\d\d-\d\d/, dueWord);
  const why = cardOf(n) ? (n.button.for === 'mention' ? r.detail || '' : (/[^.]*so this came to you\./.exec(r.detail || '') || [''])[0].trim()) : '';
  const name = r.agency ? text.replace(/ waiting on the team$/, '') : text;
  const ask = card ? card.ask : name !== text && under !== 'team' ? 'Anyone can take it' : '', day = under === 'today' && date === 'due today' ? '' : date;
  return { name: card ? card.name : name, bold: !!(ask || day),
    flag: under === 'alert' || under === 'late' ? '' : n && n.kind === 'alert' && !over ? 'Alert' : late && !/\blate\b/.test(text) ? 'Late' : '',
    parts: [ask, day, !hideBrand && r.brand, by, card && card.num ? 'Card ' + card.num : ''].filter(Boolean), why, late };
}

/* ---------- what waits on the team across every brand ---------- */
const nameOf = (brands, id, fallback) => { const b = brandById(brands, id); return (b && b.name) || fallback || ''; };
/* The ad suggestion row: the count and grouping are v5's (one row per brand, rows not decided, not launch, not Google or
   TikTok); the words follow the copy rule ("Suggestions", never the engine's word) and the person's Suggestions mode
   for that brand (modes.js): Data only reads "See the numbers", My rules and Rules + AI read "Decide N suggestions". */
export function suggestionWords(n, min, mode) {
  const data = mode !== 'rules' && mode !== 'ai';
  return {
    text: many(n, 'ad suggestion') + (data ? ' waiting on the team' : ' waiting on Yes or No'),
    by: min ? 'Suggestions, ' + many(min, 'spend minimum') + ' to take off' : 'Suggestions',
    label: data ? 'See the numbers' : 'Decide ' + many(n, 'suggestion'),
  };
}
/** The answers folded into items; `of` keeps the things behind each row (the owner's Today page takes them apart again).
    (v5 bell.js:237-302) modeOf(brandId) -> 'data' | 'rules' | 'ai' (default Data only). */
export function waitingFrom({ calls, standing, briefs, reports, board, requests } = {}, brands = [], { built, now = Date.now(), modeOf = () => 'data' } = {}) {
  const items = [], failed = [];
  const link = t => hrefFor(t, brands, built);
  if (calls && Array.isArray(calls.rows)) {
    const by = new Map();
    for (const r of calls.rows) {
      if (!r || r.decided || r.kind === 'launch' || /google|tiktok/i.test(r.platform || '') || !r.act_id) continue;
      const o = by.get(r.act_id) || { n: 0, min: 0, brand: r.brand || '', of: [] }; o.n++; o.of.push(r); if (r.kind === 'minoff') o.min++; by.set(r.act_id, o);
    }
    for (const [id, o] of [...by.entries()].sort((a, b) => b[1].n - a[1].n)) {
      const mode = modeOf(id), w = suggestionWords(o.n, o.min, mode);
      items.push({ id: 'calls|' + id, kind: 'calls', n: o.n, of: o.of, min: o.min, act_id: id, mode, brand: nameOf(brands, id, o.brand), text: w.text,
        by: w.by, btn: { label: w.label, href: link({ to: 'calls', act_id: id, mode }), primary: mode !== 'data' } });
    }
  } else failed.push('ad suggestions');
  const bOk = briefs && Array.isArray(briefs.rows), rOk = reports && Array.isArray(reports.rows);
  if (bOk || rOk) {
    const wait = r => r && (r.status === 'draft' || r.status === 'error');
    const b = bOk ? briefs.rows.filter(wait) : [], r = rOk ? reports.rows.filter(wait) : [];
    const n = b.length + r.length;
    if (n) {
      const names = [...new Set([...b, ...r].map(x => nameOf(brands, x.act_id, x.account_name)).filter(Boolean))];
      items.push({ id: 'send', kind: 'send', n, of: [...b, ...r], act_id: null, brand: names.length === 1 ? names[0] : names.length ? many(names.length, 'brand') : '',
        text: many(n, 'client update') + ' waiting to send', by: [b.length && many(b.length, 'daily brief'), r.length && many(r.length, 'report')].filter(Boolean).join(', '),
        btn: { label: 'Review and send', href: link({ to: 'send' }), primary: true } });
    }
    if (!bOk) failed.push('daily briefs');
    if (!rOk) failed.push('reports');
  } else failed.push('client updates');
  if (standing) {
    const rec = standing.standing || null;
    if (rec && Array.isArray(rec.brands)) {
      const ap = rec.approved || {};
      const need = rec.brands.filter(x => x && x.suggest && x.suggest.to && x.meta && x.meta.camp && !ap[x.act_id]);
      if (need.length) items.push({ id: 'war', kind: 'war', n: need.length, of: need, act_id: null,
        brand: need.length === 1 ? nameOf(brands, need[0].act_id, need[0].name) : many(need.length, 'brand'),
        text: 'War Room check-in: ' + many(need.length, 'brand') + ' waiting on Approve', by: rec.label || 'Check-in',
        btn: { label: 'Open the War Room', href: link({ to: 'war' }), primary: true } });
    }
  } else failed.push('War Room');
  if (board && Array.isArray(board.cards)) {
    const rev = new Map(), ready = new Map();
    for (const c of board.cards) {
      const m = !c || !c.act_id ? null : c.board === 'review' && !c.needs_client ? rev : c.board === 'ready' ? ready : null;
      if (!m) continue;
      const o = m.get(c.act_id) || { n: 0, brand: c.brand || '', of: [] }; o.n++; o.of.push(c); m.set(c.act_id, o);
    }
    for (const [id, o] of rev) items.push({ id: 'review|' + id, kind: 'review', n: o.n, of: o.of, act_id: id, brand: nameOf(brands, id, o.brand),
      text: many(o.n, 'creative card') + ' waiting on review', by: 'Production', btn: { label: 'Review', href: link({ to: 'review', act_id: id }) } });
    for (const [id, o] of ready) items.push({ id: 'load|' + id, kind: 'load', n: o.n, of: o.of, act_id: id, brand: nameOf(brands, id, o.brand),
      text: many(o.n, 'approved card') + ' ready to load into Meta', by: 'Load ads', btn: { label: 'Load ads', href: link({ to: 'load', act_id: id }) } });
  } else failed.push('creative');
  if (requests && Array.isArray(requests.items)) {
    const team = requests.items.filter(r => r && ((r.kind === 'request' && r.status === 'open') || (r.kind === 'approval' && r.status === 'changes')));
    if (team.length) {
      const names = [...new Set(team.map(r => nameOf(brands, r.act_id, r.brand)).filter(Boolean))];
      items.push({ id: 'requests', kind: 'requests', n: team.length, of: team, act_id: null, brand: names.length === 1 ? names[0] : names.length ? many(names.length, 'brand') : '',
        text: many(team.length, 'client request') + ' waiting on the team', by: 'Requests', btn: { label: 'Open requests', href: link({ to: 'requests' }) } });
    }
  } else failed.push('client requests');
  return { at: now, items, failed };
}
/** (v5 bell.js:336-338) */
export function waitingRows(w) {
  return ((w && w.items) || []).map(it => ({ text: it.text, brand: it.brand || '', by: it.by || '', when: 'today', date: '', who: null, agency: true, kind: it.kind, n: it.n, of: it.of || [], act_id: it.act_id || null, btn: it.btn }));
}

/* Production team alerts (2026-12-07, prod-api.md): GET /api/production/alerts -> { alerts: [{ id, kind, card_id, num,
   title, act_id, brand, by, text, at, read }] }. Each unread one is a Needs you row that opens the card. kind: assigned,
   changes, client, mention. */
export function prodAlertRows(a, { brands = [], now = Date.now() } = {}) {
  const list = ((a && a.alerts) || []).filter(x => x && !x.read && x.card_id);
  return list.map(x => {
    const b = brandById(brands, x.act_id);
    const href = (b ? '#/brand/' + enc(slugOf(b)) + '/creative/production' : agency('production')) + '?card=' + enc(x.card_id);
    const card = '#' + (x.num || '') + (x.title ? ' ' + x.title : '');
    const text = [x.by ? x.by.split(/\s+/)[0] + ' ' : '', x.text || 'updated', ' on ', { b: card }];
    return { text, brand: x.brand || (b && b.name) || '', by: '', when: ago(x.at, now) || 'today', at: x.at || '', date: waited(ago(x.at, now)), who: null, urgent: x.kind === 'changes', prod: x, btn: { label: 'Open card', href, primary: true } };
  });
}

export const AS_CLIENT_NOTE = 'This is the client\'s own list. It shows when the client is signed in.';

/** The whole bell from the answers (v5 loadBell without the reads).
    answers: { mywork, myworkError, notices, requests: { [brandId]: answer }, waiting, prodAlerts, nudge (prefs.nudge: Hide for today) }
    o: { role, asClient, brand, brands, built, now } */
export function bellFrom(a = {}, { role = 'team', asClient = false, brand = null, brands = [], built, now = Date.now() } = {}) {
  const client = role === 'client';
  if (asClient) return { needs: [], watching: [], done: [], failed: [], error: AS_CLIENT_NOTE };
  const x = noticeRows(a.notices, { brands, brand, client, now, built });
  if (client) {
    const list = (brands || []).length ? brands : brand ? [brand] : [];
    const merged = { needs: [], watching: [], done: [] };
    for (const b of list) { const p = fromRequests((a.requests || {})[b.id], b, { now, brands, built }); for (const k of Object.keys(merged)) merged[k].push(...p[k]); }
    const all = mergeBell(merged, x);
    return applySnooze({ ...all, needs: inTurn(all.needs), failed: [], client: true }, a.nudge, now);
  }
  const [mine, notes] = oneRowACard(a.mywork ? fromMyWork(a.mywork, { brands, built, now }) : { needs: [], watching: [], done: [] }, x);
  const out = mergeBell({ ...mine, needs: [...prodAlertRows(a.prodAlerts, { brands, now }), ...mine.needs, ...waitingRows(a.waiting)] }, notes);
  const failed = (a.waiting && a.waiting.failed) || [];
  /* who and which day the worker says it is (the roster name and its own date), for My day's "+ Task" (v5 :263) */
  const mw = a.mywork || {};
  return applySnooze({ ...out, needs: inTurn(out.needs, mw.today || new Date(now).toISOString().slice(0, 10)), failed, person: mw.person || null, today: mw.today || null, ...(a.myworkError ? { error: 'Your own list could not be read just now: ' + a.myworkError } : {}) }, a.nudge, now);
}

/** Rows in Needs you, not items: My day's number. */
export const countOf = bell => ((bell && bell.needs) || []).length;

/** "Needs its next person" on a card with no name: read is not an answer (the worker refuses it), only a name is. */
const noOneOn = n => !!(cardOf(n) && n.button.for === 'pick' && !n.button.had);
/** The card a row waits on a name for ('' for every other row): its press asks who is next right there (bell.js pickNext). */
export const pickCard = r => (!r ? '' : r.prod ? (r.prod.kind === 'pick' ? String(r.prod.card_id || '') : '') : r.notice && r.notice.state === 'open' && noOneOn(r.notice) ? cardOf(r.notice) : '');

/** The answer buttons on a notice (v5 automations/_auto.js noticeActions): each { label, body, said, primary, undo } is a
    notices.done write ({ id, ...answer }; undo is the body that takes it back); an alert's Open is a link ({ label, href }). An answered notice has none. */
export function noticeAnswers(n, brands = [], built) {
  if (!n || n.state !== 'open') return [];
  const post = (label, answer, said, primary = false) => ({ label, body: { id: n.id, ...answer }, said, primary });
  const read = { ...post('Mark read', { done: true }, 'Marked read.'), undo: { id: n.id, done: false } };
  if (n.kind === 'alert') return [
    { label: (n.button && n.button.label) || 'Open', href: hrefFor({ to: 'alert', act_id: n.brand_id || (n.button && n.button.brand_id), page: n.button && n.button.page }, brands, built), primary: true },
    post('Hide for today', { done: true }, 'Hidden for today. It comes back tomorrow if it is still true.')];
  if (n.kind === 'proposal') return [post('I did it', { answer: 'did_it' }, 'Noted. Nothing was changed for you.', true), post('No', { answer: 'no' }, 'Noted.')];
  if (n.kind === 'release') return [post('Send to the client', { answer: 'send' }, 'Sent to the client.', true), post('Do not send', { answer: 'no' }, 'Dropped. The client was not told.')];
  if (cardOf(n)) return [{ label: 'Open card', href: hrefFor({ to: 'card', card: cardOf(n) }, brands, built) }, ...(noOneOn(n) ? [] : [read])];
  if (shootOf(n)) return [{ label: 'Open the shoot', href: shootOf(n) }, read];
  return [read];
}
/** What the answer buttons mean, in one line (v5 notifications/needs-you.js noticeFoot). */
export function noticeFoot(n) {
  if (!n) return '';
  if (n.kind === 'alert') return n.state === 'open' ? 'It clears itself when it is fixed. Hide for today puts it away until tomorrow, and it comes back if it is still true.' : n.answer === 'hidden' ? 'Hidden for today. It comes back tomorrow if it is still true.' : 'This one cleared itself.';
  if (n.state !== 'open') return 'This one is answered.';
  if (n.kind === 'proposal') return 'This is a suggestion. Nothing changes by itself. Make the change in Ads and tap I did it, or tap No.';
  if (n.kind === 'release') return 'Until you tap Send to the client, the client sees nothing.';
  if (cardOf(n) && n.button.for === 'pick') return 'It closes by itself when somebody is picked.';
  if (cardOf(n) && n.button.for === 'asana') return 'It closes by itself when the card has another name.';
  return cardOf(n) && ['assigned', 'answer', 'reviewer', 'buyer'].includes(n.button.for) ? 'It closes by itself when the card moves on.' : 'Tap Mark read when you have seen it.';
}

/** Every bell row has a way off (Cole, Dec 7: "how do you even get rid of a notification or mark it off?"), and its word is
    what it does. quickOf(r, { canTick }) -> { label, tip, name, body, said, undo?, local? }, never null for a Needs you row:
      Mark read        only the notice goes (notices.done). The card itself does not change: one on my list waits under Watching
                       and is back here on its day. Nothing was finished, so it is not under Done today
      Mark done        the work is finished, and it goes under Done today: a task, for everyone (actions.done); a setup line or a
                       Slack ask on my own list (mywork.done). Only when this login may write
      Hide for today   nothing is finished: it waits under Watching and is back here tomorrow. A card on my list that is late or
                       due (it is finished when it moves on in Production), a card of mine with no one picked (only a name closes it), a proposal or a release that needs a real answer,
                       "2 tasks late", what anyone can take, any work of a view only login: a per-person snooze in the worker's
                       prefs (me.prefs nudge, key bell:<row>, until the next midnight), read back by bellFrom, so the bell, its
                       count, My day and Notifications agree on every device. An open alert: notices.done, the worker hides it
                       until tomorrow, or until it breaks again
    undo is the write that takes it back, for the message after the press; the worker has none for an alert. */
const SNOOZE_TIP = 'Hides it for you until tomorrow. It comes back then if it still needs you.';
const plainText = t => [].concat(t || '').map(p => (p && typeof p === 'object' ? p.b : p)).join('');
/** The per-person snooze key of a row (prefs nudge key, at most 200 characters). */
export function snoozeKey(r) {
  if (!r) return '';
  const k = r.notice && r.notice.id ? 'n:' + r.notice.id
    : r.items ? 'tasks'
    : r.item ? 'i:' + (r.item.id || r.item.ref || '')
    : r.prod ? 'p:' + (r.prod.id || r.prod.card_id || '')
    : r.agency ? 'w:' + (r.kind || '') + ':' + (r.brand || '')
    : 't:' + plainText(r.text).slice(0, 80);
  return ('bell:' + k).slice(0, 200);
}
/** The next midnight (this device's day), when a Hide for today ends. */
export const endOfDay = (now = Date.now()) => { const d = new Date(now); d.setHours(24, 0, 0, 0); return d.getTime(); };
export function snoozeOf(r, now = Date.now()) {
  const nudge = v => ({ nudge: { [snoozeKey(r)]: v } });
  return { label: 'Hide for today', tip: SNOOZE_TIP, name: 'me.prefs', body: nudge({ state: 'snoozed', until: endOfDay(now) }), undo: { name: 'me.prefs', body: nudge(null) }, said: 'Hidden for today.', snooze: true };
}
export function quickOf(r, { canTick = false, now = Date.now() } = {}) {
  if (!r) return null;
  const way = (label, tip, name, body, said) => ({ label, tip, name, body: { ...body, done: true }, undo: { name, body: { ...body, done: false } }, said });
  if (r.notice) {
    const n = r.notice;
    if (!n || n.state !== 'open') return null;
    if (n.kind === 'alert') return { label: 'Hide for today', tip: 'Puts it away until tomorrow. It comes back if it is still true.', name: 'notices.done', body: { id: n.id, done: true }, said: 'Hidden for today.' };
    if (n.kind === 'proposal' || n.kind === 'release' || noOneOn(n)) return snoozeOf(r, now);
    return way('Mark read', cardOf(n) ? 'Marks it read. The card itself does not change.' : 'Marks it read.', 'notices.done', { id: n.id }, 'Marked read.');
  }
  if (r.prod && r.prod.kind === 'pick') return snoozeOf(r, now);
  if (r.prod && r.prod.card_id) { const q = way('Mark read', 'Marks it read. Opening the card does the same.', 'prod.alertseen', { card_id: r.prod.card_id }, 'Marked read.'); return { ...q, local: 'alertseen', undo: { ...q.undo, local: 'alertseen' } }; }
  const it = r.item;
  if (canTick && it && !r.items) {
    if (it.source === 'task' && it.ref) return way('Mark done', 'Marks the task done for everyone.', 'actions.done', { id: it.ref }, 'Marked done.');
    if (it.source === 'onboard' && it.id) return way('Mark done', 'Marks it done on your list.', 'mywork.done', { key: it.id }, 'Marked done.');
    if (/^slack:/.test(String(it.id || ''))) return way('Mark done', 'Marks the ask done here. Answer it in Slack too if it needs a reply.', 'mywork.done', { key: it.id }, 'Marked done.');
  }
  return snoozeOf(r, now);
}
/** The way off for a whole list at once: [{ row, q }]. A notice is marked read; work on my list (a card, a task, an ask) is
    only hidden until tomorrow, because clearing a list is not the same as doing what is on it. */
export const clearable = (rows, o = {}) => (rows || []).map(row => ({ row, q: row && (row.item || row.items) ? snoozeOf(row, o.now) : quickOf(row, o) })).filter(x => x.q);
/** The rows this person hid for today leave Needs you (into Watching, "hidden for today"). nudge: prefs.nudge. */
export function applySnooze(bell, nudge, now = Date.now()) {
  if (!bell || !nudge || typeof nudge !== 'object') return bell;
  const hid = r => { const v = nudge[snoozeKey(r)]; return !!(v && v.state === 'snoozed' && +v.until > now); };
  const out = (bell.needs || []).filter(hid);
  if (!out.length) return bell;
  return { ...bell, needs: bell.needs.filter(r => !hid(r)), watching: [...out.map(r => ({ ...r, when: 'hidden for today', date: 'hidden for today', late: false, hid: true })), ...(bell.watching || [])] };
}
