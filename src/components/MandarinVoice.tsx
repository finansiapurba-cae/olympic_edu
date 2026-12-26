import { useEffect, useRef, useState } from "react";
import { useBahasa } from "../i18n";
import { translate } from "../lib/bibi";
import { mandarinVoices, saveVoice, speakerPair, voiceKey, voicePreference } from "../lib/mandarinVoice";
import Lebah from "./Lebah";
import { Pinyin } from "./Pinyin";
import { bisa, ucapkan } from "./Suara";

const example = "你好！我們一起來學中文吧！";

export default function MandarinVoice() {
  const { bahasa, t } = useBahasa();
  const tr = translate(bahasa);
  const dialog = useRef<HTMLDialogElement>(null);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [prefs, setPrefs] = useState(voicePreference);
  const [failed, setFailed] = useState(false);
  const turn = useRef(0);
  useEffect(() => {
    if (!bisa) return;
    const ss = window.speechSynthesis;
    const update = () => setVoices(mandarinVoices(ss.getVoices()));
    update();
    ss.addEventListener("voiceschanged", update);
    return () => {
      ss.removeEventListener("voiceschanged", update);
      ss.cancel();
    };
  }, []);
  if (!bisa) return null;

  const title = tr("Suara Mandarin", "Mandarin voice", "國語語音");
  const speakers = speakerPair(voices);
  const fixed = voices.find(v=>voiceKey(v)===prefs.voice);
  const names = {both:tr("Keduanya","Both","輪流"),man:tr("Pria","Man","男聲"),woman:tr("Wanita","Woman","女聲")};
  function preview(next: typeof prefs) {
    setFailed(false);
    setPrefs(next);
    saveVoice(next);
    ucapkan(example, false, true, () => setFailed(true),turn.current++);
  }

  return <>
    <button type="button" className="voice-open" aria-label={title} title={title} aria-haspopup="dialog"
      onClick={() => dialog.current?.showModal()}>
      <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M3 9h4l5-5v16l-5-5H3z" />
        <path d="M15.5 8.5a5 5 0 0 1 0 7M18 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      </svg>
      <span>{tr("Suara","Voice","語音")}</span>
    </button>
    <dialog className="voice-dialog" ref={dialog} aria-label={title} onClose={() => window.speechSynthesis.cancel()}>
      <div className="voice-heading">
        <Lebah ukuran={48} />
        <h2>{title}</h2>
        <button type="button" aria-label={tr("Tutup","Close","關閉")} onClick={() => dialog.current?.close()}>×</button>
      </div>
      <p><Pinyin text={example} reading="nǐ hǎo wǒ men yì qǐ lái xué zhōng wén ba" show /></p>
      <div className="voice-styles speakers" role="group" aria-label={tr("Pembicara","Speaker","說話者")}>
        {(["both","man","woman"] as const).map(speaker =>
          <button key={speaker} type="button" disabled={speaker!=="both" && !speakers[speaker]}
            aria-pressed={!fixed && prefs.speaker===speaker}
            onClick={()=>{turn.current=0;preview({...prefs,speaker,voice:""})}}>
            {names[speaker]}
          </button>)}
      </div>
      {(!speakers.man || !speakers.woman) && <div className="voice-note">
        {tr("Pilihan suaranya tergantung perangkatmu. Tambahkan suara Mandarin di pengaturan, atau coba daftar di bawah.",
          "Voice options vary by device. Try the voice list or add Mandarin voices in your device settings.",
          "語音選項依裝置而異。請試聽清單中的聲音，或在裝置設定中新增國語語音。")}
      </div>}
      <div className="voice-styles" role="group" aria-label={tr("Gaya bicara","Speaking style","說話風格")}>
        {(["warm","calm"] as const).map(tone =>
          <button key={tone} type="button" aria-pressed={prefs.tone===tone} onClick={() => preview({...prefs,tone})}>
            {tone==="warm" ? tr("Ramah","Warm","親切") : tr("Tenang","Calm","輕柔")}
          </button>)}
      </div>
      {voices.length > 0 && <label>{tr("Suara perangkat","Device voice","裝置語音")}
        <select value={fixed ? prefs.voice : ""}
          onChange={e=>preview({...prefs,voice:e.target.value})}>
          <option value="">{tr("Otomatis","Automatic","自動")} · {prefs.speaker==="both" ?
            speakers.pair.map(v=>v.name).join(" / ") : (speakers[prefs.speaker] ?? voices[0]).name}</option>
          {voices.map(v=><option key={voiceKey(v)} value={voiceKey(v)}>{v.name} ({v.lang})</option>)}
        </select>
      </label>}
      {failed && <div role="status">{t.tanpaSuara}</div>}
      <button type="button" className="voice-listen" onClick={()=>preview(prefs)}>▶ {tr("Dengarkan","Listen","試聽")}</button>
    </dialog>
  </>;
}
