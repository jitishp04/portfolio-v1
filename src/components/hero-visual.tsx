"use client";

import dynamic from "next/dynamic";
import { Component, type ReactNode, useSyncExternalStore } from "react";

// three.js is ~600 KB: load it only on screens wide enough to show the figure,
// after the page is interactive, and never on the server.
const HeroScene = dynamic(() => import("./hero-scene"), { ssr: false });

const wideQuery = "(min-width: 768px)";

function useIsWide() {
  return useSyncExternalStore(
    (onChange) => {
      const mql = window.matchMedia(wideQuery);
      mql.addEventListener("change", onChange);
      return () => mql.removeEventListener("change", onChange);
    },
    () => window.matchMedia(wideQuery).matches,
    () => false,
  );
}

/** If WebGL is missing or the context is lost, keep the empty frame. */
class SceneBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

const corners = [
  "top-0 left-0 border-t border-l",
  "top-0 right-0 border-t border-r",
  "bottom-0 left-0 border-b border-l",
  "bottom-0 right-0 border-b border-r",
];

export function HeroVisual() {
  const isWide = useIsWide();

  return (
    <figure aria-hidden className="relative hidden aspect-square w-full md:block">
      {corners.map((c) => (
        <span key={c} className={`absolute size-4 border-ink ${c}`} />
      ))}
      <div className="absolute inset-4 overflow-hidden">
        {isWide && (
          <SceneBoundary>
            <HeroScene />
          </SceneBoundary>
        )}
      </div>
      <figcaption className="label absolute -bottom-8 left-0 flex w-full justify-between">
        <span>Fig. 01</span>
        <span>Rendered live · WebGL</span>
      </figcaption>
    </figure>
  );
}
