import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import { AppErrorBoundary } from "./components/AppErrorBoundary";
import "./index.css";
import { installTranslateGuard } from "./lib/dom-translate-guard";

installTranslateGuard();

// A lazily-loaded chunk from an older deployment can disappear after a new
// deploy; reload once to pick up the current index.html instead of crashing.
window.addEventListener("vite:preloadError", (event) => {
  const KEY = "botan.chunk-reload";
  try {
    if (sessionStorage.getItem(KEY)) return;
    sessionStorage.setItem(KEY, "1");
  } catch {
    /* storage unavailable: still try one reload */
  }
  event.preventDefault();
  window.location.reload();
});

createRoot(document.getElementById("root")!).render(
  <AppErrorBoundary>
    <App />
  </AppErrorBoundary>,
);

// Tell the boot watchdog in index.html that the app mounted.
(window as unknown as { __APP_MOUNTED__?: boolean }).__APP_MOUNTED__ = true;
