// While something is dragged in the sidebar tree, the tree scrolls along when the pointer reaches its upper or lower
// edge (owner find 08.12.): browsers do this on their own only here and there.

/** Height of the edge that scrolls, at most a quarter of the visible tree. */
const EDGE = 56;
/** Pixels per second: at the inner border of the edge, and at (or beyond) the end of the tree. */
const SLOW = 120;
const FAST = 1100;
/** Without a dragover for this long the drag is over, even if no dragend came (the dragged row may be gone by then). */
const SILENCE = 1500;

/** Scroll speed in px/s for a pointer at `y` (negative = up); 0 away from the edges. Beyond the tree counts as its end. */
export function dragScrollSpeed(y: number, top: number, bottom: number): number {
  const edge = Math.min(EDGE, (bottom - top) / 4);
  if (edge <= 0) return 0;
  const up = top + edge - y;
  const down = y - (bottom - edge);
  const speed = (depth: number) => SLOW + (FAST - SLOW) * Math.min(1, depth / edge) ** 2;
  if (up > 0) return -speed(up);
  if (down > 0) return speed(down);
  return 0;
}

let stopLast: (() => void) | undefined;

/** Call at dragstart with the dragged row; ends by itself with the drag. */
export function scrollWhileDragging(row: HTMLElement) {
  stopLast?.();
  const box = row.closest<HTMLElement>('[data-tree-scroll]');
  if (!box) return;
  let speed = 0;
  let frame = 0;
  let before = 0;
  let heard = 0;
  // Part of a pixel not scrolled yet: scrollTop may only take whole ones.
  let rest = 0;

  const step = (now: number) => {
    frame = 0;
    if (!speed || performance.now() - heard > SILENCE) return;
    // A stalled tab must not jump.
    rest += (speed * Math.min(now - before, 50)) / 1000;
    before = now;
    const px = Math.trunc(rest);
    rest -= px;
    if (px) box.scrollTop += px;
    frame = requestAnimationFrame(step);
  };
  const over = (e: DragEvent) => {
    heard = performance.now();
    const r = box.getBoundingClientRect();
    // Only over the sidebar itself – above and below the tree too, but not over the page next to it.
    speed = e.clientX >= r.left && e.clientX <= r.right ? dragScrollSpeed(e.clientY, r.top, r.bottom) : 0;
    if (!speed || frame) return;
    rest = 0;
    before = performance.now();
    frame = requestAnimationFrame(step);
  };
  const stop = () => {
    cancelAnimationFrame(frame);
    speed = 0;
    window.removeEventListener('dragover', over, true);
    window.removeEventListener('dragend', stop, true);
    window.removeEventListener('drop', stop, true);
    if (stopLast === stop) stopLast = undefined;
  };
  window.addEventListener('dragover', over, true);
  window.addEventListener('dragend', stop, true);
  window.addEventListener('drop', stop, true);
  stopLast = stop;
}
