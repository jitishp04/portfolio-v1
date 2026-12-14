import { cn } from "@/lib/utils";

/** "01 — About": the numbered marker that opens each section. */
export function SectionLabel({
  index,
  children,
  className,
}: {
  index: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <p className={cn("label flex items-center gap-3 self-start", className)}>
      <span className="text-ink">{index}</span>
      <span aria-hidden className="h-px w-8 bg-line-strong" />
      {children}
    </p>
  );
}
