import { memo, useEffect, useMemo, useRef, useState, type PointerEvent } from "react";
import { useBahasa } from "../i18n";
import { labels, pickVaried, translate } from "../lib/bibi";
import { tanggalLokal } from "../lib/jalur";
import { sisaMadu } from "../lib/misi";
import { nadaEmas, nadaNektar, nadaTabrak } from "../lib/nada";
import { acakPilihan, bintangDari, catatanGame, type HasilPermainan } from "../lib/permainan";
import { catatJawaban } from "../lib/progres";
import { HIASAN, rumahDari } from "../lib/rumah";
import {
  DUNIA, KENDARAAN, NILAI_BENDA, NILAI_JAWABAN, SOAL_TERBANG, beliKendaraan, kekuatanKe, kendaraanDipakai, lajuTerbang, lamaTerbang,
  pakaiKendaraan, punyaKendaraan, rencanaTerbang, type Benda, type Kekuatan,
} from "../lib/terbang";
import type { Huruf, Soal } from "../types";
import BibiQuestion, { Explanation } from "./BibiQuestion";
import CobaLagi from "./CobaLagi";
import { BibiNaik, GambarBenda, Lanskap } from "./GambarTerbang";
import Ikon from "./Ikon";
import { IkonMadu } from "./Lebah";
import { Bintang, HasilGame, Percikan, useGame, useSesiGame } from "./Permainan";
import { PinyinSwitch } from "./Pinyin";
import { useReadingPreference } from "./ReadingPreference";

/** Bibi stays this far from the left edge, as part of the width. */
const TEMPAT = 0.22;
const KEHILANGAN = 3;
const SIMBOL: Record<Kekuatan, string> = { magnet: "🧲", perisai: "🫧", ganda: "✨" };

const Benda3 = memo(function Benda3({ benda, angkasa, simpan }: { benda: Benda[]; angkasa: boolean; simpan: (i: number, el: HTMLElement | null) => void }) {
  return <>{benda.map((b, i) => <i key={i} ref={(el) => simpan(i, el)} className={"benda " + b.jenis} style={{ left: `calc(var(--laju) * ${b.t})`, top: b.y + "%" }}><GambarBenda jenis={b.jenis} angkasa={angkasa} /></i>)}</>;
});

