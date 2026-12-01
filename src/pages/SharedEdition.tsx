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
      <nav className="flex justify-center bg-background px-12 py-2" aria-label="Blomkampen">
        <Link className="inline-flex min-h-11 items-center rounded-full px-4 font-semibold underline" to={isSign ? sign : root}>
          {isSign ? "Till Teckenspråk" : "Byt spelläge"}
        </Link>
      </nav>
      <HangmanGame key={mode + search} sharedEdition={mode} forcedLanguage={isSign ? "sv" : undefined} />
    </>
  );
}

function Start() {
  return (
    <main className="grid min-h-screen min-h-[100dvh] place-content-center bg-[#fff8e7] px-5 py-12 text-[#321941]" lang="sv">
      <h1 className="mb-8 text-center text-4xl font-black sm:text-6xl">Blomkampen</h1>
      <nav className="grid w-full max-w-xl gap-4" aria-label="Spellägen">
        <Link className="rounded-2xl bg-[#633284] px-6 py-5 text-white shadow-sm" to={`${root}/spraklekar`}>
          <span className="block text-xl font-bold">Språklekar</span>
          <span className="block text-sm">Lyssna, rimma och lek med ljud.</span>
        </Link>
        <Link className="rounded-2xl bg-[#633284] px-6 py-5 text-white shadow-sm" to={`${root}/alla-ord`}>
          <span className="block text-xl font-bold">Alla ord</span>
          <span className="block text-sm">Gissa ord med hjälp av ledtrådar.</span>
        </Link>
        <Link className="rounded-2xl bg-[#633284] px-6 py-5 text-white shadow-sm" to={sign}>
          <span className="block text-xl font-bold">Teckenspråk</span>
          <span className="block text-sm">Öva vanliga tecken och svenska handalfabetet.</span>
        </Link>
      </nav>
    </main>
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
      <Route index element={<Start />} />
      <Route path="alla-ord" element={<SharedGame mode="words" />} />
      <Route path="spraklekar" element={<SharedGame mode="sound" />} />
      <Route path="teckensprak" element={<SignPractice />} />
      <Route path="teckensprak/vanliga-tecken" element={<SharedGame mode="sign-common" />} />
      <Route path="teckensprak/alfabet" element={<SharedGame mode="sign-alphabet" />} />
      <Route path="*" element={<Navigate to={root} replace />} />
    </Routes>
  );
}
