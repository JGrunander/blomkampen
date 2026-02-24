const CircularArrowsSvg = ({ className }: { className?: string }) => (
  <svg
    viewBox="0 0 100 100"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
  >
    {/* Green filled circle in the center */}
    <circle cx="50" cy="50" r="22" fill="#00a651" />

    {/* Two curved arrows forming a circle around the green dot */}
    {/* Top arc: from bottom-left going clockwise to bottom-right */}
    <path
      d="M 30 78 A 36 36 0 1 1 70 78"
      stroke="currentColor"
      strokeWidth="4.5"
      strokeLinecap="round"
      fill="none"
    />
    {/* Arrowhead at end of top arc (bottom-right) */}
    <polygon points="74,74 64,82 68,70" fill="currentColor" />

    {/* Bottom arc: from bottom-right going clockwise to bottom-left */}
    <path
      d="M 70 78 A 36 36 0 0 1 30 78"
      stroke="currentColor"
      strokeWidth="4.5"
      strokeLinecap="round"
      fill="none"
    />
    {/* Arrowhead at end of bottom arc (bottom-left) */}
    <polygon points="26,74 36,70 32,82" fill="currentColor" />
  </svg>
);

export default CircularArrowsSvg;
