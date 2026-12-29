import { describe, expect, it } from "vitest";
import { type Point, project, rotation } from "./geometry";

const front = { yaw: 0, pitch: 0 };

describe("the rendered scene's geometry", () => {
  it("puts the head in the upper middle of the picture", () => {
    const [u, v] = project([0, 0, 0], front);
    expect(u).toBeCloseTo(0.5);
    expect(v).toBeGreaterThan(0.2);
    expect(v).toBeLessThan(0.3);
  });

  it("matches the size of the helmet in the pictures", () => {
    // Measured in the 1100 pixel wide render: 377 to 723 across, 55 at the top.
    expect(project([0, 0.0675, 0], front)[0]).toBeCloseTo(723 / 1100, 2);
    expect(project([0, 0, 0.0925], front)[1]).toBeCloseTo(55 / 1100, 2);
  });

  it("turns the front of the head to the right of the picture for a positive yaw, and down for a positive pitch", () => {
    const nose: Point = [0.078, 0, 0];
    expect(project(nose, { yaw: 0.4, pitch: 0 })[0]).toBeGreaterThan(0.55);
    expect(project(nose, { yaw: 0, pitch: 0.2 })[1]).toBeGreaterThan(project(nose, front)[1] + 0.02);
  });

  it("rotates without stretching", () => {
    const m = rotation({ yaw: 0.5, pitch: -0.2 });
    const column = (i: number) => m.slice(i * 3, i * 3 + 3);
    const dot = (a: number[], b: number[]) => a.reduce((sum, value, i) => sum + value * b[i], 0);
    for (const i of [0, 1, 2]) {
      expect(dot(column(i), column(i))).toBeCloseTo(1);
      expect(dot(column(i), column((i + 1) % 3))).toBeCloseTo(0);
    }
  });
});
