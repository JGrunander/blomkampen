import { afterEach, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import * as sharing from "../utils/categorySharing";
import ShareCategories from "../components/ShareCategories";

afterEach(() => { cleanup(); vi.restoreAllMocks(); });
it("shares the mistakes and one lock for all settings", () => {
  const url = vi.spyOn(sharing, "categoryShareUrl");
  const query = () => new URL(url.mock.results[url.mock.results.length - 1].value as string).searchParams;
  render(<ShareCategories language="sv" support="sv" ids={["animals"]} label="Djur"
    signDefaults={{ withoutFailure: false, maxWrong: 6 }} />);
  expect(screen.getAllByRole("checkbox")).toHaveLength(1);
  expect(query().get("lockMistakes")).toBe("1");
  expect(query().get("changeDifficulty")).toBeNull();
  const before = query().toString();
  fireEvent.change(screen.getByRole("combobox"), { target: { value: "none" } });
  expect(sharing.readSharedSignSettings("?" + query()).withoutFailure).toBe(true);
  fireEvent.change(screen.getByRole("combobox"), { target: { value: "3" } });
  expect(sharing.readSharedSignSettings("?" + query())).toMatchObject({ withoutFailure: false, maxWrong: 3 });
  fireEvent.click(screen.getByRole("checkbox"));
  expect(query().get("changeDifficulty")).toBe("1");
  expect(query().get("lockMistakes")).toBeNull();
  expect(before).not.toBe(query().toString());
});
