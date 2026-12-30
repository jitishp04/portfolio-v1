import type { CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { profile } from "@/data/profile";
import { projects, type Project } from "@/data/projects";
import { Cover } from "@/components/cover";
import { ExperienceSection } from "@/components/experience-section";
import { Hero } from "@/components/hero";
import { ProjectList } from "@/components/project-list";
import { SkillBand } from "@/components/skill-band";
import { SystemMap } from "@/components/system-map";
import { Words } from "@/components/words";
import { structuredData, toScriptJson } from "@/lib/structured-data";
import { cn, stagger } from "@/lib/utils";

const [statement, ...story] = profile.bio;
const [lead, ...others] = projects.filter((p) => p.featured);
const rest = projects.filter((p) => !p.featured);

/** Text that lights up word by word as it scrolls past the middle of the window. */
function Statement({ children }: { children: string }) {
  const words = children.split(" ");
  return (
    <p
      className="lit max-w-[24ch] text-[clamp(1.75rem,4.3vw,4.5rem)] leading-[1.08] font-medium tracking-tight sm:max-w-[30ch]"
      style={{ "--n": words.length } as CSSProperties}
    >
      {words.map((word, i) => (
        <span key={i} style={stagger(i)}>
          {word}{" "}
        </span>
      ))}
    </p>
  );
}

function About() {
  return (
    <section id="about" aria-labelledby="about-title" className="wrap py-24 md:py-40">
      <h2 id="about-title" className="sr-only">
        About {profile.name}
      </h2>
      <Statement>{statement}</Statement>
      <div className="mt-20 grid gap-12 md:mt-32 md:grid-cols-12 md:gap-8">
        <div data-reveal="open" className="relative aspect-[4/5] overflow-clip md:col-span-5">
          <Image
            src="/profile.jpeg"
            alt={`${profile.name} from behind, looking down a busy street in Stockholm`}
            fill
            sizes="(min-width: 768px) 40vw, 92vw"
            className="parallax object-cover"
          />
        </div>
        <div className="flex flex-col justify-between gap-14 md:col-span-6 md:col-start-7">
          {story.map((paragraph) => (
            <p key={paragraph} data-reveal="rise" className="text-lg leading-relaxed text-ink-2 md:text-xl">
              {paragraph}
            </p>
          ))}
          <dl className="grid grid-cols-2 gap-x-8 gap-y-10">
            {profile.facts.map((fact) => (
              <div key={fact.value} className="relative flex flex-col-reverse justify-end gap-3 pt-5">
                <dt className="max-w-48 leading-snug text-ink-2">{fact.label}</dt>
                <dd data-reveal="words" className="display text-[clamp(2.75rem,5vw,5rem)]">
                  <Words>{fact.value}</Words>
                </dd>
                <span aria-hidden data-reveal="line" className="absolute inset-x-0 top-0 h-px bg-line-strong" />
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}

function Feature({ project, large, className }: { project: Project; large?: boolean; className?: string }) {
  const href = `/projects#${project.slug}`;
  return (
    <li className={className}>
      <div data-reveal="open">
        <Cover
          project={project}
          href={href}
          sizes={large ? "(min-width: 1664px) 96rem, 94vw" : "(min-width: 768px) 48vw, 92vw"}
        >
          <SystemMap system={project.system} />
        </Cover>
      </div>
      <div className={cn("mt-6 grid gap-3", large && "md:mt-8 md:grid-cols-12 md:gap-8")}>
        <h3 className={cn("text-[clamp(2rem,3.6vw,3.75rem)]", large && "md:col-span-6")}>
          <Link href={href} className="display wide-on-hover">
            {project.title}
          </Link>
        </h3>
        <div className={cn(large && "md:col-span-6")}>
          <p className="max-w-xl text-lg leading-snug text-ink-2 md:text-xl">{project.summary}</p>
          <p className="label mt-3">{project.domain}</p>
        </div>
      </div>
    </li>
  );
}

function Projects() {
  return (
    <section aria-labelledby="projects-title" className="wrap py-24 md:py-36">
      <h2 id="projects-title" data-reveal="words" className="display text-[clamp(2.25rem,6.4vw,6.5rem)]">
        <Words>Projects</Words>
      </h2>
      <p data-reveal="rise" className="mt-6 max-w-xl text-xl leading-snug text-ink-2 md:text-2xl">
        Software, AI and data systems, built end to end. Look inside one to see how it works.
      </p>

      <ul className="mt-14 grid gap-x-8 gap-y-20 md:mt-20 md:grid-cols-2 md:gap-y-28">
        <Feature project={lead} large className="md:col-span-2" />
        {others.map((project, i) => (
          <Feature key={project.slug} project={project} className={i % 2 ? "md:mt-32" : undefined} />
        ))}
      </ul>

      <div className="mt-28 md:mt-40">
        <ProjectList projects={rest} />
        <div className="border-t border-line-strong pt-10">
          <Link href="/projects" className="btn btn-primary">
            All {projects.length} projects
            <ArrowRight aria-hidden className="size-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}

export default function Home() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: toScriptJson(structuredData) }} />
      <Hero />
      <About />
      <ExperienceSection />
      <Projects />
      <SkillBand />
    </>
  );
}
