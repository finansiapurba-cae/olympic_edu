import TimoSource from "../components/TimoSource";
import { answerSound } from "../components/AnswerSound";
import { SoundButton } from "../components/SoundPanel";
import { Pinyin, PinyinSwitch, readingAllowed } from "../components/Pinyin";
import { ReadingPrompt, ReadingText, useReadingPreference } from "../components/ReadingPreference";
import SentenceEnglish, { hasSentenceGap } from "../components/SentenceEnglish";
import WordSentence, { WordHint } from "../components/WordSentence";
import EnglishPrompt, { EnglishAnswer } from "../components/EnglishPrompt";
import { useCallback, useEffect, useRef, useState } from "react";
import Bibi from "../components/Bibi";
import CountingCoach from "../components/CountingCoach";
import { beginCountCoach, countPicture, finishCountCoach } from "../lib/countingCoach";
import { BibiHint, NumberBridge, BibiBonus } from "../components/BibiCoach";
import { coachSteps } from "../lib/bibiCoach";
import Bunga from "../components/Bunga";
import MathText from "../components/MathText";
import SusunKata from "../components/SusunKata";
import { Pictograms } from "../components/Picture";
import QuestionVisual from "../components/QuestionVisual";
import TombolSuara, { bisaDengarMandarin, sebutPilihan } from "../components/Suara";
import { prepareRecordings } from "../lib/mandarinAudio";
import Dialog from "../components/Dialog";
import ChoiceAudio from "../components/ChoiceAudio";
import QuestionReader, { useReadAloud } from "../components/QuestionReader";
import PemutarVideo from "../components/PemutarVideo";
import Lebah, { IkonApi, IkonHati } from "../components/Lebah";
import { punyaVideo } from "../data/video";
import { useBahasa } from "../i18n";
import { translate } from "../lib/bibi";
import { catatMisi } from "../lib/misi";
import { recordTopic, recordWeeklyCorrection } from "../lib/weeklyReport";
import { BATAS_SALAH_UJIAN, MADU, bentukSoal, catatHari, catatTampil, hariTampil, jalurDari, jawabanAngka, kurangiHati, selesaikanSimpul, tambahHati, tebakanBibi, ubahJalur } from "../lib/jalur";
import { akurasi, catatJawaban, simpanSesi } from "../lib/progres";
import { checkTurn, clearDraft, draftQuestion, heartKey, newDraft, retryVariant, saveDraft, tileOrder } from "../lib/lessonDraft";
import { kirimHasil } from "../lib/kirimHasil";
import { formatWaktu } from "../lib/util";
import { TombolTebal, type SesiJalur } from "./Jalur";
import type { CountCoachState, Huruf, LessonDraft, LessonPick, Progres, Soal } from "../types";

const HURUF: Huruf[] = ["A", "B", "C", "D"];

type Akhir = { jenis: "selesai" | "gagal" | "hatiHabis"; madu: number; detik: number };

