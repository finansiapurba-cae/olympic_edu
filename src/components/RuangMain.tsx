import type { ReactNode } from "react";
import { useBahasa } from "../i18n";
import { blooms } from "../data/characters";
import { translate } from "../lib/bibi";
import { tanggalLokal } from "../lib/jalur";
import { isSains } from "../lib/mapel";
import { sisaMadu } from "../lib/misi";
import { NAMA_GAME, catatanGame, semuaCatatan } from "../lib/permainan";
import { HIASAN, jumlahHiasan } from "../lib/rumah";
import { DUNIA, kendaraanDipakai } from "../lib/terbang";
import { KEBUN_HARIAN, RUMAH_BIBI, type Kegiatan } from "./Activities";
import Bunga from "./Bunga";
import { bintangHanzi } from "./Discover";
import GambarHiasan from "./GambarHiasan";
import { BibiNaik } from "./GambarTerbang";
import { IkonMadu } from "./Lebah";
import { Bintang, useGame } from "./Permainan";

interface Kartu { id: Kegiatan; nama: string; isi: string; gambar: ReactNode; topik?: boolean; bintang?: number; capai: ReactNode }

/** The Permainan tab: every game of a subject, with progress and best result. `children` are extra games. */
export default function RuangMain({ children }: { children?: ReactNode }) {
  const { bahasa, t } = useBahasa();
  const tr = translate(bahasa);
  const { progress: p, subject, grade, unit, buka } = useGame();
  const kunci = unit?.id ?? "";
  const baru = tr("Belum dimainkan", "Not played yet", "還沒玩過");
  const terbaik = (isi: string) => tr("Terbaik: ", "Best: ", "最佳：") + isi;
  const race = catatanGame(p, "race", kunci), find = catatanGame(p, "find", kunci), coba = catatanGame(p, "try", kunci), lab = catatanGame(p, "lab", kunci), fly = catatanGame(p, "fly", kunci);
  const menang = semuaCatatan(p, "race").reduce((n, x) => n + (x.menang ?? 0), 0);
  const hanzi = blooms.filter((b) => p.discoveries?.[b.flower]).length;
  const kebun = p.daily?.[grade];
  const siram = kebun?.day === tanggalLokal() ? kebun.picks.length : 0;
  const rumah = jumlahHiasan(p);

  const semua: Record<Exclude<Kegiatan, "hub">, Kartu> = {
    fly: { id: "fly", nama: NAMA_GAME.fly[bahasa], topik: true, gambar: <BibiNaik naik={kendaraanDipakai(p)} />, bintang: fly.bintang,
      isi: tr("Kemudikan Bibi dari kebun sampai ke bulan!", "Steer Bibi from the garden to the moon!", "駕駛 Bibi，從花園飛到月球！"),
      capai: fly.main ? terbaik(DUNIA[fly.level ?? 0][bahasa]) : baru },
    race: { id: "race", nama: NAMA_GAME.race[bahasa], topik: true, gambar: <span className="emoji">🏁</span>, bintang: race.bintang,
      isi: tr("5 soal. Kalahkan tiga kecepatan Bibi!", "5 questions. Beat Bibi at three paces!", "5 題，挑戰 Bibi 的三種速度！"),
      capai: race.main ? terbaik(tr(`${race.terbaik} langkah`, `${race.terbaik} steps`, `${race.terbaik} 步`)) + (menang ? ` · 🏆 ${menang}` : "") : baru },
    find: { id: "find", nama: NAMA_GAME.find[bahasa], topik: true, gambar: <span className="emoji">🕵️</span>, bintang: find.bintang,
      isi: tr("Tiga kasus baru setiap kali main.", "Three new cases every time you play.", "每次都有三個新案件。"), capai: find.main ? terbaik(`${find.terbaik}/3`) : baru },
    try: { id: "try", nama: NAMA_GAME.try[bahasa], topik: true, gambar: <span className="emoji">⭐</span>, bintang: coba.bintang || Number(!!p.theoryStars?.[kunci]),
      isi: tr("Tiga soal bergambar yang cepat.", "Three quick picture questions.", "三道有圖的小題目。"), capai: coba.main ? terbaik(`${coba.terbaik}/3`) : baru },
    grow: { id: "grow", nama: NAMA_GAME.grow[bahasa], gambar: <span className="emoji" lang="zh-Hant">林</span>, bintang: bintangHanzi(hanzi),
      isi: tr("Gabungkan dua bagian jadi satu aksara.", "Join two parts into one character.", "把兩個部件組成一個字。"), capai: tr("Koleksi: ", "Collection: ", "收藏：") + `${hanzi}/${blooms.length}` },
    lab: { id: "lab", nama: NAMA_GAME.lab[bahasa], topik: true, gambar: <span className="emoji">🧪</span>, bintang: lab.bintang,
      isi: tr("Tebak dulu, lalu uji!", "Predict first, then test it!", "先猜猜看，再動手試！"), capai: lab.main ? terbaik(`${lab.terbaik}/6`) : baru },
    daily: { id: "daily", nama: KEBUN_HARIAN[bahasa], gambar: <Bunga nomor={grade} selesai={Math.max(1, siram)} total={6} />,
      isi: siram >= 6 ? tr("Bunga hari ini sudah mekar.", "Today’s flower has bloomed.", "今天的花已經開了。") : tr("Enam soal untuk menyiram bunga.", "Six questions water a flower.", "答六題來澆花。"),
      capai: tr(`${kebun?.blooms ?? 0} bunga · hari ini ${siram}/6`, `${kebun?.blooms ?? 0} ${kebun?.blooms === 1 ? "flower" : "flowers"} · today ${siram}/6`, `${kebun?.blooms ?? 0} 朵花 · 今天 ${siram}/6`) },
    home: { id: "home", nama: RUMAH_BIBI[bahasa], gambar: <GambarHiasan id="jamur" />, isi: tr("Pakai madumu untuk menghias.", "Spend your honey on decorations.", "用蜂蜜換裝飾。"),
      capai: <><span className="inline-flex items-center gap-1"><IkonMadu className="h-5 w-5" />{sisaMadu(p)}<span className="sr-only">{t.jalurMadu}</span></span><span>{tr("Hiasan", "Decorations", "裝飾")} {rumah}/{HIASAN.length}</span></> },
  };
  const urutan: Exclude<Kegiatan, "hub">[] = subject === "mtk" ? ["fly", "race", "find", "try", "daily", "home"]
    : subject === "zh" ? ["fly", "grow", "race", "try", "daily", "home"] : isSains(subject) ? ["fly", "lab", "race", "try", "daily", "home"] : ["fly", "race", "try", "daily", "home"];
  return <section className="ruang-main" aria-labelledby="ruang-judul">
    <h1 id="ruang-judul">{tr("Permainan", "Games", "遊戲")}</h1>
    <p>{unit ? tr(`Semua soal mengikuti topikmu sekarang: ${unit.topik[0].id}.`, `Every question follows your current topic: ${unit.topik[0].en}.`, `題目都跟著你現在的主題：${unit.topik[0].zh}。`) : t.jalurMemuat}</p>
    {children}
    <div className="ruang-kisi">{urutan.map((id) => semua[id]).map((k) =>
      <button key={k.id} type="button" className="kartu-game" onClick={() => buka(k.id, unit)} disabled={!unit}>
        <span className="kartu-gambar" aria-hidden="true">{k.gambar}</span>
        {k.topik && unit && <span className="kartu-topik">{unit.topik[0][bahasa]}</span>}
        <span className="kartu-isi"><strong>{k.nama}</strong><span>{k.isi}</span>
          <span className="kartu-capai">{k.bintang !== undefined && <Bintang jumlah={k.bintang} />}<span className="contents">{k.capai}</span></span></span>
      </button>)}</div>
  </section>;
}
