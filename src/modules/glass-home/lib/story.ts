import type { DotScene } from './storyDots';

/**
 * What comes up around each paragraph of the story:
 *   drafts:  both sides filled with drafts for one brief, all slop; a scroll
 *            on, the good one turns up among them as "taste" is circled.
 *   acquire: the studios' logos as letter stickers, cut to their shape; some
 *            flat, some with a corner peeling, never the same corner twice
 *            in a row. Stuck down, they don't move.
 *   memory:  dot art, the Warehouse: folders drawn in dots each side, named.
 *   models:  both sides filled with the models Sloosh runs, on tiles.
 *   harness: dot art, the models' clusters wired into the text.
 *   human:   nothing; the whole line is highlighted.
 *
 * Floating pieces: x and y place a piece from the middle of the screen, as a
 * share of half its width and height (-1 the left or top edge, 1 the right
 * or bottom); h is its height in screen heights; r its tilt in degrees.
 * Grid pieces are laid out by Story.tsx on the paper's dot grid, filling the
 * room either side of the text, nearest the text first.
 */

const MODELS = '/images/glass-home/story/models';
const DRAFTS = '/images/glass-home/story/drafts';
const STICKERS = '/images/glass-home/story/stickers';

/** A piece on the grid: a draft, or a model's tile. */
export interface GridItem {
  /** A picture; none for a model's tile with a monogram. */
  src?: string;
  /** A model's mark on a tile, with its name. */
  label?: string;
  /** The picture that turns up in this one's place on the reveal (the good draft). */
  reveal?: string;
}

/** A studio's logo as a sticker, placed by hand. */
export interface Sticker {
  src: string;
  /** Width over height. */
  aspect: number;
  x: number;
  y: number;
  h: number;
  r: number;
  /** Where it goes on a phone. */
  phone: [number, number];
}

export interface StoryGrid {
  /** Width over height of a cell. */
  aspect: number;
  /** Cell pitch to try first, in px (a multiple of the paper's 28). */
  pitch: number;
  /**
   * repeat: every cell filled, from a pool of items.
   * once: each item once, the pitch shrunk until they all fit.
   */
  fill: 'repeat' | 'once';
}

/** A scene is laid on the grid, or is stickers (or nothing) placed by hand. */
export type StoryScene =
  | { dots?: DotScene; grid: StoryGrid; items: GridItem[] }
  | { dots?: DotScene; grid?: undefined; items: Sticker[] };

/**
 * A studio's sticker, made in Sloosh from its logo and cut out of its green
 * screen (scripts/glass-home/cut_stickers.py): w and h its size in px as
 * written, at three times the size it shows on a 900 px tall screen.
 */
const sticker = (
  name: string,
  w: number,
  h: number,
  x: number,
  y: number,
  r: number,
  phone: [number, number]
): Sticker => ({
  src: `${STICKERS}/${name}.webp`,
  aspect: w / h,
  x,
  y,
  h: h / 3 / 900,
  r,
  phone,
});

/** Slop for one brief, made with Sloosh: six kinds of bad AI ad, a few takes each. */
const SLOP = [
  'galaxy-1', 'bland-1', 'luxury-1', 'template-1', 'glitter-1', 'banner-1', 'galaxy-2', 'bland-2',
  'luxury-2', 'template-2', 'glitter-2', 'banner-2', 'galaxy-3', 'luxury-3', 'template-3', 'glitter-3',
  'banner-3', 'bland-4', 'galaxy-4', 'luxury-4', 'template-4', 'glitter-4', 'banner-4',
].map((f) => `${DRAFTS}/slop-${f}.webp`);
/** Cells enough for the widest screens; those past the room are left out. */
const DRAFT_POOL = 120;

/**
 * The models Sloosh runs, as its models page lists them (sloosh.ai/models,
 * December 2026), by their makers' marks (LobeHub's icon set, MIT). Magi has
 * no mark there: its tile shows a monogram.
 */
const MODEL_MARKS: [string | null, string][] = [
  ['openai', 'GPT Image 2.6'], ['gemini-color', 'Nano Banana Pro'], ['bytedance-color', 'Seedream 5.5'],
  ['kling-color', 'Kling 4.0'], ['flux', 'FLUX 3'], ['bytedance-color', 'Seedance 2.5'],
  ['minimax-color', 'MiniMax H3'], ['alibaba-color', 'Wan 3'], ['gemini-color', 'Nano Banana 2.1'],
  ['meta-color', 'Meta Muse'], ['gemini-color', 'Gemini Omni'], ['grok', 'Grok Imagine'],
  ['ideogram', 'Ideogram 4.5'], ['luma-color', 'Ray 3.2'], ['elevenlabs', 'ElevenLabs v4'],
  ['krea', 'Krea 3'], ['kling-color', 'Kling V3 Omni'], ['google-color', 'Lyria 3.5'],
  ['qwen-color', 'Qwen Image 3'], ['luma-color', 'Uni-1'], ['fishaudio', 'Fish Audio S2.1'],
  ['recraft', 'Recraft V4.1'], ['alibaba-color', 'Happy Horse'], ['elevenlabs', 'Eleven Music'],
  ['sensenova-color', 'SenseNova U1'], [null, 'Magi-2'], ['minimax-color', 'MiniMax Speech'],
  ['prunaai-color', 'P-Video 2 Pro'], ['kling-color', 'Kling Image 4'], ['gemini-color', 'Gemini TTS'],
  ['elevenlabs', 'ElevenLabs Dubbing'], ['minimax-color', 'MiniMax H3 Image'],
];

/** By the story's paragraph ids (content.story.parts). */
export const STORY_SCENES: Record<string, StoryScene> = {
  // A thousand drafts, filling the page: all slop, until the one that's right turns up.
  drafts: {
    grid: { aspect: 4 / 5, pitch: 112, fill: 'repeat' },
    items: Array.from({ length: DRAFT_POOL }, (_, i) => ({
      src: SLOP[(i * 7) % SLOP.length],
      reveal: i === 0 ? `${DRAFTS}/good.webp` : undefined,
    })),
  },
  // The studios ShopOS has brought in: their logos as stickers, a column each side.
  acquire: {
    items: [
      // On a phone: three above the text, four below, two to a row.
      sticker('herdunherd', 873, 247, -0.62, -0.6, -4, [-0.42, -0.74]),
      sticker('content-factory', 615, 351, -0.7, -0.18, 5, [-0.5, -0.46]),
      sticker('crafeed', 996, 217, -0.66, 0.22, -3, [-0.42, 0.44]),
      sticker('sloosh', 665, 325, -0.7, 0.62, 6, [-0.5, 0.72]),
      sticker('4lunches', 1003, 215, 0.64, -0.56, 4, [0.44, -0.6]),
      sticker('ktlg', 746, 290, 0.7, -0.04, -5, [0.5, 0.4]),
      sticker('jammie', 794, 272, 0.62, 0.48, 3, [0.44, 0.68]),
    ],
  },
  memory: { dots: 'memory', items: [] },
  // Every model Sloosh runs: their marks on tiles, filling the page.
  models: {
    grid: { aspect: 1, pitch: 140, fill: 'once' },
    items: MODEL_MARKS.map(([file, name]) => ({ src: file ? `${MODELS}/${file}.svg` : undefined, label: name })),
  },
  harness: { dots: 'harness', items: [] },
  human: { items: [] },
};
