import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, MapPin } from "lucide-react";
import { profile } from "@/data/profile";
import { projects } from "@/data/projects";
import { HeroVisual } from "@/components/hero-visual";
import { SectionLabel } from "@/components/section-label";
import { stagger } from "@/lib/utils";

const contactLinks = [
  { label: "GitHub", handle: "jitishp04", href: profile.links.github },
  { label: "LinkedIn", handle: "jitish-rajankumar-padhya", href: profile.links.linkedin },
  { label: "CV", handle: "PDF on GitHub", href: profile.links.cv },
];

export default function Home() {
  const featured = projects.filter((p) => p.featured);

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div aria-hidden className="bg-grid pointer-events-none absolute inset-0" />
        <div className="relative mx-auto grid w-full max-w-7xl gap-12 px-5 pt-16 pb-24 sm:px-8 md:grid-cols-12 md:items-center md:pt-20 lg:min-h-[calc(100svh-4rem)] lg:py-16">
          <div className="md:col-span-7">
            <p className="label rise flex items-center gap-2">
              <span aria-hidden className="size-1.5 rounded-full bg-ink" />
              {profile.role}
            </p>
            <h1
              className="rise mt-6 text-[clamp(3.5rem,10vw,8.5rem)] leading-[0.86] font-black tracking-tighter uppercase"
              style={stagger(1)}
            >
              Hi! I am{" "}
              <br />
              <span className="text-outline">{profile.firstName}</span>
            </h1>
            <p className="rise mt-8 max-w-xl text-lg leading-relaxed text-ink-2 md:text-xl" style={stagger(2)}>
              {profile.intro}
            </p>
            <div className="rise mt-10 flex flex-wrap items-center gap-3" style={stagger(3)}>
              <Link href="/projects" className="btn btn-primary">
                View selected work
                <ArrowRight aria-hidden className="size-4" />
              </Link>
              <a href={profile.links.cv} target="_blank" rel="noopener noreferrer" className="btn btn-ghost">
                Read my CV
                <ArrowUpRight aria-hidden className="size-4" />
                <span className="sr-only">(opens in a new tab)</span>
              </a>
            </div>
            <p className="label rise mt-12 flex items-center gap-2" style={stagger(4)}>
              <MapPin aria-hidden className="size-3.5" />
              {profile.location}
            </p>
          </div>
          <div className="rise md:col-span-5" style={stagger(2)}>
            <HeroVisual />
          </div>
        </div>
      </section>

      {/* About */}
      <section id="about" aria-labelledby="about-title" className="border-t border-line">
        <div className="mx-auto grid w-full max-w-7xl gap-10 px-5 py-20 sm:px-8 md:grid-cols-12 md:py-28">
          <SectionLabel index="01" className="md:col-span-3">
            About
          </SectionLabel>
          <div className="reveal grid gap-10 md:col-span-9 lg:grid-cols-9">
            <div className="relative aspect-[4/5] w-full max-w-72 overflow-hidden rounded-md border border-line bg-surface-2 lg:col-span-3">
              <Image
                src="/profile.jpeg"
                alt={`Portrait of ${profile.name}`}
                fill
                sizes="(min-width: 1024px) 18rem, (min-width: 640px) 18rem, 70vw"
                className="object-cover"
              />
            </div>
            <div className="lg:col-span-6">
              <h2 id="about-title" className="text-3xl font-semibold tracking-tight md:text-4xl">
                {profile.name}
              </h2>
              <p className="label mt-3">{profile.role}</p>
              <div className="mt-8 space-y-5 text-lg leading-relaxed text-ink-2">
                {profile.bio.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>
              <dl className="mt-12 grid grid-cols-2 border-t border-l border-line sm:grid-cols-4">
                {profile.facts.map((fact) => (
                  <div key={fact.value} className="flex flex-col-reverse justify-end gap-2 border-r border-b border-line p-4">
                    <dt className="text-xs leading-snug text-ink-3">{fact.label}</dt>
                    <dd className="text-2xl font-semibold tracking-tight">{fact.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </div>
      </section>

      {/* Selected work */}
      <section aria-labelledby="work-title" className="border-t border-line">
        <div className="mx-auto w-full max-w-7xl px-5 py-20 sm:px-8 md:py-28">
          <div className="grid gap-6 md:grid-cols-12 md:items-end">
            <SectionLabel index="02" className="md:col-span-3">
              Selected work
            </SectionLabel>
            <div className="flex flex-wrap items-end justify-between gap-6 md:col-span-9">
              <h2 id="work-title" className="max-w-xl text-3xl font-semibold tracking-tight md:text-4xl">
                AI, data and distributed systems, built end to end.
              </h2>
              <Link href="/projects" className="btn btn-ghost">
                All projects
                <ArrowRight aria-hidden className="size-4" />
              </Link>
            </div>
          </div>

          <ul className="mt-14 grid gap-px overflow-hidden rounded-md border border-line bg-line md:grid-cols-3">
            {featured.map((project, i) => (
              <li key={project.slug} className="reveal bg-surface">
                <Link href={`/projects#${project.slug}`} className="group flex h-full flex-col">
                  <div className="relative aspect-[4/3] overflow-hidden border-b border-line bg-surface-2">
                    <Image
                      src={project.image}
                      alt={project.imageAlt}
                      fill
                      sizes="(min-width: 768px) 33vw, 100vw"
                      className="object-cover transition duration-500 md:grayscale md:group-hover:grayscale-0"
                    />
                  </div>
                  <div className="flex flex-1 flex-col p-6">
                    <p className="label">
                      {String(i + 1).padStart(2, "0")} · {project.domain}
                    </p>
                    <h3 className="mt-3 flex items-center justify-between gap-3 text-xl font-semibold tracking-tight">
                      {project.title}
                      <ArrowUpRight
                        aria-hidden
                        className="size-5 shrink-0 text-ink-3 transition-colors group-hover:text-ink"
                      />
                    </h3>
                    <p className="mt-2 text-ink-2">{project.summary}</p>
                    <ul className="mt-6 flex flex-wrap gap-2" aria-label="Stack">
                      {project.tags.slice(0, 4).map((tag) => (
                        <li key={tag} className="chip">
                          {tag}
                        </li>
                      ))}
                    </ul>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Contact */}
      <section aria-labelledby="contact-title" className="border-t border-line">
        <div className="mx-auto grid w-full max-w-7xl gap-10 px-5 py-20 sm:px-8 md:grid-cols-12 md:py-28">
          <SectionLabel index="03" className="md:col-span-3">
            Contact
          </SectionLabel>
          <div className="md:col-span-9">
            <h2 id="contact-title" className="reveal max-w-2xl text-3xl font-semibold tracking-tight md:text-5xl">
              Hiring for data science or software engineering? Let&apos;s talk.
            </h2>
            <ul className="mt-12 border-t border-line">
              {contactLinks.map((link) => (
                <li key={link.label} className="border-b border-line">
                  <a
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-center justify-between gap-4 py-5 transition-colors hover:bg-surface-2 md:px-4"
                  >
                    <span className="text-xl font-medium tracking-tight md:text-2xl">{link.label}</span>
                    <span className="flex items-center gap-3">
                      <span className="label hidden sm:block">{link.handle}</span>
                      <ArrowUpRight
                        aria-hidden
                        className="size-5 text-ink-3 transition-colors group-hover:text-ink"
                      />
                      <span className="sr-only">(opens in a new tab)</span>
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </>
  );
}
