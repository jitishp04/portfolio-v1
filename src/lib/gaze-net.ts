/**
 * The small neural network that moves the humanoid on the home page.
 *
 * It learns one inverse-kinematics problem in the browser: given where the
 * cursor is, which neck angles make the head look at it? Two inputs, two tanh
 * layers of 16 and three outputs (yaw, pitch, roll), trained with Adam on the
 * exact answer from `gazeAngles`.
 */
export const LAYERS = [2, 16, 16, 3] as const;

/** Cursor range the network is trained on, in half-widths of the figure. */
export const RANGE = { x: 3.2, y: 1.6 };
/** Distance from the head to the plane the cursor moves on, in the same unit. */
const DISTANCE = 2.6;

export const PARAMETERS = LAYERS.slice(1).reduce((n, size, i) => n + size * (LAYERS[i] + 1), 0);

/** The exact neck angles, in radians, that point the head at (x, y). */
export function gazeAngles(x: number, y: number): [yaw: number, pitch: number, roll: number] {
  const yaw = Math.atan2(x, DISTANCE);
  const pitch = -Math.atan2(y, Math.hypot(x, DISTANCE));
  // A head tilts a little when it turns and nods at once (Listing's law).
  return [yaw, pitch, (yaw * pitch) / 2];
}

/** Seeded random numbers (mulberry32), so every visit trains the same way. */
function random(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Layer = {
  inputs: number;
  outputs: number;
  /** Row per output: its weights, then its bias. */
  weights: Float32Array;
  gradient: Float32Array;
  mean: Float32Array;
  variance: Float32Array;
};

const BATCH = 32;
const RATE = 0.01;
const BETA1 = 0.9;
const BETA2 = 0.999;

export class GazeNet {
  /** Activations of every layer from the last `predict`, inputs first. */
  readonly activations = LAYERS.map((size) => new Float32Array(size));
  readonly layers: Layer[];
  /** Mean squared error, in radians squared, smoothed over recent batches. */
  loss = 1;
  steps = 0;
  private readonly rand: () => number;
  private readonly deltas = LAYERS.map((size) => new Float32Array(size));

  constructor(seed = 7) {
    this.rand = random(seed);
    this.layers = LAYERS.slice(1).map((outputs, i) => {
      const inputs = LAYERS[i];
      const size = outputs * (inputs + 1);
      const scale = Math.sqrt(6 / (inputs + outputs));
      return {
        inputs,
        outputs,
        weights: Float32Array.from({ length: size }, () => (this.rand() * 2 - 1) * scale),
        gradient: new Float32Array(size),
        mean: new Float32Array(size),
        variance: new Float32Array(size),
      };
    });
  }

  /** Neck angles for a cursor position; positions outside the range are clamped. */
  predict(x: number, y: number): Float32Array {
    const a = this.activations;
    a[0][0] = Math.max(-1, Math.min(1, x / RANGE.x));
    a[0][1] = Math.max(-1, Math.min(1, y / RANGE.y));
    this.layers.forEach(({ inputs, outputs, weights }, l) => {
      const isLast = l === this.layers.length - 1;
      for (let o = 0; o < outputs; o++) {
        const row = o * (inputs + 1);
        let sum = weights[row + inputs];
        for (let i = 0; i < inputs; i++) sum += weights[row + i] * a[l][i];
        a[l + 1][o] = isLast ? sum : Math.tanh(sum);
      }
    });
    return a[a.length - 1];
  }

  /** Adds one example's gradient to the batch and returns its squared error. */
  backward(x: number, y: number): number {
    const output = this.predict(x, y);
    const target = gazeAngles(x, y);
    const { activations: a, deltas } = this;
    let error = 0;
    target.forEach((t, o) => {
      const diff = output[o] - t;
      error += diff * diff;
      deltas[deltas.length - 1][o] = 2 * diff;
    });
    for (let l = this.layers.length - 1; l >= 0; l--) {
      const { inputs, outputs, weights, gradient } = this.layers[l];
      deltas[l].fill(0);
      for (let o = 0; o < outputs; o++) {
        const row = o * (inputs + 1);
        const delta = deltas[l + 1][o];
        for (let i = 0; i < inputs; i++) {
          gradient[row + i] += delta * a[l][i];
          deltas[l][i] += delta * weights[row + i];
        }
        gradient[row + inputs] += delta;
      }
      // Through the tanh of the layer below (the inputs have none).
      if (l > 0) for (let i = 0; i < inputs; i++) deltas[l][i] *= 1 - a[l][i] * a[l][i];
    }
    return error;
  }

  /** Trains on `count` random batches. */
  train(count: number) {
    for (let n = 0; n < count; n++) {
      let error = 0;
      for (let b = 0; b < BATCH; b++) {
        error += this.backward((this.rand() * 2 - 1) * RANGE.x, (this.rand() * 2 - 1) * RANGE.y);
      }
      this.steps++;
      this.loss += (error / BATCH - this.loss) * (this.steps === 1 ? 1 : 0.05);
      const fix1 = 1 - BETA1 ** this.steps;
      const fix2 = 1 - BETA2 ** this.steps;
      for (const { weights, gradient, mean, variance } of this.layers) {
        for (let i = 0; i < weights.length; i++) {
          const g = gradient[i] / BATCH;
          mean[i] = BETA1 * mean[i] + (1 - BETA1) * g;
          variance[i] = BETA2 * variance[i] + (1 - BETA2) * g * g;
          weights[i] -= (RATE * (mean[i] / fix1)) / (Math.sqrt(variance[i] / fix2) + 1e-8);
          gradient[i] = 0;
        }
      }
    }
  }
}
