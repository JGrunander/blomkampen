import { useState } from "react";
import { extractCategoryName } from "@/utils/wordClassHelper";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import { X, ZoomIn } from "lucide-react";
import babbaImg from "@/assets/babblarna/babba.png";
import bibbiImg from "@/assets/babblarna/bibbi.png";
import bobboImg from "@/assets/babblarna/bobbo.png";
import daddaImg from "@/assets/babblarna/dadda.png";
import diddiImg from "@/assets/babblarna/diddi.png";
import doddoImg from "@/assets/babblarna/doddo.png";

const characterImages: Record<string, string> = {
  BABBA: babbaImg,
  BIBBI: bibbiImg,
  BOBBO: bobboImg,
  DADDA: daddaImg,
  DIDDI: diddiImg,
  DODDO: doddoImg,
};

interface BabblarnaCharacterProps {
  word: string;
  category: string;
  visible: boolean;
}

const BabblarnaCharacter = ({ word, category, visible }: BabblarnaCharacterProps) => {
  const [enlarged, setEnlarged] = useState(false);
  const isBabblarna = extractCategoryName(category) === "Babblarna";
  const aliases: Record<string, string> = { "БАБА": "BABBA", "БИБИ": "BIBBI", "БОБО": "BOBBO", "ДАДА": "DADDA", "ДИДИ": "DIDDI", "ДОДО": "DODDO" };
  const image = characterImages[aliases[word.toUpperCase()] || word.toUpperCase()];

  if (!isBabblarna || !image || !visible) return null;

  return (
    <>
      <AnimatePresence>
        <motion.div
          className="relative flex-shrink-0 pointer-events-auto self-center mt-10 cursor-pointer group"
          initial={{ opacity: 0, scale: 0.5, x: -20 }}
          animate={{ opacity: 1, scale: 1, x: 0 }}
          exit={{ opacity: 0, scale: 0.5 }}
          transition={{ type: "spring", stiffness: 200, damping: 15 }}
          onClick={() => setEnlarged(true)}
        >
          <img
            src={image}
            alt={word}
            className="w-36 h-36 sm:w-40 sm:h-40 md:w-44 md:h-44 object-contain drop-shadow-md origin-bottom"
          />
          <div className="absolute bottom-8 right-2 bg-background/70 backdrop-blur-sm rounded-full p-1 shadow-md border border-border/50 opacity-60 group-hover:opacity-100 transition-opacity">
            <ZoomIn className="w-3.5 h-3.5 text-foreground/70" />
          </div>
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

export default BabblarnaCharacter;

