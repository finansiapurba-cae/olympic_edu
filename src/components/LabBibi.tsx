import { useEffect, useRef, useState } from "react";
import { experimentFor, labFor, type Experiment, type Specimen } from "../data/experiments";
import { scienceIdeas } from "../data/bank/science/ideas";
import { useBahasa } from "../i18n";
import { translate } from "../lib/bibi";
import { bintangDari, catatLain, catatanGame, type HasilPermainan } from "../lib/permainan";
import { acak } from "../lib/util";
import type { Sains } from "../types";
import { answerSound } from "./AnswerSound";
import Ikon from "./Ikon";
import Lebah from "./Lebah";
import { HasilGame, Percikan, useGame, useSesiGame } from "./Permainan";
import "./LabBibi.css";

const BANYAK = 6;
const JEDA_UJI = 1500;

/** Six things with as many different results as possible, in a random order. */
function pilihBenda(lab: Experiment): Specimen[] {
  const grup = acak(lab.results.map((_, r) => acak(lab.items.filter((x) => x.result === r))).filter((g) => g.length));
  const urut = Array.from({ length: Math.max(...grup.map((g) => g.length)) }, (_, i) => grup.flatMap((g) => g[i] ?? [])).flat();
  return acak(urut.slice(0, BANYAK));
}
/** The true result and up to two others, in the order of the experiment. */
const pilihTebakan = (lab: Experiment, item: Specimen) =>
  [item.result, ...acak(lab.results.map((_, i) => i).filter((i) => i !== item.result)).slice(0, 2)].sort((a, b) => a - b);

