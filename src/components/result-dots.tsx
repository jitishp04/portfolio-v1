import type { Role } from "@/data/experience";
import { cn, stagger } from "@/lib/utils";

/** A role's main result, one dot per hundredth. The figures next to it say the same in words. */
export function ResultDots({ chart }: { chart: Role["chart"] }) {
  const tones = chart.flatMap(({ count, tone }) => Array.from({ length: count }, () => tone));
  const tens = Array.from({ length: Math.ceil(tones.length / 10) }, (_, i) => tones.slice(i * 10, i * 10 + 10));
  return (
    <figure>
      <div aria-hidden data-reveal="dots" className="dots">
        {tens.map((ten, i) => (
          <span key={i} style={stagger(i)}>
            {ten.map((tone, k) => (
              <i key={k} className={tone} />
            ))}
          </span>
        ))}
      </div>
      <figcaption className="label mt-6 flex flex-col gap-1.5">
        {chart.map(({ label, tone }) => (
          <span key={label} className="flex items-center gap-2.5">
            <span aria-hidden className={cn("dot size-2.5 shrink-0 rounded-full", tone)} />
            {label}
          </span>
        ))}
      </figcaption>
    </figure>
  );
}
