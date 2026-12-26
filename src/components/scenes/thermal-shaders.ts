/**
 * What the home and the contact scene share: colours, light trails and the
 * bright point. All movement is calculated in the shaders from one clock, so the
 * processor does nothing for each block or trail.
 */

/** The colours of the theme, and what a block of a given heat looks like. */
export const PALETTE = /* glsl */ `
  const vec3 WHITE = vec3(1.0, 0.95, 0.86);
  const vec3 FLAME = vec3(1.0, 0.706, 0.329);
  const vec3 EMBER = vec3(1.0, 0.42, 0.239);
  const vec3 PLASMA = vec3(0.753, 0.518, 0.988);
  const vec3 ICE = vec3(0.49, 0.827, 0.988);

  float hash(float n) { return fract(sin(n * 12.9898) * 43758.5453); }

  /** 1 is just written, 0 is long stored. */
  vec3 heatColor(float heat) {
    vec3 color = mix(ICE * vec3(0.32, 0.5, 0.72), PLASMA * 0.85, smoothstep(0.03, 0.36, heat));
    color = mix(color, EMBER, smoothstep(0.34, 0.66, heat));
    return mix(color, vec3(1.0, 0.6, 0.28), smoothstep(0.74, 1.0, heat));
  }
`;

/**
 * Bends a flat strip along a way through space. `position.x` runs from the front
 * (0) to the end of the trail (1), `position.y` across it.
 */
export const TRAIL = /* glsl */ `
  uniform vec2 viewport;
  varying float vSide;

  vec4 trail(vec3 at, vec3 further, float pixels) {
    vec4 here = projectionMatrix * modelViewMatrix * vec4(at, 1.0);
    vec4 next = projectionMatrix * modelViewMatrix * vec4(further, 1.0);
    vec2 course = (next.xy / next.w - here.xy / here.w) * viewport;
    vec2 across = normalize(vec2(-course.y, course.x) + 1e-5);
    float width = pixels * (1.0 - position.x * 0.8) * 18.0 / here.w;
    here.xy += across * position.y * width / viewport * 2.0 * here.w;
    vSide = position.y;
    return here;
  }
`;

/** Very bright colours go towards white; cut off, orange would turn yellow. */
export const blockFragment = /* glsl */ `
  uniform float strength;
  varying vec3 vColor;
  void main() {
    float top = max(max(vColor.r, vColor.g), max(vColor.b, 1.0));
    vec3 color = mix(vColor / top, vec3(1.0), min((top - 1.0) * 0.3, 0.7));
    gl_FragColor = vec4(color * strength, 1.0);
  }
`;

export const trailFragment = /* glsl */ `
  uniform float strength;
  varying vec3 vColor;
  varying float vSide;
  varying float vAlpha;
  void main() {
    float core = 1.0 - abs(vSide);
    gl_FragColor = vec4(vColor * core * core * vAlpha * strength, 1.0);
  }
`;

/**
 * The bright point. It faces the visitor and stays exactly on its place: moving
 * it towards the camera would shift it away from where the trails end.
 */
export const sunVertex = /* glsl */ `
  uniform float sunSize;
  varying vec2 vAt;
  void main() {
    vAt = position.xy;
    vec4 centre = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0);
    gl_Position = projectionMatrix * (centre + vec4(position.xy * sunSize, 0.0, 0.0));
  }
`;

export const sunFragment = /* glsl */ `
  uniform float beats;
  uniform float strength;
  varying vec2 vAt;
  void main() {
    float d = length(vAt);
    float beat = 0.85 + 0.25 * exp(-fract(beats) * 4.0);
    float edge = 1.0 - smoothstep(0.55, 1.0, d);
    vec3 color = vec3(1.0, 0.92, 0.8) * exp(-d * d * 640.0) * 1.4;
    color += vec3(1.0, 0.62, 0.28) * exp(-d * 17.0) * 0.7;
    color += vec3(1.0, 0.36, 0.2) * exp(-d * 5.5) * 0.26;
    gl_FragColor = vec4(color * beat * edge * strength, 1.0);
  }
`;
