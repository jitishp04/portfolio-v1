"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowUpRight } from "lucide-react";
import type { Project } from "@/data/projects";
import type { SkillGroup } from "@/data/skills";
import { cn } from "@/lib/utils";

export type SkillUsage = Record<string, Pick<Project, "slug" | "title">[]>;

type Props = {
  groups: SkillGroup[];
  usage: SkillUsage;
  projects: Pick<Project, "slug" | "title">[];
  /** Tags ranked by how many projects use them. */
  topTags: { tag: string; count: number }[];
};

/**
 * Skills grouped by area. Each skill that a project uses is a toggle: hovering
 * or focusing it previews, clicking pins it, and the side panel shows which
 * projects it was used in.
 */
export function SkillsExplorer({ groups, usage, projects, topTags }: Props) {
  const [pinned, setPinned] = useState<string | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const active = preview ?? pinned;
  const usedIn = active ? (usage[active] ?? []) : [];
  const maxCount = topTags[0]?.count ?? 1;

  return (
    <div className="lg:grid lg:grid-cols-12 lg:gap-12">
      <div className="lg:col-span-8">
        {groups.map((group, gi) => {
          const groupActive = active && group.skills.includes(active) ? active : null;
          return (
            <section
              key={group.slug}
              aria-labelledby={`${group.slug}-title`}
              className="reveal grid gap-6 border-b border-line py-12 md:grid-cols-8"
            >
              <div className="md:col-span-3">
                <p className="label">{String(gi + 1).padStart(2, "0")}</p>
                <h2 id={`${group.slug}-title`} className="mt-3 text-xl font-semibold tracking-tight">
                  {group.title}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-ink-3">{group.description}</p>
              </div>
              <div className="md:col-span-5">
                <ul className="flex flex-wrap gap-2" onMouseLeave={() => setPreview(null)}>
                  {group.skills.map((skill) => {
                    const count = usage[skill]?.length ?? 0;
                    if (count === 0) {
                      return (
                        <li key={skill} className="chip px-3 py-1.5 text-sm">
                          {skill}
                        </li>
                      );
                    }
                    const isActive = active === skill;
                    return (
                      <li key={skill}>
                        <button
                          type="button"
                          aria-pressed={pinned === skill}
                          onClick={() => setPinned(pinned === skill ? null : skill)}
                          onMouseEnter={() => setPreview(skill)}
                          onFocus={() => setPreview(skill)}
                          onBlur={() => setPreview(null)}
                          className={cn(
                            "chip cursor-pointer gap-2 px-3 py-1.5 text-sm transition-colors",
                            isActive
                              ? "border-ink bg-ink text-surface"
                              : "border-line-strong text-ink hover:border-ink",
                          )}
                        >
                          {skill}
                          <span
                            className={cn("tabular-nums text-[0.7rem]", isActive ? "text-surface/70" : "text-ink-3")}
                          >
                            {count}
                            <span className="sr-only"> {count === 1 ? "project" : "projects"}</span>
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
                {/* On small screens the side panel is not visible: say it inline. */}
                {groupActive && (
                  <p className="mt-4 text-sm text-ink-2 lg:hidden">
                    <span className="label mr-2">Used in</span>
                    {(usage[groupActive] ?? []).map((p, i, arr) => (
                      <span key={p.slug}>
                        <Link href={`/projects#${p.slug}`} className="underline underline-offset-4">
                          {p.title}
                        </Link>
                        {i < arr.length - 1 ? ", " : ""}
                      </span>
                    ))}
                  </p>
                )}
              </div>
            </section>
          );
        })}
      </div>

      <aside className="hidden lg:col-span-4 lg:block">
        <div className="sticky top-24 py-12" aria-live="polite">
          {active ? (
            <div>
              <p className="label">Where I used it</p>
              <p className="mt-3 text-2xl font-semibold tracking-tight">{active}</p>
              <p className="mt-1 text-sm text-ink-3">
                {usedIn.length} of {projects.length} projects
              </p>
              <ul className="mt-6 border-t border-line">
                {projects.map((project) => {
                  const used = usedIn.some((p) => p.slug === project.slug);
                  return (
                    <li key={project.slug} className="border-b border-line">
                      <Link
                        href={`/projects#${project.slug}`}
                        tabIndex={used ? 0 : -1}
                        aria-hidden={!used}
                        className={cn(
                          "group flex items-center justify-between gap-3 py-3 text-sm transition-colors",
                          used ? "text-ink" : "pointer-events-none text-ink-3/50",
                        )}
                      >
                        <span className="flex items-center gap-3">
                          <span
                            aria-hidden
                            className={cn("size-1.5 rounded-full", used ? "bg-ink" : "bg-line-strong")}
                          />
                          {project.title}
                        </span>
                        {used && <ArrowUpRight aria-hidden className="size-4 text-ink-3 group-hover:text-ink" />}
                      </Link>
                    </li>
                  );
                })}
              </ul>
              {pinned && (
                <button
                  type="button"
                  onClick={() => setPinned(null)}
                  className="label mt-6 underline underline-offset-4 hover:text-ink"
                >
                  Clear selection
                </button>
              )}
            </div>
          ) : (
            <div>
              <p className="label">Most used across projects</p>
              <p className="mt-3 text-sm leading-relaxed text-ink-3">
                Pick a skill to see the projects behind it. The number on each skill counts the projects that use it.
              </p>
              <ol className="mt-6 space-y-3">
                {topTags.map(({ tag, count }) => (
                  <li key={tag} className="grid grid-cols-[7.5rem_1fr_1.5rem] items-center gap-3 text-sm">
                    <span className="truncate text-ink-2">{tag}</span>
                    <span aria-hidden className="h-1.5 rounded-full bg-surface-2">
                      <span
                        className="block h-full rounded-full bg-ink"
                        style={{ width: `${(count / maxCount) * 100}%` }}
                      />
                    </span>
                    <span className="text-right font-mono text-xs tabular-nums text-ink-3">
                      {count}
                      <span className="sr-only"> projects</span>
                    </span>
                  </li>
                ))}
              </ol>
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}
