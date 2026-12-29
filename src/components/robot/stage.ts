import { GazeNet, RANGE } from "@/lib/gaze-net";
import { GRID, Layer, type Shot } from "./frames";
import type { Pose } from "./geometry";
import { drawNetwork } from "./network";
import { Painter, TRAIL } from "./painter";

/** The rendered width of the large pictures. */
const LARGE = 1100;
/** Where the middle of the head is, in half-widths of the figure from its centre, y up. */
const EYE_LEVEL = 0.48;
/** The opening's radius, of the figure's width. */
const RADIUS = 0.125;
/** The furthest a picture is bent, in radians. Any further would distort it. */
const REACH = 0.1;

const EQUATIONS = [
  "Attention(Q, K, V) = softmax(QKᵀ / √d) V",
  "θ ← θ − η ∇L(θ)",
  "τ = M(q) a + C(q, v) v + g(q)",
  "h = tanh(W x + b)",
  "T = A₁(θ₁) A₂(θ₂) A₃(θ₃)",
  "V(s) = max [ r + γ V(s′) ]",
  "∂L/∂W = δ hᵀ",
  "ẋ = J(q) v",
  "R Rᵀ = I,  det R = 1",
  "yaw = atan2(x, d)",
];

function context(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("No 2D canvas");
  return ctx;
}

/** The maths behind the robot, written once and shown through the opening: fainter where the robot stands in front. */
function equations(size: number, robot?: HTMLCanvasElement) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = context(canvas);
  const rows = 19;
  ctx.fillStyle = "#fff";
  ctx.textBaseline = "middle";
  ctx.font = `italic ${size * 0.021}px "Cambria Math", Cambria, "STIX Two Math", Georgia, serif`;
  for (let row = 0; row < rows; row++) {
    let x = -((row * 0.197) % 0.34) * size;
    for (let i = row * 3; x < size; i++) {
      const text = EQUATIONS[i % EQUATIONS.length];
      ctx.globalAlpha = 0.25 + 0.45 * Math.abs(Math.sin(i * 2.4 + row));
      ctx.fillText(text, x, ((row + 0.5) / rows) * size);
      x += ctx.measureText(text).width + size * 0.045;
    }
  }
  if (robot) {
    ctx.globalCompositeOperation = "destination-out";
    ctx.globalAlpha = 0.8;
    ctx.drawImage(robot, 0, 0, size, size);
  }
  return canvas;
}

const clamp = (value: number, limit: number) => Math.max(-limit, Math.min(limit, value));

/** Plays the robot: it looks at the pointer, which also opens it up. */
export class Stage {
  private readonly ctx: CanvasRenderingContext2D;
  private readonly painter: Painter;
  private readonly photo: Layer;
  private readonly xray: Layer;
  private readonly net = new GazeNet();
  private readonly trail = Array.from({ length: TRAIL }, () => ({ x: 0, y: 0, radius: 0 }));
  private page: HTMLCanvasElement | undefined;
  /** In half-widths of the figure from its centre, y up. */
  private pointer = { x: 0, y: EYE_LEVEL, until: -Infinity };
  private pose: Pose = { yaw: 0, pitch: 0 };
  private time = 0;
  /** When the inside could first be shown. */
  private opened = Infinity;
  private sinceStats = 1;
  /** Lowered if this device cannot keep up. */
  private quality = 1;
  private slow = 0;

  /** `canvas` shows the pictures, `overlay` the drawings in the opening. */
  constructor(
    private readonly canvas: HTMLCanvasElement,
    private readonly overlay: HTMLCanvasElement,
    private readonly onStats: (net: GazeNet, pose: Pose) => void,
  ) {
    this.ctx = context(overlay);
    this.painter = new Painter(canvas);
    this.photo = new Layer(this.painter.keep, this.painter.drop);
    this.xray = new Layer(this.painter.keep, this.painter.drop);
  }

  /** Resolves once the robot can be drawn. Its inside follows. */
  async load(base: string) {
    const size = this.pixels() > 760 ? "large" : "small";
    await Promise.all([this.painter.ready(), this.photo.load(`${base}/${size}-photo`)]);
    this.xray.load(`${base}/${size}-xray`).catch(() => {}); // without it, the robot just stays closed
  }

  private pixels() {
    const shown = this.canvas.clientWidth * Math.min(window.devicePixelRatio, 2);
    return Math.max(1, Math.round(Math.min(LARGE, shown) * this.quality));
  }

  /** Takes the pointer's place on the page. A mouse is followed for good, a finger for a moment. */
  look(clientX: number, clientY: number, touch: boolean) {
    const box = this.canvas.getBoundingClientRect();
    this.pointer = {
      x: ((clientX - box.left) / box.width) * 2 - 1,
      y: 1 - ((clientY - box.top) / box.height) * 2,
      until: touch ? this.time + 2.5 : Infinity,
    };
  }

  /** Call with the seconds since the last frame. Returns false if this device is too slow for it. */
  update(delta: number): boolean {
    if (!this.pace(delta)) return false;
    // Cap the step, so a paused tab does not jump when it comes back.
    delta = Math.min(delta, 0.05);
    this.time += delta;
    if (this.net.steps < 1500) this.net.train(3);
    const awake = this.time < this.pointer.until;
    this.turnHead(delta, awake);
    this.moveTrail(delta, awake);
    this.draw();

    this.sinceStats += delta;
    if (this.sinceStats > 0.2) {
      this.sinceStats = 0;
      this.onStats(this.net, this.pose);
    }
    return true;
  }

