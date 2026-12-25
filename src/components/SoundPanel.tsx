import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useBahasa } from "../i18n";
import { translate } from "../lib/bibi";
import { effectGain, onVolume, setVolume, voiceGain, volumeNow } from "../lib/volume";
import { playEffect } from "./AnswerSound";
import Lebah from "./Lebah";
import { bisa, onSilent, ucapkan } from "./Suara";
import "./SoundPanel.css";

const openers = new Set<() => void>();
const useVolume = () => useSyncExternalStore(onVolume, volumeNow);

/** Opens the one sound panel that lives in App. */
export function SoundButton({ className = "" }: { className?: string }) {
  const tr = translate(useBahasa().bahasa);
  const { voice, effects, muted } = useVolume();
  const silent = muted || (!voice && !effects);
  const label = tr("Atur suara", "Sound settings", "聲音設定") + (silent ? " · " + tr("mati", "off", "已關閉") : "");
  return <button type="button" className={"sound-open " + className} data-no-tap aria-haspopup="dialog" aria-label={label} title={label}
    onClick={() => openers.forEach(open => open())}><span aria-hidden="true">{silent ? "🔇" : Math.max(voice, effects) > 60 ? "🔊" : "🔉"}</span></button>;
}

export default function SoundPanel() {
  const { bahasa } = useBahasa();
  const tr = translate(bahasa);
  const volume = useVolume();
  const dialog = useRef<HTMLDialogElement>(null);
  const toast = useRef<HTMLDivElement>(null);
  const sample = useRef<number>();
  const [notice, setNotice] = useState(false);
  // Some phones do not let a website change how loud speech is.
  const [fixed] = useState(() => {
    if (typeof Audio === "undefined") return false;
    const probe = new Audio();
    probe.volume = .5;
    return probe.volume !== .5;
  });
  useEffect(() => {
    const open = () => { if (!dialog.current?.open) dialog.current?.showModal(); };
    openers.add(open);
    return () => { openers.delete(open); };
  }, []);
  // Tapping Listen while the voice is off explains why nothing is heard.
  useEffect(() => {
    let timer: number;
    const stop = onSilent(() => {
      setNotice(true);
      window.clearTimeout(timer);
      timer = window.setTimeout(() => setNotice(false), 3500);
    });
    return () => { stop(); window.clearTimeout(timer); };
  }, []);
  // The top layer keeps the message above Bibi's windows.
  useEffect(() => { if (notice) try { toast.current?.showPopover?.(); } catch { /* It is still shown on the page. */ } }, [notice]);
  useEffect(() => () => window.clearTimeout(sample.current), []);

  const hear = (kind: "voice" | "effects") => {
    window.clearTimeout(sample.current);
    sample.current = window.setTimeout(() => {
      if (kind === "effects") playEffect("correct");
      else if (voiceGain()) ucapkan(bahasa === "zh" ? "你好，我是小蜜蜂！" : "Hello, I am Bibi!", false, bahasa === "zh");
    }, 300);
  };
  const title = tr("Atur suara", "Sound settings", "聲音設定");
  const rows = [
    { kind: "voice" as const, icon: "🗣️", name: tr("Suara bicara", "Voice", "語音"), about: tr("Kata, cerita, dan video", "Words, stories and videos", "單字、故事和影片") },
    { kind: "effects" as const, icon: "🔔", name: tr("Efek suara", "Sound effects", "音效"), about: tr("Tombol dan jawaban", "Buttons and answers", "按鈕和答題") },
  ];
  return <>
    <dialog ref={dialog} className="voice-dialog sound-panel" aria-label={title} onKeyDown={e => e.stopPropagation()}
      onClick={e => { if (e.target === dialog.current) dialog.current?.close(); }}
      onClose={() => { window.clearTimeout(sample.current); if (bisa) window.speechSynthesis.cancel(); }}>
      <div className="voice-heading">
        <Lebah ukuran={48} />
        <h2>{title}</h2>
        <button type="button" aria-label={tr("Tutup", "Close", "關閉")} onClick={() => dialog.current?.close()}>×</button>
      </div>
      {rows.map(({ kind, icon, name, about }) => {
        const value = volume.muted ? 0 : volume[kind];
        const change = (n: number) => { setVolume({ [kind]: n, muted: false }); hear(kind); };
        return <div className="sound-row" key={kind}>
          <span aria-hidden="true">{icon}</span>
          <div><strong>{name}</strong><small>{about}</small></div>
          <output>{value ? value + "%" : tr("Mati", "Off", "關")}</output>
          <div className="sound-slider">
            <button type="button" aria-label={name + ": " + tr("lebih pelan", "softer", "小聲一點")} disabled={!value} onClick={() => change(Math.max(0, value - 10))}>−</button>
            <input type="range" min="0" max="100" step="5" value={value} aria-label={name} aria-valuetext={value + "%"}
              style={{ backgroundSize: value + "% 100%" }} onChange={e => change(Number(e.target.value))} />
            <button type="button" aria-label={name + ": " + tr("lebih keras", "louder", "大聲一點")} disabled={value >= 100} onClick={() => change(Math.min(100, value + 10))}>+</button>
          </div>
        </div>;
      })}
      {fixed && <div className="voice-note">{tr("Di perangkat ini, suara bicara juga mengikuti tombol volume di samping.", "On this device, the voice also follows the volume buttons on the side.", "在這台裝置上，語音大小也會跟著側邊的音量鍵。")}</div>}
      <button type="button" className="sound-mute" role="switch" aria-checked={volume.muted}
        onClick={() => { setVolume({ muted: !volume.muted }); if (!volumeNow().muted && effectGain()) hear("effects"); else if (bisa) window.speechSynthesis.cancel(); }}>
        <span aria-hidden="true">🔇</span>{tr("Matikan semua suara", "Mute all sounds", "全部靜音")}<i aria-hidden="true" />
      </button>
    </dialog>
    {notice && <div ref={toast} {...{ popover: "manual" }} className="sound-toast" role="status">🔇 {tr("Suara sedang mati. Ketuk tombol 🔇 untuk menyalakan.", "Sound is off. Tap the 🔇 button to turn it on.", "聲音已關閉。點 🔇 按鈕就能打開。")}</div>}
  </>;
}
