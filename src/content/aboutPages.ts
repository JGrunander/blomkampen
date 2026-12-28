import texts from './aboutPages.json';

/** The new "Om spelet" exists in the two finished languages; the others keep the earlier view. */
export type AboutLanguage = 'sv' | 'en';
export type AboutPage = 'game' | 'soundPlay' | 'beginner' | 'sign' | 'settings' | 'teacher';
type Text = { intro: string; steps: [string, string][]; sections: [string, string][] };

export const hasAboutPages = (language: string): language is AboutLanguage => language === 'sv' || language === 'en';
export const aboutPages = texts as unknown as Record<AboutLanguage, Record<AboutPage, Text>>;

const pictures = import.meta.glob<string>('@/assets/om-spelet/*.webp', { eager: true, query: '?url', import: 'default' });
const picture = (name: string) => Object.entries(pictures).find(([path]) => path.endsWith(`/om-${name}.webp`))?.[1];
const pictureName: Record<AboutPage, string> = {
  game: 'game', soundPlay: 'sound', beginner: 'beginner', sign: 'sign', settings: 'settings', teacher: 'teacher',
};
export const stepPicture = (language: AboutLanguage, page: AboutPage, step: number) =>
  picture(`${language}-${pictureName[page]}-${step + 1}`);
export const filmPicture = (language: AboutLanguage, page: AboutPage | 'whole') => picture(`${language}-film-${page === 'whole' ? page : pictureName[page]}`);

export const aboutLabels = {
  sv: {
    title: 'Om spelet', pupils: 'Visa för elever', teachers: 'För pedagoger', film: 'Se filmen', read: 'Läs',
    close: 'Stäng', back: 'Tillbaka', more: 'Mer att läsa', big: 'Visa på storbild', play: 'Prova nu',
    openTeacher: 'Öppna lärarläget', openSettings: 'Till inställningarna', next: 'Nästa steg', previous: 'Förra steget',
    step: 'Steg', of: 'av', filmNote: '', teacherFilm: '1:26',
    whole: ['Så fungerar hela spelet', 'Börja här. En film för elever och lärare', '2:39'],
    pages: {
      game: ['Så spelar du Blomkampen', '7 år och uppåt'], soundPlay: ['Så leker du Språklekar', 'Under 7 år'],
      beginner: ['Blomkampen för nybörjare', 'Ord med tre bokstäver'], sign: ['Teckenspråk', 'Handalfabet och tecken'],
      teacher: ['Glosor och Lärarläget', 'Gör egna glosor och dela med klassen'], settings: ['Inställningar och delning', 'Nivå, kategori, länk och QR-kod'],
    },
  },
  en: {
    title: 'About the game', pupils: 'Show pupils', teachers: 'For teachers', film: 'Watch the film', read: 'Read',
    close: 'Close', back: 'Back', more: 'Read more', big: 'Show on a big screen', play: 'Try it now',
    openTeacher: 'Open teacher mode', openSettings: 'Go to settings', next: 'Next step', previous: 'Previous step',
    step: 'Step', of: 'of', filmNote: 'The film is in Swedish.', teacherFilm: '1:20',
    whole: ['How the whole game works', 'Start here. A film for pupils and teachers', '2:28'],
    pages: {
      game: ['How to play Bloombattle', 'Age 7 and up'], soundPlay: ['How to play Language Play', 'Under 7'],
      beginner: ['Bloombattle for beginners', 'Three-letter words'], sign: ['Swedish Sign Language', 'Alphabet and signs'],
      teacher: ['Word lists and Teacher mode', 'Make your own lists and share them'], settings: ['Settings and sharing', 'Level, topic, link and QR code'],
    },
  },
} satisfies Record<AboutLanguage, { pages: Record<AboutPage, [string, string]> } & Record<string, unknown>>;
