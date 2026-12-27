import type { CSSProperties } from 'react';
import LocalFlag from './LocalFlag';

/** Menu-language flag: the plain, flat flag without a pole. */
export default function ClassicFlag({ style, ...props }: { countryCode: string; style?: CSSProperties; className?: string; title?: string }) {
  return <LocalFlag {...props} style={{ ...style, borderRadius: 3, boxShadow: '0 0 0 1px rgb(80 57 82 / .28), 0 1px 2px rgb(80 57 82 / .25)', objectFit: 'cover' }} />;
}
