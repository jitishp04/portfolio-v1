"use client";

import { useEffect, useMemo, useState } from "react";
import { cn } from "@/lib/utils";

type Entry = { slug: string; title: string };
export type IndexGroup = { title: string; numbered?: boolean; entries: Entry[] };

const topOf = (slug: string) => document.getElementById(slug)?.getBoundingClientRect().top ?? -1;

/**
 * Sticky table of contents for the projects page, one list per group.
 * Highlights the entry in view (scroll-spy) and shows how far through each
 * list the reader is.
 */
export function ProjectIndexNav({ groups }: { groups: IndexGroup[] }) {
  const entries = useMemo(() => groups.flatMap((g) => g.entries), [groups]);
  const [active, setActive] = useState(entries[0]?.slug);

  useEffect(() => {
    const visible = new Set<string>();
    let atEnd = false;

    const pick = () => {
      if (atEnd) {
        // The page can run out of scroll before the last entries reach the reading
        // band, so here the entry that was clicked wins, or else the last one.
        const linked = entries.find((e) => window.location.hash === `#${e.slug}`);
        return linked && topOf(linked.slug) >= 0 ? linked : entries.at(-1);
      }
      // Otherwise the first entry in document order that is in the band wins.
      const inBand = entries.find((e) => visible.has(e.slug));
      if (inBand) return inBand;
      // Above the list, start over. Between two entries, keep the current one.
      return entries[0] && topOf(entries[0].slug) > 0 ? entries[0] : undefined;
    };
    const update = () => {
      const next = pick();
      if (next) setActive(next.slug);
    };

    const observer = new IntersectionObserver(
      (records) => {
        for (const { target, isIntersecting } of records) {
          if (isIntersecting) visible.add(target.id);
          else visible.delete(target.id);
        }
        update();
      },
      // A band across the upper middle of the viewport.
      { rootMargin: "-20% 0px -55% 0px" },
    );
    for (const entry of entries) {
      const el = document.getElementById(entry.slug);
      if (el) observer.observe(el);
    }

    const onScroll = () => {
      const { scrollHeight } = document.documentElement;
      const nowAtEnd = window.scrollY + window.innerHeight >= scrollHeight - 2;
      if (nowAtEnd === atEnd) return;
      atEnd = nowAtEnd;
      update();
    };
    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", onScroll);
    };
  }, [entries]);

  const activeIndex = Math.max(
    0,
    entries.findIndex((e) => e.slug === active),
  );

  return (
    <nav aria-label="On this page" className="sticky top-24 space-y-8">
      {groups.map((group, g) => {
        const before = groups.slice(0, g).reduce((n, { entries }) => n + entries.length, 0);
        const read = Math.min(Math.max(activeIndex + 1 - before, 0), group.entries.length);
        return (
          <div key={group.title}>
            <p className="text-sm font-medium">{group.title}</p>
            <div className="relative mt-4 pl-5">
              <span aria-hidden className="absolute top-0 bottom-0 left-0 w-px bg-line" />
              <span
                aria-hidden
                className="absolute top-0 left-0 w-0.5 bg-ink transition-[height] duration-700 ease-glide"
                style={{ height: `${(read / group.entries.length) * 100}%` }}
              />
              <ol aria-label={group.title}>
                {group.entries.map((entry, i) => {
                  const isActive = entry.slug === active;
                  return (
                    <li key={entry.slug}>
                      <a
                        href={`#${entry.slug}`}
                        onClick={() => setActive(entry.slug)}
                        aria-current={isActive ? "location" : undefined}
                        className={cn(
                          "flex items-baseline gap-3 py-1.5 text-[0.9375rem] transition duration-500 ease-glide hover:text-ink",
                          isActive ? "translate-x-1.5 text-ink" : "text-ink-3",
                        )}
                      >
                        {group.numbered && (
                          <span className="font-mono text-xs tabular-nums">{String(i + 1).padStart(2, "0")}</span>
                        )}
                        <span className={cn(isActive && "font-medium")}>{entry.title}</span>
                      </a>
                    </li>
                  );
                })}
              </ol>
            </div>
          </div>
        );
      })}
    </nav>
  );
}
