const CircularArrowsSvg = ({ className }: { className?: string }) => (
  <svg
    viewBox="0 0 100 100"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
  >
    {/* Top arrow - curves from right to left */}
    <path
      d="M 72 28 A 30 30 0 0 0 28 28"
      stroke="currentColor"
      strokeWidth="3.5"
      strokeLinecap="round"
      fill="none"
    />
    {/* Top arrowhead */}
    <polygon points="25,20 28,30 18,28" fill="currentColor" />

    {/* Bottom arrow - curves from left to right */}
    <path
      d="M 28 72 A 30 30 0 0 0 72 72"
      stroke="currentColor"
      strokeWidth="3.5"
      strokeLinecap="round"
      fill="none"
    />
    {/* Bottom arrowhead */}
    <polygon points="75,80 72,70 82,72" fill="currentColor" />
  </svg>
);

export default CircularArrowsSvg;
