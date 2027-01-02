/* Production card v4 (2026-12-16): the card's fields, Inspo and photos, the ads as subtask rows, the lightbox, the
   review screen, the New brief form and My tasks. Tokens only (tokens.css, v7-system.css), light and dark from the
   tokens, a visible focus ring on everything you can press, targets 24px and up, nothing wider than a 320px phone.
   Construct taste: owned palette (the status dots own their hues), manners, hover without lift. */
const R = ':root[data-look="v7"]';
const FOCUS = 'outline: 2px solid var(--ink); outline-offset: 2px;';
export const CARD4_CSS = `
${R} .c4-fields { display: grid; grid-template-columns: 112px minmax(0, 1fr); gap: 2px 12px; align-items: start; margin-top: 12px; font-size: var(--t2); }
/* the fields stand under whose turn it is, and the sections before and after them keep the hairline between two sections */
${R} .b7p-sec + .c4-fields { margin-top: 16px; padding-top: 16px; box-shadow: inset 0 1px 0 var(--line); } ${R} .c4-fields + .b7p-sec { margin-top: 16px; box-shadow: inset 0 1px 0 var(--line); }
${R} .c4-fk { padding-top: 8px; min-height: var(--ctl-md); color: var(--muted); font-size: var(--t2); }
${R} .c4-fvw { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; min-width: 0; min-height: var(--ctl-md); }
${R} .c4-fvw .b7p-move { height: var(--ctl-md); }
${R} .c4-fv { display: inline-flex; align-items: center; gap: 8px; min-height: var(--ctl-md); max-width: 100%; padding: 4px 8px; margin-left: -8px; border: 0; border-radius: var(--r2); background: transparent; color: var(--ink); font: inherit; font-size: var(--t2); text-align: left; cursor: pointer; transition: background-color 120ms ease; }
${R} .c4-fv.wrap { white-space: normal; line-height: 1.45; }
${R} .c4-fv.ro { cursor: default; }
${R} .c4-fv.late { color: var(--bad); }
${R} .c4-fv.add { color: var(--muted); }
@media (hover: hover) { ${R} .c4-fv:not(.ro):hover { background: var(--surface-2); } }
${R} .c4-fv:focus-visible, ${R} .c4-date:focus-visible, ${R} .c4-ta:focus-visible, ${R} .c4-in:focus-visible { ${FOCUS} }
${R} .c4-ph { color: var(--muted); }
${R} .c4-datew { position: relative; display: inline-flex; align-items: center; flex: none; }
${R} .c4-datew .c4-fv { white-space: nowrap; }
${R} .c4-datein { position: absolute; left: 0; bottom: 0; width: 1px; height: 1px; opacity: 0; pointer-events: none; border: 0; padding: 0; }
${R} .c4-date { height: var(--ctl-md); padding: 0 8px; margin-left: -8px; border: 0; border-radius: var(--r2); background: transparent; color: var(--ink); font: inherit; font-size: var(--t2); color-scheme: light dark; cursor: pointer; }
@media (hover: hover) { ${R} .c4-date:hover { background: var(--surface-2); } }
${R} .c4-date.late { color: var(--bad); font-weight: 600; }
${R} .c4-late { color: var(--bad); font-size: var(--t1); font-weight: 600; }
${R} .c4-ta, ${R} .c4-in { width: 100%; padding: 8px 8px; border: 0; border-radius: var(--r2); background: var(--surface); color: var(--ink); font: inherit; font-size: var(--t2); line-height: 1.45; box-shadow: inset 0 0 0 1px var(--line-strong); resize: vertical; }
${R} .c4-pri { display: inline-flex; align-items: flex-end; gap: 2px; height: 13px; }
${R} .c4-pri i { width: 3px; border-radius: var(--r3); background: var(--line-strong); }
${R} .c4-pri i.on { background: var(--ink); }
${R} .c4-tag { display: inline-flex; align-items: center; min-height: 24px; padding: 0 8px; border-radius: var(--pill); background: var(--surface-2); color: var(--ink-2); font-size: var(--t1); font-weight: 500; }
${R} .b7p-acts .c4-next { font-size: var(--t2); color: var(--ink-2); font-weight: 500; flex: 1 1 200px; min-width: 0; text-wrap: pretty; }  /* the words give way, so the buttons stay on one row */
@media (max-width: 767px) { ${R} .b7p-acts:has(.b7p-whob) { flex-wrap: nowrap; } ${R} .b7p-acts:has(.b7p-whob) .c4-next { text-wrap: balance; } ${R} .b7p-acts .b7p-whob { flex: none; } }
@media (max-width: 767px) { ${R} .b7p-acts.many { flex-wrap: wrap; } ${R} .b7p-acts.many .c4-next { flex-basis: 100%; } ${R} .b7p-acts.many > :last-child { margin-left: auto; } }

/* what came back with the card, and the switches still off: plain rows under the strip, no box, no color of their own */
${R} .b7p-sec.c4-chg, ${R} .b7p-sec.c4-offs, ${R} .b7p-sec.c4-frw { padding: 16px 0 4px; }
${R} .b7p-crumb.more > :last-child, ${R} #c4-ads > h3 > .btn { margin-left: auto; }   /* a card that waits for nothing: ⋯ at the top, See the ads with the ads */
${R} .c4-chg > h3, ${R} .c4-offs > h3 { display: flex; align-items: baseline; gap: 8px; margin-bottom: 8px; }
${R} .c4-chg > h3 .n, ${R} .c4-offs > h3 .n { font-size: var(--t1); font-weight: 400; color: var(--muted); }
${R} .c4-chg .why { margin: 0 0 8px; font-size: var(--t2); line-height: 1.45; color: var(--ink); overflow-wrap: anywhere; text-wrap: pretty; }
${R} .c4-chg ul, ${R} .c4-offs ul { margin: 0; padding: 0; list-style: none; }
${R} .c4-chg li + li, ${R} .c4-offs li + li { box-shadow: inset 0 1px 0 var(--line); }
${R} .c4-chgr { display: grid; grid-template-columns: 48px minmax(0, 1fr) 16px; gap: 8px; align-items: start; width: 100%; min-height: var(--hit); padding: 12px 0; border: 0; background: none; color: var(--ink); font: inherit; font-size: var(--t2); line-height: 1.45; text-align: left; }
${R} button.c4-chgr { cursor: pointer; }
${R} .c4-chgr > b { font-weight: 600; white-space: nowrap; }
${R} .c4-chgr > span:first-child { grid-column: 1 / 3; }
${R} .c4-chgr > span { overflow-wrap: anywhere; }
/* a note is a line: its tick, the ad once, its number when the ad has more than one, its words */
${R} .c4-chg .nums .c4-chgr { grid-template-columns: 48px 12px minmax(0, 1fr) 16px; } ${R} .c4-chg .nums .c4-chgr > span:first-child { grid-column: 1 / 4; }
${R} .c4-chgr .num { font-style: normal; color: var(--muted); }
${R} .c4-chg .ticks li { display: flex; align-items: flex-start; }
${R} .c4-chg .l7-tk { flex: none; grid-template-columns: 24px; gap: 0; align-items: center; width: 40px; height: var(--hit); padding: 0; margin: 0; border-radius: var(--r3); }
${R} .c4-chg .l7-tk-in { left: 0; } ${R} .c4-chg .l7-tk-t { display: none; }
@media (hover: hover) { ${R} .c4-chg .l7-tk:hover { background: none; } ${R} .c4-chg .l7-tk:hover .l7-tk-b { border-color: var(--ink-2); } }
${R} .c4-chg li.done .c4-chgr > span { color: var(--muted); text-decoration: line-through; text-decoration-thickness: 1px; }
${R} .c4-chgr small, ${R} .c4-offs small { display: block; font-size: var(--t1); color: var(--muted); }
${R} .c4-chgr .ic { width: 16px; height: 16px; align-self: center; color: var(--muted); }
${R} .c4-chgr:focus-visible { ${FOCUS} }
@media (hover: hover) { ${R} button.c4-chgr:hover { color: var(--ink); } ${R} button.c4-chgr:hover .ic { color: var(--ink); } }
${R} .c4-offs li { display: flex; align-items: center; gap: 12px; min-height: var(--hit); padding: 8px 0; font-size: var(--t2); }
${R} .c4-offs li > span { flex: 1; min-width: 0; overflow-wrap: anywhere; font-weight: 500; }
${R} .c4-offs small { font-weight: 400; }
/* why files stayed in Frame: the kit's one warning box, its two ways out at the end */
${R} .l7-warn > .c4-frb { display: flex; flex: none; align-self: center; gap: 8px; } @media (max-width: 480px) { ${R} .l7-warn > .c4-frb { flex-wrap: wrap; max-width: 100%; } }
${R} #c4-ads > .l7-warn { margin-bottom: 12px; }
/* the question before an ad goes on: what the client reads, word for word */
${R} .c4-onb { display: grid; gap: 12px; }
${R} .c4-onb p { margin: 0; font-size: var(--t2); line-height: 1.45; color: var(--ink); overflow-wrap: anywhere; }
${R} .c4-onb p span { color: var(--muted); }

/* the brief: idea, rules, the full brief folded, then Inspo and photos */
${R} .c4-refs { margin-top: 16px; }
${R} .c4-refs h4 { color: var(--ink); display: flex; align-items: baseline; gap: 8px; margin: 0 0 12px; font-size: var(--t2); font-weight: 600; }
${R} .c4-refs h4 span { font-weight: 400; color: var(--ink-2); font-size: var(--t1); }
${R} .c4-refgrid { display: grid; grid-template-columns: repeat(auto-fill, minmax(112px, 1fr)); gap: 12px; }
${R} .c4-refw { position: relative; min-width: 0; }
${R} .c4-ref { display: grid; gap: 2px; width: 100%; padding: 0; border: 0; background: none; color: var(--ink); font: inherit; text-align: left; cursor: pointer; border-radius: var(--r2); }
${R} .c4-ref:focus-visible { ${FOCUS} }
${R} .c4-ref .im { display: grid; place-items: center; aspect-ratio: 4 / 5; overflow: hidden; border-radius: var(--r2); background: var(--sunk); box-shadow: inset 0 0 0 1px var(--line); margin-bottom: 4px; }
${R} .c4-ref .im img { width: 100%; height: 100%; object-fit: cover; display: block; }
${R} .c4-ref .im .ic { width: 20px; height: 20px; color: var(--muted); }
${R} .c4-ref b { font-size: var(--t1); font-weight: 600; line-height: 1.35; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; overflow-wrap: anywhere; }
${R} .c4-ref .k { font-size: var(--t1); color: var(--ink-2); }
${R} .c4-ref.add .im { background: transparent; box-shadow: inset 0 0 0 1.5px var(--line-strong); border: 0; }
@media (hover: hover) { ${R} .c4-ref:hover .im { box-shadow: inset 0 0 0 1px var(--line-strong); } ${R} .c4-ref.add:hover .im { background: var(--surface-2); } }
${R} .c4-refx { position: absolute; top: 6px; right: 6px; display: grid; place-items: center; width: 28px; height: 28px; border: 0; border-radius: 50%; background: color-mix(in oklab, var(--surface) 88%, transparent); color: var(--ink); cursor: pointer; opacity: 0; transition: opacity 120ms ease; box-shadow: 0 0 0 1px var(--line); }
${R} .c4-refx .ic { width: 14px; height: 14px; }
${R} .c4-refw:hover .c4-refx, ${R} .c4-refw:focus-within .c4-refx { opacity: 1; }
@media (hover: none) { ${R} .c4-refx { display: none; } }
${R} .c4-refx:focus-visible { ${FOCUS} opacity: 1; }
${R} .c4-filein { position: absolute; width: 1px; height: 1px; opacity: 0; pointer-events: none; }

/* the ads as subtask rows */
/* the ads sit on their own tinted panel so this section reads apart from the brief and comments */
${R} .b7p-main > #c4-ads, ${R} #c4-ads { margin: 16px -12px 0; padding: 16px 12px 12px; border-radius: var(--r2); background: var(--surface-2); box-shadow: none; }
${R} #c4-ads + .b7p-sec { box-shadow: none; }
${R} #c4-ads > h3 { display: flex; align-items: baseline; gap: 8px; }
${R} #c4-ads > h3 .n { font-family: var(--font, inherit); font-size: var(--t1); font-weight: 400; color: var(--muted); }
${R} .c4-rows { display: grid; box-shadow: inset 0 1px 0 var(--line), inset 0 -1px 0 var(--line); }
${R} .c4-row + .c4-row { box-shadow: inset 0 1px 0 var(--line); }
${R} .c4-row.x { background: var(--tile-a); }
${R} .c4-r1 { display: grid; grid-template-columns: 44px minmax(0, 1fr) auto 72px 56px 32px; align-items: center; gap: 12px; padding: 8px 12px 8px 8px; min-height: 64px; }
${R} .c4-pic { display: grid; place-items: center; width: 44px; height: 55px; padding: 0; border: 0; border-radius: var(--r3); overflow: hidden; background: var(--sunk); cursor: pointer; box-shadow: inset 0 0 0 1px var(--line); }
${R} .c4-pic > * { width: 100%; height: 100%; }
${R} .c4-pic img { object-fit: cover; }
${R} .c4-pic.none { color: var(--muted); }
${R} .c4-pic.none .ic { width: 16px; height: 16px; }
${R} .c4-pic:focus-visible, ${R} .c4-tt:focus-visible, ${R} .c4-addrow:focus-visible, ${R} .c4-inl:focus-visible { ${FOCUS} }
${R} .c4-tt { display: grid; gap: 2px; min-width: 0; padding: 4px 8px; margin-left: -8px; border: 0; border-radius: var(--r2); background: none; color: var(--ink); font: inherit; text-align: left; cursor: pointer; }
@media (hover: hover) { ${R} .c4-tt:hover { background: var(--surface-2); } }
${R} .c4-tt .n { font-size: var(--t2); font-weight: 600; }
${R} .c4-tt .hd { font-size: var(--t2); color: var(--ink); line-height: 1.4; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
${R} .c4-tt .hd.none { color: var(--muted); }
${R} .c4-pill { display: inline-flex; align-items: center; gap: 4px; min-height: 24px; padding: 0 8px; border-radius: var(--pill); font-size: var(--t1); font-weight: 600; white-space: nowrap; background: var(--surface-2); color: var(--ink-2); }
${R} .c4-pill .ic { width: 12px; height: 12px; }
${R} .c4-pill.good { background: var(--good-bg); color: var(--good); }
${R} .c4-pill.warn { background: var(--warn-bg); color: var(--warn); }
${R} .c4-pill.info { background: var(--surface-2); color: var(--ink); box-shadow: inset 0 0 0 1px var(--line-strong); }
${R} .c4-who { font-size: var(--t1); color: var(--ink-2); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
${R} .c4-who.none, ${R} .c4-due { font-size: var(--t1); color: var(--muted); white-space: nowrap; }
${R} .c4-spec { display: grid; gap: 8px; padding: 2px 16px 16px 64px; }
${R} .c4-kv { display: grid; grid-template-columns: 72px minmax(0, 1fr); gap: 8px; font-size: var(--t2); line-height: 1.5; }
${R} .c4-kv b { font-weight: 500; color: var(--muted); }
${R} .c4-meta { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; margin-top: 2px; font-size: var(--t1); color: var(--muted); }
${R} .c4-inl { display: inline-flex; align-items: center; gap: 8px; min-height: 28px; padding: 2px 12px 2px 2px; border: 0; border-radius: var(--r2); background: var(--surface-2); color: var(--ink); font: inherit; font-size: var(--t1); font-weight: 500; text-decoration: none; cursor: pointer; }
${R} .c4-inl img { width: 24px; height: 30px; border-radius: var(--r3); object-fit: cover; }
${R} .c4-inl .ic { width: 12px; height: 12px; }
${R} .c4-addrow { display: inline-flex; align-items: center; gap: 8px; min-height: var(--ctl-md); margin-top: 8px; padding: 0 8px; border: 0; border-radius: var(--r2); background: none; color: var(--ink-2); font: inherit; font-size: var(--t2); cursor: pointer; }
${R} .c4-addrow .ic { width: 14px; height: 14px; }
${R} .c4-r1 > :nth-child(6) .btn, ${R} .c4-r1 > :nth-child(6) button { min-width: 32px; min-height: var(--ctl-md); }
${R} .c4-lbf { display: flex; justify-content: flex-start; align-items: center; gap: 12px; padding: 0 20px 16px; }
${R} .c4-lbf .ct { font-size: var(--t2); color: var(--ink-2); }
@media (hover: hover) { ${R} .c4-addrow:hover { background: var(--surface-2); color: var(--ink); } }

/* the board and the list: priority mark, result chip and learning line on a Live card */
${R} .b7-c4res { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; margin-top: 8px; }
${R} .b7-c4learn { margin: 4px 0 0; font-size: var(--t1); line-height: 1.45; color: var(--ink-2); }

/* My tasks */
${R} .c4-mine { display: grid; gap: 24px; }
${R} .c4-mine h3 { display: flex; align-items: baseline; gap: 8px; margin: 0 0 8px; font-family: var(--display); font-size: var(--t2); font-weight: 600; }
${R} .c4-mine h3 span { font-family: var(--font, inherit); font-size: var(--t1); color: var(--muted); font-weight: 400; }

/* lightbox and review: full screen over the card (above the sheet host, 50; under the toasts, 80, so Note pinned and Undo show) */
${R} .c4-lb, ${R} .c4-rv { position: fixed; inset: 0; z-index: 70; display: flex; flex-direction: column; background: var(--bg); color: var(--ink); animation: c4in 160ms var(--ease-out, ease-out); }
${R} .c4-lb { background: color-mix(in oklab, var(--bg) 94%, transparent); -webkit-backdrop-filter: blur(6px); backdrop-filter: blur(6px); }
@keyframes c4in { from { opacity: 0; } to { opacity: 1; } }
@media (prefers-reduced-motion: reduce) { ${R} .c4-lb, ${R} .c4-rv { animation: none; } }
${R} .c4-x, ${R} .c4-ar { display: grid; place-items: center; flex: none; width: var(--hit); height: var(--hit); border: 0; border-radius: 50%; background: var(--surface); color: var(--ink); cursor: pointer; box-shadow: inset 0 0 0 1px var(--line); }
${R} .c4-x .ic, ${R} .c4-ar .ic { width: 18px; height: 18px; }
${R} .c4-ar[disabled] { opacity: .55; cursor: default; }
${R} .c4-x:focus-visible, ${R} .c4-ar:focus-visible { ${FOCUS} }
@media (hover: hover) { ${R} .c4-x:hover, ${R} .c4-ar:not([disabled]):hover { background: var(--surface-2); } }
${R} .c4-lbt { display: flex; align-items: center; gap: 12px; padding: 16px 20px; }
${R} .c4-lbt .t { display: grid; gap: 2px; flex: 1; min-width: 0; }
${R} .c4-lbt .t b { font-size: var(--t2); }
${R} .c4-lbt .t span, ${R} .c4-lbt .ct { font-size: var(--t2); color: var(--muted); }
${R} .c4-lbs { flex: 1; min-height: 0; display: flex; align-items: center; justify-content: center; gap: 16px; padding: 0 20px 24px; }
${R} .c4-lbs figure { margin: 0; flex: 1; min-width: 0; height: 100%; display: grid; place-items: center; }
${R} .c4-lbs figure img, ${R} .c4-lbs figure video { width: auto; height: auto; max-width: 100%; max-height: calc(100dvh - 110px); object-fit: contain; border-radius: var(--r2); box-shadow: 0 12px 40px var(--amb); }

${R} .c4-rvtop { display: flex; align-items: center; gap: 12px; padding: 12px 20px; box-shadow: inset 0 -1px 0 var(--line); }
${R} .c4-rvtop .t { display: grid; gap: 1px; min-width: 0; flex: 0 1 auto; }
${R} .c4-rvtop .t b { font-size: var(--t2); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
${R} .c4-rvtop .t span { font-size: var(--t1); color: var(--muted); }
${R} .c4-tabs { display: flex; gap: 4px; margin: 0 auto; overflow-x: auto; scrollbar-width: none; }
/* the ads are the kit's chips, with the decision's dot in front (in the chip's own ink, so it shows on the picked one too) */
${R} .c4-tabs .l7-chip { flex: none; }
${R} .c4-tabs i { width: 8px; height: 8px; border-radius: 50%; background: currentColor; opacity: .5; }
${R} .c4-tabs i:is(.ok, .ch) { opacity: 1; }
${R} .c4-tabs i.ch { background: var(--warn-dot); }
${R} .c4-rvb { flex: 1; min-height: 0; display: grid; grid-template-columns: minmax(0, 1fr) 340px; }
${R} .c4-stage { min-width: 0; min-height: 0; display: flex; flex-direction: column; align-items: center; gap: 12px; padding: 16px 20px; background: radial-gradient(120% 90% at 50% 40%, transparent 55%, color-mix(in oklab, var(--ink) 6%, transparent)), var(--sunk); overflow: auto; }
${R} .c4-stage > .l7-segc { flex: none; }
${R} .c4-pair { flex: 1; min-height: 0; width: 100%; display: flex; justify-content: center; align-items: center; gap: 20px; }
${R} .c4-fig { margin: 0; display: grid; gap: 8px; justify-items: center; min-width: 0; max-height: 100%; }
${R} .c4-pair.two { max-width: 900px; margin: 0 auto; }
@media (min-width: 768px) { ${R} .c4-pair.two > .c4-fig { flex: 1 1 0; } }
${R} .c4-fig figcaption { font-size: var(--t1); color: var(--muted); }
${R} .c4-cv { position: relative; display: block; line-height: 0; user-select: none; -webkit-user-select: none; touch-action: none; }
${R} .c4-cv.can { cursor: crosshair; }
${R} .c4-cv img, ${R} .c4-cv video { display: block; max-width: min(100%, 560px); max-height: calc(100dvh - 230px); width: auto; height: auto; border-radius: var(--r3); box-shadow: 0 1px 2px rgba(0,0,0,.08), 0 6px 14px -6px rgba(0,0,0,.16), 0 24px 48px -16px rgba(0,0,0,.28); }
${R} .c4-pair.two .c4-cv img { max-width: min(100%, 420px); }
${R} .c4-art { display: grid; place-items: center; width: 320px; aspect-ratio: 4 / 5; border-radius: var(--r3); background: var(--surface-2); color: var(--muted); font-size: var(--t2); line-height: 1.4; padding: 20px; text-align: center; }
${R} .c4-pin { position: absolute; z-index: 2; display: grid; place-items: center; width: 26px; height: 26px; margin: -13px 0 0 -13px; padding: 0; border: 2px solid var(--surface); border-radius: 50%; background: var(--accent, #F26411); color: #fff; font: 700 var(--t1)/1 var(--font, sans-serif); cursor: pointer; box-shadow: 0 2px 8px rgba(0,0,0,.3); }
${R} .c4-pin.f { background: var(--ink); color: var(--surface); }
${R} .c4-pin.hi { outline: 3px solid color-mix(in oklab, var(--accent, #F26411) 40%, transparent); }
${R} .c4-pin:focus-visible { ${FOCUS} }
${R} .c4-pin.new { cursor: default; }
${R} .c4-box { position: absolute; z-index: 1; border: 2px solid var(--accent, #F26411); border-radius: var(--r3); background: color-mix(in oklab, var(--accent, #F26411) 4%, transparent); pointer-events: none; }
${R} .c4-box.hi { box-shadow: 0 0 0 3px color-mix(in oklab, var(--accent, #F26411) 30%, transparent); }
${R} .c4-box.f { border-color: var(--ink); background: transparent; }
${R} .c4-box.tmp { border-style: dashed; }
${R} .c4-pop { position: absolute; z-index: 3; width: 260px; max-width: calc(100vw - 40px); display: grid; gap: 8px; padding: 12px; border-radius: var(--r2); background: var(--surface); line-height: 1.4; box-shadow: 0 0 0 1px var(--line), 0 14px 40px var(--amb); cursor: default; }
${R} .c4-pop textarea { width: 100%; padding: 8px; border: 0; border-radius: var(--r2); background: var(--surface-2); color: var(--ink); font: inherit; font-size: var(--t2); resize: none; }
${R} .c4-pop textarea:focus-visible { ${FOCUS} }
${R} .c4-pop .r { display: flex; align-items: center; gap: 8px; }
${R} .c4-pop .r small { flex: 1; color: var(--muted); font-size: var(--t1); }
${R} .c4-side { min-height: 0; overflow-y: auto; padding: 16px 20px 24px; display: grid; gap: 20px; align-content: start; background: var(--surface); box-shadow: inset 1px 0 0 var(--line); }
${R} .c4-side h5 { margin: 0 0 8px; font-size: var(--t2); font-weight: 600; color: var(--ink); }
${R} .c4-say { display: grid; gap: 8px; }
${R} .c4-say > div { display: grid; gap: 1px; font-size: var(--t2); line-height: 1.45; }
${R} .c4-say b { font-size: var(--t1); color: var(--muted); font-weight: 500; }
${R} .c4-rl { margin: 0; padding-left: 20px; display: grid; gap: 4px; font-size: var(--t2); line-height: 1.45; color: var(--ink-2); }
${R} .c4-hint { margin: 0; font-size: var(--t2); color: var(--muted); line-height: 1.45; }
${R} .c4-note { display: grid; grid-template-columns: 24px minmax(0, 1fr) auto; gap: 8px; align-items: start; padding: 8px; margin: 0 -8px; border-radius: var(--r2); cursor: pointer; }
${R} .c4-note + .c4-note { margin-top: 2px; }
${R} .c4-note.hi { background: var(--surface-2); }
${R} .c4-note:focus-visible { ${FOCUS} }
@media (hover: hover) { ${R} .c4-note:hover { background: var(--surface-2); } }
${R} .c4-note .nb { font-size: var(--t2); line-height: 1.45; display: grid; gap: 2px; }
${R} .c4-note .nb small { font-size: var(--t1); color: var(--muted); }
${R} .c4-note.done .nb { color: var(--muted); }
${R} .c4-pn { display: grid; place-items: center; width: 22px; height: 22px; border-radius: 50%; background: var(--accent, #F26411); color: #fff; font-size: var(--t1); font-weight: 700; }
${R} .c4-pn.f { background: var(--ink); color: var(--surface); }
${R} .c4-pn.all { background: none; color: var(--ink-2); } ${R} .c4-pn.all .ic { width: 18px; height: 18px; }   /* about the whole ad: no spot on the picture, so no number */
${R} .c4-vers { display: flex; flex-wrap: wrap; gap: 8px; }
${R} .c4-foot { display: flex; align-items: center; gap: 8px; padding: 12px 20px; padding-bottom: max(12px, env(safe-area-inset-bottom)); box-shadow: inset 0 1px 0 var(--line); background: var(--surface); }
${R} .c4-foot .c4-now { padding: 0; border: 0; background: none; font: inherit; font-weight: 600; color: var(--ink); cursor: pointer; text-decoration: underline; text-decoration-color: color-mix(in oklab, currentColor 30%, transparent); text-underline-offset: 3px; text-decoration-thickness: 1.5px; border-radius: var(--r3); }
${R} .c4-foot .c4-now:hover { text-decoration-color: currentColor; }
${R} .c4-foot .c4-now { position: relative; } ${R} .c4-foot .c4-now::after { content: ''; position: absolute; inset: -16px -6px -8px; }  /* a finger's size; the buttons are right under it on a phone */
${R} .c4-foot .c4-now:focus-visible { ${FOCUS} }
${R} .c4-foot .st { flex: 1; font-size: var(--t2); color: var(--ink-2); min-width: 0; }
${R} .c4-kbd { margin-left: 8px; padding: 1px 8px; border-radius: var(--r3); border: 1px solid currentColor; background: transparent; color: inherit; font: 700 var(--t1)/1.3 var(--font, sans-serif); }

@media (max-width: 900px) {
  ${R} .c4-rvb { grid-template-columns: minmax(0, 1fr); grid-template-rows: minmax(0, 1fr) auto; }
  ${R} .c4-side { max-height: 38dvh; box-shadow: inset 0 1px 0 var(--line); }
  ${R} .c4-pair.two { flex: none; flex-direction: column; }  /* as tall as both, and the stage scrolls: never up over the switch */
}
@media (max-width: 640px) {
  ${R} .c4-fields { grid-template-columns: 92px minmax(0, 1fr); }
  ${R} .c4-r1 { grid-template-columns: 44px minmax(0, 1fr) 32px; grid-template-areas: "pic tt menu" "pic meta meta"; row-gap: 4px; }
  ${R} .c4-r1 > .c4-pic { grid-area: pic; }
  ${R} .c4-r1 > .c4-tt { grid-area: tt; }
  ${R} .c4-r1 > :nth-child(6) { grid-area: menu; }
  ${R} .c4-r1 > .c4-pill { grid-area: meta; justify-self: start; }
  ${R} .c4-r1 > .c4-who, ${R} .c4-r1 > .c4-due { display: none; }
  ${R} .c4-spec { padding-left: 16px; }
  ${R} .c4-kv { grid-template-columns: 64px minmax(0, 1fr); }
  ${R} .c4-refgrid { grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; }
  ${R} .c4-rvtop { flex-wrap: wrap; padding: 12px 12px; gap: 8px; }
  ${R} .c4-rvtop .t { flex: 1; }
  ${R} .c4-tabs { order: 3; width: 100%; margin: 0; }
  ${R} .c4-stage { padding: 8px; }
  /* the whole ad fits between the top and the words: a finger on it pins a note, so it cannot scroll a cut ad into view */
  ${R} .c4-stage { container-type: size; } ${R} .c4-cv img, ${R} .c4-cv video { max-height: min(44dvh, 100cqh); }
  ${R} .c4-stage:has(> .l7-segc) .c4-cv img, ${R} .c4-stage:has(> .l7-segc) .c4-cv video { max-height: min(44dvh, calc(100cqh - 56px)); }
  ${R} .c4-pair.two .c4-cv img { max-height: 30dvh; }
  ${R} .c4-side { max-height: 30dvh; }
  ${R} .c4-pop { position: fixed; left: 12px !important; right: 12px !important; top: auto !important; bottom: calc(var(--foot-h, 112px) + 8px) !important; width: auto; max-width: none; max-height: 30dvh; box-shadow: 0 0 0 1px var(--line-strong), 0 -8px 30px var(--amb); }
  ${R} .c4-foot { flex-wrap: wrap; padding: 12px 12px; }
  ${R} .c4-foot .c4-ar { display: none; }
  ${R} .c4-foot .st { order: -1; flex-basis: 100%; }
  ${R} .c4-foot .l7-btn { flex: 1; }
  ${R} .c4-kbd { display: none; }
  ${R} .c4-lbs { gap: 8px; padding: 0 8px 16px; }
  ${R} .c4-lbt { flex-wrap: wrap; }
}

/* review messages live in the action bar */
${R} .c4-msg { display: inline-flex; align-items: center; gap: 8px; color: var(--ink); font-weight: 500; text-wrap: balance; }
@media (min-width: 768px) { ${R} .c4-msg, ${R} .c4-msg + .c4-now { vertical-align: middle; } ${R} .c4-msg + .c4-now { margin-left: 8px; } }
${R} .c4-msg .ic { width: 15px; height: 15px; flex: none; }
${R} .c4-msg.good .ic { color: var(--ink); }
${R} .c4-msg.bad { color: var(--bad); }
${R} .c4-msg .c4-undo { flex: none; margin-left: 4px; }
${R} .c4-msg .c4-undo .ic { width: 16px; height: 16px; color: inherit; }
${R} .b7p-who { max-width: 100%; }
${R} .b7p-who > span { display: inline-flex; align-items: center; gap: 8px; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
${R} .b7p-who .wn-no .ic { color: inherit; }
/* the card name stands clearly above the fields */
${R} .b7p-title { font-size: var(--t4); line-height: 1.2; letter-spacing: -0.015em; }
@media (max-width: 767px) { ${R} .b7p-title { font-size: var(--t3); } ${R} .b7p-acts:not(.many) .c4-next { flex: 1 1 96px; } ${R} .b7p-main > .b7p-acts { box-shadow: inset 0 1px 0 var(--line), 0 10px 14px -10px rgba(0,0,0,.22); } }
/* a clear step between levels: section headings over 15px content over 12-13px labels */
`;
