import { useReadingPreference } from "./ReadingPreference";
import { loadScreen } from "./Recovery";
import type { ReactNode } from "react";
import { useEffect, useRef, useState } from "react";
import { isSains } from "../lib/mapel";
import { translate } from "../lib/bibi";
import { useBahasa } from "../i18n";
import { BATAS_SALAH_UJIAN, MADU, SOAL_UJIAN, banyakSoal, idCerita, idTulis, lulus, semuaSoal, simpulKini, statusSimpul, tulisTerbuka, tumbuh, type Simpul, type Unit } from "../lib/jalur";
import type { StatusJalur } from "../types";
import KartuKata from "./KartuKata";
import Bibi from "./Bibi";
import Bunga from "./Bunga";
import Ikon from "./Ikon";
import Lebah, { IkonMadu } from "./Lebah";
import "./Peta.css";

const Theory = loadScreen(() => import("../pages/Theory"), props => props.onMap());
const BibiFilm = loadScreen(() => import("./BibiFilm"), props => props.close());
const CeritaKata = loadScreen(() => import("./CeritaKata"), props => props.onMap());
const TulisHanzi = loadScreen(() => import("./TulisHanzi"), props => props.onMap());
type Stop = "watch" | "theory" | "write" | "story";
/** pilih: the story stop was tapped before it is open */
const CERITA = "cerita";
/** the same for the writing stop */
const TULIS = "tulis";

// Keep the introduction clear of Bibi, then wind back across two rows, or three for a long topic.
function posisi(jumlah: number, withVideo: boolean) {
  const intro = withVideo ? [[13, 17], [37, 14], [61, 17]] : [[21, 17], [53, 14]];
  if (jumlah > 6) {
    const rows = [Math.floor(jumlah / 3), Math.ceil(jumlah / 3)];
    rows.push(jumlah - rows[0] - rows[1]);
    // Right to left, left to right, then right to left again.
    return [...intro.map(([x, y]) => [x, y - 5]), ...rows.flatMap((n, row) => Array.from({length:n}, (_,i) => {
      const across = i * 66 / (n - 1);
      return [row === 1 ? 17 + across : 83 - across, [40, 63, 86][row] + (i % 2 ? 3 : 0)];
    }))];
  }
  const middle = Math.floor(jumlah / 2);
  const bottom = jumlah - middle;
  return [
    ...intro,
    ...Array.from({length:middle}, (_,i) => [83-i*(middle===2?36:31), i===1?52:48]),
    ...Array.from({length:bottom}, (_,i) => [18+i*63/(bottom-1), i===1?82:78]),
  ];
}

