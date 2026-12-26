/**
 * Shaders of the home scene. All movement is calculated here from one clock, so
 * the processor does nothing for each block or stream.
 *
 * The log is one spiral. A block's age is its distance along the spiral, so the
 * whole log moves on by one place with every commit and keeps its order.
 */

/** The shape of the log, shared with the scene. Lengths in scene units. */
export const LOG = {
  radius: 4.1,
  innerRadius: 1.4,
  /** Between two turns. */
  pitch: 0.36,
  /** Between two blocks along the spiral. */
  spacing: 0.15,
  /** Where the commit point sits on the rim, in radians. */
  headAngle: 0.62,
} as const;

/** How much closer to the centre the spiral gets with each radian. */
const SHRINK = LOG.pitch / (Math.PI * 2);

export const LOG_BLOCKS = Math.floor(
  (LOG.radius ** 2 - LOG.innerRadius ** 2) / (2 * SHRINK) / LOG.spacing,
);

const glsl = (value: number) => value.toFixed(5);

const COMMON = /* glsl */ `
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
    return mix(color, FLAME, smoothstep(0.74, 1.0, heat));
  }
`;

export const blockVertex = /* glsl */ `
  ${COMMON}
  attribute float slot;
  uniform float commits;
  uniform vec3 head;
  varying vec3 vColor;

  void main() {
    // Kept small, or a phone loses precision after an hour.
    float id = mod(floor(commits) - slot, 4096.0);
    float age = slot + fract(commits);
    float share = age / ${glsl(LOG_BLOCKS)};

    float turnRadius = sqrt(${glsl(LOG.radius ** 2)} - ${glsl(2 * SHRINK * LOG.spacing)} * age);
    float angle = ${glsl(LOG.headAngle)} + (${glsl(LOG.radius)} - turnRadius) / ${glsl(SHRINK)};
    vec2 outward = vec2(cos(angle), sin(angle));
    vec2 along = vec2(-outward.y, outward.x);

    // A sealed segment runs through the log as a wave from the commit point.
    float wave = fract(commits / 32.0) * 11.0;
    vec3 centre = vec3(outward * turnRadius, 0.0);
    float crest = exp(-pow((distance(centre, head) - wave) * 1.5, 2.0)) * (1.0 - wave / 11.0);

    float heat = exp(-share * 5.2);
    float landed = smoothstep(0.0, 1.0, age);
    float gap = step(0.5, mod(id, 32.0)); // one empty place between segments
    float leaving = 1.0 - smoothstep(0.86, 1.0, share);
    float height = mix(0.07, 0.3, hash(id)) * (0.75 + heat * 1.1) + crest * 0.4;

    vec3 size = vec3(${glsl(LOG.pitch * 0.62)}, ${glsl(LOG.spacing * 0.7)}, height) * landed * gap * leaving;
    vec3 local = position * size;
    vec3 place = centre + vec3(outward * local.x + along * local.y, local.z + (1.0 - landed) * 0.9);

    vec3 side = normalize(vec3(outward * normal.x + along * normal.y, normal.z));
    vec3 toHead = head + vec3(0.0, 0.0, 0.7) - place;
    float glow = max(dot(side, normalize(toHead)), 0.0) / (1.0 + dot(toHead, toHead) * 0.9);
    float light = 0.26 + 0.74 * max(dot(side, normalize(vec3(-0.35, 0.55, 0.8))), 0.0);
    light *= mix(0.45, 1.0, position.z); // darker towards the ground

    vColor = heatColor(heat) * light * (0.55 + heat * 0.6);
    vColor += FLAME * glow * 1.9;
    vColor += mix(ICE, PLASMA, heat) * crest * 0.5 * position.z;
    vColor = mix(vColor, WHITE, (1.0 - smoothstep(0.0, 5.0, age)) * 0.75);
    vColor *= 0.35 + 0.65 * leaving;

    gl_Position = projectionMatrix * modelViewMatrix * vec4(place, 1.0);
  }
`;

export const blockFragment = /* glsl */ `
  varying vec3 vColor;
  void main() { gl_FragColor = vec4(vColor, 1.0); }
`;

