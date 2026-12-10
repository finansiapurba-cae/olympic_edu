import Dialog from "./Dialog";
import { useBahasa } from "../i18n";
import { KONTAK_ADMIN } from "../pages/Masuk";

/** Tautan WhatsApp ke admin (nomor 08… diubah ke 628…), atau null bila nomor belum diisi. */
export function tautanWA(pesan: string) {
  let n = KONTAK_ADMIN.replace(/\D/g, "");
  if (!n) return null;
  if (n.startsWith("0")) n = `62${n.slice(1)}`;
  return `https://wa.me/${n}?text=${encodeURIComponent(pesan)}`;
}

/** Jendela ajakan berlangganan untuk pengguna mode coba gratis. */
export default function Langganan({ onTutup, onMasuk }: { onTutup: () => void; onMasuk: () => void }) {
  const { t } = useBahasa();
  const wa = tautanWA(t.langPesanWA);
  return (
    <Dialog judul={t.langJudul} onTutup={onTutup}>
      <p className="text-sm leading-relaxed text-redup">{t.langIsi}</p>
      <ul className="mt-4 grid gap-2">
        {t.langManfaat.map((m) => (
          <li key={m} className="flex items-start gap-2.5 text-sm font-semibold text-tinta">
            <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-[#DCFCE7] text-xs font-extrabold text-[#15803D]" aria-hidden="true">
              ✓
            </span>
            {m}
          </li>
        ))}
      </ul>
      <div className="mt-6 grid gap-2.5">
        {wa ? (
          <a
            href={wa}
            target="_blank"
            rel="noopener noreferrer"
            className="flex h-[54px] items-center justify-center gap-2 rounded-2xl bg-[#22C55E] text-[16px] font-extrabold text-white shadow-[0_5px_0_#15803D] hover:bg-[#16A34A] active:translate-y-[4px] active:shadow-none"
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.3 14.1c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.3-.7-2.8-1.1-4.5-4-4.7-4.2-.1-.2-1.1-1.5-1.1-2.8s.7-2 1-2.3c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.8 2c.1.2.1.4 0 .5l-.4.6-.4.4c-.1.1-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.1 1.3 2.4 1.5.3.1.5.1.6-.1l.9-1.1c.2-.3.4-.2.6-.1l1.9.9c.3.1.5.2.5.3.1.1.1.6-.1 1.1z" />
            </svg>
            {t.langWA}
          </a>
        ) : null}
        <button
          type="button"
          onClick={onMasuk}
          className="h-[50px] rounded-2xl border-2 border-[#CBD5E1] bg-white text-[15px] font-extrabold text-[#2563EB] shadow-[0_4px_0_#CBD5E1] hover:bg-[#F8FAFC] active:translate-y-[3px] active:shadow-none"
        >
          {t.langSudahPunya}
        </button>
        <button type="button" onClick={onTutup} className="h-10 text-sm font-bold text-redup hover:text-tinta">
          {t.langNanti}
        </button>
      </div>
    </Dialog>
  );
}
