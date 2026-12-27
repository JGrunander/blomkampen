import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { buildCategoryMenu, categoryMenuText, menuGroupOrder } from '@/content/categoryMenu';
import { approvedCategoriesFor } from '@/content/approvedSoundPlayBanks';
import { localSoundPlay } from '@/content/localSoundPlay';
import { englishModes } from '@/content/englishSoundPlay';
import { beginnerWords } from '@/content/beginnerWords';
import { expressionGroups, hasCommonExpressions } from '@/content/commonExpressions';
import { swedishPracticeModes, type PracticeMode } from '@/content/swedishListeningPath';
import { soundPlayDisplayName } from '@/content/soundPlayDisplayName';
import { soundPracticeDescription, soundPracticeLabel } from './SoundPlayModePicker';
import type { ContentLanguage } from '@/content/validation';
import type { WordFilter } from '@/utils/wordClassHelper';

export type Destination = { filter: WordFilter } | { mode: PracticeMode; categoryId?: string };
type Hit = { label: string; path: string; keywords: string; target: Destination };
const normalize = (s: string) => s.normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase().replace(/&/g, ' och ');

export default function WholeGameSearch({ language: words, uiLanguage: language = words, reduced, onSelect }: {
  language: ContentLanguage; uiLanguage?: ContentLanguage; reduced: boolean; onSelect: (target: Destination) => void;
}) {
  const [query, setQuery] = useState('');
  const sv = language === 'sv';
  const heading = sv ? 'Sök i hela spelet' : 'Search the whole game';
  const hits = useMemo(() => {
    const labels = categoryMenuText(language);
    const main = 'Blomkampen · ' + (sv ? '7 år och uppåt' : 'Ages 7 and up');
    const sound = soundPlayDisplayName(language) + ' · ' + (sv ? 'Under 7 år' : 'Under age 7');
    const groups = buildCategoryMenu(words, reduced, language);
    const rows: Hit[] = [{ label: labels.all, path: main, keywords: labels.allNotice, target: { filter: { type: 'all' } } }];
    if (!reduced) rows.push({ label: labels.themeMode, path: main, keywords: labels.themeNotice, target: { filter: { type: 'category', categoryKey: 'shuffle-themes' } } });
    for (const group of menuGroupOrder) {
      for (const option of groups[group]) rows.push({ label: option.label, path: main + ' › ' + labels[group], keywords: option.example ?? '', target: { filter: option.filter } });
    }
    const modes = localSoundPlay(words)?.modes ?? (words === 'en' ? englishModes : swedishPracticeModes);
    const available = new Set<PracticeMode>(modes.map(mode => mode.value));
    if (beginnerWords[words]?.length === 50) available.add('beginner');
    else available.delete('beginner');
    if (hasCommonExpressions(words)) {
      rows.push({ label: soundPracticeLabel(language, 'expressions'), path: sound, keywords: sv ? 'fraser' : 'expressions', target: { mode: 'expressions' } });
      for (const group of expressionGroups) rows.push({ label: group[sv ? 'sv' : 'en'], path: sound + ' › ' + soundPracticeLabel(language, 'expressions'), keywords: '', target: { mode: 'expressions', categoryId: group.id } });
    }
    for (const mode of available) rows.push({ label: soundPracticeLabel(language, mode), path: sound, keywords: soundPracticeDescription(language, mode), target: { mode } });
    for (const category of approvedCategoriesFor(words)) {
      if (available.has(category.mode)) rows.push({ label: category.label, path: sound + ' › ' + soundPracticeLabel(language, category.mode), keywords: soundPracticeDescription(language, category.mode), target: { mode: category.mode, categoryId: category.id } });
    }
    return rows;
  }, [words, language, reduced, sv]);
  const terms = normalize(query).trim().split(/\s+/);
  const matches = query.trim() ? hits.filter(hit => terms.every(term => normalize([hit.label, hit.path, hit.keywords].join(' ')).includes(term))) : [];
  return <section className="w-full min-w-0 rounded-xl border border-blue-300 bg-blue-50 p-2 text-left text-slate-900">
    <label className="block font-bold"><span className="flex items-center gap-2"><Search size={17} aria-hidden="true"/>{heading}</span>
      <input type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder={sv ? 'Sök kategori eller övning…' : 'Find a category or activity…'} className="mt-1 w-full rounded-lg border border-blue-400 bg-white px-2 py-1 text-base font-normal"/>
    </label>
    {query.trim() && <div className="mt-1 max-h-[28dvh] overflow-y-auto">
      {matches.map(hit => <button key={JSON.stringify(hit.target)} type="button" className="block w-full border-t border-blue-200 bg-white p-2 text-left" onClick={() => onSelect(hit.target)}>
        <strong className="block">{hit.label}</strong><small>{hit.path}</small>
      </button>)}
      {!matches.length && <p role="status">{sv ? 'Inga träffar' : 'No results'}</p>}
    </div>}
  </section>;
}
