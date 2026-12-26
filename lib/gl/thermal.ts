import { INK, PALETTES, RAMP_GLSL, type Palette } from "./palette";
import { createProgram, type Program } from "./program";
import type { Lockup } from "./wordmark";

export const SCENES = ["ripple", "flow", "arcs", "tunnel", "portal", "glow", "banner"] as const;
export type Scene = (typeof SCENES)[number];
export type Layer = { scene: Scene; palette: Palette; level: number };

const FRAGMENT = `
precision highp float;
varying vec2 v;
uniform vec2 size;
uniform float time, slide, travel, rush;
uniform vec3 above, below;
uniform sampler2D mark;
uniform float marked, focus, cap, reach;
uniform vec3 ink;
${RAMP_GLSL}
float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1,0)), f.x), mix(hash(i + vec2(0,1)), hash(i + vec2(1,1)), f.x), f.y);
}
float bump(float x, float width){ x /= width; return exp(-x * x); }

// Rings leaving the middle of the page, loud at the edges and silent behind the type.
float ripple(vec2 q){
  // Phones get tight arcs, wide screens get sweeping ones.
  float tall = 1. - smoothstep(.6, 1.3, size.x / size.y);
  float d = length(q * vec2(mix(.6, 1.25, tall), 1.) + vec2(noise(q * 3. + time * .1) * .02, 0.));
  float wave = .5 + .5 * cos(d * 50. - time * 1.1);
  float quiet = smoothstep(.17, .5, abs(q.y));
  float cone = 1. - smoothstep(.25, 1.5, abs(q.x) * mix(1., 1.9, tall) / (abs(q.y) * 1.5 + .04));
  return wave * quiet * cone * 1.1;
}
// Diagonal ink, bent by slow noise.
float flow(vec2 q){
  vec2 r = mat2(.82, .57, -.57, .82) * q;
  vec2 w = vec2(noise(r * 2.2 + time * .07), noise(r * 2.2 + 9. - time * .06)) - .5;
  float n = noise(vec2(r.x * 1.5, r.y * 5.2) + w * 2.4 + vec2(time * .09, 0.));
  float edge = smoothstep(.17, .46, abs(q.y + q.x * .22));
  return smoothstep(.06, .7, n) * edge * 1.15;
}
// Two planetary rings crossing opposite corners.
float arcs(vec2 q){
  float wob = noise(q * 2.5 + time * .12) * .07;
  vec2 a = (q - vec2(-.26, -.72)) * vec2(.72, 1.25);
  vec2 b = (q - vec2(.62, .98)) * vec2(.8, 1.);
  float one = bump(length(a) + wob - .46, .1) + .7 * bump(length(a) + wob - .24, .08);
  float two = bump(length(b) + wob - .64, .09) + .6 * bump(length(b) + wob - .42, .07);
  return (one + two) * (.86 + .14 * sin(time * .5)) * smoothstep(.12, .3, abs(q.y));
}
// Light streaks shooting out of the middle. travel is how far we have flown, rush is how hard we are flying.
float tunnel(vec2 q){
  float r = length(q), angle = atan(q.y, q.x) / 6.2832 + .5, f = 0.;
  for (int layer = 0; layer < 3; layer++) {
    float l = float(layer), count = 13. + l * 6.;
    float cell = floor(angle * count), offset = fract(angle * count) - .5;
    float h = hash(vec2(cell, l * 7.3));
    float flight = h * 5. + travel * (.105 + h * .097);
    float head = fract(flight);
    // Every new streak picks a new lane, so a fast flight never repeats itself.
    float lane = hash(vec2(cell + 3.1, l * 5.7 + mod(floor(flight), 97.)));
    // Flies well past the corners, so the whole tail is off the page before the streak starts again.
    float radius = head * head * 2.;
    float tail = (.28 + .3 * rush) * head + .02;
    float body = smoothstep(radius - tail, radius, r) * (1. - smoothstep(radius, radius + .025, r));
    f += body * bump(offset - (lane - .5) * .4, (.05 + .11 * head) * (1. - .3 * rush)) * smoothstep(0., .12, lane - .22 + .17 * rush);
  }
  // The middle stays dark behind the type, and opens up while we fly.
  float open = smoothstep(mix(.1, .0, rush), mix(.5, .16, rush), r);
  return f * open * 1.3 + smoothstep(.4, 1.1, r) * (.1 + .12 * rush);
}
// A window seat with everything happening outside it.
float portal(vec2 q){
  vec2 b = vec2(min(.21, size.x / size.y * .5 - .045), .37);
  vec2 d = abs(q) - b + b.x;
  float s = length(max(d, 0.)) + min(max(d.x, d.y), 0.) - b.x;
  float n = noise(q * 2.6 + vec2(time * .14, -time * .1));
  float rim = bump(s - .004, .016 + n * .012) * .72;
  return max(rim, smoothstep(.0, .3, s) * smoothstep(.25, .8, n) * 1.15);
}
// Barely there. For chapters where something else is the star.
float glow(vec2 q){
  float a = noise(q * 1.6 + time * .08), b = noise(q * 1.6 - time * .07 + 20.);
  return (a + b) * .5 * smoothstep(.22, .75, length(q)) * smoothstep(.35, .75, max(a, b)) * .3;
}
// One wide river of heat, running behind the wordmark.
float banner(vec2 q){
  float y = q.y - focus;
  vec2 w = vec2(noise(q * 1.5 + time * .09), noise(q * 1.5 + 14. - time * .07)) - .5;
  float n = noise(q * vec2(1.7, 2.6) + w * 1.9 + vec2(time * .08, 3.));
  float river = 1. - smoothstep(.05, .23, abs(y + .035 + w.x * .22 + q.x * .06));
  return river * (.6 + .62 * n);
}
// A blurred copy of the lettering, sharper at the start than at the end.
float lettering(vec2 at){
  if (abs(1. - at.y - .5 - focus) > reach) return 0.;
  float soft = marked > 1.5 ? .022 : .048;
  float spread = (mix(.013, soft, smoothstep(.45, .9, at.x + (1. - at.y - .5 - focus) * .8))) * cap, sum = 0.;
  for (int i = 0; i < 20; i++) {
    float f = float(i) + .5, a = f * 2.39996, r = sqrt(f / 20.) * spread;
    sum += texture2D(mark, at + vec2(cos(a) * size.y / size.x, sin(a)) * r).r;
  }
  return sum / 20.;
}
float field(float scene, vec2 q){
  if (scene < .5) return ripple(q);
  if (scene < 1.5) return flow(q);
  if (scene < 2.5) return arcs(q);
  if (scene < 3.5) return tunnel(q);
  if (scene < 4.5) return portal(q);
  if (scene < 5.5) return glow(q);
  return banner(q);
}
void main(){
  float y = 1. - v.y + slide;
  vec3 layer = y < 1. ? above : below;
  vec2 q = vec2(v.x - .5, fract(min(y, 1.9999)) - .5) * vec2(size.x / size.y, 1.);
  float hot = field(layer.x, q) * layer.z;
  // Cooling the field to nothing drags every edge back through the whole ramp.
  float letter = marked > .5 ? lettering(v) : 0.;
  if (marked > 1.5) {
    // Solid letters: the waves cool right at the edge, which leaves a thin clean outline.
    hot *= 1. - smoothstep(.0, .34, letter);
  } else hot *= 1. - smoothstep(.12, .8, letter);
  vec3 color = heat(layer.y, hot);
  if (marked > 1.5) {
    float sheen = .93 + .16 * noise(q * 3. + time * .12);
    color = mix(color, ink * sheen, smoothstep(.36, .82, letter) * smoothstep(0., .6, layer.z));
  }
  float grain = hash(gl_FragCoord.xy + fract(time) * 61.) - .5;
  // None on black, so the page stays truly black.
  color += grain * .15 * max(color.r, max(color.g, color.b));
  gl_FragColor = vec4(color, 1.);
}`;

