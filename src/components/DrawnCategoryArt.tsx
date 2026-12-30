// Category pictures that are drawn here instead of cropped from the two picture sheets.
const drawings = {
  'id:time-weather': <>
    <g stroke="#F59E0B" strokeWidth="4" strokeLinecap="round"><path d="M24 4v5M8 10l4 4M4 25h5M40 10l-4 4M9 40l4-3" /></g>
    <circle cx="24" cy="25" r="12" fill="#FDCB3F" stroke="#E08A00" strokeWidth="2" />
    <path d="M22 53a10 10 0 0 1 0-20 14 14 0 0 1 26-2 11 11 0 0 1 2 22z" fill="#8FD3F8" stroke="#2F7FB8" strokeWidth="2.5" strokeLinejoin="round" />
    <path d="M24 38a11 11 0 0 1 9-7" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
    <g stroke="#2F7FE0" strokeWidth="3.5" strokeLinecap="round"><path d="M26 57l-1 4M37 57l-1 4M48 57l-1 4" /></g>
  </>,
  'id:vehicles-town': <>
    <path d="M6 14h47a7 7 0 0 1 7 7v27a3 3 0 0 1-3 3H7a4 4 0 0 1-4-4V18a4 4 0 0 1 3-4z" fill="#EF4B3F" stroke="#A92720" strokeWidth="2.5" />
    <path d="M4 41h55v5H4z" fill="#FFD34D" />
    <g fill="#BDE8FB" stroke="#A92720" strokeWidth="2"><rect x="8" y="20" width="11" height="13" rx="2" /><rect x="22" y="20" width="11" height="13" rx="2" /><rect x="36" y="20" width="9" height="25" rx="2" /><path d="M49 20h5a3 3 0 0 1 3 3v10h-8z" /></g>
    <g fill="#333B4A" stroke="#1F2530" strokeWidth="1.5"><circle cx="17" cy="51" r="7" /><circle cx="48" cy="51" r="7" /></g>
    <g fill="#D9DFE8"><circle cx="17" cy="51" r="3" /><circle cx="48" cy="51" r="3" /></g>
  </>,
};
export type DrawnCategory = keyof typeof drawings;
export const isDrawnCategory = (key: string | undefined): key is DrawnCategory => !!key && key in drawings;
export const DrawnCategoryArt = ({ name }: { name: DrawnCategory }) => drawings[name];
