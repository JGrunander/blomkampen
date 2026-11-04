import { applyDesign, defaultDesign } from "@/content/design";
import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import { installChunkErrorRecovery } from "@/utils/lazyWithReload";
import "./index.css";


installChunkErrorRecovery();
applyDesign(document.documentElement, defaultDesign);

createRoot(document.getElementById("root")!).render(<App />);

