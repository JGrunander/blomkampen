import { gameText } from '@/content/gameLocale';
import { useSystemReducedMotion } from '@/hooks/useSystemReducedMotion';
import { motion } from 'framer-motion';
import type { KeyboardLayout } from './Keyboard';
import type { Language } from './LanguageSelector';
import './KeyboardLayoutToggle.css';

interface KeyboardLayoutToggleProps {
  language: Language;
  layout: KeyboardLayout;
  onToggle: () => void;
  sizeClass?: string;
}

export default function KeyboardLayoutToggle({
  language, layout, onToggle, sizeClass = '',
}: KeyboardLayoutToggleProps) {
  const reduceMotion = useSystemReducedMotion();
  const kbLabel = gameText(language, "Tangentbord", "Keyboard", "Тастатура");
  const abcLabel = language === 'sr' ? 'АБВГ' : 'ABCD';
  const isAlphabetical = layout === 'alphabetical';

  // Approved reference: no ornamental keycap border. The QWERTY choice
  // uses a simple purple keyboard pictogram and a fine divider.
  // Both labels remain readable and the entire pill is one accessible button.
  const layoutLabels = (
    <>
      <span aria-hidden="true"
        className={`keyboard-layout-switch__abc ${isAlphabetical ? 'is-selected' : ''}`}>
        {abcLabel}
      </span>
      <span aria-hidden="true" className="keyboard-layout-switch__arrows">
        <svg viewBox="0 0 36 24" fill="none" focusable="false">
          <path d="M4 12H32 M4 12L11 5 M4 12L11 19 M32 12L25 5 M32 12L25 19"
            stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
      <span aria-hidden="true"
        className={`keyboard-layout-switch__keyboard ${!isAlphabetical ? 'is-selected' : ''}`}>
        <svg className="keyboard-layout-switch__icon" viewBox="0 0 38 32" fill="none" focusable="false">
          <rect x="2.5" y="2.5" width="33" height="27" rx="4.5"
            stroke="currentColor" strokeWidth="2.7"/>
          <g fill="currentColor">
            <rect x="7" y="8" width="4.5" height="4" rx="1"/>
            <rect x="14" y="8" width="4.5" height="4" rx="1"/>
            <rect x="21" y="8" width="4.5" height="4" rx="1"/>
            <rect x="28" y="8" width="3" height="4" rx="1"/>
            <rect x="7" y="15" width="4.5" height="4" rx="1"/>
            <rect x="14" y="15" width="4.5" height="4" rx="1"/>
            <rect x="21" y="15" width="4.5" height="4" rx="1"/>
            <rect x="28" y="15" width="3" height="4" rx="1"/>
            <rect x="10" y="22.5" width="20" height="3" rx="1.5"/>
          </g>
        </svg>
        <span className="keyboard-layout-switch__separator"/>
        <span className="keyboard-layout-switch__word">{kbLabel}</span>
      </span>
    </>
  );

  return (
    <motion.button
      type="button"
      onClick={onToggle}
      aria-label={`${abcLabel} ↔ ${kbLabel}`}
      aria-pressed={!isAlphabetical}
      data-keyboard-layout={layout}
      className={`keyboard-layout-switch ${sizeClass}`}
      whileTap={reduceMotion ? undefined : { scale: 0.985 }}>
      <span className="keyboard-layout-switch__inner">
        {layoutLabels}
      </span>
    </motion.button>
  );
}
