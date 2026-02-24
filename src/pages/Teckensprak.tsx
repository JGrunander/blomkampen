import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

// Alphabet signs
import alfaA from "@/assets/teckensprak/alfa_a.png";
import alfaB from "@/assets/teckensprak/alfa_b.png";
import alfaC from "@/assets/teckensprak/alfa_c.png";
import alfaD from "@/assets/teckensprak/alfa_d.png";
import alfaE from "@/assets/teckensprak/alfa_e.png";
import alfaF from "@/assets/teckensprak/alfa_f.png";
import alfaG from "@/assets/teckensprak/alfa_g.png";
import alfaH from "@/assets/teckensprak/alfa_h.png";
import alfaI from "@/assets/teckensprak/alfa_i.png";
import alfaJ from "@/assets/teckensprak/alfa_j.png";
import alfaK from "@/assets/teckensprak/alfa_k.png";
import alfaL from "@/assets/teckensprak/alfa_l.png";
import alfaM from "@/assets/teckensprak/alfa_m.png";
import alfaN from "@/assets/teckensprak/alfa_n.png";
import alfaO from "@/assets/teckensprak/alfa_o.png";
import alfaP from "@/assets/teckensprak/alfa_p.png";
import alfaQ from "@/assets/teckensprak/alfa_q.png";
import alfaR from "@/assets/teckensprak/alfa_r.png";
import alfaS from "@/assets/teckensprak/alfa_s.png";
import alfaT from "@/assets/teckensprak/alfa_t.png";
import alfaU from "@/assets/teckensprak/alfa_u.png";
import alfaV from "@/assets/teckensprak/alfa_v.png";
import alfaW from "@/assets/teckensprak/alfa_w.png";
import alfaX from "@/assets/teckensprak/alfa_x.png";
import alfaY from "@/assets/teckensprak/alfa_y.png";
import alfaZ from "@/assets/teckensprak/alfa_z.png";
import alfaAA from "@/assets/teckensprak/alfa_aa.png";
import alfaAE from "@/assets/teckensprak/alfa_ae.png";
import alfaOE from "@/assets/teckensprak/alfa_oe.png";

// Word signs
import hejImg from "@/assets/teckensprak/hej_new.png";
import hejdaImg from "@/assets/teckensprak/hejda.png";
import tackImg from "@/assets/teckensprak/tack_new.png";
import snallImg from "@/assets/teckensprak/snall_new.png";
import forlatImg from "@/assets/teckensprak/forlat.png";
import jaImg from "@/assets/teckensprak/ja_new.png";

const alphabet = [
  { letter: "A", img: alfaA }, { letter: "B", img: alfaB }, { letter: "C", img: alfaC },
  { letter: "D", img: alfaD }, { letter: "E", img: alfaE }, { letter: "F", img: alfaF },
  { letter: "G", img: alfaG }, { letter: "H", img: alfaH }, { letter: "I", img: alfaI },
  { letter: "J", img: alfaJ }, { letter: "K", img: alfaK }, { letter: "L", img: alfaL },
  { letter: "M", img: alfaM }, { letter: "N", img: alfaN }, { letter: "O", img: alfaO },
  { letter: "P", img: alfaP }, { letter: "Q", img: alfaQ }, { letter: "R", img: alfaR },
  { letter: "S", img: alfaS }, { letter: "T", img: alfaT }, { letter: "U", img: alfaU },
  { letter: "V", img: alfaV }, { letter: "W", img: alfaW }, { letter: "X", img: alfaX },
  { letter: "Y", img: alfaY }, { letter: "Z", img: alfaZ }, { letter: "Å", img: alfaAA },
  { letter: "Ä", img: alfaAE }, { letter: "Ö", img: alfaOE },
];

const wordSigns = [
  { word: "HEJ", meaning: "En hälsning när man möts", img: hejImg },
  { word: "HEJDÅ", meaning: "Säger man när man går", img: hejdaImg },
  { word: "TACK", meaning: "Säger man när man är snäll", img: tackImg },
  { word: "SNÄLL", meaning: "Att vara god och omtänksam", img: snallImg },
  { word: "FÖRLÅT", meaning: "När man gjort något tokigt", img: forlatImg },
  { word: "JA", meaning: "Motsats till nej", img: jaImg },
];

const Teckensprak = () => {
  return (
    <div className="min-h-screen bg-background p-4 sm:p-8">
      <div className="max-w-5xl mx-auto">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground mb-6 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Tillbaka till spelet
        </Link>

        <h1 className="text-3xl sm:text-4xl font-extrabold text-foreground mb-2">
          🤟 Teckenspråk – Referens
        </h1>
        <p className="text-muted-foreground mb-10">
          Alla tecken som används i Blomkampen. Dubbelkolla att rätt bild hör till rätt bokstav eller ord.
        </p>

        {/* Alphabet */}
        <section className="mb-14">
          <h2 className="text-2xl font-bold text-foreground mb-6 border-b border-border pb-2">
            🔤 Alfabetet A–Ö
          </h2>
          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-4">
            {alphabet.map(({ letter, img }) => (
              <div
                key={letter}
                className="flex flex-col items-center bg-card rounded-xl border border-border p-3 shadow-sm hover:shadow-md transition-shadow"
              >
                <img
                  src={img}
                  alt={`Teckenspråk ${letter}`}
                  className="w-20 h-20 sm:w-24 sm:h-24 object-contain mb-2"
                />
                <span className="text-lg font-bold text-foreground">{letter}</span>
              </div>
            ))}
          </div>
        </section>

        {/* Word signs */}
        <section className="mb-14">
          <h2 className="text-2xl font-bold text-foreground mb-6 border-b border-border pb-2">
            🤟 Vanliga tecken
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-3 gap-5">
            {wordSigns.map(({ word, meaning, img }) => (
              <div
                key={word}
                className="flex flex-col items-center bg-card rounded-xl border border-border p-4 shadow-sm hover:shadow-md transition-shadow"
              >
                <img
                  src={img}
                  alt={`Teckenspråk ${word}`}
                  className="w-28 h-28 sm:w-32 sm:h-32 object-contain mb-3"
                />
                <span className="text-lg font-bold text-foreground">{word}</span>
                <span className="text-xs text-muted-foreground text-center mt-1">{meaning}</span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};

export default Teckensprak;
