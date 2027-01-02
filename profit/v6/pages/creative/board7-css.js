/* Creative > Production in the new look: its own stylesheet (added by board7.js only when look.js isV7, so the old
   look never loads a rule of it). Every rule sits under :root[data-look="v7"] and the page's own .b7 / .b7p / .b7n
   roots. Tokens only (tokens.css); the status dots reuse the meaning colors. Benchmarks: Asana and ClickUp boards,
   calm columns with counts, compact cards, a side panel for the card. */
const R = ':root[data-look="v7"]';
export const BOARD7_CSS = `
${R} .b7 { --b7-col: 288px; display: grid; grid-template-columns: minmax(0, 1fr); grid-column: 1 / -1; width: 100%; min-width: 0; }
${R} .b7 .sp { flex: 1; }
${R} .b7-dot { width: 8px; height: 8px; border-radius: 50%; flex: none; background: var(--faint); }
${R} .b7-dot.making { background: var(--slate); }
${R} .b7-dot.review { background: var(--warn-dot); }
${R} .b7-dot.ready, ${R} .b7-dot.scheduled { background: var(--ink); }
${R} .b7-dot.live { background: var(--ink); }
${R} .b7-dot.delivered { background: var(--muted); }

/* ---------- the bar, one row: the view switch, three dropdowns, the two ways to add a card ---------- */
${R} .b7-bar, ${R} .b7-picks { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
${R} .b7-picks .l7-dd { width: auto; }
${R} .b7-end { display: inline-flex; gap: 8px; margin-left: auto; }
@media (min-width: 768px) { ${R} .b7-picks > .b7-stage { display: none; } ${R} .b7-picks > .b7-all { display: none; } }
@media (max-width: 767px) {
  /* two rows: the views, then the column on screen, one Filter and New card */
  ${R} .b7-bar > .b7-views { flex: 1 0 100%; }
  ${R} .b7-picks { flex: 1 1 0; min-width: 0; flex-wrap: nowrap; }
  ${R} .b7-picks > .l7-dd:not(.b7-stage):not(.b7-all), ${R} .b7-end > .b7-paste { display: none; }
  ${R} .b7-picks .l7-dd { padding: 0 12px; gap: 4px; min-width: 0; }
  ${R} .b7-picks > .b7-stage { flex: 1 1 auto; } ${R} .b7-picks > .b7-all { flex: 0 1 auto; }
  ${R} .b7-end { margin: 0; }
  ${R} .b7-end > .l7-btn { padding: 0 16px 0 12px; }
  ${R} .b7-end > .b7-mini { width: var(--hit); padding: 0; justify-content: center; } ${R} .b7-mini > span { display: none; }
  ${R} .b7-place .b7-every { display: none; }
}

/* a person on a card is their first name in neutral ink (DESIGN 5g: no initials avatars) */
${R} .b7-person { font-size: var(--t1); color: var(--ink-2); font-weight: 500; }
/* number, type, notes, the date and the owner: whole words only; when they do not fit, the date and owner wrap to a
   second line instead of cutting the type to "S..." (audit 2026-12-06) */

${R} .b7-card .b7-meta > span { flex: none; white-space: nowrap; }
${R} .b7-card .b7-meta > .b7-bn { flex: 0 1 auto; min-width: 0; overflow: hidden; text-overflow: ellipsis; }
${R} .b7-card .b7-meta > .sp { flex: 1 0 0; min-width: 0; }

/* a date is plain words beside the owner; only late is a pill */
${R} .b7-due { font-size: var(--t1); font-weight: 500; color: var(--ink-2); } ${R} .b7-due.now { font-weight: 700; color: var(--ink); }
${R} .b7-person.none { color: var(--muted); font-weight: 400; }
/* the board scrolls sideways when the columns do not fit: an edge fade says more is there */
${R} .b7-board.fade-r { -webkit-mask-image: linear-gradient(90deg, #000 calc(100% - 40px), transparent); mask-image: linear-gradient(90deg, #000 calc(100% - 40px), transparent); }
${R} .b7-board.fade-l { -webkit-mask-image: linear-gradient(90deg, transparent, #000 24px); mask-image: linear-gradient(90deg, transparent, #000 24px); }
${R} .b7-board.fade-l.fade-r { -webkit-mask-image: linear-gradient(90deg, transparent, #000 24px, #000 calc(100% - 40px), transparent); mask-image: linear-gradient(90deg, transparent, #000 24px, #000 calc(100% - 40px), transparent); }

${R} .b7-bn { font-weight: 600; color: var(--ink); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 12em; }
/* the selected chip is the kit's chip (Library, What works): one style for the same control, ink fill, never ember */
/* the page's question and its answer line; "This week 3 of 4 ready" leads the answer */
${R} .b7-head { display: grid; min-width: 0; }
${R} .b7-place { display: flex; align-items: center; flex-wrap: wrap; font-size: var(--t2); color: var(--muted); }
${R} .b7-place .area { display: inline-flex; align-items: center; gap: 8px; }
${R} .b7-place .area .ic { width: 14px; height: 14px; }
${R} .b7-place .sep { color: var(--muted); }
${R} .b7-place b { font-weight: 600; color: var(--ink); }
${R} .b7-place .b7-quiet { font-weight: 400; color: var(--muted); }
${R} .b7-ans { margin: 0; line-height: 1.45; text-wrap: pretty; }

/* ---------- Board ---------- */
${R} .b7-board { display: flex; overflow-x: auto; overscroll-behavior-x: contain; padding-bottom: 12px; scroll-snap-type: x proximity; scrollbar-width: thin; scrollbar-color: var(--line-strong) transparent; align-items: flex-start; }
${R} .b7-col { display: flex; flex-direction: column; max-height: calc(100dvh - 230px); scroll-snap-align: start; transition: box-shadow 140ms ease, background-color 140ms ease; }
${R} .b7-col.drop { background: var(--selected); box-shadow: inset 0 0 0 2px var(--ink); }
${R} .b7-col-h { align-items: center; font-size: var(--t2); font-weight: 600; color: var(--ink); }
${R} .b7-col-h .n { color: var(--muted); font-weight: 500; }
${R} .b7-col-h .b7-add { margin-left: auto; }
${R} .b7-notes { display: inline-flex; align-items: center; gap: 3px; }
${R} .b7-notes .ic { width: 12px; height: 12px; }
${R} .b7-cards { display: flex; flex-direction: column; overflow-y: auto; overscroll-behavior-y: contain; min-height: 56px; scrollbar-width: thin; }
${R} .b7-none { padding: 16px 8px; border-radius: var(--r2); font-size: var(--t1); color: var(--muted); text-align: center; box-shadow: inset 0 0 0 1px var(--line); }
${R} .b7-icon { display: inline-grid; place-items: center; width: var(--ctl-sm); height: var(--ctl-sm); padding: 0; border: 0; border-radius: var(--r2); background: transparent; color: var(--muted); cursor: pointer; flex: none; transition: background-color 120ms ease, color 120ms ease; }
${R} .b7-icon .ic { width: 16px; height: 16px; }
@media (hover: hover) { ${R} .b7-icon:hover { background: var(--surface-3); color: var(--ink); } }

${R} .b7-card { position: relative; display: grid; color: var(--ink); cursor: default; text-align: left; transition: box-shadow 140ms ease, transform 140ms var(--ease-out), opacity 140ms ease; }
@media (hover: hover) { ${R} .b7-card:hover { box-shadow: 0 0 0 1px var(--line-strong), 0 4px 12px rgba(0,0,0,.07); } }
${R} .b7-card.moving { box-shadow: 0 0 0 1px var(--ink), 0 4px 12px rgba(0,0,0,.07); }
${R} .b7.dragon .b7-card { cursor: grabbing; }
/* ---------- the drag (drag7.js, 2026-12-07): lift, follow, gap, settle. Crisp: no bounce, 180 ms settle ---------- */
${R} .b7-board.can-drag .b7-card { cursor: grab; -webkit-user-select: none; user-select: none; -webkit-touch-callout: none; }
${R} .b7-board.can-drag .b7-card:active { transform: scale(.985); }
${R} .b7-card.pressing { transform: scale(.97); box-shadow: 0 0 0 1px var(--ink), 0 6px 16px rgba(0,0,0,.10); transition: transform 320ms linear, box-shadow 140ms ease; }
${R} .b7-card.lifted { display: none; }
${R} .b7-card.landing { visibility: hidden; }
${R} .b7-card.b7-ghost { position: fixed; z-index: 2000; margin: 0; pointer-events: none; cursor: grabbing; transform-origin: 50% 40%; will-change: transform;
  box-shadow: 0 0 0 1px var(--line-strong), 0 18px 38px -8px rgba(30,16,6,.30), 0 6px 14px rgba(30,16,6,.12); }
${R} .b7-card.b7-ghost .b7-more { opacity: 0; }
${R} .b7-card.b7-ghost.settling { box-shadow: 0 0 0 1px var(--line), 0 1px 2px rgba(0,0,0,.05); }
${R} .b7-gap { flex: none; border-radius: var(--r2); background: color-mix(in oklab, var(--ink) 7%, transparent); box-shadow: inset 0 0 0 1px var(--muted); }
${R} .b7-col.from:not(.drop) .b7-gap { background: transparent; box-shadow: inset 0 0 0 1.5px var(--line-strong); }
${R} .b7-board.dragon { scroll-snap-type: none; }
${R} .b7-board.dragon .b7-col { transition: box-shadow 120ms ease, background-color 120ms ease, opacity 120ms ease; }
${R} .b7-col.nodrop { opacity: .6; }
${R} .b7-why { margin: 0 8px 8px; padding: 8px 8px; border-radius: var(--r2); font-size: var(--t1); color: var(--ink-2); background: var(--surface); box-shadow: 0 0 0 1px var(--line); }
${R}.b7-dragging, ${R}.b7-dragging * { cursor: grabbing !important; }
@media (prefers-reduced-motion: reduce) { ${R} .b7-card.pressing { transition: box-shadow 140ms ease; transform: none; } }
${R} .b7-thumb { position: relative; aspect-ratio: 16 / 9; border-radius: var(--r3); overflow: hidden; background: var(--surface-3); display: grid; place-items: center; color: var(--muted); }
${R} .b7-thumb img { width: 100%; height: 100%; object-fit: cover; object-position: top; display: block; -webkit-user-drag: none; user-select: none; }
${R} .b7-thumb > .ic { width: 20px; height: 20px; }
${R} .b7-thumb .pr-art { padding: 8% 9%; color: #fff; font-weight: 700; font-size: var(--t1); line-height: 1.15; align-self: end; justify-self: start; }
${R} .b7-title { font-size: var(--t2); font-weight: 600; line-height: 1.35; overflow-wrap: anywhere; display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; padding-right: 24px; }
${R} .b7-meta { display: flex; align-items: center; gap: 8px; min-width: 0; font-size: var(--t1); color: var(--muted); }
${R} .b7-flag { display: inline-flex; align-items: center; gap: 4px; font-size: var(--t1); color: var(--ink); font-weight: 600; }
${R} .b7-flag .ic { width: 12px; height: 12px; }
${R} .b7-more { position: absolute; opacity: 0; }
${R} .b7-card:focus-within .b7-more, ${R} .b7-more[aria-expanded="true"] { opacity: 1; }
@media (hover: hover) { ${R} .b7-card:hover .b7-more { opacity: 1; } }
@media (hover: none) { ${R} .b7-more { opacity: 1; } }


${R} .b7 .ava, ${R} .b7p .ava { box-shadow: 0 0 0 2px var(--surface); }
${R} .b7-nobody { display: inline-grid; place-items: center; width: 22px; height: 22px; border-radius: 50%; color: var(--faint); box-shadow: inset 0 0 0 1px var(--line-strong); flex: none; }
${R} .b7-nobody .ic { width: 12px; height: 12px; }

/* ---------- List ---------- */
${R} .b7-list { display: grid; gap: 16px; }
${R} .b7-group-h { display: flex; align-items: center; gap: 8px; padding: 0 4px 8px; font-size: var(--t2); font-weight: 600; }
${R} .b7-group-h .n { color: var(--muted); font-weight: 500; }
${R} .b7-rows { border-radius: var(--r2); background: var(--surface); box-shadow: 0 0 0 1px var(--line); overflow: hidden; }
${R} .b7-lhead, ${R} .b7-row { display: grid; grid-template-columns: minmax(0, 1fr) 44px 96px 112px 160px 112px 36px; align-items: center; gap: 12px; padding: 0 8px 0 16px; }
${R} .b7-lhead > :first-child { grid-column: 1 / 3; }
${R} .b7-lhead { min-height: var(--ctl-md); font-size: var(--t1); color: var(--muted); font-weight: 500; box-shadow: inset 0 -1px 0 var(--line); }
${R} .b7-row { min-height: 52px; padding-block: 8px; cursor: pointer; box-shadow: inset 0 -1px 0 var(--line); transition: background-color 120ms ease; }
${R} .b7-row:last-child { box-shadow: none; }
@media (hover: hover) { ${R} .b7-row:hover { background: var(--row-hover); } }
${R} .b7-row:focus-visible { outline-offset: -2px; }
${R} .b7-row .b7-hero { margin: 0; }
${R} .b7-row .b7-hero .b7-thumb { width: 44px; aspect-ratio: 1; border-radius: var(--r3); }
${R} .b7-row .b7-thumb .pr-art { display: none; }
/* the picture comes after the words: every name starts on the same line, and a card with no file has no hole */
${R} .b7-row > * { grid-row: 1; }
${R} .b7-row .t { grid-column: 1 / 3; } ${R} .b7-row.pic .t { grid-column: 1; } ${R} .b7-row .c-pic { grid-column: 2; }
${R} .b7-row .c-status { grid-column: 3; } ${R} .b7-row .b7-who { grid-column: 4; } ${R} .b7-row .c-due { grid-column: 5; } ${R} .b7-row .c-brand { grid-column: 6; } ${R} .b7-row .c-more { grid-column: 7; }
${R} .b7-row .t { min-width: 0; display: flex; flex-wrap: wrap; align-items: baseline; gap: 1px 12px; } ${R} .b7-row .t b { flex: 1 0 100%; } ${R} .b7-row .b7-facts { flex: 1 1 200px; }
/* facts in a row, a dot between two of them: the dot hangs in front of its word and the row's own left edge cuts it, so no
   line starts or ends on one wherever it wraps */
${R} .b7-facts > .b7-fbw { display: none; } ${R} .b7-row .t .b7-fb { flex: none; font: inherit; font-weight: 600; color: var(--ink-2); }   /* the brand, first, where there is no column for it (a phone) */
${R} .b7-facts { display: flex; flex-wrap: wrap; margin-left: -12px; clip-path: inset(0 0 0 12px); }
${R} .b7-facts > span { position: relative; padding-left: 12px; } ${R} .b7-facts > span::before { content: '\\b7'; content: '\\b7' / ''; position: absolute; left: 4px; }
${R} .b7-row .t b { font-size: var(--t2); font-weight: 600; overflow-wrap: anywhere; }
${R} .b7-row .t > span, ${R} .b7-row .c-due small { font-size: var(--t1); color: var(--muted); }
${R} .b7-row .c-due { display: grid; justify-items: start; gap: 4px; }
${R} .b7-status { display: inline-flex; align-items: center; gap: 8px; font-size: var(--t1); font-weight: 500; color: var(--ink-2); white-space: nowrap; }
${R} .b7-who { display: inline-flex; align-items: center; gap: 8px; min-width: 0; font-size: var(--t2); color: var(--ink-2); }
${R} .b7-who span { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
${R} .b7-brand { font-size: var(--t1); color: var(--muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
${R} .b7-empty-row { padding: 12px 16px; font-size: var(--t1); color: var(--muted); }

/* ---------- Calendar ---------- */
/* plan/month7.js draws the month; here are the cards with no day, under it, and a full day's list */
${R} .b7-cal { display: grid; gap: 24px; }
${R} .b7-tray { display: grid; gap: 12px; }
${R} .b7-tray h3 { margin: 0; font-size: var(--t2); font-weight: 600; }
${R} .b7-tray .evs { display: grid; grid-template-columns: repeat(auto-fill, minmax(208px, 1fr)); gap: 8px; }
@media (max-width: 1023px) { ${R} .b7-tray .mo7-it { min-height: var(--hit); align-content: center; } }
${R} .b7-daypop { display: grid; gap: 4px; width: 264px; padding: 8px; }
${R} .b7-daypop .cap { padding: 0 4px 4px; font-size: var(--t1); font-weight: 600; color: var(--muted); }

/* ---------- the menu (Move to) ---------- */
${R} .b7-menu { display: grid; padding: 4px; min-width: 200px; }
${R} .b7-menu .cap { padding: 8px 12px 4px; font-size: var(--t1); color: var(--muted); font-weight: 500; }
${R} .b7-menu button { display: flex; align-items: center; gap: 8px; min-height: var(--ctl-md); padding: 0 12px; border: 0; border-radius: var(--r2); background: none; color: var(--ink); font: inherit; font-size: var(--t2); text-align: left; cursor: pointer; }
${R} .b7-menu button[aria-disabled="true"] { color: var(--muted); cursor: default; }
${R} .b7-menu button .ic { width: 14px; height: 14px; margin-left: auto; color: var(--ink); }
${R} .b7-menu button:focus-visible, ${R} .b7-menu button:not([aria-disabled="true"]):hover { background: var(--surface-3); outline: none; }

/* ---------- the card panel (the kit drawer: page stays live behind it) ---------- */
${R} .b7p { display: grid; gap: 24px; min-width: 0; padding-bottom: 24px; }
${R} .b7p-acts { position: sticky; top: calc(var(--sp-4) * -1); z-index: 2; display: flex; flex-wrap: wrap; align-items: center; gap: 8px; margin: calc(var(--sp-4) * -1) calc(var(--sp-4) * -1) 0; padding: 12px var(--sp-4); background: var(--surface); box-shadow: inset 0 -1px 0 var(--line); }
${R} .b7p-move { display: inline-flex; align-items: center; gap: 8px; height: var(--ctl-md); padding: 0 12px 0 16px; border: 1px solid color-mix(in oklab, var(--ink) 13%, transparent); border-radius: var(--pill); background: var(--btn-a); color: var(--ink); font: inherit; font-size: var(--t2); font-weight: 500; cursor: pointer; }
${R} .b7p-move .ic { width: 14px; height: 14px; color: var(--muted); }
${R} .b7p-move:active { transform: scale(.97); }
${R} .b7p-move[aria-disabled="true"] { cursor: default; }
@media (hover: hover) { ${R} .b7p-move:not([aria-disabled="true"]):hover { background: var(--surface-2); } }
${R} .b7p-head { display: grid; gap: 8px; }
${R} .b7p-crumb { display: flex; align-items: center; gap: 8px; font-size: var(--t1); color: var(--muted); }
${R} .b7p-title { width: 100%; margin: 0; padding: 4px 8px; margin-left: -8px; border: 0; border-radius: var(--r2); background: transparent; color: var(--ink); font: inherit; font-family: var(--display); font-size: var(--t3); line-height: 1.25; font-weight: 600; letter-spacing: -0.01em; resize: none; overflow: hidden; display: block; height: auto; min-height: 0; }
${R} .b7p-title:hover { background: var(--surface-2); }
${R} .b7p-title:focus { outline: 2px solid var(--ink); outline-offset: 2px; background: var(--surface); }
${R} .b7p h3 { margin: 0 0 8px; font-size: var(--t2); font-weight: 600; display: flex; align-items: center; gap: 8px; }
${R} .b7p h3 .n { color: var(--muted); font-weight: 500; }
${R} .b7p-quiet { font-size: var(--t2); color: var(--muted); margin: 0; }
${R} .b7p-feed { display: grid; gap: 12px; }
${R} .b7p-c { display: grid; grid-template-columns: 28px minmax(0, 1fr); gap: 8px; }
${R} .b7p-c .h { display: flex; align-items: baseline; gap: 8px; flex-wrap: wrap; font-size: var(--t2); }
${R} .b7p-c .h b { font-weight: 600; }
${R} .b7p-c .h time { font-size: var(--t1); color: var(--muted); }
${R} .b7p-c p { margin: 3px 0 0; font-size: var(--t2); line-height: 1.5; color: var(--ink); overflow-wrap: anywhere; white-space: pre-wrap; }
${R} .b7p-c p .at { color: var(--ink); font-weight: 600; }
${R} .b7p-c.sys p, ${R} .b7p-c.sys .h { color: var(--muted); }
${R} .b7p-c.sys .ava { opacity: .6; }
${R} .b7p-compose { position: relative; display: grid; gap: 8px; padding: 12px; border-radius: var(--r2); background: var(--surface); box-shadow: inset 0 0 0 1px var(--line-strong); }
${R} .b7p-compose:focus-within { outline: 2px solid var(--ink); outline-offset: 2px; }
${R} .b7p-compose textarea { width: 100%; min-height: 64px; border: 0; padding: 2px; background: none; color: var(--ink); font: inherit; font-size: var(--t2); line-height: 1.5; resize: vertical; outline: none; }
${R} .b7p-compose .row { display: flex; align-items: center; gap: 8px; }
${R} .b7p-compose .hint { font-size: var(--t1); color: var(--ink-2); }
${R} .b7p-mention { position: absolute; left: 10px; bottom: calc(100% - 6px); z-index: 3; display: grid; padding: 4px; min-width: 200px; border-radius: var(--r2); background: var(--surface); box-shadow: var(--sh-3); }
${R} .b7p-mention button { display: flex; align-items: center; gap: 8px; min-height: var(--ctl-md); padding: 0 8px; border: 0; border-radius: var(--r2); background: none; color: var(--ink); font: inherit; font-size: var(--t2); text-align: left; cursor: pointer; }
${R} .b7p-mention button.act { background: var(--surface-3); }

/* the card pop-up: two columns, the card on the left, the activity on the right (ClickUp / Asana) */

${R} .b7p-act h3 { margin: 0; }
${R} .b7p-replies { display: grid; gap: 8px; margin-top: 8px; padding-left: 12px; box-shadow: inset 2px 0 0 var(--line-strong); }
${R} .b7p-c.reply { grid-template-columns: 22px minmax(0, 1fr); gap: 8px; }
/* ---------- the card pop-up, one column top to bottom (2026-12-07, emil-design-eng pass) ----------
   head -> whose turn it is -> facts -> brief -> files -> comments -> activity. Sections sit on hairlines, not boxes in
   boxes; the drop zone is the one dashed shape on the card, so "where do I upload" has one answer. */
@media (min-width: 768px) {
  ${R} .sheet.b7p-sheet { inset: 0; margin: auto; height: min(900px, calc(100dvh - 48px)); border-radius: var(--r1); }
  ${R} .sheet.b7p-sheet .sheet-b:has(> .b7p) { padding: 0; overflow: hidden; display: flex; flex-direction: column; }
  ${R} .sheet.b7p-sheet .b7p { flex: 1; min-height: 0; display: flex; flex-direction: column; gap: 0; padding: 0; }
  ${R} .sheet.b7p-sheet .b7p-main { flex: 1; min-height: 0; overflow-y: auto; overscroll-behavior: contain; padding: 0 32px 40px; scrollbar-width: thin; scrollbar-gutter: stable; }
}
${R} .b7p-main { display: grid; grid-template-columns: minmax(0, 1fr); gap: 0; min-width: 0; align-content: start; }
@media (min-width: 768px) { ${R} .sheet.b7p-sheet .sheet-h { padding-left: 32px; } }  /* the card's number starts where its name does */
${R} .b7p-main > .b7p-head { padding-top: 12px; }   /* the room above the name is the head's own: with none on the box that scrolls, the line that stays (.b7p-acts) sits flush under the sheet's head */
${R} .b7p-crumb b { font-weight: 600; color: var(--ink-2); }
${R} .b7p-crumb .sep { color: var(--muted); }
${R} .b7p-main > .b7p-acts { position: sticky; top: 0; z-index: 3; margin: 16px -32px 0; padding: 12px 32px; background: var(--surface); box-shadow: inset 0 1px 0 var(--line), inset 0 -1px 0 var(--line); }
${R} .b7p-sec { padding: 24px 0 4px; }
${R} .b7p-sec + .b7p-sec { box-shadow: inset 0 1px 0 var(--line); margin-top: 16px; }
${R} .b7p-sec > h3 { margin: 0 0 12px; font-size: var(--t2); font-weight: 600; }
${R} .b7p-sec > h3 .btn { margin: -8px 0; }
${R} .b7p-briefed { min-height: 180px; max-height: 60vh; overflow: auto; white-space: normal; cursor: text; }
${R} .b7p-briefed:empty::before { content: attr(data-ph); color: var(--muted); pointer-events: none; }
${R} .b7p-briefhtml, ${R} .b7p-briefed { font-size: var(--t2); line-height: 1.55; color: var(--ink); overflow-wrap: anywhere; }
${R} .b7p-briefhtml { max-height: 320px; overflow: hidden; position: relative; max-width: 72ch; }
${R} .b7p-briefhtml:not(.open) { -webkit-mask-image: linear-gradient(to bottom, #000 calc(100% - 64px), transparent); mask-image: linear-gradient(to bottom, #000 calc(100% - 64px), transparent); }
${R} .b7p-briefhtml.open { max-height: none; }
${R} .b7p-briefhtml p, ${R} .b7p-briefed p { margin: 0 0 8px; }
${R} .b7p-briefhtml div, ${R} .b7p-briefed div { margin: 0 0 8px; }
${R} .b7p-briefhtml ul, ${R} .b7p-briefed ul { margin: 0 0 8px; }
${R} .b7p-briefhtml ol, ${R} .b7p-briefed ol { margin: 0 0 8px; }
${R} .b7p-briefhtml blockquote, ${R} .b7p-briefed blockquote { margin: 0 0 8px; }
${R} .b7p-briefhtml pre, ${R} .b7p-briefed pre { margin: 0 0 8px; }
${R} .b7p-briefhtml h1, ${R} .b7p-briefed h1 { margin: 0 0 8px; font-size: var(--t2); font-weight: 650; }
${R} .b7p-briefhtml h2, ${R} .b7p-briefed h2 { margin: 0 0 8px; font-size: var(--t2); font-weight: 650; }
${R} .b7p-briefhtml h3, ${R} .b7p-briefed h3 { margin: 0 0 8px; font-size: var(--t2); font-weight: 650; }
${R} .b7p-briefhtml h4, ${R} .b7p-briefed h4 { margin: 0 0 8px; font-size: var(--t2); font-weight: 650; }
${R} .b7p-briefhtml h5, ${R} .b7p-briefed h5 { margin: 0 0 8px; font-size: var(--t2); font-weight: 650; }
${R} .b7p-briefhtml h6, ${R} .b7p-briefed h6 { margin: 0 0 8px; font-size: var(--t2); font-weight: 650; }
${R} .b7p-briefhtml ul, ${R} .b7p-briefed ul { padding-left: 20px; }
${R} .b7p-briefhtml ol, ${R} .b7p-briefed ol { padding-left: 20px; }
${R} .b7p-briefhtml strong, ${R} .b7p-briefhtml b { font-weight: 650; }
${R} .b7p-briefhtml a, ${R} .b7p-briefed a { color: var(--ink); text-decoration: underline; text-underline-offset: 2px; }
${R} .b7p-briefhtml img, ${R} .b7p-briefed img { display: block; max-width: 100%; height: auto; border-radius: var(--r2); margin: 8px 0; }
${R} .b7p-briefhtml table { border-collapse: collapse; display: block; overflow-x: auto; }
${R} .b7p-briefhtml td, ${R} .b7p-briefhtml th { border: 1px solid var(--line); padding: 4px 8px; }
${R} .b7p-editbox .row { align-items: center; flex-wrap: wrap; }
${R} .b7p-editbox .hint { font-size: var(--t1); }
/* Files: the drop zone first and big; the ads; the chosen ad big with its decisions beside it */
${R} .b7p-up:not(.b7p-prog) { margin-top: 0; padding: 0; background: none; box-shadow: none; gap: 8px; }
${R} .b7p-up .row .lbl { font-weight: 500; color: var(--muted); }
/* Comments sit on the page (no side rail); Activity is a quiet list */
${R} .b7p-act { display: grid; gap: 12px; }
${R} .b7p-act > h3 { margin: 0; }
/* a comment with no team photo (no initials stand-in, DESIGN 5g): the words take the whole row */
${R} .b7p-c:not(:has(> .ava)) { grid-template-columns: minmax(0, 1fr); }
${R} .b7p-act .b7p-feed { gap: 16px; }
${R} .b7p-log ol { list-style: none; margin: 0; padding: 0; display: grid; gap: 0; }
${R} .b7p-log li { display: grid; grid-template-columns: 14px minmax(0, 1fr) auto; gap: 8px; align-items: baseline; padding: 8px 0; font-size: var(--t2); color: var(--ink-2); }
${R} .b7p-log li i { width: 6px; height: 6px; border-radius: 50%; background: var(--line-strong); justify-self: center; transform: translateY(-1px); }
${R} .b7p-log li .w { font-size: var(--t1); color: var(--muted); white-space: nowrap; }
@media (max-width: 767px) {
  ${R} .sheet.b7p-sheet .sheet-b:has(> .b7p) { padding-top: 0; }
  ${R} .b7p-main > .b7p-head { padding-top: 4px; }
  ${R} .b7p-main > .b7p-acts { margin: 12px -24px 0; padding: 12px 24px; }   /* edge to edge: the sheet's own 24px (v7-system.css) */
  ${R} .b7p-log li { grid-template-columns: 14px minmax(0, 1fr); }
  ${R} .b7p-log li .w { grid-column: 2; white-space: normal; }
}

/* ---------- New card ---------- */
${R} .b7n { display: grid; gap: 16px; }
${R} .b7n label.f { display: grid; gap: 8px; font-size: var(--t2); font-weight: 500; color: var(--ink); }
${R} .b7n .b7n-opt { color: var(--muted); font-weight: 400; }
${R} .b7n input[type=text], ${R} .b7n input[type=date], ${R} .b7n textarea { width: 100%; height: var(--ctl-md); padding: 0 12px; border: 1px solid var(--line-strong); border-radius: var(--r2); background: var(--bg-sunk); color: var(--ink); font: inherit; font-size: var(--t2); box-shadow: none; color-scheme: light dark; }
${R} .b7n textarea { height: auto; min-height: 128px; padding: 12px 12px; line-height: 1.5; resize: vertical; }
${R} .b7n [aria-invalid="true"] { box-shadow: inset 0 0 0 1px var(--bad) !important; }
${R} .b7n .err { font-size: var(--t1); color: var(--bad); font-weight: 500; }
${R} .b7n .two { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px; }
${R} .b7n .types { display: flex; flex-wrap: wrap; gap: 8px; }
${R} .b7n .types button { display: inline-flex; align-items: center; gap: 8px; height: var(--ctl-md); padding: 0 16px; border: 0; border-radius: var(--pill); background: var(--btn-a); color: var(--ink-2); font: inherit; font-size: var(--t2); cursor: pointer; box-shadow: inset 0 0 0 1px color-mix(in oklab, var(--ink) 13%, transparent); transition: transform 140ms var(--ease-out); }
${R} .b7n .types button .ic { width: 15px; height: 15px; }
${R} .b7n .types button[aria-checked="true"] { font-weight: 600; box-shadow: none; background: var(--ink); color: var(--surface); border-color: transparent; }
${R} .b7n .types button:active { transform: scale(.97); }
${R} .b7n .sel { width: 100%; }
${R} .b7n .hint { font-size: var(--t1); color: var(--muted); font-weight: 400; }
${R} .b7n-foot { display: flex; justify-content: flex-end; gap: 8px; }

@media (min-width: 768px) {
  ${R} .sheet.b7n-sheet { inset: 0; margin: auto; height: fit-content; max-height: calc(100dvh - 48px); border-radius: var(--r1); }
}

/* a tablet has no room for seven columns: the stage, the owner and the brand sit on a line under the name */
@media (min-width: 768px) and (max-width: 1099px) {
  ${R} .b7-lhead { display: none; }
  ${R} .b7-row { grid-template-columns: auto auto auto minmax(0, 1fr) 44px 144px 36px; gap: 4px 12px; }
  ${R} .b7-row .c-pic { grid-area: 1 / 5 / span 2; } ${R} .b7-row .t { grid-column: 1 / 6; } ${R} .b7-row.pic .t { grid-column: 1 / 5; }
  ${R} .b7-row .c-status { grid-area: 2 / 1; } ${R} .b7-row .b7-who { grid-area: 2 / 2; } ${R} .b7-row .c-brand { grid-area: 2 / 3; } ${R} .b7-row .b7-who { font-size: var(--t1); }
  ${R} .b7-row .c-due { grid-area: 1 / 6 / span 2; justify-items: end; } ${R} .b7-row .c-more { grid-area: 1 / 7 / span 2; }
}
/* ---------- phone ---------- */
@media (max-width: 767px) {

  ${R} .b7-col { max-height: none; }
  ${R} .b7-lhead { display: none; }
  /* a phone: the name takes the width, what the card waits for and the facts have a row each under it, then the owner and the date */
  ${R} .b7-row { grid-template-columns: minmax(0, 1fr) auto 52px; gap: 8px 12px; padding: 12px 16px; }
  ${R} .b7-row .c-pic { grid-column: 3; align-self: start; } ${R} .b7-row .b7-hero .b7-thumb { width: 52px; aspect-ratio: 4 / 5; }
  ${R} .b7-row .t { grid-column: 1 / -1; display: grid; gap: 4px; } ${R} .b7-row.pic .t { grid-column: 1 / 3; }
  ${R} .b7-row .b7-who { grid-area: 2 / 1; } ${R} .b7-row .c-due { grid-area: 2 / 2 / auto / -1; justify-items: end; }
  ${R} .b7-row .c-status, ${R} .b7-row .c-brand, ${R} .b7-row .c-more { display: none; }
  ${R} .b7-row .b7-facts > .b7-fbw { display: inline; }
  ${R} .b7n .two { grid-template-columns: minmax(0, 1fr); }
  ${R} .b7m-h .b7-icon { width: var(--hit); height: var(--hit); }
  ${R} .pop-sheet .b7-menu { padding-inline: 0; } ${R} .pop-sheet .b7-menu > .cap:first-child { display: none; } ${R} .b7-menu button, ${R} .b7p-mention button { min-height: var(--hit); } ${R} .b7p-move, ${R} .b7n .types button, ${R} .b7n input { height: var(--hit); }
}
/* ---------- Mentions (mentions7.js), comment edit and delete, Update and versions (2026-12-02) ---------- */
${R} .b7m { display: grid; gap: 12px; max-width: 860px; }
${R} .b7m-h { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
${R} .b7m-h h3 { margin: 0; font-size: var(--t3); font-weight: 600; color: var(--ink); }
${R} .b7m-sub { font-size: var(--t1); color: var(--muted); }
${R} .b7m-list { display: grid; border-radius: var(--r1); background: var(--surface); box-shadow: 0 0 0 1px var(--line); overflow: hidden; }
${R} .b7m-list > div + div { box-shadow: inset 0 1px 0 var(--line); }
${R} .b7m-row { display: grid; grid-template-columns: 8px minmax(0, 1fr) 16px; align-items: start; gap: 8px; width: 100%; padding: 12px 12px; border: 0; background: transparent; color: var(--ink); font: inherit; text-align: left; cursor: pointer; transition: background-color 120ms ease; }
${R} .b7m-row:has(> :nth-child(4)) { grid-template-columns: 8px 28px minmax(0, 1fr) 16px; }  /* with the person's photo */
${R} .b7m-row .dot { width: 8px; height: 8px; margin-top: 8px; border-radius: 50%; background: transparent; }
${R} .b7m-row.unread .dot { background: var(--ember-500); }
${R} .b7m-row.unread .b7m-top b { font-weight: 700; }
${R} .b7m-row > .ic { width: 16px; height: 16px; margin-top: 8px; color: var(--faint); }
${R} .b7m-row:focus-visible { outline-offset: -2px; }
@media (hover: hover) { ${R} .b7m-row:hover { background: var(--surface-2); } }
${R} .b7m-t { display: grid; gap: 4px; min-width: 0; }
${R} .b7m-top { font-size: var(--t2); color: var(--ink-2); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
${R} .b7m-top b { font-weight: 600; color: var(--ink); }
${R} .b7m-brand { margin-left: 8px; padding: 0 8px; border-radius: var(--pill); background: var(--surface-3); font-size: var(--t1); color: var(--muted); }
${R} .b7m-body { font-size: var(--t2); line-height: 1.5; color: var(--ink); overflow-wrap: anywhere; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
${R} .b7m-body .at { color: var(--ink); font-weight: 600; }
${R} .b7m-meta { display: flex; gap: 8px; font-size: var(--t1); color: var(--muted); }

${R} .b7p-c .h .edited { font-size: var(--t1); color: var(--muted); font-style: italic; }
${R} .b7p-c .h .b7p-cmenu { margin-left: auto; align-self: center; opacity: .55; transition: opacity 120ms ease; }
${R} .b7p-c:hover .b7p-cmenu, ${R} .b7p-c:focus-within .b7p-cmenu { opacity: 1; }
${R} .b7p-c .h .b7p-cmenu .btn { width: 24px; height: 24px; min-height: 0; }
${R} .b7p-c.gone p { color: var(--muted); font-style: italic; }
${R} .b7p-c.hl { margin: -8px; padding: 8px; border-radius: var(--r2); background: var(--selected); box-shadow: inset 0 0 0 1px var(--ink); }
${R} .b7p-editbox { display: grid; gap: 8px; margin-top: 8px; }
${R} .b7p-editbox .row { display: flex; gap: 8px; }
${R} .b7p-edit { width: 100%; min-height: 64px; padding: 8px; border: 0; border-radius: var(--r2); background: var(--surface); color: var(--ink); font: inherit; font-size: var(--t2); line-height: 1.5; resize: vertical; box-shadow: inset 0 0 0 1px var(--line-strong); }

${R} .b7p { position: relative; }
${R} .b7p-up { display: grid; gap: 8px; margin-top: 12px; padding: 12px; border-radius: var(--r2); background: var(--surface-2); box-shadow: inset 0 0 0 1px var(--line); font-size: var(--t2); color: var(--ink-2); }
${R} .b7p-up[role="status"] { display: flex; align-items: center; gap: 8px; }
${R} .b7p-up .row { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
${R} .b7p-up .lbl { font-weight: 600; color: var(--ink); }
${R} .b7p-file-in { position: absolute; inset: 0; width: 100%; height: 100%; opacity: 0; cursor: pointer; }
${R} .b7p-bar { height: 6px; border-radius: var(--r3); background: var(--line); overflow: hidden; }
${R} .b7p-bar > i { display: block; height: 100%; width: 0; border-radius: inherit; background: var(--ink); transition: width 240ms ease; }
${R} .b7p-prog [data-pct] { color: var(--ink); }
${R} .b7p-spin { width: 14px; height: 14px; border-radius: 50%; border: 2px solid var(--line-strong); border-top-color: var(--ink); animation: spin 800ms linear infinite; flex: none; }
${R} .b7p-dropnote { display: none; }
${R} .b7p.b7p-dropping .b7p-dropnote { position: absolute; inset: 8px; z-index: 5; display: flex; align-items: center; justify-content: center; gap: 8px; border-radius: var(--r2); background: color-mix(in srgb, var(--surface) 88%, transparent); box-shadow: inset 0 0 0 2px var(--ink); font-size: var(--t3); color: var(--ink); pointer-events: none; }
${R} .b7p.b7p-dropping .b7p-dropnote .ic { width: 20px; height: 20px; color: var(--ink); }
@media (prefers-reduced-motion: reduce) {
  ${R} .b7 *, ${R} .b7p * { transition-duration: 1ms !important; }
  ${R} .b7p-spin { animation-duration: 2400ms; }
}

/* ---------- Direction 1 (2026-12-19): types, six columns, the card face, the phone ---------- */
/* each hue belongs to one content type, everywhere; the chrome stays neutral and ember is only New card */
/* the app's one channel color map (DESIGN 2): never a color typed here */
${R} .b7 { --ty-meta: var(--meta); --ty-tiktok: var(--tiktok-c); --ty-google: var(--google); --ty-amazon: var(--amz); --ty-organic: var(--src-organic); --ty-oneoff: var(--src-other); }
${R} .ty-meta { --ty: var(--ty-meta); } ${R} .ty-tiktok { --ty: var(--ty-tiktok); } ${R} .ty-google { --ty: var(--ty-google); }
${R} .ty-amazon { --ty: var(--ty-amazon); } ${R} .ty-organic { --ty: var(--ty-organic); } ${R} .ty-oneoff { --ty: var(--ty-oneoff); }

${R} .b7 { gap: 12px; }
${R} .b7-head { grid-template-columns: minmax(0, 1fr) auto; align-items: center; gap: 8px 16px; margin-bottom: 4px; }
@media (max-width: 767px) { ${R} .b7-head { grid-template-columns: minmax(0, 1fr); } }
${R} .b7-ans .b7-who { color: var(--ink); font-weight: 600; }
${R} .b7-place { gap: 8px; }



/* six columns side by side; a window too narrow for them scrolls the board sideways in its own box, so no word is cut */
${R} .b7-board { gap: 8px; }
${R} .b7-col { min-width: 0; max-width: none; flex: 1 1 0; }
@media (min-width: 1100px) { ${R} .b7-board { display: grid; grid-template-columns: minmax(186px, 1.04fr) minmax(180px, 1fr) minmax(190px, 1.07fr) minmax(190px, 1.07fr) minmax(160px, .92fr) minmax(158px, .9fr); } }   /* as wide as the line on its cards: what it waits for, in one row (waits.js ROW) */
${R} .b7-col-h { display: grid; gap: 2px; height: auto; padding: 12px 12px 4px 16px; }
${R} .b7-col-t { display: flex; align-items: center; gap: 8px; }
${R} .b7-col-t h3 { margin: 0; font: 700 var(--t2)/1.2 var(--display); letter-spacing: -.01em; color: var(--ink); }
${R} .b7-col-t .n { font: 600 var(--t2) var(--sans); color: var(--muted); }
${R} .b7-col-s { margin: 0; font-size: var(--t1); line-height: 1.35; color: var(--muted); }
${R} .b7-cards { gap: 8px; padding: 4px 8px 12px; }  /* 4px: the first card's own top edge shows under the column's name */

${R} .b7-card { grid-template-columns: minmax(0, 1fr); gap: 8px; padding: 12px; }
${R} .b7-ctop { display: flex; gap: 8px; align-items: flex-start; min-width: 0; }
${R} .b7-ctop .b7-thumb { width: 44px; height: 55px; aspect-ratio: auto; flex: none; border-radius: var(--r2); background: var(--bg-sunk); box-shadow: inset 0 0 0 1px var(--line); }
${R} .b7-ctop .b7-thumb .pr-art { font-size: var(--t1); padding: 4px; line-height: 1.1; }
${R} .b7-ctop .b7-thumb.none .ic { width: 18px; height: 18px; color: var(--muted); }
${R} .b7-cid { display: grid; gap: 2px; min-width: 0; padding-top: 2px; }
${R} .b7-tyl { display: inline-flex; align-items: center; gap: 8px; font-size: var(--t1); color: var(--ink); white-space: nowrap; }
${R} .b7-tyl b { font-weight: 700; }
${R} .b7-tyl .num { color: var(--muted); }
/* a platform wears its logo, as in every table; work with no platform (organic, one-off) keeps a dot */
${R} .b7-tym { flex: none; width: 16px; height: 16px; }
${R} .b7-tyd { width: 8px; height: 8px; border-radius: 50%; background: var(--ty); flex: none; }
${R} .b7-cid .b7-bn { font-size: var(--t1); color: var(--muted); overflow: hidden; text-overflow: ellipsis; }
${R} .b7-card .b7-title { padding-right: 0; }
${R} .b7-goes { align-items: center; gap: 4px; min-width: 0; font-size: var(--t1); color: var(--ink-2); }
${R} .b7-goes .ic { width: 13px; height: 13px; flex: none; color: var(--muted); }
${R} .b7-goes { overflow: hidden; text-overflow: ellipsis; display: block; }
${R} .b7-goes .ic { vertical-align: -2px; margin-right: 4px; }
${R} .b7-goes .ic { display: inline-block; }
${R} .b7-ans .b7-who { display: inline; }
${R} .b7-tyl { min-width: 0; flex-wrap: wrap; row-gap: 0; }  /* no room for both: the number goes under the name, never cut */
${R} .b7-cid .b7-bn { white-space: normal; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; line-height: 1.3; max-width: none; }
${R} .b7-cnum { display: none; font-size: var(--t1); line-height: 1.3; color: var(--muted); }
/* six columns: type, brand and number each take a line beside the picture, so nothing is cut */
@media (min-width: 1100px) {
  ${R} .b7-ctop .b7-thumb { width: 40px; height: 50px; } ${R} .b7-ctop { gap: 8px; } ${R} .b7-cid { gap: 1px; padding-top: 0; }

  ${R} .b7-cid .b7-bn { -webkit-line-clamp: 1; font-size: var(--t1); } }
${R} .b7-card .b7-meta { gap: 8px; }
${R} .b7-card .b7-meta > .b7-person { color: var(--ink-2); font-weight: 500; margin-left: 0; }

${R} .b7-do { width: 100%; }
${R} .b7-more { top: 8px; right: 8px; }

/* the question a Ready card asks (board7.js askReady): the kit's own fields, and the picker under the same label */
${R} .b7-ask { display: grid; gap: 12px; }
${R} .b7-askl { font-size: var(--t1); font-weight: 600; color: var(--ink-2); }


/* a tablet: three columns and a peek of the next, so the edge fade lies over the peek, never over a card's words */
@media (max-width: 1099px) and (min-width: 768px) { ${R} .b7-col { flex: 0 0 calc((100% - 30px) / 3.3); } }
@media (max-width: 767px) {




  ${R} .b7-board { scroll-snap-type: x mandatory; gap: 16px; margin: 0 calc(var(--sp-4) * -1); padding: 0 var(--sp-4) 12px; scroll-padding: 0 var(--sp-4); }
  ${R} .b7-board.fade-l, ${R} .b7-board.fade-r, ${R} .b7-board.fade-l.fade-r { -webkit-mask-image: none; mask-image: none; }
  ${R} .b7-col { flex: 0 0 100%; scroll-snap-align: start; }  /* one whole column at a time: the dropdown above says what is next, so no cut words at the edge */
  ${R} .b7-col-h { padding-top: 16px; }
  ${R} .b7-card { padding: 16px; }
  ${R} .b7-ctop .b7-thumb { width: 52px; height: 65px; }

  ${R} .b7-more { opacity: 1; }

}

/* ---------- round 2 (Dec 19 review): the picture is the card, two control rows, Ready's two slots, depth in dark ---------- */
${R} { --b7-colbg: var(--bg-sunk); --b7-cardbg: var(--surface); }
@media (prefers-color-scheme: dark) { :root[data-look="v7"]:not([data-theme="light"]) { --b7-colbg: var(--surface-b); --b7-cardbg: var(--surface-2); } }
:root[data-look="v7"][data-theme="dark"] { --b7-colbg: var(--surface-b); --b7-cardbg: var(--surface-2); }

${R} .b7-card { background: var(--b7-cardbg); box-shadow: inset 0 1px 0 var(--hi), 0 0 0 1px var(--line), 0 1px 2px rgba(0,0,0,.06), 0 6px 16px -10px rgba(0,0,0,.18); }
${R} .b7-hero { margin: -8px -8px 0; }
${R} .b7-hero .b7-thumb { width: 100%; aspect-ratio: 1; }
${R} .b7-hero .b7-thumb .pr-art { font-size: var(--t2); padding: 12px; }
${R} .b7-ctop { padding-right: 32px; }
${R} .b7-card.pic .b7-ctop { padding-right: 0; }
@media (hover: hover) and (min-width: 768px) { ${R} .b7-ctop { padding-right: 0; } }  /* the ... button lies over the corner only under the pointer, so the card number keeps its room */
${R} .b7-card .b7-more { width: var(--ctl-sm); height: var(--ctl-sm); color: var(--ink-2); }
${R} .b7-col-h .b7-add { border-radius: var(--r2); color: var(--ink-2); }
${R} .b7-col-h .b7-add:hover { background: var(--surface); }
/* the place wraps to two lines, never cut */
${R} .b7-goes { white-space: normal; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; line-height: 1.35; }
/* Ready: the two things it still needs are the kit's in-card button, one line each; a set one is the same button with its check */

${R} .b7-slot { width: 100%; justify-content: flex-start; }
${R} span.b7-slot { cursor: default; }
/* colors keep their owners: "With the client" is plain ink; Today is solid ink in both modes */
/* what the card waits for, one line; a stuck one only in ink (DESIGN: late is the only red on a card) */
${R} .b7-wait { margin: 0; font-size: var(--t1); line-height: 1.35; letter-spacing: -.01em; color: var(--ink-2); text-wrap: pretty; }
${R} .b7-wait.stuck { color: var(--ink); font-weight: 600; }
${R} .b7-row .t > .b7-wait { color: var(--ink-2); } ${R} .b7-row .t > .b7-wait.stuck { color: var(--ink); }
${R} .b7-flag.quiet { color: var(--ink-2); font-weight: 500; }
${R} .b7-flag.quiet .ic { color: var(--muted); }
@media (min-width: 1100px) { ${R} .b7-hero { margin: -4px -4px 0; } }
@media (min-width: 1100px) {

  ${R} .b7-tyl .num { display: inline; } ${R} .b7-cnum { display: none; }
  ${R} .b7-card.pic .b7-cid { gap: 1px; } }
@media (max-width: 767px) {
  ${R} .b7 { padding-bottom: calc(108px + env(safe-area-inset-bottom)); }
}

/* ---------- round 3 (Dec 19 review): the work in flight gets the width, done work reads as rows ---------- */

${R} .b7-col-t { min-height: 32px; }
/* card titles in the display face, a clear step above the small lines */
${R} .b7-card .b7-title { font: 600 var(--t2)/20px var(--display); letter-spacing: -.01em; }
/* the answer line's parts are buttons that look like the words */
${R} .b7-ansb { padding: 0; border: 0; background: none; font: inherit; font-weight: 600; color: var(--ink); cursor: pointer; text-decoration: underline; text-decoration-color: color-mix(in oklab, currentColor 30%, transparent); text-underline-offset: 3px; text-decoration-thickness: 1.5px; border-radius: var(--r3); }
${R} .b7-ansb:hover { text-decoration-color: currentColor; }
${R} .b7-ansb { position: relative; } ${R} .b7-ansb::after { content: ''; position: absolute; inset: -12px -6px; }  /* a finger's size, in a line of text */
/* a name in the sentence opens that person's cards: quieter than the number, and full ink while it is on */
${R} .b7-ansn { font-weight: 500; color: inherit; } ${R} .b7-ansn::after { inset: -4px -3px; }
${R} .b7-ansn:hover { color: var(--ink); } ${R} .b7-ansn[aria-pressed="true"] { font-weight: 700; color: var(--ink); text-decoration-color: currentColor; }
/* words beside the small marks */
${R} .b7-notes { font-size: var(--t1); color: var(--ink-2); }
${R} .b7-notes.b7-rev { color: var(--ink); font-weight: 600; }
${R} .b7-notes .c4-pri { margin-right: 2px; }
/* round 4: names never cut, the full read, quiet depth */
${R} .b7-card .b7-meta { flex-wrap: wrap; row-gap: 8px; }
${R} .b7-card .b7-meta > .b7-person, ${R} .b7-person { max-width: none; overflow: visible; text-overflow: clip; white-space: nowrap; flex: none; }
${R} .b7-col { background: var(--b7-colbg); box-shadow: var(--sh-sunk); }
${R} .b7-col-h { position: sticky; top: 0; z-index: 2; background: var(--b7-colbg); border-radius: var(--r1) var(--r1) 0 0; }
${R} .b7-col-h .b7-add { width: var(--ctl-md); height: var(--ctl-md); }
@media (max-width: 767px) {


}
/* round 5 (Cole's audit): a day and a place as real buttons, nested corners, a dense Brief. 2027-01-01: the picture fills
   its frame from the top, where an ad says its line, on the 8px corner; no well around it */
${R} .b7-col { border-radius: var(--r1); }
${R} .b7-card { border-radius: var(--r2); }
${R} .b7-hero .b7-thumb { border-radius: var(--r2); box-shadow: 0 0 0 1px var(--line); }
${R} .b7-hero .b7-thumb img { position: absolute; inset: 0; }
${R} .b7-card .b7-more { border-radius: var(--pill); background: var(--surface); box-shadow: 0 0 0 1px var(--line), 0 1px 3px rgba(0,0,0,.12); z-index: 3; }
${R} .b7-col-h .b7-add { position: absolute; top: 6px; right: 8px; }
${R} .b7-col[data-col="brief"] .b7-cards { gap: 8px; }
${R} .b7-col[data-col="brief"] .b7-card { gap: 4px; padding: 12px 12px; }
${R} .b7-col[data-col="brief"] .b7-card .b7-title { font-size: var(--t2); line-height: 19px; }
${R} .b7-col[data-col="brief"] .b7-card .b7-meta { margin-top: 2px; }
${R} .b7-slots { display: grid; grid-template-columns: minmax(0, 1fr); gap: 8px; container-type: inline-size; }
/* a narrow column (six on a small laptop) gives up the icon, never the words */
@container (max-width: 132px) { ${R} .b7-slot { justify-content: center; padding: 0 4px; } ${R} .b7-slot .ic { display: none; } }
${R} .b7-card .b7-title { display: block; -webkit-line-clamp: unset; overflow: visible; }
@media (max-width: 767px) {
  ${R} .b7-col { border-radius: var(--r1); }
  ${R} .b7-card { border-radius: var(--r2); }
  /* a phone card: a small picture in an ad's own 4:5 beside the words, so two or three cards fit on a screen */
  ${R} .b7-card.pic { grid-template-columns: 84px minmax(0, 1fr); grid-template-rows: auto auto auto 1fr; column-gap: 12px; }   /* the last row beside the picture takes what the picture is taller by, so the words stand close */
  ${R} .b7-card.pic > * { grid-column: 1 / -1; }
  ${R} .b7-card.pic > .b7-more { grid-column: auto; }  /* measured from the card, so it sits in the same corner with or without a picture */
  ${R} .b7-card.pic > .b7-hero { grid-column: 1; margin: 0; align-self: start; }
  ${R} .b7-card.pic > .b7-ctop { grid-column: 2; grid-row: 1; padding-right: 40px; }
  ${R} .b7-card.pic > .b7-title { grid-column: 2; grid-row: 2; align-self: start; }
  ${R} .b7-card.pic .b7-hero .b7-thumb { width: 84px; aspect-ratio: 4 / 5; }
  ${R} .b7-card.pic .b7-hero .pr-art { font-size: var(--t1); padding: 8px; }
  ${R} .b7-card .b7-more { width: var(--hit); height: var(--hit); top: 4px; right: 4px; background: transparent; box-shadow: none; }
  /* the column dropdown already names the column and its count, so the head block goes; the Day and Place buttons sit beside the picture */
  ${R} .b7-col-h { display: none; }
  ${R} .b7-col { padding-top: 12px; }
  ${R} .b7-card.pic > .b7-wait { grid-column: 2; grid-row: 3; }
  ${R} .b7-card.pic > .b7-slots { grid-column: 2; grid-row: 4; align-self: start; }
  ${R} .b7-card.pic > .b7-hero { grid-row: 1 / span 4; }
}
@media (max-width: 359px) {
  ${R} .b7-card.pic { grid-template-columns: 60px minmax(0, 1fr); column-gap: 8px; } ${R} .b7-card.pic .b7-hero .b7-thumb { width: 60px; }
}
`;
