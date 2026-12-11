/**
 * The scene's sizes, as fractions of the visible height at the middle of the
 * room (so it frames the same on any screen), and the ring the cards ride.
 */
export const CAMERA = { fov: 35, z: 6 } as const;

/**
 * The mark's drawn shape in the brand SVG's units (star and beam together,
 * measured with getBBox): the 3D model is this shape scaled to 1 tall, so the
 * loader's drawing and the sheet's outline are sized from it to sit exactly on
 * the glass.
 */
export const MARK_SHAPE = { cx: 831.53, cy: 124.475, w: 216.34, h: 239.47 } as const;
/** A 600×435 viewBox centred on the shape (the stylesheet's 435 and 239.47/216.34 assume it). */
export const MARK_VIEW_BOX = `${MARK_SHAPE.cx - 300} ${MARK_SHAPE.cy - 217.5} 600 435`;

/** The mark is 1 unit tall in its file; these are its heights on screen. */
export const MARK = { hero: 0.54, title: 0.32, recede: 0.42 } as const;
/**
 * At the title the mark's bottom edge stands this far down the screen, and
 * the line starts a little below it (the stylesheet's .gh-hero padding-top),
 * so the two never overlap whatever the mark's size.
 */
export const TITLE_MARK_BOTTOM = 0.56;

/**
 * Cards: 16:10 loops in a flat row, all the same size on screen, one step
 * apart, the row lifted a little so the caption at the bottom left stays
 * clear of the centred card.
 */
export const CARD = {
  height: 0.42,
  aspect: 1.6,
  /** Centre to centre, as a multiple of the card's width: the next card's edge shows at the side. */
  step: 1.1,
  /** The row's lift, in visible heights. */
  lift: 0.1,
  /** Every card's slight turn: its left edge a little nearer, as the reference has it. */
  yaw: 0.1,
  /** How far the card's edges bend toward the viewer, as a fraction of its width. */
  bend: 0.03,
} as const;
