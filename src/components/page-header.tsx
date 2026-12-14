import { stagger } from "@/lib/utils";

export function PageHeader({
  eyebrow,
  title,
  children,
}: {
  eyebrow: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <header className="relative overflow-hidden border-b border-line">
      <div aria-hidden className="bg-grid pointer-events-none absolute inset-0" />
      <div className="relative mx-auto grid w-full max-w-7xl gap-6 px-5 pt-16 pb-14 sm:px-8 md:grid-cols-12 md:pt-24 md:pb-20">
        <p className="label rise md:col-span-3 md:pt-4">{eyebrow}</p>
        <div className="md:col-span-9">
          <h1 className="rise text-[clamp(3rem,8vw,6.5rem)] leading-[0.9] font-black tracking-tighter uppercase" style={stagger(1)}>
            {title}
          </h1>
          <div className="rise mt-6 max-w-2xl text-lg leading-relaxed text-ink-2" style={stagger(2)}>
            {children}
          </div>
        </div>
      </div>
    </header>
  );
}
