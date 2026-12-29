"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Scan, X } from "lucide-react";
import type { Project } from "@/data/projects";
import { cn } from "@/lib/utils";

type Props = {
  project: Pick<Project, "title" | "image" | "imageAlt" | "imagePosition">;
  sizes: string;
  preload?: boolean;
  /** Where a click on the picture goes. The project's title should link there too. */
  href?: string;
  className?: string;
  /** What is inside: how the project is built. */
  children: React.ReactNode;
};

/**
 * A project's picture that opens up like the robot does. The mouse looks inside
 * through a lens, and the button opens it whole, for touch and keyboards too.
 */
export function Cover({ project, sizes, preload, href, className, children }: Props) {
  const cover = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);

  // The lens trails the pointer a little. It is moved through styles, without rendering again.
  useEffect(() => {
    const el = cover.current;
    if (!el) return;
    const target = { x: 0, y: 0 };
    const at = { x: 0, y: 0 };
    let frame = 0;
    const place = () => {
      el.style.setProperty("--x", `${at.x.toFixed(1)}px`);
      el.style.setProperty("--y", `${at.y.toFixed(1)}px`);
    };
    const step = () => {
      at.x += (target.x - at.x) * 0.2;
      at.y += (target.y - at.y) * 0.2;
      place();
      frame = Math.hypot(target.x - at.x, target.y - at.y) > 0.2 ? requestAnimationFrame(step) : 0;
    };
    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      const box = el.getBoundingClientRect();
      target.x = event.clientX - box.left;
      target.y = event.clientY - box.top;
      if (!el.hasAttribute("data-peek")) {
        Object.assign(at, target);
        place();
        el.setAttribute("data-peek", "");
      }
      if (!frame) frame = requestAnimationFrame(step);
    };
    const onLeave = () => el.removeAttribute("data-peek");
    el.addEventListener("pointermove", onMove, { passive: true });
    el.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(frame);
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  /** Opens from the button, unless a mouse has already placed the lens. */
  const toggle = (event: React.MouseEvent<HTMLButtonElement>) => {
    const el = cover.current;
    if (el && !el.hasAttribute("data-peek")) {
      const box = el.getBoundingClientRect();
      const button = event.currentTarget.getBoundingClientRect();
      el.style.setProperty("--x", `${button.left + button.width / 2 - box.left}px`);
      el.style.setProperty("--y", `${button.top + button.height / 2 - box.top}px`);
    }
    setOpen(!open);
  };

  return (
    <div ref={cover} data-open={open ? "" : undefined} className={cn("cover", className)}>
      <div data-open={open ? "" : undefined} className="cover-screen">
        <Image
          src={project.image}
          alt={project.imageAlt}
          fill
          sizes={sizes}
          preload={preload}
          className="object-cover"
          style={{ objectPosition: project.imagePosition ?? "50% 0%" }}
        />
        <div className="cover-inside">
          <p className="sr-only">How {project.title} is built:</p>
          {children}
        </div>
        <span aria-hidden className="cover-rim" />
        {href && <Link href={href} tabIndex={-1} aria-hidden className="absolute inset-0" />}
      </div>
      <button
        type="button"
        onClick={toggle}
        aria-label={`${open ? "Close" : "See inside"} ${project.title}`}
        className="absolute right-3 bottom-3 flex h-10 items-center gap-2 rounded-full border border-white/25 bg-[#0b0b0b] px-4 text-sm font-medium text-white transition-colors hover:bg-white hover:text-[#0b0b0b] focus-visible:outline-white"
      >
        {open ? <X aria-hidden className="size-4" /> : <Scan aria-hidden className="size-4" />}
        {open ? "Close" : "See inside"}
      </button>
    </div>
  );
}
