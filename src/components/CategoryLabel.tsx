import categoryIndex from '@/content/category-index.json';
import { isDrawnCategory, DrawnCategoryArt } from './DrawnCategoryArt';

// Approved illustrated category set. Coordinates refer to the original atlas;
// the WebP is half-size, but SVG's coordinate system keeps cropping independent.
const keys = ['Mat', 'Saker', 'Djur', 'Natur', 'Skola', 'Hemma', 'Färger', 'Kläder', 'Sport', 'Kroppen', 'Känslor', 'Handlingar', 'Familj', 'Högtider', 'Yrken'];
const emojis = ['🍎', '🎯', '🐾', '🌿', '🏫', '🏠', '🎨', '👗', '🏅', '👋', '😊', '🏃', '👨‍👩‍👧‍👦', '🎉', '💼'];
// Crop transparent margins around each illustration while keeping its inline box fixed.
const iconViewBoxes = [
  '48 66 244 256',
  '342 76 286 246',
  '662 78 274 240',
  '40 372 268 246',
  '324 362 324 250',
  '648 374 296 238',
  '28 676 284 234',
  '340 676 292 236',
  '680 670 236 244',
  '54 962 238 234',
  '328 966 298 230',
  '656 960 262 240',
  '14 1260 310 260',
  '350 1252 272 252',
  '650 1266 284 236',
];
const iconFilter = 'saturate(1.12) contrast(1.08)';
const clean = (text: string) => text.replace(/^[^\p{L}\p{N}]+/u, '').trim();

export default function CategoryLabel({label, categoryKey}: {label: string; categoryKey?: string}) {
  const category = categoryIndex.find(c => c.filterKey === categoryKey || 'id:' + c.id === categoryKey || Object.values(c.labels).some(value => value === label || clean(value) === clean(label)));
  const drawn = category?.filterKey ?? categoryKey;
  if (isDrawnCategory(drawn)) return <><svg aria-hidden="true" focusable="false" data-category-icon={drawn} viewBox="0 0 64 64"
    style={{display:'inline-block',width:'1em',height:'1em',verticalAlign:'-.12em',flexShrink:0}}><DrawnCategoryArt name={drawn} /></svg>{' '}{clean(label)}</>;
  let index = keys.indexOf(category?.filterKey ?? categoryKey ?? '');
  if (index < 0) index = emojis.findIndex(emoji => label.startsWith(emoji));
  if (index < 0) return <>{label}</>;
  if (keys[index] === 'Saker') return <><svg aria-hidden="true" focusable="false" data-category-icon="Saker" viewBox="0 0 40 36" style={{display:'inline-block',width:'1.35em',height:'1.2em',verticalAlign:'-.2em',flexShrink:0,filter:iconFilter}}><rect x="12" y="1" width="16" height="16" rx="4" fill="#facc15" stroke="#eab308"/><rect x="3" y="18" width="16" height="16" rx="4" fill="#fb7185" stroke="#f43f5e"/><rect x="21" y="18" width="16" height="16" rx="4" fill="#38bdf8" stroke="#0ea5e9"/></svg>{' '}{clean(label)}</>;
  return <><svg aria-hidden="true" focusable="false" data-category-icon={keys[index]}
    viewBox={iconViewBoxes[index]}
    style={{display:'inline-block',width:'1em',height:'1em',verticalAlign:'-.12em',overflow:'hidden',flexShrink:0,filter:iconFilter}}>
    <image href="/category-icons/illustrated-v1.webp" width="971" height="1619" />
  </svg>{' '}{clean(label)}</>;
}

