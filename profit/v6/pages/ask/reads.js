/* Ask: the one read and the page's write wrapper. The answer comes from the account-health worker (POST /api/ask through
   write.js 'ask.send', which keeps the read cache because asking changes no number). Apply is 'ask.apply'
   (POST /api/ask/apply), which empties the read cache like any change.
     askSend(body)          -> the engine's reply ({ answer, proposals, ... }); a 200 with { error } throws
     askApply(id, cancel)   -> { ok, note, summary }; a refusal (a second tap) throws the server's words
     progressOf(runId)      -> { steps, done, result? } the live steps while an answer is on its way (readNoStore: never
                               kept, never cached, never read ahead); result = the finished reply once stored
     askResult(runId)       -> that stored reply, or null (the thread's recover when the request timed out or dropped)
   The sample world answers inside this folder (sample.js); data.js is not edited. */

import { readNoStore, isSample, ApiError } from '../../data.js';
import { write } from '../../write.js';
import { sampleWrite, sampleProgress } from './sample.js';

/** The one door for this folder's writes. */
export async function send(name, body) {
  const j = isSample() ? await sampleWrite(name, body) : await write(name, body);
  if (j && j.error) throw new ApiError(String(j.error), 200, j);
  return j || {};
}

export const askSend = body => send('ask.send', body);
export const askApply = (id, cancel = false) => send('ask.apply', cancel ? { id, cancel: true } : { id });

/** The live steps, and the finished reply once the server has stored it (result). Never a failure: an empty list
    when it cannot be read. */
export async function progressOf(runId) {
  if (isSample()) return sampleProgress();
  try {
    const r = await readNoStore('/api/ask/progress?id=' + encodeURIComponent(runId), { worker: 'ah' });
    const result = r && r.result && typeof r.result === 'object' ? r.result : null;
    return { steps: Array.isArray(r && r.steps) ? r.steps.map(String) : [], done: !!(r && r.done), ...(result ? { result } : {}) };
  } catch { return { steps: [], done: false }; }
}

/** The stored reply of a run whose request timed out or dropped (the server keeps it under the run id): null while it
    is still running or when nothing was kept. */
export async function askResult(runId) {
  if (isSample() || !runId) return null;
  const p = await progressOf(runId);
  return p.done && p.result ? p.result : null;
}
