import { createElement, lazy, type ComponentType } from "react";

const KEY = "blomkampen.chunkReload";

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
        return new Promise<{ default: T }>(() => {});
      }
      console.warn("Chunk load failed after reload", err);
      sessionStorage.removeItem(KEY);
      const Fallback = () =>
        createElement("div", { className: "p-6 text-center", role: "alert" },
          createElement("p", null, "En ny version laddas. Försök igen."),
          createElement("button", { className: "mt-3 underline", onClick: () => window.location.reload() }, "Ladda om"));
      return { default: Fallback as unknown as T };
    }
  });
}
