import { Hand, Keyboard } from "lucide-react";

export default function SignRoundBack({ label, onBack, drag = true }: { label: string; onBack: () => void; drag?: boolean }) {
  const Front = drag ? Hand : Keyboard;
  const Rear = drag ? Keyboard : Hand;
  return (
    <button type="button" onClick={onBack} aria-label={label} title={label}
      className="group relative flex h-full w-full items-center justify-center border-0 bg-transparent p-0 pointer-events-auto focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-800">
      <span className="relative block aspect-square w-3/5 rounded-full bg-gradient-to-b from-white to-[#e9e9e9] text-[#14243a] shadow-[inset_0_1px_2px_#fff,0_3px_0_#bcbcbc,0_5px_8px_#0003] motion-safe:transition-[transform,box-shadow] motion-safe:duration-150 group-active:translate-y-[2px] group-active:shadow-[inset_0_1px_3px_#0002,0_1px_0_#bcbcbc,0_2px_3px_#0003]">
        <Rear aria-hidden="true" className="absolute right-[13%] top-[12%] size-[38%]" strokeWidth={2} />
        <Front aria-hidden="true" className="absolute left-[12%] bottom-[10%] size-[58%] rounded-sm bg-white" strokeWidth={2} />
      </span>
    </button>
  );
}
