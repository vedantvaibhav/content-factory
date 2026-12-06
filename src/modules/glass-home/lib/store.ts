/**
 * What the canvas reads every frame. Mutable on purpose: the scroll handler,
 * the pointer and the loader write it, and nothing re-renders React.
 */
export const glassStore = {
  /** Scroll through the track, in screens. */
  s: 0,
  /** Pointer from the middle of the window, -1..1 each way. */
  pointerX: 0,
  pointerY: 0,
  /** The loader's lens: 0 before it opens, 1 once the room is fully shown. */
  intro: 0,
  /** Set by the scene once its model and pictures are in. */
  ready: false,
  /** The centred card under the pointer (its index), or -1. */
  hover: -1,
};
