import { Link, Navigate, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import HangmanGame from "@/components/HangmanGame";
import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { CategoryChoice } from "@/components/GameCategorySelector";
import ShareCategories from "@/components/ShareCategories";
import { buildCategoryMenu, categoryMenuText } from "@/content/categoryMenu";
import Teckensprak from "./Teckensprak";

const root = "/dela";
const sign = `${root}/teckensprak`;

function SharedGame({ mode }: { mode: "words" | "sound" | "sign-alphabet" | "sign-common" | "sign-mixed" }) {
  const { search } = useLocation();
  const isSign = mode.startsWith("sign-");

  return <HangmanGame key={mode + search} sharedEdition={mode} forcedLanguage={isSign ? "sv" : undefined} />;
}

function SignPractice() {
  const navigate = useNavigate();
  const [selected, setSelected] = useState<string[]>([]);
  const [options] = useState(() => buildCategoryMenu("sv").signs.map(option => ({
    ...option,
    path: option.filter.type === "category" && option.filter.categoryKey === "Teckenspråk Alfabet" ? "alfabet" : "vanliga-tecken",
  })));
  const text = categoryMenuText("sv");
  const destination = selected.length === 2 ? "blandat" : selected[0];

  return (
    <main className="sign-practice-picker mx-auto max-w-xl px-4 py-8">
      <Link to={root} className="underline">Tillbaka till Blomkampen</Link>
      <h1 className="mt-4 text-2xl font-bold">{text.signs}</h1>
      <p className="mt-2">Välj en eller båda kategorierna.</p>
      <div className="category-picker-grid my-4" role="group" aria-label="Teckenspråksövningar">
        {options.map(option => (
          <CategoryChoice key={option.id} option={option} selected={selected.includes(option.path)}
            onChoose={() => setSelected(current => current.includes(option.path)
              ? current.filter(path => path !== option.path) : [...current, option.path])} />
        ))}
      </div>
      <button type="button" className="category-picker-apply disabled:opacity-50" disabled={!destination}
        onClick={() => navigate(`${sign}/${destination}`)}>
        Starta övningen<ArrowRight size={20} aria-hidden="true" />
      </button>
      <details className="mt-2 grid min-w-0 gap-3 rounded-2xl border border-[#dcc6ec] bg-[#f7effb] p-3 dark:border-purple-800 dark:bg-purple-950">
        <summary className="category-share-toggle">Dela övningen</summary>
        <ShareCategories language="sv" support="sv" destinationPath="/dela" label="Teckenspråk" ids={options.filter(option=>selected.includes(option.path)).map(option=>option.id)} disabled={!destination} signDefaults={{withoutFailure:false,maxWrong:6}} />
      </details>
      <Link to={`${sign}/referens`} className="mt-4 block underline">Visa handalfabetet A–Ö</Link>
    </main>
  );
}

export default function SharedEdition() {
  return (
    <Routes>
      <Route index element={<SharedGame mode="words" />} />
      <Route path="svenska/engelska" element={<SharedGame mode="words" />} />
      <Route path="alla-ord" element={<SharedGame mode="words" />} />
      <Route path="spraklekar" element={<SharedGame mode="sound" />} />
      <Route path="teckensprak" element={<SignPractice />} />
      <Route path="teckensprak/vanliga-tecken" element={<SharedGame mode="sign-common" />} />
      <Route path="teckensprak/blandat" element={<SharedGame mode="sign-mixed" />} />
      <Route path="teckensprak/referens" element={<Teckensprak backTo={sign} practicePath={`${sign}/alfabet`} />} />
      <Route path="teckensprak/alfabet" element={<SharedGame mode="sign-alphabet" />} />
      <Route path="*" element={<Navigate to={root} replace />} />
    </Routes>
  );
}
