interface GeographyChoiceIconProps {
  mode?: "flag" | "map" | null;
}

/** Approved two-card design; the currently displayed clue is always in front. */
export default function GeographyChoiceIcon({ mode = "flag" }: GeographyChoiceIconProps) {
  const flag = (
    <g fill="currentColor">
      <path d="M6 5v13" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M7 5c3-2 5 2 8 0v7c-3 2-5-2-8 0Z" />
    </g>
  );
  const pin = (
    <path d="M10 4a5 5 0 0 0-5 5c0 3.2 5 9 5 9s5-5.8 5-9a5 5 0 0 0-5-5Zm0 3a2 2 0 1 1 0 4 2 2 0 0 1 0-4Z" fill="currentColor" fillRule="evenodd" />
  );
  return (
    <svg viewBox="0 0 48 48" className="w-full h-full" aria-hidden="true" focusable="false">
      <g fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
        <path d="M24 6A18 18 0 0 1 41 17m-4-2 4 2 1-4" />
        <path d="M20 42A18 18 0 0 1 6 29m-2 4 2-4 3 3" />
      </g>
      <g transform="translate(9 10) rotate(-4 10 11)" style={{ color: "#9b80b3" }}>
        <rect width="20" height="22" rx="3.5" fill="#fffaf0" stroke="currentColor" strokeWidth="1.8" />
        {mode === "map" ? flag : pin}
      </g>
      <g transform="translate(22 22) rotate(4 10 11)">
        <rect width="20" height="22" rx="3.5" fill="#fffaf0" stroke="currentColor" strokeWidth="1.8" />
        {mode === "map" ? pin : flag}
      </g>
    </svg>
  );
}
