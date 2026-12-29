import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import LanguageFlagSelector from "@/components/LanguageFlagSelector";

afterEach(cleanup);
it.each([["sv", "SV", "Svenska"], ["en", "ENG", "English (UK)"]] as const)("shows %s as text without a flag", (language, code, name) => {
  render(<LanguageFlagSelector flagStyle="code" language={language} label="Menyspråk" onChange={vi.fn()} />);
  expect(screen.getByRole("button", { name: `Menyspråk ${name}` })).toHaveTextContent(code);
  expect(screen.queryByRole("img")).toBeNull();
});
