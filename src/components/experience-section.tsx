import { experience, formatMonth } from "@/data/experience";
import { ResultDots } from "@/components/result-dots";
import { Words } from "@/components/words";

/** Work history on the home page: each role's main result as a chart, which stays in view beside what was built. */
export function ExperienceSection() {
  return (
    <section id="experience" aria-labelledby="experience-title" className="wrap py-24 md:py-36">
      <h2 id="experience-title" data-reveal="words" className="display text-[clamp(2.25rem,6.4vw,6.5rem)]">
        <Words>Experience</Words>
      </h2>
      <p data-reveal="rise" className="mt-6 max-w-xl text-xl leading-snug text-ink-2 md:text-2xl">
        Three industry roles building LLM systems, each with a measured result.
      </p>

      <ol className="mt-16 md:mt-24">
        {experience.map((role) => {
          const [main, ...others] = role.metrics;
          return (
            <li
              key={role.slug}
              className="relative grid gap-10 py-14 lg:grid-cols-12 lg:grid-rows-[auto_1fr] lg:gap-x-8 lg:py-20"
            >
              <span aria-hidden data-reveal="line" className="absolute inset-x-0 top-0 h-px bg-line-strong" />
              <div className="lg:col-span-6 lg:col-start-7">
                <h3 data-reveal="words" className="text-4xl font-medium tracking-tight md:text-6xl">
                  <Words>{role.company}</Words>
                </h3>
                <p className="mt-3 text-xl text-ink-2 md:text-2xl">{role.title}</p>
                <p className="label mt-5">
                  <time dateTime={role.start}>{formatMonth(role.start)}</time>
                  {" – "}
                  <time dateTime={role.end}>{formatMonth(role.end)}</time>
                  <span className="mt-1 block">
                    {role.location}. {role.arrangement}.
                  </span>
                </p>
              </div>

              <div className="lg:col-span-5 lg:col-start-1 lg:row-span-2 lg:row-start-1">
                <div className="max-w-md lg:sticky lg:top-24 lg:max-w-none">
                  <p data-reveal="words" className="display text-[clamp(4.5rem,9vw,9rem)] leading-[0.85]">
                    <Words>{main.value}</Words>
                  </p>
                  <p className="mt-3 mb-10 max-w-xs text-lg leading-snug text-ink-2">{main.label}</p>
                  <ResultDots chart={role.chart} />
                </div>
              </div>

              <div className="lg:col-span-6 lg:col-start-7">
                <ul className="space-y-6 text-lg leading-relaxed text-ink-2">
                  {role.points.map((point) => (
                    <li key={point} data-reveal="rise">
                      {point}
                    </li>
                  ))}
                </ul>

                {others.map((metric) => (
                  <p key={metric.value} data-reveal="rise" className="mt-10 flex items-center gap-5">
                    <span className="display text-5xl md:text-6xl">{metric.value}</span>
                    <span className="max-w-40 leading-snug text-ink-2">{metric.label}</span>
                  </p>
                ))}

                <ul className="mt-10 flex flex-wrap gap-2" aria-label={`${role.company} stack`}>
                  {role.stack.map((tool) => (
                    <li key={tool} className="tag">
                      {tool}
                    </li>
                  ))}
                </ul>
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