export const streamVertex = /* glsl */ `
  ${COMMON}
  attribute vec4 seed;
  uniform float time;
  uniform vec3 head;
  uniform vec2 viewport;
  varying vec3 vColor;
  varying float vSide;
  varying float vAlpha;

  /** The way of one request, from anywhere to the commit point. */
  vec3 way(float t, float lost) {
    float angle = seed.x * 6.2832;
    float far = 7.0 + seed.y * 7.0;
    vec3 from = vec3(cos(angle) * far, sin(angle) * far * 0.8, mix(-3.0, 6.0, seed.z));
    vec3 before = vec3(sin(${glsl(LOG.headAngle)}), -cos(${glsl(LOG.headAngle)}), 0.35);
    vec3 bendA = mix(from, head, 0.45) + (vec3(seed.y, seed.z, seed.x) - 0.5) * 6.0;
    vec3 bendB = head + before * (1.4 + seed.y * 2.2) + (vec3(seed.z, seed.x, seed.y) - 0.5) * 1.6;
    float r = 1.0 - t;
    vec3 p = from * r * r * r + bendA * 3.0 * r * r * t + bendB * 3.0 * r * t * t + head * t * t * t;
    p += sin(vec3(5.0, 6.0, 4.0) * t + seed.xyz * 20.0 + time * 0.4) * 0.35 * r * t * 4.0;
    // Only one can win a place. The others turn away before they reach it.
    vec3 away = normalize(vec3(0.75, -0.2 + seed.z, 0.6 - seed.y));
    return p + away * lost * pow(smoothstep(0.62, 1.0, t), 1.6) * 3.2;
  }

  void main() {
    float period = 3.2 + seed.z * 3.6;
    float progress = fract(time / period + seed.w * 7.13) * 1.22;
    float lost = step(0.66, fract(seed.w * 31.7));
    float length = 0.09 + seed.y * 0.13;
    float t = clamp(progress - position.x * length, 0.0, 1.0);
    t = mix(t, t * t, 0.55);

    vec4 here = projectionMatrix * modelViewMatrix * vec4(way(t, lost), 1.0);
    vec4 next = projectionMatrix * modelViewMatrix * vec4(way(t + 0.004, lost), 1.0);
    vec2 course = (next.xy / next.w - here.xy / here.w) * viewport;
    vec2 across = normalize(vec2(-course.y, course.x) + 1e-5);
    float width = (1.0 + seed.x * 1.6) * (1.0 - position.x * 0.8) * 18.0 / here.w;
    here.xy += across * position.y * width / viewport * 2.0 * here.w;
    gl_Position = here;

    vColor = mix(mix(EMBER, FLAME, seed.y), vec3(1.0, 0.36, 0.5), step(0.8, seed.x));
    vColor = mix(vColor, ICE * 0.55, lost * smoothstep(0.55, 0.85, t));
    vSide = position.y;
    vAlpha = (1.0 - position.x) * smoothstep(0.02, 0.3, t);
    vAlpha *= 1.0 - smoothstep(mix(0.995, 0.8, lost), 1.0, t);
    vAlpha *= smoothstep(3.0, 7.0, here.w) * 0.85;
  }
`;

export const streamFragment = /* glsl */ `
  varying vec3 vColor;
  varying float vSide;
  varying float vAlpha;
  void main() {
    float core = 1.0 - abs(vSide);
    gl_FragColor = vec4(vColor * core * core * vAlpha, 1.0);
  }
`;

/** The glow of the commit point. It always faces the visitor. */
export const glowVertex = /* glsl */ `
  uniform float size;
  varying vec2 vAt;
  void main() {
    vAt = position.xy;
    vec4 centre = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0);
    gl_Position = projectionMatrix * (centre + vec4(position.xy * size, 0.6, 0.0));
  }
`;

export const glowFragment = /* glsl */ `
  uniform float commits;
  varying vec2 vAt;
  void main() {
    float d = length(vAt);
    float beat = 0.8 + 0.35 * exp(-fract(commits) * 4.0);
    float edge = 1.0 - smoothstep(0.55, 1.0, d);
    vec3 color = vec3(1.0, 0.92, 0.8) * exp(-d * d * 520.0) * 1.5;
    color += vec3(1.0, 0.62, 0.28) * exp(-d * 15.0) * 0.8;
    color += vec3(1.0, 0.36, 0.2) * exp(-d * 5.0) * 0.32;
    gl_FragColor = vec4(color * beat * edge, 1.0);
  }
`;
