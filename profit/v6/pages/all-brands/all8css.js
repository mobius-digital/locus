/* The new All brands' own rules, on top of the new Home's (home8css.js: the panel, the cards, the container). Only what
   Home does not have: the bars in the answer, the brand card's words, and the list of brands. Sizes, corners, keys and
   buttons are the kit's. Layout follows the page's
   own width, like Home: a list in columns on a desk, the line under the numbers on a tablet, and one card of rows that
   each lead with their dollars on a phone. */
const COLS = 'minmax(188px, 1fr) minmax(312px, 1.7fr) 72px 88px 116px 16px';
export const ALL8_CSS = `
.ab8 .h8-grid { grid-template-areas: "hero do" "list list"; } .ab8 .a-list { grid-area: list; }
.ab8 .h8-hero .eye { display: block; } .ab8 .h8-hero h2 { margin-top: 4px; } .ab8 .h8-hero h2 em.bad { color: #FF7D6E; } .ab8 .h8-hero .sub { text-wrap: pretty; min-height: 20px; } .ab8 .h8-hero .sub:has(+ .out) { min-height: 0; }
/* the answer's bars, on the dark panel */
.ab8-bars { margin: 20px 0; flex: 1 1 auto; display: flex; flex-direction: column; } .ab8-bars .l7-mr { flex: 1 1 auto; } .ab8 .h8-hero .out { margin-top: 8px; color: var(--cream-2); text-wrap: pretty; } .ab8 .h8-hero h2:has(+ .ab8-facts) { margin-bottom: 24px; } .ab8-bars h3 { font: 600 var(--t2)/20px var(--sans); color: var(--cream); }
.ab8-bars .l7-key { padding: 4px 0 12px; color: var(--cream-2); } .ab8-bars .l7-key i { background: #CDBBAD; } .ab8-bars .l7-key i.up { background: linear-gradient(90deg, var(--ember-lo), var(--ember-hi)); } .ab8-bars .l7-key i.bad { background: #E8584B; }
.ab8-bars .l7-mr { --mr-plain: #CDBBAD; --mr-ink: var(--cream); --mr-name: var(--cream); --mr-line: rgba(255,235,220,.42); --mr-bad: #E8584B; --mr-bad-ink: #FF9B8E; --mr-cut: var(--night); }
.ab8-hold { display: grid; gap: 16px; padding: 8px 0; } .ab8-hold i, .ab8 .bone { display: block; height: 20px; border-radius: var(--r3); background: rgba(255,235,220,.12); animation: h8wait 1.6s ease-in-out infinite; }
.ab8-facts { display: grid; grid-template-columns: repeat(3, auto); justify-content: space-between; gap: 0 24px; border-top: 1px solid rgba(255,235,220,.14); padding: 16px 0 20px; } .ab8-facts .f { display: grid; align-content: start; min-width: 0; max-width: 240px; border-radius: var(--r3); }
.ab8-facts .l { display: inline-flex; align-items: center; gap: 2px; color: var(--cream-2); } .ab8-facts .l .ic { width: 16px; height: 16px; } .ab8-facts .l7-num { font-size: var(--t4); font-weight: 750; line-height: 32px; color: var(--cream); } .ab8-facts .none { color: var(--cream-2); } .ab8-facts small { font-size: var(--t1); line-height: 18px; color: var(--cream-2); }
@media (hover: hover) { .ab8-facts a.f:hover .l { color: var(--cream); } }
/* the brand that needs someone: its name is the card's title */
.ab8 .h8-do .l7-card-h h2 { overflow-wrap: anywhere; min-width: 0; } .ab8 .h8-do .l7-card-h ~ * { margin-inline: 12px; } .ab8 .h8-do .l7-card-h ~ p { padding-inline: 0; }
.ab8 .h8-do .why { list-style: none; margin-block: 0; padding: 0; display: grid; gap: 8px; } .ab8 .h8-do .why li { color: var(--ink-2); text-wrap: pretty; } .ab8 .h8-do .why .first { color: var(--ink); font-weight: 600; } .ab8 .h8-do .why .first.bad { color: var(--bad); }
.ab8 .h8-do > .two { margin-top: 16px; } .ab8 .h8-do .also { margin-top: 20px; border-top: 1px solid var(--line); } .ab8 .h8-do .also .of { margin: 12px 0 0; overflow-wrap: anywhere; } .ab8 .h8-do .also .nd { margin: 0; padding: 12px 0; } .ab8 .h8-do .also .of + .nd { border-top: 0; padding-top: 4px; } .ab8 .h8-do .also .nd:last-child { padding-bottom: 0; }
.ab8 .h8-do .after { margin-top: 12px; padding: 12px 0; border-top: 1px solid var(--line); } .ab8 .h8-do .after ul { list-style: none; margin: 4px 0 0; padding: 0; } .ab8 .h8-do .after li { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 0 12px; padding: 4px 0; color: var(--ink-2); } .ab8 .h8-do .after a { color: var(--ink); text-decoration: underline; text-decoration-color: var(--line-strong); text-underline-offset: 4px; overflow-wrap: anywhere; } .ab8 .h8-do .blind { margin-bottom: 0; } .ab8 .h8-do .also + .blind { margin-top: 12px; } .ab8 .h8-do .calm { padding: 0 0 12px; }
/* nothing to do: a short card, so it lies under the answer instead of standing half empty beside it */
.ab8 .h8-grid:has(.calm) { grid-template-columns: minmax(0, 1fr); grid-template-areas: "hero" "do" "list"; } .ab8 .h8-grid:has(.calm) .h8-hero { margin: 0; padding-right: 24px; }
/* every brand */
.ab8-list > .l7-key { padding-top: 0; } .ab8-list .l7-key .t { display: inline; } .ab8-list .when { display: none; font-style: normal; } .ab8-list .l7-key i:is(.run, .goal, .be) { width: 16px; height: 2px; border-radius: 0; background: var(--ink); } .ab8-list .l7-key i.goal { height: 1px; background: var(--ink-2); } .ab8-list .l7-key i.be { background: radial-gradient(circle at 1px 1px, var(--ink-2) 1px, transparent 1.3px) 0 0 / 5px 2px; } .ab8-list .l7-key i.zone { background: color-mix(in oklab, var(--ink) 9%, transparent); } .ab8-list .l7-key i.when { display: none; }
.ab8-list > .tb { margin: 0 12px; }
.ab8-list .br { display: grid; grid-template-columns: ${COLS}; column-gap: 16px; align-items: center; padding: 8px 0; border-top: 1px solid var(--line); position: relative; cursor: pointer; }
.ab8-list .br.cols, .ab8-list .br.sum, .ab8-list .br.wait { cursor: default; } .ab8-list .br.cols { border-top: 0; font-size: var(--t1); line-height: 16px; font-weight: 500; color: var(--muted); padding: 16px 0 8px; } .ab8-list .cols .rt { text-align: right; } .ab8-list .cols .span { display: flex; justify-content: space-between; padding-right: 108px; }
.ab8-list .gh { padding: 16px 0 4px; border-top: 1px solid var(--line); } .ab8-list .gh > span { display: flex; flex-wrap: wrap; align-items: center; gap: 0 8px; } .ab8-list .gh h3 { font: 600 var(--t2)/20px var(--sans); } .ab8-list .gh small, .ab8-list .gh .n { font-size: var(--t2); line-height: 20px; color: var(--ink-2); } .ab8-list .gh + .br { border-top: 0; padding-top: 4px; }
.ab8-list .who { min-width: 0; display: grid; gap: 2px; } .ab8-list .br:has(> .ch):not(.sum) > .who { align-self: start; padding-top: 12px; } .ab8-list .nm { font-weight: 600; color: var(--ink); overflow-wrap: anywhere; hyphens: auto; justify-self: start; }
.ab8-list .who small { display: flex; flex-wrap: wrap; gap: 0 12px; font-size: var(--t1); line-height: 18px; color: var(--ink-2); } .ab8-list .who small a { text-decoration: underline; text-decoration-color: var(--line-strong); text-underline-offset: 4px; }
.ab8-list .c { text-align: right; min-width: 0; } .ab8-list .c .lb { display: none; } .ab8-list .c b { font-weight: 600; white-space: nowrap; } .ab8-list .sum .c b { font-weight: 700; } .ab8-list .lost .pf b { color: var(--bad); }
.ab8-list .pf.none { white-space: nowrap; } .ab8-list .pf.none.bad { white-space: normal; } .ab8-list .pf.none a { font-weight: 600; text-decoration: underline; text-underline-offset: 4px; } .ab8-list .pf.none.bad, .ab8-list .txt.bad { color: var(--ink); font-weight: 600; } .ab8-list .txt { color: var(--ink-2); } .ab8-list .br > .why { grid-column: 2 / -1; color: var(--ink-2); }
.ab8-list .off .txt { grid-column: 2 / 5; } .ab8-list .off .act { grid-column: 5 / -1; justify-self: end; } .ab8-list .off .act:empty { display: none; }
.ab8-list .go .ic { width: 16px; height: 16px; color: var(--muted); transition: transform var(--d-fast) var(--ease-out); } .ab8 :is(.ab8-list, .also) .bone { background: color-mix(in oklab, var(--ink) 8%, transparent); } .ab8 .also .bone { margin-top: 12px; height: 60px; border-radius: var(--r2); }
.ab8-list .sum { border-top: 2px solid var(--ink); padding: 12px 0; } .ab8-facts.low { display: none; }
@media (hover: hover) { .ab8-list .br:not(.cols, .sum, .wait):hover .nm { text-decoration: underline; text-underline-offset: 4px; } .ab8-list .br:hover .go .ic { transform: translateX(2px); color: var(--ink); } .ab8-list small a:hover { text-decoration-color: currentColor; } }
/* a tablet: the answer goes across, and a brand's line runs the whole width under its numbers */
@container h8 (max-width: 940px) {
  .ab8 .h8-grid { grid-template-columns: minmax(0, 1fr); grid-template-areas: "hero" "do" "list"; }
  .ab8-list .br { grid-template-columns: minmax(0, 1fr) 72px 96px 128px 16px; row-gap: 8px; } .ab8-list .ch { grid-column: 1 / -1; grid-row: 2; } .ab8-list .sum .ch, .ab8-list .cols .span { display: none; } .ab8-list .when { display: inline; } .ab8-list .who { display: contents; } .ab8-list .who small { grid-column: 1 / -1; grid-row: 3; } .ab8-list .who small:empty { display: none; } .ab8-list .br > .why { grid-column: 1 / -1; }
  .ab8-list .off { grid-template-columns: minmax(0, 1fr) auto; } .ab8-list .off .txt { grid-column: 1 / -1; grid-row: 2; } .ab8-list .off .act { grid-column: 2; grid-row: 1; }
}
/* this page has a title and tabs above the answer, so on a narrow screen the answer is a card like the rest */
@container h8 (max-width: 640px) { .ab8 .h8-hero { margin: 0; border-radius: var(--r1); padding: 20px 24px 0; } .ab8 .h8-hero .eye { display: block; } .ab8 .h8-hero h2 { margin-top: 4px; } }
/* a phone: the answer, the brand that needs someone, then each brand leading with its dollars. The bars would say the
   same dollars twice, so they stay on a wider screen */
@container h8 (max-width: 560px) {
  .ab8-bars, .ab8-facts.h8-foot { display: none; } .ab8 .h8-hero { padding-bottom: 20px; } .ab8 .h8-hero h2:has(+ .ab8-facts) { margin-bottom: 0; }
  .ab8-list .br { grid-template-columns: auto minmax(0, 1fr) auto; column-gap: 16px; row-gap: 4px; padding: 16px 0 12px; } .ab8-list .gh + .br { padding-top: 8px; } .ab8-list .cols, .ab8-list .br > .go { display: none; } .ab8-list .grp:first-of-type .gh, .ab8-list .cols + .grp .gh { border-top: 0; }
  .ab8-list .who .nm { grid-column: 1 / 3; grid-row: 1; } .ab8-list .who small { grid-row: 4; }
  .ab8-list .c.pf { grid-column: 3; grid-row: 1; } .ab8-list .c.mer { grid-column: 1; grid-row: 2; } .ab8-list .c.sp { grid-column: 2 / -1; grid-row: 2; text-align: left; }
  .ab8-list .c:not(.pf) { color: var(--ink-2); } .ab8-list .c:not(.pf) .lb { display: inline; } .ab8-list .c:not(.pf) .lb::after { content: ' '; } .ab8-list .c:not(.pf) b { color: var(--ink); }
  .ab8-list .ch { grid-row: 3; padding: 4px 0; } .ab8-list .br > .why { grid-row: 5; } .ab8-list .who small a, .ab8-list .pf.none a { padding: 14px 0; margin: -14px 0; }
  .ab8-list .off { grid-template-columns: minmax(0, 1fr) auto; } .ab8-list .off .nm { grid-column: 1; } .ab8-list .off .txt { grid-row: 2; } .ab8-list .off .act { grid-row: 1; grid-column: 2; }
  .ab8-list .bone { grid-column: 1 / -1; }
  .ab8-facts.low { display: grid; grid-template-columns: minmax(0, 1fr); margin: 0 12px; padding: 4px 0; border-top: 1px solid var(--line); } .ab8-facts.low .f { grid-template-columns: minmax(0, 1fr) auto; gap: 0 12px; align-content: center; min-height: 44px; max-width: none; padding: 8px 0; } .ab8-facts.low .l { color: var(--ink-2); } .ab8-facts.low .l7-num { font-size: var(--t2); line-height: 20px; font-weight: 600; letter-spacing: 0; color: var(--ink); grid-column: 2; grid-row: 1; text-align: right; } .ab8-facts.low .none { font-family: var(--sans); font-weight: 400; color: var(--ink-2); } .ab8-facts.low small { color: var(--ink-2); grid-column: 1 / -1; }
  .ab8 .h8-do .after li { padding: 0; } .ab8 .h8-do .after :is(a, span) { padding: 12px 0; }
}
@media (prefers-reduced-motion: reduce) { .ab8-hold i, .ab8 .bone { animation: none; } }
`;
