import { type GazeNet, LAYERS } from "@/lib/gaze-net";
import { type Point, type Pose, project } from "./geometry";

/** Points spread evenly over a dome: how each hidden layer sits in the head. */
function dome(count: number, height: number, radius: number): Point[] {
  return Array.from({ length: count }, (_, i) => {
    const z = 1 - ((i + 0.5) / count) * 1.5;
    const ring = Math.sqrt(1 - z * z);
    const turn = i * Math.PI * (3 - Math.sqrt(5));
    return [radius * ring * Math.cos(turn), radius * ring * Math.sin(turn), height + radius * z];
  });
}

/** Inputs at the cameras in the forehead, outputs at the neck's motor. */
const NEURONS: Point[][] = [
  [
    [0.054, -0.021, 0.046],
    [0.054, 0.021, 0.046],
  ],
  dome(LAYERS[1], 0.008, 0.056),
  dome(LAYERS[2], 0.002, 0.029),
  [-0.013, 0, 0.013].map((y) => [0.004, y, -0.05] as const),
];

/** The edges of a box, as pairs of points. */
function box([x, y, z]: Point, [depth, width, height]: Point): Point[][] {
  const at = (i: number): Point => [
    x + (i & 1 ? depth : -depth) / 2,
    y + (i & 2 ? width : -width) / 2,
    z + (i & 4 ? height : -height) / 2,
  ];
  return [0, 1, 2, 3, 4, 5, 6, 7].flatMap((i) => [1, 2, 4].filter((bit) => !(i & bit)).map((bit) => [at(i), at(i | bit)]));
}

/** A circle around an axis pointing forward (x) or up (z). */
function circle([x, y, z]: Point, radius: number, axis: "x" | "z"): Point[] {
  return Array.from({ length: 33 }, (_, i) => {
    const [a, b] = [radius * Math.cos((i * Math.PI) / 16), radius * Math.sin((i * Math.PI) / 16)];
    return axis === "x" ? [x, y + a, z + b] : [x + a, y + b, z];
  });
}

/** What is in the head: two cameras, the computer at the back and the motor that turns it. */
const PARTS: Point[][] = [
  ...box([0.046, 0, 0.046], [0.01, 0.062, 0.013]),
  ...[-0.021, 0.021].flatMap((y) => [0.0046, 0.0028].map((radius) => circle([0.053, y, 0.046], radius, "x"))),
  ...box([-0.036, 0, 0.004], [0.003, 0.064, 0.07]),
  ...box([-0.033, 0, 0.012], [0.004, 0.024, 0.024]),
  ...[-0.022, 0.022].flatMap((y) => [-0.002, 0.012, 0.026].flatMap((z) => box([-0.033, y, z], [0.003, 0.01, 0.008]))),
  ...box([-0.033, 0, -0.02], [0.003, 0.044, 0.005]),
  ...[-0.066, -0.06, -0.044, -0.038].map((z) => circle([-0.008, 0, z], 0.017, "z")),
];

/** Draws the parts in the head, and every connection and neuron of the network, lit by its latest activations. */
export function drawNetwork(ctx: CanvasRenderingContext2D, size: number, net: GazeNet, pose: Pose, time: number) {
  const place = (point: Point) => project(point, pose).map((value) => value * size);
  ctx.lineWidth = Math.max(0.7, size / 900);
  ctx.globalAlpha = 0.34;
  ctx.beginPath();
  for (const part of PARTS) {
    part.forEach((point, i) => {
      const [x, y] = place(point);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
  }
  ctx.stroke();

  const points = NEURONS.map((layer) => layer.map(place));
  for (let layer = 0; layer < LAYERS.length - 1; layer++) {
    const inputs = LAYERS[layer];
    // A signal runs through the layers.
    const pulse = 0.55 + 0.45 * Math.sin(time * 2.6 - layer * 1.5);
    for (let to = 0; to < LAYERS[layer + 1]; to++) {
      for (let from = 0; from < inputs; from++) {
        const weight = net.layers[layer].weights[to * (inputs + 1) + from];
        const strength = Math.min(1, Math.abs(weight * net.activations[layer][from]) * 1.4);
        if (strength < 0.04) continue;
        ctx.globalAlpha = strength * (0.25 + 0.65 * pulse);
        ctx.beginPath();
        ctx.moveTo(points[layer][from][0], points[layer][from][1]);
        ctx.lineTo(points[layer + 1][to][0], points[layer + 1][to][1]);
        ctx.stroke();
      }
    }
  }
  points.forEach((layer, l) =>
    layer.forEach(([x, y], i) => {
      const level = Math.min(1, Math.abs(net.activations[l][i]) * 1.2);
      for (const [radius, alpha] of [
        [0.014, 0.12 * level],
        [0.0075, 0.25 * level],
        [0.0026 + 0.002 * level, 0.45 + 0.55 * level],
      ]) {
        ctx.globalAlpha = alpha;
        ctx.beginPath();
        ctx.arc(x, y, radius * size, 0, Math.PI * 2);
        ctx.fill();
      }
    }),
  );
  ctx.globalAlpha = 1;
}