/** The sky. While `aktif`, the child steers Bibi; otherwise the world just drifts by behind the question. */
function Langit({ bagian, dunia, kekuatan, naik, hiasan, aktif, jeda, onAmbil, onTabrak, onSelesai }: {
  bagian: number; dunia: number; kekuatan?: Kekuatan; naik: string; hiasan: string[]; aktif: boolean; jeda: boolean;
  onAmbil: (nilai: number) => void; onTabrak: () => void; onSelesai: () => void;
}) {
  const langit = useRef<HTMLDivElement>(null), jalan = useRef<HTMLDivElement>(null), bibi = useRef<HTMLDivElement>(null);
  const latar = useRef<HTMLDivElement>(null), bar = useRef<HTMLElement>(null);
  const benda = useMemo(() => rencanaTerbang(bagian), [bagian]);
  const el = useRef<(HTMLElement | null)[]>([]);
  const [simpan] = useState(() => (i: number, e: HTMLElement | null) => { el.current[i] = e; });
  const s = useRef({ t: 0, y: 50, tuju: 50, jarak: 0, kebal: 0, beruntun: 0, terakhir: 0, tombol: 0, ambil: new Set<number>() });
  const [lama, setLama] = useState(dunia);
  const kabar = useRef({ onAmbil, onTabrak, onSelesai });
  kabar.current = { onAmbil, onTabrak, onSelesai };

  useEffect(() => { Object.assign(s.current, { t: 0, kebal: 0, beruntun: 0, terakhir: 0, ambil: new Set<number>() }); }, [bagian]);
  // The old world stays underneath until the new one has slid in.
  useEffect(() => {
    if (lama === dunia) return;
    const timer = window.setTimeout(() => setLama(dunia), 1300);
    return () => window.clearTimeout(timer);
  }, [dunia, lama]);

  useEffect(() => {
    if (!aktif) return;
    // Captured on the window, so the keys work whatever has the focus.
    const tekan = (e: KeyboardEvent) => {
      const arah = ({ ArrowUp: -1, w: -1, W: -1, ArrowDown: 1, s: 1, S: 1 } as Record<string, number>)[e.key];
      if (!arah) return;
      e.preventDefault();
      s.current.tombol = e.type === "keydown" ? arah : s.current.tombol === arah ? 0 : s.current.tombol;
    };
    window.addEventListener("keydown", tekan, true);
    window.addEventListener("keyup", tekan, true);
    return () => { s.current.tombol = 0; window.removeEventListener("keydown", tekan, true); window.removeEventListener("keyup", tekan, true); };
  }, [aktif]);

  useEffect(() => {
    if (jeda) return;
    let kerangka = 0, sebelum = performance.now(), w = 0, h = 0, u = 0, laju = 0, petak = 1;
    const ukur = () => {
      const r = langit.current!.getBoundingClientRect();
      w = r.width; h = r.height;
      u = Math.min(78, Math.max(40, h * 0.115));
      laju = w * lajuTerbang(bagian, w > 640);
      petak = Math.max(h * 2, w);
      const gaya = langit.current!.style;
      gaya.setProperty("--u", u + "px"); gaya.setProperty("--laju", laju + "px"); gaya.setProperty("--petak", petak + "px");
    };
    ukur();
    const pengamat = new ResizeObserver(ukur);
    pengamat.observe(langit.current!);
    const durasi = lamaTerbang(bagian);
    const gambar = (sekarang: number) => {
      // Slow phones skip pictures, never time: at most a twentieth of a second counts per picture.
      const dt = Math.min(0.05, (sekarang - sebelum) / 1000), g = s.current;
      sebelum = sekarang;
      g.jarak += dt * (aktif ? laju * 0.42 : 14);
      if (latar.current) latar.current.style.transform = `translate3d(${-(g.jarak % petak)}px,0,0)`;
      if (aktif) {
        g.t += dt;
        if (g.tombol) g.tuju = Math.min(92, Math.max(8, g.tuju + g.tombol * dt * 105));
        const dy = (g.tuju - g.y) * Math.min(1, dt * 10);
        g.y += dy;
        jalan.current!.style.transform = `translate3d(${-g.t * laju}px,0,0)`;
        const miring = Math.max(-22, Math.min(22, dt ? (dy / dt) * 0.22 : 0));
        bibi.current!.style.transform = `translate3d(${w * TEMPAT}px,${(g.y / 100) * h + Math.sin(g.t * 5) * 3}px,0) rotate(${miring}deg)`;
        if (bar.current) bar.current.style.transform = `scaleX(${Math.min(1, g.t / durasi)})`;
        bibi.current!.classList.toggle("pusing", g.t < g.kebal);
        benda.forEach((b, i) => {
          const dx = (b.t - g.t) * laju;
          if (dx < -u * 2 || dx > w || g.ambil.has(i)) return;
          const atas = b.y + (b.ayun ? Math.sin(g.t * 2.4 + b.t) * b.ayun : 0);
          if (b.ayun) el.current[i]!.style.top = atas + "%";
          const jauh = Math.hypot(dx, ((atas - g.y) / 100) * h);
          if (b.jenis === "badai") {
            if (jauh > u * 0.86 || g.t < g.kebal) return;
            g.ambil.add(i);
            g.beruntun = 0;
            if (kekuatan === "perisai") { el.current[i]!.classList.add("pecah"); nadaNektar(7); return; }
            g.kebal = g.t + 1.4;
            el.current[i]!.classList.add("kena");
            nadaTabrak();
            kabar.current.onTabrak();
            return;
          }
          if (jauh > u * (kekuatan === "magnet" ? 2.1 : 0.95)) return;
          g.ambil.add(i);
          g.beruntun = g.t - g.terakhir < 0.7 ? g.beruntun + 1 : 0;
          g.terakhir = g.t;
          el.current[i]!.classList.add("ambil");
          // Collected flowers fly into Bibi, which also shows what the magnet does.
          el.current[i]!.style.transform = `translate(${-dx * 0.8}px,${((g.y - atas) / 100) * h * 0.8}px) scale(.5)`;
          b.jenis === "emas" ? nadaEmas() : nadaNektar(g.beruntun);
          kabar.current.onAmbil(NILAI_BENDA[b.jenis] * (kekuatan === "ganda" ? 2 : 1));
        });
        if (g.t >= durasi) { kabar.current.onSelesai(); return; }
      }
      kerangka = requestAnimationFrame(gambar);
    };
    kerangka = requestAnimationFrame(gambar);
    return () => { cancelAnimationFrame(kerangka); pengamat.disconnect(); };
  }, [aktif, jeda, bagian, benda, kekuatan]);

  const kemudi = (e: PointerEvent) => {
    if (!aktif || jeda) return;
    const r = langit.current!.getBoundingClientRect();
    s.current.tuju = Math.min(92, Math.max(8, ((e.clientY - r.top) / r.height) * 100));
  };
  return <div ref={langit} className="langit-terbang" data-dunia={dunia} data-aktif={aktif || undefined} onPointerDown={kemudi} onPointerMove={kemudi}>
    {lama !== dunia && <div className="dunia" data-dunia={lama}><div className="latar"><Lanskap dunia={lama} hiasan={hiasan} /></div></div>}
    <div key={dunia} className={"dunia" + (lama !== dunia ? " datang" : "")} data-dunia={dunia}><div className="latar" ref={latar}><Lanskap dunia={dunia} hiasan={hiasan} /></div></div>
    {aktif && <>
      <div className="jalan" ref={jalan} key={bagian} aria-hidden="true"><Benda3 benda={benda} angkasa={dunia >= 4} simpan={simpan} /></div>
      <div className={"pilot " + (kekuatan ?? "")} ref={bibi}><BibiNaik naik={naik} /></div>
      <span className="sisa-jalan" aria-hidden="true"><i ref={bar} /></span>
    </>}
  </div>;
}

