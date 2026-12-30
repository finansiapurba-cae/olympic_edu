import { Component, useState, type ComponentType, type ReactNode } from "react";
import { useBahasa } from "../i18n";
import { translate } from "../lib/bibi";
import { useResource } from "../lib/loading";
import Lebah from "./Lebah";

const button = "rounded-xl bg-[#2563EB] px-4 py-2 font-bold text-white";

export function LoadPanel({ error = false, retry, label, close }: { error?: boolean; retry: () => void; label?: string; close?: () => void }) {
  const { t, bahasa } = useBahasa();
  const tr = translate(bahasa);
  const [retried, setRetried] = useState(false);
  return <div className="mx-auto my-3 grid max-w-md justify-items-center gap-2 rounded-2xl bg-white p-4 text-center text-tinta shadow-kartu">
    <p role={error ? "alert" : "status"}>{error
      ? tr("Bibi belum bisa membuka bagian ini. Periksa koneksimu, lalu coba lagi.", "Bibi couldn't open this yet. Check your connection and try again.", "嗶嗶暫時無法開啟這裡。請檢查網路後再試一次。")
      : label ?? t.jalurMemuat}</p>
    {error && <button type="button" className={button} onClick={() => { setRetried(true); retry(); }}>{t.cobaLagi}</button>}
    {error && retried && <button type="button" className="font-bold text-[#2563EB]" onClick={() => window.location.reload()}>
      {tr("Muat ulang halaman", "Reload the page", "重新載入頁面")}
    </button>}
    {close && <button type="button" className="font-bold text-[#2563EB]" onClick={close}>{tr("Kembali", "Go back", "返回")}</button>}
  </div>;
}

/** Unlike React.lazy, a rejected import can be requested again from the current screen. */
export function loadScreen<P extends object>(load: () => Promise<{ default: ComponentType<P> }>, dismiss?: (props: P) => void) {
  return function DeferredScreen(props: P) {
    const { value, error, retry } = useResource(load);
    if (value) return <value.default {...props} />;
    const panel = <LoadPanel error={error} retry={retry} close={dismiss && (() => dismiss(props))} />;
    return dismiss ? <div className="path-loading">{panel}</div> : panel;
  };
}

/** Keep this fallback independent of providers and learning data that may have failed to render. */
export class AppBoundary extends Component<{ children: ReactNode; home?: () => void }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() {
    if (!this.state.failed) return this.props.children;
    const language = document.documentElement.lang;
    const tr = translate(language.startsWith("zh") ? "zh" : language === "en" ? "en" : "id");
    return <main className="mx-auto my-8 grid max-w-md justify-items-center gap-4 rounded-3xl bg-white p-6 text-center text-tinta shadow-kartu">
      <Lebah ukuran={82} />
      <h1 className="text-xl font-extrabold">{tr("Yuk, coba lagi bersama Bibi", "Let's try again with Bibi", "和嗶嗶一起再試一次吧")}</h1>
      <p role="alert">{tr("Bagian ini belum bisa dibuka. Kamu bisa mencoba lagi atau kembali ke beranda.", "This part couldn't open. You can try again or go back home.", "這個部分暫時無法開啟。你可以再試一次，或回到首頁。")}</p>
      <button className={button} onClick={() => this.setState({ failed: false })}>{tr("Coba lagi", "Try again", "再試一次")}</button>
      <button className="font-bold text-[#2563EB]" onClick={() => {
        if (this.props.home) { this.props.home(); this.setState({ failed: false }); }
        else {
          const home = new URL(window.location.href);
          home.search = "?home=1";
          home.hash = "";
          window.location.assign(home);
        }
      }}>{tr("Kembali ke beranda", "Back to home", "回到首頁")}</button>
    </main>;
  }
}
