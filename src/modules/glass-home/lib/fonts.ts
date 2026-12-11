import { Geist_Mono, Instrument_Serif, Plus_Jakarta_Sans } from 'next/font/google';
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

/**
 * The hero's verbs alone, in Instrument Serif italic, set into a line of
 * Instrument Sans at a regular weight (the way Bending Spoons sets its hero).
 */
export const ghHeroSerif = Instrument_Serif({
  subsets: ['latin'],
  weight: '400',
  style: 'italic',
  variable: '--font-gh-hero-serif',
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
export const ghFontVariables = [ghDisplay, ghHeroSerif, ghSans, ghMono].map((f) => f.variable).join(' ');
