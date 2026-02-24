const CircularArrowsSvg = ({ className }: { className?: string }) => (
  <svg
    viewBox="-5 -5 110 110"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
  >
    {/* Soft inner circle background */}
    <circle cx="50" cy="50" r="36" fill="currentColor" opacity="0.07" />

    {/* Top arrow - curves from right to left */}
    <path
      d="M 75 30 A 32 32 0 0 0 25 30"
      stroke="currentColor"
      strokeWidth="4.5"
      strokeLinecap="round"
      fill="none"
    />
    {/* Top arrowhead */}
    <polygon points="21,20 27,32 15,28" fill="currentColor" />

    {/* Bottom arrow - curves from left to right */}
    <path
      d="M 25 70 A 32 32 0 0 0 75 70"
      stroke="currentColor"
      strokeWidth="4.5"
      strokeLinecap="round"
      fill="none"
    />
    {/* Bottom arrowhead */}
    <polygon points="79,80 73,68 85,72" fill="currentColor" />
  </svg>
);

export default CircularArrowsSvg;
