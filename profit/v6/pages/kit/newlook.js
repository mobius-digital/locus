/* #/kit, #/design and #/gallery show the new look's parts. In the old look (?v7=0) its colors are not loaded, so the
   page says so and offers the switch instead of drawing charts with no bars. */
import { stateBox } from '../../kit/v7.js';
import { isV7, setLook } from '../../look.js';

/** The message to show in the old look, or null in the new one. */
export const newLookOnly = () => (isV7() ? null : stateBox({ kind: 'empty', title: 'This page shows the new look', text: 'Turn on the new look to see it.', action: 'Use the new look', onAction: () => setLook('v7') }));
