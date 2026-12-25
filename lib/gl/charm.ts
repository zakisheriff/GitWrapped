import type { StatusId } from "../types";
import { createProgram } from "./program";

const SHAPES: StatusId[] = ["committed", "steady", "open", "weekend", "complicated"];

const FRAGMENT = `
precision highp float;
varying vec2 v;
uniform float time, shape;
uniform vec2 turn;
mat2 rot(float a){ float s = sin(a), c = cos(a); return mat2(c, -s, s, c); }
float smin(float a, float b, float k){ float h = clamp(.5 + .5 * (b - a) / k, 0., 1.); return mix(b, a, h) - k * h * (1. - h); }
float torus(vec3 p, float R, float r){ return length(vec2(length(p.xy) - R, p.z)) - r; }
float rings(vec3 p){
  vec3 a = p + vec3(.42, 0., 0.), b = p - vec3(.42, 0., 0.);
  a.yz *= rot(.5); b.yz *= rot(-.9);
  return min(torus(a, .68, .17), torus(b, .68, .17));
}
float heart(vec3 p){
  p.y -= .12; p.x = abs(p.x);
  vec2 q = p.xy / 1.25 + vec2(0., .62);
  float d = q.y + q.x > 1.
    ? length(q - vec2(.25, .75)) - .3536
    : sqrt(min(dot(q - vec2(0., 1.), q - vec2(0., 1.)), dot(q - .5 * max(q.x + q.y, 0.), q - .5 * max(q.x + q.y, 0.)))) * sign(q.x - q.y);
  vec2 w = vec2(d * 1.25 + .2, abs(p.z) - .22);
  return min(max(w.x, w.y), 0.) + length(max(w, 0.)) - .2;
}
float cluster(vec3 p){
  float d = length(p) - .5;
  for (int i = 0; i < 6; i++) {
    float f = float(i), a = f * 1.0472 + time * .15;
    vec3 c = vec3(cos(a) * .86, sin(a) * .86, sin(f * 2.4 + time) * .32);
    d = smin(d, length(p - c) - (.24 + .07 * sin(f * 3.)), .16);
  }
  return d;
}
float moon(vec3 p){
  float d = length(p) - 1.;
  float bite = length(p - vec3(.52, .3, .34)) - .86;
  float crescent = -smin(-d, bite, .12);
  return min(crescent, length((p - vec3(.55, .32, .1))) - .24);
}
float knot(vec3 p){
  float r = length(p.xy), a = atan(p.y, p.x) * 1.5;
  vec2 q = vec2(r - .78, p.z);
  q *= rot(a);
  q.x = abs(q.x) - .3;
  return (length(q) - .165) * .62;
}
float map(vec3 p){
  if (shape < .5) return rings(p);
  if (shape < 1.5) return heart(p) * .8;
  if (shape < 2.5) return cluster(p);
  if (shape < 3.5) return moon(p) * .8;
  return knot(p);
}
vec3 pose(vec3 p){ p.xz *= rot(sin(time * .55) * .55 + turn.x); p.yz *= rot(cos(time * .42) * .28 + turn.y); return p; }
vec3 chrome(float t){
  t = fract(t);
  vec3 c = mix(vec3(.02, .02, .05), vec3(.92, .16, .08), smoothstep(0., .22, t));
  c = mix(c, vec3(1., .42, .66), smoothstep(.22, .4, t));
  c = mix(c, vec3(.96, .25, .12), smoothstep(.42, .55, t));
  c = mix(c, vec3(.12, .7, .22), smoothstep(.56, .68, t));
  c = mix(c, vec3(.12, .4, .98), smoothstep(.7, .84, t));
  return mix(c, vec3(.02, .02, .05), smoothstep(.86, 1., t));
}
void main(){
  vec2 uv = v * 2. - 1.;
  vec3 ro = vec3(0., 0., 4.2), rd = normalize(vec3(uv * .42, -1.));
  float t = 2.4, near = 9.; bool hit = false;
  for (int i = 0; i < 72; i++) {
    float d = map(pose(ro + rd * t));
    near = min(near, d);
    if (d < .002) { hit = true; break; }
    t += d * .9;
    if (t > 6.5) break;
  }
  vec2 e = vec2(.004, 0.);
  if (!hit) {
    float halo = exp(-dot(uv, uv) * 2.6) * .55;
    vec3 c = mix(vec3(.18, .55, .6), vec3(.52, .3, .92), .5 + .5 * sin(uv.x * 2. + uv.y * 3. + time * .6));
    halo *= 1. - smoothstep(.75, 1., length(uv));
    gl_FragColor = vec4(c * halo, halo);
    return;
  }
  vec3 p = ro + rd * t;
  vec3 n = normalize(vec3(
    map(pose(p + e.xyy)) - map(pose(p - e.xyy)),
    map(pose(p + e.yxy)) - map(pose(p - e.yxy)),
    map(pose(p + e.yyx)) - map(pose(p - e.yyx))));
  vec3 r = reflect(rd, n);
  float facing = max(dot(n, -rd), 0.);
  vec3 color = chrome(r.y * .52 + r.x * .16 + .36 + facing * .12);
  color += vec3(.25, .5, 1.) * pow(1. - facing, 3.) * .8;
  color += pow(max(dot(r, normalize(vec3(.4, .8, .6))), 0.), 40.) * .7;
  color += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - .5) * .09;
  gl_FragColor = vec4(color, 1.);
}`;

/** The chrome keepsake on the commit status chapter. */
export function createCharm(canvas: HTMLCanvasElement, status: StatusId) {
  const program = createProgram(canvas, FRAGMENT, true);
  if (!program) return null;
  return {
    draw(time: number, turnX = 0, turnY = 0) {
      program.set("time", time);
      program.set("shape", SHAPES.indexOf(status));
      program.set("turn", turnX, turnY);
      program.draw();
    },
    dispose: program.dispose,
  };
}
