"use client";

import { useRef, ViewTransition, type ViewTransitionInstance } from "react";
import { lensFrames, lensTiming, prefersReducedMotion } from "@/lib/lens";

/** Opens each new page over the old one from where the visitor clicked. Without support, it just appears. */
export function PageLens({ children }: { children: React.ReactNode }) {
  const page = useRef<HTMLDivElement>(null);

  const open = (instance: ViewTransitionInstance) => {
    if (!page.current || prefersReducedMotion()) return;
    const { left, top } = page.current.getBoundingClientRect();
    const animation = instance.new.animate(lensFrames(left, top), lensTiming);
    return () => animation.cancel();
  };

  return (
    <ViewTransition default="none" enter="page" exit="page" onEnter={open}>
      <div ref={page} className="flex flex-1 flex-col bg-surface">
        {children}
      </div>
    </ViewTransition>
  );
}
