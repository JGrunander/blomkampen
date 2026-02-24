const CircularArrowsSvg = ({ className }: { className?: string }) => (
  <svg
    viewBox="0 0 100 100"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={`overflow-visible ${className ?? ""}`}
  >
    {/* Soft inner circle background */}
    <circle cx="50" cy="50" r="32" fill="currentColor" opacity="0.07" />

    {/* Top arrow */}
    <path
      d="M 74 31 A 30 30 0 0 0 26 31"
      stroke="currentColor"
      strokeWidth="4.5"
      strokeLinecap="round"
      fill="none"
    />
    <polygon points="24,22 28,33 17,30" fill="currentColor" />

    {/* Bottom arrow */}
    <path
      d="M 26 69 A 30 30 0 0 0 74 69"
      stroke="currentColor"
      strokeWidth="4.5"
      strokeLinecap="round"
      fill="none"
    />
    <polygon points="76,78 72,67 83,70" fill="currentColor" />
  </svg>
);

export default CircularArrowsSvg;
