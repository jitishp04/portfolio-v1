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

/** Ends the opening of a page or theme, if there is one. */
function finishOpening() {
  for (const animation of document.getAnimations()) {
    const { effect } = animation;
    if (effect instanceof KeyframeEffect && effect.pseudoElement?.startsWith("::view-transition")) animation.finish();
  }
}

/**
 * A click never has to wait for a page to open. While it opens the browser shows
 * pictures of it, and clicks fall through to the empty body: those are passed on.
 */
export function clickThrough(event: MouseEvent) {
  // The second click of a double click was meant for the page before.
  if (!event.isTrusted || event.detail > 1) return;
  finishOpening();
  if (event.target !== document.body && event.target !== document.documentElement) return;
  let frames = 30;
  const retry = () => {
    finishOpening();
    const target = document.elementFromPoint(event.clientX, event.clientY)?.closest("a, button");
    if (target) target.dispatchEvent(new MouseEvent("click", event));
    else if (--frames) requestAnimationFrame(retry);
  };
  retry();
}
