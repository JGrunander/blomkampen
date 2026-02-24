const CircularArrowsSvg = ({ className }: { className?: string }) => (
  <svg
    viewBox="-8 -8 116 116"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
  >
    {/* Soft inner circle background */}
    <circle cx="50" cy="50" r="28" fill="#00a651" opacity="0.9" />

    {/* Top arrow - curves from right to left */}
    <path
      d="M 85 55 A 38 38 0 1 0 30 18"
      stroke="currentColor"
      strokeWidth="5"
      strokeLinecap="round"
      fill="none"
    />
    <polygon points="22,20 33,12 33,26" fill="currentColor" />

    {/* Bottom arrow - curves from left to right */}
    <path
      d="M 15 45 A 38 38 0 1 0 70 82"
      stroke="currentColor"
      strokeWidth="5"
      strokeLinecap="round"
      fill="none"
    />
    <polygon points="78,80 67,88 67,74" fill="currentColor" />
  </svg>
);

export default CircularArrowsSvg;
