/* Plan pages on v7 (Pace, Profit, Calendar): the page-level layout the kit does not carry. Tokens from v7-system.css
   only. The 12-column grid matches Store's (DESIGN.md 5i: a card spans what its data holds). */
import { addStyles } from '../../kit.js';
import { h } from '../../kit/v7-dom.js';
import { card } from '../../kit/v7.js';

const CSS = `
.l7.pl7 { display: flex; flex-direction: column; gap: var(--gap); min-width: 0; padding-top: 8px; }
.l7 .pl7-say { margin: 0 12px 16px;  /* the hero's content inset: same x as its title */ max-width: 64ch; font-size: var(--t2); line-height: 1.5; color: var(--hero-ink, var(--ink)); }  /* full ink: the sentence sits on the glow */
.pl7-say b { color: var(--hero-ink, var(--ink)); font-weight: 600; }
/* the ad money warning: on its own solid ground so it reads on the glow, a word and an icon beside the color */
.l7 .pl7-foot { margin: 0 12px 16px; font-size: var(--t2); line-height: 1.5; color: var(--hero-ink, var(--ink)); }
.l7 .pl7-foot p { margin: 0; max-width: 84ch; font-size: inherit; text-wrap: pretty; }
.l7 .pl7-foot p + p { margin-top: 4px; }
.pl7-note { margin: 12px 0 0; font-size: var(--t1); line-height: 1.5; color: var(--muted); }
.pl7-grid { display: grid; grid-template-columns: repeat(12, minmax(0, 1fr)); gap: var(--gap); align-items: stretch; min-width: 0; }
.pl7-grid > * { min-width: 0; } .pl7-col { align-content: start; } .pl7-col > * { min-width: 0; }
.pl7-w12 { grid-column: span 12; } .pl7-w8 { grid-column: span 8; } .pl7-w7 { grid-column: span 7; } .pl7-w5 { grid-column: span 5; } .pl7-w4 { grid-column: span 4; }
.pl7-col > :last-child { flex: 1 0 auto; }
/* Pace: the goal form is one width on every desktop, so it ends with the chart and the ad spend beside it */
@media (min-width: 1101px) { .pl7-pace { grid-template-columns: minmax(0, 1fr) 344px; } .pl7-pace > .pl7-col { grid-column: auto; } .pl7-pace > .pl7-w12 { grid-column: 1 / -1; } }
@media (min-width: 1101px) and (max-width: 1239px) { .pl7-pace { grid-template-columns: minmax(0, 1fr) 312px; } }
.pl7 .l7-hero .l7-card-h { flex-wrap: wrap; gap: 8px 16px; }
.pl7 .l7-hero .l7-hero-n { padding-right: 12px; }
.pl7 .l7-hero .l7-hspark { min-height: 220px; }
.pl7 .l7-hero .l7-hspark .l7-hsv { min-height: 180px; }
/* the goal box: the three numbers, the one worked out, how reachable it is, Save */
.pl7-goal .l7-segc { margin: 0 12px 16px; }
/* the goal body sits on the card's one content inset, the same x as the title and the answer line */
.pl7-goal > div:not(.l7-card-h):not(.l7-segc) { padding: 0 12px; }
/* three across when the card is wide, else the two you type and the worked-out one under them: a typed number is never cut */
.pl7-gf { display: grid; grid-template-columns: repeat(auto-fit, minmax(112px, 1fr)); gap: 12px; }
.pl7-calc { display: flex; flex-direction: column; gap: 4px; padding: 12px 12px; border-radius: var(--r2); background: color-mix(in oklab, var(--ink) 5%, transparent); min-height: var(--hit); justify-content: center; }
.pl7-calc small { font-size: var(--t1); font-weight: 500; color: var(--muted); }
.pl7-calc b { font-size: var(--t2); font-weight: 600; color: var(--ink); }
.pl7-calc button { all: unset; cursor: pointer; font-size: var(--t1); font-weight: 600; color: var(--ink-2); text-decoration: underline; text-underline-offset: 3px; width: fit-content; }
.pl7-reach { margin: 12px 0 0; display: flex; flex-wrap: wrap; align-items: center; gap: 8px 8px; font-size: var(--t2); line-height: 1.5; color: var(--ink-2); }
.pl7-act { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; margin-top: 16px; }
.pl7-act .pl7-note { margin: 0; }
.pl7-totalbox { display: grid; gap: 8px; margin-top: 12px; padding-top: 12px; border-top: 1px solid var(--line); }
.pl7-totalbox .l7-field { max-width: 360px; }
.pl7-whole { display: grid; gap: 8px; margin-top: 12px; padding: 12px 16px; border-radius: var(--r2); background: var(--surface-2, transparent); border: 1px solid var(--line); }
.pl7-totalbox .pl7-whole { margin-top: 0; }
.pl7-whole-h { display: flex; align-items: baseline; justify-content: space-between; gap: 12px; }
.pl7-whole-h small { font-size: var(--t1); font-weight: 500; color: var(--muted); }
.pl7-whole-h b { font-size: var(--t2); font-weight: 600; color: var(--ink); }
.pl7-whole-n { margin: 0; font-size: var(--t2); color: var(--ink-2); }
.pl7-whole-n b { color: var(--ink); }
.pl7-whole .pl7-note { margin: 0; }
.pl7-ro { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; }
.pl7-ro div { padding: 12px 12px; border-radius: var(--r2); background: var(--surface-2, transparent); border: 1px solid var(--line); }
.pl7-ro small { display: block; font-size: var(--t1); color: var(--muted); font-weight: 500; }
.pl7-ro b { font-size: var(--t2); font-weight: 600; }
/* Profit: where the money goes, as stepping bars */
.pl7-walk { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; }
.pl7 .l7-rank-l b { white-space: normal; }  /* "Custom ad spend" reads in full, on two lines when it must */
.pl7-walk li { display: grid; grid-template-columns: minmax(0, 8.5rem) minmax(112px, 1fr) 5.5rem 3rem; gap: 12px; align-items: center; min-height: 40px; padding: 4px 0; }
.pl7-walk li + li { border-top: 1px solid var(--line); }
.pl7-walk .lb { font-size: var(--t2); color: var(--ink); }
.pl7-walk .lb small { display: block; font-size: var(--t1); color: var(--muted); }
.pl7-walk li.cost .tr > i { background: color-mix(in oklab, var(--ink) 30%, var(--surface)); }
.pl7-walk li.sum.hot .tr > i { background: var(--ember); }
.pl7-walk li.neg .tr > i { background: var(--bad); }
.pl7-walk li.sum .lb, .pl7-walk li.sum .v { font-weight: 600; }
.pl7-walk .v, .pl7-walk .p { text-align: right; font-size: var(--t2); }
.pl7-walk .p { color: var(--muted); font-size: var(--t1); }
.pl7-fixed { list-style: none; margin: 0; padding: 0; }
.pl7-fixed li { display: grid; grid-template-columns: minmax(min-content, 1fr) minmax(0, max-content); gap: 12px; padding: 8px 0; font-size: var(--t2); }
.pl7-fixed li + li { border-top: 1px solid var(--line); }
.pl7-fixed li.t { font-weight: 600; }
.l7-hero > .pl7-poas { margin-left: 12px; color: var(--ink); }  /* on the glow, words are full ink */
/* Calendar: the month itself is month7.js. Here: each layer's color */
/* a send is email's color, a post organic's, an ad Meta's (DESIGN 2). A sale is ink and a launch slate: ember is never a kind, and a sale can run for weeks */
.pl7, .l7-sheet .pl7-sh { --ly-sales: var(--ink); --ly-launches: var(--slate); --ly-sends: var(--email); --ly-social: var(--src-organic); --ly-ads: var(--meta); }
/* Coming up runs the card width: two columns of days at desktop, so it never leaves an empty column beside it */
/* two columns, read down then across: the two rows side by side are the same height, and the line over the first row of each is cut off */
@media (min-width: 1100px) { .pl7-next .mo7-up { display: grid; grid-auto-flow: column; grid-template-rows: repeat(var(--half, 5), auto); grid-auto-columns: minmax(0, 1fr); column-gap: 24px; clip-path: inset(1px -24px 0); } .pl7-next .mo7-up li { display: grid; grid-template-columns: minmax(0, 1fr); align-content: center; margin-top: -1px; border-top: 1px solid var(--line); } }
.pl7-sh { display: flex; flex-direction: column; gap: 16px; }
.pl7-sh h3 { margin: 0 0 8px; font-size: var(--t2); font-weight: 600; }
.pl7-sh .l7-field + .l7-field { margin-top: 12px; }
.pl7-sh .pl7-two { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
.pl7-sh .pl7-two .l7-field + .l7-field { margin-top: 0; }
.pl7-sh .pl7-act { margin-top: 4px; }
.pl7-figs { grid-template-columns: repeat(3, minmax(0, 1fr)); }
.pl7-pnh .l7-pn-g i { border-top-color: color-mix(in oklab, var(--hero-ink, var(--ink)) 14%, transparent); }
.pl7-pnh .l7-pn-g i.z { border-top-color: color-mix(in oklab, var(--hero-ink, var(--ink)) 45%, transparent); }
.pl7-pnh { margin: 16px 12px 16px; padding-top: 16px; }  /* the top axis label sits clear of the sentence above */
.pl7-fix { color: inherit; font-weight: 600; text-decoration: underline; text-underline-offset: 3px; }
.pl7-head-act { margin-left: auto; }
/* Profit: how far above break-even, one bar */
.pl7-be { position: relative; margin: 16px 12px 4px; padding: 0 0 24px; }
.pl7-be-now { position: relative; display: flex; align-items: baseline; gap: 8px; margin-bottom: 8px; }
.pl7-be-now b { font-size: var(--t2); font-weight: 600; color: var(--ink); }
.pl7-be.under .pl7-be-now b { color: var(--bad); }
.pl7-be-now small { font-size: var(--t1); font-weight: 500; color: var(--muted); }
.pl7-be.under .pl7-be-tr .fill { background: var(--bad); }
.pl7-be-tr > .mk.goal { background: none; border-left: 2px dashed var(--ink-2); width: 0; }
.pl7-be-lb { position: relative; height: 18px; margin-top: 8px; }
.pl7-be-lb span { position: absolute; transform: translateX(-50%); white-space: nowrap; font-size: var(--t1); font-weight: 500; color: var(--ink-2); }
.pl7-be-lb span.goal { color: var(--muted); }
.pl7-be-lb.two { height: 36px; } .pl7-be-lb.two span.goal { top: 18px; }
.pl7 { padding-bottom: 72px; }
.l7 .pl7-say { margin-bottom: 24px; }
/* the Pace legend sits under the sentence with room above it */
.pl7 .l7-hero .l7-hero-line { margin-top: 16px; }
.pl7 .l7-hero > .l7-card-h { padding-right: 12px; } .pl7 .l7-hero > .l7-card-h > .l7-view-sw { margin-left: auto; }  /* the switch sits at the right end, as on every card */
.pl7 .l7-hstat .l7-wn { white-space: normal; min-width: 0; max-width: 100%; }
.pl7 .l7-pace .sg { stroke: var(--hero-ink); stroke-width: 2; stroke-dasharray: 10 4 2 4; opacity: .9; }
.pl7 .l7-hsl .k4 { border: 0; height: 2px; background: repeating-linear-gradient(90deg, var(--hero-ink) 0 7px, transparent 7px 9px, var(--hero-ink) 9px 10px, transparent 10px 12px); }
.pl7-typed { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; margin: 0 0 12px; color: var(--ink-2); font-size: var(--t1); }
@media (max-width: 1000px) { .pl7 .l7-hstats { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
@media (max-width: 1023px) { .pl7-next { display: none; } }  /* the month is already a list of days there */
@media (max-width: 1100px) {
  .pl7-w7, .pl7-w5, .pl7-w8, .pl7-w4 { grid-column: span 12; } .pl7-col { display: contents; } .pl7-col > * { grid-column: span 12; }
}
@media (max-width: 767px) {
  .pl7-gf, .pl7-ro { grid-template-columns: minmax(0, 1fr); }
  .pl7-goal .l7-segc { display: flex; } .pl7-goal .l7-segc button { flex: 1 1 0; min-width: 0; padding: 0; }
  .pl7-walk li { grid-template-columns: minmax(0, 1fr) 5.5rem; grid-template-areas: "lb v" "tr p"; row-gap: 8px; }
  .pl7-walk .lb { grid-area: lb; } .pl7-walk .tr { grid-area: tr; } .pl7-walk .v { grid-area: v; } .pl7-walk .p { grid-area: p; }
  .pl7 .l7-hero .l7-hspark { min-height: 180px; }
  .pl7 .l7-hero .l7-hspark .l7-hsv { min-height: 140px; }
}
/* a hero's table view sits on an opaque inset that scrolls (8 rows or so) */
.pl7 .l7-hero .l7-view > .l7-tbl { --hero-ink: var(--ink); --hero-ink-2: var(--muted); max-height: 320px; overflow: auto; background: var(--surface); color: var(--ink); border-radius: var(--r2); box-shadow: 0 0 0 1px var(--line); }
/* the hero's Chart/Table switch sits on a solid pill like the date chip beside it, so the unpressed word reads on the glow */
.pl7 .l7-chip-n { display: inline-flex; align-items: center; height: 24px; padding: 0 8px; border-radius: var(--pill); font-size: var(--t1); font-weight: 600; color: var(--ink-2); background: color-mix(in oklab, var(--ink) 6%, transparent); }
.pl7-sug { list-style: none; margin: 0; padding: 0 12px; display: flex; flex-direction: column; gap: 8px; }
.pl7-sug li { font-size: var(--t2); line-height: 1.45; color: var(--ink); }
.pl7-sug small { display: block; margin-top: 2px; font-size: var(--t1); color: var(--muted); }
`;

export const addPlan7Css = () => addStyles('plan-v7', CSS);
/** The question every Plan page answers, then this page's own part of it. */
export const planAsk = (q, part) => h('p', { class: 'l7-ask pl7-ask' }, h('b', null, q), part ? h('span', null, part) : null);

/** Suggestions (Rules or AI mode only; Data only never shows one): each line says what to do, then the rule that fired. */
export function suggestCard(list) {
  const c = card({ title: 'Suggestions', win: 'From the numbers on this page', cls: 'pl7-w12', sub: 'What to do next, each with the rule that suggested it.' });
  c.append(h('ul', { class: 'pl7-sug' }, ...list.map(s => h('li', null, s.text, s.rule ? h('small', null, 'Why: ' + s.rule) : null))));
  return c;
}
