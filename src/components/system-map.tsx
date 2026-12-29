import { Fragment } from "react";
import type { Part } from "@/data/projects";

/** Every part of one stage wired to every part of the next. Drawn both ways: the styles pick one. */
function Wires({ from, to }: { from: number; to: number }) {
  const centre = (i: number, count: number) => ((i + 0.5) / count) * 100;
  const pairs = Array.from({ length: from * to }, (_, i) => [centre(i % from, from), centre(Math.floor(i / from), to)]);
  const across = pairs.map(([a, b]) => `M0 ${a}C50 ${a} 50 ${b} 100 ${b}`);
  const down = pairs.map(([a, b]) => `M${a} 0C${a} 50 ${b} 50 ${b} 100`);
  return (
    <div aria-hidden className="system-wires">
      {[
        { way: "across", paths: across },
        { way: "down", paths: down },
      ].map(({ way, paths }) => (
        <svg key={way} className={way} viewBox="0 0 100 100" preserveAspectRatio="none">
          {paths.map((d) => (
            <Fragment key={d}>
              <path d={d} />
              <path d={d} pathLength={1} className="signal" />
            </Fragment>
          ))}
        </svg>
      ))}
    </div>
  );
}

/** How a project is built, as a line drawing: what goes in, what happens to it and what comes out. */
export function SystemMap({ system }: { system: Part[][] }) {
  return (
    <div className="system">
      {system.map((stage, i) => (
        <Fragment key={i}>
          {i > 0 && <Wires from={system[i - 1].length} to={stage.length} />}
          <ul className="system-stage">
            {stage.map(({ label, note }) => (
              <li key={label}>
                <div className="system-part">
                  {label}
                  {note && <small>{note}</small>}
                </div>
              </li>
            ))}
          </ul>
        </Fragment>
      ))}
    </div>
  );
}
