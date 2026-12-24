import { useEffect, useRef, useState } from "react";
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
  const [mode, setMode] = useState<Mode>("idle");
  const [failed, setFailed] = useState(false);

  function stop() {
    player.current?.pause();
    setMode("idle");
  }

  function start(kind: "story" | "line", from?: number, slow = false) {
    const audio = player.current;
    if (!audio || document.hidden) return;
    if (from !== undefined) audio.currentTime = from;
    audio.playbackRate = slow ? .75 : 1;
    setMode(kind);
    void audio.play().catch(error => {
      // A manual page turn can interrupt a pending play request.
      if (audio !== player.current || error.name === "AbortError") return;
      setMode("idle");
      if (error.name !== "NotAllowedError") setFailed(true);
    });
  }

  useEffect(() => {
    if (!track || typeof Audio === "undefined") return;
    const audio = new Audio(import.meta.env.BASE_URL + "sounds/stories/" + track.file + ".mp3");
    player.current = audio;
    audio.onerror = () => { stop(); setFailed(true); };
    const hide = () => { if (document.hidden) stop(); };
    document.addEventListener("visibilitychange", hide);
    window.addEventListener("pagehide", stop);
    return () => {
      document.removeEventListener("visibilitychange", hide);
      window.removeEventListener("pagehide", stop);
      audio.onerror = null;
      audio.pause();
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
        player.current?.pause();
        setMode("paused");
      } else {
        start("story", mode === "idle" ? track.pages[page] : undefined);
      }
    },
  };
}
