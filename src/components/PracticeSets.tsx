import { useCallback, useEffect, useId, useRef, useState } from "react";
import { KATEGORI_OSN, meta, muatSoal } from "../data/bank";
import { useBahasa } from "../i18n";
import { translate } from "../lib/bibi";
import { kunciKelompok } from "../lib/progres";
import { countInPool, matchesPractice, packTitle, type packsForGrade } from "../lib/practiceRound";
import { useResource } from "../lib/loading";
import type { KategoriPaket, Kelas, PengaturanSesi, PilihanTingkat, Progres } from "../types";
import { LoadPanel } from "./Recovery";
import Ikon from "./Ikon";
import Lebah from "./Lebah";
import SetWarmup from "./SetWarmup";
import "./PracticeSets.css";

type Picker = {
  kelas: Kelas;
  sets: boolean;
  trial: boolean;
  progres: Progres;
  awal: PengaturanSesi;
  onGrade: (grade: Kelas) => void;
  onMulai: (s: PengaturanSesi) => void;
};
const categories = ["indonesia", "internasional", "standar"] as const;
const icons = { indonesia: "piala", internasional: "bola", standar: "buku" } as const;
const grades: Kelas[] = [1, 2, 3, 4, 5, 6];
const levels: PilihanTingkat[] = ["campuran", "mudah", "sedang", "sulit"];
const bankSize = grades.reduce((sum, g) => sum + meta.kelas[g].total, 0);
const quick = 5;

function Launch({ settings, count, total, onMulai, trial }: Pick<Picker,"onMulai" | "trial"> &
  { settings: PengaturanSesi; count: number; total: number }) {
  const { t, bahasa } = useBahasa();
  const tr = translate(bahasa);
  const remaining = count === total ? total : total - count;
  const all = count === total ? tr("Main lagi", "Play again", "再玩一次")
    : count ? tr("Lanjutkan", "Continue", "繼續") : tr("Mulai", "Start", "開始");
  return <div className="ps-launch">
    {remaining > quick && <button type="button" className="ps-quick" onClick={() => onMulai({ ...settings, roundSize: quick })}>
      <Ikon nama={trial ? "kunci" : "roket"} />{tr("Main 5 soal", "Play 5 questions", "挑戰 5 題")}
    </button>}
    <button type="button" className="ps-all" onClick={() => onMulai(settings)}>
      {trial && <Ikon nama="kunci" />}{all} · {t.nSoal(remaining)} <Ikon nama="maju" />
    </button>
  </div>;
}

