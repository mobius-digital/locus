/* #/design?promo=1: the marketing render of sales by hour (dot columns, every line on, the glow up). Pictures only, no
   page in the app draws it. The day is made up. */

import { h } from '../../kit.js';
import { hourlyChart } from '../../kit/ember.js';
import { block, heroNumber, deltaChip } from '../../kit/blocks.js';

/* Saturday, Nov 28, through 2:14 PM (sample). Hours add up to the day so far: $12,443.62. */
const DAY = {
  hours: [420, 260, 140, 96, 88, 174, 468, 812, 1186, 1402, 1538, 1706, 1824, 1780.62, 549, null, null, null, null, null, null, null, null, null],
  lastWeek: [380, 240, 128, 90, 80, 150, 410, 720, 1050, 1260, 1390, 1540, 1650, 1780, 1810, 1720, 1640, 1590, 1660, 1720, 1480, 1120, 820, 560],
  mer: [null, null, null, null, null, null, 2.21, 2.08, 2.12, 2.24, 2.37, 2.49, 2.6, 2.7, 2.77, null, null, null, null, null, null, null, null, null],
  total: 12443.62, now: 14, goal: 2.5, breakEven: 1.8,
};
export function promoView() {
  const c = hourlyChart({ hours: DAY.hours, lastWeek: DAY.lastWeek, mer: DAY.mer, goal: DAY.goal, breakEven: DAY.breakEven, now: DAY.now, promo: true, title: 'Sales by hour, Saturday Nov 28', lastLabel: 'Last Sat, Nov 21', dayLabel: 'Today', width: 1100, pitch: 13 });
  return h('div', { class: 'ds7-promo' }, h('div', { class: 'ember-bleed', 'aria-hidden': 'true' }),
    block({ title: 'Sales by hour', range: 'Sat, Nov 28, 12 AM to 2:14 PM', source: 'Sales: Shopify, net of tax · MER: store sales / all ad spend', brand: 'Northlake Golf', glow: true, hero: true },
      h('div', { class: 'ds7-hero' }, h('div', null, heroNumber({ value: DAY.total, format: 'money', label: 'Store sales · live', live: true, sub: '12 AM to 2:14 PM · Shopify, net of tax' }),
        h('div', { class: 'ds7-row' }, deltaChip({ value: DAY.total, prev: 11110.38 }), h('span', { class: 'muted' }, 'Last Sat, same hours $11,110.38'))), c.el)));
}
