/** Where things are in the rendered pictures, worked out from the scene they were rendered in. */

export type Point = readonly [x: number, y: number, z: number];
/** The head's turn in radians: yaw to the robot's left, pitch down. */
export type Pose = { yaw: number; pitch: number };

// The scene's camera, head and neck joint, in metres: x is forward, y the
// robot's left, z up. The camera sits at (CAMERA.x, 0, CAMERA.z).
const CAMERA = { x: 1.25417, z: 0.377, targetZ: 0.362 };
const HEAD: Point = [0.004, 0, 0.462];
const NECK: Point = [-0.006, 0, 0.405];
const TILT = Math.atan2(CAMERA.targetZ - CAMERA.z, CAMERA.x);

/** Everything below is measured from the neck joint. */
export const EYE: Point = [CAMERA.x - NECK[0], 0, CAMERA.z - NECK[2]];
export const FORWARD: Point = [-Math.cos(TILT), 0, Math.sin(TILT)];
export const UP: Point = [Math.sin(TILT), 0, Math.cos(TILT)];
export const ZOOM = 105 / 36;
export const CENTRE: Point = [HEAD[0] - NECK[0], 0, HEAD[2] - NECK[2]];
/** Half the helmet's height, the unit its shape is given in. */
export const HELMET = 0.0925;

/** The head's rotation, by columns. A head tilts a little when it turns and nods at once (Listing's law). */
export function rotation({ yaw, pitch }: Pose): number[] {
  const roll = (yaw * pitch) / 2;
  const [cy, sy, cp, sp, cr, sr] = [yaw, pitch, roll].flatMap((angle) => [Math.cos(angle), Math.sin(angle)]);
  return [
    cy * cp, sy * cp, -sp,
    cy * sp * sr - sy * cr, sy * sp * sr + cy * cr, cp * sr,
    cy * sp * cr + sy * sr, sy * sp * cr - cy * sr, cp * cr,
  ];
}

const dot = (a: Point, b: Point) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

/** Where a point of the head (from its centre) appears in the picture, 0 to 1 from the top left. */
export function project(point: Point, pose: Pose): [u: number, v: number] {
  const m = rotation(pose);
  const p = point.map((value, i) => value + CENTRE[i]);
  const from = [0, 1, 2].map((i) => m[i] * p[0] + m[i + 3] * p[1] + m[i + 6] * p[2] - EYE[i]) as unknown as Point;
  const depth = dot(from, FORWARD);
  return [0.5 + (from[1] / depth) * ZOOM, 0.5 - (dot(from, UP) / depth) * ZOOM];
}
