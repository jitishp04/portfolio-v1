import type { CSSProperties } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { skillGroups } from "@/data/skills";

const skills = skillGroups.flatMap((group) => group.skills);
const ROWS = 3;

/** Every skill in rows as wide as the page, which pass each other as the page scrolls. */
export function SkillBand() {
  const size = Math.ceil(skills.length / ROWS);
  const rows = Array.from({ length: ROWS }, (_, i) => skills.slice(i * size, (i + 1) * size));
  return (
    <section aria-labelledby="skills-title" className="overflow-clip py-24 md:py-36">
      <div className="wrap flex flex-wrap items-end justify-between gap-6">
        <h2 id="skills-title" data-reveal="rise" className="max-w-2xl text-3xl leading-tight font-medium tracking-tight md:text-5xl">
          {skills.length} skills, wired to the projects that use them.
        </h2>
        <Link href="/skills" className="btn">
          Explore the map
          <ArrowRight aria-hidden className="size-4" />
        </Link>
      </div>
      <div className="mt-12 space-y-3 md:mt-16 md:space-y-5">
        {rows.map((row, i) => (
          <ul
            key={i}
            className="drift flex w-max items-center gap-x-[0.5em] px-[clamp(1.25rem,3.4vw,4rem)] text-[clamp(1.75rem,4.6vw,4.75rem)]"
            style={{ "--from": i % 2 ? "-38%" : "0%", "--to": i % 2 ? "0%" : "-38%" } as CSSProperties}
          >
            {row.map((skill, k) => (
              <li key={skill} className={k % 3 === i % 3 ? "display" : "display text-outline font-bold!"}>
                {skill}
              </li>
            ))}
          </ul>
        ))}
      </div>
    </section>
  );
}
