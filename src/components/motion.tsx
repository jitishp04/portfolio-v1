"use client";

import { useEffect } from "react";
import { rememberClick } from "@/lib/lens";

/** Marks what scrolls into view with data-in, which starts its entrance (see globals.css). */
function useReveals() {
  useEffect(() => {
    window.motionReady = true;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const { isIntersecting, boundingClientRect, target } of entries) {
          // What a jump down the page skipped is in place when the visitor scrolls back up.
          if (!isIntersecting && boundingClientRect.top > 0) continue;
          target.setAttribute("data-in", "");
          observer.unobserve(target);
        }
      },
      { rootMargin: "0px 0px -10% 0px" },
    );
    for (const el of document.querySelectorAll("[data-reveal]:not([data-in])")) observer.observe(el);
    return () => observer.disconnect();
  }, []);
}

/** Tells buttons where the pointer enters and leaves them, and the page lens where it was clicked. */
function usePointerOrigins() {
  useEffect(() => {
    const onCross = (event: PointerEvent) => {
      const button = event.target instanceof Element ? event.target.closest<HTMLElement>(".btn") : null;
      if (!button || (event.relatedTarget instanceof Node && button.contains(event.relatedTarget))) return;
      const box = button.getBoundingClientRect();
      button.style.setProperty("--x", `${event.clientX - box.left}px`);
      button.style.setProperty("--y", `${event.clientY - box.top}px`);
    };
    document.addEventListener("pointerover", onCross, { passive: true });
    document.addEventListener("pointerout", onCross, { passive: true });
    document.addEventListener("click", rememberClick, { capture: true, passive: true });
    return () => {
      document.removeEventListener("pointerover", onCross);
      document.removeEventListener("pointerout", onCross);
      document.removeEventListener("click", rememberClick, { capture: true });
    };
  }, []);
}

/** Rendered with every page. */
export function Motion() {
  useReveals();
  usePointerOrigins();
  return null;
}
