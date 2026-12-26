/* Creative > Production in the new look: its own stylesheet (added by board7.js only when look.js isV7, so the old
   look never loads a rule of it). Every rule sits under :root[data-look="v7"] and the page's own .b7 / .b7p / .b7n
   roots. Tokens only (tokens.css); the status dots reuse the meaning colors. Benchmarks: Asana and ClickUp boards,
   calm columns with counts, compact cards, a side panel for the card. */
const R = ':root[data-look="v7"]';
export const BOARD7_CSS = `
${R} .b7 { --b7-col: 288px; display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--sp-4); grid-column: 1 / -1; width: 100%; min-width: 0; }
${R} .b7 .sp { flex: 1; }
${R} .b7-dot { width: 8px; height: 8px; border-radius: 50%; flex: none; background: var(--faint); }
${R} .b7-dot.making { background: var(--slate); }
${R} .b7-dot.review { background: var(--warn-dot); }
${R} .b7-dot.ready, ${R} .b7-dot.scheduled { background: var(--good); }
${R} .b7-dot.live { background: var(--good); }
${R} .b7-dot.delivered { background: var(--muted); }

/* ---------- the bar: views, filters, New card ---------- */
/* one row: the view switch left, the filter chips, then the week's count beside New card (audit 2026-12-06) */
${R} .b7-end { display: inline-flex; align-items: center; gap: var(--sp-3); margin-left: auto; }
${R} .b7-bar .b7-chips { flex-wrap: nowrap; }
${R} .b7-bar .b7-brandsel { min-width: 170px; }
${R} .b7-bar .b7-brandsel .l7-dd { width: auto; min-width: 170px; }
/* a person on a card is their first name in neutral ink (DESIGN 5g: no initials avatars) */
${R} .b7-person { flex: none; font-size: var(--fs-12); color: var(--ink-2); font-weight: 500; white-space: nowrap; max-width: 12ch; overflow: hidden; text-overflow: ellipsis; }
/* number, type, notes, the date and the owner: whole words only; when they do not fit, the date and owner wrap to a
   second line instead of cutting the type to "S..." (audit 2026-12-06) */
${R} .b7-card .b7-meta { flex-wrap: wrap; row-gap: 4px; }
${R} .b7-card .b7-meta > span { flex: none; white-space: nowrap; }
${R} .b7-card .b7-meta > .b7-bn { flex: 0 1 auto; min-width: 0; overflow: hidden; text-overflow: ellipsis; }
${R} .b7-card .b7-meta > .sp { flex: 1 0 0; min-width: 0; }
${R} .b7-card .b7-meta > .b7-person { margin-left: 4px; }
${R} .b7-person.none { color: var(--muted); font-weight: 400; }
/* the board scrolls sideways when the columns do not fit: an edge fade says more is there */
${R} .b7-board.fade-r { -webkit-mask-image: linear-gradient(90deg, #000 calc(100% - 56px), transparent); mask-image: linear-gradient(90deg, #000 calc(100% - 56px), transparent); }
${R} .b7-board.fade-l { -webkit-mask-image: linear-gradient(90deg, transparent, #000 56px); mask-image: linear-gradient(90deg, transparent, #000 56px); }
${R} .b7-board.fade-l.fade-r { -webkit-mask-image: linear-gradient(90deg, transparent, #000 56px, #000 calc(100% - 56px), transparent); mask-image: linear-gradient(90deg, transparent, #000 56px, #000 calc(100% - 56px), transparent); }
${R} .b7-bar { display: flex; flex-wrap: wrap; align-items: center; gap: var(--sp-2) var(--sp-3); }
${R} .b7-views { display: inline-flex; padding: 3px; gap: 2px; border-radius: 10px; background: var(--bg-sunk); box-shadow: inset 0 0 0 1px var(--line); }
${R} .b7-views button { display: inline-flex; align-items: center; gap: 6px; height: 30px; padding: 0 12px; border: 0; border-radius: 8px; background: transparent; color: var(--ink-2); font: inherit; font-size: var(--fs-13); font-weight: 500; cursor: pointer; transition: background-color 140ms ease, color 140ms ease, transform 140ms var(--ease-out); }
${R} .b7-views button .ic { width: 15px; height: 15px; }
${R} .b7-views button[aria-pressed="true"] { background: var(--surface); color: var(--ink); font-weight: 600; box-shadow: 0 0 0 1px var(--line), 0 1px 2px rgba(0,0,0,.06); }
${R} .b7-views button:active { transform: scale(.97); }
@media (hover: hover) { ${R} .b7-views button[aria-pressed="false"]:hover { color: var(--ink); } }
@media (max-width: 400px) { ${R} .b7-views { display: flex; max-width: 100%; } ${R} .b7-views button { flex: 1 1 0; min-width: 0; justify-content: center; padding: 0 6px; } ${R} .b7-views button .ic { display: none; } }
${R} .b7-chips { display: flex; flex-wrap: wrap; gap: 6px; }
${R} .b7-brands { flex-basis: 100%; }
${R} .b7-bn { font-weight: 600; color: var(--ink); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 12em; }
${R} a.b7-every { text-decoration: none; }
${R} .b7-chip { display: inline-flex; align-items: center; gap: 6px; height: 30px; padding: 0 11px; border: 0; border-radius: var(--r-pill); background: var(--surface); color: var(--ink-2); font: inherit; font-size: var(--fs-12); font-weight: 500; cursor: pointer; box-shadow: inset 0 0 0 1px var(--line-strong); transition: background-color 140ms ease, transform 140ms var(--ease-out); }
${R} .b7-chip b { font-weight: 600; color: var(--ink); font-variant-numeric: tabular-nums; }
${R} .b7-chip.bad b { color: var(--bad); }
${R} .b7-chip.warn b { color: var(--warn); }
${R} .b7-chip .ic { width: 14px; height: 14px; }
/* the selected chip is the kit's chip (Library, What works): one style for the same control, ink fill, never ember */
${R} .b7-chip[aria-pressed="true"] { background: var(--act-bg); color: var(--act-ink); box-shadow: inset 0 0 0 1px var(--act-bg); }
${R} .b7-chip[aria-pressed="true"] b { color: inherit; }
${R} .b7-chip:active { transform: scale(.97); }
@media (hover: hover) { ${R} .b7-chip[aria-pressed="false"]:hover { background: var(--surface-2); } }
/* the page's question and its answer line; "This week 3 of 4 ready" leads the answer */
${R} .b7-head { display: grid; gap: 4px; min-width: 0; }
${R} .b7-head .l7-ask { margin: 0; }
${R} .b7-place { display: flex; align-items: center; flex-wrap: wrap; gap: 6px 8px; font-size: var(--fs-13); color: var(--muted); }
${R} .b7-place .area { display: inline-flex; align-items: center; gap: 6px; }
${R} .b7-place .area .ic { width: 14px; height: 14px; }
${R} .b7-place .sep { color: var(--muted); }
${R} .b7-place b { font-weight: 600; color: var(--ink); }
${R} .b7-place .b7-quiet { font-weight: 400; color: var(--muted); }
${R} .b7-siblings { display: inline-flex; gap: 4px; margin-left: 6px; }
${R} .b7-siblings a { padding: 3px 9px; border-radius: var(--r-pill); color: var(--ink-2); text-decoration: none; box-shadow: inset 0 0 0 1px var(--line); }
${R} .b7-siblings a:focus-visible { outline: 2px solid var(--ember-500); outline-offset: 1px; }
@media (hover: hover) { ${R} .b7-siblings a:hover { background: var(--surface-2); color: var(--ink); } }
${R} .b7-ans { margin: 0; font-size: var(--fs-14); line-height: 1.45; color: var(--ink-2); text-wrap: pretty; }
${R} .b7-ans .b7-sig { color: var(--ink); font-weight: 600; }
${R} .b7-ans .b7-sig b { font-weight: 700; color: var(--ink); }
${R} .b7-ans b.late { color: var(--bad); font-weight: 600; }

/* ---------- Board ---------- */
${R} .b7-board { display: flex; gap: 10px; overflow-x: auto; overscroll-behavior-x: contain; padding-bottom: 12px; scroll-snap-type: x proximity; scrollbar-width: thin; scrollbar-color: var(--line-strong) transparent; align-items: flex-start; }
${R} .b7-col { flex: 1 1 0; min-width: 164px; max-width: 340px; display: flex; flex-direction: column; max-height: calc(100dvh - 230px); border-radius: 14px; background: var(--bg-sunk); scroll-snap-align: start; transition: box-shadow 140ms ease, background-color 140ms ease; }
${R} .b7-col.drop { background: var(--selected); box-shadow: inset 0 0 0 2px var(--ember-500); }
${R} .b7-col-h { display: flex; align-items: center; gap: 8px; height: 44px; padding: 4px 10px 0 14px; font-size: var(--fs-13); font-weight: 600; color: var(--ink); }
${R} .b7-col-h .n { color: var(--muted); font-weight: 500; font-variant-numeric: tabular-nums; }
${R} .b7-col-h .b7-add { margin-left: auto; }
${R} .b7-notes { display: inline-flex; align-items: center; gap: 3px; }
${R} .b7-notes .ic { width: 12px; height: 12px; }
${R} .b7-cards { display: flex; flex-direction: column; gap: 8px; padding: 2px 8px 10px; overflow-y: auto; overscroll-behavior-y: contain; min-height: 56px; scrollbar-width: thin; }
${R} .b7-none { padding: 14px 8px; border-radius: 10px; font-size: var(--fs-12); color: var(--muted); text-align: center; box-shadow: inset 0 0 0 1px var(--line); }
${R} .b7-icon { display: inline-grid; place-items: center; width: 26px; height: 26px; padding: 0; border: 0; border-radius: 7px; background: transparent; color: var(--muted); cursor: pointer; flex: none; transition: background-color 120ms ease, color 120ms ease; }
${R} .b7-icon .ic { width: 16px; height: 16px; }
@media (hover: hover) { ${R} .b7-icon:hover { background: var(--surface-3); color: var(--ink); } }
${R} .b7-icon:focus-visible { outline: 2px solid var(--ember-500); outline-offset: 1px; }

${R} .b7-card { position: relative; display: grid; gap: 8px; padding: 10px 11px; border-radius: 10px; background: var(--surface); box-shadow: 0 0 0 1px var(--line), 0 1px 2px rgba(0,0,0,.05); color: var(--ink); cursor: default; text-align: left; transition: box-shadow 140ms ease, transform 140ms var(--ease-out), opacity 140ms ease; }
${R} .b7-card:focus-visible { outline: 2px solid var(--ember-500); outline-offset: 2px; }
@media (hover: hover) { ${R} .b7-card:hover { box-shadow: 0 0 0 1px var(--line-strong), 0 4px 12px rgba(0,0,0,.07); } }
${R} .b7-card.moving { box-shadow: 0 0 0 1px var(--ember-500), 0 4px 12px rgba(0,0,0,.07); }
${R} .b7.dragon .b7-card { cursor: grabbing; }
/* ---------- the drag (drag7.js, 2026-12-07): lift, follow, gap, settle. Crisp: no bounce, 180 ms settle ---------- */
${R} .b7-board.can-drag .b7-card { cursor: grab; -webkit-user-select: none; user-select: none; -webkit-touch-callout: none; }
${R} .b7-board.can-drag .b7-card:active { transform: scale(.985); }
${R} .b7-card.pressing { transform: scale(.97); box-shadow: 0 0 0 1px var(--ember-500), 0 6px 16px rgba(0,0,0,.10); transition: transform 320ms linear, box-shadow 140ms ease; }
${R} .b7-card.lifted { display: none; }
${R} .b7-card.landing { visibility: hidden; }
${R} .b7-card.b7-ghost { position: fixed; z-index: 2000; margin: 0; pointer-events: none; cursor: grabbing; transform-origin: 50% 40%; will-change: transform;
  box-shadow: 0 0 0 1px var(--line-strong), 0 18px 38px -8px rgba(30,16,6,.30), 0 6px 14px rgba(30,16,6,.12); }
${R} .b7-card.b7-ghost .b7-more { opacity: 0; }
${R} .b7-card.b7-ghost.settling { box-shadow: 0 0 0 1px var(--line), 0 1px 2px rgba(0,0,0,.05); }
${R} .b7-gap { flex: none; border-radius: 10px; background: color-mix(in oklab, var(--ember-500) 10%, transparent); box-shadow: inset 0 0 0 1.5px color-mix(in oklab, var(--ember-500) 55%, transparent); }
${R} .b7-col.from:not(.drop) .b7-gap { background: transparent; box-shadow: inset 0 0 0 1.5px var(--line-strong); }
${R} .b7-board.dragon { scroll-snap-type: none; }
${R} .b7-board.dragon .b7-col { transition: box-shadow 120ms ease, background-color 120ms ease, opacity 120ms ease; }
${R} .b7-col.nodrop { opacity: .6; }
${R} .b7-why { margin: 0 8px 6px; padding: 6px 8px; border-radius: 8px; font-size: var(--fs-12); color: var(--ink-2); background: var(--surface); box-shadow: 0 0 0 1px var(--line); }
${R}.b7-dragging, ${R}.b7-dragging * { cursor: grabbing !important; }
@media (prefers-reduced-motion: reduce) { ${R} .b7-card.pressing { transition: box-shadow 140ms ease; transform: none; } }
${R} .b7-thumb { position: relative; aspect-ratio: 16 / 9; border-radius: 6px; overflow: hidden; background: var(--surface-3); display: grid; place-items: center; color: var(--muted); }
${R} .b7-thumb img { width: 100%; height: 100%; object-fit: cover; display: block; -webkit-user-drag: none; user-select: none; }
${R} .b7-thumb .ic { width: 20px; height: 20px; }
${R} .b7-thumb .pr-art { padding: 8% 9%; color: #fff; font-weight: 700; font-size: var(--fs-12); line-height: 1.15; align-self: end; justify-self: start; }
${R} .b7-thumb .pr-play { position: absolute; left: 6px; bottom: 6px; width: 20px; height: 20px; border-radius: 50%; background: rgba(22,19,15,.72); color: #fff; display: grid; place-items: center; }
${R} .b7-thumb .pr-play .ic { width: 11px; height: 11px; }
${R} .b7-title { font-size: 13.5px; font-weight: 600; line-height: 1.35; overflow-wrap: anywhere; display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; padding-right: 22px; }
${R} .b7-meta { display: flex; align-items: center; gap: 6px; min-width: 0; font-size: var(--fs-12); color: var(--muted); }
${R} .b7-meta .num { font-variant-numeric: tabular-nums; }
${R} .b7-flag { display: inline-flex; align-items: center; gap: 4px; font-size: 12px; color: var(--warn); font-weight: 600; }
${R} .b7-flag .ic { width: 12px; height: 12px; }
${R} .b7-more { position: absolute; top: 6px; right: 6px; opacity: 0; }
${R} .b7-card:focus-within .b7-more, ${R} .b7-more[aria-expanded="true"] { opacity: 1; }
@media (hover: hover) { ${R} .b7-card:hover .b7-more { opacity: 1; } }
@media (hover: none) { ${R} .b7-more { opacity: 1; } }

${R} .b7-due { display: inline-flex; align-items: center; gap: 4px; height: 20px; padding: 0 7px; border-radius: 6px; font-size: 12px; font-weight: 500; white-space: nowrap; background: var(--surface-3); color: var(--ink-2); font-variant-numeric: tabular-nums; }
${R} .b7-due .ic { width: 12px; height: 12px; }
${R} .b7-due.bad { background: var(--bad-bg); color: var(--bad); font-weight: 600; }
${R} .b7-due.warn { background: var(--warn-bg); color: var(--warn); font-weight: 600; }
${R} .b7-due.done { background: transparent; color: var(--muted); padding: 0; }
${R} .b7 .ava, ${R} .b7p .ava { box-shadow: 0 0 0 2px var(--surface); }
${R} .b7-nobody { display: inline-grid; place-items: center; width: 22px; height: 22px; border-radius: 50%; color: var(--faint); box-shadow: inset 0 0 0 1px var(--line-strong); flex: none; }
${R} .b7-nobody .ic { width: 12px; height: 12px; }

/* ---------- List ---------- */
${R} .b7-list { display: grid; gap: 18px; }
${R} .b7-group-h { display: flex; align-items: center; gap: 8px; padding: 0 4px 6px; font-size: var(--fs-13); font-weight: 600; }
${R} .b7-group-h .n { color: var(--muted); font-weight: 500; }
${R} .b7-rows { border-radius: 12px; background: var(--surface); box-shadow: 0 0 0 1px var(--line); overflow: hidden; }
${R} .b7-lhead, ${R} .b7-row { display: grid; grid-template-columns: 44px minmax(0, 1fr) 112px 160px 108px 140px 34px; align-items: center; gap: 12px; padding: 0 10px 0 12px; }
${R} .b7-lhead { height: 34px; font-size: 12px; color: var(--muted); font-weight: 500; box-shadow: inset 0 -1px 0 var(--line); }
${R} .b7-row { min-height: 52px; cursor: pointer; box-shadow: inset 0 -1px 0 var(--line); transition: background-color 120ms ease; }
${R} .b7-row:last-child { box-shadow: none; }
@media (hover: hover) { ${R} .b7-row:hover { background: var(--row-hover); } }
${R} .b7-row:focus-visible { outline: 2px solid var(--ember-500); outline-offset: -2px; }
${R} .b7-row .b7-thumb { width: 44px; aspect-ratio: 1; border-radius: 6px; }
${R} .b7-row .b7-thumb .pr-art, ${R} .b7-row .b7-thumb .pr-play { display: none; }
${R} .b7-row .t { min-width: 0; display: grid; gap: 1px; }
${R} .b7-row .t b { font-size: 13.5px; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
${R} .b7-row .t span { font-size: var(--fs-12); color: var(--muted); }
${R} .b7-status { display: inline-flex; align-items: center; gap: 6px; font-size: var(--fs-12); font-weight: 500; color: var(--ink-2); white-space: nowrap; }
${R} .b7-who { display: inline-flex; align-items: center; gap: 8px; min-width: 0; font-size: var(--fs-13); color: var(--ink-2); }
${R} .b7-who span { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
${R} .b7-brand { font-size: var(--fs-12); color: var(--muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
${R} .b7-empty-row { padding: 14px 16px; font-size: var(--fs-12); color: var(--muted); }

/* ---------- Calendar ---------- */
${R} .b7-cal { display: grid; gap: 10px; }
${R} .b7-cal-h { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
${R} .b7-cal-h h3 { font-size: var(--fs-16); font-weight: 600; margin: 0 6px 0 2px; min-width: 9.5em; }
${R} .b7-grid { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); border-radius: 12px; overflow: hidden; background: var(--line); gap: 1px; box-shadow: 0 0 0 1px var(--line); }
${R} .b7-dow { padding: 8px 10px; background: var(--surface); font-size: 12px; font-weight: 500; color: var(--muted); }
${R} .b7-day { min-height: 116px; padding: 6px 6px 8px; background: var(--surface); display: flex; flex-direction: column; gap: 4px; min-width: 0; }
${R} .b7-day.out { background: var(--surface-2); }
${R} .b7-day.out .d { color: var(--muted); }
${R} .b7-day .d { align-self: flex-start; display: inline-grid; place-items: center; min-width: 24px; height: 24px; padding: 0 4px; border-radius: 12px; font-size: var(--fs-12); font-weight: 500; color: var(--ink-2); font-variant-numeric: tabular-nums; }
${R} .b7-day.today .d { background: var(--brand); color: var(--on-brand); font-weight: 600; }
${R} .b7-ev { display: flex; align-items: center; gap: 6px; width: 100%; min-width: 0; height: 24px; padding: 0 7px; border: 0; border-radius: 6px; background: var(--surface-3); color: var(--ink); font: inherit; font-size: 12px; text-align: left; cursor: pointer; transition: background-color 120ms ease; }
${R} .b7-ev span { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
${R} .b7-ev .num { color: var(--muted); flex: none; font-variant-numeric: tabular-nums; }
${R} .b7-ev.late { background: var(--bad-bg); }
@media (hover: hover) { ${R} .b7-ev:hover { background: var(--line-strong); } }
${R} .b7-ev:focus-visible { outline: 2px solid var(--ember-500); outline-offset: 1px; }
${R} .b7-more-ev { border: 0; background: none; padding: 2px 7px; font: inherit; font-size: 12px; color: var(--muted); text-align: left; cursor: pointer; }
${R} .b7-tray { display: grid; gap: 6px; }
${R} .b7-tray h4 { margin: 4px 2px 0; font-size: var(--fs-12); font-weight: 500; color: var(--muted); }
${R} .b7-tray .evs { display: flex; flex-wrap: wrap; gap: 6px; }
${R} .b7-tray .b7-ev { width: auto; max-width: 280px; }
${R} .b7-tray.old h4 { color: var(--warn); font-weight: 600; }

/* ---------- the menu (Move to) ---------- */
${R} .b7-menu { display: grid; padding: 4px; min-width: 200px; }
${R} .b7-menu .cap { padding: 6px 10px 4px; font-size: 12px; color: var(--muted); font-weight: 500; }
${R} .b7-menu button { display: flex; align-items: center; gap: 8px; height: 32px; padding: 0 10px; border: 0; border-radius: 7px; background: none; color: var(--ink); font: inherit; font-size: var(--fs-13); text-align: left; cursor: pointer; }
${R} .b7-menu button[aria-disabled="true"] { color: var(--muted); cursor: default; }
${R} .b7-menu button .ic { width: 14px; height: 14px; margin-left: auto; color: var(--brand); }
${R} .b7-menu button:focus-visible, ${R} .b7-menu button:not([aria-disabled="true"]):hover { background: var(--surface-3); outline: none; }

/* ---------- the card panel (the kit drawer: page stays live behind it) ---------- */
${R} .b7p { display: grid; gap: 22px; min-width: 0; padding-bottom: 24px; }
${R} .b7p-acts { position: sticky; top: calc(var(--sp-4) * -1); z-index: 2; display: flex; flex-wrap: wrap; align-items: center; gap: 8px; margin: calc(var(--sp-4) * -1) calc(var(--sp-4) * -1) 0; padding: 10px var(--sp-4); background: var(--surface); box-shadow: inset 0 -1px 0 var(--line); }
${R} .b7p-move { display: inline-flex; align-items: center; gap: 8px; height: 32px; padding: 0 10px 0 12px; border: 0; border-radius: 8px; background: var(--surface); color: var(--ink); font: inherit; font-size: var(--fs-13); font-weight: 600; cursor: pointer; box-shadow: inset 0 0 0 1px var(--line-strong); transition: transform 140ms var(--ease-out), background-color 140ms ease; }
${R} .b7p-move .ic { width: 14px; height: 14px; color: var(--muted); }
${R} .b7p-move:active { transform: scale(.97); }
${R} .b7p-move[aria-disabled="true"] { cursor: default; }
@media (hover: hover) { ${R} .b7p-move:not([aria-disabled="true"]):hover { background: var(--surface-2); } }
${R} .b7p-head { display: grid; gap: 6px; }
${R} .b7p-crumb { display: flex; align-items: center; gap: 8px; font-size: var(--fs-12); color: var(--muted); }
${R} .b7p-title { width: 100%; margin: 0; padding: 4px 6px; margin-left: -6px; border: 0; border-radius: 8px; background: transparent; color: var(--ink); font: inherit; font-family: var(--display); font-size: 22px; line-height: 1.25; font-weight: 600; letter-spacing: -0.01em; resize: none; overflow: hidden; display: block; height: auto; min-height: 0; }
${R} .b7p-title:hover { background: var(--surface-2); }
${R} .b7p-title:focus { outline: none; background: var(--surface); box-shadow: inset 0 0 0 1px var(--line-strong), var(--focus); }
${R} .b7p-fields { display: grid; grid-template-columns: 118px minmax(0, 1fr); gap: 2px 12px; align-items: center; margin: 0; }
${R} .b7p-fields dt { display: flex; align-items: center; gap: 8px; height: 36px; font-size: var(--fs-13); color: var(--muted); }
${R} .b7p-fields dt .ic { width: 15px; height: 15px; color: var(--faint); }
${R} .b7p-fields dd { margin: 0; min-width: 0; display: flex; align-items: center; gap: 8px; min-height: 36px; font-size: var(--fs-13); }
${R} .b7p-fields .sel { min-width: 180px; max-width: 100%; }
${R} .b7p-date { height: 32px; padding: 0 10px; border: 0; border-radius: 8px; background: var(--surface); color: var(--ink); font: inherit; font-size: var(--fs-13); box-shadow: inset 0 0 0 1px var(--line-strong); color-scheme: light dark; }
${R} .b7p-date:focus-visible { outline: none; box-shadow: inset 0 0 0 1px var(--ember-500), var(--focus); }
${R} .b7p-fields .ro { color: var(--ink-2); }
${R} .b7p h3 { margin: 0 0 10px; font-size: var(--fs-14); font-weight: 600; display: flex; align-items: center; gap: 8px; }
${R} .b7p h3 .n { color: var(--muted); font-weight: 500; }
${R} .b7p-quiet { font-size: var(--fs-13); color: var(--muted); margin: 0; }
${R} .b7p-files { display: grid; grid-template-columns: repeat(auto-fill, minmax(116px, 1fr)); gap: 10px; }
${R} .b7p-file { display: grid; gap: 6px; padding: 0; border: 0; background: none; text-align: left; font: inherit; color: var(--ink); cursor: pointer; border-radius: 8px; }
${R} .b7p-file .b7-thumb { aspect-ratio: 4 / 5; border-radius: 8px; box-shadow: 0 0 0 1px var(--line); transition: box-shadow 140ms ease; }
${R} .b7p-file[aria-pressed="true"] .b7-thumb { box-shadow: 0 0 0 2px var(--ember-500); }
${R} .b7p-file .cap { display: grid; gap: 2px; font-size: var(--fs-12); color: var(--ink-2); min-width: 0; }
${R} .b7p-file .cap b { font-weight: 600; color: var(--ink); }
${R} .b7p-file:focus-visible { outline: 2px solid var(--ember-500); outline-offset: 2px; }
${R} .b7p-ad { margin-top: 12px; display: grid; gap: 10px; padding: 12px; border-radius: 12px; background: var(--surface-2); box-shadow: inset 0 0 0 1px var(--line); }
${R} .b7p-ad .row { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; font-size: var(--fs-13); }
${R} .b7p-ad textarea { width: 100%; }
${R} .b7p-brief { display: grid; grid-template-columns: 118px minmax(0, 1fr); gap: 8px 12px; margin: 0; font-size: var(--fs-13); line-height: 1.5; }
${R} .b7p-brief dt { color: var(--muted); }
${R} .b7p-brief dd { margin: 0; color: var(--ink); max-width: 68ch; }
${R} .b7p-links { display: flex; flex-wrap: wrap; gap: 8px; }
${R} .b7p-link { display: inline-flex; align-items: center; gap: 6px; height: 30px; padding: 0 11px; border-radius: 8px; font-size: var(--fs-13); color: var(--ink); text-decoration: none; box-shadow: inset 0 0 0 1px var(--line-strong); background: var(--surface); }
${R} .b7p-link .ic { width: 14px; height: 14px; color: var(--muted); }
@media (hover: hover) { ${R} .b7p-link:hover { background: var(--surface-2); } }
${R} .b7p-feed { display: grid; gap: 14px; }
${R} .b7p-c { display: grid; grid-template-columns: 28px minmax(0, 1fr); gap: 10px; }
${R} .b7p-c .h { display: flex; align-items: baseline; gap: 8px; flex-wrap: wrap; font-size: var(--fs-13); }
${R} .b7p-c .h b { font-weight: 600; }
${R} .b7p-c .h time { font-size: var(--fs-12); color: var(--muted); }
${R} .b7p-c p { margin: 3px 0 0; font-size: var(--fs-13); line-height: 1.5; color: var(--ink); overflow-wrap: anywhere; white-space: pre-wrap; }
${R} .b7p-c p .at { color: var(--brand-ink); font-weight: 600; }
${R} .b7p-c.sys p, ${R} .b7p-c.sys .h { color: var(--muted); }
${R} .b7p-c.sys .ava { opacity: .6; }
${R} .b7p-compose { position: relative; display: grid; gap: 8px; padding: 10px; border-radius: 12px; background: var(--surface); box-shadow: inset 0 0 0 1px var(--line-strong); }
${R} .b7p-compose:focus-within { box-shadow: inset 0 0 0 1px var(--ember-500), var(--focus); }
${R} .b7p-compose textarea { width: 100%; min-height: 64px; border: 0; padding: 2px; background: none; color: var(--ink); font: inherit; font-size: var(--fs-13); line-height: 1.5; resize: vertical; outline: none; }
${R} .b7p-compose .row { display: flex; align-items: center; gap: 8px; }
${R} .b7p-compose .hint { font-size: var(--fs-12); color: var(--ink-2); }
${R} .b7p-mention { position: absolute; left: 10px; bottom: calc(100% - 6px); z-index: 3; display: grid; padding: 4px; min-width: 200px; border-radius: 10px; background: var(--surface); box-shadow: var(--sh-3); }
${R} .b7p-mention button { display: flex; align-items: center; gap: 8px; height: 32px; padding: 0 8px; border: 0; border-radius: 7px; background: none; color: var(--ink); font: inherit; font-size: var(--fs-13); text-align: left; cursor: pointer; }
${R} .b7p-mention button.act { background: var(--surface-3); }

/* the card pop-up: two columns, the card on the left, the activity on the right (ClickUp / Asana) */
${R} .b7p-cols { display: grid; grid-template-columns: minmax(0, 1fr); gap: 22px; min-width: 0; }
${R} .b7p-main { display: grid; gap: 22px; min-width: 0; align-content: start; }
${R} .b7p-side { min-width: 0; }
${R} .b7p-act { display: grid; gap: 12px; }
${R} .b7p-act h3 { margin: 0; }
${R} .b7p-replies { display: grid; gap: 10px; margin-top: 10px; padding-left: 12px; box-shadow: inset 2px 0 0 var(--line-strong); }
${R} .b7p-c.reply { grid-template-columns: 22px minmax(0, 1fr); gap: 8px; }
/* ---------- the card pop-up, one column top to bottom (2026-12-07, emil-design-eng pass) ----------
   head -> facts -> next step -> brief -> files -> comments -> activity. Sections sit on hairlines, not boxes in
   boxes; the drop zone is the one dashed shape on the card, so "where do I upload" has one answer. */
@media (min-width: 768px) {
  ${R} .sheet.b7p-sheet { inset: 0; margin: auto; height: min(900px, calc(100dvh - 48px)); border-radius: var(--r-card); }
  ${R} .sheet.b7p-sheet .sheet-b:has(> .b7p) { padding: 0; overflow: hidden; display: flex; flex-direction: column; }
  ${R} .sheet.b7p-sheet .b7p { flex: 1; min-height: 0; display: flex; flex-direction: column; gap: 0; padding: 0; }
  ${R} .sheet.b7p-sheet .b7p-main { flex: 1; min-height: 0; overflow-y: auto; overscroll-behavior: contain; padding: 8px 32px 40px; scrollbar-width: thin; scrollbar-gutter: stable; }
}
${R} .b7p-main { display: grid; gap: 0; min-width: 0; align-content: start; }
${R} .b7p-main > .b7p-head { padding-top: 4px; }
${R} .b7p-crumb b { font-weight: 600; color: var(--ink-2); }
${R} .b7p-crumb .sep { color: var(--muted); }
${R} .b7p-crumb .num { font-variant-numeric: tabular-nums; }
${R} .b7p-facts { display: flex; flex-wrap: wrap; gap: 10px 18px; margin-top: 14px; }
${R} .b7p-fact { display: grid; gap: 4px; min-width: 0; }
${R} .b7p-fact .k { font-size: 11.5px; font-weight: 600; letter-spacing: .02em; text-transform: uppercase; color: var(--muted); }
${R} .b7p-fact .v { display: flex; align-items: center; gap: 8px; min-height: 32px; font-size: var(--fs-13); }
${R} .b7p-fact .v .sel { min-width: 120px; }
${R} .b7p-fact .ro { color: var(--ink-2); }
${R} .b7p-main > .b7p-acts { position: sticky; top: 0; z-index: 3; margin: 16px -32px 0; padding: 10px 32px; background: color-mix(in oklab, var(--surface) 92%, transparent); -webkit-backdrop-filter: blur(8px); backdrop-filter: blur(8px); box-shadow: inset 0 1px 0 var(--line), inset 0 -1px 0 var(--line); }
${R} .b7p-sec { padding: 22px 0 4px; }
${R} .b7p-sec + .b7p-sec { box-shadow: inset 0 1px 0 var(--line); margin-top: 18px; }
${R} .b7p-sec > h3 { margin: 0 0 12px; font-family: var(--display); font-size: 15px; font-weight: 600; letter-spacing: -0.005em; }
${R} .b7p-sec > h3 .btn { margin: -4px 0; }
${R} .b7p-briefed { min-height: 180px; max-height: 60vh; overflow: auto; white-space: normal; overflow-wrap: anywhere; cursor: text; }
${R} .b7p-briefed:empty::before { content: attr(data-ph); color: var(--muted); pointer-events: none; }
${R} .b7p-briefhtml, ${R} .b7p-briefed { font-size: var(--fs-13); line-height: 1.55; color: var(--ink); overflow-wrap: anywhere; }
${R} .b7p-briefhtml { max-height: 320px; overflow: hidden; position: relative; max-width: 72ch; }
${R} .b7p-briefhtml:not(.open) { -webkit-mask-image: linear-gradient(to bottom, #000 calc(100% - 64px), transparent); mask-image: linear-gradient(to bottom, #000 calc(100% - 64px), transparent); }
${R} .b7p-briefhtml.open { max-height: none; }
${R} .b7p-briefhtml p, ${R} .b7p-briefed p { margin: 0 0 8px; }
${R} .b7p-briefhtml div, ${R} .b7p-briefed div { margin: 0 0 8px; }
${R} .b7p-briefhtml ul, ${R} .b7p-briefed ul { margin: 0 0 8px; }
${R} .b7p-briefhtml ol, ${R} .b7p-briefed ol { margin: 0 0 8px; }
${R} .b7p-briefhtml blockquote, ${R} .b7p-briefed blockquote { margin: 0 0 8px; }
${R} .b7p-briefhtml pre, ${R} .b7p-briefed pre { margin: 0 0 8px; }
${R} .b7p-briefhtml h1, ${R} .b7p-briefed h1 { margin: 0 0 8px; font-size: var(--fs-13); font-weight: 650; }
${R} .b7p-briefhtml h2, ${R} .b7p-briefed h2 { margin: 0 0 8px; font-size: var(--fs-13); font-weight: 650; }
${R} .b7p-briefhtml h3, ${R} .b7p-briefed h3 { margin: 0 0 8px; font-size: var(--fs-13); font-weight: 650; }
${R} .b7p-briefhtml h4, ${R} .b7p-briefed h4 { margin: 0 0 8px; font-size: var(--fs-13); font-weight: 650; }
${R} .b7p-briefhtml h5, ${R} .b7p-briefed h5 { margin: 0 0 8px; font-size: var(--fs-13); font-weight: 650; }
${R} .b7p-briefhtml h6, ${R} .b7p-briefed h6 { margin: 0 0 8px; font-size: var(--fs-13); font-weight: 650; }
${R} .b7p-briefhtml ul, ${R} .b7p-briefed ul { padding-left: 20px; }
${R} .b7p-briefhtml ol, ${R} .b7p-briefed ol { padding-left: 20px; }
${R} .b7p-briefhtml strong, ${R} .b7p-briefhtml b { font-weight: 650; }
${R} .b7p-briefhtml a, ${R} .b7p-briefed a { color: var(--ember-600, var(--ember-500)); text-decoration: underline; text-underline-offset: 2px; }
${R} .b7p-briefhtml img, ${R} .b7p-briefed img { display: block; max-width: 100%; height: auto; border-radius: 8px; margin: 8px 0; }
${R} .b7p-briefhtml table { border-collapse: collapse; display: block; overflow-x: auto; }
${R} .b7p-briefhtml td, ${R} .b7p-briefhtml th { border: 1px solid var(--line); padding: 4px 8px; }
${R} .b7p-editbox .row { align-items: center; flex-wrap: wrap; }
${R} .b7p-editbox .hint { font-size: var(--fs-12); }
/* Files: the drop zone first and big; the ads; the chosen ad big with its decisions beside it */
${R} .b7p-up:not(.b7p-prog) { margin-top: 0; padding: 0; background: none; box-shadow: none; gap: 8px; }
${R} .b7p-up .row .lbl { font-weight: 500; color: var(--muted); }
${R} .b7p-drop { position: relative; display: grid; justify-items: center; text-align: center; cursor: pointer; padding: 26px 16px; gap: 6px; border-radius: 14px; background-color: color-mix(in oklab, var(--ember-500) 3%, var(--surface)); transition: background-color 140ms ease, box-shadow 140ms ease, transform 140ms var(--ease-out); }
${R} .b7p-drop { background-image: url("data:image/svg+xml,%3csvg width='100%25' height='100%25' xmlns='http://www.w3.org/2000/svg'%3e%3crect width='100%25' height='100%25' fill='none' rx='14' ry='14' stroke='%23A8998A' stroke-width='1.5' stroke-dasharray='7%2c6' stroke-linecap='round'/%3e%3c/svg%3e"); box-shadow: none; }
@media (hover: hover) { ${R} .b7p-drop:hover { background-image: url("data:image/svg+xml,%3csvg width='100%25' height='100%25' xmlns='http://www.w3.org/2000/svg'%3e%3crect width='100%25' height='100%25' fill='none' rx='14' ry='14' stroke='%23F26411' stroke-width='1.5' stroke-dasharray='7%2c6' stroke-linecap='round'/%3e%3c/svg%3e"); } }
${R} .b7p-drop:active { transform: scale(.99); }
${R} .b7p-dropic { display: grid; place-items: center; width: 36px; height: 36px; border-radius: 50%; background: color-mix(in oklab, var(--ember-500) 14%, transparent); }
${R} .b7p-dropic .ic { width: 18px; height: 18px; color: var(--ember-500) !important; }
${R} .b7p-drop b { font-size: var(--fs-14); }
${R} .b7p-drop.over, ${R} .b7p-drop:focus-within { background-image: none; background-color: var(--selected); box-shadow: inset 0 0 0 2px var(--ember-500); }
${R} .b7p-files { margin-top: 14px; grid-template-columns: repeat(auto-fill, minmax(84px, 1fr)); gap: 8px; }
${R} .b7p-ad { margin-top: 14px; display: grid; grid-template-columns: minmax(0, 1fr); gap: 14px; padding: 0; background: none; box-shadow: none; }
@media (min-width: 640px) { ${R} .b7p-ad { grid-template-columns: minmax(0, 300px) minmax(0, 1fr); align-items: start; } }
${R} .b7p-preview { position: relative; border-radius: 12px; overflow: hidden; background: var(--surface-3); box-shadow: 0 0 0 1px var(--line); }
${R} .b7p-preview .b7-thumb { aspect-ratio: 4 / 5; border-radius: 0; }
${R} .b7p-preview .b7-thumb img { object-fit: contain; background: var(--surface-3); }
${R} .b7p-preview video { display: block; width: 100%; max-height: 420px; background: #000; }
${R} .b7p-full { position: absolute; top: 8px; right: 8px; display: grid; place-items: center; width: 30px; height: 30px; border-radius: 8px; background: rgba(22,19,15,.62); color: #fff; }
${R} .b7p-full .ic { width: 15px; height: 15px; }
${R} .b7p-full::before { content: ''; position: absolute; inset: -7px; }
${R} .b7p-full:focus-visible { outline: 2px solid var(--ember-500); outline-offset: 2px; }
${R} .b7p-adside { display: grid; gap: 10px; align-content: start; min-width: 0; }
${R} .b7p-adside .row { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; font-size: var(--fs-13); }
${R} .b7p-adside .ad { font-size: var(--fs-14); }
${R} .b7p-adside .kv { display: grid; gap: 2px; font-size: var(--fs-13); line-height: 1.45; }
${R} .b7p-adside .kv .k { font-size: var(--fs-12); color: var(--muted); }
${R} .b7p-ask { display: grid; gap: 8px; }
${R} .b7p-ask textarea { width: 100%; }
${R} .b7p-ask .row { display: flex; gap: 8px; }
/* Comments sit on the page (no side rail); Activity is a quiet list */
${R} .b7p-act { display: grid; gap: 14px; }
${R} .b7p-act > h3 { margin: 0; }
/* a comment with no team photo (no initials stand-in, DESIGN 5g): the words take the whole row */
${R} .b7p-c:not(:has(> .ava)) { grid-template-columns: minmax(0, 1fr); }
${R} .b7p-act .b7p-feed { gap: 16px; }
${R} .b7p-log ol { list-style: none; margin: 0; padding: 0; display: grid; gap: 0; }
${R} .b7p-log li { display: grid; grid-template-columns: 14px minmax(0, 1fr) auto; gap: 10px; align-items: baseline; padding: 6px 0; font-size: var(--fs-13); color: var(--ink-2); }
${R} .b7p-log li i { width: 6px; height: 6px; border-radius: 50%; background: var(--line-strong); justify-self: center; transform: translateY(-1px); }
${R} .b7p-log li .w { font-size: var(--fs-12); color: var(--muted); white-space: nowrap; }
@media (max-width: 767px) {
  ${R} .b7p-main > .b7p-acts { margin: 14px calc(var(--sp-4) * -1) 0; padding: 10px var(--sp-4); top: calc(var(--sp-3) * -1); }
  ${R} .b7p-log li { grid-template-columns: 14px minmax(0, 1fr); }
  ${R} .b7p-log li .w { grid-column: 2; white-space: normal; }
  ${R} .b7p-fact .v .sel { min-width: 132px; }
}
}

/* ---------- New card ---------- */
${R} .b7n { display: grid; gap: 16px; }
${R} .b7n label.f { display: grid; gap: 6px; font-size: var(--fs-13); font-weight: 500; color: var(--ink); }
${R} .b7n .b7n-opt { color: var(--muted); font-weight: 400; }
${R} .b7n input[type=text], ${R} .b7n input[type=date], ${R} .b7n textarea { width: 100%; height: 38px; padding: 0 12px; border: 1px solid var(--line-strong); border-radius: 9px; background: var(--bg-sunk); color: var(--ink); font: inherit; font-size: var(--fs-14); box-shadow: none; color-scheme: light dark; }
${R} .b7n textarea { height: auto; min-height: 128px; padding: 10px 12px; line-height: 1.5; resize: vertical; }
${R} .b7n input:focus-visible, ${R} .b7n textarea:focus-visible { outline: none; box-shadow: inset 0 0 0 1px var(--ember-500), var(--focus); }
${R} .b7n [aria-invalid="true"] { box-shadow: inset 0 0 0 1px var(--bad) !important; }
${R} .b7n .err { font-size: var(--fs-12); color: var(--bad); font-weight: 500; }
${R} .b7n .two { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px; }
${R} .b7n .types { display: flex; flex-wrap: wrap; gap: 6px; }
${R} .b7n .types button { display: inline-flex; align-items: center; gap: 6px; height: 34px; padding: 0 12px; border: 0; border-radius: 9px; background: var(--surface); color: var(--ink-2); font: inherit; font-size: var(--fs-13); cursor: pointer; box-shadow: inset 0 0 0 1px var(--line-strong); transition: transform 140ms var(--ease-out); }
${R} .b7n .types button .ic { width: 15px; height: 15px; }
${R} .b7n .types button[aria-checked="true"] { color: var(--brand-ink); font-weight: 600; background: var(--selected); box-shadow: inset 0 0 0 1px var(--ember-500); }
${R} .b7n .types button:active { transform: scale(.97); }
${R} .b7n .sel { width: 100%; }
${R} .b7n .hint { font-size: var(--fs-12); color: var(--muted); font-weight: 400; }
${R} .b7n-foot { display: flex; justify-content: flex-end; gap: 8px; }

${R} .b7-day.drop { background: var(--selected); box-shadow: inset 0 0 0 2px var(--ember-500); }
@media (min-width: 768px) {
  ${R} .sheet.b7n-sheet { inset: 0; margin: auto; height: fit-content; max-height: calc(100dvh - 48px); border-radius: var(--r-card); }
}

/* a tablet: two whole columns and a peek of the third, so the edge fade lies over the peek, never over card text */
@media (min-width: 768px) and (max-width: 1099px) {
  ${R} .b7-col { flex: 0 0 calc((100% - 24px) / 2.35); min-width: 0; max-width: none; }
  ${R} .b7-board.fade-r { -webkit-mask-image: linear-gradient(90deg, #000 calc(100% - 40px), transparent); mask-image: linear-gradient(90deg, #000 calc(100% - 40px), transparent); }
  ${R} .b7-board.fade-l { -webkit-mask-image: linear-gradient(90deg, transparent, #000 24px); mask-image: linear-gradient(90deg, transparent, #000 24px); }
  ${R} .b7-board.fade-l.fade-r { -webkit-mask-image: linear-gradient(90deg, transparent, #000 24px, #000 calc(100% - 40px), transparent); mask-image: linear-gradient(90deg, transparent, #000 24px, #000 calc(100% - 40px), transparent); }
}
/* ---------- phone ---------- */
@media (max-width: 767px) {
  ${R} .b7-col { flex: 0 0 82%; min-width: 0; max-width: none; }
  ${R} .b7-col { max-height: none; }
  /* the chips wrap to a second line on a phone: nothing is cut at the edge */
  ${R} .b7-bar .b7-chips { width: 100%; flex-wrap: wrap; overflow: visible; }
  ${R} .b7-bar .b7-chip { flex: none; }
  ${R} .b7-bar .b7-brandsel { width: 100%; }
  ${R} .b7-end { width: 100%; justify-content: space-between; margin-left: 0; }
  ${R} .b7-lhead { display: none; }
  ${R} .b7-row { grid-template-columns: 40px minmax(0, 1fr) auto auto; padding: 8px 10px; }
  ${R} .b7-row .c-status, ${R} .b7-row .c-brand, ${R} .b7-row .c-more { display: none; }
  ${R} .b7-day { min-height: 64px; padding: 4px 3px; }
  ${R} .b7-ev span:not(.num) { display: none; }
  ${R} .b7-ev { padding: 0 4px; justify-content: center; }
  ${R} .b7-dow { padding: 6px 4px; text-align: center; }
  ${R} .b7n .two { grid-template-columns: minmax(0, 1fr); }
  ${R} .b7p-fields { grid-template-columns: 96px minmax(0, 1fr); }
  ${R} .b7p-brief { grid-template-columns: minmax(0, 1fr); gap: 2px; }
  ${R} .b7p-brief dd { margin-bottom: 8px; }
}
/* ---------- Mentions (mentions7.js), comment edit and delete, Update and versions (2026-12-02) ---------- */
${R} .b7-ment .at { font-weight: 700; color: var(--ink-2); }
${R} .b7-count { display: inline-grid; place-items: center; min-width: 18px; height: 18px; padding: 0 5px; border-radius: var(--r-pill); background: var(--surface-3); color: var(--ink); font-size: 12px; font-weight: 600; font-variant-numeric: tabular-nums; }
${R} .b7m { display: grid; gap: 12px; max-width: 860px; }
${R} .b7m-h { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
${R} .b7m-h h3 { margin: 0; font-size: var(--fs-16); font-weight: 600; color: var(--ink); }
${R} .b7m-sub { font-size: var(--fs-12); color: var(--muted); }
${R} .b7m-list { display: grid; border-radius: 14px; background: var(--surface); box-shadow: 0 0 0 1px var(--line); overflow: hidden; }
${R} .b7m-list > div + div { box-shadow: inset 0 1px 0 var(--line); }
${R} .b7m-row { display: grid; grid-template-columns: 8px 28px minmax(0, 1fr) 16px; align-items: start; gap: 10px; width: 100%; padding: 12px 14px; border: 0; background: transparent; color: var(--ink); font: inherit; text-align: left; cursor: pointer; transition: background-color 120ms ease; }
${R} .b7m-row .dot { width: 8px; height: 8px; margin-top: 10px; border-radius: 50%; background: transparent; }
${R} .b7m-row.unread .dot { background: var(--ember-500); }
${R} .b7m-row.unread .b7m-top b { font-weight: 700; }
${R} .b7m-row > .ic { width: 16px; height: 16px; margin-top: 6px; color: var(--faint); }
${R} .b7m-row:focus-visible { outline: 2px solid var(--ember-500); outline-offset: -2px; }
@media (hover: hover) { ${R} .b7m-row:hover { background: var(--surface-2); } }
${R} .b7m-t { display: grid; gap: 3px; min-width: 0; }
${R} .b7m-top { font-size: var(--fs-13); color: var(--ink-2); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
${R} .b7m-top b { font-weight: 600; color: var(--ink); }
${R} .b7m-brand { margin-left: 8px; padding: 1px 7px; border-radius: var(--r-pill); background: var(--surface-3); font-size: var(--fs-12); color: var(--muted); }
${R} .b7m-body { font-size: var(--fs-13); line-height: 1.5; color: var(--ink); overflow-wrap: anywhere; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
${R} .b7m-body .at { color: var(--brand-ink); font-weight: 600; }
${R} .b7m-meta { display: flex; gap: 8px; font-size: var(--fs-12); color: var(--muted); }

${R} .b7p-c .h .edited { font-size: var(--fs-12); color: var(--muted); font-style: italic; }
${R} .b7p-c .h .b7p-cmenu { margin-left: auto; align-self: center; opacity: .55; transition: opacity 120ms ease; }
${R} .b7p-c:hover .b7p-cmenu, ${R} .b7p-c:focus-within .b7p-cmenu { opacity: 1; }
${R} .b7p-c .h .b7p-cmenu .btn { width: 24px; height: 24px; min-height: 0; }
${R} .b7p-c.gone p { color: var(--muted); font-style: italic; }
${R} .b7p-c.hl { margin: -6px; padding: 6px; border-radius: 10px; background: var(--selected); box-shadow: inset 0 0 0 1px var(--ember-500); }
${R} .b7p-editbox { display: grid; gap: 8px; margin-top: 6px; }
${R} .b7p-editbox .row { display: flex; gap: 8px; }
${R} .b7p-edit { width: 100%; min-height: 64px; padding: 8px; border: 0; border-radius: 8px; background: var(--surface); color: var(--ink); font: inherit; font-size: var(--fs-13); line-height: 1.5; resize: vertical; box-shadow: inset 0 0 0 1px var(--ember-500), var(--focus); outline: none; }

${R} .b7p { position: relative; }
${R} .b7p-up { display: grid; gap: 10px; margin-top: 12px; padding: 12px; border-radius: 12px; background: var(--surface-2); box-shadow: inset 0 0 0 1px var(--line); font-size: var(--fs-13); color: var(--ink-2); }
${R} .b7p-up[role="status"] { display: flex; align-items: center; gap: 10px; }
${R} .b7p-up .row { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
${R} .b7p-up .lbl { font-weight: 600; color: var(--ink); }
${R} .b7p-drop b { font-weight: 600; color: var(--ink); }
${R} .b7p-drop span { font-size: var(--fs-12); color: var(--muted); }
${R} .b7p-file-in { position: absolute; inset: 0; width: 100%; height: 100%; opacity: 0; cursor: pointer; }
${R} .b7p-bar { height: 6px; border-radius: 3px; background: var(--line); overflow: hidden; }
${R} .b7p-bar > i { display: block; height: 100%; width: 0; border-radius: inherit; background: var(--ember-500); transition: width 240ms ease; }
${R} .b7p-prog [data-pct] { font-variant-numeric: tabular-nums; color: var(--ink); }
${R} .b7p-prog [data-bytes] { font-variant-numeric: tabular-nums; }
${R} .b7p-spin { width: 14px; height: 14px; border-radius: 50%; border: 2px solid var(--line-strong); border-top-color: var(--ember-500); animation: spin 800ms linear infinite; flex: none; }
${R} .b7p-dropnote { display: none; }
${R} .b7p.b7p-dropping .b7p-dropnote { position: absolute; inset: 8px; z-index: 5; display: flex; align-items: center; justify-content: center; gap: 10px; border-radius: 14px; background: color-mix(in srgb, var(--surface) 88%, transparent); box-shadow: inset 0 0 0 2px var(--ember-500); font-size: var(--fs-16); color: var(--ink); pointer-events: none; }
${R} .b7p.b7p-dropping .b7p-dropnote .ic { width: 22px; height: 22px; color: var(--ember-500); }
${R} .b7p-vers { display: grid; gap: 6px; padding-top: 10px; box-shadow: inset 0 1px 0 var(--line); }
${R} .b7p-vers .cap { font-size: var(--fs-12); font-weight: 600; color: var(--muted); }
${R} .b7p-vers ol { list-style: none; margin: 0; padding: 0; display: grid; gap: 4px; }
${R} .b7p-vers li { display: flex; align-items: center; gap: 10px; font-size: var(--fs-13); color: var(--ink-2); }
${R} .b7p-vers li b { min-width: 24px; font-weight: 600; color: var(--ink); font-variant-numeric: tabular-nums; }
${R} .b7p-vers li time { color: var(--muted); font-size: var(--fs-12); }
${R} .b7p-vers li .now { padding: 1px 7px; border-radius: var(--r-pill); background: var(--good-bg, var(--surface-3)); color: var(--good, var(--ink-2)); font-size: var(--fs-12); font-weight: 500; }
${R} .b7p-vers li a { margin-left: auto; display: inline-grid; place-items: center; width: 24px; height: 24px; border-radius: 6px; color: var(--muted); }
${R} .b7p-vers li a .ic { width: 14px; height: 14px; }
@media (hover: hover) { ${R} .b7p-vers li a:hover { background: var(--surface-3); color: var(--ink); } }
@media (prefers-reduced-motion: reduce) {
  ${R} .b7 *, ${R} .b7p * { transition-duration: 1ms !important; }
  ${R} .b7p-spin { animation-duration: 2400ms; }
}

/* ---------- Direction 1 (2026-12-19): types, six columns, the card face, the phone ---------- */
/* each hue belongs to one content type, everywhere; the chrome stays neutral and ember is only New card */
${R} .b7 { --ty-meta: #2563EB; --ty-tiktok: #DB2777; --ty-google: #0D9488; --ty-amazon: #CA8A04; --ty-organic: #7C3AED; --ty-oneoff: #5B6B8C; }
:root[data-look="v7"][data-theme="dark"] .b7 { --ty-meta: #7AA7FF; --ty-tiktok: #F48FBF; --ty-google: #5FD3C4; --ty-amazon: #E8B84A; --ty-organic: #B79CFF; --ty-oneoff: #9AA8C4; }
@media (prefers-color-scheme: dark) { :root[data-look="v7"]:not([data-theme="light"]) .b7 { --ty-meta: #7AA7FF; --ty-tiktok: #F48FBF; --ty-google: #5FD3C4; --ty-amazon: #E8B84A; --ty-organic: #B79CFF; --ty-oneoff: #9AA8C4; } }
${R} .ty-meta { --ty: var(--ty-meta); } ${R} .ty-tiktok { --ty: var(--ty-tiktok); } ${R} .ty-google { --ty: var(--ty-google); }
${R} .ty-amazon { --ty: var(--ty-amazon); } ${R} .ty-organic { --ty: var(--ty-organic); } ${R} .ty-oneoff { --ty: var(--ty-oneoff); }

${R} .b7 { gap: 14px; }
${R} .b7-head { gap: 6px; margin-top: -6px; }
${R} .b7-ans { font-size: 16px; color: var(--ink-2); }
${R} .b7-ans .b7-who { color: var(--ink); font-weight: 600; }
${R} .b7-ans b { color: var(--ink); font-weight: 600; }
${R} .b7-ans b.late { color: var(--bad); }
${R} .b7-place { gap: 6px; }
${R} .b7-place a { padding: 4px 10px; border-radius: var(--r-pill); color: var(--ink-2); text-decoration: none; box-shadow: inset 0 0 0 1px var(--line-strong); font-weight: 500; }
@media (hover: hover) { ${R} .b7-place a:hover { color: var(--ink); background: var(--surface-2); } }

${R} .b7-bar, ${R} .b7-types { display: flex; flex-wrap: wrap; align-items: center; gap: 10px 12px; }
${R} .b7-bar .b7-chips { display: flex; flex-wrap: wrap; gap: 8px; }
${R} .b7-bar .l7-chip, ${R} .b7-types .l7-chip { height: 36px; padding: 0 13px; font-size: 13.5px; }
${R} .b7-bar .l7-chip.b7-bad em { background: var(--bad-bg); color: var(--bad); }
${R} .b7-bar .l7-chip.b7-bad[aria-pressed="true"] em { background: rgba(255,255,255,.18); color: inherit; }
${R} .b7-new { height: 44px; }
${R} .b7-new .ic { width: 18px; height: 18px; }
${R} .b7-tychips { display: flex; flex-wrap: wrap; gap: 8px; min-width: 0; }
${R} .b7-ty::before { content: ''; width: 9px; height: 9px; border-radius: 50%; background: var(--ty, var(--ink-2)); flex: none; }
${R} .b7-ty.all::before { display: none; }
${R} .b7-ty[aria-pressed="true"]::before { box-shadow: 0 0 0 2px rgba(255,255,255,.85); }
${R} .b7-ty.zero:not([aria-pressed="true"]) { opacity: .55; }
${R} .b7-ty em { font-variant-numeric: tabular-nums; }
${R} .b7-types .b7-end { display: inline-flex; gap: 8px; margin-left: auto; }
${R} .b7-types .l7-dd { height: 36px; min-width: 0; width: auto; }

/* six columns that fit a desktop without a sideways scroll */
${R} .b7-board { gap: 10px; }
${R} .b7-col { min-width: 0; max-width: none; flex: 1 1 0; border-radius: 16px; }
@media (min-width: 1100px) { ${R} .b7-board { display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); overflow-x: visible; } }
${R} .b7-col-h { display: grid; gap: 2px; height: auto; padding: 12px 12px 8px 14px; }
${R} .b7-col-t { display: flex; align-items: center; gap: 8px; min-height: 28px; }
${R} .b7-col-t h3 { margin: 0; font: 700 15px/1.2 var(--display); letter-spacing: -.01em; color: var(--ink); }
${R} .b7-col-t .n { font: 600 13px var(--sans); color: var(--muted); font-variant-numeric: tabular-nums; }
${R} .b7-col-s { margin: 0; font-size: 12px; line-height: 1.35; color: var(--muted); }
${R} .b7-cards { gap: 8px; padding: 0 8px 10px; }

${R} .b7-card { gap: 8px; padding: 12px; border-radius: 14px; }
${R} .b7-ctop { display: flex; gap: 10px; align-items: flex-start; min-width: 0; padding-right: 22px; }
${R} .b7-ctop .b7-thumb { width: 44px; height: 55px; aspect-ratio: auto; flex: none; border-radius: 8px; background: var(--bg-sunk); box-shadow: inset 0 0 0 1px var(--line); }
${R} .b7-ctop .b7-thumb .pr-art { font-size: 6.5px; padding: 4px; line-height: 1.1; }
${R} .b7-ctop .b7-thumb .pr-play { left: 3px; bottom: 3px; width: 16px; height: 16px; }
${R} .b7-ctop .b7-thumb .pr-play .ic { width: 9px; height: 9px; }
${R} .b7-ctop .b7-thumb.none .ic { width: 18px; height: 18px; color: var(--muted); }
${R} .b7-cid { display: grid; gap: 2px; min-width: 0; padding-top: 2px; }
${R} .b7-tyl { display: inline-flex; align-items: center; gap: 6px; font-size: 12.5px; color: var(--ink); white-space: nowrap; }
${R} .b7-tyl b { font-weight: 700; }
${R} .b7-tyl .num { color: var(--muted); font-variant-numeric: tabular-nums; }
${R} .b7-tyd { width: 8px; height: 8px; border-radius: 50%; background: var(--ty); flex: none; }
${R} .b7-cid .b7-bn { font-size: 12.5px; color: var(--muted); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
${R} .b7-card .b7-title { font-size: 14px; line-height: 19px; padding-right: 0; }
${R} .b7-goes { display: flex; align-items: center; gap: 5px; min-width: 0; font-size: 12.5px; color: var(--ink-2); }
${R} .b7-goes .ic { width: 13px; height: 13px; flex: none; color: var(--muted); }
${R} .b7-goes { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; display: block; }
${R} .b7-goes .ic { vertical-align: -2px; margin-right: 5px; }
${R} .b7-goes .ic { display: inline-block; }
${R} .b7-ans .b7-who { display: inline; }
${R} .b7-tyl { min-width: 0; overflow: hidden; }
${R} .b7-cid .b7-bn { white-space: normal; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; line-height: 1.3; max-width: none; }
/* the More button only shows on hover where there is a mouse, so the top row may use the full width; it sits on its own tile */
@media (hover: hover) { ${R} .b7-ctop { padding-right: 0; } ${R} .b7-card .b7-more { background: var(--surface); box-shadow: 0 0 0 1px var(--line); border-radius: 8px; } }
${R} .b7-cnum { display: none; font-size: 12px; line-height: 1.3; color: var(--muted); font-variant-numeric: tabular-nums; }
/* six columns: type, brand and number each take a line beside the picture, so nothing is cut */
@media (min-width: 1100px) {
  ${R} .b7-ctop .b7-thumb { width: 40px; height: 50px; } ${R} .b7-ctop { gap: 9px; } ${R} .b7-cid { gap: 1px; padding-top: 0; }
  ${R} .b7-tyl .num { display: none; } ${R} .b7-cnum { display: block; }
  ${R} .b7-cid .b7-bn { -webkit-line-clamp: 1; font-size: 12px; } }
${R} .b7-card .b7-meta { gap: 6px; }
${R} .b7-card .b7-meta > .b7-person { color: var(--ink-2); font-weight: 500; margin-left: 0; }
${R} .b7-due { height: 24px; padding: 0 9px; border-radius: var(--r-pill); font-size: 12.5px; background: var(--bg-sunk); color: var(--ink-2); }
${R} .b7-due.warn { background: var(--act-bg); color: var(--act-ink); }
${R} .b7-due.bad { background: var(--bad-bg); color: var(--bad); }
${R} .b7-due.done { background: var(--bg-sunk); color: var(--ink-2); padding: 0 9px; }
${R} .b7-do { width: 100%; }
${R} .b7-more { top: 8px; right: 8px; }

${R} .b7-ask label.b7-launch { display: grid; gap: 6px; font-size: var(--fs-13); font-weight: 500; color: var(--ink); }
${R} .b7-ask input { height: 44px; padding: 0 12px; border: 1px solid var(--line-strong); border-radius: 10px; background: var(--bg-sunk); color: var(--ink); font: inherit; font-size: 16px; color-scheme: light dark; }
${R} .b7-ask input:focus-visible { outline: none; box-shadow: inset 0 0 0 1px var(--ember-500), var(--focus); }
${R} .b7-askerr { margin: 0; min-height: 1em; font-size: var(--fs-12); color: var(--bad); font-weight: 500; }
${R} .b7-ask .confirm-a { display: flex; justify-content: flex-end; gap: 8px; }

/* the column picker for a phone: hidden where every column shows */
${R} .b7-stages { display: none; }

@media (max-width: 1099px) and (min-width: 768px) { ${R} .b7-col { flex: 0 0 calc((100% - 30px) / 3.3); } }
@media (max-width: 767px) {
  ${R} .b7-ans { font-size: 15px; }
  ${R} .b7-bar { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 10px; }
  ${R} .b7-bar .b7-seg { justify-self: start; }
  ${R} .b7-seg .l7-segc-l { display: none; }
  ${R} .b7-seg button { padding: 0 14px; }
  ${R} .b7-bar .b7-chips { grid-column: 1 / -1; grid-row: 2; flex-wrap: nowrap; overflow-x: auto; scrollbar-width: none; margin: 0 calc(var(--sp-4) * -1); padding: 0 var(--sp-4); }
  ${R} .b7-bar .b7-chips::-webkit-scrollbar { display: none; }
  ${R} .b7-bar .b7-chips .l7-chip { flex: none; }
  ${R} .b7-bar .b7-every { display: none; }
  ${R} .b7-bar .b7-end { grid-column: 2; grid-row: 1; width: auto; margin: 0; }
  ${R} .b7-new { height: 44px; padding: 0 16px; }
  ${R} .b7-types { display: grid; grid-template-columns: minmax(0, 1fr); gap: 10px; }
  ${R} .b7-tychips { flex-wrap: nowrap; overflow-x: auto; scrollbar-width: none; margin: 0 calc(var(--sp-4) * -1); padding: 0 var(--sp-4); }
  ${R} .b7-tychips::-webkit-scrollbar { display: none; }
  ${R} .b7-tychips .l7-chip { flex: none; }
  ${R} .b7-types .b7-end { margin: 0; display: grid; grid-template-columns: repeat(auto-fit, minmax(0, 1fr)); }
  ${R} .b7-types .l7-dd { width: 100%; }
  ${R} .b7-stages { display: flex; gap: 6px; overflow-x: auto; scrollbar-width: none; margin: 0 calc(var(--sp-4) * -1) 10px; padding: 0 var(--sp-4); position: sticky; top: 0; z-index: 2; }
  ${R} .b7-stages::-webkit-scrollbar { display: none; }
  ${R} .b7-stages button { flex: none; display: inline-flex; align-items: center; gap: 6px; height: 40px; padding: 0 14px; border: 0; border-radius: var(--r-pill); background: transparent; color: var(--muted); font: 600 14px var(--sans); cursor: pointer; }
  ${R} .b7-stages button em { font-style: normal; font-size: 12px; padding: 2px 7px; border-radius: var(--r-pill); background: var(--bg-sunk); color: var(--ink-2); font-variant-numeric: tabular-nums; }
  ${R} .b7-stages button[aria-current="true"] { background: var(--bg-sunk); color: var(--ink); }
  ${R} .b7-stages button[aria-current="true"] em { background: var(--surface); }
  ${R} .b7-board { scroll-snap-type: x mandatory; gap: 12px; margin: 0 calc(var(--sp-4) * -1); padding: 0 var(--sp-4) 12px; scroll-padding: 0 var(--sp-4); }
  ${R} .b7-board.fade-l, ${R} .b7-board.fade-r, ${R} .b7-board.fade-l.fade-r { -webkit-mask-image: none; mask-image: none; }
  ${R} .b7-col { flex: 0 0 calc(100% - 28px); scroll-snap-align: start; }
  ${R} .b7-col-h { padding-top: 14px; }
  ${R} .b7-card { padding: 14px; }
  ${R} .b7-ctop .b7-thumb { width: 52px; height: 65px; }
  ${R} .b7-card .b7-title { font-size: 15px; line-height: 20px; }
  ${R} .b7-do { height: 44px; }
  ${R} .b7-more { opacity: 1; }
  /* phone: the type chips and the sort share one scrolling row; the brand pick is the page's own brand picker at the top */
  ${R} .b7-types { display: flex; flex-wrap: nowrap; overflow-x: auto; scrollbar-width: none; gap: 8px; margin: 0 calc(var(--sp-4) * -1); padding: 0 var(--sp-4); }
  ${R} .b7-types::-webkit-scrollbar { display: none; }
  ${R} .b7-types .b7-tychips { flex: none; overflow: visible; margin: 0; padding: 0; }
  ${R} .b7-types .b7-end { flex: none; display: inline-flex; margin: 0; }
  ${R} .b7-types .b7-end .l7-dd { width: auto; }
  ${R} .b7-types .b7-end .l7-dd:not(:last-child) { display: none; }
  /* the stage pills name the column, so the column head keeps only what it holds and the add button */
  ${R} .b7-col-h { display: flex; align-items: center; gap: 8px; }
  ${R} .b7-col-h .b7-col-s { order: -1; flex: 1; font-size: 13px; }
  ${R} .b7-col-t h3, ${R} .b7-col-t .n { display: none; }
  ${R} .b7-col-t { min-height: 0; }
}

/* ---------- round 2 (Dec 19 review): the picture is the card, two control rows, Ready's two slots, depth in dark ---------- */
${R} { --b7-colbg: var(--bg-sunk); --b7-cardbg: var(--surface); --b7-img: none; }
@media (prefers-color-scheme: dark) { :root[data-look="v7"]:not([data-theme="light"]) { --b7-colbg: var(--surface-b); --b7-cardbg: var(--surface-2); --b7-img: brightness(.9); } }
:root[data-look="v7"][data-theme="dark"] { --b7-colbg: var(--surface-b); --b7-cardbg: var(--surface-2); --b7-img: brightness(.9); }
${R} .b7-col { border-radius: 24px; background: var(--b7-colbg); box-shadow: inset 0 1px 0 var(--hi), 0 0 0 1px var(--line); }
${R} .b7-card { border-radius: 18px; background: var(--b7-cardbg); box-shadow: inset 0 1px 0 var(--hi), 0 0 0 1px var(--line), 0 1px 2px rgba(0,0,0,.06), 0 6px 16px -10px rgba(0,0,0,.18); }
${R} .b7-hero { margin: -6px -6px 0; }
${R} .b7-hero .b7-thumb { width: 100%; aspect-ratio: 4 / 3; border-radius: 12px; background: var(--bg-sunk); box-shadow: inset 0 0 0 1px var(--line); }
${R} .b7-hero .b7-thumb img { filter: var(--b7-img); }
${R} .b7-hero .b7-thumb .pr-play { left: 8px; bottom: 8px; width: 26px; height: 26px; }
${R} .b7-hero .b7-thumb .pr-play .ic { width: 12px; height: 12px; }
${R} .b7-hero .b7-thumb .pr-art { font-size: 13px; padding: 10px; }
${R} .b7-ctop { padding-right: 30px; }
${R} .b7-card.pic .b7-ctop { padding-right: 0; }
${R} .b7-card .b7-more { width: 32px; height: 32px; background: var(--surface); box-shadow: 0 0 0 1px var(--line), 0 1px 2px rgba(0,0,0,.08); border-radius: 10px; color: var(--ink-2); }
${R} .b7-col-h .b7-add { width: 32px; height: 32px; border-radius: 10px; color: var(--ink-2); }
${R} .b7-col-h .b7-add:hover { background: var(--surface); }
/* the place wraps to two lines, never cut */
${R} .b7-goes { white-space: normal; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; line-height: 1.35; }
/* Ready: the two things it still needs, empty ones dashed in the late color, set ones solid with a check */
${R} .b7-slots { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; }
${R} .b7-slot { display: inline-flex; align-items: center; gap: 6px; min-width: 0; height: 34px; padding: 0 10px; border-radius: 10px; border: 1.5px dashed color-mix(in oklab, var(--bad) 70%, transparent); background: transparent; color: var(--bad); font: 600 13px var(--sans); cursor: pointer; text-align: left; }
${R} .b7-slot span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
${R} .b7-slot .ic { width: 14px; height: 14px; flex: none; }
${R} .b7-slot.set { border: 0; background: var(--bg-sunk); color: var(--ink-2); font-weight: 500; }
${R} .b7-slot.set .ic { color: var(--good, var(--ink-2)); }
${R} .b7-slot:not(.set):hover { background: var(--bad-bg); }
${R} span.b7-slot { cursor: default; }
/* colors keep their owners: "With the client" is plain ink; Today is solid ink in both modes */
${R} .b7-flag.quiet { color: var(--ink-2); font-weight: 500; }
${R} .b7-flag.quiet .ic { color: var(--muted); }
${R} .b7-due.warn { background: var(--ink); color: var(--surface); }
/* plain figures: Onest's tabular 1 leaves a gap ("Dec 1 6") */
${R} .b7-due, ${R} .b7-ty em, ${R} .b7-tyl .num, ${R} .b7-cnum, ${R} .b7-col-t .n, ${R} .b7-stages button em, ${R} .b7 .l7-chip em { font-variant-numeric: normal; }
/* one row of filters: Late, Mine, Mentions, a rule, then the types, then the sort */
${R} .b7-types { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
${R} .b7-types .b7-chips { display: flex; gap: 8px; flex-wrap: wrap; }
${R} .b7-div { width: 1px; height: 22px; background: var(--line-strong); opacity: .5; margin: 0 2px; }
${R} .b7-bar { min-height: 0; }
${R} .b7-col-s { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
@media (min-width: 1100px) { ${R} .b7-hero { margin: -4px -4px 0; } }
@media (min-width: 1100px) {
  ${R} .b7-slots { grid-template-columns: 1fr; }
  ${R} .b7-tyl .num { display: inline; } ${R} .b7-cnum { display: none; }
  ${R} .b7-card.pic .b7-cid { gap: 1px; } }
@media (max-width: 767px) {
  ${R} .b7 { padding-bottom: calc(108px + env(safe-area-inset-bottom)); }
  ${R} .b7-types { flex-wrap: nowrap; overflow-x: auto; scrollbar-width: none; margin: 0 calc(var(--sp-4) * -1); padding: 0 var(--sp-4); }
  ${R} .b7-types .b7-tychips { flex: none; flex-wrap: nowrap; }
  ${R} .b7-types .b7-chips { flex: none; flex-wrap: nowrap; }
  ${R} .b7-div { flex: none; }
  ${R} .b7-stages button { color: var(--ink-2); }
  ${R} .b7-card .b7-more { width: 36px; height: 36px; }
  ${R} .b7-slot { height: 44px; }
  ${R} .b7-hero .b7-thumb { aspect-ratio: 16 / 9; }
}

/* ---------- round 3 (Dec 19 review): the work in flight gets the width, done work reads as rows ---------- */
@media (min-width: 1100px) { ${R} .b7-board { grid-template-columns: .92fr 1fr 1.08fr 1.08fr 1fr .92fr; } }
${R} .b7-slots { grid-template-columns: 1fr 1fr; }
${R} .b7-col-s.need { color: var(--bad); font-weight: 600; }
${R} .b7-col-t { min-height: 32px; }
${R} .b7-col.b7-lit { box-shadow: inset 0 1px 0 var(--hi), 0 0 0 2px var(--ink); transition: box-shadow 500ms ease; }
/* every picture has an edge, in both modes; dark dims bright photos so none outshines the board */
:root[data-look="v7"][data-theme="dark"] { --b7-img: brightness(.7) saturate(.88); }
@media (prefers-color-scheme: dark) { :root[data-look="v7"]:not([data-theme="light"]) { --b7-img: brightness(.7) saturate(.88); } }
@media (prefers-color-scheme: dark) { :root[data-look="v7"]:not([data-theme="light"]) { --b7-img: brightness(.78) saturate(.9); } }
/* card titles in the display face, a clear step above the small lines */
${R} .b7-card .b7-title { font: 650 15.5px/20px var(--display); letter-spacing: -.01em; }
/* one control height across the bar */
${R} .b7-bar .l7-segc button { height: 36px; } ${R} .b7-bar .l7-chip, ${R} .b7-types .l7-chip { height: 44px; } ${R} .b7-new { height: 44px; }
${R} .b7-types .l7-dd { height: 44px; }
/* the answer line's parts are buttons that look like the words */
${R} .b7-ansb { all: unset; cursor: pointer; font-weight: 700; color: var(--ink); text-decoration: underline; text-decoration-color: color-mix(in oklab, currentColor 30%, transparent); text-underline-offset: 3px; text-decoration-thickness: 1.5px; border-radius: 4px; }
${R} .b7-ansb.late { color: var(--bad); }
${R} .b7-ansb:hover { text-decoration-color: currentColor; }
${R} .b7-ansb:focus-visible { box-shadow: var(--focus); }
/* words beside the small marks */
${R} .b7-notes { font-size: 12.5px; color: var(--ink-2); }
${R} .b7-notes.b7-rev { color: var(--warn); font-weight: 600; }
${R} .b7-notes .c4-pri { margin-right: 2px; }
/* missing slots: the red is the line and the icon; the fill is the soft red, the words are ink */
${R} .b7-slot { background: var(--bad-bg); color: var(--ink); }
${R} .b7-slot .ic { color: var(--bad); }
${R} .b7-slot:not(.set):hover { background: color-mix(in oklab, var(--bad-bg) 70%, var(--bad) 12%); }
/* TikTok is ink, not pink (pink belongs to TikTok Shop) */
${R} .b7 { --ty-tiktok: #1B1A1A; }
:root[data-look="v7"][data-theme="dark"] .b7 { --ty-tiktok: #E6E8EE; }
@media (prefers-color-scheme: dark) { :root[data-look="v7"]:not([data-theme="light"]) .b7 { --ty-tiktok: #E6E8EE; } }
/* round 4: names never cut, the full read, quiet depth */
${R} .b7-card .b7-meta { flex-wrap: wrap; row-gap: 6px; }
${R} .b7-card .b7-meta > .b7-person, ${R} .b7-person { max-width: none; overflow: visible; text-overflow: clip; white-space: nowrap; flex: none; }
${R} .b7-c4learn { display: block; -webkit-line-clamp: unset; overflow: visible; white-space: normal; }
${R} .b7-card .c4-res { display: inline-flex; align-items: center; min-height: 26px; padding: 0 10px; border-radius: 999px; background: var(--surface); box-shadow: 0 0 0 1px var(--line-strong); color: var(--ink); font-weight: 600; }
${R} .b7-col { background: var(--b7-colbg); box-shadow: var(--sh-sunk); }
${R} .b7-col-h { position: sticky; top: 0; z-index: 2; background: var(--b7-colbg); border-radius: inherit; box-shadow: 0 8px 10px -10px rgba(0,0,0,.18); }
${R} .b7-col-h .b7-add { width: 36px; height: 36px; }
@media (max-width: 767px) {
  ${R} .b7-col { border-radius: 28px; }
  ${R} .b7-card { border-radius: 20px; }
  ${R} .b7-card .b7-more { width: 44px; height: 44px; top: 4px; right: 4px; background: transparent; box-shadow: none; }
  ${R} .b7-card .b7-title { font-size: 17px; line-height: 22px; }
  ${R} .b7-stages button[aria-current="true"] { background: var(--surface); color: var(--ink); box-shadow: 0 0 0 1px var(--line-strong); }
  ${R} .b7-types, ${R} .b7-stages { -webkit-mask-image: linear-gradient(to right, #000 calc(100% - 28px), transparent); mask-image: linear-gradient(to right, #000 calc(100% - 28px), transparent); }
  ${R} .b7-bar .l7-segc button { height: 40px; }
}
/* round 5 (Cole's audit): whole pictures in a sunk well, a day and a place as real buttons, nested corners, a dense Brief */
${R} .b7-col { border-radius: 24px; }
${R} .b7-card { border-radius: 16px; }
${R} .b7-hero .b7-thumb { border-radius: 10px; background: var(--bg-sunk); box-shadow: var(--sh-sunk); }
${R} .b7-hero .b7-thumb img { object-fit: contain; padding: 6px; box-sizing: border-box; }
${R} .b7-card .b7-more { border-radius: 999px; background: var(--surface); box-shadow: 0 0 0 1px var(--line), 0 1px 3px rgba(0,0,0,.12); z-index: 3; }
${R} .b7-col-h .b7-add { position: absolute; top: 6px; right: 8px; }
${R} .b7-col[data-col="brief"] .b7-cards { gap: 6px; }
${R} .b7-col[data-col="brief"] .b7-card { gap: 4px; padding: 10px 12px; }
${R} .b7-col[data-col="brief"] .b7-card .b7-title { font-size: 14.5px; line-height: 19px; }
${R} .b7-col[data-col="brief"] .b7-card .b7-meta { margin-top: 2px; }
${R} .b7-slots { display: grid; grid-template-columns: 1fr; gap: 6px; }
${R} .b7-slot { height: 40px; padding: 0 12px; gap: 8px; border-radius: 10px; border: 0; background: var(--surface); box-shadow: inset 0 0 0 1px var(--line-strong), 0 1px 2px rgba(0,0,0,.06); color: var(--ink); font: 600 13.5px var(--sans); }
${R} .b7-slot .ic { color: var(--ink-2); width: 15px; height: 15px; }
${R} .b7-slot span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
${R} .b7-slot:not(.set):hover { background: var(--bg-sunk); }
${R} .b7-slot.set { background: var(--bg-sunk); box-shadow: none; color: var(--ink); font-weight: 500; }
${R} .b7-slot.set .ic { color: var(--good, var(--ink-2)); }
${R} .b7-card .b7-title { display: block; -webkit-line-clamp: unset; overflow: visible; }
${R} .b7-slot { height: auto; min-height: 40px; padding: 8px 12px; align-items: center; }
${R} .b7-slot span { white-space: normal; overflow: visible; text-overflow: clip; line-height: 18px; }
${R} .b7-stages .sh { display: none; }
@media (max-width: 767px) {
  ${R} .b7-col { border-radius: 28px; }
  ${R} .b7-card { border-radius: 20px; }
  /* a phone card: a small whole picture beside the words, so two or three cards fit on a screen */
  ${R} .b7-card.pic { grid-template-columns: 84px minmax(0, 1fr); column-gap: 12px; }
  ${R} .b7-card.pic > * { grid-column: 1 / -1; }
  ${R} .b7-card.pic > .b7-hero { grid-column: 1; grid-row: 1 / span 2; margin: 0; align-self: start; }
  ${R} .b7-card.pic > .b7-ctop { grid-column: 2; grid-row: 1; padding-right: 40px; }
  ${R} .b7-card.pic > .b7-title { grid-column: 2; grid-row: 2; align-self: start; }
  ${R} .b7-card.pic .b7-hero .b7-thumb { width: 84px; aspect-ratio: 1; border-radius: 12px; }
  ${R} .b7-card.pic .b7-hero .b7-thumb img { padding: 4px; }
  ${R} .b7-card.pic .b7-hero .pr-art { font-size: 8px; padding: 6px; }
  ${R} .b7-card .b7-more { width: 36px; height: 36px; top: 8px; right: 8px; background: var(--surface); box-shadow: 0 0 0 1px var(--line); }
  ${R} .b7-card .b7-title { font-size: 16px; line-height: 21px; }
  ${R} .b7-slot { height: 44px; }
  /* every column tab on one row, nothing cut */
  ${R} .b7-stages { display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); gap: 2px; overflow: visible; -webkit-mask-image: none; mask-image: none; padding: 4px; margin: 0 0 10px; border-radius: 16px; background: var(--bg-sunk); box-shadow: var(--sh-sunk); }
  ${R} .b7-stages button { flex-direction: column; justify-content: center; gap: 0; height: 48px; padding: 0 2px; border-radius: 12px; font: 600 12px/1.2 var(--sans); min-width: 0; }
  ${R} .b7-stages button em { order: -1; padding: 0; background: none; font: 700 16px/1.2 var(--sans); color: var(--ink); }
  ${R} .b7-stages button[aria-current="true"] em { background: none; }
  ${R} .b7-stages .fl { display: none; }
  ${R} .b7-stages .sh { display: block; max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  /* the type is one picker on a phone, beside the sort; the filters on one row under them */
  ${R} .b7-types { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 8px; overflow: visible; margin: 0; padding: 0; -webkit-mask-image: none; mask-image: none; }
  ${R} .b7-types > .b7-tysel, ${R} .b7-types .b7-end { min-width: 0; }
  ${R} .b7-types .b7-end { display: contents; }
  ${R} .b7-types .l7-dd { width: 100%; height: 40px; }
  ${R} .b7-types .b7-div { display: none; }
  ${R} .b7-types .b7-chips { grid-column: 1 / -1; display: flex; gap: 8px; flex-wrap: wrap; }
  ${R} .b7-types .b7-chips .l7-chip { height: 40px; }
  ${R} .b7-answer, ${R} .b7-ans { font-size: 17px; line-height: 24px; }
  /* the stage tabs already name the column and its count, so the head block goes; the Day and Place buttons sit beside the picture */
  ${R} .b7-col-h { display: none; }
  ${R} .b7-col { padding-top: 10px; }
  ${R} .b7-card.pic > .b7-slots { grid-column: 2; grid-row: 3; }
  ${R} .b7-card.pic > .b7-hero { grid-row: 1 / span 3; }
  ${R} .b7-slot { min-height: 40px; height: auto; font-size: 14px; }
  ${R} .b7-types .b7-chips .l7-chip { height: 36px; }
  ${R} .b7-stages button { height: 44px; }
}
`;