export default function Peta({ units, j, batasUnit, onMulai, onLangganan, bukaCerita, onCeritaTerbuka, onCerita, onTulis, children, stars, watched, explored, mark, onGame }: {
  stars: Record<string,true>;
  watched: Record<string,true>;
  explored: Record<string,true>;
  mark: (id:string, kind:"theoryStars"|"theoryRead"|"filmsWatched")=>void;
  /** opens a game about the topic on screen */
  onGame: (game: "race" | "try", u: Unit) => void;
  children?: ReactNode;
  units: Unit[];
  j: StatusJalur;
  batasUnit?: number;
  onMulai: (u: Unit, s: Simpul) => void;
  onLangganan?: () => void;
  /** topic whose story opens right away */
  bukaCerita?: string;
  onCeritaTerbuka: () => void;
  onCerita: (u: Unit) => void;
  onTulis: (u: Unit) => void;
}) {
  const { t, bahasa } = useBahasa();
  const tr = translate(bahasa);
  const diminta = units.findIndex(u => u.id === bukaCerita);
  const [topik, setTopik] = useState<number | null>(diminta < 0 ? null : diminta);
  const [open, setOpen] = useState<Stop | null>(diminta < 0 ? null : "story");
  useEffect(() => { if (bukaCerita) onCeritaTerbuka(); }, []);
  const {shown: pinyin, toggle: togglePinyin} = useReadingPreference();
  const [pilih, setPilih] = useState<string | null>(null);
  const [allTopics, setAllTopics] = useState(false);
  const kini = simpulKini(units, j);
  // Topik yang lulus tetap terbuka, jadi topik aktif adalah yang pertama belum lulus.
  const indeks = units.findIndex((u) => !lulus(u, j));
  const aktif = Math.min(indeks < 0 ? units.length - 1 : indeks, (batasUnit ?? units.length) - 1);
  const previewCount = Math.min(units.length, aktif + 4);
  const moreCount = units.length - previewCount;
  const nomor = topik ?? aktif;
  const unit = units[nomor];
  const premium = (u: Unit) => u.nomor > (batasUnit ?? units.length);
  const status = (u: Unit, s: Simpul) =>
    premium(u) ? "terkunci" : statusSimpul(u, s, j, kini);
  const langkah = unit.simpul;
  const simpul = langkah.find((s) => s.id === pilih) ?? langkah.find((s) => s.id === kini)
    ?? langkah.find((s) => status(unit, s) === "terbuka") ?? langkah[0];
  const st = status(unit, simpul);
  const langsung = (s: Simpul) => s.jenis === "pelajaran" && status(unit, s) !== "terkunci";
  const available = !premium(unit) && nomor <= aktif;
  const withVideo = !isSains(unit.soal[0].mapel);
  const adaCerita = unit.soal[0].mapel === "zh";
  const titik = posisi(langkah.length+(adaCerita?2:0),withVideo);
  // Chinese topics have a writing stop before the trophy and a story after it.
  const titikLangkah = (i:number) => titik[extras.length+i+(adaCerita && i===langkah.length-1?1:0)];
  const titikTulis = titik[titik.length-3];
  const ceritaTerbuka = lulus(unit, j);
  const ceritaSelesai = !!j.selesai[idCerita(unit)];
  const infoCerita = adaCerita && pilih === CERITA;
  const tulisSiap = tulisTerbuka(unit, j);
  const kaliTulis = j.selesai[idTulis(unit)] ?? 0;
  const infoTulis = adaCerita && pilih === TULIS;
  const route = titik.map(([x,y],i) => {
    if (!i) return `M${x} ${y}`;
    const [prev,top] = titik[i-1];
    const mid = (prev+x)/2;
    // A long topic turns at the edge of the map.
    if(langkah.length>6 && y-top>10) {
      const bend = x>50 ? 10 : -10;
      return `C${prev+bend} ${top+3} ${x+bend} ${y-9} ${x} ${y}`;
    }
    if(top<30 && y>30) return `C${x-7} ${top} ${x} ${y-12} ${x} ${y}`;
    if(y>70 && top<70) return `C${x+3} ${top} ${x-12} ${y-9} ${x} ${y}`;
    return `C${mid} ${top} ${mid} ${y} ${x} ${y}`;
  }).join(" ");
  const extras = ([
    {kind:"watch", title:tr("Video Bibi","Watch Bibi","看比比教學"), text:tr("Video","Video","影片"), done:watched[unit.id]},
    {kind:"theory", title:t.menuTeori, text:t.menuTeori, done:explored[unit.id]},
    {kind:"try", title:tr("Tantangan singkat","Quick challenge","小挑戰"), text:tr("Coba","Try it","試試"), done:stars[unit.id]},
  ] as const).slice(withVideo?0:1);
  const enter = (kind:Stop | "try") => {
    if (premium(unit)) return onLangganan?.();
    if (kind==="try") return onGame("try", unit);
    if (kind==="theory") mark(unit.id,"theoryRead");
    setOpen(kind);
  };
  const ketukCerita = () => {
    if (premium(unit)) return onLangganan?.();
    if (!ceritaTerbuka) return setPilih(CERITA);
    setPilih(null);
    setOpen("story");
  };
  const ketukTulis = () => {
    if (premium(unit)) return onLangganan?.();
    if (!tulisSiap) return setPilih(TULIS);
    setPilih(null);
    setOpen("write");
  };
  const practice = langkah.find(s=>s.id===kini && langsung(s))
    ?? langkah.find(s=>langsung(s) && !j.selesai[s.id]) ?? langkah.find(langsung);
  const bunga = units.map((u) => u.simpul.filter((s) => j.selesai[s.id]).length);
  const mekar = units.filter((u) => lulus(u, j)).length;
  const nama = (u: Unit) => u.topik.map((x) => x[bahasa]).join(" · ");
  const banyak = langkah.filter((s) => s.jenis === "pelajaran").length;
  const label = (s: Simpul) => s.jenis === "peti" ? t.jalurPeti : s.jenis === "ujian" ? t.jalurUjian : t.jalurPelajaran(s.nomor, banyak);
  const judulCerita = tr("Lengkapi cerita", "Fill in the story", "故事填空");
  const judulTulis = tr("Tulis Hanzi", "Write characters", "寫字");
  const kebun = useRef<HTMLDivElement>(null);
  const peta = useRef<HTMLElement>(null);
  const daftar = useRef<HTMLDivElement>(null);
  const lihat = (i: number) => {
    setTopik(i);
    setPilih(null);
  };

  useEffect(() => {
    const list = daftar.current;
    const item = list?.children[nomor] as HTMLElement | undefined;
    if (list && item && (item.offsetTop < list.scrollTop || item.offsetTop + item.offsetHeight > list.scrollTop + list.clientHeight)) {
      list.scrollTop = item.offsetTop - (list.clientHeight - item.offsetHeight) / 2;
    }
  }, [nomor, allTopics]);

  const isi = premium(unit) ? t.jalurPremium
    : st === "terkunci" ? t.jalurTerkunci
    : simpul.jenis === "peti" ? st === "selesai" ? t.jalurPetiTerbuka : t.jalurPetiIsi(MADU.peti)
    : simpul.jenis === "ujian" ? unit.soal[0].kelas <= 2
      ? tr("Jawab semua soalnya, yuk! Kalau belum tepat, boleh coba lagi.", "Answer each question. If you miss one, you can try it again.", "每題都試試看，答錯的題目還可以再試一次。")
      : t.jalurUjianIsi(Math.min(SOAL_UJIAN, unit.soal.length), BATAS_SALAH_UJIAN)
    : t.jalurNSoal(banyakSoal(simpul));
  const tombol = premium(unit) ? t.jalurBerlangganan
    : st === "terkunci" || (simpul.jenis === "peti" && st === "selesai") ? t.jalurKeKini
    : simpul.jenis === "peti" ? t.jalurBukaPeti
    : st === "selesai" ? t.jalurUlangi(MADU.ulangi) : t.jalurMulaiMadu(MADU[simpul.jenis]);
  const buka = (target: Simpul) => {
    setPilih(null);
    onMulai(unit, target);
  };
  const pilihLangkah = (target: Simpul) => {
    if (langsung(target)) return buka(target);
    setPilih(target.id);
  };
  const mulai = () => {
    if (premium(unit)) return onLangganan?.();
    if (st === "terkunci" || (simpul.jenis === "peti" && st === "selesai")) return lihat(aktif);
    buka(simpul);
  };

  return (
    <div className="adventure">
      <section className="map-card" ref={peta} aria-label={nama(unit)}>
        <div className="map-heading">
          <button type="button" aria-label={t.sebelumTopik} disabled={!nomor} onClick={() => lihat(nomor - 1)}><Ikon nama="kembali" tebal={3} /></button>
          <div>
            <p>{t.jalurBagian(unit.bagian, unit.nomor)} · {t.jalurNSoal(semuaSoal(unit).length)}</p>
            <h1>{nama(unit)}</h1>
          </div>
          <button type="button" aria-label={t.sesudahTopik} disabled={nomor === units.length - 1} onClick={() => lihat(nomor + 1)}><Ikon nama="kembali" className="h-5 w-5 rotate-180" tebal={3} /></button>
        </div>
        <div className="map-stage">
        <div className="landscape" data-long={langkah.length > 6}>
          {!available && <Lebah ukuran={135} className="guide melayang" />}
          <svg className="route" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            <path d={route} fill="none" stroke="#437bbe33" strokeWidth="12" vectorEffect="non-scaling-stroke" />
            <path d={route} fill="none" stroke="white" strokeWidth="6" strokeDasharray="5 13" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
          </svg>
          <ol>
            {extras.map(({kind,text,title,done},i) => (
              <li key={kind} style={{left:titik[i][0]+"%",top:titik[i][1]+"%"}}>
                <button type="button" className={"path-extra "+kind} onClick={()=>enter(kind)}
                  aria-label={premium(unit)?title+" · "+t.jalurPremium:done?title+" · "+tr("Selesai","Done","完成"):title}
                  title={title} data-done={!!done} data-locked={premium(unit)}>
                  {kind==="watch" ? <svg viewBox="0 0 40 40" aria-hidden="true">
                    <rect x="1" y="6" width="38" height="28" rx="8" fill="white"/>
                    <path d="M16 13Q15 13 15 15V25Q15 28 18 26L27 21Q29 20 27 19L18 14Z" fill="var(--tile)"/>
                  </svg> : kind==="theory" ? <svg viewBox="0 0 40 40" aria-hidden="true">
                    <path d="M2 10Q10 7 19 13V34Q10 28 2 31ZM38 10Q30 7 21 13V34Q30 28 38 31Z" fill="#ffcf51" />
                    <path d="M4 6Q12 5 19 10V30Q12 25 4 26ZM36 6Q28 5 21 10V30Q28 25 36 26Z" fill="white"/>
                    <path d="M8 12L15 14M8 17L15 19M25 14L32 12M25 19L32 17" fill="none" stroke="#64b6a3" strokeWidth="2.3" strokeLinecap="round"/>
                  </svg> :
                    <svg viewBox="0 0 40 40" aria-hidden="true">
                      <path d="M19 4Q20 2 22 5L26 14 36 15Q39 15 37 18L30 25 31 35Q31 38 28 36L20 32 11 36Q8 37 9 34L10 25 3 18Q1 15 4 15L14 14Z" stroke="white" strokeWidth="3" strokeLinejoin="round" fill="#ffda49"/>
                      <path d="M14 21L18 25 26 17" stroke="#ad5100" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>}
                  <b>{text}</b>
                  {(premium(unit)||done) && <span><Ikon nama={premium(unit)?"kunci":"centang"} tebal={3}/></span>}
                </button>
              </li>
            ))}
            {langkah.map((s, i) => (
              <li key={s.id} style={{ left: titikLangkah(i)[0] + "%", top: titikLangkah(i)[1] + "%" }}>
                <button type="button" onClick={() => pilihLangkah(s)} aria-label={label(s)}
                  aria-pressed={langsung(s) ? undefined : s.id === simpul.id} data-selected={s.id === simpul.id}
                  aria-current={status(unit, s) === "kini" ? "step" : undefined} className={status(unit, s)}>
                  {status(unit, s) === "selesai" ? <Ikon nama="centang" tebal={3} />
                    : s.jenis === "ujian" ? <svg viewBox="0 0 40 40" aria-hidden="true">
                      <path d="M10 9H3q0 13 12 13m15-13h7q0 13-12 13M20 23v9" fill="none" stroke="#cd7310" strokeWidth="3.5"/>
                      <path d="M10 5h20v10a10 10 0 01-20 0Z" fill="#ffcb2f" stroke="#ed9314" strokeWidth="2.5"/>
                      <path d="m20 8 2 4 5 1-4 3 1 5-4-3-4 3 1-5-4-3 5-1Z" fill="white"/>
                      <rect x="10" y="30" width="20" height="6" rx="2" fill="#dc8126"/>
                    </svg>
                    : s.jenis === "peti" ? <svg viewBox="0 0 40 40" aria-hidden="true">
                      <rect x="3" y="8" width="34" height="27" rx="6" fill="#ffc037" stroke="#a95017" strokeWidth="2.5" />
                      <path d="M5 22h30v8H5zm1-4q0-7 5-7h18q5 0 5 7Z" fill="#d66924" />
                      <path d="M11 9v24m18-24v24" stroke="#ffdb64" strokeWidth="4" />
                      <rect x="15" y="16" width="10" height="11" rx="3" fill="#ffe374" stroke="#a95017" strokeWidth="2"/>
                      <circle cx="20" cy="21" r="2" fill="#713615"/>
                    </svg>
                    : s.nomor}
                  {status(unit, s) === "terkunci" && <span><Ikon nama="kunci" tebal={2.5} /></span>}
                  {s.jenis === "pelajaran" && status(unit, s) === "kini" && (
                    <span className="lesson-play" aria-hidden="true">
                      <svg viewBox="0 0 16 16" fill="currentColor"><path d="M4 2.7a1 1 0 0 1 1.5-.86l8.2 5.3a1 1 0 0 1 0 1.72l-8.2 5.3A1 1 0 0 1 4 13.3Z" /></svg>
                    </span>
                  )}
                </button>
              </li>
            ))}
            {adaCerita && (
              <li style={{left:titikTulis[0]+"%",top:titikTulis[1]+"%"}}>
                <button type="button" className="path-extra write" onClick={ketukTulis} title={judulTulis}
                  aria-label={judulTulis+(premium(unit)?" · "+t.jalurPremium:!tulisSiap?" · "+tr("Terkunci","Locked","尚未開放"):kaliTulis?" · "+tr("Selesai","Done","完成"):"")}
                  data-done={!!kaliTulis} data-locked={premium(unit)||!tulisSiap}>
                  <svg viewBox="0 0 40 40" aria-hidden="true">
                    <rect x="3" y="7" width="29" height="29" rx="6" fill="white"/>
                    <path d="M17.5 9V34M5 21.5H30" stroke="#cfe0c4" strokeWidth="1.8"/>
                    <path d="M10 17H25M17.5 12V20Q16 27 9.5 31M18 21Q20 27 26 31" fill="none" stroke="#2c7a3a" strokeWidth="3.2" strokeLinecap="round"/>
                    <path d="M24 19 25.5 13 34 4.5 38 8.5 29.5 17Z" fill="#ffc62f" stroke="#a95017" strokeWidth="1.8" strokeLinejoin="round"/>
                  </svg>
                  <b>{tr("Tulis","Write","寫字")}</b>
                  {(premium(unit)||!tulisSiap||!!kaliTulis) && <span><Ikon nama={premium(unit)||!tulisSiap?"kunci":"centang"} tebal={3}/></span>}
                </button>
              </li>
            )}
            {adaCerita && (
              <li style={{left:titik[titik.length-1][0]+"%",top:titik[titik.length-1][1]+"%"}}>
                <button type="button" className="path-extra story" onClick={ketukCerita} title={judulCerita}
                  aria-label={judulCerita+(premium(unit)?" · "+t.jalurPremium:!ceritaTerbuka?" · "+tr("Terkunci","Locked","尚未開放"):ceritaSelesai?" · "+tr("Selesai","Done","完成"):"")}
                  data-done={ceritaSelesai} data-locked={premium(unit)||!ceritaTerbuka}>
                  <svg viewBox="0 0 40 40" aria-hidden="true">
                    <rect x="4" y="4" width="26" height="32" rx="5" fill="white"/>
                    <path d="M10 12H24M10 19H13M10 26H18" stroke="#8fb0dc" strokeWidth="3" strokeLinecap="round"/>
                    <rect x="16" y="15.5" width="9" height="7" rx="2" fill="#ffe9a8" stroke="#e59a16" strokeWidth="1.8" strokeDasharray="3 2"/>
                    <path d="M22 33 23.5 27.5 33 18 37 22 27.5 31.5Z" fill="#ffc62f" stroke="#a95017" strokeWidth="1.8" strokeLinejoin="round"/>
                  </svg>
                  <b>{tr("Cerita","Story","故事")}</b>
                  {(premium(unit)||!ceritaTerbuka||ceritaSelesai) && <span><Ikon nama={premium(unit)||!ceritaTerbuka?"kunci":"centang"} tebal={3}/></span>}
                </button>
              </li>
            )}
          </ol>
        </div>
        {available && <Bibi key={unit.id} pool={unit.soal} onRace={() => onGame("race", unit)}
          words={unit.soal[0].mapel === "zh" ? units.slice(0, aktif + 1).flatMap(u => u.soal.filter(q => !q.suaraAkhir)) : undefined} />}
        </div>
        <div className="step-info">
          <div aria-live="polite">
            <h2>{infoCerita ? judulCerita : infoTulis ? judulTulis : label(simpul)}</h2>
            <p>{infoCerita ? tr("Selesaikan dulu piala di sebelahnya, lalu ceritanya terbuka.", "Finish the trophy step next to it to open the story.", "先完成旁邊的獎盃關卡，就能打開故事。")
              : infoTulis ? tr("Selesaikan dulu pelajaran 1, lalu tulis kata-katanya.", "Finish lesson 1, then come and write its words.", "先完成第 1 課，再來寫寫這些詞。") : isi}{!infoCerita && !infoTulis && langsung(simpul) && (
              <span className="lesson-reward"><IkonMadu />+{st === "selesai" ? MADU.ulangi : MADU.pelajaran} {t.jalurMadu}</span>
            )}</p>
          </div>
          {available && unit.soal[0].mapel === "zh" && (
            <KartuKata key={unit.id} words={unit.soal.filter((s) => !s.suaraAkhir)} />
          )}
          {!infoCerita && !infoTulis && !langsung(simpul) && (
            <button type="button" className="start-step" onClick={mulai}>{tombol}<Ikon nama="maju" tebal={3} /></button>
          )}
        </div>
        {children}
        <button type="button" className="garden-jump" onClick={() => kebun.current?.scrollIntoView({block:"start"})}>
          {t.lihatKebun} <Ikon nama="turun" />
        </button>
      </section>
      <div className="garden" ref={kebun}>
        <div className="garden-intro">
          <h2>{t.kebun}</h2>
          <p>{t.kebunIsi}</p>
          <div className="bloom-count"><Bunga nomor={unit.nomor} selesai={1} total={1} /> {mekar}/{units.length} {t.mekar}</div>
        </div>
        <div ref={daftar} className="plants" role="group" aria-label={t.pilihTopik}>
          {units.slice(0, allTopics ? units.length : previewCount).map((u, i) => (
            <button key={u.id} type="button" aria-pressed={nomor === i} onClick={() => {
              lihat(i);
              peta.current?.scrollIntoView({block:"nearest"});
            }}>
              <Bunga nomor={u.nomor} selesai={tumbuh(u, j)} total={u.simpul.length} />
              <span>
                <strong>{u.nomor}. {nama(u)}</strong>
                <span className="flex items-center gap-2">
                  <span className="growth"><span style={{ width: bunga[i] / u.simpul.length * 100 + "%" }} /></span>
                  {bunga[i]}/{u.simpul.length}
                </span>
              </span>
              <Ikon nama={premium(u) || i > aktif ? "kunci" : "kembali"} className={i > aktif ? "h-4 w-4" : "h-5 w-5 rotate-180 text-blue-600"} />
            </button>
          ))}
        </div>
        {moreCount > 0 && <button type="button" className="more-topics" aria-expanded={allTopics} onClick={() => setAllTopics(v => !v)}>
          {allTopics ? tr("Tampilkan lebih sedikit", "Show fewer topics", "收合主題") : tr(`+${moreCount} topik lagi`, `+${moreCount} more topics`, `還有 ${moreCount} 個主題`)}
        </button>}
      </div>
      {open && (open==="watch" ?
          <BibiFilm unit={unit} subject={unit.soal[0].mapel??"mtk"} pinyin={pinyin} toggle={togglePinyin}
            close={()=>setOpen(null)} watched={()=>mark(unit.id,"filmsWatched")} practice={()=>enter("theory")}/> :
        open==="write" ?
          <TulisHanzi unit={unit} kali={kaliTulis} pinyin={pinyin} onMap={()=>setOpen(null)} onFinish={()=>onTulis(unit)}/> :
        open==="story" ?
          <CeritaKata unit={unit} done={ceritaSelesai} pinyin={pinyin} toggle={togglePinyin}
            onMap={()=>setOpen(null)} onFinish={()=>onCerita(unit)}
            onNext={nomor<units.length-1 && !premium(units[nomor+1])?()=>{setOpen(null);lihat(nomor+1)}:undefined}/> :
          <Theory unit={unit} collected={!!stars[unit.id]} pinyin={pinyin} toggle={togglePinyin}
            onMap={()=>setOpen(null)} earn={()=>mark(unit.id,"theoryStars")} watched={()=>mark(unit.id,"filmsWatched")}
            advance={practice?()=>{setOpen(null);buka(practice)}:undefined}/>)}
    </div>
  );
}
