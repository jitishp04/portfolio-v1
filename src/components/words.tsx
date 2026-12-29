import { Fragment } from "react";
import { stagger } from "@/lib/utils";

/** Text whose words climb into place one after another. Goes in a .climb or data-reveal="words" element. */
export function Words({ children, start = 0 }: { children: string; start?: number }) {
  return children.split(" ").map((word, i) => (
    <Fragment key={i}>
      {i > 0 && " "}
      <span className="slot">
        <span style={stagger(start + i)}>{word}</span>
      </span>
    </Fragment>
  ));
}
