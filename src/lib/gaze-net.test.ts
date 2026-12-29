import { describe, expect, it } from "vitest";
import { GazeNet, PARAMETERS, RANGE, gazeAngles } from "./gaze-net";

describe("gazeAngles", () => {
  it("looks straight ahead at the centre and towards the cursor elsewhere", () => {
    expect(gazeAngles(0, 0).map(Math.abs)).toEqual([0, 0, 0]);
    const [yaw, pitch] = gazeAngles(1, 1);
    expect(yaw).toBeGreaterThan(0); // right
    expect(pitch).toBeLessThan(0); // up
    expect(gazeAngles(-1, 1)[0]).toBeCloseTo(-yaw);
  });
});

describe("GazeNet", () => {
  it("has the number of parameters the figure states", () => {
    const net = new GazeNet();
    expect(net.layers.reduce((n, l) => n + l.weights.length, 0)).toBe(PARAMETERS);
  });

  it("computes the same gradient as a finite difference", () => {
    const net = new GazeNet(3);
    const [x, y] = [1.1, -0.6];
    const error = () => net.predict(x, y).reduce((sum, v, i) => sum + (v - gazeAngles(x, y)[i]) ** 2, 0);
    net.backward(x, y);
    for (const { weights, gradient } of net.layers) {
      for (const i of [0, 1, weights.length - 1]) {
        const before = weights[i];
        const h = 1e-2;
        weights[i] = before + h;
        const up = error();
        weights[i] = before - h;
        const down = error();
        weights[i] = before;
        expect(gradient[i]).toBeCloseTo((up - down) / (2 * h), 2);
      }
    }
  });

  it("learns to look at the cursor within a degree or so", () => {
    const net = new GazeNet();
    net.train(1);
    const start = net.loss;
    net.train(900);
    expect(net.loss).toBeLessThan(start / 100);
    for (const x of [-0.9, -0.3, 0.4, 0.9]) {
      for (const y of [-0.9, 0, 0.9]) {
        const out = net.predict(x * RANGE.x, y * RANGE.y);
        gazeAngles(x * RANGE.x, y * RANGE.y).forEach((t, i) => expect(Math.abs(out[i] - t)).toBeLessThan(0.04));
      }
    }
  });
});
