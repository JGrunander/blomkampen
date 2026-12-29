import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import LanguageFlagSelector from "@/components/LanguageFlagSelector";

afterEach(cleanup);
it("shows a flag alone, in the colour of the meaning, and keeps a name for screen readers", () => {
  const onChange = vi.fn();
  render(<LanguageFlagSelector launchEdition flagStyle="crayon" flagOnly language="sv" label="Betyder på:" onChange={onChange} />);
  const button = screen.getByRole("button", { name: "Betyder på: Svenska" });
  expect(button.querySelector(".clue-language-label")).toBeNull();
  expect(button).toHaveStyle({ color: "#0b5583" });
  fireEvent.click(button);
  fireEvent.click(screen.getByRole("button", { name: "English (UK)" }));
  expect(onChange).toHaveBeenCalledWith("en");
});
