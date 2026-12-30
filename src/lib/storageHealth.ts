// Writes may fail even after a successful read (e.g. quota or private browsing).
let failed = false;
const listeners = new Set<() => void>();
export function reportStorageFailure() {
  if (failed) return;
  failed = true;
  queueMicrotask(() => listeners.forEach(notify => notify()));
}
export const storageFailed = () => failed;
export function watchStorage(notify: () => void) {
  listeners.add(notify);
  return () => { listeners.delete(notify); };
}
