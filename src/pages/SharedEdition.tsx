import { Link, Navigate, Route, Routes, useLocation } from "react-router-dom";
import HangmanGame from "@/components/HangmanGame";
import Teckensprak from "./Teckensprak";

const root = "/dela";
const sign = `${root}/teckensprak`;

function SharedGame({ mode }: { mode: "words" | "sound" | "sign-alphabet" | "sign-common" }) {
  const { search } = useLocation();
  const isSign = mode === "sign-alphabet" || mode === "sign-common";

  return (
    <>
      {isSign && <nav className="flex justify-center bg-background px-12 py-2" aria-label="Blomkampen">
        <Link className="inline-flex min-h-11 items-center rounded-full px-4 font-semibold underline" to={sign}>
          Till Teckenspråk
        </Link>
      </nav>}
      <HangmanGame key={mode + search} sharedEdition={mode} forcedLanguage={isSign ? "sv" : undefined} />
    </>
  );
}

function SignPractice() {
  return (
    <>
      <nav className="mx-auto flex max-w-5xl flex-wrap gap-3 p-4" aria-label="Teckenspråksövningar">
        <Link className="rounded-full bg-primary px-4 py-3 font-semibold text-primary-foreground" to={`${sign}/vanliga-tecken`}>Öva vanliga tecken</Link>
        <Link className="rounded-full bg-primary px-4 py-3 font-semibold text-primary-foreground" to={`${sign}/alfabet`}>Öva handalfabetet</Link>
      </nav>
      <Teckensprak backTo={root} practicePath={`${sign}/alfabet`} />
    </>
  );
}

export default function SharedEdition() {
  return (
    <Routes>
      <Route index element={<SharedGame mode="words" />} />
      <Route path="alla-ord" element={<SharedGame mode="words" />} />
      <Route path="spraklekar" element={<SharedGame mode="sound" />} />
      <Route path="teckensprak" element={<SignPractice />} />
      <Route path="teckensprak/vanliga-tecken" element={<SharedGame mode="sign-common" />} />
      <Route path="teckensprak/alfabet" element={<SharedGame mode="sign-alphabet" />} />
      <Route path="*" element={<Navigate to={root} replace />} />
    </Routes>
  );
}
