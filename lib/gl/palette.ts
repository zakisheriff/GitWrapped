export const PALETTES = ["violet", "coral", "lime"] as const;
export type Palette = (typeof PALETTES)[number];

/** The type colour that sits on top of each heat map. */
export const INK: Record<Palette, string> = {
  violet: "#9d97f7",
  coral: "#fb8b7c",
  lime: "#cbf26a",
};

/** Heat ramps shared by both shaders: 0 is the page, 1 is the hottest core. */
export const RAMP_GLSL = `
vec3 ramp5(float t, vec3 a, vec3 b, vec3 c, vec3 d, vec3 e){
  vec3 base = vec3(.108,.108,.112);
  t = clamp(t, 0., 1.) * 5.;
  vec3 r = mix(base, a, smoothstep(0., 1., t));
  r = mix(r, b, smoothstep(1., 2., t));
  r = mix(r, c, smoothstep(2., 3., t));
  r = mix(r, d, smoothstep(3., 4., t));
  return mix(r, e, smoothstep(4., 5., t));
}
vec3 heat(float palette, float t){
  if (palette < .5) return ramp5(t, vec3(.30,.22,.84), vec3(.55,.72,.98), vec3(.36,.49,.06), vec3(.52,.80,.86), vec3(.93,.96,.80));
  if (palette < 1.5) return ramp5(t, vec3(.46,.12,.11), vec3(.92,.28,.20), vec3(.13,.74,.25), vec3(.16,.47,.95), vec3(.66,.97,.98));
  return ramp5(t, vec3(.16,.38,.05), vec3(.95,.31,.22), vec3(.49,.46,.96), vec3(.67,.86,.99), vec3(.13,.74,.77));
}`;