  /** The network turns the place to look at into neck angles. The neck follows with some weight. */
  private turnHead(delta: number, awake: boolean) {
    const { time, pose, pointer } = this;
    // On its own, it looks around.
    const target = awake ? pointer : { x: 1.5 * Math.sin(time * 0.5), y: EYE_LEVEL + 0.5 * Math.sin(time * 0.37) };
    const [yaw, pitch] = this.net.predict(clamp(target.x, RANGE.x), clamp(target.y - EYE_LEVEL, RANGE.y));
    const ease = 1 - Math.exp(-delta * 5);
    pose.yaw += (clamp(yaw * 0.72, GRID.yaw.max) - pose.yaw) * ease;
    pose.pitch += (clamp(pitch * 0.6, GRID.pitch.max) - pose.pitch) * ease;
  }

  /** The opening follows the pointer over the figure, or wanders over the head. */
  private moveTrail(delta: number, awake: boolean) {
    const { pointer, time, trail } = this;
    const over = awake && Math.abs(pointer.x) < 1.05 && Math.abs(pointer.y) < 1.05;
    const x = over ? pointer.x : 0.2 * Math.sin(time * 0.62 + 0.8);
    const y = over ? pointer.y : EYE_LEVEL + 0.04 + 0.22 * Math.sin(time * 0.93);
    const grown = clamp((time - this.opened) / 1.2, 1);
    trail.forEach((point, i) => {
      const lead = i === 0 ? { x: (x + 1) / 2, y: (1 - y) / 2 } : trail[i - 1];
      const follow = point.radius <= 0 ? 1 : 1 - Math.exp(-delta * (i === 0 ? 14 : 34));
      point.x += (lead.x - point.x) * follow;
      point.y += (lead.y - point.y) * follow;
      const radius = RADIUS * (1 - (i / TRAIL) ** 1.5) * (1 + 0.035 * Math.sin(time * 2.3 + i * 0.7)) * Math.max(0, grown);
      // Closes towards the sides and the top, where the canvas would cut it off.
      point.radius = Math.max(0, Math.min(radius, point.x, 1 - point.x, point.y));
    });
  }

  private draw() {
    const { ctx, painter, photo, xray, overlay } = this;
    const shots = photo.at(this.pose);
    if (!photo.body || !shots.length) return;
    const size = this.pixels();
    const pose = this.reachable(shots);
    painter.clear(size);
    painter.draw(photo.body, shots, pose);

    const inside = xray.at(pose);
    if (!xray.body || !inside.length) return;
    if (overlay.width !== size || !this.page) {
      overlay.width = overlay.height = size;
      this.page = equations(size, photo.shape);
    }
    ctx.clearRect(0, 0, size, size);
    this.opened = Math.min(this.opened, this.time);
    painter.draw(xray.body, inside, pose, new Float32Array(this.trail.flatMap(({ x, y, radius }) => [x, y, radius])));
    ctx.save();
    ctx.clip(this.outline(size));
    ctx.drawImage(this.page, 0, 0);
    ctx.fillStyle = ctx.strokeStyle = "#fff";
    drawNetwork(ctx, size, this.net, pose, this.time);
    ctx.restore();
  }

  /** The pose to show: the wanted one, or as close to it as the only picture at hand can get. */
  private reachable(shots: Shot[]): Pose {
    const { pose } = this;
    if (shots.length > 1) return pose;
    const from = shots[0].pose;
    const [yaw, pitch] = [pose.yaw - from.yaw, pose.pitch - from.pitch];
    const part = Math.min(1, REACH / Math.max(Math.hypot(yaw, pitch), 1e-9));
    return { yaw: from.yaw + yaw * part, pitch: from.pitch + pitch * part };
  }

  /** The outline of the opening: circles along the trail and the tangents between them. */
  private outline(size: number) {
    const path = new Path2D();
    this.trail.forEach((a, i) => {
      const b = this.trail[i + 1] ?? a;
      const [ax, ay, ar] = [a.x * size, a.y * size, a.radius * size];
      const [bx, by, br] = [b.x * size, b.y * size, b.radius * size];
      const distance = Math.hypot(bx - ax, by - ay);
      const joined = distance > Math.abs(ar - br);
      const direction = Math.atan2(by - ay, bx - ax);
      const spread = joined ? Math.acos((ar - br) / distance) : 0;
      path.moveTo(ax + ar * Math.cos(direction + spread), ay + ar * Math.sin(direction + spread));
      path.arc(ax, ay, ar, direction + spread, direction - spread + (joined ? 0 : Math.PI * 2));
      if (joined) path.arc(bx, by, br, direction - spread, direction + spread);
      path.closePath();
    });
    return path;
  }

  /** Draws fewer pixels if frames keep coming late. Returns false if that did not help. */
  private pace(delta: number) {
    this.slow = delta > 0.04 ? this.slow + 1 : Math.max(0, this.slow - 0.5);
    if (this.slow > 24) {
      this.quality *= 0.75;
      this.slow = 0;
    }
    return this.quality > 0.4;
  }

  dispose() {
    this.photo.dispose();
    this.xray.dispose();
    this.painter.dispose();
  }
}