export function PracticeSets({ kelas, trial, progres, awal, onMulai, available }: Picker & {
  available: ReturnType<typeof packsForGrade>;
}) {
  const { bahasa, t } = useBahasa();
  const tr = translate(bahasa);
  const count = (p: typeof available[number]) => countInPool(p.soal, progres.sudahDikerjakan["paket-" + p.id]);
  const open = available.filter(p => count(p) > 0 && count(p) < p.total);
  const recent = progres.riwayat.find(r => r.kelas === kelas && open.some(p => p.id === r.paket));
  const start = available.find(p => awal.kelas === kelas && p.id === awal.paket) ??
    open.find(p => p.id === recent?.paket) ?? open[0] ?? available[0];
  const [choice, setChoice] = useState({ grade:kelas, category:start.kategori, id:start.id });
  const [warm, setWarm] = useState(true);
  const category = available.some(p => p.kategori === choice.category) ? choice.category : start.kategori;
  const packs = available.filter(p => p.kategori === category);
  // Resolve against the current grade on every render, even when two grades
  // use the same source ID and the user switches from the bank below.
  const selected = packs.find(p => choice.grade === kelas && choice.id === p.id)
    ?? packs.find(p => p.id === start.id) ?? open.find(p => p.kategori === category) ?? packs[0];
  const choose = (next: KategoriPaket) => {
    if (next === category) return;
    const p = open.find(p => p.kategori === next) ?? available.find(p => p.kategori === next);
    if (p) setChoice({ grade:kelas, category:next, id:p.id });
  };
  const done = packs.filter(p => count(p) === p.total).length;
  const intro = category === "internasional" && packs.some(p => p.id.startsWith("timo-"))
    ? tr("Coba soal TIMO dan latihan internasional lainnya.", "Try TIMO and other international practice sets.", "來挑戰 TIMO 和其他國際奧數練習。")
    : category === "indonesia" && kelas <= 3
    ? tr("Latihan penalaran bergaya OSN/KSN.", "OSN/KSN-style reasoning practice.", "OSN／KSN 風格的推理練習。")
    : t.kategoriPaket[category][1];
  const id = useId();
  const selectedCard = useRef<HTMLElement>(null);
  const bringIntoView = useRef(false);
  useEffect(() => {
    if (!bringIntoView.current) return;
    selectedCard.current?.scrollIntoView({block:"nearest"});
    bringIntoView.current = false;
  }, [selected]);
  return <section id="paket-olimpiade" className="practice-sets" data-category={category}>
    <header className="ps-heading">
      <Lebah ukuran={65} />
      <div>
        <h2 aria-live="polite">{t.paketJudul} · {t.kelasN(kelas)}</h2>
        <p>{tr("Pilih paket, lalu coba pemanasan Bibi!", "Choose a set and try Bibi’s warm-up!", "選個題組，和 Bibi 一起暖身！")}</p>
      </div>
    </header>
    <div className="ps-categories" role="group" aria-label={t.paketJudul}>
      {categories.filter(k => available.some(p => p.kategori === k)).map(k => <button type="button" key={k} data-category={k} aria-pressed={category === k} onClick={() => choose(k)}>
        <Ikon nama={icons[k]} className="h-6 w-6" />{t.kategoriPaket[k][0]}
      </button>)}
    </div>
    <div className="ps-intro"><p>{intro}</p>
      <span><Ikon nama="piala"/>{done}/{packs.length} {tr("tuntas", "complete", "已完成")}</span>
    </div>
    <div className="ps-cards">
      {packs.map((p,i) => {
        const n = count(p);
        const mistakes = countInPool(p.soal, progres.salahIds);
        const expanded = selected.id === p.id;
        const settings: PengaturanSesi = { kelas, mode: "paket", tingkat: "campuran", durasiMenit: awal.durasiMenit, paket: p.id, fromSets: true };
        return <article key={p.id} ref={expanded ? selectedCard : null} data-pack={p.id} className={expanded ? "ps-active" : ""}>
          <button type="button" className="ps-pick" aria-pressed={expanded} onClick={() => { bringIntoView.current = !expanded; setChoice({ grade:kelas, category, id:p.id }); }}>
            <span className="ps-index">{n === p.total ? <Ikon nama="centang" tebal={3}/> : i+1}</span>
            <span className="ps-line">
              <strong>{packTitle(p, bahasa)}</strong>
              <span>{t.kelasN(kelas)} · {t.nSoal(p.total)}</span>
            </span>
            <span className="ps-meter" style={{ background: "conic-gradient(#0a9366 " + (360*n/p.total) + "deg, #e1ebf5 0)" }}>
              <span aria-label={t.paketSudah(n, p.total)}>{n}/{p.total}</span>
            </span>
          </button>
          {expanded && <div className="ps-detail">
            <button type="button" className="ps-warm" aria-controls={id} aria-expanded={warm} onClick={() => setWarm(v => !v)}>
              <Lebah ukuran={36} />{tr("Pemanasan Bibi", "Bibi’s warm-up", "Bibi 暖身題")}
              <span>{tr("Tanpa nilai", "Unscored", "不計分")}</span><Ikon nama="turun" />
            </button>
            <div id={id} hidden={!warm}><SetWarmup id={p.id} grade={kelas} /></div>
            <Launch settings={settings} count={n} total={p.total} trial={trial} onMulai={onMulai}/>
            {mistakes > 0 && <button type="button" className="ps-retry" onClick={() => onMulai({...settings, mode:"ulang"})}>
              {t.ulangiSalahN(mistakes)}
            </button>}
          </div>}
        </article>;
      })}
    </div>
  </section>;
}

type Focus = NonNullable<PengaturanSesi["focus"]>;

export function PracticeExplorer(props: Picker) {
  const { t, bahasa } = useBahasa();
  const tr = translate(bahasa);
  const { awal, sets, kelas } = props;
  const [focus, setFocus] = useState<Focus | undefined>(!!awal.fromSets === sets ? awal.focus : undefined);
  const panel = useRef<HTMLDivElement>(null);
  const id = useId();
  useEffect(() => {
    if (focus) panel.current?.scrollIntoView({ block:"nearest" });
  }, [focus]);
  return <div className="ps-explorer" ref={panel}>
    <div className="ps-paths">
      {(["osn", "bank"] as const).map(f => <button type="button" key={f} data-path={f} aria-controls={id}
        aria-expanded={focus === f} onClick={() => setFocus(f === focus ? undefined : f)}>
        <Ikon nama={f === "osn" ? "piala" : "buku"} className="h-7 w-7" />
        <span><strong>{f === "osn" ? tr("Tantangan OSN", "OSN challenge", "OSN 挑戰") : tr("Jelajahi bank soal", "Explore questions", "探索題庫")}</strong>
        <small>{f === "osn" ? t.osnKet(meta.kelas[kelas].kategori[KATEGORI_OSN] ?? 0, kelas) : t.cakupanKet(bankSize)}</small></span>
        <Ikon nama="turun" />
      </button>)}
    </div>
    <div id={id}>{focus && <ExplorerPanel key={focus + kelas} {...props} focus={focus} />}</div>
  </div>;
}