/** Bibi waits here with the question. Dragging Bibi onto an answer works like tapping it. */
function Antar({ naik, tuju, kata }: { naik: string; tuju?: HTMLElement; kata: string }) {
  const sprite = useRef<HTMLDivElement>(null), awal = useRef<[number, number]>();
  useEffect(() => {
    if (!tuju) return;
    const el = sprite.current!;
    const a = el.parentElement!.getBoundingClientRect(), b = tuju.getBoundingClientRect();
    el.style.transition = "transform .42s cubic-bezier(.3,.8,.4,1)";
    el.style.transform = `translate(${b.left + b.width / 2 - a.left - a.width / 2}px,${b.top + b.height / 2 - a.top - a.height / 2}px) scale(.8)`;
  }, [tuju]);
  const bawah = (e: PointerEvent) => document.elementsFromPoint(e.clientX, e.clientY).map((x) => x.closest<HTMLButtonElement>(".bee-answers button:enabled")).find((x) => !!x) ?? undefined;
  const tandai = (x?: Element) => document.querySelectorAll(".bee-answers button").forEach((b) => b.toggleAttribute("data-tuju", b === x));
  const lepas = (e: PointerEvent, jatuh: boolean) => {
    if (!awal.current) return;
    awal.current = undefined;
    const x = jatuh ? bawah(e) : undefined;
    tandai();
    if (x) return x.click();
    sprite.current!.style.transition = "transform .3s";
    sprite.current!.style.transform = "";
  };
  return <div className="antar">
    <div className="antar-tempat"><div ref={sprite} className="antar-bibi" aria-hidden="true"
      onPointerDown={(e) => { if (tuju) return; e.preventDefault(); e.currentTarget.setPointerCapture(e.pointerId); awal.current = [e.clientX, e.clientY]; e.currentTarget.style.transition = "none"; }}
      onPointerMove={(e) => { if (!awal.current) return; e.currentTarget.style.transform = `translate(${e.clientX - awal.current[0]}px,${e.clientY - awal.current[1]}px) scale(1.06)`; tandai(bawah(e)); }}
      onPointerUp={(e) => lepas(e, true)} onPointerCancel={(e) => lepas(e, false)}><BibiNaik naik={naik} /></div></div>
    <p>{kata}</p>
  </div>;
}

