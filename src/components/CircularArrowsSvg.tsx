const CircularArrowsSvg = ({ className }: { className?: string }) => (
  <svg
    viewBox="0 0 100 100"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
  >
    {/* Soft inner circle background */}
    <circle cx="50" cy="50" r="30" fill="currentColor" opacity="0.07" />

    {/* Top arrow - curves from right to left */}
    <path
      d="M 70 34 A 26 26 0 0 0 30 34"
      stroke="currentColor"
      strokeWidth="4.5"
      strokeLinecap="round"
      fill="none"
    />
    <polygon points="28,25 32,36 21,33" fill="currentColor" />

    {/* Bottom arrow - curves from left to right */}
    <path
      d="M 30 66 A 26 26 0 0 0 70 66"
      stroke="currentColor"
      strokeWidth="4.5"
      strokeLinecap="round"
      fill="none"
    />
    <polygon points="72,75 68,64 79,67" fill="currentColor" />
  </svg>
);

export default CircularArrowsSvg;
