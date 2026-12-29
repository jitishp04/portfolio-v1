import Link from "next/link";
import { ArrowDown, ArrowRight } from "lucide-react";
import { profile } from "@/data/profile";
import { HeroVisual } from "@/components/hero-visual";
import { Poster } from "@/components/poster";
import { stagger } from "@/lib/utils";

export function Hero() {
  return (
    <section className="relative isolate overflow-clip">
      <div className="wrap">
        <Poster
          className="hero"
          heading="h1"
          lead="Hi! I am"
          word={profile.firstName}
          spoken={`Hi! I am ${profile.firstName}`}
          entrance="now"
          robot={
            <div className="fade size-full" style={stagger(3)}>
              <HeroVisual />
            </div>
          }
        >
          <div className="label absolute inset-x-0 top-6 flex justify-between gap-6 xl:top-8">
            <p className="fade text-ink!">{profile.role}</p>
            <p className="fade hidden text-right sm:block" style={stagger(1)}>
              {profile.location}
            </p>
          </div>
        </Poster>
        <div className="hero-foot">
          <p className="rise max-w-[32rem] leading-relaxed text-ink-2 max-xl:text-lg" style={stagger(6)}>
            {profile.intro}
          </p>
          <div className="rise mt-6 flex flex-wrap gap-3" style={stagger(7)}>
            <Link href="/projects" className="btn btn-primary">
              View projects
              <ArrowRight aria-hidden className="size-4" />
            </Link>
            <a href="#contact" className="btn [--nudge:0_0.25rem]">
              Get in touch
              <ArrowDown aria-hidden className="size-4" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
