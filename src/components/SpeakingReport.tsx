import { useBahasa } from "../i18n";
import { translate } from "../lib/bibi";
import { readResults, type Practice, type SpeakingResult } from "../lib/topicResults";

export function SpeakingCounts({ practice }: { practice:Practice }) {
  const tr = translate(useBahasa().bahasa);
  const { recorded, self, skipped } = practice;
  const practised = recorded + self;
  return <div className="tabular-nums">
    <p>{practised}/{practised + skipped} {tr("dilatih", "practised", "已練習")} · {skipped} {tr("dilewati", "skipped", "已跳過")}</p>
    {practised > 0 && <p className="text-sm">{recorded} {tr("direkam", "recorded", "曾錄音")} · {self} {tr("ditandai sendiri", "self-reported", "自行標記")}</p>}
  </div>;
}

export default function SpeakingReport({ learner }: { learner:string }) {
  const tr = translate(useBahasa().bahasa);
  const results = readResults(learner);
  const latest = ["toefl", "ielts"].flatMap(exam => {
    const entries = Object.entries(results).filter((entry): entry is [string, SpeakingResult] =>
      entry[0].startsWith(exam + ":speaking:") && typeof entry[1] === "object");
    const [last] = entries.sort((a,b) => b[1].when - a[1].when);
    return last ? [{ exam, set:last[0].split(":")[2], practice:last[1] }] : [];
  });
  if (!latest.length) return null;
  return <section className="mt-6 rounded-2xl bg-white p-5 text-tinta shadow-kartu">
    <h2 className="text-lg font-bold">{tr("Latihan berbicara", "Speaking practice", "口說練習")}</h2>
    <p className="text-sm text-redup">{tr("Set terakhir tiap ujian di perangkat ini. Latihan ini tidak dinilai.",
      "Last topic set for each exam on this device. Speaking is ungraded.",
      "本機各考試最近一次的主題小題組。口說練習不計分。")}</p>
    <div className="mt-3 grid gap-3 sm:grid-cols-2">
      {latest.map(({exam, set, practice}) => <div key={exam}>
        <h3 className="font-bold">{exam.toUpperCase()} · {tr("Set " + set, "Set " + set, "第 " + set + " 組")}</h3>
        <SpeakingCounts practice={practice}/>
      </div>)}
    </div>
  </section>;
}
