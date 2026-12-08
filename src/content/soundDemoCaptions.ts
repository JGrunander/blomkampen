import type { ContentLanguage } from '@/content/validation';

// Captions and draft recording script for the existing six-scene animation.
// Timings follow its real 5-second scene clock; the final scene holds until closed.
// These are not verified audio tracks or subtitles for the original MP4 files.
export const SOUND_DEMO_STEP_MS = 5000;
export const soundDemoCaptions = {
  "sv": [
    "Välj Språklekar.",
    "Välj leken Räkna ord.",
    "Lyssna på meningen.",
    "Meningen är: Snön faller.",
    "Snön. Faller. Det är två ord.",
    "Bra! Välj Nästa för att fortsätta."
  ],
  "en": [
    "Choose Language Play.",
    "Choose Count words.",
    "Listen to the sentence.",
    "The sentence is: Snow falls.",
    "Snow. Falls. That's two words.",
    "Well done! Choose Next to keep playing."
  ],
  "fi": [
    "Valitse Kielileikki.",
    "Valitse Laske sanat.",
    "Kuuntele lause.",
    "Lause on: Lunta sataa.",
    "Lunta. Sataa. Kaksi sanaa.",
    "Hienoa! Jatka valitsemalla Seuraava."
  ],
  "nb": [
    "Velg Språklek.",
    "Velg Tell ord.",
    "Lytt til setningen.",
    "Setningen er: Snøen faller.",
    "Snøen. Faller. Det er to ord.",
    "Bra! Velg Neste for å fortsette."
  ],
  "da": [
    "Vælg Sprogleg.",
    "Vælg Tæl ord.",
    "Lyt til sætningen.",
    "Sætningen er: Sneen falder.",
    "Sneen. Falder. Det er to ord.",
    "Flot! Vælg Næste for at fortsætte."
  ],
  "de": [
    "Wähle Sprachspiel.",
    "Wähle Wörter zählen.",
    "Höre den Satz.",
    "Der Satz lautet: Schnee fällt.",
    "Schnee. Fällt. Das sind zwei Wörter.",
    "Gut gemacht! Wähle Weiter."
  ],
  "fr": [
    "Choisis Jeux de sons.",
    "Choisis Compte les mots.",
    "Écoute la phrase.",
    "La phrase est : Il neige.",
    "Il. Neige. Cela fait deux mots.",
    "Bravo ! Choisis Suivant pour continuer."
  ],
  "es": [
    "Elige Juegos sonoros.",
    "Elige Cuenta palabras.",
    "Escucha la frase.",
    "La frase es: Cae nieve.",
    "Cae. Nieve. Son dos palabras.",
    "¡Muy bien! Elige Siguiente para continuar."
  ],
  "sr": [
    "Изабери Језичке игре.",
    "Изабери Број речи.",
    "Послушај реченицу.",
    "Реченица гласи: Снег пада.",
    "Снег. Пада. То су две речи.",
    "Браво! Изабери Даље."
  ],
  "zh-Hans": [
    "选择语言游戏。",
    "选择数词语。",
    "听一听这个句子。",
    "句子是：太阳升起。",
    "太阳，升起。两个词语。",
    "真棒！选下一题继续玩。"
  ],
  "ja": [
    "ことばあそびをえらぼう。",
    "ことばを数えるあそびをえらぼう。",
    "文を聞こう。",
    "文は「とても寒い」。",
    "とても、寒い。ことばは二つ。",
    "よくできたね！次へ進もう。"
  ],
  "ko": [
    "언어 놀이를 골라요.",
    "단어 세기를 골라요.",
    "문장을 들어요.",
    "문장은 ‘눈이 내려요’예요.",
    "눈이, 내려요. 두 어절이에요.",
    "잘했어요! 다음으로 넘어가요."
  ]
} satisfies Record<ContentLanguage, readonly [string,string,string,string,string,string]>;
