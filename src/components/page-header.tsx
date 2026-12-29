import { stagger } from "@/lib/utils";
import { Words } from "@/components/words";

/** The top of a page: its name as wide as it gets, and how many things are on it. */
export function PageHeader({ title, count, children }: { title: string; count: number; children: React.ReactNode }) {
  return (
    <header className="wrap overflow-clip pt-14 pb-16 md:pt-20 md:pb-24">
      <h1 className="display climb -ml-[0.055em] flex items-start text-[clamp(3rem,12.6vw,14.5rem)] leading-[0.82] uppercase">
        <Words>{title}</Words>
        <span aria-hidden className="fade ml-[0.12em] text-[0.22em] leading-none tabular-nums" style={stagger(6)}>
          {count}
        </span>
      </h1>
      <div className="rise mt-8 max-w-2xl text-xl leading-snug text-ink-2 md:mt-12 md:text-2xl" style={stagger(4)}>
        {children}
      </div>
    </header>
  );
}
