import { useBahasa } from "../i18n";
import { translate } from "../lib/bibi";
import { tanggalLokal } from "../lib/jalur";
import { AWALAN, RUMPUN, mapelRumpun } from "../lib/mapel";
import type { Progres } from "../types";
import Bunga from "./Bunga";
import Lebah from "./Lebah";
import "./Perjalanan.css";

const TINGKAT = [0, 25, 75, 150, 300, 500, 800, 1200, 1800, 2500];

/** Tujuh hari terakhir: berapa soal yang dikerjakan tiap harinya. */
function mingguIni(p: Progres) {
  const kebun = Object.values(p.daily ?? {});
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - 6 + i);
    const hari = tanggalLokal(d);
    const soal = p.riwayat.filter((r) => tanggalLokal(new Date(r.tanggal)) === hari).reduce((n, r) => n + r.dijawab, 0)
      + kebun.filter((k) => k?.day === hari).reduce((n, k) => n + (k?.picks.length ?? 0), 0);
    return { d, hari, soal };
  });
}

/** Answers before the page may praise the child for beating the tricky questions. */
const AWAL = 20;

/** Halaman hasil untuk murid: toples madu, sarang mingguan, dan satu bunga untuk tiap pelajaran. */
export default function Perjalanan({ progres: p, onMulai }: { progres: Progres; onMulai: () => void }) {
  const { bahasa, t, locale } = useBahasa();
  const tr = translate(bahasa);
  const benar = p.totalBenar;
  const level = TINGKAT.filter((n) => benar >= n).length;
  const dasar = TINGKAT[level - 1];
  const tuju = TINGKAT[level] ?? dasar + 1000;
  const isi = Math.min(1, (benar - dasar) / (tuju - dasar));
  const atas = 150 - 104 * isi;
  const minggu = mingguIni(p);
  const aktif = minggu.filter((h) => h.soal).length;
  const nama = p.nama.trim();
  const mapel = RUMPUN.map((m) => {
    const h = mapelRumpun(m).flatMap((x) => [1, 2, 3, 4, 5, 6].map((k) => p.perKelas[AWALAN[x] + k])).filter(Boolean);
    const dijawab = h.reduce((n, x) => n + x.dijawab, 0);
    return { m, dijawab, tumbuh: dijawab ? Math.min(5, 1 + Math.floor(dijawab / 25)) : 0 };
  });
  const pesan = !p.totalDijawab ? tr("Toples madumu masih kosong. Yuk, kita isi bareng!", "Your honey jar is empty. Let’s fill it together!", "蜂蜜罐還是空的，一起來裝滿吧！")
    : p.salahIds.length ? tr("Soal yang susah aku tanam lagi di Kebun Harian, ya.", "I’ll plant the tricky ones again in your Daily Garden.", "難題會再種進每日花園，下次再試！")
    // A child who has only just begun has not beaten anything yet.
    : p.totalDijawab < AWAL ? tr("Awal yang bagus! Setiap jawaban benar mengisi toples ini.", "A good start! Every right answer fills this jar.", "好的開始！每答對一題，罐子就會更滿。")
    : !p.totalSalah ? tr("Wah, belum ada jawaban yang salah. Teruskan, ya!", "Wow, not one wrong answer so far. Keep going!", "哇，到現在都沒有答錯，繼續加油！")
    : tr("Hebat, semua soal susah sudah kamu kalahkan!", "Amazing, you’ve cleared every tricky question!", "太棒了，難題全部克服了！");

  return (
    <div className="perjalanan">
      <section className="toples-kartu">
        <div className="toples-kata">
          <h1>{nama ? tr(`Petualangan ${nama}`, `${nama}’s adventure`, `${nama}的冒險`) : tr("Petualanganmu", "Your adventure", "你的冒險")}</h1>
          <p className="gelembung">{pesan}</p>
          <Lebah ukuran={92} className="melayang" />
        </div>
        <div className="toples">
          <svg viewBox="0 0 140 170" role="img" aria-label={tr(`Toples ${level}: ${benar} dari ${tuju} jawaban benar`, `Jar ${level}: ${benar} of ${tuju} correct answers`, `第 ${level} 罐：答對 ${benar}／${tuju} 題`)}>
            <defs><clipPath id="isi-toples"><path d="M22 42q-10 8-10 22v72q0 24 24 24h68q24 0 24-24V64q0-14-10-22Z" /></clipPath></defs>
            <path d="M22 42q-10 8-10 22v72q0 24 24 24h68q24 0 24-24V64q0-14-10-22Z" fill="#ffffffb0" />
            <g clipPath="url(#isi-toples)">
              {isi > 0 && <><path className="gelombang" d={`M-140 ${atas}q17-7 35 0t35 0 35 0 35 0 35 0 35 0 35 0 35 0V170H-140Z`} fill="#f7ae23" /><rect y={atas + 9} width="140" height="170" fill="#ffc53d" />
                <circle cx="42" cy="142" r="4" fill="#ffe49a" /><circle cx="96" cy="150" r="5.5" fill="#ffe49a" /></>}
            </g>
            <path d="M22 42q-10 8-10 22v72q0 24 24 24h68q24 0 24-24V64q0-14-10-22Z" fill="none" stroke="#c9862a" strokeWidth="5" />
            <path d="M24 66v58" stroke="#fff" strokeWidth="6" strokeLinecap="round" opacity=".8" />
            <rect x="16" y="18" width="108" height="26" rx="9" fill="#e4574d" /><path d="M36 18v26m17-26v26m17-26v26m17-26v26m17-26v26" stroke="#ffffff70" strokeWidth="5" />
          </svg>
          <strong>{benar}<small>/{tuju}</small></strong>
          <span>{tr("jawaban benar", "correct answers", "題答對")}</span>
          <em>{tr(`Toples ${level}`, `Jar ${level}`, `第 ${level} 罐`)}</em>
        </div>
      </section>

      <section className="sarang" aria-label={tr("Sarang minggu ini", "This week’s hive", "本週蜂巢")}>
        <div className="bagian-judul"><h2>{tr("Sarang minggu ini", "This week’s hive", "本週蜂巢")}</h2><b>{aktif}/7</b></div>
        <ol>
          {minggu.map(({ d, hari, soal }, i) => (
            <li key={hari} className={`${soal ? "isi" : ""} ${i === 6 ? "kini" : ""}`}>
              <span className="sel"><span>{soal || (i === 6 ? "?" : "")}</span></span>
              <small>{i === 6 ? tr("Hari ini", "Today", "今天") : d.toLocaleDateString(locale, { weekday: "short" })}</small>
              <span className="sr-only">{t.jalurNSoal(soal)}</span>
            </li>
          ))}
        </ol>
        <p>{minggu[6].soal ? tr("Sel hari ini sudah terisi madu!", "Today’s cell is full of honey!", "今天的蜂巢已經有蜂蜜了！") : tr("Satu pelajaran saja cukup untuk mengisi sel hari ini. Kosong juga tidak apa-apa.", "One lesson fills today’s cell. Empty cells are fine.", "完成一課就能填滿今天的格子，空格也沒關係。")}</p>
      </section>

      <section aria-label={tr("Bunga pelajaranmu", "Your subject flowers", "你的學科花")}>
        <ul className="bunga-mapel">
          {mapel.map(({ m, dijawab, tumbuh }, i) => (
            <li key={m} className={m}>
              <Bunga nomor={i + 1} selesai={tumbuh} total={5} />
              <strong>{t.mapelTab[m]}</strong>
              <small>{dijawab ? tr("Bungamu mulai tumbuh!", "Your flower is growing!", "你的花長大了！") : tr("Menunggu disiram", "Waiting for water", "等待澆水")}</small>
            </li>
          ))}
        </ul>
      </section>
      <button type="button" className="perjalanan-mulai" onClick={onMulai}>{tr("Lanjutkan petualangan", "Continue the adventure", "繼續冒險")} →</button>
    </div>
  );
}
