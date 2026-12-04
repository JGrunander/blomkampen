/**
 * Red, Google-Maps-like location pin. The bottom tip is placed at the city's
 * longitude/latitude after map projection, never at the centre of its outline.
 *
 * This generic original SVG contains no city name: answers remain hidden.
 * Coordinates stay in the parent map viewBox, and scale controls its size.
 */
interface CityMapPinProps {
  x:number;
  y:number;
  scale?:number;
  testId?:string;
}
export default function CityMapPin({x,y,scale=1,testId}:CityMapPinProps) {
  return (
    <g
      data-testid={testId}
      data-anchor-x={x}
      data-anchor-y={y}
      transform={`translate(${x} ${y}) scale(${scale})`}
      aria-hidden="true"
    >
      <path
        d="M0 0 C-2.5 -5 -12.5 -15 -12.5 -24 A12.5 12.5 0 1 1 12.5 -24 C12.5 -15 2.5 -5 0 0 Z"
        fill="#E5252A"
        stroke="#FFFFFF"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <circle cx="0" cy="-24" r="5" fill="#FFFFFF" />
    </g>
  );
}
