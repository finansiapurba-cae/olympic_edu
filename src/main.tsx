import { Landing } from "./publicPages/PublicPages";
import { localeForPath } from "./publicPages/copy";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "katex/dist/katex.min.css";
import "@fontsource-variable/nunito";
import "@fontsource-variable/fredoka";
import "./index.css";
import { AppBoundary } from "./components/Recovery";
import App from "./App";
import { ReadingProvider } from "./components/ReadingPreference";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <AppBoundary>
      {new URLSearchParams(window.location.search).get("home") === "1"
        ? <Landing language={localeForPath(window.location.pathname)}
            onLogin={() => window.location.assign(window.location.pathname + "#login")}
            onTrial={() => window.location.assign(window.location.pathname + "?start=trial")} />
        : <ReadingProvider><App /></ReadingProvider>}
    </AppBoundary>
  </StrictMode>,
);
