import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Words } from "@/components/words";
import { stagger } from "@/lib/utils";

export default function NotFound() {
  return (
    <section className="wrap overflow-clip pt-14 pb-24 md:pt-20 md:pb-36">
      <h1 className="display climb -ml-[0.055em] text-[clamp(3rem,12.6vw,14.5rem)] leading-[0.82] uppercase">
        <Words>Not here</Words>
      </h1>
      <p className="rise mt-8 max-w-xl text-xl leading-snug text-ink-2 md:mt-12 md:text-2xl" style={stagger(4)}>
        This page doesn&apos;t exist, or it has moved.
      </p>
      <div className="rise mt-8" style={stagger(5)}>
        <Link href="/" className="btn btn-primary [--nudge:-0.25rem_0]">
          <ArrowLeft aria-hidden className="size-4" />
          Back to home
        </Link>
      </div>
    </section>
  );
}
