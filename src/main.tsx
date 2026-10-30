import { applyDesign, defaultDesign } from "@/content/design";
import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";


applyDesign(document.documentElement, defaultDesign);

createRoot(document.getElementById("root")!).render(<App />);

