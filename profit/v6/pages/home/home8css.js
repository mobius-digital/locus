/* The new Home's own rules (pages/home/home8.js), from the approved picture, on the design system (profit/DESIGN.md). Its
   cards, tiles, tables, keys, buttons and menus are the kit's (v7-system.css); what is here is the warm night of the answer
   panel, its chart, and where things stand. The new All brands and the owner's Today use the same panel and grid. Layout
   follows the page's own width (a container query), so a laptop with the menu open gets the same care as a wide desk. */
const GRAIN = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='220' height='220'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 .16 0'/%3E%3C/filter%3E%3Crect width='220' height='220' filter='url(%23n)'/%3E%3C/svg%3E")`;
export const HOME8_CSS = `
.h8 { --night: #160D08; --cream: #FFF6EF; --cream-2: #DCCABD; container: h8 / inline-size; font-size: var(--t2); line-height: 20px; }
.h8 h2, .h8 h3, .h8 p, .h8 dl, .h8 dd, .h8 dt { margin: 0; max-width: none; }
.h8 .sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
.h8 a { color: inherit; text-decoration: none; }
.h8-grid { display: grid; grid-template-columns: minmax(0, 1fr) 372px; gap: var(--gap); align-items: stretch; grid-template-areas: "hero do" "four money" "month month"; }
.h8-slot { min-width: 0; display: flex; flex-direction: column; } .h8-slot > * { flex: 1; }
.h8-slot.a-hero { grid-area: hero; } .h8-slot.a-do { grid-area: do; position: relative; z-index: 6; } .h8-slot.a-four { grid-area: four; } .h8-slot.a-money { grid-area: money; } .h8-slot.a-month { grid-area: month; }
/* the kit's card: text starts 24px in, tiles and tables 12 */
.h8-card > p { color: var(--ink-2); text-wrap: pretty; } .h8-card > p:last-child { padding-bottom: 12px; }
.h8 .go { display: inline-flex; align-items: center; gap: 2px; font-weight: 600; color: var(--ink); white-space: nowrap; } .h8 .go .ic, .h8 .more .ic { width: 16px; height: 16px; transition: transform var(--d-fast) var(--ease-out); }
@media (hover: hover) { .h8 .go:hover .ic, .h8 .more:hover .ic { transform: translateX(2px); } }
.h8 .l7-card-h .go { margin-left: auto; min-height: 36px; margin-block: -7px; } .h8 .l7-card-h > .l7-btn { margin-block: -7px; } .h8 .go:focus-visible, .h8 .more:focus-visible { outline-offset: 4px; border-radius: var(--r3); }

/* waiting and failed */
.h8-wait { min-height: 240px; padding: 24px; display: grid; gap: 16px; align-content: start; }
.h8-wait i { display: block; height: 18px; border-radius: var(--r3); background: color-mix(in oklab, var(--ink) 8%, transparent); width: 60%; animation: h8wait 1.6s ease-in-out infinite; } .h8-wait i:first-child { width: 34%; } .h8-wait i:last-child { width: 82%; height: 96px; border-radius: var(--r2); }
.h8-wait.dark { border-radius: var(--r1); background: linear-gradient(180deg, #22130A, #160D08 58%, #100805); margin: 20px calc(-40px - var(--gap)) 20px 0; min-height: 520px; } .h8-wait.dark i { background: rgba(255,235,220,.12); }
@keyframes h8wait { 50% { opacity: .45; } }

/* 1. the answer. On a wide desk the card beside it stands over its right edge */
.h8-hero { position: relative; overflow: hidden; isolation: isolate; color: var(--cream); border-radius: var(--r1); padding: 24px 88px 0 24px; margin: 20px calc(-40px - var(--gap)) 20px 0; display: flex; flex-direction: column;
  background: linear-gradient(180deg, #22130A 0%, var(--night) 58%, #100805 100%); box-shadow: inset 0 1px 0 rgba(255,225,200,.10), 0 26px 40px -34px rgba(60,30,10,.46); }
.h8-hero::after { content: ''; position: absolute; inset: 0; pointer-events: none; opacity: .5; mix-blend-mode: overlay; z-index: 3; background-image: ${GRAIN}; }
.h8-hero > * { position: relative; z-index: 4; }
.h8-hero :focus-visible { outline-color: var(--cream); }
.h8-hero .eye { line-height: 18px; color: var(--cream-2); } .h8-hero .seen { margin-top: 4px; color: var(--cream-2); } .h8-hero .on-phone { display: none; }
.h8-hero h2 { font-family: var(--display); font-weight: 700; font-size: var(--t5); line-height: 56px; letter-spacing: -.03em; text-wrap: balance; } .h8-hero h2 em { font-style: normal; color: var(--ember); } .h8-hero h2 .l7-num { line-height: inherit; letter-spacing: inherit; }
.h8-hero.tone-mid h2 em { color: inherit; } .h8-hero.tone-bad h2 em { color: #FF7D6E; }
.h8-hero .sub { color: var(--cream-2); margin-top: 8px; text-wrap: balance; } .h8-hero .sub b { color: var(--cream); font-weight: 600; } .h8-hero .sub a { color: var(--cream); text-decoration: underline; text-underline-offset: 3px; }
.h8-chart { position: relative; flex: 1 1 272px; margin: 8px 0 12px; outline: none; border-radius: var(--r2); min-height: 272px; max-height: 640px; } .h8-chart > .wk { position: absolute; left: 0; top: 0; } .h8-chart:focus-visible { box-shadow: 0 0 0 2px var(--night), 0 0 0 4px var(--cream); }
.wk { display: block; overflow: visible; } .wk text { font-family: var(--sans); fill: var(--cream); font-variant-numeric: proportional-nums; }
.wk .cap { font-size: var(--t2); font-weight: 500; } .wk .d { fill: var(--cream-2); font-weight: 400; } .wk .big { font-family: var(--display); font-weight: 700; } .wk .lab { font-size: var(--t2); fill: var(--cream-2); } .wk .lab.g { fill: var(--cream); font-weight: 600; }
.wk .val { font-size: var(--t2); font-weight: 600; paint-order: stroke; stroke: var(--night); stroke-opacity: .72; stroke-width: 4px; stroke-linejoin: round; } .wk .val.sm { font-size: var(--t1); } .wk .val.in { fill: #1D0F07; stroke: none; } .wk .was { fill: none; stroke: #B09E91; stroke-width: 1.5; stroke-dasharray: 5 4; stroke-linejoin: round; } .wk .run { fill: none; stroke: #F3E2D6; stroke-width: 2.5; stroke-linejoin: round; stroke-linecap: round; } .wk .pt { fill: #F3E2D6; } .wk .pt, .wk.pick .pt:not(.on) { opacity: 0; } .wk .pt.on { opacity: 1; } .wk .val.bad, .wk .day.bad { fill: #FF9B8E; } .wk .day { font-size: var(--t1); fill: var(--cream-2); } .wk .day.hit { fill: var(--cream); font-weight: 600; } .wk .day.bad { font-weight: 600; }
/* a line chart: the days are the loudest line, the goal and break-even stand back */
.wk.ln .goal { stroke-width: 1.25; stroke-opacity: .55; } .wk.ln .be { stroke-width: 1.5; stroke-opacity: .6; } .wk.ln .case { stroke-opacity: 0; } .wk .case.be-c { stroke-width: 4; } .wk.ln .run { stroke-width: 3; }
.wk .floor { stroke: rgba(255,235,220,.42); stroke-width: 1; fill: none; } .wk .goal { stroke: var(--cream); stroke-width: 2; fill: none; } .wk .be { stroke: #EBDCD0; stroke-width: 2; stroke-dasharray: .1 5; stroke-linecap: round; fill: none; } .wk .run.low { stroke: #FF6A5A; } .wk .pt.low { fill: #FF6A5A; } .wk .lost { fill: #FF5A4A; fill-opacity: .34; } .wk .case { stroke: var(--night); stroke-opacity: .55; stroke-width: 4; fill: none; }
.wk .gap { stroke: #B09E91; stroke-width: 2; stroke-dasharray: 2 3; fill: none; } .wk .snip { stroke: var(--night); stroke-width: 3; fill: none; }
.wk [data-i] { transition: opacity var(--d-fast) ease; } .wk.pick g[data-i]:not(.on) { opacity: .42; }
.h8-chart .vtip-guide { background: rgba(255,235,220,.42); }
.h8-sum { grid-area: sum; } .h8-sum[hidden] { display: none; }
/* the sum: four facts beside the answer, each the size of a tile's number */
.h8-foot { margin-top: auto; } .h8-eqw { border-top: 1px solid rgba(255,235,220,.14); padding: 16px 0 20px; }
.h8-eq { display: grid; grid-template-columns: auto 20px auto 20px auto 20px auto; justify-content: space-between; align-items: start; }
.h8-eq dt { color: var(--cream-2); white-space: nowrap; }
.h8-eq .l7-num { font-size: var(--t4); font-weight: 750; line-height: 32px; } .h8-eq .none { color: var(--cream-2); }
.h8-eq .c { font-size: var(--t1); line-height: 18px; color: var(--cream-2); white-space: nowrap; } .h8-eq .c b { font-weight: 600; color: var(--cream); } .h8-eq .res.neg .l7-num { color: #FF8B7A; }
.h8 .ar { display: inline-block; width: 8px; height: 7px; margin-right: 4px; fill: currentColor; transform: translateY(-1px); }
.h8-eq .op { font-family: var(--display); font-weight: 600; font-size: var(--t4); line-height: 32px; margin-top: 20px; text-align: center; color: var(--cream-2); }
.h8-foot .why, .h8-foot .scope { line-height: 18px; color: var(--cream-2); } .h8-foot .why { margin-top: 12px; } .h8-foot .why a { white-space: nowrap; color: var(--cream); text-decoration: underline; text-underline-offset: 3px; } .h8-foot .scope { padding: 0 0 20px; margin-top: -8px; }
/* no room side by side (a phone, or sums in the millions): each part is a line, and the lines add up */
.h8-foot.rows .h8-eq { grid-template-columns: 16px minmax(0, 1fr); gap: 12px 8px; } .h8-foot.rows .h8-eq > div:not(.op) { grid-column: 2; display: grid; grid-template-columns: minmax(0, 1fr) auto; align-items: center; } .h8-foot.rows .op { grid-column: 1; margin: 0; line-height: 28px; text-align: left; } .h8-foot.rows dt { color: var(--cream); font-weight: 500; } .h8-foot.rows .l7-num { grid-area: 1 / 2 / 3; line-height: 28px; } .h8-foot.rows .c { grid-row: 2; }
.h8-foot.rows .res { border-top: 1px solid rgba(255,235,220,.14); padding-top: 12px; } .h8-foot.rows .op:nth-last-child(2) { margin-top: 12px; } .h8-foot.rows .wide { display: none; }

/* 2. needs you */
.h8-do .nd { margin: 0 12px; padding: 16px 0; border-top: 1px solid var(--line); } .h8-do .l7-card-h + .nd { border-top: 0; padding-top: 4px; }
.h8-do h3 { font: 600 var(--t2)/20px var(--sans); text-wrap: balance; overflow-wrap: anywhere; } .h8-do p { color: var(--ink-2); text-wrap: pretty; } .h8-do p.pick { color: var(--ink); font-weight: 600; margin-top: 8px; }
.h8-do .two { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 12px; }
.h8-do .jes { display: grid; grid-template-columns: 52px minmax(0, 1fr); gap: 0 12px; align-items: start; } .h8-do .jes .two { grid-column: 1 / -1; }
.h8 .pic { position: relative; width: 52px; height: 66px; border-radius: var(--r2); overflow: hidden; background: var(--sunk); display: grid; place-items: center; color: var(--muted); } .h8 .pic img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; object-position: 50% 8%; filter: var(--pic); }
.h8-do .calm { padding: 4px 12px 16px; } .h8 .h8-do > .blind { margin: 0 12px; padding: 12px 0; border-top: 1px solid var(--line); }
.h8-do .more { margin: auto 12px 0; border-top: 1px solid var(--line); display: flex; align-items: center; gap: 2px; font-weight: 600; min-height: 48px; color: var(--ink); }

/* 3. your four numbers: each is a tile lying across, its change on the one line they share */
.h8 .rows { position: relative; flex: 1; display: grid; gap: var(--tile-gap); grid-template-rows: auto; grid-auto-rows: minmax(72px, 1fr); } .h8 .rows.flat { grid-template-rows: none; }
.h8 .rows .ax { position: absolute; right: calc(16px + var(--r) - 1px); top: 24px; bottom: 0; width: 2px; z-index: 2; background: var(--ink); }
.h8 .r, .h8 .rh { display: grid; grid-template-columns: minmax(0, 1fr) 124px 108px var(--w, 280px); column-gap: 16px; align-items: center; }
.h8 .rh { font-size: var(--t1); line-height: 16px; color: var(--ink-2); padding: 0 17px 0 12px; } .h8 .rh em { grid-column: 1 / 4; font-style: normal; } .h8 .rh span { position: relative; height: 16px; } .h8 .rh span i { font-style: normal; position: absolute; top: 0; white-space: nowrap; }
.h8 .rh span i:nth-child(2) { left: var(--c); transform: translateX(-50%); color: var(--ink); font-weight: 600; } .h8 .rh span i:first-child { right: min(calc(100% - var(--c) + 52px), calc(100% - 36px)); } .h8 .rh span i:last-child { left: calc(var(--c) + 52px); }
.h8 .r.l7-tile { padding-block: 10px; } .h8 .r dt { min-width: 0; } .h8 .r dt .lb { color: var(--ink); outline-offset: 3px; border-radius: var(--r3); } .h8 .r dt small { display: block; font-size: var(--t1); line-height: 16px; color: var(--ink-2); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.h8 .r .l7-num, .h8 .mrow .l7-num { margin: 0; line-height: 32px; text-align: right; }
.h8 .r .w { color: var(--ink-2); } .h8 .r .w i { font-style: normal; display: block; } .h8 .r .w b { font-weight: 600; white-space: nowrap; } .h8 b.miss { color: var(--bad); font-weight: 600; }
.h8 .r.none .l7-num, .h8 .mrow .none { color: var(--ink-2); } .h8 .r.none .w { grid-column: 3 / 5; }
.h8 .r .t { position: relative; display: grid; align-items: center; min-height: 32px; } .h8 .r .tb { position: absolute; top: calc(50% - 10px); height: 20px; border-radius: var(--r3) 0 0 var(--r3); background: var(--ink); } .h8 .r .tb.up { border-radius: 0 var(--r3) var(--r3) 0; background: linear-gradient(90deg, var(--ember-lo), var(--ember-hi)); } .h8 .r .tl { position: absolute; top: calc(50% - 10px); font-weight: 600; white-space: nowrap; }
.h8 .r .t .flat { color: var(--ink-2); line-height: 18px; margin-left: calc(var(--c) + 12px); } .h8 .r .t .flat b { display: block; color: var(--ink); font-weight: 600; }
.h8 .r .tb.cut::after { content: ''; position: absolute; top: -2px; bottom: -2px; left: 16px; width: 4px; background: var(--tile-a); transform: skewX(-18deg); } .h8 .r .tb.up.cut::after { left: auto; right: 16px; }
.h8 .rows.flat .r { grid-template-columns: minmax(0, 1fr) 150px minmax(0, 1fr); } .h8 .rows.flat .t { display: none; }
.h8-four > p { padding-top: 12px; }
.h8 .r dt.seen-ad { display: grid; grid-template-columns: 40px minmax(0, 1fr); column-gap: 12px; align-items: center; } .h8 .r dt.seen-ad .pic { grid-row: 1 / span 2; width: 40px; height: 48px; } .h8 .r dt.seen-ad .lb { align-self: end; } .h8 .r dt.seen-ad small { align-self: start; }

/* 4. where the ad money went */
.h8-money > .l7-tbl { flex: 1 0 auto; } .h8-money .go.foot { margin: auto 12px 0; min-height: 48px; align-self: stretch; border-top: 1px solid var(--line); } .h8-money > p { padding-block: 12px; }

/* 5. the month: two tiles, one line for the plan */
.h8 .mrows { display: grid; grid-template-columns: auto auto auto minmax(0, 1fr) auto; grid-auto-rows: 72px; gap: var(--tile-gap) 24px; margin-top: 20px; }
.h8-mo.nobars .mrows { margin-top: 0; grid-template-columns: auto auto minmax(0, 1fr); } .h8 .mrow { grid-column: 1 / -1; display: grid; grid-template-columns: subgrid; column-gap: 24px; align-items: center; } .h8 .mrow.l7-tile { padding-block: 0; } .h8 .mrow.a { z-index: 1; } .h8 .mrow .l { color: var(--ink); } .h8 .mrow .of { color: var(--ink-2); white-space: nowrap; display: flex; justify-content: space-between; gap: 8px; } .h8 .mrow .of b { color: var(--ink); font-weight: 600; } .h8 .mrow .en { color: var(--ink-2); white-space: nowrap; } .h8 .mrow .en b { color: var(--ink); font-weight: 600; } .h8 .mrow .en b.miss { color: var(--bad); }
.h8 .bar { position: relative; height: 24px; } .h8 .bar > s { position: absolute; inset: 0; border-radius: var(--r3); background: color-mix(in oklab, var(--ink) 9%, transparent); } .h8 .bar > :is(i, u) { position: absolute; top: 0; bottom: 0; border-radius: var(--r3); width: var(--w); } .h8 .bar > u { margin-left: 2px; width: calc(var(--w) - 2px); }
.h8 .mrow.a .bar > i { background: var(--ink); } .h8 .mrow.b .bar > i { background: var(--muted); }
.h8 .bar > u, .h8 .l7-key i.est { background: repeating-linear-gradient(135deg, color-mix(in oklab, var(--ink) 46%, transparent) 0 2px, color-mix(in oklab, var(--ink) 14%, transparent) 2px 6px); } .h8 .bar > u.over, .h8 .l7-key i.over { background: repeating-linear-gradient(135deg, color-mix(in oklab, var(--bad) 92%, transparent) 0 2px, color-mix(in oklab, var(--bad) 30%, transparent) 2px 6px); } .h8 .bar > u.past, .h8 .l7-key i.past { background: var(--bad); } .h8 .bar > u.won, .h8 .l7-key i.won { background: linear-gradient(180deg, var(--ember-hi), var(--ember-lo)); } .h8 .l7-key i.pl { width: 2px; height: 12px; border-radius: 0; background: var(--ink); } .h8 .l7-key .ov { display: none; }
.h8 .gl { position: absolute; top: 0; bottom: 0; width: 2px; margin-left: -1px; z-index: 2; background: var(--ink); } .h8 .mrow.a .gl { top: -24px; bottom: -108px; } .h8 .mrow.b .gl { display: none; } .h8 .gl span { position: absolute; right: 0; top: -20px; white-space: nowrap; font-size: var(--t1); line-height: 16px; color: var(--ink); font-weight: 600; } .h8 .gl.flip span { right: auto; left: 0; }
.h8-mo > .l7-key + p { padding-top: 8px; } .h8-mo > .mrows + p { padding-top: 12px; } .h8-mo > p b { color: var(--ink); font-weight: 600; }
.h8 .m3 { grid-template-columns: repeat(3, minmax(0, 1fr)); } .h8 .m3 .l7-wn { margin-top: 4px; }

/* a laptop with less room: the track narrows its neighbors, never itself */
@container h8 (max-width: 1120px) { .h8-grid { grid-template-columns: minmax(0, 1fr) 348px; } .h8 .r, .h8 .rh { grid-template-columns: minmax(0, 1fr) 112px 98px var(--w, 280px); column-gap: 12px; } .h8-eq { grid-template-columns: auto 14px auto 14px auto 14px auto; } }
/* a small laptop with the menu open, or a tablet: the answer goes across, what needs you and the ad money share a row */
@container h8 (max-width: 1040px) { .h8 .r, .h8 .rh { grid-template-columns: minmax(0, 1fr) 92px 84px var(--w, 232px); column-gap: 12px; } .h8-hero { padding-right: 80px; } .h8-hero h2 { line-height: 48px; } .h8-eq { column-gap: 8px; } }
/* one or two things to do: what needs you stays beside the answer on the first screen, and the ad money fills the column
   under it, so the answer's side never has a hole */
@container h8 (min-width: 940.02px) { .h8-grid:has(.h8-do.few) { grid-template-rows: auto 1fr; grid-template-areas: "hero do" "hero money" "four four" "month month"; } .h8-grid:has(.h8-do.few) .h8-hero { margin: 0; padding-right: 24px; } }
@container h8 (max-width: 940px) { .h8 .r, .h8 .rh { grid-template-columns: minmax(0, 1fr) 112px 98px var(--w, 280px); column-gap: 12px; } .h8-grid { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); grid-template-areas: "hero hero" "do money" "four four" "month month"; } .h8-hero, .h8-wait.dark { margin: 0; padding-right: 24px; } }
/* a tablet has the width for a taller chart */
@container h8 (min-width: 640.02px) and (max-width: 940px) { .h8-chart { min-height: 340px; } }
@container h8 (max-width: 760px) { .h8-grid { grid-template-columns: minmax(0, 1fr); grid-template-areas: "hero" "do" "four" "money" "month"; } .h8 .mrows, .h8 .mrow { column-gap: 16px; } }
/* a phone: the answer is the whole top of the page */
@container h8 (max-width: 640px) {
  .h8-grid { grid-template-areas: "hero" "do" "sum" "four" "money" "month"; } .h8-grid:has(.h8-sum[hidden]) { grid-template-areas: "hero" "do" "four" "money" "month"; }
  /* the sum is a card like the others here: the answer is the one dark panel on the page */
  .h8-sum .h8-foot { --cream: var(--ink); --cream-2: var(--ink-2); margin: 0; } .h8-sum .h8-eqw { border-top: 0; padding: 0; } .h8-sum .h8-foot .why, .h8-sum .h8-foot .scope { margin: 12px 12px 0; padding: 0 0 12px; } .h8-sum .h8-foot .why + .scope { margin-top: 0; } .h8-sum .res.neg .l7-num { color: var(--bad); }
  /* each part is a tile lying across, its sign in front of its name */
  .h8-sum .h8-eq { grid-template-columns: minmax(0, 1fr); gap: var(--tile-gap); } .h8-sum .h8-eq > .l7-tile { grid-column: 1; display: grid; grid-template-columns: minmax(0, 1fr) auto; align-items: center; gap: 0 12px; padding-block: 10px; } .h8-sum .h8-eq > .op { grid-column: 1; z-index: 1; margin: 10px 0 0 16px; line-height: 20px; font-size: var(--t2); color: var(--ink); justify-self: start; } .h8-sum .h8-eq > :nth-child(-n+3):not(:first-child) { grid-row: 2; } .h8-sum .h8-eq > :nth-child(n+4):nth-child(-n+5) { grid-row: 3; } .h8-sum .h8-eq > :nth-child(n+6) { grid-row: 4; }
  .h8-sum dt { color: var(--ink); } .h8-sum .op + div :is(dt, .c) { padding-left: 16px; } .h8-sum .h8-eq .l7-num { grid-area: 1 / 2 / 3; align-self: center; margin: 0; line-height: 28px; } .h8-sum .h8-eq .c { grid-row: 2; } .h8-sum .wide { display: none; }
  .h8-hero, .h8-wait.dark { margin: -28px calc(var(--pad-page) * -1) 0; border-radius: 0 0 var(--r1) var(--r1); padding: 12px var(--pad-page) 0; } .h8-hero { background: linear-gradient(180deg, #22130A 0%, var(--night) 40%, #100805 100%); }
  .h8-hero .eye, .h8-hero .on-desk { display: none; } .h8-hero .on-phone { display: inline; } .h8-hero h2 { line-height: 40px; margin-top: 2px; } .h8-chart { margin: 14px 0 4px; min-height: 240px; flex: none; height: 240px; }
  .h8-do .more, .h8 .go, .h8 .l7-card-h .go { min-height: 44px; } .h8 .l7-card-h :is(.go, .l7-btn) { margin-block: -11px; } .h8 .wide { display: none; }
  .h8 .mrows, .h8-mo.nobars .mrows { grid-template-columns: minmax(0, 1fr) auto; grid-auto-rows: auto; column-gap: 12px; margin-top: 0; } .h8 .mrow.l7-tile { padding-block: 12px; gap: 0 12px; } .h8 .mrow .l { grid-area: 1 / 1; } .h8 .mrow .of { grid-area: 2 / 1; justify-content: flex-start; } .h8 .mrow .l7-num { grid-area: 1 / 2 / 3; } .h8 .mrow .bar { grid-area: 3 / 1 / 4 / 3; margin-top: 12px; } .h8 .mrow .en { display: none; }
  .h8 .mrow.a .gl, .h8 .mrow.b .gl { display: block; top: -4px; bottom: -4px; } .h8 .gl span { display: none; } .h8 .l7-key .ov { display: inline-flex; }
}
@container h8 (min-width: 460px) and (max-width: 640px) { .h8-chart { min-height: 340px; height: 340px; } }
/* a real phone: each number gets its bar under it */
@container h8 (max-width: 540px) {
  .h8-hero .sub { text-wrap: pretty; } .h8 .r dt { display: flex; flex-wrap: wrap; align-items: baseline; gap: 0 8px; } .h8 .r dt small { display: inline; }
  .h8 .rows .ax { display: none; } .h8 .rows { grid-auto-rows: auto; } .h8 .rh { display: block; } .h8 .rh em { display: block; margin-bottom: 8px; } .h8 .rh span { display: block; width: var(--w, 280px); margin-left: 4px; }
  .h8 .r { grid-template-columns: minmax(0, 1fr) auto; gap: 0 12px; } .h8 .r dt { grid-area: 1 / 1; } .h8 .r .w { grid-area: 2 / 1; } .h8 .r .w i { display: inline; } .h8 .r .w i::before { content: ' · '; } .h8 .r .w i:first-child::before { content: none; } .h8 .r .l7-num { grid-area: 1 / 2 / 3; align-self: center; } .h8 .r .t { grid-area: 3 / 1 / 4 / 3; } .h8 .r .t:empty { display: none; }
  .h8 .r .t::before { content: ''; position: absolute; left: calc(var(--c) - 1px); top: 2px; height: 28px; width: 2px; background: var(--ink); z-index: 2; } .h8 .r.none .w { grid-column: 1; } .h8 .rows.flat .r { grid-template-columns: minmax(0, 1fr) auto; }
  .h8-do .two .l7-btn { flex: 1 1 auto; } .h8 .m3 { grid-template-columns: minmax(0, 1fr); }
}
/* the same single column on a tablet: rows keep their bars beside them, and the answer is a card, not the top of the screen */
@container h8 (min-width: 540.02px) and (max-width: 640px) { .h8 .r, .h8 .rh { grid-template-columns: minmax(0, 1fr) 92px 84px var(--w, 232px); column-gap: 12px; } }
@media (min-width: 768px) { @container h8 (max-width: 640px) { .h8-hero, .h8-wait.dark { margin: 0; border-radius: var(--r1); padding: 20px 20px 0; } } }
/* nothing on this page changes with Data only / Suggestions, so the switch is not offered here */
:root[data-look="v7"]:has(.h8) .top .tseg { display: none; }
/* the phone's top bar joins the answer under it, like the approved phone picture */
@media (max-width: 767px) {
  :root[data-look="v7"]:has(.h8[data-home]) .top.tb7::before { background: #22130A; } :root[data-look="v7"]:has(.h8[data-home]) .top.tb7 { padding-bottom: 8px; background: #22130A; }
  :root[data-look="v7"]:has(.h8[data-home]) .top.tb7 :is(.top-phone, .tb7-row2) :is(.brand-sw, .v7-refresh, .rbtn, .me-btn, .tb-c, .pchip, .sel) { background: rgba(255,235,220,.13); color: #FFF6EF; border-color: rgba(255,235,220,.16); box-shadow: none; }
  /* the Compare switch on the dark bar: its track reads at 3:1 or better, on or off */
  :root[data-look="v7"]:has(.h8[data-home]) .top.tb7 .tb-sw > .l7-switch { background: rgba(255,235,220,.46); } :root[data-look="v7"]:has(.h8[data-home]) .top.tb7 .tb-sw[aria-checked="true"] > .l7-switch { background: #FFF6EF; } :root[data-look="v7"]:has(.h8[data-home]) .top.tb7 .tb-sw[aria-checked="true"] > .l7-switch::after { background: #22130A; }
  :root[data-look="v7"]:has(.h8[data-home]) .top.tb7 :is(.brand-sw, .v7-refresh, .rbtn, .me-btn, .tb-c) :is(.ic, span, small, b):not(.tb-tr, .tb-th, .badge) { color: #FFF6EF; }
}
@media (prefers-reduced-motion: no-preference) { .h8-slot > .h8-card, .h8-slot > .h8-hero { animation: h8in 240ms var(--ease-out) both; } @keyframes h8in { from { opacity: 0; } } }
@media (prefers-reduced-motion: reduce) { .h8-wait i { animation: none; } .h8 * { transition: none !important; } }
@media (forced-colors: active) { .h8-card, .h8-hero { border: 1px solid CanvasText; } .h8 .gl, .h8 .rows .ax { background: CanvasText; } }

/* pop-ups live outside the page */
.h8-sheet { display: grid; gap: 16px; justify-items: start; } .h8-sheet > p { color: var(--ink-2); margin: 0; } .h8-pick { list-style: none; margin: 0; padding: 0; width: 100%; display: grid; gap: 8px; } .h8-pick li { display: grid; grid-template-columns: 16px minmax(0, 1fr) auto auto; gap: 8px; align-items: center; } .h8-pick .no { color: var(--ink-2); } .h8-pick .l7-dd { width: 100%; max-width: none; justify-content: space-between; } .h8-pick-say { min-height: 20px; }
.h8-menu { display: grid; gap: 12px; padding: 16px; max-width: 372px; justify-items: start; } .h8-menu h3 { font: 600 var(--t2)/20px var(--sans); margin: 0; } .h8-menu p { font-size: var(--t2); line-height: 20px; color: var(--ink-2); margin: 0; }
`;
