import HangmanGame from "@/components/HangmanGame";
import TitelPreview from "./TitelPreview";

const Index = () => {
  // When loaded inside the multi-panel overview iframes (?preview=1), render only the game.
  // Otherwise render the overview (main game + side language thumbnails).
  const params = new URLSearchParams(window.location.search);
  if (params.get("preview") === "1") {
    return <HangmanGame />;
  }
  return <TitelPreview />;
};

export default Index;