/** Remembered while the page is open, so the next trip starts with other questions. */
const pernah = new Set<string>();
type Kartu = ReturnType<typeof acakPilihan> & { asli: Soal };

/** Bibi Terbang: steer through a stretch of sky, answer a question, and rise one world with every right answer. */
export default function Terbang({ pool }: { pool: Soal[] }) {
  const { bahasa, t } = useBahasa();
  const tr = translate(bahasa);
  const { progress, update, unit, lewat, onJawab } = useGame();
  const { mulai, selesai, badge } = useSesiGame("fly");
  const { shown: pinyin, toggle } = useReadingPreference();
  const kunci = unit!.id;
  const catatan = catatanGame(progress, "fly", kunci);
  const naik = kendaraanDipakai(progress), madu = sisaMadu(progress);
  const punya = rumahDari(progress).punya;
  const hiasan = useMemo(() => HIASAN.filter((h) => punya.includes(h.id)).map((h) => h.id), [punya]);
  const chinese = pool[0].mapel === "zh";

  const [fase, setFase] = useState<"lobi" | "terbang" | "soal" | "hasil" | "ulang">("lobi");
  const [kartu, setKartu] = useState<Kartu[]>([]);
  const [bagian, setBagian] = useState(0);
  const [jawab, setJawab] = useState<Huruf[]>([]);
  const [nektar, setNektar] = useState(0);
  const [tabrak, setTabrak] = useState(0);
  const [jeda, setJeda] = useState(false);
  const [mendarat, setMendarat] = useState<HTMLElement>();
  const [hasil, setHasil] = useState<HasilPermainan>();
  const [salah, setSalah] = useState<Soal[]>([]);
  const [coba, setCoba] = useState<string>();
  const [putaran, setPutaran] = useState(0);
  const area = useRef<HTMLDivElement>(null), lanjutRef = useRef<HTMLButtonElement>(null);

  const betul = (n = jawab.length) => jawab.slice(0, n).filter((h, i) => h === kartu[i].soal.kunci).length;
  const benar = betul();
  const kini = kartu[bagian], pilih = jawab[bagian];
  const tepat = !!pilih && pilih === kini?.soal.kunci;
  // The power belongs to the flight right after a right answer.
  const kekuatan = bagian > 0 && jawab[bagian - 1] === kartu[bagian - 1]?.soal.kunci ? kekuatanKe(betul(bagian)) : undefined;
  const namaKuat: Record<Kekuatan, [string, string]> = {
    magnet: [tr("Magnet nektar", "Nectar magnet", "花蜜磁鐵"), tr("Nektar datang sendiri ke Bibi.", "Nectar flies to Bibi by itself.", "花蜜會自己飛向 Bibi。")],
    perisai: [tr("Gelembung pelindung", "Bubble shield", "泡泡護罩"), tr("Tabrak saja, Bibi aman!", "Bump into anything. Bibi is safe!", "撞到也沒關係，Bibi 很安全！")],
    ganda: [tr("Nektar ganda", "Double nectar", "雙倍花蜜"), tr("Setiap nektar dihitung dua kali.", "Every flower counts twice.", "每朵花都算兩倍。")],
  };

  useEffect(() => {
    const sembunyi = () => { if (document.hidden) setJeda(true); };
    document.addEventListener("visibilitychange", sembunyi);
    return () => document.removeEventListener("visibilitychange", sembunyi);
  }, []);
  // Bibi lands on the chosen answer first, then the way on appears.
  const [siap, setSiap] = useState(false);
  useEffect(() => {
    if (!pilih || fase !== "soal") return;
    const timer = window.setTimeout(() => setSiap(true), 560);
    return () => window.clearTimeout(timer);
  }, [pilih, fase]);
  useEffect(() => { if (siap) lanjutRef.current?.focus({ preventScroll: true }); }, [siap]);

  function berangkat() {
    const hari = tanggalLokal();
    const baru = (q: Soal) => pernah.has(q.id) || progress.review?.[q.id]?.day === hari;
    const soal = pickVaried(pool, SOAL_TERBANG, baru, lewat.flatMap((u) => u.soal));
    soal.forEach((q) => pernah.add(q.id));
    mulai();
    setKartu(soal.map((asli) => ({ asli, ...acakPilihan(asli) })));
    setBagian(0); setJawab([]); setNektar(0); setTabrak(0); setHasil(undefined); setSalah([]); setCoba(undefined); setJeda(false); setMendarat(undefined); setSiap(false);
    setPutaran((n) => n + 1);
    setFase("terbang");
  }
  function sampai() {
    if (bagian < kartu.length) { setMendarat(undefined); setSiap(false); return setFase("soal"); }
    setSalah(kartu.filter((k, i) => jawab[i] !== k.soal.kunci).map((k) => k.asli));
    setHasil(selesai({ kunci, benar, dijawab: kartu.length, bintang: bintangDari(benar, kartu.length), nilai: nektar + benar * NILAI_JAWABAN, menang: benar === kartu.length, level: benar }));
    setFase("hasil");
  }
  function jawabSoal(h: Huruf) {
    if (pilih) return;
    const ya = h === kini.soal.kunci;
    setMendarat(area.current?.querySelectorAll<HTMLElement>(".bee-answers button")[labels.indexOf(h)]);
    setJawab([...jawab, h]);
    update((p) => catatJawaban(p, kini.asli, ya, "ulang", ""));
    onJawab?.(kini.asli, kini.asal[h], ya);
  }
  const lobi = () => { setHasil(undefined); setCoba(undefined); setFase("lobi"); };
  const poin = (n: number) => tr(`${n} poin`, `${n} points`, `${n} 分`);

  if (fase === "ulang") return <CobaLagi soal={salah} onSelesai={(sisa) => { setSalah(sisa); setFase("hasil"); }} />;

  if (fase === "hasil" && hasil) {
    const lagi = { label: tr("Terbang lagi", "Fly again", "再飛一次"), onClick: berangkat };
    return <HasilGame hasil={hasil} badge={badge} terbaik={poin(hasil.terbaik)} onKendaraan={lobi}
      gambar={<div className="kartu-pos" data-dunia={benar}><Lanskap dunia={benar} kali={1} hiasan={hiasan} /><BibiNaik naik={naik} className="mengapung" /></div>}
      judul={!benar ? tr("Bibi masih di kebun. Ayo coba lagi!", "Bibi is still in the garden. Try again!", "Bibi 還在花園裡，再試一次吧！") : benar === kartu.length ? tr("Bibi sampai di bulan!", "Bibi made it to the moon!", "Bibi 到月球了！") : tr(`Bibi terbang sampai ${DUNIA[benar].id}!`, `Bibi reached: ${DUNIA[benar].en}!`, `Bibi 飛到了${DUNIA[benar].zh}！`)}
      isi={tr(`${benar} dari ${kartu.length} jawaban benar dan ${nektar} nektar. Totalnya ${poin(nektar + benar * NILAI_JAWABAN)}.`,
        `${benar} of ${kartu.length} answers right and ${nektar} nectar. That makes ${poin(nektar + benar * NILAI_JAWABAN)}.`,
        `${kartu.length} 題答對 ${benar} 題，收集了 ${nektar} 份花蜜，總共 ${poin(nektar + benar * NILAI_JAWABAN)}。`)}
      utama={salah.length ? { label: tr("Coba yang salah", "Try the missed ones", "再試答錯的題目"), onClick: () => setFase("ulang") } : lagi}
      kedua={salah.length ? lagi : { label: tr("Ganti kendaraan", "Change ride", "換坐騎"), onClick: lobi }} />;
  }

  if (fase === "lobi") {
    const dilihat = KENDARAAN.find((k) => k.id === (coba ?? naik))!;
    const milik = punyaKendaraan(progress, dilihat.id), kurang = dilihat.harga - madu;
    const tinggi = catatan.level ?? 0;
    return <>
      <div className="bee-scroll lobi-terbang">
        <div className="kartu-pos lebar" data-dunia="0"><Lanskap dunia={0} kali={1} hiasan={hiasan} /><BibiNaik key={dilihat.id} naik={dilihat.id} className="mengapung" /></div>
        <p className="lobi-cara">{tr("Kemudikan Bibi, kumpulkan nektar, dan hindari awan badai. Setiap jawaban benar membawa Bibi naik ke dunia berikutnya!",
          "Steer Bibi, collect nectar and dodge the storm clouds. Every right answer lifts Bibi to the next world!",
          "駕駛 Bibi，收集花蜜，躲開暴風雲。每答對一題，Bibi 就會升到下一個世界！")}</p>
        <ol className="rute" aria-label={tr("Rute ke bulan", "The way to the moon", "前往月球的路線")}>{DUNIA.map((d, i) =>
          <li key={i} data-dunia={i} className={catatan.main && i <= tinggi ? "sampai" : ""}><span className="rute-kaca"><Lanskap dunia={i} kali={1} /></span><small>{d[bahasa]}</small></li>)}</ol>
        {catatan.main > 0 && <p className="lobi-rekor"><Bintang jumlah={catatan.bintang} /> {tr("Terbaik: ", "Best: ", "最佳：")}{poin(catatan.terbaik)}</p>}
        <div className="bee-row"><h3>{tr("Kendaraan Bibi", "Bibi’s rides", "Bibi 的坐騎")}</h3>
          <strong className="madu-saku"><IkonMadu className="h-6 w-6" />{madu}<span className="sr-only">{t.jalurMadu}</span></strong></div>
        <div className="garasi">{KENDARAAN.map((k) => {
          const ada = punyaKendaraan(progress, k.id);
          return <button key={k.id} type="button" aria-pressed={dilihat.id === k.id} className={ada ? "milik" : madu >= k.harga ? "bisa" : ""}
            onClick={() => { setCoba(ada ? undefined : k.id); if (ada) update((p) => pakaiKendaraan(p, k.id)); }}>
            <BibiNaik naik={k.id} /><span>{k.nama[bahasa]}</span>
            <small>{ada ? k.id === naik ? "✓ " + tr("Dipakai", "In use", "使用中") : tr("Pakai", "Use", "使用") : <><IkonMadu className="h-4 w-4" />{k.harga}</>}</small>
          </button>;
        })}</div>
      </div>
      <div className="bee-foot">
        {!milik && <button type="button" className="bee-soft" disabled={kurang > 0} onClick={() => { update((p) => beliKendaraan(p, dilihat.id)); setCoba(undefined); }}>
          {kurang > 0 ? tr(`Kurang ${kurang} madu`, `${kurang} more honey needed`, `還差 ${kurang} 滴蜂蜜`) : tr(`Ambil: ${dilihat.harga} madu`, `Get it: ${dilihat.harga} honey`, `換取：${dilihat.harga} 滴蜂蜜`)}</button>}
        <button type="button" className="bee-main" onClick={berangkat}>{tr("Terbang!", "Take off!", "起飛！")}<Ikon nama="maju" tebal={3} /></button>
      </div>
    </>;
  }

  const terbang = fase === "terbang";
  const dunia = benar;
  const setelah = tepat ? kekuatanKe(benar) : undefined;
  const terakhir = bagian === kartu.length - 1;
  return <div className="arena">
    <Langit key={putaran} bagian={bagian} dunia={dunia} kekuatan={kekuatan} naik={naik} hiasan={hiasan} aktif={terbang} jeda={jeda && terbang}
      onAmbil={(n) => setNektar((x) => x + n)} onTabrak={() => { setNektar((x) => Math.max(0, x - KEHILANGAN)); setTabrak((x) => x + 1); }} onSelesai={sampai} />
    {terbang && <>
      <div className="papan">
        <span className="papan-nektar" key={"n" + tabrak} data-kena={tabrak > 0 || undefined}><i><GambarBenda jenis="nektar" angkasa={false} /></i><b>{nektar}</b><span className="sr-only">{tr("nektar", "nectar", "花蜜")}</span></span>
        <span className="papan-dunia" role="status">{DUNIA[dunia][bahasa]}</span>
        {kekuatan && <span className="papan-kuat"><span aria-hidden="true">{SIMBOL[kekuatan]}</span><span>{namaKuat[kekuatan][0]}</span></span>}
        <button type="button" className="papan-jeda" data-no-tap aria-label={tr("Jeda", "Pause", "暫停")} onClick={() => setJeda(true)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14M16 5v14" stroke="currentColor" strokeWidth="4" strokeLinecap="round" /></svg></button>
      </div>
      {bagian === 0 && !jeda && <p className="cara-kemudi" key={putaran}><span className="untuk-sentuh">{tr("Geser jarimu naik turun!", "Slide your finger up and down!", "手指上下滑動！")}</span>
        <span className="untuk-tetikus">{tr("Gerakkan mouse, atau tekan ↑ dan ↓", "Move the mouse, or press ↑ and ↓", "移動滑鼠，或按 ↑ 和 ↓")}</span></p>}
      {bagian === kartu.length && !jeda && <p className="cara-kemudi">{benar === kartu.length ? tr("Bibi sampai di bulan! Kumpulkan nektar terakhir!", "The moon! Collect the last nectar!", "到月球了！收集最後的花蜜！") : tr("Terbangan terakhir! Kumpulkan sebanyak mungkin!", "Last flight! Collect all you can!", "最後一段！盡量多收集！")}</p>}
      {jeda && <div className="tirai"><h3>{tr("Istirahat dulu", "Taking a break", "休息一下")}</h3><button type="button" className="bee-main" autoFocus onClick={() => setJeda(false)}>{tr("Lanjut terbang", "Keep flying", "繼續飛")}<Ikon nama="maju" tebal={3} /></button></div>}
    </>}
    {fase === "soal" && <div className="soal-terbang">
      <div className="soal-gulir" ref={area} key={bagian}><div className="soal-kartu">
        <div className="bee-row"><strong>{tr("Soal", "Question", "題目")} {bagian + 1} / {kartu.length}</strong>{chinese && pilih && <PinyinSwitch active={pinyin} toggle={toggle} />}</div>
        <div className="coba-soal"><BibiQuestion q={kini.soal} pick={pilih} pinyin={!!pilih && pinyin} lookup={!!pilih} choose={jawabSoal} />{tepat && <Percikan />}</div>
        {pilih && <div className={"bee-reveal" + (tepat ? " right" : "")} role="status">
          <strong>{tepat ? tr("Benar! Bibi naik lebih tinggi!", "Correct! Bibi flies higher!", "答對了！Bibi 飛得更高了！") : tr("Belum tepat. Lihat caranya, lalu terbang lagi!", "Not quite. See how it works, then fly on!", "還差一點。看看解法，再繼續飛！")}</strong>
          <Explanation q={kini.soal} pinyin={pinyin} />
        </div>}
      </div></div>
      {siap ? <div className="soal-kaki">
        {setelah && <p className="hadiah-kuat"><span aria-hidden="true">{SIMBOL[setelah]}</span><span><b>{namaKuat[setelah][0]}</b>{namaKuat[setelah][1]}</span></p>}
        <button type="button" ref={lanjutRef} className="bee-main" onClick={() => { setBagian(bagian + 1); setFase("terbang"); }}>
          {tepat ? tr(`Naik ke ${DUNIA[benar].id}!`, `Next stop: ${DUNIA[benar].en}!`, `升到${DUNIA[benar].zh}！`) : terakhir ? tr("Terbangan terakhir", "Last flight", "最後一段飛行") : tr("Lanjut terbang", "Keep flying", "繼續飛")}<Ikon nama="maju" tebal={3} /></button>
      </div> : <Antar naik={naik} tuju={mendarat} kata={tr("Antar Bibi ke jawabanmu! Seret Bibi, atau ketuk jawabannya.", "Take Bibi to your answer! Drag Bibi there, or tap it.", "把 Bibi 帶到你的答案！拖曳 Bibi，或直接點答案。")} />}
    </div>}
  </div>;
}
