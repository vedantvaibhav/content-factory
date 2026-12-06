import { Geist_Mono, Plus_Jakarta_Sans } from 'next/font/google';
import localFont from 'next/font/local';

/**
 * Plus Jakarta Sans for what the page says (chosen in review), Instrument
 * Sans for small reading lines, Geist Mono for labels. All SIL Open Font
 * License.
 */
export const ghDisplay = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-gh-display',
  display: 'swap',
});

export const ghSans = localFont({
  src: '../fonts/InstrumentSans-latin.woff2',
  variable: '--font-gh-sans',
  display: 'swap',
  weight: '400 700',
});

export const ghMono = Geist_Mono({
  subsets: ['latin'],
  variable: '--font-gh-mono',
  display: 'swap',
});

/** Every face's CSS variable, for the page's root. */
export const ghFontVariables = [ghDisplay, ghSans, ghMono].map((f) => f.variable).join(' ');
