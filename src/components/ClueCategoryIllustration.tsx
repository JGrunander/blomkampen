import categoryIndex from '@/content/category-index.json';
import { isDrawnCategory, DrawnCategoryArt } from './DrawnCategoryArt';

// The atlas is ordered like the four approved illustration sheets.
const cells = [
  'Djur', 'Mat', 'Natur', 'Färger', 'Saker', 'Kroppen', 'Skola', 'Familj',
  'Högtider', 'Handlingar', 'Sport', 'Kläder', 'Yrken', 'Känslor', 'Hemma',
  'id:people', 'person-names', 'french-expressions', 'famous-buildings', 'id:properties',
  'Barnvisor', 'pop-film', 'pop-tv-programs', 'pop-tv-series', 'pop-music',
  'HarryPotter', 'Frost', 'DisneyLionKing', 'PixarToyStory', 'PawPatrol',
  'Skandinavien', 'Europa', 'Asien', 'Afrika', 'Nordamerika', 'Sydamerika', 'Oceanien', 'Länder',
  'math-cardinals', 'math-tens', 'math-large', 'math-ordinals',
  'Tempus', 'Särskrivningar', 'practice-number', 'practice-determination',
  'practice-verbs', 'practice-agreement', 'practice-wordclasses', 'swedish-sj-sound',
  'Teckenspråk Vanliga', 'Teckenspråk Alfabet', 'hogskoleprovet-sv',
];

const categoryKeyById = new Map(categoryIndex.map(category => [category.id, category.filterKey]));

export function clueCategoryIllustration(categoryId: string | undefined) {
  if (!categoryId) return undefined;
  const key = categoryKeyById.get(categoryId) ?? categoryId;
  if (isDrawnCategory(key)) return { key, viewBox: '0 0 64 64' };
  const index = cells.indexOf(key);
  if (index < 0) return undefined;
  return { key, viewBox: `${(index % 8) * 64} ${Math.floor(index / 8) * 64} 64 64` };
}

export default function ClueCategoryIllustration({ illustration }: {
  illustration: NonNullable<ReturnType<typeof clueCategoryIllustration>>;
}) {
  return (
    <svg aria-hidden="true" focusable="false" className="hint-category-illustration"
      data-clue-category-art={illustration.key} viewBox={illustration.viewBox}>
      {isDrawnCategory(illustration.key) ? <DrawnCategoryArt name={illustration.key} />
        : <image href="/category-icons/clue-bank-v1.webp" width="512" height="448" />}
    </svg>
  );
}
