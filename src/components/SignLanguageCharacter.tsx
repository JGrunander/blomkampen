import { useState } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";

// Word signs
import hejImg from "@/assets/teckensprak/hej.png";
import tackImg from "@/assets/teckensprak/tack.png";
import jaImg from "@/assets/teckensprak/ja.png";
import nejImg from "@/assets/teckensprak/nej.png";
import mammaImg from "@/assets/teckensprak/mamma.png";
import pappaImg from "@/assets/teckensprak/pappa.png";
import vattenImg from "@/assets/teckensprak/vatten.png";
import matImg from "@/assets/teckensprak/mat.png";
import hjalpImg from "@/assets/teckensprak/hjalp.png";
import merImg from "@/assets/teckensprak/mer.png";
import klarImg from "@/assets/teckensprak/klar.png";
import sovaImg from "@/assets/teckensprak/sova.png";
import ataImg from "@/assets/teckensprak/ata.png";
import lekaImg from "@/assets/teckensprak/leka.png";
import snallImg from "@/assets/teckensprak/snall.png";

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

const wordImages: Record<string, string> = {
  HEJ: hejImg,
  TACK: tackImg,
  JA: jaImg,
  NEJ: nejImg,
  MAMMA: mammaImg,
  PAPPA: pappaImg,
  VATTEN: vattenImg,
  MAT: matImg,
  HJÄLP: hjalpImg,
  MER: merImg,
  KLAR: klarImg,
  SOVA: sovaImg,
  ÄTA: ataImg,
  LEKA: lekaImg,
  SNÄLL: snallImg,
};

const alphabetImages: Record<string, string> = {
  A: alfaA, B: alfaB, C: alfaC, D: alfaD, E: alfaE,
  F: alfaF, G: alfaG, H: alfaH, I: alfaI, J: alfaJ,
  K: alfaK, L: alfaL, M: alfaM, N: alfaN, O: alfaO,
  P: alfaP, Q: alfaQ, R: alfaR, S: alfaS, T: alfaT,
  U: alfaU, V: alfaV, W: alfaW, X: alfaX, Y: alfaY,
  Z: alfaZ, Å: alfaAA, Ä: alfaAE, Ö: alfaOE,
};

interface SignLanguageCharacterProps {
  word: string;
  category: string;
  visible: boolean;
}

const SignLanguageCharacter = ({ word, category, visible }: SignLanguageCharacterProps) => {
  const [enlarged, setEnlarged] = useState(false);
  const isSignLanguage = category.includes("Teckenspråk");
  if (!isSignLanguage || !visible) return null;

  const isAlphabet = category.includes("Alfabet");
  const image = isAlphabet
    ? alphabetImages[word.toUpperCase()]
    : wordImages[word.toUpperCase()];

  if (!image) return null;

  return (
    <>
      <AnimatePresence>
        <motion.div
          className="flex-shrink-0 pointer-events-auto self-center mt-10 cursor-pointer"
          initial={{ opacity: 0, scale: 0.5, x: -20 }}
          animate={{ opacity: 1, scale: 1, x: 0 }}
          exit={{ opacity: 0, scale: 0.5 }}
          transition={{ type: "spring", stiffness: 200, damping: 15 }}
          onClick={() => setEnlarged(true)}
        >
          <img
            src={image}
            alt={word}
            className="w-24 h-24 sm:w-28 sm:h-28 md:w-32 md:h-32 object-contain drop-shadow-md origin-bottom"
          />
        </motion.div>
      </AnimatePresence>

      {enlarged && createPortal(
        <AnimatePresence>
          <motion.div
            className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/85"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setEnlarged(false)}
          >
            <motion.div
              className="relative"
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.5, opacity: 0 }}
              transition={{ type: "spring", stiffness: 200, damping: 20 }}
              onClick={(e) => e.stopPropagation()}
            >
              <button
                onClick={() => setEnlarged(false)}
                className="absolute -top-3 -right-3 z-10 bg-background rounded-full p-1.5 shadow-lg border border-border hover:bg-accent transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
              <img
                src={image}
                alt={word}
                className="w-80 h-80 sm:w-[28rem] sm:h-[28rem] md:w-[32rem] md:h-[32rem] object-contain drop-shadow-xl"
              />
            </motion.div>
          </motion.div>
        </AnimatePresence>,
        document.body
      )}
    </>
  );
};

export default SignLanguageCharacter;
