import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function NotFound() {
  return (
    <section className="mx-auto flex w-full max-w-7xl flex-col items-start px-5 py-32 sm:px-8">
      <p className="label">Error 404</p>
      <h1 className="mt-6 text-[clamp(3rem,8vw,6.5rem)] leading-[0.9] font-black tracking-tighter uppercase">
        Page not <span className="text-outline">found</span>
      </h1>
      <p className="mt-6 max-w-xl text-lg text-ink-2">This page doesn&apos;t exist, or it moved in the redesign.</p>
      <Link href="/" className="btn btn-primary mt-10">
        <ArrowLeft aria-hidden className="size-4" />
        Back to home
      </Link>
    </section>
  );
}
