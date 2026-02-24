const CircularArrowsSvg = ({ className }: { className?: string }) => (
  <svg
    viewBox="0 0 100 100"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
  >
    {/* Green filled circle in the center */}
    <circle cx="50" cy="50" r="24" fill="#00a651" />

    {/* Top-right arrow arc */}
    <path
      d="M 72 18 A 38 38 0 0 1 82 50"
      stroke="currentColor"
      strokeWidth="5"
      strokeLinecap="round"
      fill="none"
    />
    <polygon points="85,50 78,42 78,58" fill="currentColor" />

    {/* Bottom-right to bottom-left arc */}
    <path
      d="M 78 68 A 38 38 0 0 1 22 68"
      stroke="currentColor"
      strokeWidth="5"
      strokeLinecap="round"
      fill="none"
    />
    <polygon points="19,65 28,73 22,58" fill="currentColor" />

    {/* Top-left arrow arc */}
    <path
      d="M 28 32 A 38 38 0 0 1 72 18"
      stroke="currentColor"
      strokeWidth="5"
      strokeLinecap="round"
      fill="none"
    />
    <polygon points="72,14 62,24 74,24" fill="currentColor" />
  </svg>
);

export default CircularArrowsSvg;
