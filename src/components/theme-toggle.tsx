"use client";

import { flushSync } from "react-dom";
import { Moon, Sun } from "lucide-react";
import { lensFrames, lensTiming, prefersReducedMotion } from "@/lib/lens";
import { setTheme, useTheme, type Theme } from "@/lib/theme";

/** Opens the page in its new theme from the button. Browsers without view transitions just change it. */
function switchTo(theme: Theme) {
  if (!document.startViewTransition || prefersReducedMotion()) return setTheme(theme);
  const root = document.documentElement;
  root.classList.add("switching");
  const transition = document.startViewTransition(() => flushSync(() => setTheme(theme)));
  transition.ready
    .then(() => root.animate(lensFrames(), { ...lensTiming, pseudoElement: "::view-transition-new(root)" }))
    .catch(() => {}); // skipped, by another one for instance: the theme is set all the same
  transition.finished.finally(() => root.classList.remove("switching"));
}

export function ThemeToggle() {
  const theme = useTheme();
  const next = theme === "dark" ? "light" : "dark";

  return (
    <button
      type="button"
      onClick={() => switchTo(next)}
      aria-label={`Switch to ${next} theme`}
      className="grid size-10 place-items-center rounded-full text-ink-2 transition-colors hover:bg-surface-2 hover:text-ink"
    >
      {theme === "dark" ? <Sun aria-hidden className="size-4.5" /> : <Moon aria-hidden className="size-4.5" />}
    </button>
  );
}
