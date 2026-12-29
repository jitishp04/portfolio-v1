/** The lens that pages and themes open through: a circle growing from where the visitor clicked. */

const EASING = "cubic-bezier(0.7, 0, 0.2, 1)";

export const prefersReducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Where the last click was, in the window. Without one, the lens opens from the middle. */
let origin: { x: number; y: number } | undefined;

/** Remembers a click. One made with the keyboard counts as the middle of its link or button. */
export function rememberClick(event: MouseEvent) {
  if (event.detail > 0) {
    origin = { x: event.clientX, y: event.clientY };
  } else if (event.target instanceof Element) {
    const box = event.target.getBoundingClientRect();
    origin = { x: box.left + box.width / 2, y: box.top + box.height / 2 };
  }
}

/** The clip paths to open a box at `left`, `top` in the window, up to its far corner. */
export function lensFrames(left = 0, top = 0): Keyframe[] {
  const { innerWidth: width, innerHeight: height } = window;
  const { x, y } = origin ?? { x: width / 2, y: height / 2 };
  const radius = Math.hypot(Math.max(x, width - x), Math.max(y, height - y));
  const at = `at ${x - left}px ${y - top}px`;
  return [{ clipPath: `circle(0px ${at})` }, { clipPath: `circle(${radius}px ${at})` }];
}

export const lensTiming: KeyframeAnimationOptions = { duration: 900, easing: EASING };
