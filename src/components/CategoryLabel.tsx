import categoryIndex from '@/content/category-index.json';

// Approved illustrated category set. Coordinates refer to the original atlas;
// the WebP is half-size, but SVG's coordinate system keeps cropping independent.
const keys = ['Mat', 'Saker', 'Djur', 'Natur', 'Skola', 'Hemma', 'Färger', 'Kläder', 'Sport', 'Kroppen', 'Känslor', 'Handlingar', 'Familj', 'Högtider', 'Yrken'];
const emojis = ['🍎', '🎯', '🐾', '🌿', '🏫', '🏠', '🎨', '👗', '🏅', '👋', '😊', '🏃', '👨‍👩‍👧‍👦', '🎉', '💼'];
const clean = (text: string) => text.replace(/^[^\p{L}\p{N}]+/u, '').trim();

export default function CategoryLabel({label, categoryKey}: {label: string; categoryKey?: string}) {
  const category = categoryIndex.find(c => c.filterKey === categoryKey || 'id:' + c.id === categoryKey || Object.values(c.labels).some(value => value === label || clean(value) === clean(label)));
  let index = keys.indexOf(category?.filterKey ?? categoryKey ?? '');
  if (index < 0) index = emojis.findIndex(emoji => label.startsWith(emoji));
  if (index < 0) return <>{label}</>;
  return <><svg aria-hidden="true" focusable="false" data-category-icon={keys[index]}
    viewBox={`${(index % 3) * 324} ${35 + Math.floor(index / 3) * 300} 324 300`}
    style={{display:'inline-block',width:'1em',height:'1em',verticalAlign:'-.12em',overflow:'hidden',flexShrink:0}}>
    <image href="/category-icons/illustrated-v1.webp" width="971" height="1619" />
  </svg>{' '}{clean(label)}</>;
}
