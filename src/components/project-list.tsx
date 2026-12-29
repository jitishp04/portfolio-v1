"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import type { Project } from "@/data/projects";
import { cn } from "@/lib/utils";

type Entry = Pick<Project, "slug" | "title" | "domain" | "image" | "imagePosition">;

/** Projects as a list of names. A round preview follows the mouse and shows the one it is on. */
export function ProjectList({ projects }: { projects: Entry[] }) {
  const list = useRef<HTMLDivElement>(null);
  const lens = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<string | null>(null);

  useEffect(() => {
    const el = list.current;
    if (!el) return;
    const target = { x: 0, y: 0 };
    const at = { x: 0, y: 0 };
    let frame = 0;
    let inside = false;
    const step = () => {
      at.x += (target.x - at.x) * 0.14;
      at.y += (target.y - at.y) * 0.14;
      if (lens.current) lens.current.style.translate = `${at.x.toFixed(1)}px ${at.y.toFixed(1)}px`;
      frame = Math.hypot(target.x - at.x, target.y - at.y) > 0.2 ? requestAnimationFrame(step) : 0;
    };
    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      const box = el.getBoundingClientRect();
      target.x = event.clientX - box.left;
      target.y = event.clientY - box.top;
      if (!inside) Object.assign(at, target);
      inside = true;
      if (!frame) frame = requestAnimationFrame(step);
    };
    const onLeave = () => {
      inside = false;
      setActive(null);
    };
    el.addEventListener("pointermove", onMove, { passive: true });
    el.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(frame);
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <div ref={list} className="relative">
      <ul>
        {projects.map((project) => (
          <li key={project.slug} data-reveal="rise">
            <Link
              href={`/projects#${project.slug}`}
              onPointerEnter={(event) => event.pointerType === "mouse" && setActive(project.slug)}
              className={cn(
                "group flex flex-wrap items-baseline justify-between gap-x-8 gap-y-1 border-t border-line-strong py-5 transition-opacity duration-300 md:py-6",
                active && active !== project.slug && "opacity-40",
              )}
            >
              <span className="display wide-on-hover text-[clamp(1.5rem,4.2vw,4rem)] font-bold!">{project.title}</span>
              <span className="label flex items-center gap-3">
                {project.domain}
                <ArrowUpRight
                  aria-hidden
                  className="size-5 text-ink-3 transition duration-500 ease-glide group-hover:translate-x-1 group-hover:-translate-y-1 group-hover:text-ink"
                />
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <div ref={lens} aria-hidden className="pointer-events-none absolute top-0 left-0 z-10 hidden pointer-fine:block">
        <div
          className={cn(
            "absolute -top-36 left-10 size-72 overflow-hidden rounded-full bg-surface-2 ring-1 ring-ink transition duration-500 ease-glide",
            !active && "scale-0",
          )}
        >
          {projects.map((project) => (
            <Image
              key={project.slug}
              src={project.image}
              alt=""
              fill
              sizes="32rem"
              className={cn("object-cover transition-opacity duration-300", active !== project.slug && "opacity-0")}
              style={{ objectPosition: project.imagePosition }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