export default function Pelajaran({
  learner, onShare, onReport,
  sesi,
  progres,
  ubah,
  onKeluar,
  onCerita,
  onMulai,
  onJawab,
}: {
  learner: string;
  onReport?: (id: string) => void;
  onShare: (title: string) => void;
  sesi: SesiJalur;
  progres: Progres;
  ubah: (fn: (p: Progres) => Progres) => void;
  onKeluar: () => void;
  /** buka cerita isian di ujung topik Mandarin (id topik) */
  onCerita: (id: string) => void;
  /** mulai sesi jalur lain (latihan isi hati saat hati habis) */
  onMulai: (s: SesiJalur) => void;
  /** pilihan: huruf, angka yang diketik, atau "≠A" bila murid menolak jawaban A yang benar */
  onJawab?: (soal: Soal, pilihan: string, benar: boolean) => void;
}) {
  const { t, bahasa } = useBahasa();
  const tr = translate(bahasa);
  const weeklyReview = sesi.jenis === "review";
  const returnToReport = tr("Kembali ke laporan", "Back to weekly report", "回到本週報告");
  const total = sesi.soal.length;
  const reading = useReadAloud(sesi.kelas);
  const [confirmExit, setConfirmExit] = useState(false);
  const exitButton = useRef<HTMLButtonElement>(null);
  const stay = () => { setConfirmExit(false); exitButton.current?.focus(); };
  const draftKey = sesi.simpulId ?? heartKey(sesi.kelas, sesi.soal[0]?.mapel ?? "mtk");
  const [initial] = useState(() => sesi.draft ?? newDraft(sesi.soal));
  const [current, setCurrent] = useState(initial);
  // Keep the checked question visible until Continue, but save the next turn with its score.
  const [checked, setChecked] = useState<LessonDraft | null>(initial.finish ? initial : null);
  const diperiksa = !!checked;
  const saved = checked ?? current;
  const idx = current.turn - Number(!!current.finish);
  const beres = total - saved.pending.length;
  const beruntun = saved.streak;
  const salahPertama = saved.first.filter(a => !a.correct).map(a => a.id);
  const dicoba = saved.first.map(a => a.id);
  const salahUjian = sesi.jenis === "ujian" ? salahPertama.length : 0;
  const {shown: hints, toggle: togglePinyin} = useReadingPreference();
  const [bukaPembahasan, setBukaPembahasan] = useState(!!initial.finish && !initial.streak && sesi.jenis !== "ujian");
  const [video, setVideo] = useState<string | null>(null);
  const [akhir, setAkhir] = useState<Akhir | null>(null);
  const [pujian, setPujian] = useState(0);
  const mulaiMs = useRef(Date.now() - initial.elapsedMs);
  const elapsed = () => Math.max(0, Date.now() - mulaiMs.current);
  useEffect(() => {
    // Save shuffled tests and refills even before the first pick.
    if (!weeklyReview && !sesi.draft) ubah(p => saveDraft(p, draftKey, initial));
  }, [draftKey, initial, sesi.draft, ubah, weeklyReview]);
  useEffect(() => {
    let hiddenAt = document.hidden ? Date.now() : 0;
    const pause = () => {
      if (document.hidden) hiddenAt = Date.now();
      else if (hiddenAt) {
        mulaiMs.current += Date.now() - hiddenAt;
        hiddenAt = 0;
      }
    };
    document.addEventListener("visibilitychange", pause);
    return () => document.removeEventListener("visibilitychange", pause);
  }, []);
  const sudahAkhir = useRef(false);
  const terakhirDiperiksa = useRef<string | null>(null);
  const answerCard = useRef<HTMLDivElement>(null);
  const actionBar = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const card = answerCard.current;
    const bar = actionBar.current;
    if (!diperiksa || !card || !bar) return;
    // The audio fallback can appear after the readings, making the lesson taller.
    const reveal = () => {
      const overlap = card.getBoundingClientRect().bottom + 12 - bar.getBoundingClientRect().top;
      if (overlap > 0) window.scrollBy({ top: Math.ceil(overlap) });
    };
    reveal();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(reveal);
    observer.observe(card.parentElement!);
    observer.observe(bar);
    return () => observer.disconnect();
  }, [diperiksa, bukaPembahasan]);

  const j = jalurDari(progres);
  const junior = sesi.kelas <= 2;
  const pakaiHati = !junior && sesi.jenis === "pelajaran";
  const retryMisses = sesi.jenis === "pelajaran" || (junior && sesi.jenis === "ujian");
  const originalId = current.finish?.id ?? current.pending[0];
  const asal = current.first.some(a => a.id === originalId) ? originalId : undefined;
  const coaching = sesi.jenis === "pelajaran" && sesi.kelas === 1 ? current.countCoach : undefined;
  const coachedQuestion = coaching && sesi.soal.find(q => q.id === coaching.id);
  const originalPicture = coachedQuestion && countPicture(coachedQuestion);
  const soal = coachedQuestion ?? draftQuestion(current, sesi.soal, sesi.cadangan);
  const choose = useCallback((pick: LessonPick) => {
    if (checked) return;
    const draft = { ...current, pick, elapsedMs: elapsed(), updatedAt: Date.now() };
    setCurrent(draft);
    if (!weeklyReview) ubah(p => saveDraft(p, draftKey, draft));
  }, [checked, current, draftKey, ubah, weeklyReview]);
  const pilihan = typeof current.pick === "string" && HURUF.includes(current.pick as Huruf) ? current.pick : null;
  const setuju = typeof current.pick === "boolean" ? current.pick : null;
  const ketikan = typeof current.pick === "string" && /^\d{1,6}$/.test(current.pick) ? current.pick : "";
  const susunan = tileOrder(soal, current.pick);
  const bentuk = soal && (soal.susunan || sesi.jenis === "pelajaran") ? bentukSoal(soal, idx, total) : "pilih";
  const angka = soal && bentuk === "ketik" ? jawabanAngka(soal, bahasa) : null;
  const tebakan = soal && bentuk === "tebak" ? tebakanBibi(soal) : null;
  const kalimat = soal?.susunan ? susunan.map((n) => soal.susunan![n]).join("") + soal.teks.zh.pilihan[soal.kunci].slice(-1) : "";
  const siap = soal?.susunan ? susunan.length === soal.susunan.length : angka ? ketikan !== "" : tebakan ? setuju !== null : pilihan !== null;
  const benar = !!soal && siap && (soal.susunan ? kalimat === soal.teks.zh.pilihan[soal.kunci] : angka ? Number(ketikan) === Number(angka.angka)
    : tebakan ? setuju === (tebakan === soal.kunci) : pilihan === soal.kunci);
  const tercatat = !soal ? "" : benar ? soal.kunci : kalimat || (angka ? ketikan : tebakan ? (setuju ? tebakan : "≠" + tebakan) : pilihan ?? "");

  // A chosen Chinese word is read aloud.
  const chinese = soal?.mapel === "zh" ? soal.teks[bahasa].pilihan : null;
  const pilih = useCallback((h: Huruf) => {
    choose(h);
    if (soal && chinese) sebutPilihan(soal, chinese[h]);
  }, [choose, chinese, soal]);
  useEffect(() => {
    if (chinese) prepareRecordings([...Object.values(chinese), soal?.suara ?? ""]);
  }, [chinese, soal]);

  const periksa = useCallback(() => {
    if (!soal || !siap || current.pick === undefined || diperiksa || akhir || coaching) return;
    const giliran = `${idx}:${soal.id}`;
    if (terakhirDiperiksa.current === giliran) return;
    terakhirDiperiksa.current = giliran;
    const ok = benar;
    answerSound(ok);
    const stop = !ok && pakaiHati && j.hati <= 1 ? "hatiHabis"
      : !ok && !junior && sesi.jenis === "ujian" && salahUjian + 1 >= BATAS_SALAH_UJIAN ? "gagal" : undefined;
    const replacement = !ok && !stop && retryMisses && soal.kata && sesi.cadangan
      ? retryVariant(soal, current, sesi.cadangan, progres, bisaDengarMandarin()) : undefined;
    let next = checkTurn(current, current.pick, ok, retryMisses, stop, elapsed(), replacement);
    if (!ok && !asal && sesi.jenis === "pelajaran" && countPicture(soal)) {
      const guess = angka ? Number(ketikan) : pilihan ? Number(soal.teks[bahasa].pilihan[pilihan as Huruf]) : undefined;
      next = beginCountCoach(next, soal, guess);
      setCurrent(next);
    } else {
      setChecked(next);
      setBukaPembahasan(!ok && sesi.jenis !== "ujian");
    }
    setPujian(Math.floor(Math.random() * t.pljPujian.length));
    // Hanya percobaan pertama setiap soal yang dicatat di statistik dan dashboard guru.
    const pertama = !asal;
    if (pertama) onJawab?.(soal, tercatat, ok);
    else if (ok && asal) recordWeeklyCorrection(learner, asal, soal.id === asal ? soal : sesi.soal.find(q => q.id === asal));
    ubah((p) => {
      let n = pertama ? catatJawaban(p, soal, ok, "ulang", "") : p;
      if (asal && ok && n.salahIds.includes(asal)) {
        n = { ...n, salahIds: n.salahIds.filter(id => id !== asal), diperbaiki: n.diperbaiki + 1 };
      }
      if (!ok && pakaiHati) n = ubahJalur(n, kurangiHati);
      if (ok && sesi.jenis === "hati") n = ubahJalur(n, (x) => tambahHati(x));
      return weeklyReview ? n : saveDraft(n, draftKey, next);
    });
  }, [soal, asal, siap, benar, tercatat, diperiksa, akhir, idx, sesi.cadangan, progres, onJawab, ubah, pakaiHati, retryMisses, sesi.jenis,
    t.pljPujian.length, current, j.hati, junior, salahUjian, draftKey, weeklyReview, coaching, angka, ketikan, pilihan, bahasa, learner, sesi.soal]);

  const akhiri = useCallback(
    (jenis: Akhir["jenis"], resultDraft: LessonDraft) => {
      if (sudahAkhir.current) return;
      sudahAkhir.current = true;
      const detik = Math.round(elapsed() / 1000);
      const dijawab = resultDraft.first.length;
      const salah = resultDraft.first.filter(a => !a.correct).length;
      const sempurna = salah === 0;
      let madu = 0;
      if (jenis === "selesai" && sesi.simpulId) {
        madu = sesi.ulang ? MADU.ulangi : (sesi.jenis === "ujian" ? MADU.ujian : MADU.pelajaran) + (sempurna ? MADU.sempurna : 0);
      }
      const r = {
        id: `${Date.now()}`,
        tanggal: new Date().toISOString(),
        kelas: sesi.kelas,
        tingkat: "campuran" as const,
        mode: weeklyReview ? "ulang" as const : "jalur" as const,
        mapel: sesi.soal[0]?.mapel ?? ("mtk" as const),
        dijawab,
        benar: dijawab - salah,
        salah,
        dilewati: 0,
        skor: madu,
        durasiDetik: detik,
      };
      ubah((p) => {
        let n = ubahJalur(p, (x) => (jenis === "selesai" && sesi.simpulId ? selesaikanSimpul(x, sesi.simpulId, madu) : catatHari(x)));
        if (jenis === "selesai" && sesi.simpulId) n = catatMisi(n, "pelajaran");
        if (dijawab) n = simpanSesi(n, r);
        return weeklyReview ? n : clearDraft(n, draftKey);
      });
      if (dijawab) kirimHasil(r, progres.nama, bahasa);
      if (jenis === "selesai" && sesi.jenis === "ujian" && !sesi.ulang && sesi.simpulId && sesi.topik?.[0]) {
        recordTopic(learner, sesi.simpulId, sesi.topik[0]);
      }
      setAkhir({ jenis, madu, detik });
    },
    [sesi, ubah, progres.nama, bahasa, learner, draftKey, weeklyReview],
  );

  const lanjut = useCallback(() => {
    if (!checked || akhir) return;
    if (checked.finish) return akhiri(checked.finish.result, checked);
    setCurrent(checked);
    setChecked(null);
    setBukaPembahasan(false);
    window.scrollTo({ top: 0 });
  }, [checked, akhir, akhiri]);

  function saveCoaching(countCoach: CountCoachState) {
    const next = { ...current, countCoach, elapsedMs: elapsed(), updatedAt: Date.now() };
    const corrected = countCoach.phase === "solved" && coaching?.phase === "fresh" && coachedQuestion;
    // Record the skill as soon as the child solves it, even if they leave from the success screen.
    if (corrected) recordWeeklyCorrection(learner, countCoach.id, corrected);
    setCurrent(next);
    ubah(p => {
      const n = corrected && p.salahIds.includes(countCoach.id)
        ? {...p, salahIds: p.salahIds.filter(id => id !== countCoach.id), diperbaiki: p.diperbaiki + 1} : p;
      return saveDraft(n, draftKey, next);
    });
  }
  function finishCoaching() {
    if (coaching?.phase !== "solved" || !coachedQuestion) return;
    const next = finishCountCoach(current, elapsed());
    if (next.finish) akhiri(next.finish.result, next);
    else {
      ubah(p => saveDraft(p, draftKey, next));
      setCurrent(next);
    }
    window.scrollTo({top: 0});
  }

  useEffect(() => { if (soal) catatTampil(soal); }, [soal]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat || akhir || !soal || video || confirmExit || coaching || (e.target as HTMLElement).closest("[role=dialog],.question-reader,.bibi-extra")) return;
      const k = e.key.toUpperCase();
      const i = HURUF.indexOf(k as Huruf) >= 0 ? HURUF.indexOf(k as Huruf) : ["1", "2", "3", "4"].indexOf(k);
      if (i >= 0 && !diperiksa && (bentuk === "pilih" || bentuk === "tebak")) {
        if (bentuk === "pilih") pilih(HURUF[i]);
        else if (i < 2) choose(i === 0);
      }
      else if (e.key === "Enter" && (e.target as HTMLElement).tagName !== "BUTTON") {
        if (diperiksa) lanjut();
        else periksa();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [akhir, soal, video, confirmExit, diperiksa, bentuk, lanjut, periksa, pilih, choose, coaching]);

  if (akhir)
    return (
      <LayarAkhir
        akhir={akhir} sesi={sesi} dijawab={dicoba.length} salah={salahPertama.length} hari={hariTampil(j)} hati={j.hati} salahUjian={salahUjian}
        onLanjut={onKeluar}
        onCerita={akhir.jenis === "selesai" && sesi.jenis === "ujian" && sesi.soal[0]?.mapel === "zh" && sesi.simpulId
          ? () => onCerita(sesi.simpulId!.replace(/-ujian$/, "")) : undefined}
        onShare={onShare}
        onLatihHati={() => {
          // A second lesson can run out of hearts before an earlier refill has finished.
          if (sesi.refill) return onMulai({ jenis: "hati", kelas: sesi.kelas, ...sesi.refill });
          // Latihan isi hati memakai soal pelajaran ini, dimulai dari yang tadi salah.
          const salah = sesi.soal.filter((s) => salahPertama.includes(s.id));
          const lain = sesi.soal.filter((s) => !salahPertama.includes(s.id));
          onMulai({ jenis: "hati", kelas: sesi.kelas, soal: [...salah, ...lain].slice(0, 5) });
        }}
      />
    );
  if (!soal) return null;

  const teks = soal.teks[bahasa];
  // Soal tanpa kalimat (suaraAkhir kosong) menguji tulisan/bunyi kata itu sendiri: di antarmuka
  // 中文 pertanyaannya memuat pinyin jawaban, jadi pinyin di pilihan baru boleh tampil setelah diperiksa.
  // Ujian topik tetap menunggu sampai diperiksa di semua bahasa.
  const pinyinBoleh = readingAllowed(soal, sesi.jenis === "ujian" ? "zh" : bahasa, diperiksa);
  const [perintah, baris] = teks.pertanyaan.split("\n");
  // Kalimatnya boleh diketuk untuk melihat arti. Kalimat baru juga saat ujian, karena jawabannya tidak ada di situ.
  const ketukKata = soal.mapel === "zh" && !!soal.suaraAkhir && (soal.pola === "dialog" || (!soal.pola && (sesi.jenis !== "ujian" || diperiksa)));
  const artiKata = soal.pola === "baca";
  const isiPilihan = (h: Huruf) => artiKata && bahasa === "zh" ? <ReadingText value={teks.pilihan[h]} />
    : soal.mapel === "zh" && !artiKata ? <Pinyin text={teks.pilihan[h]} show={hints && pinyinBoleh} />
    : soal.mapel && !artiKata ? <Pictograms text={teks.pilihan[h]} /> : <MathText text={teks.pilihan[h]} />;
  const pendek = HURUF.every((h) => teks.pilihan[h].replace(/\$[^$]*\$/g, "xxxxx").length <= 14);
  const longChinese = soal.mapel === "zh" && !artiKata && HURUF.some(h => teks.pilihan[h].length >= 4);
  // Pilihan berupa gambar emoji (soal mendengarkan) ditampilkan besar.
  const emoji = HURUF.every((h) => /^\p{Extended_Pictographic}/u.test(teks.pilihan[h]) && teks.pilihan[h].length <= 8 && !/\p{L}/u.test(teks.pilihan[h]));
  // Tanpa empat pilihan di layar, "(pilihan B)" di pembahasan tidak berarti apa-apa.
  const steps = coachSteps(soal, bahasa);
  const langkah = bentuk === "pilih" ? steps : steps.map((l) => l.replace(/ \((?:pilihan|option) [A-D]\)|（選項 [A-D]）/, ""));
  const persen = Math.round((beres / Math.max(1, total)) * 100);
  const ulangan = !!asal && !diperiksa;
  const guided = sesi.jenis === "pelajaran" && !diperiksa && (ulangan || !current.streak);
  const bonus = sesi.jenis === "pelajaran" && diperiksa && benar && !bukaPembahasan
    && beruntun >= 2 && (beruntun % 2 === 0 || !!checked?.finish);
  const bridge = sesi.jenis === "pelajaran" && !diperiksa && !ulangan && soal.id === "K1-058"
    && sesi.soal[0]?.visual?.j === "hitung" && current.pick === undefined;

  return (
    <div className="lesson flex min-h-screen flex-col">
      <div className="mx-auto flex w-full max-w-2xl items-center gap-3.5 px-4 pb-2 pt-4">
        <button ref={exitButton} type="button" onClick={() => weeklyReview ? onKeluar() : setConfirmExit(true)} aria-label={weeklyReview ? returnToReport : t.pljKeluar} className="grid h-10 w-10 shrink-0 place-items-center rounded-xl text-[#9CA3AF] hover:bg-[#F1F5F9]">
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" aria-hidden="true">
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>
        <div className="h-4 flex-1 overflow-hidden rounded-full bg-[#E5E7EB]" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={persen}>
          <div className="h-full rounded-full bg-[#F2B53A] shadow-[inset_0_-4px_0_rgba(0,0,0,0.08)] transition-[width] duration-500" style={{ width: `${persen}%` }} />
        </div>
        <SoundButton />
        {!junior && !weeklyReview && (sesi.jenis === "ujian" ? (
          <span className="flex shrink-0 gap-0.5" aria-label={`${BATAS_SALAH_UJIAN - salahUjian}`}>
            {Array.from({ length: BATAS_SALAH_UJIAN }, (_, i) => (
              <IkonHati key={i} kosong={i < salahUjian} className="h-5 w-5" />
            ))}
          </span>
        ) : (
          <span className="flex shrink-0 items-center gap-1 text-base font-extrabold text-[#E11D48]">
            <IkonHati kosong={j.hati <= 0} className="h-6 w-6" />
            {j.hati}
          </span>
        ))}
      </div>

      {coaching && originalPicture ? <CountingCoach q={soal} original={originalPicture}
        state={coaching} change={saveCoaching} finish={finishCoaching}/> : <>
      <main className="mx-auto w-full max-w-2xl flex-1 px-4 pb-6 pt-3">
        <p className={`flex items-center gap-2 text-[13px] font-extrabold tracking-[0.04em] ${ulangan ? "text-[#EA580C]" : "text-[#7C3AED]"}`}>
          <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 2l8.5 5v10L12 22l-8.5-5V7z" fill={ulangan ? "#F97316" : "#8B5CF6"} />
          </svg>
          {weeklyReview ? tr("Latihan minggu ini", "Weekly practice", "本週複習") : ulangan ? t.pljUlangSoal : sesi.jenis === "hati" ? t.hatiLatihJudul.toUpperCase() : t.pljSoalBaru}
          <span className="font-semibold tracking-normal text-redup">· {soal.topik[bahasa]}</span>
          {idx < total && <span className="ml-auto tabular-nums">{idx + 1}/{total}</span>}
        </p>
        {bridge && <NumberBridge step={current.warmUp ?? 0} advance={warmUp => {
          const draft = { ...current, warmUp, elapsedMs: elapsed(), updatedAt: Date.now() };
          setCurrent(draft);
          ubah(p => saveDraft(p, draftKey, draft));
        }} />}
        <TimoSource pack={soal.paket} question={soal.id} />
        <div className="question-heading">
        <h1 className="whitespace-pre-line text-[21px] font-extrabold leading-snug text-tinta sm:text-2xl">
          {soal.mapel === "eng" && (sesi.jenis !== "ujian" || diperiksa) ? (
            <EnglishPrompt question={soal} checked={diperiksa} hint />
          ) : soal.pola === "gambar" ? (
            perintah
          ) : artiKata ? (
            <>{perintah}<span className="mt-3 block text-center text-5xl leading-tight"><Pinyin text={baris} show={hints && pinyinBoleh} /></span></>
          ) : soal.mapel === "zh" && soal.suaraAkhir && !soal.susunan ? (
            <>
              {perintah}<br />
              {ketukKata ? <WordSentence text={baris} show={hints} /> : <Pinyin text={baris} show={hints} />}
            </>
          ) : soal.mapel === "zh" && bahasa === "zh" ? <ReadingPrompt text={teks.pertanyaan} /> : <MathText text={teks.pertanyaan} />}
        </h1>
        <QuestionReader key={idx} question={soal} {...reading} active={!diperiksa && !confirmExit && !video} />
        </div>
        {!diperiksa && sesi.jenis !== "ujian" && hasSentenceGap(soal) && <SentenceEnglish q={soal} answered={false} />}
        {pinyinBoleh && !diperiksa && <div className="flex flex-wrap items-center gap-x-3">
          <PinyinSwitch active={hints} toggle={togglePinyin} />
          {ketukKata && <WordHint />}
        </div>}
        {/* A saved listening task may reopen with the voice muted. Keep the same item. */}
        {soal.pola === "dengar" && !diperiksa && !bisaDengarMandarin() ? (
          <p role="status" className="mt-3 text-sm text-redup">{t.tanpaSuara} <ReadingText value={teks.pembahasan[0].split(" · ")[1]} /></p>
        ) : soal.suara && (!soal.suaraAkhir || diperiksa) && <TombolSuara key={`${soal.id}-${diperiksa}`} teks={soal.suara} chinese={soal.mapel === "zh"}
          autoPlay={diperiksa || !reading.auto}
          fallback={soal.pola === "dengar" && !diperiksa ? <>{t.tanpaSuara} <ReadingText value={teks.pembahasan[0].split(" · ")[1]} /></> : undefined}
          tampilTeks={diperiksa && soal.mapel !== "zh" && (soal.mapel === "eng" ? <WordSentence english text={soal.suara} /> : soal.suara)} />}
        <QuestionVisual soal={soal} key={"picture-" + idx} revealed={diperiksa} lookup={soal.mapel === "eng" && (sesi.jenis !== "ujian" || diperiksa)} />

        {guided && <BibiHint q={soal} />}
        {angka && (
          <label className="mt-6 block font-extrabold text-tinta">
            {tr("Tulis jawabanmu", "Type your answer", "寫下你的答案")}
            <span className="mt-2 flex items-center gap-3 text-2xl">
              <input key={idx} value={ketikan} disabled={diperiksa} inputMode="numeric" autoComplete="off" maxLength={6} enterKeyHint="done"
                onChange={(e) => choose(e.target.value.replace(/\D/g, ""))}
                className={`h-16 w-40 rounded-2xl border-2 bg-white text-center text-3xl font-extrabold focus:outline-none disabled:opacity-100 ${!diperiksa ? "border-[#60A5FA] focus:ring-4 focus:ring-[#BFDBFE]" : benar ? "border-benar text-benar" : "border-[#F43F5E] text-[#BE123C]"}`} />
              {angka.satuan}
            </span>
          </label>
        )}
        {tebakan && (
          <div className="mt-6">
            <div className="flex items-center gap-3">
              <Lebah ukuran={64} className="shrink-0" />
              <p className="rounded-2xl bg-[#FFF7E0] px-4 py-3 text-lg font-bold text-tinta">
                {tr("Jawabanku", "My answer is", "我的答案是")} <strong className="text-xl font-extrabold">{isiPilihan(tebakan)}</strong>{bahasa === "zh" ? "。對嗎？" : bahasa === "en" ? ". Am I right?" : ". Betul tidak?"}
              </p>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-3" role="radiogroup" aria-label={tr("Jawaban Bibi betul tidak, ya?", "Is Bibi right?", "Bibi 答對了嗎？")}>
              {[true, false].map((x) => {
                const tepat = x === (tebakan === soal.kunci);
                const gaya = diperiksa ? tepat ? "border-benar bg-benar text-white" : setuju === x ? "border-[#F43F5E] bg-[#FFE4E6] text-[#BE123C]" : "border-[#E5E7EB] bg-white text-[#94A3B8]"
                  : setuju === x ? "border-[#60A5FA] bg-[#EFF6FF] text-[#1D4ED8] shadow-[0_4px_0_#60A5FA]" : "border-[#E5E7EB] bg-white text-tinta shadow-[0_4px_0_#E5E7EB]";
                return (
                  <button key={String(x)} type="button" role="radio" aria-checked={setuju === x} disabled={diperiksa} onClick={() => choose(x)}
                    className={`min-h-[64px] rounded-2xl border-2 px-3 py-3 text-lg font-extrabold ${gaya}`}>
                    {x ? tr("✓ Betul", "✓ Right", "✓ 對") : tr("✗ Salah", "✗ Wrong", "✗ 不對")}
                  </button>
                );
              })}
            </div>
          </div>
        )}
        {soal.susunan && <SusunKata key={`susun-${idx}`} tiles={soal.susunan} sentence={soal.teks.zh.pilihan[soal.kunci]} order={susunan} change={choose} seed={(current.tileSeed ?? 0) + idx}
          show={hints} checked={diperiksa} right={benar} />}
        {bentuk === "pilih" && <div className={`mt-5 grid gap-3 ${longChinese ? "grid-cols-1 min-[440px]:grid-cols-2" : pendek ? "grid-cols-2" : "grid-cols-1"}`} role="radiogroup" lang={soal.mapel === "zh" && !artiKata ? "zh-Hant" : undefined} aria-label={t.pilihanJawaban}>
          {HURUF.map((h) => {
            const dipilih = pilihan === h;
            const kunci = soal.kunci === h;
            let gaya = "border-[#E5E7EB] bg-white text-tinta shadow-[0_4px_0_#E5E7EB] hover:bg-[#F8FAFC]";
            if (!diperiksa && dipilih) gaya = "border-[#60A5FA] bg-[#EFF6FF] text-[#1D4ED8] shadow-[0_4px_0_#60A5FA]";
            if (diperiksa) {
              if (kunci) gaya = "border-benar bg-benar text-white shadow-[0_4px_0_#083D29]";
              else if (dipilih) gaya = "border-[#F43F5E] bg-[#FFE4E6] text-[#BE123C] shadow-[0_4px_0_#F43F5E]";
              else gaya = "border-[#E5E7EB] bg-white text-[#94A3B8] shadow-none";
            }
            return (
              <ChoiceAudio key={soal.id + h} enabled={soal.kelas <= 2 && !soal.mapel && !diperiksa} text={teks.pilihan[h]} letter={h}>
                <button
                  type="button"
                  role="radio"
                  aria-checked={dipilih}
                  disabled={diperiksa}
                  onClick={() => pilih(h)}
                  className={`flex min-h-[64px] items-center gap-3 rounded-2xl border-2 px-3.5 py-3 text-left font-bold transition-transform active:translate-y-[3px] disabled:active:translate-y-0 ${emoji ? "justify-center py-4 text-5xl leading-none" : pendek ? "justify-center text-center text-xl" : "text-base"} ${gaya}`}
                >
                  {!pendek && <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg border-2 border-current text-xs font-extrabold opacity-70">{h}</span>}
                  <span className="min-w-0">
                    {isiPilihan(h)}
                  </span>
                </button>
              </ChoiceAudio>
            );
          })}
        </div>}

        <div className="mt-3 flex justify-end text-xs font-bold text-slate-600">
          {onReport ? <button type="button" className="rounded-lg px-2 py-3 underline underline-offset-2 hover:bg-slate-100"
            onClick={() => onReport(soal.id)}>{tr("Laporkan soal", "Report question", "回報題目")} · {soal.id}</button> :
            <span className="select-all py-2">{tr("ID soal", "Question ID", "題號")} · {soal.id}</span>}
        </div>
        {diperiksa && soal.mapel === "zh" && (
          <div ref={answerCard} className={`lesson-reading mt-5 rounded-2xl p-4 font-bold ${benar ? "bg-[#E8F3FF] text-[#144BB5]" : "bg-rose-50 text-rose-900"}`}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xl">
                <WordSentence text={soal.kata ?? teks.pilihan[soal.kunci]} show={hints} />
              </p>
              {bahasa !== "zh" && <p className="order-last w-full sm:order-none sm:w-auto sm:flex-1">
                <span className="hidden sm:inline">· </span>{teks.pembahasan[0].split(" · ")[2]}
              </p>}
              <PinyinSwitch active={hints} toggle={togglePinyin} />
            </div>
            <p className="mt-2 text-balance text-lg"><WordSentence text={teks.pembahasan[1]} show={hints} /></p>
            <SentenceEnglish q={soal} answered />
          </div>
        )}
        {diperiksa && soal.mapel !== "zh" && bukaPembahasan && (
          <div ref={answerCard} className="mt-5 rounded-2xl bg-[#F8FAFC] p-4 ring-1 ring-garis">
            <h2 className="text-xs font-extrabold tracking-[0.08em] text-redup">Bibi · {t.pljPembahasan}</h2>
            <ol className="mt-3 grid gap-2.5">
              {langkah.map((l, i) => (
                <li key={i} className="flex gap-3 leading-relaxed text-tinta">
                  <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-[#EFF6FF] text-xs font-extrabold text-[#2563EB]">{i + 1}</span>
                  {soal.mapel === "eng" && (bahasa === "en" || soal.teks.en.pembahasan.includes(l)) ?
                    <WordSentence english text={l} /> : <MathText text={l} className="min-w-0" />}
                </li>
              ))}
            </ol>
          </div>
        )}
        {bonus && <div ref={soal.mapel === "zh" ? undefined : answerCard}>
          <BibiBonus key={idx} q={soal} past={sesi.soal.filter(item => dicoba.includes(item.id))} />
        </div>}
        {sesi.jenis !== "ujian" && (
          <Bibi key={"tutor-" + idx} pool={sesi.soal} lesson={{ question: soal, checked: diperiksa, completed: dicoba.filter(id => !saved.pending.includes(id)) }} />
        )}
      </main>

      <div ref={actionBar} className={`sticky bottom-0 z-20 border-t-2 ${!diperiksa ? "border-[#E5E7EB] bg-white" : benar ? "border-transparent bg-benar-gelap text-white" : "border-transparent bg-[#FFE4E6]"}`} style={{ paddingBottom: "calc(env(safe-area-inset-bottom, 0px) + 18px)" }}>
        <div className="mx-auto w-full max-w-2xl px-4 pt-4" aria-live="polite">
          {diperiksa && (
            <div className="mb-3.5 flex items-start gap-3">
              <span className={`grid h-12 w-12 shrink-0 place-items-center rounded-full bg-white ${benar ? "text-benar" : "text-[#E11D48]"}`}>
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  {benar ? <path d="M5 12.5l4.5 4.5L19 7.5" /> : <path d="M6 6l12 12M18 6L6 18" />}
                </svg>
              </span>
              <div className="min-w-0 flex-1">
                {benar ? (
                  <>
                    <p className="text-xl font-extrabold">{t.pljPujian[pujian]}</p>
                    <p className="text-sm font-bold text-benar-muda">{sesi.jenis === "hati" ? t.hatiDapat : beruntun > 1 ? t.pljBeruntun(beruntun) : soal.topik[bahasa]}</p>
                  </>
                ) : (
                  <>
                    <p className="text-xl font-extrabold text-[#BE123C]">{t.pljSalah}</p>
                    <p className="text-sm font-semibold text-[#9F1239]">
                      {t.pljJawaban} {artiKata ? <strong>{isiPilihan(soal.kunci)}</strong> : soal.mapel === "zh" ? <WordSentence text={teks.pilihan[soal.kunci]} show={hints} /> :
                        soal.mapel === "eng" ? <strong><EnglishAnswer question={soal} /></strong> :
                        <MathText text={teks.pilihan[soal.kunci]} className="font-extrabold" />}
                    </p>
                    {retryMisses && !checked?.finish && <p className="mt-0.5 text-xs text-[#9F1239]">{soal.kata
                      ? tr("Tenang, nanti kata ini muncul lagi.", "You will meet this word again before the lesson ends.", "課程結束前，這個詞語會再出現一次。")
                      : t.pljMunculLagi}</p>}
                  </>
                )}
              </div>
              {soal.mapel !== "zh" && <div className="flex shrink-0 flex-col items-end gap-1.5">
                <button type="button" onClick={() => setBukaPembahasan((b) => !b)} className={`rounded-lg px-1.5 py-1 text-xs font-extrabold tracking-[0.04em] ${benar ? "text-benar-muda" : "text-[#BE123C]"}`}>
                  {bukaPembahasan ? t.pljTutupPembahasan : t.pljPembahasan}
                </button>
                {punyaVideo(soal.id) && (
                  <button type="button" onClick={() => setVideo(soal.id)} className={`rounded-lg px-1.5 py-1 text-xs font-extrabold tracking-[0.04em] ${benar ? "text-benar-muda" : "text-[#BE123C]"}`}>
                    ▶ {t.pljVideo}
                  </button>
                )}
              </div>}
            </div>
          )}
          {diperiksa ? (
            <TombolTebal warna={benar ? "hijau" : "merah"} onClick={lanjut}>
              {t.pljLanjut}
            </TombolTebal>
          ) : (
            <TombolTebal onClick={periksa} disabled={!siap}>
              {t.pljPeriksa}
            </TombolTebal>
          )}
        </div>
      </div>

      </>}
      {video && <PemutarVideo soalId={video} onTutup={() => setVideo(null)} />}
      {confirmExit && <Dialog judul={tr("Kembali ke peta?", "Back to the map?", "要返回地圖嗎？")} onTutup={stay}>
        <p>{tr("Pilih Lanjutkan di peta untuk meneruskan pelajaran. Soal yang perlu diulang juga akan menunggu.", "Choose Continue on the map to pick up where you left off. Your questions to retry will be waiting too.", "在地圖點選「繼續學習」就能接著做，答錯的題目也會保留讓你再試一次。")}</p>
        <div className="mt-5 grid gap-3">
          <TombolTebal onClick={stay}>{tr("Lanjut belajar", "Keep learning", "繼續學習")}</TombolTebal>
          <TombolTebal varian="garis" onClick={onKeluar}>{t.hatiKembali}</TombolTebal>
        </div>
      </Dialog>}
    </div>
  );
}

function LayarAkhir({
  akhir,
  sesi,
  dijawab,
  salah,
  hari,
  hati,
  salahUjian,
  onLanjut,
  onCerita,
  onLatihHati,
  onShare,
}: {
  akhir: Akhir;
  sesi: SesiJalur;
  dijawab: number;
  salah: number;
  hari: number;
  hati: number;
  salahUjian: number;
  onLanjut: () => void;
  onCerita?: () => void;
  onLatihHati: () => void;
  onShare: (title: string) => void;
}) {
  const { t, bahasa } = useBahasa();
  const topic = sesi.topik?.map(name => name[bahasa]).join(" · ") ?? t.hatiLatihJudul;
  const tr = translate(bahasa);
  const gagal = akhir.jenis !== "selesai";
  const judul = sesi.jenis === "review" ? tr("Latihan minggu ini selesai", "Weekly practice complete", "已完成本週複習") :
    akhir.jenis === "hatiHabis" ? t.hatiHabis : akhir.jenis === "gagal" ? t.pljUjianGagal : sesi.jenis === "ujian" ? t.pljUjianLulus : sesi.jenis === "hati" ? t.hatiSelesai : t.pljSelesai;
  return (
    <div className="lesson-result flex min-h-screen flex-col items-center px-5 text-center" style={{ paddingTop: "calc(env(safe-area-inset-top, 0px) + 48px)", paddingBottom: "calc(env(safe-area-inset-bottom, 0px) + 24px + var(--lesson-badge-clearance, 0px))" }}>
      <div className="w-full max-w-md flex-1">
        <Lebah ukuran={150} className="mx-auto melayang" />
        <h1 className={`mt-3 text-[28px] font-extrabold ${gagal ? "text-[#BE123C]" : "text-[#B7791F]"}`}>{judul}</h1>
        <p className="mt-1 text-[15px] text-redup">
          {akhir.jenis === "gagal" ? t.pljUjianGagalIsi(salahUjian) : akhir.jenis === "hatiHabis" ? t.hatiHabisIsi : sesi.jenis === "hati" ? t.hatiTerisi(hati) : topic}
        </p>

        {dijawab > 0 && (
          <div className="mt-7 grid grid-cols-3 gap-2.5">
            <Petak warna="#F2B53A" teks="#B7791F" label={t.pljMadu} nilai={`+${akhir.madu}`} />
            <Petak warna="#12613D" teks="#083D29" label={t.pljAkurasi} nilai={`${akurasi(dijawab - salah, dijawab)}%`} />
            <Petak warna="#2563EB" teks="#1D4ED8" label={t.pljWaktu} nilai={formatWaktu(akhir.detik)} />
          </div>
        )}

        {!gagal && sesi.bunga && (
          <div className="mt-4 flex items-center gap-4 rounded-2xl bg-emerald-50 p-4 text-left text-emerald-900">
            <div className="w-16 shrink-0"><Bunga {...sesi.bunga} /></div>
            <div>
              <p className="font-black">{t.kebun} · {sesi.bunga.selesai}/{sesi.bunga.total}</p>
              <p className="text-sm">{sesi.jenis === "ujian" ? t.bungaMekar(topic) : t.kebunIsi}</p>
            </div>
          </div>
        )}
        {hari > 0 && (
          <div className="mt-4 flex items-center gap-3 rounded-2xl bg-[#FFF7ED] p-4 text-left">
            <IkonApi className="h-9 w-9 shrink-0" />
            <div>
              <p className="text-[17px] font-extrabold text-[#C2410C]">{t.pljHari(hari)}</p>
              <p className="text-[13px] text-[#9A3412]">{t.pljHariIsi}</p>
            </div>
          </div>
        )}
        {salah > 0 && sesi.jenis !== "hati" && (
          <div className="mt-2.5 flex items-center gap-3 rounded-2xl bg-[#F5F3FF] p-4 text-left">
            <span className="text-2xl text-[#7C3AED]" aria-hidden="true">↻</span>
            <p className="text-[13px] text-[#5B21B6]">{tr("Kamu sudah berani coba soal yang susah. Yuk, latihan lagi bareng Bibi!", "You tried some tricky questions. Keep practising with Bibi!", "你挑戰了有難度的題目。繼續和比比一起練習吧！")}</p>
          </div>
        )}
      </div>
      <div className="mt-8 grid w-full max-w-md gap-3">
        {!gagal && sesi.jenis === "ujian" && <button className="share-action" onClick={()=>onShare(judul + " · " + topic)}>
          {translate(bahasa)("Bagikan pencapaian", "Share achievement", "分享學習成就")}
        </button>}
        {akhir.jenis === "hatiHabis" && (
          <TombolTebal warna="merah" onClick={onLatihHati}>
            {t.hatiLatih}
          </TombolTebal>
        )}
        {onCerita && <TombolTebal onClick={onCerita}>{tr("Lengkapi ceritanya", "Fill in the story", "完成故事")}</TombolTebal>}
        <TombolTebal varian={akhir.jenis === "hatiHabis" || onCerita ? "garis" : undefined} onClick={onLanjut}>{sesi.jenis === "review" ? tr("Kembali ke laporan", "Back to weekly report", "回到本週報告") : akhir.jenis === "hatiHabis" || sesi.jenis === "hati" ? t.hatiKembali : t.pljLanjut}</TombolTebal>
      </div>
    </div>
  );
}

function Petak({ warna, teks, label, nilai }: { warna: string; teks: string; label: string; nilai: string }) {
  return (
    <div className="overflow-hidden rounded-2xl border-2" style={{ borderColor: warna }}>
      <div className="py-1 text-[11px] font-extrabold tracking-[0.04em] text-white" style={{ background: warna }}>
        {label}
      </div>
      <div className="py-3 text-xl font-extrabold tabular-nums" style={{ color: teks }}>
        {nilai}
      </div>
    </div>
  );
}
