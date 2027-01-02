/* Morning report styles: the approved mock (2026-12-08), on the v7 tokens, everything under .mr. The detail opens in
   the shared sheet (kit/v7.js sheet7) widened by .mr-sheet. Six type sizes, ember only on the glow, the primary button
   and the best bar; green and red only for goal state. */
import { addStyles } from '../../kit.js';

const CSS = `
.mr{font-family:var(--sans);color:var(--ink);font-size:var(--t2);line-height:1.45;padding-bottom:48px}
.mr *{box-sizing:border-box;min-width:0}
.mr .num{font-family:var(--display);letter-spacing:-.02em;line-height:1}
.mr .num small{font-family:var(--sans);font-weight:500;font-size:var(--t2);opacity:.62;letter-spacing:0;margin-left:1px}
.mr .g{color:var(--good)}.mr .b{color:var(--bad)}
.mr .lab{font-size:var(--t1);font-weight:600;color:var(--muted)}
.mr button:not([class*="l7-"],[class*="l7-"]>*){font:inherit;color:inherit;border:1px solid transparent;background:none;cursor:pointer}
.mr button.l7-btn{font-family:inherit;cursor:pointer}

.mr-sec{margin-top:40px}
.mr-sech{display:flex;align-items:baseline;gap:12px;flex-wrap:wrap;margin:0 0 16px}
.mr-sech h2{font:700 var(--t3)/1.2 var(--display);letter-spacing:-.018em;margin:0}
.mr-sech p{margin:0;color:var(--muted)}

.mr-spark{display:block;width:100%;height:56px;margin-top:16px}

.mr-note{margin:8px 0 0;font-size:var(--t1);color:var(--muted)}

.mr-cardh{display:flex;justify-content:space-between;align-items:baseline;gap:12px;margin-bottom:12px}
.mr-cardh h3{font:700 var(--t3) var(--display);margin:0;letter-spacing:-.01em}
.mr-cardh .s{font-size:var(--t1);color:var(--muted)}
.mr-ans{margin:-4px 0 12px;color:var(--ink-2)}

.mr-ads{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}
.mr-sheet .mr-ads{grid-template-columns:minmax(0,1fr)}
.mr-ad{display:grid;grid-template-columns:72px minmax(0,1fr);gap:12px;padding:12px;border-radius:var(--r2);background:linear-gradient(180deg,var(--tile-a),var(--tile-b));box-shadow:var(--sh-tile)}
.mr-thumb{width:72px;aspect-ratio:4/5;border-radius:var(--r2);background:linear-gradient(160deg,color-mix(in oklab,var(--muted) 30%,var(--sunk)),var(--sunk));box-shadow:var(--sh-sunk);position:relative;overflow:hidden}
.mr-thumb img{width:100%;height:100%;object-fit:cover;display:block}
.mr-ad .an{font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.mr-ad .am{display:grid;grid-template-columns:repeat(3,auto);justify-content:start;gap:2px 16px;margin-top:12px;font-size:var(--t1);color:var(--muted)}
.mr-ad .am b{display:block;font-size:var(--t2);font-weight:600;color:var(--ink)}
.mr-ad .rk{font-size:var(--t1);font-weight:600;color:var(--muted);margin-bottom:2px}

.mr-btns{display:flex;gap:8px;flex-wrap:wrap;justify-content:flex-end}
.mr-flag.done .ft{color:var(--muted)}
.mr-flag .state{font-size:var(--t1);color:var(--muted);text-align:right}
.mr-flag .state b{color:var(--ink)}
.mr-link{display:inline-flex;align-items:center;color:var(--ink);text-decoration:underline;text-underline-offset:2px;font-weight:600;font-size:var(--t1);margin-left:8px;min-height:var(--ctl-md)}
.mr-none{color:var(--muted);margin:12px 0}

.mr-pop{position:absolute;z-index:70;width:380px;padding:16px;border-radius:var(--r1);background:var(--tip-bg);color:var(--ink);border:1px solid var(--line);box-shadow:0 8px 24px var(--shade-s);transform-origin:top right;animation:mr-pop var(--d-fast) var(--ease-out);font-family:var(--sans);font-size:var(--t2)}
@keyframes mr-pop{from{opacity:0;transform:scale(.95)}}
.mr-pop h4{margin:0 0 4px;font:700 var(--t3) var(--display);color:var(--ink)}
.mr-pop .about{font-size:var(--t1);color:var(--muted);margin:0 0 8px}
.mr-pop .lab{display:block;margin:12px 0 8px;font-size:var(--t1);font-weight:600;color:var(--muted)}
.mr-picks{display:flex;flex-wrap:wrap;gap:8px}
.mr-msg{white-space:pre-wrap;margin:0;padding:12px 12px;border-radius:var(--r2);background:var(--sunk);box-shadow:var(--sh-sunk);font-size:var(--t1);color:var(--ink-2);font-family:var(--sans);line-height:1.45;overflow-wrap:anywhere;max-height:220px;overflow-x:hidden;overflow-y:auto}
.mr-pop .go{display:flex;justify-content:space-between;align-items:center;margin-top:16px;gap:12px}
.mr-pop .go small{color:var(--muted);font-size:var(--t1)}
.mr-pop .err{color:var(--bad);font-size:var(--t1);margin:8px 0 0}

.l7-sheet.mr-sheet{width:760px}
/* a Yes or No from the brand sheet opens the Buyer list decision sheet: it sits above this one */
body:has(.l7-sheet.mr-sheet.on) .sheet-host{z-index:96 !important}
.mr-sh{font-family:var(--sans);font-size:var(--t2);color:var(--ink)}
.mr-sh>.l7-state{margin-bottom:12px}
.mr-mt{width:100%;border-collapse:collapse}
.mr-mt th{font-size:var(--t1);font-weight:600;color:var(--muted);text-align:right;padding:8px 12px;border-bottom:1px solid var(--line)}
.mr-mt th small{display:block;font-weight:500}
.mr-mt th:first-child,.mr-mt td:first-child{text-align:left;padding-left:0}
.mr-mt td{text-align:right;padding:12px 12px;border-bottom:1px solid var(--line);font-size:var(--t2);font-weight:600}
.mr-mt td:first-child{font:600 var(--t2) var(--sans);color:var(--ink-2)}
.mr-mt td.g{color:var(--good)}.mr-mt td.b{color:var(--bad)}
.mr-shs{margin-top:28px}
.mr-shs .mr-cardh{margin-bottom:8px}
.mr-chart{position:relative;height:240px;border-radius:var(--r2);background:var(--sunk);box-shadow:var(--sh-sunk);padding:16px 16px 28px 48px}
.mr-chart svg{width:100%;height:100%;display:block;overflow:visible}

.mr-legend{display:flex;gap:16px;flex-wrap:wrap;font-size:var(--t1);color:var(--muted);margin:0 0 12px}
.mr-legend i{display:inline-block;width:14px;height:0;border-top:2px dashed var(--good);vertical-align:middle;margin-right:8px}
.mr-legend i.be{border-top:2px dotted var(--muted)}
.mr-legend i.bar{width:10px;height:10px;border:0;background:var(--muted)}
.mr-threel{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}
.mr-lst{padding:16px;border-radius:var(--r2);background:linear-gradient(180deg,var(--tile-a),var(--tile-b));box-shadow:var(--sh-tile)}
.mr-lst h4{display:flex;justify-content:space-between;align-items:baseline;margin:0 0 8px;font:700 var(--t2) var(--sans)}
.mr-lst ul{list-style:none;padding:0;margin:0}
.mr-lst li{padding:8px 0;border-top:1px solid var(--line);font-size:var(--t2)}
.mr-lst li small{display:block;color:var(--muted);font-size:var(--t1)}
/* 2026-12-08: the parts that open (top ads, calls, launches, asks), one tap Yes, the campaigns panel */
button.mr-ad.tap{font:inherit;color:inherit;text-align:left;border:0;cursor:pointer;width:100%;transition:transform var(--d-press) var(--ease-out),box-shadow var(--d-press)}
button.mr-ad.tap:hover{box-shadow:var(--sh-tile),0 0 0 2px color-mix(in oklab,var(--ink) 18%,transparent)}
button.mr-ad.tap:active{transform:scale(.985)}
.mr-row{display:flex;justify-content:space-between;align-items:center;gap:12px;color:inherit;text-decoration:none;min-height:40px;border-radius:var(--r2)}
.mr-row:hover .go,.mr-row:focus-visible .go{color:var(--ink)}
.mr-row small{display:block;color:var(--muted);font-size:var(--t1)}
.mr-row .go{color:var(--muted);font-weight:700;flex:none}
.mr-lst li:has(.mr-row){padding:4px 0}

.mr-lab{display:grid;gap:4px;font-size:var(--t1);color:var(--muted);width:100%;text-align:left}
.mr-back{font:inherit;font-weight:600;font-size:var(--t1);color:var(--ink-2);background:none;border:0;padding:0;margin:0 0 12px;cursor:pointer;min-height:var(--ctl-md)}
.mr-back:hover{color:var(--ink)}
.mr-call-what{font-size:var(--t2);font-weight:600;margin:0 0 4px}
.mr-call-on{margin:0 0 16px;color:var(--ink-2)}
.mr-call-on small{display:block;color:var(--muted);font-size:var(--t1)}
.mr-call-on .st{display:inline-block;margin-right:8px;padding:2px 8px;border-radius:var(--pill);background:var(--btn-a);font-size:var(--t1);font-weight:600}
.mr-facts{grid-template-columns:repeat(2,minmax(0,1fr));margin:0 0 16px}.mr-facts>:last-child:nth-child(odd){grid-column:1/-1}

.mr-adwrap{display:grid;grid-template-columns:minmax(0,320px) minmax(0,1fr);gap:16px;align-items:start}
.mr-adpic{display:block;border-radius:var(--r2);overflow:hidden;background:var(--btn-a);aspect-ratio:4/5;position:relative}
.mr-adpic img{width:100%;height:100%;object-fit:cover;display:block}
.l7-sheet.full .mr-adwrap{grid-template-columns:minmax(0,460px) minmax(0,1fr)}
.mr-shfoot{display:flex;gap:12px;flex-wrap:wrap}
.mr-shfoot a.l7-btn{display:inline-flex;align-items:center;text-decoration:none;color:inherit}
.mr-shfoot a.l7-btn.yes{color:var(--on-ember)}
.mr .l7-btn.red{background:var(--bad);color:#fff;border-color:var(--bad)!important}
.mr-cs-tools{display:flex;align-items:center;gap:12px}

.mr-shfoot{margin-top:24px;display:flex;justify-content:flex-end}

/* 2026-12-09: Send to clients (the first section), the sheet's number cards, the day cards, the campaigns cards */
.mr-cl .mr-sech .l7-btn{margin-left:auto}
.mr-cl-from{margin:0 0 4px;color:var(--ink-2)}
.mr-cl-from.warn{color:var(--bad)}

.mr-cl-edit{font-family:var(--mono,ui-monospace,monospace)!important;font-size:var(--t1)!important}
.mr-cl-edw{display:grid;gap:8px}
.mr-cl-go{display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap}
.mr-cl-wk{display:flex;flex-direction:column;gap:12px;padding:12px;border:1px solid var(--line,rgba(127,127,127,.25));border-radius:var(--r2);margin:8px 0}
.mr-cl-wk .mr-cl-go{align-items:center}
.mr-cl-pts{margin:0;padding-left:20px;display:flex;flex-direction:column;gap:4px}
.mr-cl-msg{margin:0;color:var(--bad);font-size:var(--t1)}
.mr-goal{display:grid;gap:8px;margin-top:8px;padding-top:8px;border-top:1px solid var(--line)}
.mr-goal .mr-note{margin:0}
.mr-goal-f{display:flex;flex-wrap:wrap;gap:8px;align-items:end}
.mr-goal-f .mr-lab{width:auto;flex:1 1 120px}
.mr-goal-f input{min-width:0}
.mr-cl-msg:empty{display:none}
.mr-cl-done{display:flex;justify-content:space-between;align-items:center;gap:12px;font-weight:600;color:var(--ink)}
.mr-dlb+.mr-mc{margin-top:24px}
.mr-mc{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;margin:0 0 16px}
.mr-mcard{padding:12px 16px;border-radius:var(--r2);background:linear-gradient(180deg,var(--tile-a),var(--tile-b));box-shadow:var(--sh-tile)}
.mr-mcl{font-size:var(--t1);font-weight:600;color:var(--ink-2);margin-bottom:8px}
.mr-mc3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
.mr-mc3 div>span{display:block;font-size:var(--t1);color:var(--muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.mr-mc3 b{font-size:var(--t2);font-weight:600;white-space:nowrap}
:is(.mr-mc3,.mr-day) .l7-gc{font-weight:inherit}
.mr-days{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px;max-height:360px;overflow:auto;padding:2px}
.mr-days[hidden]{display:none}
.mr-day{padding:12px 12px;border-radius:var(--r2);background:linear-gradient(180deg,var(--tile-a),var(--tile-b));box-shadow:var(--sh-tile)}
.mr-day .d{font-weight:700;margin-bottom:8px}
.mr-day .r{display:flex;justify-content:space-between;gap:8px;font-size:var(--t1)}
.mr-day .r>span{color:var(--muted)}

@media (max-width:767px){

  .mr-ads,.mr-threel{grid-template-columns:minmax(0,1fr)}
  
  #mr-brands .mr-spark{display:none}
  .mr-mt td{font-size:var(--t2);padding:12px 8px}
  .mr-mt th{padding:8px 8px}
  .mr-pop{position:fixed;z-index:95;left:12px!important;right:12px;width:auto;top:auto!important;bottom:calc(88px + env(safe-area-inset-bottom));max-height:calc(100dvh - 120px);overflow-y:auto;overscroll-behavior:contain}
  .mr-link{min-height:var(--hit)}
  .l7-sheet.mr-sheet{width:auto}
  .mr-adwrap,.l7-sheet.full .mr-adwrap{grid-template-columns:1fr}

  .mr-cl .mr-sech .l7-btn{margin-left:0;width:100%}
  .mr-cl-go .l7-btn{flex:1 1 auto;min-width:max-content}
  .mr-mc{grid-template-columns:minmax(0,1fr)}
  .mr-days{grid-template-columns:repeat(2,minmax(0,1fr))}

  .mr-dl-go .l7-btn{flex:1 1 auto;min-width:max-content}
  .mr-sech .mr-sendall{margin-left:0;width:100%}
}

/* 2026-12-09 fixes: the daily lives on the brand card (a card is a wrapper: the open button, then the daily strip,
   never a button inside a button), the daily preview in the approved format, the charts' hover */
.mr-bc-open{font:inherit;color:inherit;background:none;border:0;border-radius:var(--r1) var(--r1) 0 0;padding:12px;text-align:left;width:100%;display:flex;flex-direction:column;align-items:stretch;cursor:pointer;transition:background var(--d-fast)}
.mr-bc-open:active{transform:scale(.99)}
@media (hover:hover){.mr-bc-open:hover{background:color-mix(in oklab,var(--ink) 4%,transparent)}}
.mr-dl{display:grid;gap:8px}
.mr-dl-row{display:flex;align-items:center;justify-content:space-between;gap:8px 4px;flex-wrap:wrap;min-height:var(--ctl-md)}
.mr-dl-st{display:flex;align-items:center;justify-content:space-between;gap:4px 8px;flex-wrap:wrap}.mr-dl-st>:last-child{margin-left:auto}  /* the state is at the right end on every card, with or without a goal before it */
.mr-dl-go{display:flex;gap:8px;flex-wrap:wrap;min-height:var(--ctl-md)} @media (min-width:768px){.mr-dl-go{margin-right:-4px}}  /* a card with nothing to press keeps the line, so a row of cards ends level; the last 4px are into the card's edge, so two long buttons share one line */
.mr-dl-go .l7-btn{padding:0 12px}
.mr-sech .mr-sendall{margin-left:auto;align-self:center}
.mr-dl-only{margin-top:20px}
.mr-dl-onlyh{font:700 var(--t2) var(--sans);color:var(--muted);margin:0 0 12px}
.mr-dlb{display:grid;gap:12px}
.mr-dlb .mr-cardh{margin-bottom:0;align-items:center;flex-wrap:wrap;gap:8px}
.mr-dlb .mr-cardh h3{white-space:nowrap}
.mr-dlb-s{display:flex;gap:12px;align-items:center;flex-wrap:wrap;justify-content:flex-end}
.mr-dlb .mr-cl-from{margin:0}
/* the daily as the client sees it (round 2, 2026-12-09 night): drawn like a Slack message. The app's avatar (the ember
   tile with its L and dot), the name line with the APP tag, the blocks, each attachment with its colored bar, "1 reply"
   that opens the thread, the note as the person's own message under it. Slack's own light look on any theme. */
.mr-sk{--sk-ink:#1D1C1D;--sk-mute:#616061;--sk-line:#DDDDDD;background:#fff;color:var(--sk-ink);border-radius:var(--r2);box-shadow:var(--sh-tile);padding:16px 16px 12px;display:grid;gap:12px;font:var(--t2)/1.46 -apple-system,BlinkMacSystemFont,"Segoe UI",Lato,Helvetica,Arial,sans-serif;overflow-wrap:anywhere}
.mr-sk-msg{display:grid;grid-template-columns:36px minmax(0,1fr);gap:8px;align-items:start}
.mr-sk-msg[hidden]{display:none}
.mr-sk-av{width:36px;height:36px;border-radius:var(--r2);display:grid;place-items:center;flex:none;overflow:hidden}
.mr-sk-av.app{background:radial-gradient(120% 120% at 30% 20%,#FF9A45,#FF4D00 60%,#C93A00);box-shadow:inset 0 0 0 1px rgba(255,170,110,.35)}
.mr-sk-av.app svg{width:21px;height:21px}
.mr-sk-av.you{background:#4A154B;color:#fff;font:700 var(--t2)/1 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif}
.mr-sk-main{display:grid;gap:2px}
.mr-sk-who{display:flex;align-items:baseline;gap:8px;flex-wrap:wrap}
.mr-sk-who b{font-weight:900;font-size:var(--t2)}
.mr-sk-tag{font-size:var(--t1);font-weight:700;letter-spacing:.03em;color:var(--sk-mute);background:#EBEBEB;border-radius:var(--r3);padding:1px 4px;line-height:1.3}
.mr-sk-time{font-size:var(--t1);color:var(--sk-mute)}
.mr-sk-body{display:grid;gap:8px}
.mr-sk-hd{font-weight:900;font-size:var(--t3);line-height:1.33;margin-top:2px}
.mr-sk-cx{font-size:var(--t1);color:var(--sk-mute);display:flex;gap:8px;flex-wrap:wrap}
.mr-sk-cx b{color:var(--sk-ink)}
.mr-sk-hr{border:0;border-top:1px solid var(--sk-line);margin:4px 0;width:100%}
.mr-sk-tx b{font-weight:700}
.mr-sk-tx i,.mr-sk-f i{color:var(--sk-mute);font-size:var(--t2)}
.mr-sk-fl{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px 16px;margin-top:2px}
.mr-sk-f b{font-weight:700}
.mr-sk-att{display:grid;gap:4px;padding:2px 0 2px 12px;border-left:4px solid var(--bar);border-radius:var(--r3);margin-top:2px}
.mr-sk-ac{display:flex;gap:8px;flex-wrap:wrap;margin-top:4px}
.mr-sk-btn{display:inline-flex;align-items:center;min-height:30px;padding:0 12px;border:1px solid #BBBBBB;border-radius:var(--r3);font-weight:700;font-size:var(--t2);color:var(--sk-ink);text-decoration:none;background:#fff}
@media (hover:hover){a.mr-sk-btn:hover{background:#F8F8F8}}
.mr-sk .mr-sk-rep{display:inline-flex;align-items:center;gap:8px;margin-top:8px;padding:3px 8px 3px 3px;border:1px solid transparent;border-radius:var(--r3);font-size:var(--t2);color:#1264A3;justify-self:start;cursor:pointer;background:none;font-family:inherit}
@media (hover:hover){.mr-sk .mr-sk-rep:hover{background:#fff;border-color:var(--sk-line)}}
.mr-sk-rep .mr-sk-av{width:22px;height:22px;border-radius:var(--r3)}
.mr-sk-rep .mr-sk-av svg{width:13px;height:13px}
.mr-sk-rep b{font-weight:700}
.mr-sk-rep :is(b,.mr-sk-arr){flex:none}
.mr-sk-rep span:not(.mr-sk-av){color:var(--sk-mute)}
.mr-sk-rep .mr-sk-arr{color:#1264A3}
.mr-sk-thread{margin-left:44px;padding:12px 0 4px 12px;border-left:2px solid var(--sk-line)}
.mr-sk-thread[hidden]{display:none}
.mr-sk-msg.note{padding-top:12px;border-top:1px solid #F0F0F0}
.mr-dlb .mr-cl-go .l7-btn{white-space:nowrap}
@media (max-width:640px){.mr-sk{padding:12px 12px 8px}.mr-sk-thread{margin-left:0}.mr-sk-fl{gap:8px 12px}.mr-sk-hd{font-size:var(--t3)}}
/* the sparkline's hover box sits beside the guide (kit/hovertip.js) */
.mr-spw{position:relative;margin-top:16px}
.mr-spw .mr-spark{margin-top:0}
/* 2026-12-15 redesign (Construct reviewed mock v3): the kit's glow with all brands' MER, brand cards of kit tiles and
   state chips, the ember line, flags with big counts and late launches folded into one row */
.mr-top{margin-bottom:16px}
.mr-hero7{min-height:0}.mr-hero7 .mr-hb{padding:12px 200px 24px 12px}
/* the one ember button stands under the big number, on the calm side: the glow keeps the right corner to itself */
.mr-hb{display:grid;grid-template-columns:auto minmax(200px,1fr);gap:24px 40px;align-items:end}
.mr-hline{align-self:end;padding-bottom:4px;color:var(--hero-ink)}
.mr-hline .k{display:block;font-size:var(--t1);font-weight:600;color:var(--hero-ink-2);margin-bottom:8px}
.mr .mr-hline .mr-spw{padding-left:0}
.mr .mr-hline .mr-spark{height:64px}
.mr-hline .dot{box-shadow:none}
.mr-hb .lbl{font-size:var(--t2);font-weight:600;color:var(--hero-ink)}
.mr-hb .big{font:800 var(--t6)/.95 var(--display);letter-spacing:-.03em;margin:8px 0 12px}
.mr-hb .chg{font-size:var(--t2);font-weight:600;color:var(--hero-ink)}
.mr-hb .act{display:flex;flex-direction:column;align-items:flex-start;gap:8px;margin-top:16px}
/* 356: three numbers fit side by side in a card with their words under them */
.mr-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,356px),1fr));gap:var(--gap)}
.mr-dl-only .mr-grid{grid-template-columns:repeat(auto-fill,minmax(min(100%,356px),1fr))}
.mr .l7-card.mr-bc{display:flex;flex-direction:column;padding:0;gap:0}
.mr button.mr-bc-open{gap:12px;border:0}
/* cards side by side share their lines (name, tiles, budget, line, foot): a card whose tile carries a pill never pushes its own line down alone */
.mr #mr-brands>.mr-bc{display:grid;grid-row:span 5;grid-template-columns:minmax(0,1fr);grid-template-rows:subgrid}
.mr #mr-brands .mr-bc-open{display:grid;grid-row:span 4;grid-template-columns:minmax(0,1fr);grid-template-rows:subgrid;align-content:start}
.mr #mr-brands>.mr-bc>.mr-cf{margin-top:0}
.mr #mr-brands .mr-bc-open>.mr-three{grid-row:2}.mr #mr-brands .mr-bc-open>.mr-under{grid-row:3}.mr #mr-brands .mr-bc-open>.mr-spw{grid-row:4}
.mr-ch{display:flex;align-items:center;align-self:start;gap:8px;flex-wrap:wrap;padding:8px 8px 0 12px}
.mr .mr-bc-open>:is(.mr-note,.mr-under,.mr-spw){margin:0 12px}
.mr-ch h3{font:700 var(--t3)/1.2 var(--display);letter-spacing:-.01em;margin:0 auto 0 0}
.mr-three{grid-template-columns:repeat(3,minmax(0,1fr))}
.mr .mr-three>.l7-tile{padding:12px}
.mr-vs{display:flex;margin-right:-8px}  /* the pill keeps its words: it may use the tile's right edge */
.mr-under{display:grid;gap:4px;align-content:start}.mr .mr-under .mr-note{margin:0}
.mr-onl b{font-weight:600;color:var(--ink)}
.mr .mr-spw{position:relative;margin-top:0;padding:0 48px 0 36px;color:var(--ink)}
.mr .mr-spw .mr-spark{height:44px;overflow:visible}
.mr-spw .dot{position:absolute;right:46px;width:8px;height:8px;margin:-4px -4px 0 0;border-radius:50%;background:var(--ink);box-shadow:0 0 0 3px var(--surface)}
.mr-spw .ev{position:absolute;right:0;transform:translateY(-50%);font-size:var(--t1);font-weight:600}
.mr-spw .gl{position:absolute;left:0;transform:translateY(-50%);font-size:var(--t1);color:var(--muted)}
.mr-cf{margin-top:auto;padding:12px 24px 20px;border-top:1px solid var(--line)}
.mr-cf .g{font-size:var(--t1);color:var(--muted)}
/* one card, one row a flag: its number, its words, its two buttons */
.mr .l7-card.mr-flags{display:grid;gap:0;padding:0 24px}
.mr-flag{display:grid;grid-template-columns:56px minmax(0,1fr) auto;gap:8px 16px;align-items:center;padding:16px 0;transition:background var(--d-fast)}
.mr-flag+.mr-flag{border-top:1px solid var(--line)}
.mr-flag.picking{background:var(--tile-b);margin:0 -24px;padding:16px 24px}
.mr-flag .flc{font-size:var(--t2);font-weight:600;color:var(--ink)}
.mr-flag .flc .ic{display:block;width:18px;height:18px}
.mr-flag .ft :is(small,.why){display:block;color:var(--muted);font-size:var(--t1);margin-top:2px}
.mr-flag .ft .why{color:var(--ink-2)}
.mr-flag .what{display:flex;flex-wrap:wrap;align-items:center;gap:4px 8px;font-weight:600}
.mr-flag .what em{font-style:normal;font-size:var(--t1);font-weight:500;color:var(--muted)}
.mr-flag.done .what{color:var(--muted)}
details.mr-late{display:block}
details.mr-late>summary{display:grid;grid-template-columns:56px minmax(0,1fr);gap:16px}
.mr-late .what{color:var(--ink)}
.mr-late ul{margin:12px 0 0 72px;padding:0;list-style:none;display:grid}
.mr-late li{display:grid;grid-template-columns:140px 40px minmax(0,1fr);gap:12px;font-size:var(--t2);align-items:baseline;padding:8px 0;border-top:1px solid var(--line)}
.mr-late li .n{font:700 var(--t2) var(--display)}
.mr-late li span:last-child{color:var(--ink-2)}
.mr-next{margin:32px 0 0;color:var(--ink-2)}
.mr-next a,.mr-sech a{color:var(--ink);font-weight:600;text-decoration:underline;text-underline-offset:3px}
@media (max-width:767px){
  .mr-top{display:grid;grid-template-columns:minmax(0,1fr);gap:8px;margin-top:0}  /* the words, then the switch: two fixed lines, never a wrap that depends on the width of a word */
  .mr-hero7 .mr-hb{padding-right:12px}.mr-hb{grid-template-columns:minmax(0,1fr)}
  .mr-hb .act{align-items:stretch}.mr-hb .act .l7-btn{justify-content:center}
  .mr-three{grid-template-columns:1fr 1fr}.mr-three .l7-tile:first-child{grid-column:1/-1}
  #mr-brands .mr-spark{display:block}
  /* the row's own words say the figure too ("2 ads rejected"): on one column it is not said twice */
  .mr-flag{grid-template-columns:minmax(0,1fr)}.mr-flag .flc{display:none}.mr-flag .mr-btns,.mr-flag .state{justify-content:flex-start;text-align:left}
  details.mr-late>summary{grid-template-columns:auto minmax(0,1fr)}
  .mr-late ul{margin-left:0}.mr-late li{grid-template-columns:minmax(0,1fr) auto;gap:2px 12px}.mr-late li span:last-child{grid-column:1/-1}
}
`;
export const css = () => addStyles('mr-css', CSS);
