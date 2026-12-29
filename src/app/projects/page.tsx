import type { Metadata } from "next";
import { ArrowUpRight } from "lucide-react";
import { coursework, projects, type LinkCollection, type Project } from "@/data/projects";
import { Cover } from "@/components/cover";
import { PageHeader } from "@/components/page-header";
import { ProjectIndexNav, type IndexGroup } from "@/components/project-index-nav";
import { SystemMap } from "@/components/system-map";
import { Words } from "@/components/words";

export const metadata: Metadata = {
  title: "Projects",
  description:
    "Projects in AI agents and machine learning, financial data, distributed and local-first systems, embedded software and full-stack web development.",
};

const repoName = (url: string) => url.replace("https://github.com/", "");

/** A link out, in the row of a project's links. */
function OutLink({ href, note, children }: { href: string; note: string; children: React.ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className="btn [--nudge:0.125rem_-0.125rem]">
      {children}
      <ArrowUpRight aria-hidden className="size-4" />
      <span className="sr-only">({note}, opens in a new tab)</span>
    </a>
  );
}

function ProjectArticle({ project, index }: { project: Project; index: number }) {
  const titleId = `${project.slug}-title`;
  return (
    <article id={project.slug} aria-labelledby={titleId} className="relative scroll-mt-16 py-16 md:py-24">
      <span aria-hidden data-reveal="line" className="absolute inset-x-0 top-0 h-px bg-line-strong" />
      <div className="flex items-start justify-between gap-6">
        <h2 id={titleId} data-reveal="words" className="display text-[clamp(2.25rem,5vw,5rem)]">
          <Words>{project.title}</Words>
        </h2>
        <span aria-hidden className="display pt-[0.3em] text-xl tabular-nums text-ink-3 md:text-2xl">
          {index + 1}
        </span>
      </div>
      <p data-reveal="rise" className="mt-5 max-w-2xl text-xl leading-snug text-ink-2 md:text-2xl">
        {project.summary}
      </p>

      <div data-reveal="open" className="mt-10 md:mt-12">
        <Cover project={project} sizes="(min-width: 1664px) 72rem, (min-width: 1024px) 71vw, 92vw" preload={index === 0}>
          <SystemMap system={project.system} />
        </Cover>
      </div>

      <div className="mt-8 grid gap-8 md:mt-10 md:grid-cols-12">
        <p className="leading-relaxed text-ink-2 md:col-span-7 md:text-lg">{project.description}</p>
        <div className="md:col-span-4 md:col-start-9">
          <p className="label">{project.domain}</p>
          <ul className="mt-4 flex flex-wrap gap-2" aria-label="Built with">
            {project.tags.map((tag) => (
              <li key={tag} className="tag">
                {tag}
              </li>
            ))}
          </ul>
          <div className="mt-8 flex flex-wrap gap-3">
            {project.liveUrl && (
              <OutLink href={project.liveUrl} note={project.title}>
                Open it live
              </OutLink>
            )}
            <OutLink href={project.repoUrl} note={`${repoName(project.repoUrl)} on GitHub`}>
              Source code
            </OutLink>
          </div>
        </div>
      </div>
    </article>
  );
}

const COURSEWORK_TITLE = "Research & coursework";
const COURSEWORK_ID = "research-and-coursework";

const toEntry = ({ slug, title }: { slug: string; title: string }) => ({ slug, title });

const indexGroups: IndexGroup[] = [
  { title: "Projects", numbered: true, entries: projects.map(toEntry) },
  { title: COURSEWORK_TITLE, entries: coursework.map(toEntry) },
];

function CourseworkGroup({ group }: { group: LinkCollection }) {
  const titleId = `${group.slug}-title`;
  return (
    <section
      id={group.slug}
      aria-labelledby={titleId}
      className="mt-14 grid scroll-mt-24 gap-6 md:grid-cols-12 md:gap-8"
    >
      <div className="md:col-span-5">
        <h3 id={titleId} className="text-2xl font-medium tracking-tight md:text-3xl">
          {group.title}
        </h3>
        <p className="mt-3 max-w-xs leading-relaxed text-ink-2">{group.description}</p>
      </div>
      <ul className="border-b border-line-strong md:col-span-7">
        {group.links.map((link) => (
          <li key={link.url}>
            <a
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-center justify-between gap-4 border-t border-line-strong py-4 text-lg"
            >
              <span className="transition-transform duration-500 ease-glide group-hover:translate-x-2">{link.label}</span>
              <ArrowUpRight
                aria-hidden
                className="size-5 shrink-0 text-ink-3 transition duration-500 ease-glide group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-ink"
              />
              <span className="sr-only">(opens in a new tab)</span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default function ProjectsPage() {
  return (
    <>
      <PageHeader title="Projects" count={projects.length}>
        <p>
          AI agents and machine learning, financial data, distributed and local-first systems, web and embedded
          software, plus{" "}
          <a href={`#${COURSEWORK_ID}`} className="link text-ink">
            research and coursework
          </a>{" "}
          from my degree. Look inside any of them to see how it is built.
        </p>
      </PageHeader>

      <div className="wrap lg:grid lg:grid-cols-12 lg:gap-8">
        <aside className="hidden py-24 lg:col-span-3 lg:block">
          <ProjectIndexNav groups={indexGroups} />
        </aside>

        <div className="lg:col-span-9">
          {projects.map((project, i) => (
            <ProjectArticle key={project.slug} project={project} index={i} />
          ))}

          <section
            id={COURSEWORK_ID}
            aria-labelledby={`${COURSEWORK_ID}-title`}
            className="relative scroll-mt-16 py-16 md:py-24"
          >
            <span aria-hidden data-reveal="line" className="absolute inset-x-0 top-0 h-px bg-line-strong" />
            <h2
              id={`${COURSEWORK_ID}-title`}
              data-reveal="words"
              className="display max-w-4xl text-[clamp(2.25rem,5vw,5rem)]"
            >
              <Words>{COURSEWORK_TITLE}</Words>
            </h2>
            {coursework.map((group) => (
              <CourseworkGroup key={group.slug} group={group} />
            ))}
          </section>
        </div>
      </div>
    </>
  );
}
