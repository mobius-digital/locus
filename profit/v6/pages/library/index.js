/* Library (a lab, menu.js): the photo library is its own full screen page, profit/library/. This page only opens it, for
   the one brand it is set up for. */
import { h, swap } from '../../kit.js';
import { stateBox } from '../../kit/v7.js';

export const READY = ['brand_lucky_golf'];
/** The library's address for a brand, or null when it is not set up there. Keeps ?ah= (local runs) and nothing else. */
export function libraryUrl(brand, search = '') {
  if (!brand || !READY.includes(brand.id)) return null;
  const ah = new URLSearchParams(search).get('ah');
  return '../library/' + (ah ? '?ah=' + encodeURIComponent(ah) : '');
}

export default {
  title: 'Library',
  controls: [],
  render(el, ctx) {
    const url = libraryUrl(ctx.brand, location.search);
    if (url) { swap(el, h('p', null, h('a', { href: url }, 'Open the library'))); location.replace(url); return; }
    swap(el, h('div', { class: 'l7' }, stateBox({ title: 'Not set up for this brand yet', text: 'The library is only set up for Lucky Golf so far. Pick Lucky Golf to open it.' })));
  },
  cleanup() {},
};
