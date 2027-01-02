/* Creative > Production styles: Ember tokens only (tokens.css), no new colors except the sample pictures' own
   backgrounds, which come from the data. Phone (under 768px): one column of cards, 44px targets. */
export const CSS = `
.pr { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--sp-4); grid-column: 1 / -1; width: 100%; min-width: 0; }
.pr .muted { color: var(--muted); }
.pr-top { display: flex; flex-wrap: wrap; align-items: center; gap: var(--sp-2) var(--sp-3); }
.pr-top .sp { flex: 1; }
.pr-tiles { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: var(--sp-3); }
.pr-tile { display: grid; gap: 2px; text-align: left; padding: var(--sp-3) var(--sp-4); border: 0; border-radius: var(--r1); background: var(--surface); box-shadow: var(--sh-1); color: var(--ink); cursor: pointer; font: inherit; min-height: var(--hit); }
.pr-tile b { font-family: var(--display); font-size: var(--t4); line-height: var(--lh-24); font-weight: 600; }
.pr-tile span { font-size: var(--t2); color: var(--ink-2); }
.pr-tile[aria-pressed="true"] { box-shadow: inset 0 0 0 2px var(--ember-500), var(--sh-1); }
.pr-tile.bad b { color: var(--bad); }
@media (hover: hover) { .pr-tile:hover { background: var(--row-hover); } }
.pr-week { font-size: var(--t2); color: var(--ink-2); }
.pr-week b { color: var(--ink); }
.pr-board { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: var(--sp-3); align-items: start; }
.pr-col { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--sp-2); padding: var(--sp-2); border-radius: var(--r1); background: var(--bg-sunk); min-width: 0; align-content: start; }
.pr-col-h { display: flex; justify-content: space-between; align-items: center; padding: 4px 8px 0; font-size: var(--t2); font-weight: 600; }
.pr-col-h span { color: var(--muted); font-weight: 500; }
.pr-none { padding: 4px 8px 8px; font-size: var(--t1); color: var(--faint); }
.pr-card { display: grid; gap: 8px; width: 100%; min-width: 0; padding: var(--sp-2); border: 0; border-radius: var(--r2); background: var(--surface); box-shadow: var(--sh-1); text-align: left; cursor: pointer; font: inherit; color: var(--ink); }
@media (hover: hover) { .pr-card:hover { background: var(--surface-2); } }
.pr-meta { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; font-size: var(--t1); color: var(--muted); min-width: 0; }
.pr-meta b { color: var(--ink); }
.pr-t { font-size: var(--t2); font-weight: 600; line-height: 1.3; overflow-wrap: anywhere; }
.pr-foot { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; font-size: var(--t1); color: var(--muted); min-width: 0; }
.pr-foot .late { color: var(--bad); font-weight: 600; }
.pr-foot .sp { flex: 1; }
.pr-pic { position: relative; width: 100%; aspect-ratio: 16 / 9; border-radius: var(--r2); background: var(--surface-3); overflow: hidden; display: grid; place-items: center; color: var(--muted); }
.pr-pic.tall { aspect-ratio: 4 / 5; }
.pr-pic img { width: 100%; height: 100%; object-fit: cover; display: block; }
.pr-pic > .ic { width: 22px; height: 22px; }
.pr-pic .pr-art { padding: 10%; color: #fff; font-weight: 700; font-size: var(--t2); line-height: 1.15; letter-spacing: -0.01em; text-align: left; align-self: end; justify-self: start; }

/* the card sheet */
.ps { display: grid; gap: var(--sp-4); min-width: 0; }
.ps section { display: grid; gap: var(--sp-2); min-width: 0; }
.ps h3 { font-size: var(--t2); font-weight: 600; }
.ps-kick { display: flex; gap: var(--sp-2); flex-wrap: wrap; align-items: center; font-size: var(--t1); color: var(--muted); }
.ps-ad { display: grid; grid-template-columns: minmax(0, 200px) minmax(0, 1fr); gap: var(--sp-4); align-items: start; }
.ps-side { display: grid; gap: var(--sp-2); min-width: 0; align-content: start; }
.ps-side p { font-size: var(--t2); overflow-wrap: anywhere; }
.ps-cap { font-size: var(--t1); color: var(--muted); font-weight: 500; }
.ps-strip { display: flex; gap: 8px; flex-wrap: wrap; }
.ps-strip button { display: grid; gap: 2px; min-width: 64px; min-height: var(--hit); padding: 4px 8px; border: 0; border-radius: var(--r2); background: var(--surface); box-shadow: inset 0 0 0 1px var(--line-strong); color: var(--ink); text-align: left; cursor: pointer; font: inherit; font-size: var(--t1); }
.ps-strip button[aria-pressed="true"] { box-shadow: inset 0 0 0 2px var(--ember-500); }
.ps-acts { display: flex; gap: var(--sp-2); flex-wrap: wrap; align-items: center; }
.ps-do { display: grid; gap: var(--sp-3); padding: var(--sp-3) var(--sp-4); border-radius: var(--r1); box-shadow: inset 0 0 0 1px var(--line-strong); }
.ps-row { display: grid; grid-template-columns: 96px minmax(0, 1fr); gap: var(--sp-3); align-items: center; }
.ps-brief { display: grid; grid-template-columns: 96px minmax(0, 1fr); gap: 8px var(--sp-3); margin: 0; }
.ps-brief dt { font-size: var(--t1); color: var(--muted); padding-top: 2px; }
.ps-brief dd { margin: 0; font-size: var(--t2); overflow-wrap: anywhere; }
.ps-notes { display: grid; }
.ps-note { display: grid; gap: 2px; padding: var(--sp-2) 0; border-top: 1px solid var(--line); font-size: var(--t2); }
.ps-note:first-child { border-top: 0; }
.ps-note .h { color: var(--ink-2); display: flex; gap: 8px; flex-wrap: wrap; align-items: center; }
.ps-note .h time { color: var(--faint); font-size: var(--t1); }
.ps-note p { overflow-wrap: anywhere; }
.ps-ta { width: 100%; min-height: 76px; padding: var(--sp-2) var(--sp-3); border: 0; border-radius: var(--r2); background: var(--surface); box-shadow: inset 0 0 0 1px var(--line-strong); color: var(--ink); font: inherit; font-size: var(--t2); resize: vertical; }
.ps-quiet { font-size: var(--t1); color: var(--muted); }

/* the Load sheet */
.ld { display: grid; gap: var(--sp-4); min-width: 0; }
.ld-box { display: grid; gap: 4px; padding: var(--sp-3) var(--sp-4); border-radius: var(--r2); background: var(--bg-sunk); font-size: var(--t2); }
.ld-warn { display: grid; gap: 4px; padding: var(--sp-3) var(--sp-4); border-radius: var(--r2); background: var(--warn-bg); color: var(--ink); font-size: var(--t2); }
.ld-where { display: grid; grid-template-columns: minmax(0, 2fr) minmax(0, 1fr); gap: var(--sp-3); }
.ld-f { display: grid; gap: 4px; min-width: 0; }
.ld-f small { font-size: var(--t1); color: var(--muted); }
.ld-f p { font-size: var(--t2); overflow-wrap: anywhere; }
.ld-f p.none { color: var(--bad); }
.ld-ads { display: grid; gap: var(--sp-2); }
.ld-ad { display: grid; grid-template-columns: 44px 72px minmax(0, 1fr); gap: var(--sp-3); align-items: start; padding: var(--sp-2); border-radius: var(--r2); box-shadow: inset 0 0 0 1px var(--line); min-width: 0; }
.ld-ad.off { opacity: .6; }
.ld-ad.held { background: var(--bg-sunk); }
.ld-pick { display: grid; place-items: center; width: 44px; height: 44px; cursor: pointer; }
.ld-pick input { width: 20px; height: 20px; accent-color: var(--ember-500); }
.ld-adb { display: grid; gap: var(--sp-2); min-width: 0; }
.ld-adh { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; font-size: var(--t1); color: var(--muted); }
.ld-adh b { color: var(--ink); font-size: var(--t2); }
.ld-dry { display: grid; gap: var(--sp-2); padding: var(--sp-3) var(--sp-4); border-radius: var(--r2); box-shadow: inset 0 0 0 1px var(--line-strong); font-size: var(--t2); }
.ld-ba { display: grid; grid-template-columns: 1fr 1fr; gap: var(--sp-3); }
.ld-dry ul { display: grid; gap: 4px; padding-left: 20px; margin: 0; }
.ld-dry li.bad { color: var(--bad); }
.ld-msg { font-size: var(--t2); min-height: 1em; }
.ld-msg.bad { color: var(--bad); font-weight: 500; }
.ld-msg.ok { color: var(--ink); }
.ld-foot { display: flex; gap: var(--sp-2); justify-content: flex-end; flex-wrap: wrap; }
.ld-res { display: flex; justify-content: space-between; gap: var(--sp-2); align-items: center; flex-wrap: wrap; padding: var(--sp-2) 0; border-top: 1px solid var(--line); font-size: var(--t2); }
.ld-res:first-child { border-top: 0; }

/* the client's review */
.rv { display: flex; flex-direction: column; gap: var(--sp-4); min-width: 0; }
.rv > * { min-width: 0; }
.rv-list { display: flex; gap: var(--sp-2); flex-wrap: wrap; }
/* the picture, then what the ad says and the answer right under it: read and answer in one path */
.rv-main { display: grid; grid-template-columns: minmax(0, 1fr) clamp(280px, 40%, 360px); gap: var(--sp-4); align-items: start; }
.rv-side { display: flex; flex-direction: column; gap: var(--sp-3); min-width: 0; }
.rv-stage { display: grid; gap: var(--sp-2); padding: var(--sp-4); justify-items: center; }
/* the picture, or the link around it when there is a file to open: one size either way */
.rv-stage > .pr-pic, .rv-open { width: 100%; max-width: 360px; }
.rv-open { display: block; color: inherit; border-radius: var(--r2); }
.rv-zoom { position: absolute; right: 8px; top: 8px; width: 32px; height: var(--ctl-md); border-radius: 50%; background: rgba(22,19,15,.72); color: #fff; display: grid; place-items: center; }
.rv-zoom .ic { width: 16px; height: 16px; }
/* with room, the picture keeps its size and the words get the rest */
@media (min-width: 1200px) {
  .rv-main { grid-template-columns: minmax(0, 520px) minmax(280px, 1fr); }
  .rv-stage > .pr-pic, .rv-open { max-width: 400px; }
}
.rv-says { display: grid; gap: var(--sp-4); }
.rv-says-h { display: flex; align-items: center; justify-content: space-between; gap: var(--sp-1) var(--sp-3); flex-wrap: wrap; }
.rv-says-h h3 { font-family: var(--display); font-size: var(--t3); font-weight: 700; letter-spacing: -.01em; line-height: 1.2; }
/* an ad's own words: a post keeps its line breaks, and a long address wraps inside the panel */
.rv-word { display: grid; gap: 2px; }
.rv-word p { white-space: pre-line; overflow-wrap: anywhere; font-size: var(--t2); line-height: 1.45; color: var(--ink); }
/* the ad's headline is the largest thing the words hold, on every screen */
.rv-word.is-head p { font-size: var(--t4); font-weight: 650; line-height: 1.2; letter-spacing: -.01em; text-wrap: balance; }
.rv-none { font-size: var(--t2); line-height: 1.45; color: var(--ink-2); text-wrap: pretty; }
.rv-nav span { white-space: nowrap; }
.rv-nav { display: flex; gap: var(--sp-2); align-items: center; justify-content: center; font-size: var(--t2); color: var(--muted); }
.rv-bar { position: sticky; bottom: var(--sp-3); z-index: 5; display: flex; align-items: center; gap: var(--sp-2); flex-wrap: wrap; padding: var(--sp-3); border-radius: var(--r1); background: var(--surface); box-shadow: var(--sh-1); }
.rv-bar p { flex: 1 1 200px; font-size: var(--t2); color: var(--ink-2); min-width: 0; max-width: none; }
.rv-side .rv-bar { padding: var(--sp-4) var(--sp-6) var(--sp-5); }
@media (min-width: 768px) { .rv > .rv-bar { padding: var(--sp-3) var(--sp-6); } }
.rv-side .rv-bar p { flex: 1 1 100%; }
.rv-side .rv-bar .l7-btn { flex: 1 1 0; padding: 0 var(--sp-3); }
.rv-bar label { flex: 1 1 100%; font-size: var(--t2); font-weight: 600; color: var(--ink); }
.rv-ta { flex: 1 1 100%; }
.rv-ta .l7-ta { display: block; resize: none; field-sizing: content; min-height: 84px; max-height: 40dvh; }
/* nothing left to answer: one quiet button, as wide as its words */
.rv-side .rv-bar.is-done .l7-btn { flex: 0 0 auto; padding: 0 20px; }
.rv-bar.is-ask .l7-btn { margin-top: var(--sp-1); }
.rv-more { display: none; }
.rv-coming { display: grid; }
.rv-coming div { display: flex; gap: var(--sp-2); align-items: center; padding: var(--sp-2) 0; border-top: 1px solid var(--line); font-size: var(--t2); flex-wrap: wrap; }
.rv-coming div:first-child { border-top: 0; }
.rv-coming .sp { flex: 1; }

@media (max-width: 1100px) { .pr-board { grid-template-columns: repeat(3, minmax(0, 1fr)); } }
@media (max-width: 767px) {
  .pr-tiles { grid-template-columns: repeat(3, minmax(0, 1fr)); gap: var(--sp-2); }
  .pr-tile { padding: var(--sp-2) var(--sp-3); }
  .pr-board { grid-template-columns: minmax(0, 1fr); }
  .pr-card { grid-template-columns: 76px minmax(0, 1fr); align-items: center; min-height: var(--hit); }
  .pr-card .pr-body { display: grid; gap: 4px; min-width: 0; }
  .ps-ad { grid-template-columns: minmax(0, 1fr); }
  .ps-ad .pr-pic { max-width: 240px; }
  .ps-row, .ps-brief { grid-template-columns: minmax(0, 1fr); }
  .ps-acts .btn { flex: 1 1 140px; min-height: var(--hit); }
  .ld-where, .ld-ba { grid-template-columns: minmax(0, 1fr); }
  .ld-ad { grid-template-columns: 44px 56px minmax(0, 1fr); }
  .ld-ad .ld-adb { grid-column: 1 / -1; }
  .ld-foot .btn { flex: 1 1 140px; min-height: var(--hit); }
  .ld-res .ps-acts { flex: 1 1 100%; flex-wrap: nowrap; } .ld-res .ps-acts .btn { flex: 1 1 0; min-width: 0; }   /* a made ad: its two buttons side by side */
  /* a phone: picture, words, answer in one column. The answer floats above the tab bar in its own card and stays in
     reach all the way down. While the ad only waits that card is the two buttons (the pager names the ad), so the
     headline is read on the first screen, with one line over them while the text or link is still below. */
  .rv-main { display: flex; flex-direction: column; align-items: stretch; gap: var(--sp-3); }
  .rv-side { display: contents; }
  .rv-stage { padding: var(--sp-3) var(--sp-3) var(--sp-1); }
  .rv-stage > .pr-pic, .rv-open { width: clamp(200px, 26dvh, 100%); }
  .rv-says { gap: var(--sp-3); }
  .rv-list + .rv-h h2 { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
  /* the card's last 8px sit behind the tab bar (its top is 80px up), so no words show through between the two */
  .rv-bar, .rv-side .rv-bar { bottom: calc(72px + env(safe-area-inset-bottom)); padding: var(--sp-4) var(--sp-4) var(--sp-5); }
  .rv-bar.is-plain, .rv-side .rv-bar.is-plain { gap: 0 var(--sp-2); padding: var(--sp-3) var(--sp-4) var(--sp-4); }
  .rv-bar { box-shadow: 0 0 0 1px color-mix(in oklab, var(--ink) 14%, transparent), 0 8px 24px var(--shade-s); }
  /* one line over the buttons the whole way: what is still unread, then which ad this answers. Same height, so nothing jumps */
  .rv-bar.is-plain p { padding: 8px 0; }
  .rv-bar.is-plain:has(.rv-more:not([hidden])) p { display: none; }
  /* while a note is written the box sits under the words it is about, not over them */
  .rv-bar.is-ask, .rv-side .rv-bar.is-ask { position: static; }
  .rv-ta .l7-ta { scroll-margin-bottom: 170px; }
  .rv-more:not([hidden]) { display: flex; flex: 1 1 100%; align-items: center; justify-content: flex-start; gap: var(--sp-1); min-height: var(--ctl-md); padding: 0; border: 0; background: none; color: var(--ink-2); font: inherit; font-size: var(--t2); font-weight: 600; cursor: pointer; }
  .rv-more .ic { width: 14px; height: 14px; }
  .rv-bar p { flex: 1 1 100%; }
  .rv-bar .l7-btn { flex: 1 1 0; }
}
/* the smallest phones: a smaller picture keeps Back and Next clear of the answer */
@media (max-width: 350px) { .rv-stage > .pr-pic, .rv-open { width: clamp(148px, 24dvh, 100%); } }
`;
