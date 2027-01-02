import { LOAD_TIMEOUT_MS } from "./loading";
export { LOAD_TIMEOUT_MS as MEDIA_WAIT_MS } from "./loading";

/** The earlier address forwards media to another site. Without this, iPhones play it silently in the mixer. Local files can't use it. */
export const mediaCors = () => location.protocol === "file:" ? undefined : "anonymous";

/** Download a seekable local source. Cancel both the transfer and its deadline when the reader leaves. */
export function loadMediaFile(path: string, ready: (src: string) => void, failed: () => void) {
  if (location.protocol === "file:") {
    ready(path);
    return () => {};
  }
  const controller = new AbortController();
  let objectUrl: string | undefined;
  const timer = window.setTimeout(() => {
    controller.abort();
    failed();
  }, LOAD_TIMEOUT_MS);
  void fetch(path, { signal: controller.signal })
    .then(response => {
      if (!response.ok) throw new Error("Media unavailable");
      return response.blob();
    })
    .then(blob => {
      if (controller.signal.aborted) return;
      objectUrl = URL.createObjectURL(blob);
      ready(objectUrl);
    })
    .catch(() => { if (!controller.signal.aborted) failed(); })
    .finally(() => window.clearTimeout(timer));
  return () => {
    window.clearTimeout(timer);
    controller.abort();
    if (objectUrl) URL.revokeObjectURL(objectUrl);
  };
}
