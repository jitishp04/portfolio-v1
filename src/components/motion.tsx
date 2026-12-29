"use client";

import { useEffect } from "react";
import { clickThrough, rememberClick } from "@/lib/lens";

/** Rendered with every page. Marks what scrolls into view with data-in, which starts its entrance (see globals.css). */
export function Motion() {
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
  return null;
}

/**
 * Tells buttons where the pointer enters and leaves them, and the page lens where
 * and when it was clicked. Rendered once, in the layout: listeners that come with
 * a page are replaced during the first click on it, and miss that one.
 */
export function Pointer() {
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
    document.addEventListener("click", clickThrough, { passive: true });
    return () => {
      document.removeEventListener("pointerover", onCross);
      document.removeEventListener("pointerout", onCross);
      document.removeEventListener("click", rememberClick, { capture: true });
      document.removeEventListener("click", clickThrough);
    };
  }, []);
  return null;
}
