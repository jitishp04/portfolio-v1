"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import { profile } from "@/data/profile";
import { cn } from "@/lib/utils";
import { ThemeToggle } from "@/components/theme-toggle";

const nav = [
  { href: "/projects", label: "Work" },
  { href: "/skills", label: "Skills" },
];

export function SiteHeader() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-surface/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between gap-4 px-5 sm:px-8">
        <Link href="/" className="group flex items-center gap-3" aria-label={`${profile.name}, home`}>
          <span
            aria-hidden
            className="grid size-8 place-items-center rounded-full border border-line-strong font-mono text-[0.7rem] font-semibold tracking-tight transition-colors group-hover:bg-ink group-hover:text-surface"
          >
            JP
          </span>
          <span className="hidden text-sm font-semibold tracking-tight sm:block">{profile.shortName}</span>
        </Link>

        <nav aria-label="Main" className="flex items-center gap-1 sm:gap-2">
          {nav.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "label rounded-full px-3 py-2 transition-colors hover:text-ink",
                  active && "text-ink underline decoration-1 underline-offset-[6px]",
                )}
              >
                {item.label}
              </Link>
            );
          })}
          <a
            href={profile.links.cv}
            target="_blank"
            rel="noopener noreferrer"
            className="label ml-1 inline-flex items-center gap-1 rounded-full border border-line-strong px-3 py-2 text-ink! transition-colors hover:bg-ink hover:text-surface!"
          >
            CV
            <ArrowUpRight aria-hidden className="size-3.5" />
            <span className="sr-only">(opens in a new tab)</span>
          </a>
          <ThemeToggle />
        </nav>
      </div>
    </header>
  );
}
