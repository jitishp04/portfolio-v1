"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { profile } from "@/data/profile";
import { cn } from "@/lib/utils";
import { ThemeToggle } from "@/components/theme-toggle";
import { GitHubIcon, LinkedInIcon } from "@/components/brand-icons";

// Experience is a home-page section; on phones the bar has no room for it, and it is one scroll away.
const nav = [
  { href: "/#experience", label: "Experience", className: "hidden sm:inline" },
  { href: "/projects", label: "Projects" },
  { href: "/skills", label: "Skills" },
];

const social = [
  { href: profile.links.github, label: "GitHub", Icon: GitHubIcon },
  { href: profile.links.linkedin, label: "LinkedIn", Icon: LinkedInIcon },
];

export function SiteHeader() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-surface/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between gap-2 px-5 sm:gap-4 sm:px-8">
        <Link href="/" className="group flex items-center gap-3" aria-label={`${profile.name}, home`}>
          <span
            aria-hidden
            className="grid size-8 place-items-center rounded-full border border-line-strong font-mono text-[0.7rem] font-semibold tracking-tight transition-colors group-hover:bg-ink group-hover:text-surface"
          >
            JP
          </span>
          <span className="hidden text-sm font-semibold tracking-tight sm:block">{profile.shortName}</span>
        </Link>

        <nav aria-label="Main" className="flex items-center sm:gap-2">
          {nav.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "label rounded-full px-2 py-2 transition-colors hover:text-ink sm:px-3",
                  active && "text-ink underline decoration-1 underline-offset-[6px]",
                  item.className,
                )}
              >
                {item.label}
              </Link>
            );
          })}
          <span aria-hidden className="mx-1 hidden h-4 w-px bg-line-strong sm:block" />
          {social.map(({ href, label, Icon }) => (
            <a
              key={label}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${label} (opens in a new tab)`}
              className="grid size-9 place-items-center rounded-full text-ink-2 transition-colors hover:bg-surface-2 hover:text-ink"
            >
              <Icon className="size-4" />
            </a>
          ))}
          <ThemeToggle />
        </nav>
      </div>
    </header>
  );
}
