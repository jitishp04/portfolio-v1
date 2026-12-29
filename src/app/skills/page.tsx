import type { Metadata } from "next";
import { PageHeader } from "@/components/page-header";
import { SkillsMap } from "@/components/skills-map";
import { projects } from "@/data/projects";
import { projectsUsing, skillGroups, spokenLanguages } from "@/data/skills";

export const metadata: Metadata = {
  title: "Skills",
  description:
    "Programming languages, AI, ML and data, web and embedded development, cloud and DevOps, each linked to the projects that use it.",
};

export default function SkillsPage() {
  const skills = skillGroups.flatMap((group) => group.skills);
  // Computed at build time: the client component only gets the results.
  const usage = Object.fromEntries(
    skills.map((skill) => [skill, projectsUsing(skill).map(({ slug }) => slug)]).filter(([, slugs]) => slugs.length > 0),
  );

  return (
    <>
      <PageHeader title="Skills" count={skills.length}>
        <p className="hidden lg:block">
          Every line runs from a skill to a project that uses it. Point at either end to follow its lines.
        </p>
        <p className="lg:hidden">The number on a skill is how many projects use it. Tap one to see which.</p>
      </PageHeader>

      <div className="wrap pb-24 md:pb-36">
        <SkillsMap groups={skillGroups} usage={usage} projects={projects.map(({ slug, title }) => ({ slug, title }))} />

        <section aria-labelledby="spoken-title" className="relative mt-16 pt-14 md:mt-24 md:pt-20">
          <span aria-hidden data-reveal="line" className="absolute inset-x-0 top-0 h-px bg-line-strong" />
          <h2 id="spoken-title" className="text-2xl font-medium tracking-tight md:text-3xl">
            Spoken languages
          </h2>
          <ul className="mt-8 grid gap-8 sm:grid-cols-3">
            {spokenLanguages.map((lang) => (
              <li key={lang.name} data-reveal="rise">
                <p className="display text-[clamp(2.25rem,4.4vw,4.5rem)]">{lang.name}</p>
                <p className="mt-3 text-lg text-ink-2">{lang.level}</p>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}
