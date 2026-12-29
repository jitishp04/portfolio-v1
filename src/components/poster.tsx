import { cn, stagger } from "@/lib/utils";

/** The letters of a word, each climbing into place. For looks only: say the word in a heading as well. */
function Letters({ text }: { text: string }) {
  return [...text].map((letter, i) =>
    letter === " " ? (
      <span key={i}> </span>
    ) : (
      <span key={i} className="slot">
        <span style={stagger(i)}>{letter}</span>
      </span>
    ),
  );
}

/**
 * A word as wide as the page with a robot in front of it. The letters it hides
 * are traced over it, so the word can still be read.
 */
export function Poster({
  lead,
  word,
  heading: Heading,
  spoken,
  robot,
  entrance,
  className,
  children,
}: {
  /** A smaller line above the word. */
  lead?: string;
  word: string;
  heading: "h1" | "h2";
  /** The heading as read out loud. */
  spoken: string;
  robot: React.ReactNode;
  /** Whether the letters climb at once or when they come into view. */
  entrance: "now" | "in-view";
  className?: string;
  children?: React.ReactNode;
}) {
  const motion = entrance === "now" ? { className: "climb" } : { "data-reveal": "words" };
  const letters = (
    <span aria-hidden {...motion}>
      {lead && (
        <span className="poster-lead block">
          <Letters text={lead} />
        </span>
      )}
      <span className="poster-size block whitespace-nowrap">
        <Letters text={word} />
      </span>
    </span>
  );

  return (
    <div className={cn("poster", className)}>
      <Heading className="poster-word display uppercase">
        <span className="sr-only">{spoken}</span>
        {letters}
      </Heading>
      <div className="poster-robot">{robot}</div>
      <div aria-hidden className="poster-trace">
        <div className="poster-word display uppercase">{letters}</div>
      </div>
      {children}
    </div>
  );
}
