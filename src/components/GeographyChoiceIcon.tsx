import { useId } from "react";

interface GeographyChoiceIconProps {
  mode?: "flag" | "map" | null;
}

/** Lavender button with external arrows; the current clue stays in front. */
export default function GeographyChoiceIcon({ mode = "flag" }: GeographyChoiceIconProps) {
  const id = useId().replace(/:/g, "");
  const flag = <g stroke="#503078" strokeWidth="1.2" strokeLinejoin="round">
    <path d="M5 5v20" strokeWidth="1.8" strokeLinecap="round" />
    <circle cx="5" cy="4" r="1.7" fill="#ffd43b" />
    <path d="M6 6c5-3 9 2 14-1v12c-5 3-9-2-14 1Z" fill="#2180cb" />
    <path d="M11 5.4v12M6 11.5c5-3 9 2 14-1" fill="none" stroke="#ffdb39" strokeWidth="3" />
  </g>;
  const pin = <g stroke="#503078" strokeWidth="1.2" strokeLinejoin="round">
    <path d="m3 19 6-3 7 3 6-3 1 10-7 3-7-3-7 3Z" fill="#c3dda1" />
    <path d="m9 17 1 9m6-7-1 9M4 24l17-3" fill="none" stroke="#fff0c4" strokeWidth="2" />
    <path d="M13 3a6 6 0 0 0-6 6c0 4 6 11 6 11s6-7 6-11a6 6 0 0 0-6-6Z" fill="#ee437c" strokeWidth="1.6" />
    <circle cx="13" cy="9" r="2.6" fill="#fffaf0" />
  </g>;
  return <svg viewBox="0 0 64 64" className="w-full h-full" aria-hidden="true" focusable="false">
    <defs>
      <radialGradient id={id+"face"} cx="35%" cy="25%" r="80%">
        <stop stopColor="#f5eaff" /><stop offset=".65" stopColor="#d5baf5" /><stop offset="1" stopColor="#b58ade" />
      </radialGradient>
      <linearGradient id={id+"rim"} x2=".7" y2="1">
        <stop stopColor="#ebd9ff" /><stop offset=".5" stopColor="#bb94e9" /><stop offset="1" stopColor="#9165c1" />
      </linearGradient>
    </defs>
    <ellipse cx="32" cy="34" rx="23" ry="23" fill="#503078" opacity=".14" />
    <circle cx="32" cy="32" r="23" fill={`url(#${id}rim)`} stroke="#c4a4ee" strokeWidth="1" />
    <circle cx="32" cy="32" r="21" fill={`url(#${id}face)`} stroke="#ead9ff" strokeWidth=".7" />
    <g fill="none" stroke="#593084" strokeWidth="3.3" strokeLinecap="round" strokeLinejoin="round">
      <path d="M38 3A30 30 0 0 1 59 18" />
      <path d="m54 17 6 4 .5-7" fill="#593084" strokeWidth="1.8" />
      <path d="M26 61A30 30 0 0 1 5 46" />
      <path d="m10 47-6-4-.5 7" fill="#593084" strokeWidth="1.8" />
    </g>
    <g transform="translate(15 18) rotate(-12 12 15)">
      <rect x=".6" y="1.3" width="25" height="30" rx="4" fill="#503078" opacity=".15" />
      <rect width="25" height="30" rx="4" fill="#fffaf0" stroke="#503078" strokeWidth="1.6" />
      {mode === "map" ? flag : pin}
    </g>
    <g transform="translate(30 25) rotate(12 12 15)">
      <rect x=".6" y="1.3" width="25" height="30" rx="4" fill="#503078" opacity=".15" />
      <rect width="25" height="30" rx="4" fill="#fffaf0" stroke="#503078" strokeWidth="1.6" />
      {mode === "map" ? pin : flag}
    </g>
  </svg>;
}
