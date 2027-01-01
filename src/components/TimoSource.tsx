import { useBahasa } from "../i18n";
import { timoPaper } from "../data/bank/timo";
import { translate } from "../lib/bibi";
import Ikon from "./Ikon";
import "./Timo.css";

export default function TimoSource({ pack, question }: { pack?: string; question?: string }) {
  const { bahasa, t } = useBahasa();
  const tr = translate(bahasa);
  const paper = timoPaper(pack);
  if (!paper) return null;
  const number = question ? Number(question.slice(paper.id.length + 1)) : paper.example;
  const page = paper.pages.find(([end]) => number <= end)?.[1];
  const note = question
    ? tr("Diadaptasi dari", "Adapted from", "改編自")
    : tr("Pemanasan terinspirasi dari", "Warm-up inspired by", "暖身題參考自");
  return <cite className="timo-source" data-source={paper.id} data-number={number} data-page={page}>
    <Ikon nama="buku" className="h-4 w-4 shrink-0"/>
    <span>{note} <strong title="Thailand International Mathematical Olympiad">{paper.judul[bahasa]}</strong> · {t.kelasN(paper.kelas[0])} · {tr(
      `hlm. ${page} · soal ${number}`,
      `${page?.includes("–") ? "pp." : "p."} ${page} · Q${number}`,
      `第 ${page} 頁 · 第 ${number} 題`
    )}</span>
  </cite>;
}
