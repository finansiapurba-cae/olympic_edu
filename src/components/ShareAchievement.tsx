import { useEffect, useState } from "react";
import { useBahasa } from "../i18n";
import { siteOrigin } from "../config/business";
import { translate } from "../lib/bibi";
import Dialog from "./Dialog";
import bee from "../assets/bee.webp";

export const whatsappShare = (text: string) => "https://wa.me/?text=" + encodeURIComponent(text);

async function makeCard(title: string, name: string): Promise<Blob> {
  const mascot = new Image();
  mascot.src = bee;
  await Promise.all([mascot.decode(), document.fonts.ready]);
  const canvas = document.createElement("canvas");
  canvas.width = 1000;
  canvas.height = 860;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas unavailable");
  ctx.fillStyle = "#fff5d8";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "#fffdf7";
  ctx.beginPath(); ctx.roundRect(36, 36, 928, 788, 46); ctx.fill();
  ctx.lineWidth = 5; ctx.strokeStyle = "#edc76f"; ctx.stroke();
  ctx.textAlign = "center";
  const center = (text: string, y: number, size: number, color: string) => {
    ctx.font = `800 ${size}px 'Nunito Variable', system-ui, sans-serif`;
    ctx.fillStyle = color;
    ctx.fillText(text, 500, y, 820);
  };
  center("Olympic Edu", 124, 54, "#194889");
  const scale = Math.min(390 / mascot.width, 320 / mascot.height);
  ctx.drawImage(mascot, 500 - mascot.width * scale / 2, 158, mascot.width * scale, mascot.height * scale);
  ctx.font = "800 50px 'Nunito Variable', system-ui, sans-serif";
  const words = /\s/.test(title) ? title.split(/\s+/) : Array.from(title);
  const separator = /\s/.test(title) ? " " : "";
  const lines: string[] = [];
  let line = "";
  for (const word of words) {
    const candidate = line ? line + separator + word : word;
    if (line && ctx.measureText(candidate).width > 810) { lines.push(line); line = word; }
    else line = candidate;
  }
  if (line) lines.push(line);
  lines.slice(0, 3).forEach((value, i) => center(value, 541 + i * 56, 50, "#173461"));
  if (name) center(name, 710, 40, "#98580b");
  center(new URL(siteOrigin).host, 774, 29, "#3d5974");
  return new Promise((resolve, reject) => canvas.toBlob(blob => blob ? resolve(blob) : reject(Error("PNG unavailable")), "image/png"));
}

export default function ShareAchievement({title, onClose}: {title:string; onClose:()=>void}) {
  const tr = translate(useBahasa().bahasa);
  const [name, setName] = useState("");
  const first = Array.from(name.trim().split(/\s+/)[0]).slice(0, 24).join("");
  const [attempt, setAttempt] = useState(0);
  const [card, setCard] = useState<{file:File; url:string; first:string; title:string} | null>(null);
  const [error, setError] = useState(false);
  const [fallback, setFallback] = useState(false);
  useEffect(() => {
    let live = true;
    let url = "";
    setError(false); setCard(null);
    const timer = window.setTimeout(() => { live = false; setError(true); }, 10000);
    makeCard(title, first).then(blob => {
      if (!live) return;
      url = URL.createObjectURL(blob);
      setCard({file:new File([blob], "Olympic-Edu.png", {type:"image/png"}), url, first, title});
    }).catch(() => { if (live) setError(true); }).finally(() => clearTimeout(timer));
    return () => { live = false; clearTimeout(timer); if (url) URL.revokeObjectURL(url); };
  }, [first, title, attempt]);
  const ready = card && card.first === first && card.title === title ? card : null;
  const native = ready && !fallback && navigator.canShare?.({files:[ready.file]});
  const summary = [first, title, siteOrigin].filter(Boolean).join(" · ");
  return <Dialog judul={tr("Bagikan pencapaian", "Share an achievement", "分享學習成就")} onTutup={onClose}>
    <div className="grid gap-3">
      <label className="grid gap-1 font-bold">{tr("Nama depan dari orang tua (opsional)", "Parent can add a first name (optional)", "家長可填入名字（選填）")}
        <input className="rounded-xl border border-garis px-3 py-2" value={name} maxLength={48} autoComplete="off" onChange={e=>setName(e.target.value)} />
      </label>
      {ready && <img className="w-full rounded-xl" src={ready.url} alt={title} />}
      {error && <button className="share-action" onClick={()=>setAttempt(n=>n+1)}>{tr("Buat kartu lagi", "Try making the card again", "重新製作卡片")}</button>}
      {!ready && !error && <p role="status">{tr("Bibi sedang membuat kartu…", "Bibi is making your card…", "比比正在製作卡片…")}</p>}
      {native && ready ? <button className="share-action primary-share" onClick={async ()=>{
        try { await navigator.share({files:[ready.file]}); }
        catch(e) { if (!(e instanceof DOMException && e.name === "AbortError")) setFallback(true); }
      }}>{tr("Bagikan gambar", "Share image", "分享圖片")}</button> : (ready || error) && <>
        {ready && <><p>{tr("Simpan kartu, lalu lampirkan gambarnya di WhatsApp.", "Save the card, then attach the image in WhatsApp.", "先儲存卡片，再到 WhatsApp 附上圖片。")}</p>
          <a className="share-action" href={ready.url} download="Olympic-Edu.png">{tr("Simpan gambar", "Save image", "儲存圖片")}</a></>}
        <a className="share-action primary-share" rel="noopener noreferrer" target="_blank" href={whatsappShare(summary)}>{tr("Buka WhatsApp", "Open WhatsApp", "開啟 WhatsApp")}</a>
      </>}
      <button className="share-action" onClick={onClose}>{tr("Tutup", "Close", "關閉")}</button>
    </div>
  </Dialog>;
}
