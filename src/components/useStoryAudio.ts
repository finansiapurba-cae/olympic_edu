import { useEffect, useRef, useState } from "react";
import { followVolume } from "../lib/volume";
import type { StoryTrack } from "../data/stories";

type Mode = "idle" | "line" | "story" | "paused";
export type StoryAudio = {
  mode: Mode;
  toggle: () => void;
  replay: (slow: boolean) => void;
  stop: () => void;
};

export function useStoryAudio(track: StoryTrack | undefined, page: number, turnPage: (n: number) => void): StoryAudio | undefined {
  const player = useRef<HTMLAudioElement>();
  const pending = useRef<() => void>();
  const [mode, setMode] = useState<Mode>("idle");
  const [failed, setFailed] = useState(false);

  function stop() {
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
    if (from !== undefined) audio.currentTime = from;
    audio.playbackRate = slow ? .75 : 1;
    void audio.play().catch(error => {
      // A manual page turn can interrupt a pending play request.
      if (audio !== player.current || error.name === "AbortError") return;
      setMode("idle");
      if (error.name !== "NotAllowedError") setFailed(true);
    });
  }

  useEffect(() => {
    if (!track || typeof Audio === "undefined") return;
    const audio = new Audio();
    player.current = audio;
    const unfollow = followVolume(audio);
    const url = import.meta.env.BASE_URL + "sounds/stories/" + track.file + ".mp3";
    const controller = new AbortController();
    const fail = () => {
      if (controller.signal.aborted) return;
      stop();
      setFailed(true);
    };
    audio.onerror = fail;
    // Some static hosts ignore byte ranges. A local blob lets the player seek
    // precisely between sentences without downloading the story again.
    let localUrl: string | undefined;
    if (location.protocol === "file:") audio.src = url;
    else fetch(url, {signal:controller.signal}).then(response => {
      if (!response.ok) throw new Error("Story audio unavailable");
      return response.blob();
    }).then(blob => {
      if (controller.signal.aborted) return;
      localUrl = URL.createObjectURL(blob);
      audio.src = localUrl;
      pending.current?.();
      pending.current = undefined;
    }).catch(fail);
    const hide = () => { if (document.hidden) stop(); };
    document.addEventListener("visibilitychange", hide);
    window.addEventListener("pagehide", stop);
    return () => {
      document.removeEventListener("visibilitychange", hide);
      window.removeEventListener("pagehide", stop);
      controller.abort();
      unfollow();
      pending.current = undefined;
      audio.onerror = null;
      audio.pause();
      if (localUrl) URL.revokeObjectURL(localUrl);
      player.current = undefined;
    };
  }, [track]);

  useEffect(() => {
    const audio = player.current;
    if (!audio || failed || !track || page >= track.pages.length) return;
    // Keep the original line-by-line autoplay until the learner chooses read-along.
    if (mode === "idle") start("line", track.pages[page]);
  }, [page, track, failed]);

  useEffect(() => {
    const audio = player.current;
    if (!audio || !track || (mode !== "line" && mode !== "story")) return;
    const next = track.pages[page + 1];
    const ended = () => {
      setMode("idle");
      if (mode === "story") turnPage(track.pages.length);
    };
    // Check more often than timeupdate, which can miss a short pause on a phone.
    const timer = window.setInterval(() => {
      if (audio.paused || audio.seeking || next === undefined || audio.currentTime < next) return;
      if (mode === "line") stop();
      else turnPage(page + 1);
    }, 50);
    audio.addEventListener("ended", ended);
    return () => {
      window.clearInterval(timer);
      audio.removeEventListener("ended", ended);
    };
  }, [mode, page, track, turnPage]);

  if (!track || failed || typeof Audio === "undefined") return;
  return {
    mode, stop,
    replay: (slow: boolean) => start("line", track.pages[page], slow),
    toggle: () => {
      if (mode === "story") {
        pending.current = undefined;
        player.current?.pause();
        setMode("paused");
      } else {
        const at = track.pages[page];
        start("story", mode === "idle" || (player.current?.currentTime ?? 0) < at ? at : undefined);
      }
    },
  };
}
