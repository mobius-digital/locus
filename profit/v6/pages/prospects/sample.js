/* Prospects, sample world only. Every store is invented; the numbers are sized to a juice brand at about $100K a year
   (the mock Cole approved, 2026-12-21). */

const addDays = (s, n) => { const d = new Date(s + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };

export function sampleProspects(today) {
  return { prospects: [
    { id: 'prospect_northfield', name: 'Northfield Socks', shop: 'northfield-socks.myshopify.com', margin: null, status: 'open', stage: 'reading', created_at: addDays(today, -3) + ' 15:00:00',
      installed_at: addDays(today, -2) + 'T16:00:00Z', install_url: 'https://admin.shopify.com/store/northfield-socks/oauth/install?client_id=sample', read: { rows: 1240, total: 2000 }, our_read: '' },
    { id: 'prospect_ridge', name: 'Ridge Coffee', shop: 'ridge-coffee.myshopify.com', margin: 0.36, status: 'open', stage: 'ready', created_at: addDays(today, -7) + ' 15:00:00',
      installed_at: addDays(today, -5) + 'T16:00:00Z', install_url: 'https://admin.shopify.com/store/ridge-coffee/oauth/install?client_id=sample', read: { rows: 1903, total: 1903, done_at: addDays(today, -5) }, our_read: '' },
    { id: 'prospect_brightwater', name: 'Brightwater Tea', shop: 'brightwater-tea.myshopify.com', margin: null, status: 'open', stage: 'link', created_at: addDays(today, -1) + ' 15:00:00',
      installed_at: null, install_url: 'https://admin.shopify.com/store/brightwater-tea/oauth/install?client_id=sample', read: null, our_read: '' },
  ] };
}

export function sampleReport(today, margin = 0.36) {
  const m = margin == null ? null : margin;
  const pay = v => (m == null ? null : Math.round(v * m * 100) / 100);
  return {
    have: true,
    history: { from: '2024-03-02', to: today, days: 660, all_orders: true, reliable_from: '2024-03-02', everyone_counted: false },
    orders: 1903, revenue: 112840, customers: 1184, counted_customers: 1184, guest_orders: 0,
    first_aov: 58.4, ltv_90: 71.2, ltv_365: 96.8,
    curve: [{ days: 30, ltv: 64.1, customers: 1150 }, { days: 90, ltv: 71.2, customers: 1080 }, { days: 180, ltv: 82.6, customers: 930 }, { days: 365, ltv: 96.8, customers: 640 }],
    repeat_rate_365: 31, repeat_rate_90: 22, repeat_rate_ever: 33, days_to_second: 27,
    gap_buckets: [{ from: 0, to: 7, customers: 41 }, { from: 8, to: 30, customers: 168 }, { from: 31, to: 60, customers: 74 }, { from: 61, to: 90, customers: 32 }, { from: 91, to: 180, customers: 35 }, { from: 181, to: 365, customers: 20 }, { from: 366, to: null, customers: 6 }],
    orders_per_customer_365: 1.66,
    subscription: { orders: 723, one_time_orders: 1180, share: 38, aov: 41.9, one_time_aov: 66.1 },
    margin: m, break_even: { first_order: pay(58.4), d90: pay(71.2), d365: pay(96.8) },
    products: null, products_note: 'What they buy first and next needs each order\'s products, which this read does not take.',
  };
}
