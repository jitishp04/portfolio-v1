import type { Metadata } from "next";
import { PageHeader } from "@/components/page-header";
import { SkillsExplorer, type SkillUsage } from "@/components/skills-explorer";
import { projects } from "@/data/projects";
import { projectsUsing, skillGroups, spokenLanguages } from "@/data/skills";

export const metadata: Metadata = {
  title: "Skills",
  description:
    "Programming languages, AI and data science, web and embedded development, cloud and DevOps, each linked to the projects that use it.",
};

export default function SkillsPage() {
  // Computed at build time: the client component only gets the results.
  const usage: SkillUsage = {};
  for (const skill of skillGroups.flatMap((g) => g.skills)) {
    usage[skill] = projectsUsing(skill).map(({ slug, title }) => ({ slug, title }));
  }

  const tagCounts = new Map<string, number>();
  for (const tag of projects.flatMap((p) => p.tags)) tagCounts.set(tag, (tagCounts.get(tag) ?? 0) + 1);
  const topTags = [...tagCounts]
    .map(([tag, count]) => ({ tag, count }))
    .sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag))
    .slice(0, 8);

  const skillCount = skillGroups.reduce((n, g) => n + g.skills.length, 0);

  return (
    <>
      <PageHeader eyebrow="Toolkit" title="Skills">
        <p>
          {skillCount} skills across {skillGroups.length} areas. Every skill with a number was used in a project: pick
          one to see where.
        </p>
      </PageHeader>

      <div className="mx-auto w-full max-w-7xl px-5 sm:px-8">
        <SkillsExplorer
          groups={skillGroups}
          usage={usage}
          projects={projects.map(({ slug, title }) => ({ slug, title }))}
          topTags={topTags}
        />

        <section aria-labelledby="spoken-title" className="grid gap-6 py-12 md:grid-cols-12">
          <div className="md:col-span-3">
            <p className="label">Also</p>
            <h2 id="spoken-title" className="mt-3 text-xl font-semibold tracking-tight">
              Spoken languages
            </h2>
          </div>
          <ul className="grid grid-cols-3 gap-px overflow-hidden rounded-md border border-line bg-line md:col-span-9 lg:col-span-6">
            {spokenLanguages.map((lang) => (
              <li key={lang.name} className="bg-surface p-4">
                <p className="font-semibold tracking-tight">{lang.name}</p>
                <p className="label mt-1">{lang.level}</p>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}
