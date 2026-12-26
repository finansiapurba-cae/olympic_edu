import Dialog from "./Dialog";
import { useBahasa } from "../i18n";
import { parentCopy } from "../publicPages/copy";
import { AdminLink, PackagePrices } from "../publicPages/PublicPages";
import { adminChat } from "../config/business";

export default function Langganan({ grade, onTutup, onMasuk }: { grade: number; onTutup: () => void; onMasuk: () => void }) {
  const { t, bahasa } = useBahasa();
  const copy = parentCopy[bahasa];
  return (
    <Dialog judul={t.langJudul} onTutup={onTutup}>
      <p className="text-sm leading-relaxed text-redup">{adminChat(copy.subscribeMessage(grade)) ? t.langIsi : copy.accountHint}</p>
      <ul className="mt-4 grid gap-2">
        {t.langManfaat.map(m => (
          <li key={m} className="flex items-start gap-2.5 text-sm font-semibold text-tinta">
            <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-[#DCFCE7] text-xs font-extrabold text-[#15803D]" aria-hidden="true">✓</span>
            {m}
          </li>
        ))}
      </ul>
      <div className="mt-4 rounded-2xl bg-[#f1f7ff] p-4 text-sm">
        <h3 className="mb-1 font-extrabold">{copy.plans} · {copy.grade(grade)}</h3>
        <PackagePrices language={bahasa} />
      </div>
      <div className="mt-5 grid gap-3">
        <AdminLink language={bahasa} message={copy.subscribeMessage(grade)} />
        <button type="button" onClick={onMasuk} className="h-[50px] rounded-2xl border-2 border-[#CBD5E1] bg-white text-[15px] font-extrabold text-[#2563EB] shadow-[0_4px_0_#CBD5E1] hover:bg-[#F8FAFC]">
          {t.langSudahPunya}
        </button>
        <button type="button" onClick={onTutup} className="h-10 text-sm font-bold text-redup">{t.langNanti}</button>
      </div>
    </Dialog>
  );
}
