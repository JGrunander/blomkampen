import type { ContentLanguage } from '@/content/validation';
import { isWordSeparator } from '@/utils/letterInput';

type MaskCopy = { word: string; hidden: string; space: string; hyphen: string; apostrophe: string; separator: string };
const copy: Record<ContentLanguage, MaskCopy> = {
  sv: { word: 'Ord', hidden: 'dolt tecken', space: 'mellanslag', hyphen: 'bindestreck', apostrophe: 'apostrof', separator: 'avskiljare' },
  en: { word: 'Word', hidden: 'hidden character', space: 'space', hyphen: 'hyphen', apostrophe: 'apostrophe', separator: 'separator' },
  fi: { word: 'Sana', hidden: 'piilotettu merkki', space: 'välilyönti', hyphen: 'yhdysmerkki', apostrophe: 'heittomerkki', separator: 'erotin' },
  nb: { word: 'Ord', hidden: 'skjult tegn', space: 'mellomrom', hyphen: 'bindestrek', apostrophe: 'apostrof', separator: 'skilletegn' },
  da: { word: 'Ord', hidden: 'skjult tegn', space: 'mellemrum', hyphen: 'bindestreg', apostrophe: 'apostrof', separator: 'skilletegn' },
  de: { word: 'Wort', hidden: 'verdecktes Zeichen', space: 'Leerzeichen', hyphen: 'Bindestrich', apostrophe: 'Apostroph', separator: 'Trennzeichen' },
  es: { word: 'Palabra', hidden: 'carácter oculto', space: 'espacio', hyphen: 'guion', apostrophe: 'apóstrofo', separator: 'separador' },
  fr: { word: 'Mot', hidden: 'caractère caché', space: 'espace', hyphen: 'trait d’union', apostrophe: 'apostrophe', separator: 'séparateur' },
  sr: { word: 'Реч', hidden: 'скривени знак', space: 'размак', hyphen: 'цртица', apostrophe: 'апостроф', separator: 'раздвајач' },
  ja: { word: '言葉', hidden: '隠れた文字', space: '空白', hyphen: 'ハイフン', apostrophe: 'アポストロフィ', separator: '区切り' },
  ko: { word: '단어', hidden: '숨겨진 글자', space: '공백', hyphen: '붙임표', apostrophe: '아포스트로피', separator: '구분 기호' },
  'zh-Hans': { word: '词语', hidden: '隐藏的字', space: '空格', hyphen: '连字符', apostrophe: '撇号', separator: '分隔符' },
};

/** Same visible positions as WordDisplay; this is never a spoken syllable/phoneme count. */
export const wordCharacterVisible = (character: string, guessed: Set<string>, gameOver: boolean) =>
  isWordSeparator(character) || guessed.has(character) || gameOver;

export function wordMaskDescription(word: string, guessed: Set<string>, gameOver: boolean, language: ContentLanguage, revealedPositions?: ReadonlySet<number>): string | undefined {
  const characters = Array.from(word.normalize('NFC'));
  if (!characters.length) return undefined;
  const text = copy[language];
  const positions = characters.map((character, index) => {
    if (!revealedPositions?.has(index) && !wordCharacterVisible(character, guessed, gameOver)) return text.hidden;
    if (character === ' ') return text.space;
    if (character === '-') return text.hyphen;
    if (character === "'" || character === '’') return text.apostrophe;
    if (character === '・') return text.separator;
    return character;
  });
  return `${text.word}: ${positions.join(', ')}`;
}
