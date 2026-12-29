import { describe, expect, it } from "vitest";
import { GRID, around, poseOf, readTable } from "./frames";

describe("the rendered poses", () => {
  it("uses a single picture at a rendered pose, the centre included", () => {
    const centre = around({ yaw: 0, pitch: 0 });
    expect(centre).toHaveLength(1);
    expect(centre[0].weight).toBeCloseTo(1);
    const pose = poseOf(centre[0].id);
    expect(pose.yaw).toBeCloseTo(0);
    expect(pose.pitch).toBeCloseTo(0);
  });

  it("mixes the poses around any other, so that they average to it", () => {
    for (const pose of [{ yaw: 0.2, pitch: 0.07 }, { yaw: -0.33, pitch: -0.15 }]) {
      const mix = around(pose);
      expect(mix).toHaveLength(4);
      const mean = (of: "yaw" | "pitch") => mix.reduce((sum, { id, weight }) => sum + poseOf(id)[of] * weight, 0);
      expect(mean("yaw")).toBeCloseTo(pose.yaw);
      expect(mean("pitch")).toBeCloseTo(pose.pitch);
    }
  });

  it("stays on the grid beyond its ends", () => {
    const last = GRID.yaw.count * GRID.pitch.count - 1;
    expect(around({ yaw: 9, pitch: 9 })).toEqual([{ id: last, weight: 1 }]);
    expect(around({ yaw: -9, pitch: -9 })).toEqual([{ id: 0, weight: 1 }]);
  });
});

describe("a pack of pictures", () => {
  it("is read once its table has arrived", () => {
    const pack = new Uint8Array(4 + 8 + 3);
    const view = new DataView(pack.buffer);
    view.setUint32(0, 1, true);
    view.setUint16(4, 2, true);
    view.setUint16(6, 7, true);
    view.setUint32(8, 3, true);
    expect(readTable(pack.subarray(0, 3))).toBeNull();
    expect(readTable(pack.subarray(0, 11))).toBeNull();
    expect(readTable(pack)).toEqual({ entries: [{ pitch: 2, yaw: 7, length: 3 }], size: 12 });
  });
});
