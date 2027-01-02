/* The one save bar of Brand settings: what is not saved yet on the left, Undo and the one ember button on the right, a
   slim card of its own under the cards it saves. It rests there while everything is saved and floats over the page only
   while something is not (dirty). Goals and ad rules, Buying calls and Categories all end in this. Look: v7-style.js. */
import { h } from '../../kit/v7-dom.js';

/** saveBar(say, fail, ...buttons) -> the bar; bar.dirty(true or false) floats it or lets it rest. */
export function saveBar(say, fail, ...buttons) {
  const bar = h('div', { class: 'st7-save' }, say, h('span', { class: 'sp' }), fail, ...buttons);
  bar.dirty = on => bar.classList.toggle('dirty', !!on);
  return bar;
}
