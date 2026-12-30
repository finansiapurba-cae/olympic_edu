import { useEffect, useRef, useState } from "react";
import { followVolume } from "../lib/volume";
import type { storyAudioCues } from "../data/stories";
import { loadMediaFile } from "../lib/mediaFile";
import { LOAD_TIMEOUT_MS } from "../lib/loading";

type Mode = "idle" | "line" | "story" | "paused";
export type StoryAudio = {
  source: "recording" | "device";
  mode: Mode;
  failed: boolean;
  loading: boolean;
  retry: () => void;
  toggle: () => void;
  replay: (slow: boolean) => void;
  stop: () => void;
};

export function useStoryAudio(track: ReturnType<typeof storyAudioCues>, page: number, turnPage: (n: number) => void, continuous: boolean): StoryAudio | undefined {
  const cue = track?.pages[page];
  const player = useRef<HTMLAudioElement>();
  const pending = useRef<() => void>();
  const [mode, setMode] = useState<Mode>("idle");
  const [failed, setFailed] = useState(false);
  const [loading, setLoading] = useState(true);
  const [attempt, setAttempt] = useState(0);
  const playId = useRef(0);

  function stop() {
    playId.current++;
    pending.current = undefined;
    player.current?.pause();
    setMode("idle");
  }

  function start(kind: "story" | "line", from?: number, slow = false) {
    const audio = player.current;
    if (!audio || document.hidden) return;
    setMode(kind);
    if (!audio.src) {
      pending.current = () => start(kind, from, slow);
      return;
    }
    const id = ++playId.current;
    try {
      if (from !== undefined) audio.currentTime = from;
      audio.playbackRate = slow ? .75 : 1;
      void audio.play().catch(error => {
        // A manual page turn can interrupt a pending play request.
        if (audio !== player.current || id !== playId.current || error.name === "AbortError") return;
        setMode("idle");
        if (error.name !== "NotAllowedError") setFailed(true);
      });
    } catch {
      stop();
      setFailed(true);
    }
  }

  useEffect(() => {
    if (!track || typeof Audio === "undefined") return;
    const audio = new Audio();
    player.current = audio;
    setLoading(true);
    setFailed(false);
    const unfollow = followVolume(audio);
    const url = import.meta.env.BASE_URL + "sounds/stories/" + track.file + ".mp3";
    const fail = () => {
      if (player.current !== audio) return;
      stop();
      setLoading(false);
      setFailed(true);
    };
    audio.onerror = fail;
    // Some static hosts ignore byte ranges. A local blob lets the player seek
    // precisely between sentences without downloading the story again.
    const release = loadMediaFile(url, source => {
      audio.src = source;
      setLoading(false);
      pending.current?.();
      pending.current = undefined;
    }, fail);
    const hide = () => { if (document.hidden) stop(); };
    document.addEventListener("visibilitychange", hide);
    window.addEventListener("pagehide", stop);
    return () => {
      document.removeEventListener("visibilitychange", hide);
      window.removeEventListener("pagehide", stop);
      playId.current++;
      unfollow();
      pending.current = undefined;
      audio.onerror = null;
      audio.pause();
      release();
      player.current = undefined;
    };
  }, [track, attempt]);

  useEffect(() => {
    const audio = player.current;
    if (!audio || failed || cue == null) return;
    // On returning from a device-read close-up, seek to the saved MP3 cue.
    // Adjacent recorded sentences keep playing without a pause or a seek.
    if (mode === "idle") start(continuous ? "story" : "line", cue);
  }, [page, track, failed, attempt, cue, continuous]);

  useEffect(() => {
    const audio = player.current;
    if (!audio || !track || cue == null || (mode !== "line" && mode !== "story")) return;
    const next = track.pages.slice(page + 1).find(at => at != null);
    const handoff = track.pages[page + 1] === null;
    const ended = () => {
      setMode("idle");
      if (mode === "story") turnPage(track.pages.length);
    };
    // Check more often than timeupdate, which can miss a short pause on a phone.
    let lastTime = audio.currentTime;
    let lastProgress = performance.now();
    const timer = window.setInterval(() => {
      if (pending.current || audio.currentTime !== lastTime) {
        lastTime = audio.currentTime;
        lastProgress = performance.now();
      } else if (performance.now() - lastProgress >= LOAD_TIMEOUT_MS) {
        stop();
        setFailed(true);
        return;
      }
      if (audio.paused || audio.seeking || next === undefined || audio.currentTime < next) return;
      if (mode === "line" || handoff) stop();
      if (mode === "story") turnPage(page + 1);
    }, 50);
    audio.addEventListener("ended", ended);
    return () => {
      window.clearInterval(timer);
      audio.removeEventListener("ended", ended);
    };
  }, [mode, page, track, cue, turnPage]);

  // Keep the same audio object and local blob mounted on detail pages.
  if (!track || cue == null || typeof Audio === "undefined") return;
  return {
    source: "recording", mode, stop, failed, loading,
    retry: () => {
      stop();
      setFailed(false);
      setAttempt(n => n + 1);
    },
    replay: (slow: boolean) => start("line", cue, slow),
    toggle: () => {
      if (mode === "story") {
        playId.current++;
        pending.current = undefined;
        player.current?.pause();
        setMode("paused");
      } else {
        start("story", mode === "idle" || (player.current?.currentTime ?? 0) < cue ? cue : undefined);
      }
    },
  };
}
