import { motion, AnimatePresence } from "framer-motion";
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
  const isBabblarna = category.includes("Babblarna");
  const image = characterImages[word.toUpperCase()];

  if (!isBabblarna || !image || !visible) return null;

  return (
    <AnimatePresence>
      <motion.div
        className="flex-shrink-0 pointer-events-none self-center mt-10"
        initial={{ opacity: 0, scale: 0.5, x: -20 }}
        animate={{ opacity: 1, scale: 1, x: 0 }}
        exit={{ opacity: 0, scale: 0.5 }}
        transition={{ type: "spring", stiffness: 200, damping: 15 }}
      >
        <img
          src={image}
          alt={word}
          className="w-32 h-32 sm:w-36 sm:h-36 md:w-40 md:h-40 object-contain drop-shadow-md origin-bottom"
        />
      </motion.div>
    </AnimatePresence>
  );
};

export default BabblarnaCharacter;
