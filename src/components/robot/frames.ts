import type { Pose } from "./geometry";

/**
 * The robot is rendered ahead of time (see tools/robot), once per head pose, so
 * the browser only has to show pictures. Each layer's poses come in one file:
 * a count, then pitch, yaw (16 bit) and length (32 bit) per picture, then the
 * pictures from the centre outwards, so a layer can be shown long before it has
 * finished loading.
 */

const radians = (degrees: number) => (degrees * Math.PI) / 180;

/** The rendered poses: evenly spaced, from -max to max. */
export const GRID = {
  yaw: { count: 15, step: radians(4.8), max: radians(33.6) },
  pitch: { count: 5, step: radians(6), max: radians(12) },
} as const;

type Entry = { pitch: number; yaw: number; length: number };

/** Reads the table at the start of a pack, or returns null if it has not all arrived yet. */
export function readTable(bytes: Uint8Array): { entries: Entry[]; size: number } | null {
  if (bytes.length < 4) return null;
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const count = view.getUint32(0, true);
  const size = 4 + count * 8;
  if (bytes.length < size) return null;
  const entries = Array.from({ length: count }, (_, i) => ({
    pitch: view.getUint16(4 + i * 8, true),
    yaw: view.getUint16(6 + i * 8, true),
    length: view.getUint32(8 + i * 8, true),
  }));
  return { entries, size };
}

const idOf = (pitch: number, yaw: number) => pitch * GRID.yaw.count + yaw;

export function poseOf(id: number): Pose {
  return {
    yaw: (id % GRID.yaw.count) * GRID.yaw.step - GRID.yaw.max,
    pitch: Math.floor(id / GRID.yaw.count) * GRID.pitch.step - GRID.pitch.max,
  };
}

/** The rendered poses around a pose, and how much of each to mix. */
export function around({ yaw, pitch }: Pose): { id: number; weight: number }[] {
  const along = (angle: number, { count, step, max }: { count: number; step: number; max: number }) => {
    const at = Math.max(0, Math.min(count - 1, (angle + max) / step));
    const low = Math.min(Math.floor(at), count - 2);
    return [
      { index: low, weight: low + 1 - at },
      { index: low + 1, weight: at - low },
    ];
  };
  const mix = along(pitch, GRID.pitch)
    .flatMap((p) => along(yaw, GRID.yaw).map((y) => ({ id: idOf(p.index, y.index), weight: p.weight * y.weight })))
    .filter((corner) => corner.weight > 0.01);
  const total = mix.reduce((sum, corner) => sum + corner.weight, 0);
  return mix.map(({ id, weight }) => ({ id, weight: weight / total }));
}

/** Decoded pictures take over a megabyte each, so only the recent ones stay on the graphics card. */
const KEEP = 28;

export type Shot = { picture: WebGLTexture; pose: Pose; weight: number };

/** One layer of the robot: its still body and a picture of the head for every pose. */
export class Layer {
  body: WebGLTexture | undefined;
  /** A small copy of the body, for its outline. */
  shape: HTMLCanvasElement | undefined;
  private readonly blobs = new Map<number, Blob>();
  private readonly decoded = new Map<number, WebGLTexture>();
  private readonly pending = new Set<number>();
  private readonly abort = new AbortController();

  /** Takes how to move a picture to the graphics card, and how to remove it. */
  constructor(
    private readonly keep: (picture: ImageBitmap) => WebGLTexture,
    private readonly drop: (texture: WebGLTexture) => void,
  ) {}

  /** Loads the body and the poses. Resolves once the body and the centre pose can be drawn. */
  async load(base: string) {
    const get = async (url: string) => {
      const response = await fetch(url, { signal: this.abort.signal });
      if (!response.ok || !response.body) throw new Error(`${url}: ${response.status}`);
      return response;
    };
    const [body, poses] = await Promise.all([get(`${base}-body.webp`), get(`${base}-poses.bin`)]);
    const picture = await createImageBitmap(await body.blob(), { premultiplyAlpha: "premultiply" });
    await new Promise<void>((resolve, reject) => {
      this.read(poses.body!.getReader(), resolve).catch(reject);
    });
    if (this.abort.signal.aborted) return picture.close();
    this.shape = document.createElement("canvas");
    this.shape.width = this.shape.height = 512;
    // Kept off the graphics card, which may still be starting.
    this.shape.getContext("2d", { willReadFrequently: true })?.drawImage(picture, 0, 0, 512, 512);
    this.body = this.keep(picture);
  }

  /** Takes the pictures out of a pack as they arrive. */
  private async read(reader: ReadableStreamDefaultReader<Uint8Array>, usable: () => void) {
    let rest = new Uint8Array(0);
    let table: ReturnType<typeof readTable> = null;
    let next = 0;
    for (;;) {
      const { done, value } = await reader.read();
      if (done) return;
      const bytes = new Uint8Array(rest.length + value.length);
      bytes.set(rest);
      bytes.set(value, rest.length);
      let offset = 0;
      if (!table) {
        table = readTable(bytes);
        offset = table?.size ?? 0;
      }
      while (table && next < table.entries.length && bytes.length - offset >= table.entries[next].length) {
        const { pitch, yaw, length } = table.entries[next++];
        const id = idOf(pitch, yaw);
        this.blobs.set(id, new Blob([bytes.slice(offset, offset + length)], { type: "image/webp" }));
        offset += length;
        if (next === 1) this.decode(id).then(usable, usable);
      }
      rest = bytes.slice(offset);
    }
  }

  private async decode(id: number) {
    const blob = this.blobs.get(id);
    if (!blob || this.pending.has(id)) return;
    this.pending.add(id);
    const picture = await createImageBitmap(blob, { premultiplyAlpha: "premultiply" });
    this.pending.delete(id);
    if (this.abort.signal.aborted) return picture.close();
    this.decoded.set(id, this.keep(picture));
    if (this.decoded.size > KEEP) {
      const [oldest, old] = this.decoded.entries().next().value!;
      this.decoded.delete(oldest);
      this.drop(old);
    }
  }

  /** The pictures to mix for a pose: those that are decoded, or else the nearest one that is. */
  at(pose: Pose): Shot[] {
    const wanted = around(pose);
    const shots = wanted.flatMap(({ id, weight }) => {
      const picture = this.decoded.get(id);
      if (!picture) {
        this.decode(id).catch(() => {}); // a broken picture is left out
        return [];
      }
      // To the end of the queue, away from being dropped.
      this.decoded.delete(id);
      this.decoded.set(id, picture);
      return [{ picture, pose: poseOf(id), weight }];
    });
    if (shots.length) {
      const total = shots.reduce((sum, shot) => sum + shot.weight, 0);
      return shots.map((shot) => ({ ...shot, weight: shot.weight / total }));
    }

    let nearest: Shot | undefined;
    let best = Infinity;
    for (const [id, picture] of this.decoded) {
      const at = poseOf(id);
      const distance = Math.hypot(at.yaw - pose.yaw, at.pitch - pose.pitch);
      if (distance < best) [best, nearest] = [distance, { picture, pose: at, weight: 1 }];
    }
    return nearest ? [nearest] : [];
  }

  dispose() {
    this.abort.abort();
    if (this.body) this.drop(this.body);
    this.body = undefined;
    for (const texture of this.decoded.values()) this.drop(texture);
    this.decoded.clear();
    this.blobs.clear();
  }
}
