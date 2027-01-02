/* The brand board's own layout. Every color, size, corner and gap is a token. */
export const DESIGN_CSS = `
.ds7 { display: grid; gap: var(--gap); grid-template-columns: minmax(0, 1fr); }
.ds7-bar { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; }
.ds7-bar .ds7-more { display: flex; gap: 8px; margin-left: auto; }
.ds7-sw1 { display: inline-flex; align-items: center; gap: 8px; color: var(--ink-2); }
.ds7-grid { display: grid; gap: var(--gap); grid-template-columns: repeat(12, minmax(0, 1fr)); }
.ds7-grid > .l7-card { grid-column: span 5; }
.ds7-grid > :is(:nth-child(3), :nth-child(5), :nth-child(7)) { grid-column: span 7; }
.ds7-grid > :is(:nth-child(9), :nth-child(10)) { grid-column: span 6; }
.ds7-grid > .ds7-mark { grid-column: span 4; }
.ds7-grid > .ds7-color { grid-column: span 8; }
.ds7-grid > :last-child { grid-column: 1 / -1; }
.ds7 ul, .ds7 ol { list-style: none; margin: 0; padding: 0; }

.ds7-logo { display: flex; align-items: center; gap: 16px; padding: 12px 12px 24px; }
.ds7-logo b { font-family: var(--display); font-size: var(--t5); font-weight: 700; line-height: 1; }
.ds7-tile { display: grid; place-items: center; width: 72px; height: 72px; flex: none; border-radius: var(--r1); background: linear-gradient(180deg, var(--ember-hi), var(--ember-lo)); box-shadow: var(--sh-tile); }
.ds7-tile svg { width: 56px; height: 56px; }
.ds7-face { display: grid; gap: 4px; flex: 1; align-content: center; padding: 16px 12px; border-top: 1px solid var(--line); color: var(--ink-2); overflow-wrap: anywhere; }
.ds7-face b { font-size: var(--t5); font-weight: 600; line-height: 1.2; color: var(--ink); }
.ds7-face.d :is(b, p) { font-family: var(--display); font-weight: 700; }

.ds7-colors { display: grid; gap: 20px 24px; grid-template-columns: repeat(12, minmax(0, 1fr)); padding: 0 12px 12px; }
.ds7-cset { display: grid; gap: 8px; align-content: start; grid-column: span 6; }
.ds7-cset:last-child { grid-column: 1 / -1; }
.ds7-cset h3 { font-size: var(--t2); font-weight: 600; }
.ds7-cset p { font-size: var(--t1); color: var(--muted); text-wrap: pretty; }
.ds7-cset ul { display: grid; gap: 8px; grid-template-columns: repeat(var(--n), minmax(0, 1fr)); }
.ds7-cset li { display: grid; align-content: start; min-width: 0; font-size: var(--t1); }
.ds7-cset li i { height: 64px; margin-bottom: 8px; border-radius: var(--r2); box-shadow: inset 0 0 0 1px var(--line); }
.ds7-cset li b { font-weight: 600; line-height: 16px; }
.ds7-cset li small { font-size: var(--t1); color: var(--muted); }

.ds7-type li { display: grid; grid-template-columns: minmax(0, 1fr) 200px; gap: 4px 16px; align-items: center; padding: 12px; }
.ds7-type li + li { border-top: 1px solid var(--line); }
.ds7-type .say { min-width: 0; line-height: 1.1; }
.ds7-type .say.d { font-family: var(--display); font-weight: 700; }
.ds7-type .of { font-size: var(--t1); color: var(--muted); }
.ds7-type .of b { display: block; font-size: var(--t2); font-weight: 600; color: var(--ink); }

.ds7-cor li { display: grid; grid-template-columns: 96px 64px minmax(0, 1fr); gap: 16px; align-items: center; padding: 12px; }
.ds7-cor li + li { border-top: 1px solid var(--line); }
.ds7-cor i { height: 80px; border: 2px solid var(--ink); background: var(--sunk); }
.ds7-cor .l7-num { font-size: var(--t4); font-weight: 700; }
.ds7-cor span { font-weight: 600; }
.ds7-cor small { display: block; margin-top: 4px; font-size: var(--t1); font-weight: 400; color: var(--muted); }

.ds7-line { display: grid; grid-template-columns: 88px minmax(0, 1fr); gap: 8px 16px; align-items: center; padding: 12px; }
.ds7-line + .ds7-line { border-top: 1px solid var(--line); }
.ds7-line > div { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; min-width: 0; }
.ds7-fields { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px; width: 100%; }

.ds7-sp { display: flex; flex-wrap: wrap; align-items: flex-end; gap: 12px 16px; padding: 12px 12px 24px !important; }
.ds7-sp li { display: grid; gap: 8px; justify-items: center; }
.ds7-sp i { display: block; border-radius: var(--r3); background: color-mix(in oklab, var(--ink) 30%, var(--surface)); }
.ds7-sp li:first-child i { border-radius: 0; }
.ds7-sp b { font-size: var(--t1); font-weight: 600; color: var(--ink-2); }
.ds7-facts li { display: flex; justify-content: space-between; gap: 16px; padding: 12px; border-top: 1px solid var(--line); color: var(--ink-2); }
.ds7-facts b { font-weight: 600; color: var(--ink); }

.ds7-one { display: grid; gap: 4px; justify-items: start; padding: 0 12px 16px; }
.ds7-one .l7-num { font-size: var(--t5); font-weight: 700; }

.ds7-surf { grid-template-columns: repeat(2, minmax(0, 1fr)); }
.ds7-wellbox { display: grid; gap: 12px; grid-column: 1 / -1; padding-top: 8px; }
.ds7-wellbox .l7-splitw { padding: 0; }

.ds7-mob { display: grid; width: 100%; grid-template-columns: 64px minmax(0, 1fr) auto; gap: 8px 16px; align-items: baseline; padding: 12px; border: 0; border-radius: var(--r2); background: none; text-align: left; }
.ds7-mob b { font-weight: 600; } .ds7-mob span { color: var(--ink-2); } .ds7-mob em { font-style: normal; font-size: var(--t1); color: var(--muted); }
.ds7-mob i { grid-column: 1 / -1; display: block; height: 8px; border-radius: var(--r3); background: var(--sunk); overflow: hidden; }
.ds7-mob u { display: block; height: 100%; border-radius: inherit; background: color-mix(in oklab, var(--ink) 48%, var(--surface)); transform-origin: 0 50%; }
@media (hover: hover) { .ds7-mob:hover { background: color-mix(in oklab, var(--ink) 5%, transparent); } }
@keyframes ds7grow { from { transform: scaleX(0); } }
.ds7-mob.go u { animation: ds7grow var(--d-press) var(--ease-out); }
.ds7-mob.go.m-fast u { animation-duration: var(--d-fast); } .ds7-mob.go.m-sheet u { animation-duration: var(--d-sheet); animation-timing-function: var(--ease-slide); } .ds7-mob.go.m-grow u { animation-duration: var(--d-grow); }

.ds7-ico { display: grid; grid-template-columns: repeat(auto-fill, minmax(88px, 1fr)); gap: 4px; padding: 0 12px 12px !important; }
.ds7-ico li { display: grid; gap: 4px; align-content: start; justify-items: center; padding: 8px 4px; text-align: center; font-size: var(--t1); color: var(--muted); overflow-wrap: anywhere; }
.ds7-ico li svg { width: 20px; height: 20px; color: var(--ink); }
.ds7-ico.logos { padding-top: 12px !important; border-top: 1px solid var(--line); }

.ds7-frame { display: grid; justify-items: center; }
.ds7-frame iframe { max-width: 100%; height: calc(100vh - 180px); border: 0; border-radius: var(--r1); background: var(--bg); box-shadow: var(--sh-card); }

.ds7-promo { position: relative; isolation: isolate; padding: var(--sp-8); }
.ds7-hero { display: grid; grid-template-columns: minmax(260px, 340px) minmax(0, 1fr); gap: var(--sp-8); align-items: start; }
.ds7-hero > :first-child { display: grid; gap: var(--sp-4); padding-top: var(--sp-4); }
.ds7-row { display: flex; align-items: center; gap: var(--sp-3); flex-wrap: wrap; }

@media (max-width: 1180px) {
  .ds7-grid > .l7-card { grid-column: 1 / -1 !important; }
  .ds7-hero { grid-template-columns: minmax(0, 1fr); }
}
@media (max-width: 767px) {
  .ds7-bar .ds7-more { margin-left: 0; }
  .ds7-cset, .ds7-cset:nth-child(n) { grid-column: 1 / -1; }
  .ds7-cset:last-child ul { grid-template-columns: repeat(4, minmax(0, 1fr)); }
  .ds7-type li { grid-template-columns: minmax(0, 1fr); }
  .ds7-cor li { grid-template-columns: 64px 48px minmax(0, 1fr); gap: 12px; }
  .ds7-cor i { height: 48px; }
  .ds7-line { grid-template-columns: minmax(0, 1fr); }
  .ds7-ico { grid-template-columns: repeat(4, minmax(0, 1fr)); }
}
`;
