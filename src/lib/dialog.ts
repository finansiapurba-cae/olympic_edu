import { useEffect, useState } from "react";

const adaDialog = () => !!document.querySelector("dialog[open], [role=dialog]");

/** True while any window is open. Only watches the page when someone needs to know. */
export function useDialogBuka(pantau: boolean) {
  const [buka, setBuka] = useState(false);
  useEffect(() => {
    if (!pantau) return;
    const cek = () => setBuka(adaDialog());
    cek();
    const pengamat = new MutationObserver(cek);
    pengamat.observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ["open"] });
    return () => pengamat.disconnect();
  }, [pantau]);
  return buka || (pantau && adaDialog());
}
