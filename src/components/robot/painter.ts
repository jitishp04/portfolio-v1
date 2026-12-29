import type { Shot } from "./frames";
import { CENTRE, EYE, FORWARD, HELMET, type Point, type Pose, UP, ZOOM, rotation } from "./geometry";

/** How many points the opening's trail has. */
export const TRAIL = 22;

const vec3 = (p: Point) => `vec3(${p.map((value) => value.toFixed(6)).join(", ")})`;

const VERTEX = `
attribute vec2 corner;
varying vec2 at;
void main() {
  at = vec2(corner.x + 1.0, 1.0 - corner.y) / 2.0;
  gl_Position = vec4(corner, 0.0, 1.0);
}`;

/**
 * Mixes the pictures of the poses around the wanted one. Each is bent to that
 * pose first: a pixel is taken from where the same spot of the helmet was in the
 * picture, so edges line up and the mix is one sharp head, not faint copies.
 */
const FRAGMENT = `
precision highp float;
varying vec2 at;
uniform sampler2D body, shot0, shot1, shot2, shot3;
uniform mat3 pose, pose0, pose1, pose2, pose3;
uniform vec4 weights;
uniform float size;
uniform bool inside;
uniform vec3 trail[${TRAIL}];

const vec3 EYE = ${vec3(EYE)};
const vec3 FORWARD = ${vec3(FORWARD)};
const vec3 UP = ${vec3(UP)};
const vec3 CENTRE = ${vec3(CENTRE)};
const float ZOOM = ${ZOOM.toFixed(6)};
const float HELMET = ${HELMET.toFixed(6)};
/* The part of the picture that changes with the pose. */
const vec4 HEAD = vec4(0.24, 0.0, 0.52, 0.53);

/* The spot of the helmet seen at this pixel, in half helmet heights. Beside it, the nearest one. */
vec3 spot() {
  vec3 ray = (FORWARD + vec3(0.0, (at.x - 0.5) / ZOOM, 0.0) + UP * (0.5 - at.y) / ZOOM) * pose;
  vec3 eye = (EYE * pose - CENTRE) / HELMET;
  vec3 p = eye - ray * dot(eye, ray) / dot(ray, ray);
  for (int i = 0; i < 3; i++) {
    /* The helmet's depth, width and middle change with height. */
    float up = clamp(p.z, -1.0, 1.0);
    up = up / sqrt(up * up + 0.45);
    vec3 radii = vec3(0.86 + 0.085 * up, 0.725 + 0.055 * up, 1.0);
    vec3 o = (eye + vec3(0.02 + 0.05 * up, 0.0, 0.0)) / radii;
    vec3 d = ray / radii;
    float dd = dot(d, d), od = dot(o, d);
    p = eye - ray * (od + sqrt(max(0.0, od * od - dd * (dot(o, o) - 1.0)))) / dd;
  }
  return p;
}

/* How far a spot is from the visor's edge: negative on the glass. */
float outline(vec3 p) {
  float width = 1.06 - 0.2 * pow(clamp((0.25 - p.z) / 0.95, 0.0, 1.0), 1.5);
  float across = abs(atan(p.y / 0.76, p.x + 0.1)) / width;
  return pow(pow(across, 2.8) + pow(abs(p.z - 0.02) / 0.735, 2.8), 1.0 / 2.8) - 1.0;
}

vec4 take(sampler2D shot, mat3 from, vec3 p, float follow) {
  vec3 q = from * (p * HELMET + CENTRE) - EYE;
  vec2 was = vec2(0.5 + q.y / dot(q, FORWARD) * ZOOM, 0.5 - dot(q, UP) / dot(q, FORWARD) * ZOOM);
  return texture2D(shot, (mix(at, was, follow) - HEAD.xy) / HEAD.zw);
}

vec4 robot() {
  vec4 still = texture2D(body, at);
  vec2 place = (at - HEAD.xy) / HEAD.zw;
  if (place.x < 0.0 || place.x > 1.0 || place.y > 1.0) return still;
  vec3 p = spot();
  /* Reflections in the glass come from the room, so they stay where they are. */
  float follow = smoothstep(-0.3, -0.08, outline(p)) * smoothstep(1.0, 0.95, place.y);
  vec4 head = take(shot0, pose0, p, follow) * weights.x;
  if (weights.y > 0.0) head += take(shot1, pose1, p, follow) * weights.y;
  if (weights.z > 0.0) head += take(shot2, pose2, p, follow) * weights.z;
  if (weights.w > 0.0) head += take(shot3, pose3, p, follow) * weights.w;
  return mix(head, still, smoothstep(0.945, 0.99, place.y));
}

/* Distance to two circles (x, y, radius) and the tangents between them. */
float link(vec3 a, vec3 b) {
  vec2 from = at - a.xy, along = b.xy - a.xy;
  float apart = length(along);
  float lean = (a.z - b.z) / max(apart, 1e-6);
  if (abs(lean) >= 1.0) return min(length(from) - a.z, length(at - b.xy) - b.z);
  along /= apart;
  vec2 p = vec2(abs(from.x * along.y - from.y * along.x), dot(from, along));
  float side = sqrt(1.0 - lean * lean);
  float reach = p.y * side - p.x * lean;
  if (reach < 0.0) return length(p) - a.z;
  if (reach > side * apart) return length(p - vec2(0.0, apart)) - b.z;
  return p.x * side + p.y * lean - a.z;
}

/* Distance to the opening, in pixels. */
float opening() {
  float nearest = 1.0;
  for (int i = 0; i < ${TRAIL - 1}; i++) nearest = min(nearest, link(trail[i], trail[i + 1]));
  return nearest * size;
}

void main() {
  if (!inside) {
    vec4 photo = robot();
    /* Fine film grain, which also hides traces of compression on the smooth white parts. */
    vec2 cell = fract(gl_FragCoord.xy * vec2(0.1031, 0.11369));
    cell += dot(cell, cell.yx + 19.19);
    float grain = fract((cell.x + cell.y) * cell.x * 43.7) - 0.5;
    gl_FragColor = vec4(photo.rgb + grain * 0.016 * photo.a, photo.a);
    return;
  }
  float edge = opening();
  if (edge > 2.5) discard;
  /* An X-ray only adds light. A thin rim keeps the opening's edge clear on any background. */
  vec3 seen = vec3(0.043) + robot().rgb;
  float rim = smoothstep(1.4, 0.4, abs(edge - 0.5));
  gl_FragColor = vec4(mix(seen, vec3(0.62), rim), 1.0) * smoothstep(1.5, 0.5, edge);
}`;

