"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { profile } from "@/data/profile";
import { cn } from "@/lib/utils";
import { ThemeToggle } from "@/components/theme-toggle";
import { GitHubIcon, LinkedInIcon } from "@/components/brand-icons";

// Experience is a home-page section; on phones the bar has no room for it, and it is one scroll away.
const nav = [
  { href: "/#experience", label: "Experience", className: "hidden sm:block" },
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
    <header className="site-header sticky top-0 z-40 bg-surface lg:bg-surface/92 lg:backdrop-blur-md">
      <div className="wrap flex h-16 items-center justify-between gap-2 sm:gap-4">
        <Link href="/" className="group flex items-center gap-3" aria-label={`${profile.name}, home`}>
          <span
            aria-hidden
            className="display grid size-9 place-items-center rounded-full bg-ink text-[0.7rem] tracking-tight! text-surface transition-transform duration-500 ease-glide group-hover:scale-110"
          >
            JP
          </span>
          <span className="hidden font-medium tracking-tight sm:block">{profile.shortName}</span>
        </Link>

        <nav aria-label="Main" className="flex items-center text-[0.9375rem] sm:gap-1">
          {nav.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative px-2.5 py-2.5 leading-5 sm:px-3.5",
                  active ? "text-ink" : "text-ink-2 hover:text-ink",
                  item.className,
                )}
              >
                <span className="roll block">
                  <span data-text={item.label}>{item.label}</span>
                </span>
                <span
                  aria-hidden
                  className={cn(
                    "absolute inset-x-2.5 bottom-1.5 h-px origin-left bg-ink transition-transform duration-500 ease-glide sm:inset-x-3.5",
                    !active && "scale-x-0",
                  )}
                />
              </Link>
            );
          })}
          <span aria-hidden className="mx-2 hidden h-4 w-px bg-line-strong sm:block" />
          {social.map(({ href, label, Icon }) => (
            <a
              key={label}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${label} (opens in a new tab)`}
              className="grid size-10 place-items-center rounded-full text-ink-2 transition-colors hover:bg-surface-2 hover:text-ink"
            >
              <Icon className="size-4.5" />
            </a>
          ))}
          <ThemeToggle />
        </nav>
      </div>
      {/* How far down the page the visitor is. */}
      <span aria-hidden className="absolute inset-x-0 bottom-0 h-px bg-line" />
      <span aria-hidden className="progress absolute inset-x-0 bottom-0 hidden h-px origin-left bg-ink lg:motion-safe:supports-[animation-timeline:scroll()]:block" />
    </header>
  );
}
