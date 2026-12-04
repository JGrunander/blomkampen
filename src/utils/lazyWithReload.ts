import { createElement, lazy, type ComponentType } from "react";

const KEY = "blomkampen.chunkReload";

const Fallback = () =>
  createElement("div", { className: "p-6 text-center", role: "alert" },
    createElement("p", null, "En ny version laddas. Försök igen."),
    createElement("button", { className: "mt-3 underline", onClick: () => window.location.reload() }, "Ladda om"));

/** Lazy import that reloads the page once when an old app chunk is gone after an update. */
export function lazyWithReload<T extends ComponentType<any>>(load: () => Promise<{ default: T }>) {
  return lazy(async () => {
    try {
      const mod = await load();
      if (!mod || !mod.default) throw new Error("Chunk loaded without a default export");
      sessionStorage.removeItem(KEY);
      return mod;
    } catch (err) {
      if (!sessionStorage.getItem(KEY)) {
        sessionStorage.setItem(KEY, "1");
        window.location.reload();
        // If the reload is blocked or delayed (e.g. in an iframe), still recover
        // by showing the fallback instead of suspending forever on a blank screen.
        return new Promise<{ default: T }>((resolve) =>
          setTimeout(() => resolve({ default: Fallback as unknown as T }), 5000));
      }
      console.warn("Chunk load failed after reload", err);
      sessionStorage.removeItem(KEY);
      return { default: Fallback as unknown as T };
    }
  });
}

/** Global safety net: chunk-load failures outside React.lazy also trigger one reload. */
export function installChunkErrorRecovery() {
  const isChunkError = (value: unknown) => {
    const text = String(value instanceof Error ? value.message : value ?? "");
    return text.includes("dynamically imported module") || text.includes("Importing a module script failed") || text.includes("error loading dynamically imported module");
  };
  const recover = (value: unknown) => {
    if (!isChunkError(value)) return;
    if (sessionStorage.getItem(KEY)) return;
    sessionStorage.setItem(KEY, "1");
    window.location.reload();
  };
  window.addEventListener("unhandledrejection", (event) => recover(event.reason));
  window.addEventListener("error", (event) => recover(event.error ?? event.message));
}
