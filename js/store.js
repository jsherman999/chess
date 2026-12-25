// Small per-device storage. Everything still works if the browser blocks it.
const KEY = 'book-moves';
const defaults = { mode: '2d', theme: 'olympiad', look: 'auto', sound: true, level: 3, coach: true, progress: {}, game: null };

let data = { ...defaults };
try { data = { ...defaults, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { /* private mode */ }

export const get = k => data[k];
export function set(k, v) {
  data[k] = v;
  try { localStorage.setItem(KEY, JSON.stringify(data)); } catch { /* not saved, not fatal */ }
}

// Progress per line: 2 = played through without help, 1 = finished with help.
export const lineKey = (kind, item, line) => `${kind}:${item.id}/${line.id}`;
export const score = (kind, item, line) => data.progress[lineKey(kind, item, line)] || 0;
export function record(kind, item, line, value) {
  const k = lineKey(kind, item, line);
  if ((data.progress[k] || 0) < value) set('progress', { ...data.progress, [k]: value });
}
