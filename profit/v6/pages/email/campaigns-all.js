/* Email / SMS > Campaigns in the new look (tab cuts, Dec 10 2026): every send in the dates at the top and what is
   coming up, then the send calendar by month (the old Calendar tab, with its own month picker). pages/stack.js. The page's question is drawn by the Campaigns part (v7.js campaignsAsk),
   on the same line under the tabs as every other page's. */
import { stack } from '../stack.js';
import { EMAIL_ATTR } from './model.js';

export default stack('Campaigns', [
  { id: 'campaigns', key: 'email/campaigns', label: 'Campaigns' },
  { id: 'calendar', key: 'email/calendar', label: 'Send calendar', note: 'The calendar has its own month picker: it does not follow the dates at the top.' },
], { controls: ['range'], attrLine: EMAIL_ATTR });
