import { applyDesign, defaultDesign } from "@/content/design";
import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";

// An old app file can disappear after an update; reload once instead of blanking the screen.
window.addEventListener("vite:preloadError", (event) => {
  event.preventDefault();
  const key = "blomkampen.preloadReload";
  if (sessionStorage.getItem(key)) { sessionStorage.removeItem(key); return; }
  sessionStorage.setItem(key, "1");
  window.location.reload();
});

applyDesign(document.documentElement, defaultDesign);

createRoot(document.getElementById("root")!).render(<App />);

