"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

type Entry = { slug: string; title: string };

/**
 * Sticky table of contents for the projects page. Highlights the project in
 * view (scroll-spy) and shows how far through the list the reader is.
 */
export function ProjectIndexNav({ entries }: { entries: Entry[] }) {
  const [active, setActive] = useState(entries[0]?.slug);

  useEffect(() => {
    const visible = new Map<string, number>();
    const observer = new IntersectionObserver(
      (records) => {
        for (const record of records) {
          if (record.isIntersecting) visible.set(record.target.id, record.intersectionRatio);
          else visible.delete(record.target.id);
        }
        // The first article in document order that is in the reading band wins.
        const next = entries.find((e) => visible.has(e.slug));
        if (next) setActive(next.slug);
      },
      // A band across the upper middle of the viewport.
      { rootMargin: "-20% 0px -55% 0px", threshold: [0, 0.25, 0.5, 1] },
    );
    for (const entry of entries) {
      const el = document.getElementById(entry.slug);
      if (el) observer.observe(el);
    }
    return () => observer.disconnect();
  }, [entries]);

  const activeIndex = Math.max(
    0,
    entries.findIndex((e) => e.slug === active),
  );

  return (
    <nav aria-label="Projects on this page" className="sticky top-24">
      <p className="label">Index</p>
      <div className="relative mt-6 pl-5">
        <span aria-hidden className="absolute top-0 bottom-0 left-0 w-px bg-line" />
        <span
          aria-hidden
          className="absolute top-0 left-0 w-px bg-ink transition-[height] duration-500 ease-out"
          style={{ height: `${((activeIndex + 1) / entries.length) * 100}%` }}
        />
        <ol className="space-y-1">
          {entries.map((entry, i) => {
            const isActive = entry.slug === active;
            return (
              <li key={entry.slug}>
                <a
                  href={`#${entry.slug}`}
                  aria-current={isActive ? "location" : undefined}
                  className={cn(
                    "flex items-baseline gap-3 py-1.5 text-sm transition-colors hover:text-ink",
                    isActive ? "text-ink" : "text-ink-3",
                  )}
                >
                  <span className="font-mono text-xs tabular-nums">{String(i + 1).padStart(2, "0")}</span>
                  <span className={cn(isActive && "font-medium")}>{entry.title}</span>
                </a>
              </li>
            );
          })}
        </ol>
      </div>
    </nav>
  );
}
