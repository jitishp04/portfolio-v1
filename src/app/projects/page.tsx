import type { Metadata } from "next";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { archive, projects, type Project } from "@/data/projects";
import { PageHeader } from "@/components/page-header";
import { ProjectIndexNav } from "@/components/project-index-nav";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Projects",
  description:
    "Projects in AI agents and machine learning, financial data, distributed and local-first systems, embedded software and full-stack web development.",
};

const repoName = (url: string) => url.replace("https://github.com/", "");

function ProjectArticle({ project, index, total }: { project: Project; index: number; total: number }) {
  const titleId = `${project.slug}-title`;
  return (
    <article id={project.slug} aria-labelledby={titleId} className="border-b border-line py-16 md:py-20">
      <div className="flex items-baseline justify-between gap-4">
        <p className="label">
          <span className="text-ink">{String(index + 1).padStart(2, "0")}</span> / {String(total).padStart(2, "0")}
        </p>
        <p className="label text-right">{project.domain}</p>
      </div>

      <h2 id={titleId} className="mt-5 text-4xl font-semibold tracking-tight md:text-5xl">
        {project.title}
      </h2>
      <p className="mt-4 max-w-2xl text-lg text-ink-2">{project.summary}</p>

      <div className="reveal relative mt-10 aspect-[16/9] overflow-hidden rounded-md border border-line bg-surface-2">
        <Image
          src={project.image}
          alt={project.imageAlt}
          fill
          sizes="(min-width: 1280px) 900px, (min-width: 1024px) 70vw, 100vw"
          preload={index === 0}
          className={cn(project.imageFit === "contain" ? "object-contain p-4" : "object-cover object-top")}
        />
      </div>

      <div className="mt-10 grid gap-10 md:grid-cols-12">
        <p className="leading-relaxed text-ink-2 md:col-span-7 md:text-lg">{project.description}</p>
        <dl className="space-y-8 md:col-span-5">
          <div>
            <dt className="label">Stack</dt>
            <dd className="mt-3">
              <ul className="flex flex-wrap gap-2">
                {project.tags.map((tag) => (
                  <li key={tag} className="chip">
                    {tag}
                  </li>
                ))}
              </ul>
            </dd>
          </div>
          {project.liveUrl && (
            <div>
              <dt className="label">Live</dt>
              <dd className="mt-3">
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group text-sm underline decoration-line-strong underline-offset-4 transition-colors hover:decoration-ink"
                >
                  Open the live app
                  <ArrowUpRight
                    aria-hidden
                    className="ml-1 inline size-4 align-text-bottom text-ink-3 transition-colors group-hover:text-ink"
                  />
                  <span className="sr-only">(opens in a new tab)</span>
                </a>
              </dd>
            </div>
          )}
          <div>
            <dt className="label">Source</dt>
            <dd className="mt-3">
              <a
                href={project.repoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group font-mono text-sm [overflow-wrap:anywhere] underline decoration-line-strong underline-offset-4 transition-colors hover:decoration-ink"
              >
                {repoName(project.repoUrl)}
                <ArrowUpRight
                  aria-hidden
                  className="ml-1 inline size-4 align-text-bottom text-ink-3 transition-colors group-hover:text-ink"
                />
                <span className="sr-only">(GitHub, opens in a new tab)</span>
              </a>
            </dd>
          </div>
        </dl>
      </div>
    </article>
  );
}

export default function ProjectsPage() {
  const entries = projects.map(({ slug, title }) => ({ slug, title }));

  return (
    <>
      <PageHeader eyebrow="Work" title="Projects">
        <p>
          {projects.length} projects across AI agents and machine learning, financial data, distributed and local-first
          systems, web and embedded software, plus research and coursework at the end.
        </p>
      </PageHeader>

      <div className="mx-auto w-full max-w-7xl px-5 sm:px-8 lg:grid lg:grid-cols-12 lg:gap-12">
        <aside className="hidden py-20 lg:col-span-3 lg:block">
          <ProjectIndexNav entries={entries} />
        </aside>

        <div className="lg:col-span-9">
          {projects.map((project, i) => (
            <ProjectArticle key={project.slug} project={project} index={i} total={projects.length} />
          ))}

          <section id="archive" aria-labelledby="archive-title" className="py-16 md:py-20">
            <p className="label">Archive</p>
            <h2 id="archive-title" className="mt-5 text-3xl font-semibold tracking-tight md:text-4xl">
              Research & coursework
            </h2>
            <div className="mt-10 grid gap-10 md:grid-cols-2">
              {archive.map((group) => (
                <div key={group.slug}>
                  <h3 className="font-semibold">{group.title}</h3>
                  <p className="mt-1 text-sm text-ink-3">{group.description}</p>
                  <ul className="mt-5 border-t border-line">
                    {group.links.map((link) => (
                      <li key={link.url} className="border-b border-line">
                        <a
                          href={link.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="group flex items-center justify-between gap-4 py-3.5 text-ink-2 transition-colors hover:text-ink"
                        >
                          {link.label}
                          <ArrowUpRight aria-hidden className="size-4 shrink-0 text-ink-3 transition-colors group-hover:text-ink" />
                          <span className="sr-only">(opens in a new tab)</span>
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </>
  );
}
