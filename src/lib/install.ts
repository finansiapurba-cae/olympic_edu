import { useSyncExternalStore } from "react";

// Chrome, Edge and Samsung Internet announce that the site can be installed. Safari never does.
interface InstallPrompt extends Event {
  prompt: () => Promise<unknown>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

let waiting: InstallPrompt | null = null;
let installed = false;
const listeners = new Set<() => void>();
const changed = () => listeners.forEach(tell => tell());

if (typeof window !== "undefined") {
  installed = window.matchMedia("(display-mode: standalone)").matches || (navigator as { standalone?: boolean }).standalone === true;
  window.addEventListener("beforeinstallprompt", event => {
    event.preventDefault(); // The browser's own banner would cover a lesson. Our button opens it instead.
    waiting = event as InstallPrompt;
    changed();
  });
  window.addEventListener("appinstalled", () => {
    waiting = null;
    installed = true;
    changed();
  });
}

export type InstallWay = "prompt" | "ios" | "android" | null;

function installWay(): InstallWay {
  if (installed || window.location.protocol === "file:") return null;
  if (waiting) return "prompt";
  const agent = navigator.userAgent;
  // An iPad introduces itself as a Mac, but no Mac has a touch screen.
  if (/iPhone|iPad|iPod/.test(agent) || (/Macintosh/.test(agent) && navigator.maxTouchPoints > 1)) return "ios";
  return /Android/.test(agent) ? "android" : null;
}

const subscribe = (tell: () => void) => {
  listeners.add(tell);
  return () => { listeners.delete(tell); };
};

/** How this device can add the app to its home screen, or null when it can't or already has. */
export const useInstallWay = () => useSyncExternalStore(subscribe, installWay, () => null);

export async function askToInstall() {
  const event = waiting;
  if (!event) return;
  waiting = null; // A browser accepts each announcement once.
  await event.prompt();
  await event.userChoice;
  changed();
}
