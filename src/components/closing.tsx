import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { profile } from "@/data/profile";
import { Poster } from "@/components/poster";
import { Words } from "@/components/words";

const links = [
  { label: "GitHub", handle: "jitishp04", href: profile.links.github },
  { label: "LinkedIn", handle: "jitish-rajankumar-padhya", href: profile.links.linkedin },
];

/** The end of every page, in the other theme's colours: how to get in touch. */
export function Closing() {
  return (
    <footer id="contact" className="flip isolate overflow-clip bg-surface text-ink">
      <div className="wrap">
        <p
          data-reveal="words"
          className="max-w-3xl pt-20 text-3xl leading-tight font-medium tracking-tight md:pt-28 md:text-5xl"
        >
          <Words>Hiring for software, AI, ML or data roles?</Words>
        </p>
        <Poster
          className="closing"
          heading="h2"
          word="Let's talk"
          spoken="Let's talk"
          entrance="in-view"
          robot={<Image src="/robot/large-photo-body.webp" alt="" fill sizes="(min-width: 1024px) 48rem, 24rem" />}
        />
      </div>
      <div className="relative z-10 bg-surface">
        <ul className="wrap grid md:grid-cols-2 md:gap-10">
          {links.map(({ label, handle, href }) => (
            <li key={label}>
              <a
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-center justify-between gap-6 border-t border-ink py-6 md:py-8"
              >
                <span>
                  <span className="display wide-on-hover block text-3xl md:text-5xl">{label}</span>
                  <span className="label mt-2 block">{handle}</span>
                </span>
                <ArrowUpRight
                  aria-hidden
                  strokeWidth={1.25}
                  className="size-10 shrink-0 transition-transform duration-500 ease-glide group-hover:translate-x-1 group-hover:-translate-y-1 md:size-14"
                />
                <span className="sr-only">(opens in a new tab)</span>
              </a>
            </li>
          ))}
        </ul>
        <div className="label wrap flex flex-wrap justify-between gap-x-8 gap-y-1 pt-6 pb-8">
          <p>{profile.name}</p>
          <p>{profile.location}</p>
        </div>
      </div>
    </footer>
  );
}
