const CircularArrowsSvg = ({ className }: { className?: string }) => (
  <svg
    viewBox="0 0 100 100"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
  >
    {/* Soft inner circle background */}
    <circle cx="50" cy="50" r="34" fill="currentColor" opacity="0.07" />

    {/* Top arrow - curves from right to left */}
    <path
      d="M 72 28 A 30 30 0 0 0 28 28"
      stroke="currentColor"
      strokeWidth="5"
      strokeLinecap="round"
      fill="none"
    />
    {/* Top arrowhead */}
    <polygon points="23,18 28,30 16,27" fill="currentColor" />

    {/* Bottom arrow - curves from left to right */}
    <path
      d="M 28 72 A 30 30 0 0 0 72 72"
      stroke="currentColor"
      strokeWidth="5"
      strokeLinecap="round"
      fill="none"
    />
    {/* Bottom arrowhead */}
    <polygon points="77,82 72,70 84,73" fill="currentColor" />
  </svg>
);

export default CircularArrowsSvg;