/** Draws the robot with WebGL. Throws where that is not available. */
export class Painter {
  private readonly gl: WebGLRenderingContext;
  private readonly program: WebGLProgram;
  private readonly places = new Map<string, WebGLUniformLocation | null>();

  constructor(private readonly canvas: HTMLCanvasElement) {
    const gl = canvas.getContext("webgl", { antialias: false, depth: false, powerPreference: "low-power" });
    if (!gl) throw new Error("No WebGL");
    this.gl = gl;
    this.program = gl.createProgram()!;
    for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(this.program, shader);
    }
    gl.linkProgram(this.program);
  }

  /** Waits for the shader to be compiled, off the main thread where the browser can. */
  async ready() {
    const { gl, program } = this;
    const parallel = gl.getExtension("KHR_parallel_shader_compile");
    // Even asking waits for the graphics process, which is slow to start: give it a head start.
    gl.flush();
    let wait = 400;
    do {
      await new Promise((resolve) => setTimeout(resolve, wait));
      wait = 20;
    } while (parallel && !gl.isContextLost() && !gl.getProgramParameter(program, parallel.COMPLETION_STATUS_KHR));
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(`Shader: ${gl.getProgramInfoLog(program)}`);
    gl.useProgram(program);
    // One triangle that covers the canvas.
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const corner = gl.getAttribLocation(program, "corner");
    gl.enableVertexAttribArray(corner);
    gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);
    ["body", "shot0", "shot1", "shot2", "shot3"].forEach((name, unit) => gl.uniform1i(this.place(name), unit));
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  }

  private place(name: string) {
    if (!this.places.has(name)) this.places.set(name, this.gl.getUniformLocation(this.program, name));
    return this.places.get(name)!;
  }

  /** Moves a picture to the graphics card. */
  keep = (picture: ImageBitmap): WebGLTexture => {
    const { gl } = this;
    const texture = gl.createTexture()!;
    gl.activeTexture(gl.TEXTURE7); // away from the ones being drawn
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, picture);
    for (const side of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, side, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    picture.close();
    return texture;
  };

  drop = (texture: WebGLTexture) => this.gl.deleteTexture(texture);

  clear(size: number) {
    if (this.canvas.width !== size) this.canvas.width = this.canvas.height = size;
    this.gl.viewport(0, 0, size, size);
    this.gl.clearColor(0, 0, 0, 0);
    this.gl.clear(this.gl.COLOR_BUFFER_BIT);
  }

  /** Draws a layer: everywhere, or in the opening along `trail` (x, y and radius of each point). */
  draw(body: WebGLTexture, shots: Shot[], pose: Pose, trail?: Float32Array) {
    const { gl } = this;
    const size = this.canvas.width;
    [body, ...Array.from({ length: 4 }, (_, i) => (shots[i] ?? shots[0]).picture)].forEach((texture, unit) => {
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, texture);
    });
    gl.uniformMatrix3fv(this.place("pose"), false, rotation(pose));
    shots.forEach((shot, i) => gl.uniformMatrix3fv(this.place(`pose${i}`), false, rotation(shot.pose)));
    gl.uniform4f(this.place("weights"), shots[0].weight, shots[1]?.weight ?? 0, shots[2]?.weight ?? 0, shots[3]?.weight ?? 0);
    gl.uniform1i(this.place("inside"), trail ? 1 : 0);
    if (trail) {
      gl.uniform1f(this.place("size"), size);
      gl.uniform3fv(this.place("trail"), trail);
      // Only the pixels around the trail are worked on.
      let [left, top, right, bottom] = [1, 1, 0, 0];
      for (let i = 0; i < trail.length; i += 3) {
        const [x, y, radius] = [trail[i], trail[i + 1], trail[i + 2] + 3 / size];
        [left, top] = [Math.min(left, x - radius), Math.min(top, y - radius)];
        [right, bottom] = [Math.max(right, x + radius), Math.max(bottom, y + radius)];
      }
      gl.enable(gl.SCISSOR_TEST);
      const width = Math.max(0, Math.ceil((right - left) * size));
      const height = Math.max(0, Math.ceil((bottom - top) * size));
      gl.scissor(Math.floor(left * size), Math.floor((1 - bottom) * size), width, height);
    }
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.disable(gl.SCISSOR_TEST);
  }

  dispose() {
    this.gl.deleteProgram(this.program);
  }
}
