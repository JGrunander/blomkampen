import { useLayoutEffect, useRef } from "react";
import { Hand, Keyboard } from "lucide-react";

export default function SignRoundBack({ label, onBack, drag = true }: { label: string; onBack: () => void; drag?: boolean }) {
  const buttonRef = useRef<HTMLButtonElement>(null);

  useLayoutEffect(() => {
    const button = buttonRef.current;
    const area = button?.parentElement;
    const answer = area?.querySelector("[data-sign-round-answer]");
    const newWord = area?.querySelector(".round-word-actions > button:first-child");
    if (!button || !area || !answer || !newWord) return;

    const position = () => {
      const areaRect = area.getBoundingClientRect();
      if (!areaRect.width || !areaRect.height) return;
      const answerRect = answer.getBoundingClientRect();
      const newWordRect = newWord.getBoundingClientRect();
      // Convert viewport coordinates back to the game's local scale.
      button.style.left = `${(newWordRect.left + newWordRect.width / 2 - areaRect.left) * area.offsetWidth / areaRect.width}px`;
      button.style.top = `${(answerRect.top + answerRect.height / 2 - areaRect.top) * area.offsetHeight / areaRect.height}px`;
      button.style.visibility = "visible";
    };

    position();
    const observer = new ResizeObserver(position);
    observer.observe(area);
    observer.observe(answer);
    observer.observe(newWord);
    const controls = newWord.closest(".main-keyboard-controls");
    if (controls) observer.observe(controls);
    window.addEventListener("resize", position);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", position);
    };
  });

  const Front = drag ? Hand : Keyboard;
  const Rear = drag ? Keyboard : Hand;
  return (
    <button ref={buttonRef} type="button" onClick={onBack} aria-label={label} title={label}
      className="absolute z-20 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#475569] w-11 h-11 text-white shadow-md hover:bg-[#334155] transition-colors"
      style={{ visibility: "hidden" }}>
      <Rear aria-hidden="true" className="absolute right-1.5 top-1.5 h-4 w-4 opacity-65" strokeWidth={2} />
      <Front aria-hidden="true" className="absolute left-1.5 bottom-1.5 h-6 w-6 rounded-sm bg-[#475569]" strokeWidth={2} />
    </button>
  );
}
