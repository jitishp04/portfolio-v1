import { experience, formatMonth } from "@/data/experience";
import { SectionLabel } from "@/components/section-label";
import { cn } from "@/lib/utils";

/** Work history on the home page: dates on the left, what was built and its results on the right. */
export function ExperienceSection({ index }: { index: string }) {
  return (
    <section id="experience" aria-labelledby="experience-title" className="border-t border-line">
      <div className="mx-auto grid w-full max-w-7xl gap-10 px-5 py-20 sm:px-8 md:grid-cols-12 md:py-28">
        <SectionLabel index={index} className="md:col-span-3">
          Experience
        </SectionLabel>
        <div className="md:col-span-9">
          <h2 id="experience-title" className="reveal max-w-2xl text-3xl font-semibold tracking-tight md:text-4xl">
            Three industry roles building LLM systems, each with a measured result.
          </h2>

          <ol className="mt-14 border-t border-line">
            {experience.map((role) => (
              <li
                key={role.slug}
                className="reveal grid gap-6 border-b border-line py-10 lg:grid-cols-9 lg:gap-10 lg:py-12"
              >
                <div className="space-y-2 lg:col-span-3">
                  <p className="label text-ink">
                    <time dateTime={role.start}>{formatMonth(role.start)}</time>
                    {" – "}
                    <time dateTime={role.end}>{formatMonth(role.end)}</time>
                  </p>
                  <p className="label">{role.location}</p>
                  <p className="label">{role.arrangement}</p>
                </div>

                <div className="lg:col-span-6">
                  <h3 id={`${role.slug}-title`} className="text-2xl font-semibold tracking-tight">
                    {role.company}
                    <span className="sr-only">, </span>
                    <span className="mt-1 block text-base font-normal tracking-normal text-ink-2">{role.title}</span>
                  </h3>

                  <ul className="mt-6 space-y-3 leading-relaxed text-ink-2">
                    {role.points.map((point) => (
                      <li key={point} className="flex gap-3">
                        <span aria-hidden className="mt-[0.8em] h-px w-3 shrink-0 bg-line-strong" />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>

                  <dl
                    className={cn(
                      "mt-8 grid grid-cols-2 border-t border-l border-line",
                      // A lone figure keeps the width of one tile, so the frame closes around it.
                      role.metrics.length === 1 && "w-1/2 grid-cols-1",
                    )}
                  >
                    {role.metrics.map((metric) => (
                      <div
                        key={metric.value}
                        className="flex flex-col-reverse justify-end gap-2 border-r border-b border-line p-4"
                      >
                        <dt className="text-xs leading-snug text-ink-3">{metric.label}</dt>
                        <dd className="text-3xl font-semibold tracking-tight">{metric.value}</dd>
                      </div>
                    ))}
                  </dl>

                  <ul className="mt-6 flex flex-wrap gap-2" aria-label={`${role.company} stack`}>
                    {role.stack.map((tool) => (
                      <li key={tool} className="chip">
                        {tool}
                      </li>
                    ))}
                  </ul>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