function ExplorerPanel({ kelas, awal, focus, sets, onGrade, trial, onMulai, progres }: Picker & {focus: Focus}) {
  const { t, bahasa, locale } = useBahasa();
  const tr = translate(bahasa);
  const resume = awal.focus === focus && awal.kelas === kelas && !!awal.fromSets === sets;
  const [level, setLevel] = useState<PilihanTingkat>(resume ? awal.tingkat : "campuran");
  const [topic, setTopic] = useState(resume ? awal.topic : undefined);
  const load = useCallback(() => muatSoal(kelas), [kelas]);
  const { value: bank, error, retry } = useResource(load);
  const osn = focus === "osn";
  const view: PengaturanSesi = {kelas, mode:osn ? "osn" : "latihan", tingkat:level, durasiMenit:awal.durasiMenit, focus, fromSets:sets};
  const available = (bank ?? []).filter(q => matchesPractice(q,view));
  const topics = new Map<string, {label:string; n:number}>();
  for (const q of available) {
    const key = q.topik.id;
    if (!topics.has(key)) topics.set(key, {label:q.topik[bahasa],n:0});
    topics.get(key)!.n++;
  }
  const chosen = topic && topics.has(topic) ? topic : undefined;
  const pool = chosen ? available.filter(q => q.topik.id === chosen) : available;
  const settings = { ...view, topic:chosen };
  const tried = new Set(progres.sudahDikerjakan[kunciKelompok(settings)]);
  const missed = new Set(progres.salahIds);
  const mistakes = pool.filter(q => missed.has(q.id)).length;
  const count = pool.filter(q => tried.has(q.id)).length;
  const m = meta.kelas[kelas];
  return <section className="ps-filter">
    <h3>{osn ? t.osnJudul : t.cakupanJudul}</h3>
    {osn && <p>{t.osnIsi}</p>}
    <div className="ps-grades" role="group" aria-label={t.kolom.kelas}>
      {grades.map(g => <button type="button" key={g} aria-pressed={kelas === g} onClick={() => onGrade(g)}>
        {t.kelasN(g)}<small>{osn ? meta.kelas[g].kategori[KATEGORI_OSN] ?? 0 : meta.kelas[g].total}</small>
      </button>)}
    </div>
    {!osn && <div className="ps-level" role="group" aria-label={t.tingkatKesulitan}>
      {levels.map(x => <button type="button" aria-pressed={level === x} key={x}
        onClick={() => { setLevel(x); setTopic(undefined); }}>
        {t.tingkat[x]} · {x === "campuran" ? m.total : m.tingkat[x] ?? 0}
      </button>)}
    </div>}
    {!bank ? <LoadPanel label={t.menyiapkan} error={error} retry={retry} /> : <>
      <div className="ps-topics" role="group" aria-label={t.topikKelas(kelas)}>
        <button type="button" aria-pressed={!chosen} onClick={() => setTopic(undefined)}>
          {tr("Semua topik", "All topics", "全部主題")} · {available.length}
        </button>
        {Array.from(topics, ([k,v]) => <button type="button" key={k} aria-pressed={k === chosen} onClick={() => setTopic(k)}>
          {v.label} · {v.n}
        </button>)}
      </div>
      <p className="ps-count" role="status">{chosen && <strong>{topics.get(chosen)?.label} · </strong>}{t.paketSudah(count, pool.length)}</p>
      {!!pool.length && <Launch settings={settings} count={count} total={pool.length} trial={trial} onMulai={onMulai}/>}
      {!!mistakes && <button className="ps-retry" type="button" onClick={() => onMulai({...settings, mode:"ulang"})}>{t.ulangiSalahN(mistakes)}</button>}
    </>}
    {!osn && <details><summary>{t.tentangSumber}</summary>
      <p>{t.sumberIsi(new Date(meta.dibuat).toLocaleDateString(locale, {day:"numeric",month:"long",year:"numeric"}))}</p>
    </details>}
  </section>;
}