export class Thermal {
  private texture: WebGLTexture | null = null;

  private constructor(private canvas: HTMLCanvasElement, private program: Program) {}

  static create(canvas: HTMLCanvasElement) {
    const program = createProgram(canvas, FRAGMENT);
    return program && new Thermal(canvas, program);
  }

  /** slide runs 0 to 1 as `below` scrolls up to replace `above`. flight only moves the tunnel. */
  draw(time: number, above: Layer, below: Layer = above, slide = 0, flight = { travel: time, rush: 0 }) {
    const { program, canvas } = this;
    const pack = ({ scene, palette, level }: Layer) =>
      [SCENES.indexOf(scene), PALETTES.indexOf(palette), level] as const;
    program.set("size", canvas.width, canvas.height);
    program.set("time", time);
    program.set("slide", slide);
    program.set("travel", flight.travel);
    program.set("rush", flight.rush);
    program.set("above", ...pack(above));
    program.set("below", ...pack(below));
    program.draw();
  }

  /** Cuts the banner out of the heat, or inks the title into it. focus is its centre, from -0.5 to 0.5. */
  setMark(source: HTMLCanvasElement, focus: number, size: { cap: number; reach: number }, lockup: Lockup, palette: Palette) {
    const { gl } = this.program;
    if (!this.texture) {
      this.texture = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, this.texture);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
      for (const side of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, side, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    }
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
    this.program.set("marked", lockup === "title" ? 2 : 1);
    const hex = parseInt(INK[palette].slice(1), 16);
    this.program.set("ink", (hex >> 16) / 255, ((hex >> 8) & 255) / 255, (hex & 255) / 255);
    this.program.set("focus", focus);
    this.program.set("cap", size.cap);
    this.program.set("reach", size.reach);
  }

  /** Takes the lettering away again. */
  clearMark() {
    this.program.set("marked", 0);
  }

  get lost() {
    return this.program.gl.isContextLost();
  }

  dispose() {
    this.program.gl.deleteTexture(this.texture);
    this.program.dispose();
  }
}
