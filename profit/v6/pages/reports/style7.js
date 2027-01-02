/* Reports on v7: the page-level rules the kit does not carry (the page grid, the period stepper, the read card with its
   editor, the month pace bars, the ad grid, the change list). Tokens from v7-system.css only. */
import { addStyles } from '../../kit.js';

const CSS = `
.l7.rp7 { display: flex; flex-direction: column; gap: var(--gap); min-width: 0; padding-top: 8px; }
.rp7-busy { opacity: .55; pointer-events: none; transition: opacity var(--d-fast, .18s); }
.rp7-mini { font-size: var(--t1); color: var(--muted); display: inline-flex; align-items: center; gap: 8px; }
.rp7-mini .ic { width: 14px; height: 14px; }
.rp7-note { margin: 12px 0 0; display: flex; gap: 8px; align-items: flex-start; font-size: var(--t1); line-height: 1.5; color: var(--muted); }
.rp7-note .ic { width: 14px; height: 14px; flex: none; margin-top: 2px; }
.rp7-parts { padding: 0 12px; color: var(--ink); }
.rp7-h3 { margin: 20px 0 8px; font-size: var(--t2); font-weight: 600; color: var(--ink); }

/* the hero: eyebrow, the period with its steps and state, the number, the sentence */
.rp7-hhead { position: relative; padding: 0 12px; }
.rp7-eye { margin: 0 0 8px; display: inline-flex; align-items: center; gap: 8px; font-size: var(--t1); font-weight: 600; letter-spacing: .02em; color: var(--ink); }
.rp7-period { display: flex; align-items: center; flex-wrap: wrap; gap: 8px 12px; }
.rp7-pname { margin: 0; font: 600 var(--t3)/1.25 var(--display, inherit); letter-spacing: -.01em; color: var(--ink); text-wrap: balance; }
.rp7 .rp7-lbl, .rp7-lbl { margin: 36px 12px 4px; font-size: var(--t2); font-weight: 500; color: var(--ink-2); position: relative; }
.rp7-big { padding: 0 12px 16px; align-items: center; }
.rp7-say { margin: 4px 12px 16px; max-width: 64ch; font-size: var(--t2); line-height: 1.5; color: var(--ink-2); text-wrap: pretty; }
/* words that sit on the glow wear the panel's own ink, and the switch gets solid ground */
.rp7 .l7-hero .l7-legend, .rp7 .l7-hero .l7-legend span { color: var(--hero-ink); }
.rp7-bars { position: relative; margin: 4px 12px 8px; }
.rp7-days .l7-legend { margin-bottom: 44px; }
.rp7-tiles { margin-top: 8px; align-items: stretch; }
.rp7-tiles .l7-hstat { justify-content: flex-start; align-items: flex-start; text-align: left; }
.rp7-hact { margin-left: auto; display: inline-flex; align-items: center; gap: 8px; }
.rp7-hrest { display: contents; } .rp7-hact .rp7-hmore { display: none; }
.rp7-vs { margin-top: 4px; }
.rp7-tsub { display: flex; flex-direction: column; gap: 4px; align-items: flex-start; min-width: 0; max-width: 100%; }
.rp7-frz { position: relative; margin: 16px 12px 0; display: flex; gap: 8px; align-items: flex-start; font-size: var(--t1); color: var(--muted); }
.rp7-frz .ic { width: 14px; height: 14px; flex: none; margin-top: 2px; }

/* the page grid: 12 columns; a card spans by what its data holds (DESIGN.md 5i) */
.rp7-grid { display: grid; grid-template-columns: repeat(12, minmax(0, 1fr)); gap: var(--gap); align-items: start; min-width: 0; }
.rp7-grid > * { min-width: 0; }
.rp7-w12 { grid-column: span 12; } .rp7-w7 { grid-column: span 7; } .rp7-w5 { grid-column: span 5; }
.rp7-col { display: flex; flex-direction: column; gap: var(--gap); min-width: 0; }

/* Summary: the send button carries the brand color; the card itself stays neutral (12-06 review: one ember) */
.rp7-readc { box-shadow: var(--sh-card, none); }
.rp7-read { padding: 0 12px 4px; max-width: 68ch; }
.rp7-read p { margin: 0 0 12px; font-size: var(--t2); line-height: 1.5; color: var(--ink); text-wrap: pretty; }
.rp7-read h3 { margin: 16px 0 8px; font-size: var(--t2); font-weight: 600; color: var(--ink-2); }
.rp7-read h3:first-child { margin-top: 0; }
.rp7-team { padding: 0 12px 4px; display: flex; flex-direction: column; gap: 16px; }
.rp7-team .l7-ans { padding: 0; }
.rp7-team .rp7-read { padding: 0; }
.rp7-status { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 12px; }
.rp7-f > label { display: flex; justify-content: space-between; align-items: baseline; gap: 12px; }
.rp7-ta { height: auto; min-height: 88px; padding: 12px; font: 400 var(--t2)/1.55 var(--sans); resize: vertical; }
@media (max-width: 767px) { .rp7-ta { font-size: var(--tf); } }
.rp7-ed { min-height: 180px; }
.rp7-btns { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; } .l7-field > .rp7-btns { margin-top: 8px; }
.rp7-links { border-top: 1px solid var(--line); padding-top: 12px; }
.rp7-sentl { margin: 0; }
.rp7-err { margin: 0; font-size: var(--t2); font-weight: 600; color: var(--bad); }
.rp7-err[hidden] { display: none; }
.rp7-pts ul { margin: 0 0 12px; padding-left: 20px; font-size: var(--t2); line-height: 1.5; color: var(--ink); }
.rp7-pts small { color: var(--muted); }
.rp7-more[open] { padding-bottom: 16px; }
.rp7-more > .l7-field { margin-bottom: 12px; }

/* month pace */
.rp7-pacel { display: flex; flex-direction: column; gap: 20px; padding: 0 12px; }
.rp7-prow { display: flex; flex-direction: column; gap: 8px; }
.rp7-ptop { display: flex; align-items: baseline; gap: 8px; font-size: var(--t2); color: var(--ink-2); }
.rp7-ptop b { margin-left: auto; font-weight: 600; color: var(--ink); } .rp7-pnp { grid-template-columns: repeat(2, minmax(0, 1fr)); }
.rp7-ptrack { position: relative; height: 8px; border-radius: var(--r3); background: var(--sunk); box-shadow: var(--sh-sunk); }
/* how far along: neutral ink. Ember is kept for a day that beat the goal */
.rp7-ptrack i { position: absolute; inset: 0 auto 0 0; border-radius: inherit; background: color-mix(in oklab, var(--ink) 62%, var(--surface)); }
.rp7-tick { position: absolute; top: -4px; bottom: -4px; width: 2px; margin-left: -1px; border-radius: var(--r3); background: var(--ink); }
.rp7-pace .rp7-note { padding: 0 12px; }

/* the plan */
.rp7-steps, .rp7-need { margin: 0; padding: 0 12px 0 32px; display: flex; flex-direction: column; gap: 8px; font-size: var(--t2); line-height: 1.5; color: var(--ink); }
.rp7-steps li::marker { color: var(--ink-2); font-weight: 700; }
.l7-card.rp7-plan h3.rp7-h3 { margin: 20px 0 8px; padding: 0 12px; }
/* the whole row: the steps and the needs stand side by side */
.rp7-plan > .rp7-two { padding-bottom: 12px; }
@media (min-width: 768px) { .rp7-plan.rp7-w12 > .rp7-two:has(> :nth-child(2)) { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 24px; align-items: start; } .l7-card.rp7-plan.rp7-w12 h3.rp7-h3 { margin-top: 0; } }

/* channels and days */
.rp7-ch .rp7-note, .rp7-days .rp7-note { padding: 0 12px; }
.rp7-ch .l7-tbl tr.go { cursor: pointer; }

/* the store */
.rp7-store .rp7-note { padding: 0 12px; }

/* what we changed */
.rp7-chl { list-style: none; margin: 0; padding: 0 12px; display: flex; flex-direction: column; }
.rp7-chl li { display: grid; grid-template-columns: 80px 20px minmax(0, 1fr); gap: 12px; padding: 12px 0; border-top: 1px solid var(--line); align-items: start; }
.rp7-chl li:first-child { border-top: 0; padding-top: 0; }
.rp7-chd { font-size: var(--t1); color: var(--muted); padding-top: 2px; }
.rp7-chm svg { width: 16px; height: 16px; margin-top: 2px; }
.rp7-cht { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
.rp7-cht b { font-size: var(--t2); font-weight: 600; color: var(--ink); }
.rp7-why { font-size: var(--t2); color: var(--ink-2); }
.rp7-more-l { display: inline-flex; align-items: center; gap: 4px; margin: 12px 12px 0; min-height: 44px; font-size: var(--t2); font-weight: 600; color: var(--ink); }
.rp7-more-l .ic { width: 14px; height: 14px; }

/* every report sheet */
.rp7-evl { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; }
.rp7-evl a { display: flex; align-items: center; justify-content: space-between; gap: 12px; min-height: 48px; padding: 0 12px; border-radius: var(--r2); color: var(--ink); text-decoration: none; font-weight: 500; }
.rp7-evl a.on { background: var(--selected); }
@media (hover: hover) { .rp7-evl a:hover { background: color-mix(in oklab, var(--ink) 6%, transparent); } }

/* tablet: cards stack, the read and its side pair stay two across down to 900 */
@media (max-width: 1100px) {
  .rp7-tiles { grid-template-columns: repeat(2, minmax(0, 1fr)); } .rp7-w7, .rp7-w5 { grid-column: span 12; } .rp7-col { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); } .rp7-col > :only-child { grid-column: span 2; } }
@media (max-width: 767px) {
  .rp7-col { display: flex; }
  .rp7-tiles { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .rp7-chl li { grid-template-columns: 64px 18px minmax(0, 1fr); gap: 8px; }
  .rp7 .l7-tbl tbody th > span, .rp7 .l7-tbl tbody td { white-space: normal; overflow-wrap: anywhere; text-overflow: clip; }
  .rp7 .rp7-lng { display: none; }
  .rp7 .l7-tbl .l7-nm-l { white-space: normal; overflow: visible; text-overflow: clip; overflow-wrap: anywhere; }
  .rp7-btns .l7-btn.yes { flex: 1 1 100%; }
  /* a phone: Share in words, the rest in the menu beside it */
  .rp7-hact { margin-left: auto; } .rp7-hrest { display: none; } .rp7-hact .rp7-hmore { display: inline-flex; }
}
/* the Chart/Table switch sits on the legend row, not above it */
@media (min-width: 768px) {
  .rp7 .l7-withtbl:has(> .l7-view .l7-legend) > .l7-view-sw { position: relative; z-index: 2; height: 0; overflow: visible; display: flex; justify-content: flex-end; }
  .rp7 .l7-withtbl:has(> .l7-view .l7-legend) > .l7-view-sw > .l7-segc { transform: translateY(6px); }
  .rp7 .l7-withtbl .l7-legend { padding-right: 140px; min-height: 32px; align-items: center; }
}
.rp7-recap .l7-nm-t small { white-space: normal; }  /* a sale's dates, then what to know about them, on as many lines as it takes */
`;
export const addReport7Css = () => addStyles('rp7-css', CSS);
