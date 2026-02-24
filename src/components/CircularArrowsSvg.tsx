const CircularArrowsSvg = ({ className }: { className?: string }) => (
  <svg
    viewBox="-8 -8 116 116"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
  >
    {/* Soft inner circle background */}
    <circle cx="50" cy="50" r="28" fill="currentColor" opacity="0.07" />

    {/* Top arrow - curves from right to left */}
    <path
      d="M 80 38 A 35 35 0 0 0 20 38"
      stroke="currentColor"
      strokeWidth="4"
      strokeLinecap="round"
      fill="none"
    />
    <polygon points="17,28 22,40 11,37" fill="currentColor" />

    {/* Bottom arrow - curves from left to right */}
    <path
      d="M 20 62 A 35 35 0 0 0 80 62"
      stroke="currentColor"
      strokeWidth="4"
      strokeLinecap="round"
      fill="none"
    />
    <polygon points="83,72 78,60 89,63" fill="currentColor" />
  </svg>
);

export default CircularArrowsSvg;
