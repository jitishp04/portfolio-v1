"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import type { Project } from "@/data/projects";
import type { SkillGroup } from "@/data/skills";
import { cn } from "@/lib/utils";

type Entry = Pick<Project, "slug" | "title">;

type Props = {
  groups: SkillGroup[];
  projects: Entry[];
  /** The slugs of the projects that use each skill. */
  usage: Record<string, string[]>;
};

/** What the visitor points at: a skill, or a project. */
type Focus = { kind: "skill" | "project"; id: string } | null;

type Wire = { skill: string; slug: string };

/**
 * Skills on the left, projects on the right, and a wire for every use, like the
 * weights between two layers of a network. Pointing at either end lights up its
 * wires, clicking a skill keeps them lit.
 */
export function SkillsMap({ groups, projects, usage }: Props) {
  const [pinned, setPinned] = useState<Focus>(null);
  const [pointed, setPointed] = useState<Focus>(null);
  const focus = pointed ?? pinned;
  const root = useRef<HTMLDivElement>(null);
  const rest = useRef<SVGPathElement>(null);
  const lit = useRef<SVGPathElement>(null);

  const wires = useMemo<Wire[]>(
    () => Object.entries(usage).flatMap(([skill, slugs]) => slugs.map((slug) => ({ skill, slug }))),
    [usage],
  );
  const isLit = (wire: Wire) => focus !== null && (focus.kind === "skill" ? wire.skill : wire.slug) === focus.id;
  const litSkills = new Set(wires.filter(isLit).map((wire) => wire.skill));
  const litProjects = new Set(wires.filter(isLit).map((wire) => wire.slug));
  const litKey = wires.map((wire) => (isLit(wire) ? 1 : 0)).join("");

  // The project list sticks while the skills scroll past it, so the wires are laid again as the page moves.
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const wide = window.matchMedia("(min-width: 64rem)");
    let frame = 0;
    const lay = () => {
      frame = 0;
      if (!wide.matches || !rest.current || !lit.current) return;
      const box = el.getBoundingClientRect();
      if (box.bottom < 0 || box.top > window.innerHeight) return;
      const ends = (attribute: string, side: "left" | "right") =>
        new Map(
          [...el.querySelectorAll<HTMLElement>(`[${attribute}]`)].map((end) => {
            const at = end.getBoundingClientRect();
            return [end.getAttribute(attribute), { x: at[side] - box.left, y: at.top + at.height / 2 - box.top }];
          }),
        );
      const from = ends("data-skill", "right");
      const to = ends("data-project", "left");
      const paths = { rest: "", lit: "" };
      wires.forEach(({ skill, slug }, i) => {
        const a = from.get(skill);
        const b = to.get(slug);
        if (!a || !b) return;
        const bend = Math.max(60, (b.x - a.x) * 0.55);
        const d = `M${a.x.toFixed(1)} ${a.y.toFixed(1)}C${(a.x + bend).toFixed(1)} ${a.y.toFixed(1)} ${(b.x - bend).toFixed(1)} ${b.y.toFixed(1)} ${(b.x - 12).toFixed(1)} ${b.y.toFixed(1)}`;
        paths[litKey[i] === "1" ? "lit" : "rest"] += d;
      });
      rest.current.setAttribute("d", paths.rest);
      lit.current.setAttribute("d", paths.lit);
    };
    const queue = () => {
      frame ||= requestAnimationFrame(lay);
    };
    lay();
    const resized = new ResizeObserver(queue);
    resized.observe(el);
    window.addEventListener("scroll", queue, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      resized.disconnect();
      window.removeEventListener("scroll", queue);
    };
  }, [wires, litKey]);

  const point = (next: Focus) => ({
    onPointerEnter: (event: React.PointerEvent) => event.pointerType === "mouse" && setPointed(next),
    onPointerLeave: () => setPointed(null),
    onFocus: () => setPointed(next),
    onBlur: () => setPointed(null),
  });

  return (
    <div ref={root} className="relative isolate lg:grid lg:grid-cols-12 lg:gap-8">
      <svg aria-hidden className="pointer-events-none absolute inset-0 -z-10 hidden size-full overflow-visible lg:block">
        <path
          ref={rest}
          fill="none"
          stroke="currentColor"
          className={cn("text-ink transition-opacity duration-300", focus ? "opacity-[0.07]" : "opacity-[0.17]")}
        />
        <path ref={lit} fill="none" stroke="currentColor" strokeWidth={1.75} className="text-ink" />
      </svg>

      <div className="lg:col-span-7">
        {groups.map((group) => {
          const picked = pinned?.kind === "skill" && group.skills.includes(pinned.id) ? pinned.id : null;
          return (
            <section key={group.slug} aria-labelledby={`${group.slug}-title`} className="relative py-10 md:py-14">
              <h2 id={`${group.slug}-title`} className="text-2xl font-medium tracking-tight md:text-3xl">
                {group.title}
              </h2>
              <p className="mt-2 max-w-md leading-relaxed text-ink-2">{group.description}</p>
              <ul className="mt-6 flex max-w-2xl flex-wrap gap-2">
                {group.skills.map((skill) => {
                  const uses = usage[skill]?.length ?? 0;
                  if (!uses) {
                    return (
                      <li
                        key={skill}
                        className={cn(
                          "skill border-line bg-surface text-ink-2 transition-colors duration-300",
                          focus && "text-ink-3",
                        )}
                      >
                        {skill}
                      </li>
                    );
                  }
                  const me: Focus = { kind: "skill", id: skill };
                  const isPinned = pinned?.id === skill;
                  return (
                    <li key={skill}>
                      <button
                        type="button"
                        data-skill={skill}
                        aria-pressed={isPinned}
                        onClick={() => setPinned(isPinned ? null : me)}
                        {...point(me)}
                        className={cn(
                          "skill cursor-pointer border-line-strong bg-surface transition duration-300",
                          litSkills.has(skill) && "border-ink bg-ink text-surface",
                          focus && !litSkills.has(skill) && "text-ink-3",
                        )}
                      >
                        {skill}
                        <span className="font-mono text-xs tabular-nums opacity-60">
                          {uses}
                          <span className="sr-only"> {uses === 1 ? "project" : "projects"}</span>
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
              {/* On small screens there is no list beside the skills: say it here. */}
              {picked && (
                <p className="mt-5 leading-relaxed text-ink-2 lg:hidden">
                  {picked} is used in{" "}
                  {usage[picked].map((slug, i, all) => (
                    <span key={slug}>
                      {i > 0 && (i === all.length - 1 ? " and " : ", ")}
                      <Link href={`/projects#${slug}`} className="link text-ink">
                        {projects.find((project) => project.slug === slug)?.title}
                      </Link>
                    </span>
                  ))}
                  .
                </p>
              )}
            </section>
          );
        })}
      </div>

      <div className="hidden lg:col-span-4 lg:col-start-9 lg:block">
        <nav aria-label="Projects by skill" className="sticky top-20 py-14">
          <ul>
            {projects.map((project) => {
              const on = litProjects.has(project.slug);
              return (
                <li key={project.slug}>
                  <Link
                    href={`/projects#${project.slug}`}
                    data-project={project.slug}
                    {...point({ kind: "project", id: project.slug })}
                    className={cn(
                      "group flex items-center justify-between gap-3 py-2.5 text-xl font-medium tracking-tight transition duration-300 xl:text-2xl",
                      focus && !on && "text-ink-3 opacity-50",
                    )}
                  >
                    <span className="flex items-center gap-3">
                      <span
                        aria-hidden
                        className={cn(
                          "-ml-4 size-2 rounded-full border border-ink transition duration-300",
                          on ? "scale-150 bg-ink" : "bg-surface",
                        )}
                      />
                      {project.title}
                    </span>
                    <ArrowUpRight
                      aria-hidden
                      className="size-5 text-ink-3 opacity-0 transition duration-300 group-hover:opacity-100 group-focus-visible:opacity-100"
                    />
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>
    </div>
  );
}
