import { useCallback, useEffect, useRef, useState } from "react";
import type { Story } from "../data/stories";
import { LOAD_TIMEOUT_MS } from "../lib/loading";
import { onVolume, voiceGain } from "../lib/volume";
import { bisa, ucapkan, voiceIsOff } from "./Suara";
import type { StoryAudio } from "./useStoryAudio";

/** Read only the illustrated sentences. The quiz is always left for the child to answer. */
export function useDeviceStoryAudio(enabled: boolean, story: Story, english: boolean, page: number, turnPage: (page: number) => void, continuous: boolean): StoryAudio | undefined {
  const [mode, setMode] = useState<StoryAudio["mode"]>("idle");
  const [failed, setFailed] = useState(false);
  const current = useRef({ enabled, page, turnPage, story, english });
  current.current = { enabled, page, turnPage, story, english };
  const active = useRef<StoryAudio["mode"]>("idle");
  const generation = useRef(0);
  const cancelVoice = useRef<() => void>();
  const started = useRef(false);
  const awaitingRetry = useRef(false);
  const timer = useRef<number>();
  const offset = useRef(0);
  const lastPlay = useRef<"line" | "story">("line");

  const cancel = useCallback(() => {
    generation.current++;
    started.current = false;
    window.clearTimeout(timer.current);
    cancelVoice.current?.();
    cancelVoice.current = undefined;
  }, []);
  const changeMode = useCallback((value: StoryAudio["mode"]) => { active.current = value; setMode(value); }, []);
  const stop = useCallback(() => { cancel(); offset.current = 0; changeMode("idle"); }, [cancel, changeMode]);
  const pause = useCallback(() => { cancel(); changeMode("paused"); }, [cancel, changeMode]);

  const play = useCallback((kind: "line" | "story", slow = false, from = 0, automatic = false) => {
    const { enabled, page, turnPage, story, english } = current.current;
    const line = story.lines[page]?.[english ? 1 : 2];
    cancel();
    if (!enabled || !line || document.hidden || !bisa) return;
    if (automatic ? !voiceGain() : voiceIsOff()) { changeMode("idle"); return; }
    const id = generation.current;
    offset.current = from;
    lastPlay.current = kind;
    awaitingRetry.current = false;
    setFailed(false);
    changeMode(kind);
    const fail = () => {
      if (id !== generation.current) return;
      stop();
      // Avoid repeating a failed autoplay request on every manual page turn.
      awaitingRetry.current = true;
      setFailed(true);
    };
    try {
      timer.current = window.setTimeout(fail, LOAD_TIMEOUT_MS);
      cancelVoice.current = ucapkan(line.slice(from), slow, !english, fail, undefined, {
        started() {
          if (id !== generation.current) return;
          started.current = true;
          window.clearTimeout(timer.current);
          timer.current = window.setTimeout(fail, Math.max(LOAD_TIMEOUT_MS, 3000 + line.length * (slow ? 550 : 350)));
        },
        boundary(character) {
          if (id === generation.current && character >= 0 && from + character < line.length) offset.current = from + character;
        },
        ended() {
          if (id !== generation.current) return;
          window.clearTimeout(timer.current);
          cancelVoice.current = undefined;
          offset.current = 0;
          if (active.current !== "story" || document.hidden) { changeMode("idle"); return; }
          if (page + 1 === story.lines.length) changeMode("idle");
          turnPage(page + 1);
        },
        interrupted() { if (id === generation.current) stop(); },
      });
    } catch { fail(); }
  }, [cancel, changeMode, stop]);

  useEffect(() => {
    if (!enabled) {
      awaitingRetry.current = false;
      setFailed(false);
      return;
    }
    if (!bisa || !story.lines[page] || awaitingRetry.current) return;
    offset.current = 0;
    setFailed(false);
    // Let the next illustration settle before reading it. Pause and manual turns clear this timer.
    if (continuous || active.current === "story") {
      changeMode("story");
      timer.current = window.setTimeout(() => play("story"), 550);
    } else {
      changeMode("idle");
      timer.current = window.setTimeout(() => play("line", false, 0, true), 250);
    }
    return cancel;
  }, [enabled, english, story, page, continuous, cancel, changeMode, play]);
  useEffect(() => {
    if (!enabled || !bisa) return;
    const interrupt = () => {
      if (active.current === "story") pause();
      else if (active.current !== "paused") stop();
    };
    const hide = () => { if (document.hidden) interrupt(); };
    const volume = onVolume(() => { if (!voiceGain()) interrupt(); });
    document.addEventListener("visibilitychange", hide);
    window.addEventListener("pagehide", interrupt);
    return () => {
      volume();
      document.removeEventListener("visibilitychange", hide);
      window.removeEventListener("pagehide", interrupt);
      cancel();
      active.current = "idle";
    };
  }, [enabled, cancel, pause, stop]);

  if (!enabled || !bisa) return;
  return {
    source: "device", mode, failed, loading: false, stop,
    retry: () => play(lastPlay.current),
    replay: slow => play("line", slow),
    toggle() {
      if (active.current === "story") pause();
      else if (active.current === "line" && started.current) { lastPlay.current = "story"; changeMode("story"); }
      else play("story", false, active.current === "paused" ? offset.current : 0);
    },
  };
}