/** Predict, press "Test it!", watch what happens. Wrong predictions cost nothing. */
export default function LabBibi() {
  const { bahasa } = useBahasa();
  const tr = translate(bahasa);
  const { grade, subject, unit, progress, update, buka } = useGame();
  const sains = subject as Sains;
  const topik = labFor(sains, grade, unit!.topik[0].en);
  const klasik = experimentFor(sains, grade);
  const { mulai, selesai, badge } = useSesiGame("lab");
  const siapkan = (l: Experiment) => pilihBenda(l).map((item) => ({ item, tebakan: pilihTebakan(l, item) }));
  const [lab, setLab] = useState(topik);
  const [uji, setUji] = useState(() => siapkan(topik));
  const [i, setI] = useState(0);
  const [tebak, setTebak] = useState<number>();
  const [firstGuess, setFirstGuess] = useState<number>();
  const [tahap, setTahap] = useState<"tebak" | "uji" | "lihat">("tebak");
  const [benar, setBenar] = useState(0);
  const [hasil, setHasil] = useState<HasilPermainan>();
  const kaki = useRef<HTMLButtonElement>(null);
  const { item, tebakan } = uji[i];
  const result = lab.results[item.result];
  const retrying = firstGuess !== undefined && tahap === "tebak";
  const clue = scienceIdeas[lab.id]?.[bahasa] ?? ({
    bulb: tr("Ikuti kabelnya. Bisakah arus melewati benda di celah?", "Trace the wire. Can current cross the object in the gap?", "沿著電線看看。電流能穿過缺口中的物品嗎？"),
    tank: tr("Bandingkan berat benda dengan air yang volumenya sama.", "Compare the object with the weight of the same volume of water.", "比較物品和同體積水的重量。"),
    cup: tr("Bayangkan sesudah diaduk. Apakah bahannya masih tampak terpisah?", "Imagine stirring. Would the material still be visible separately?", "想像攪拌後的樣子，還看得到分開的材料嗎？"),
    magnet: tr("Periksa bahannya. Apakah mengandung besi?", "Look at its material. Does it contain iron?", "看看物品的材質，有含鐵嗎？"),
    acid: tr("Ingat warna indikator kubis untuk asam dan basa.", "Recall the cabbage indicator colours for acids and bases.", "想一想高麗菜指示劑遇酸或鹼時的顏色。"),
    sort: tr("Bandingkan ciri benda dengan kedua kelompok.", "Compare a feature of the item with the two groups.", "比較物品的特徵和兩個類別。"),
    search: tr("Bandingkan satu ciri benda dengan tiap pilihan.", "Compare one feature of the item with each choice.", "比較物品的一項特徵和每個選項。"),
  }[lab.scene]);
  function predict() {
    if (tebak === undefined || tahap !== "tebak") return;
    if (firstGuess === undefined && tebak !== item.result) {
      setFirstGuess(tebak); setTebak(undefined); return;
    }
    setTahap("uji");
  }

  // The result appears once the thing has moved. Without animation it appears right away.
  useEffect(() => {
    if (tahap !== "uji") return;
    const diam = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timer = window.setTimeout(() => {
      answerSound(tebak === item.result);
      setTahap("lihat");
    }, diam ? 0 : JEDA_UJI);
    return () => window.clearTimeout(timer);
  }, [tahap, tebak, item]);
  useEffect(() => { if (tahap === "lihat") kaki.current?.focus({ preventScroll: true }); }, [tahap]);

  function lanjut() {
    const firstRight = (firstGuess ?? tebak) === item.result;
    const total = benar + Number(firstRight);
    setBenar(total);
    update((p) => catatLain(p, grade, subject, "mudah", firstRight));
    if (i < uji.length - 1) { setI(i + 1); setTebak(undefined); setFirstGuess(undefined); setTahap("tebak"); return; }
    setHasil(selesai({ kunci: `${unit!.id}${lab === topik || lab.id === topik.id ? "" : "-" + lab.id}`, benar: total, dijawab: uji.length, bintang: bintangDari(total, uji.length), tugas: "jelajah:percobaan" }));
  }
  function mulaiLab(l: Experiment) {
    mulai(); setLab(l); setUji(siapkan(l)); setI(0); setTebak(undefined); setFirstGuess(undefined); setTahap("tebak"); setBenar(0); setHasil(undefined);
  }

  if (hasil) {
    const ada = lab.results.map((r, n) => ({ r, items: uji.filter((x) => x.item.result === n).map((x) => x.item) })).filter((x) => x.items.length);
    const lain = lab.id === topik.id && klasik.id !== topik.id && !catatanGame(progress, "lab", `${unit!.id}-${klasik.id}`).main ? klasik : undefined;
    return <HasilGame hasil={hasil} badge={badge}
      judul={tr("Percobaan selesai!", "Experiment complete!", "實驗完成！")}
      isi={tr(`${benar} dari ${uji.length} tebakanmu tepat.`, `${benar} of your ${uji.length} predictions were right.`, `${uji.length} 個猜測中，你猜對了 ${benar} 個。`)}
      terbaik={tr(`${hasil.terbaik} dari ${uji.length} tebakan`, `${hasil.terbaik} of ${uji.length} predictions`, `${uji.length} 個中猜對 ${hasil.terbaik} 個`)}
      utama={lain ? { label: tr("Percobaan berikutnya", "Next experiment", "下一個實驗"), onClick: () => mulaiLab(lain) } : { label: tr("Main lagi", "Play again", "再玩一次"), onClick: () => mulaiLab(topik) }}
      kedua={lain ? { label: tr("Main lagi", "Play again", "再玩一次"), onClick: () => mulaiLab(lab) } : { label: tr("Lomba lawan Bibi", "Race Bibi", "和 Bibi 比賽"), onClick: () => buka("race", unit) }}>
      <div className="uji-hasil">{ada.map(({ r, items }) => <section key={r.label.en}>
        <strong><span aria-hidden="true">{r.emoji}</span> {r.label[bahasa]}</strong>
        <ul>{items.map((x) => <li key={x.name.en}><span aria-hidden="true">{x.emoji}</span>{x.name[bahasa]}</li>)}</ul>
      </section>)}</div>
      {lab.safety && <p className="uji-aman">⚠️ {lab.safety[bahasa]}</p>}
    </HasilGame>;
  }
  const lihat = tahap === "lihat";
  const cari = lab.scene === "search";
  return <>
    <div className="bee-scroll uji" key={lab.id + i}>
      <div className="growth-dots" role="img" aria-label={tr(`Percobaan ${i + 1} dari ${uji.length}`, `Test ${i + 1} of ${uji.length}`, `第 ${i + 1} 個，共 ${uji.length} 個`)}>{uji.map((_, n) => <i key={n} className={n < i || (n === i && lihat) ? "filled" : ""} />)}</div>
      <h3>{lab.question[bahasa]}</h3>
      <div className="uji-panggung" data-scene={lab.scene} data-uji={tahap === "uji" || undefined} data-result={tahap === "tebak" || cari ? undefined : item.result}>
        {lab.scene === "magnet" && <span className="uji-magnet" aria-hidden="true">🧲</span>}
        {lab.scene === "bulb" && <><svg className="uji-kabel" viewBox="0 0 200 120" aria-hidden="true"><path d="M83 96H24V26H86M114 26H176V96H117" /></svg>
          <span className="uji-lampu" aria-hidden="true">💡</span><span className="uji-baterai" aria-hidden="true">🔋</span></>}
        {(lab.scene === "tank" || lab.scene === "cup" || lab.scene === "acid") && <span className="uji-air" aria-hidden="true" />}
        <span className={"uji-benda" + (cari && lihat ? " ketemu" : "")} aria-hidden="true">{item.emoji}</span>
        {cari && <>
          <span className="uji-calon" aria-hidden="true">{tebakan.map((r, n) => <i key={r} style={{ "--giliran": n } as React.CSSProperties}
            className={lihat ? (r === item.result ? "cocok" : "bukan") : ""}>{lab.results[r].emoji}</i>)}</span>
          {tahap === "uji" && <span className="uji-lebah" aria-hidden="true"><Lebah ukuran={54} />🔍</span>}
        </>}
        {lihat && tebak === item.result && <Percikan />}
      </div>
      <p className="uji-nama">{item.name[bahasa]}</p>
      {retrying && <div className="bee-reveal" role="status"><strong>{tr("Coba prediksi lagi", "Try your prediction again", "再預測一次")}</strong>
        <p>{clue}</p><button type="button" className="uji-observe" onClick={()=>{setTebak(firstGuess);setTahap("uji");}}>
          {tr("Lihat hasil percobaan", "Show the experiment result", "看看實驗結果")}</button></div>}
      <p className="uji-tanya">{tahap === "tebak" ? tr("Apa tebakanmu?", "What is your prediction?", "你猜是什麼？") : tahap === "uji" ? tr("Bibi sedang menguji...", "Bibi is testing...", "Bibi 正在試……") : ""}</p>
      <div className="uji-pilihan" role="group" aria-label={lab.question[bahasa]} data-tiga={tebakan.length > 2 || undefined}>
        {tebakan.map((r) => <button type="button" key={r} disabled={tahap !== "tebak"} aria-pressed={tebak === r}
          className={!lihat ? "" : r === item.result ? "tepat" : r === tebak ? "meleset" : "redup"} onClick={() => setTebak(r)}>
          <span aria-hidden="true">{lab.results[r].emoji}</span>{lab.results[r].label[bahasa]}
        </button>)}
      </div>
      {lihat && <div className="bee-reveal" role="status">
        <strong>{tebak === item.result ? tr("Tebakanmu tepat! ", "Good prediction! ", "猜對了！") : tr("Ternyata: ", "It turns out: ", "結果是：")}{result.label[bahasa]}</strong>
        <p>{item.note?.[bahasa] ?? result.why[bahasa]}</p>
      </div>}
    </div>
    <div className="bee-foot">
      {lihat ? <button type="button" ref={kaki} className="bee-main" onClick={lanjut}>{i === uji.length - 1 ? tr("Lihat hasil", "See results", "看結果") : tr("Uji berikutnya", "Test the next one", "試下一個")}<Ikon nama="maju" tebal={3} /></button>
        : <button type="button" className="bee-main uji-tombol" disabled={tebak === undefined || tahap === "uji"} onClick={predict}><span aria-hidden="true">🧪</span>{tr("Uji!", "Test it!", "試試看！")}</button>}
    </div>
  </>;
}
