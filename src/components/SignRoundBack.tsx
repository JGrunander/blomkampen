import { Hand, Keyboard } from "lucide-react";

export default function SignRoundBack({ label, onBack, drag = true }: { label: string; onBack: () => void; drag?: boolean }) {
  const Front = drag ? Hand : Keyboard;
  const Rear = drag ? Keyboard : Hand;
  return (
    <button type="button" onClick={onBack} aria-label={label} title={label}
      className="relative flex h-full w-full items-center justify-center border-0 bg-transparent p-0 pointer-events-auto focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-800">
      <span className="relative block aspect-square w-3/5 rounded-full bg-white text-[#14243a] shadow-md">
        <Rear aria-hidden="true" className="absolute right-[13%] top-[12%] size-[38%]" strokeWidth={2} />
        <Front aria-hidden="true" className="absolute left-[12%] bottom-[10%] size-[58%] rounded-sm bg-white" strokeWidth={2} />
      </span>
    </button>
  );
}
