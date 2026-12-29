/**
 * Runs in <head>: .js lets the styles hide what motion.tsx will bring in.
 * If that script never starts, everything is shown after a few seconds.
 */
export const motionInitScript = `(function(c){c.add("js");setTimeout(function(){window.motionReady||c.remove("js")},4000)})(document.documentElement.classList)`;

declare global {
  interface Window {
    motionReady?: boolean;
  }
}
