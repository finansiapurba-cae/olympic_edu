import { BAHASA, useBahasa } from "../i18n";
import Ikon from "./Ikon";

export default function LanguagePicker() {
  const { t, bahasa, setBahasa } = useBahasa();
  return (
    <div className="language-picker" role="group" aria-label={t.pilihBahasa}>
      <Ikon nama="bola" />
      {BAHASA.map(({ kode, nama, label }) => (
        <button
          key={kode}
          type="button"
          lang={kode === "zh" ? "zh-Hant" : kode}
          title={nama}
          aria-label={nama}
          aria-pressed={bahasa === kode}
          onClick={() => setBahasa(kode)}
        >
          <span>{label}</span>
          <span>{nama}</span>
        </button>
      ))}
    </div>
  );
}
