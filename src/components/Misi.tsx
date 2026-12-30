import { useBahasa } from "../i18n";
import { translate } from "../lib/bibi";
import { HADIAH_MISI, bukaHadiah, jelajahUntuk, misiHari, misiSelesai, misiTuntas, tugasUntuk, type Tugas } from "../lib/misi";
import { tanggalLokal } from "../lib/jalur";
import type { Kelas, Mapel, Progres } from "../types";
import Bunga from "./Bunga";
import Ikon from "./Ikon";
import { IkonMadu } from "./Lebah";
import "./Misi.css";

/** Tiga langkah kecil hari ini. Setiap langkah langsung membuka kegiatannya. */
export default function Misi({ progress, grade, subject, update, onPilih, onRumah }: {
  progress: Progres;
  grade: Kelas;
  subject: Mapel;
  update: (fn: (p: Progres) => Progres) => void;
  onPilih: (t: Tugas) => void;
  onRumah: () => void;
}) {
  const { bahasa } = useBahasa();
  const tr = translate(bahasa);
  const m = misiHari(progress);
  const kebun = progress.daily?.[grade];
  const siram = kebun?.day === tanggalLokal() ? kebun.picks.length : 0;
  const semua = misiTuntas(m);
  const jelajah = jelajahUntuk(subject);
  const nama = (x: Tugas) => x === "pelajaran" ? tr("Pelajaran", "Lesson", "課程") : x === "kebun" ? tr("Kebun", "Garden", "花園")
    : x === "jelajah:percobaan" ? tr("Percobaan", "Experiment", "實驗") : x === "jelajah:detektif" ? tr("Detektif", "Detective", "偵探") : tr("Cerita", "Story", "故事");
  const judul = tr("Misi hari ini", "Today’s mission", "今日任務");
  return (
    <section className={`misi ${semua ? "tuntas" : ""}`} aria-label={judul}>
      <h2>{judul}</h2>
      {semua ? m.hadiah ? (
        <button type="button" className="misi-hadiah" onClick={onRumah}>
          <span aria-hidden="true">🏡</span>
          <span role="status">{tr("Selesai! Yuk, hias Rumah Bibi", "All done! Decorate Bibi’s Home", "完成了！去佈置 Bibi 的家")}</span>
          <Ikon nama="maju" tebal={3} className="h-4 w-4" />
        </button>
      ) : (
        <button type="button" className="misi-hadiah buka" onClick={() => update((p) => bukaHadiah(p))}>
          <span aria-hidden="true">🎁</span>{tr("Buka hadiahmu", "Open your gift", "打開禮物")}
          <span className="misi-madu"><IkonMadu className="h-5 w-5" />+{HADIAH_MISI}</span>
        </button>
      ) : (
        <ol>
          {tugasUntuk(subject).map((x) => {
            const beres = misiSelesai(m, x);
            return <li key={x}>
              <button type="button" className={beres ? "beres" : ""} onClick={() => onPilih(x)}
                aria-label={nama(x) + (beres ? " · " + tr("selesai", "done", "已完成") : "")}>
                <span className="misi-ikon">{beres ? <Ikon nama="centang" tebal={3.5} /> : x === "kebun" ? <Bunga nomor={grade} selesai={siram} total={6} />
                  : <Ikon nama={x === "pelajaran" ? "pencil" : jelajah === "jelajah:percobaan" ? "labu" : jelajah === "jelajah:detektif" ? "mata" : "buku"} tebal={2.5} />}</span>
                {nama(x)}
              </button>
            </li>;
          })}
        </ol>
      )}
    </section>
  );
}
