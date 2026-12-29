import { cleanup, render } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, expect, it, vi } from "vitest";

const editions = vi.hoisted(() => [] as unknown[]);
const host = vi.hoisted(() => ({ player: false }));
vi.mock("@/components/HangmanGame", () => ({ default: ({ sharedEdition }: { sharedEdition?: string }) => { editions.push(sharedEdition); return null; } }));
vi.mock("@/utils/launchEdition", () => ({ isPlayerHost: () => host.player }));
import Index from "@/pages/Index";

afterEach(cleanup);
it.each([[true, "words"], [false, undefined]])("players (%s) get the limited category menu on the plain address", (player, edition) => {
  host.player = player; editions.length = 0;
  window.history.replaceState({}, "", "/?lang=sv");
  render(<MemoryRouter initialEntries={["/?lang=sv"]}><Index /></MemoryRouter>);
  expect(editions.at(-1)).toBe(edition);
});
