/** Pixel icons on the slot machine's reels and ticket: 10 × 10 bitmaps, `#` is a filled pixel. */
export const ICONS = {
  heart: ["..........", ".##....##.", "####..####", "##########", "##########", ".########.", "..######..", "...####...", "....##....", ".........."],
  star: ["....##....", "....##....", "...####...", "##########", ".########.", "..######..", "..######..", ".###..###.", ".##....##.", ".........."],
  bolt: [".....###..", "....###...", "...###....", "..#######.", ".#######..", "....###...", "...###....", "..###.....", ".##.......", ".........."],
} as const;

/** Draw an icon with its top-left at (x, y), each bitmap pixel `scale` canvas pixels square. */
export function drawIcon(ctx: CanvasRenderingContext2D, name: keyof typeof ICONS, x: number, y: number, scale: number, color: string) {
  ctx.fillStyle = color;
  ICONS[name].forEach((row, ry) => {
    for (let rx = 0; rx < row.length; rx++) if (row[rx] === "#") ctx.fillRect(x + rx * scale, y + ry * scale, scale, scale);
  });
}
