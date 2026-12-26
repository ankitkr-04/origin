import { PALETTE, TRAIL } from "@/components/scenes/thermal-shaders";

/**
 * Shaders of the home scene.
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
  /** Where the commit point sits on the rim, in radians: at the top. */
  headAngle: Math.PI / 2,
} as const;

/** How much closer to the centre the spiral gets with each radian. */
const SHRINK = LOG.pitch / (Math.PI * 2);

export const LOG_BLOCKS = Math.floor(
  (LOG.radius ** 2 - LOG.innerRadius ** 2) / (2 * SHRINK) / LOG.spacing,
);

const glsl = (value: number) => value.toFixed(5);

export const blockVertex = /* glsl */ `
  ${PALETTE}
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
    vec3 place = centre + vec3(outward * local.x + along * local.y, local.z);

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

export const streamVertex = /* glsl */ `
  ${PALETTE}
  ${TRAIL}
  attribute vec4 seed;
  uniform float time;
  uniform vec3 head;
  varying vec3 vColor;
  varying float vAlpha;

  /** The way of one request. They come from one side and flow into the log. */
  vec3 way(float t, float lost) {
    float angle = mix(-0.12, 1.75, seed.x);
    float far = 6.0 + seed.y * 8.0;
    vec3 from = head + vec3(cos(angle) * far, sin(angle) * far * 0.75, mix(-2.5, 4.5, seed.z));
    vec3 bendA = mix(from, head, 0.5) + vec3(1.0, 0.0, 0.0) * far * 0.12;
    vec3 bendB = head + vec3(2.0 + seed.y, 0.25 * angle, (seed.z - 0.5) * 0.5);
    float r = 1.0 - t;
    vec3 p = from * r * r * r + bendA * 3.0 * r * r * t + bendB * 3.0 * r * t * t + head * t * t * t;
    p += sin(vec3(5.0, 6.0, 4.0) * t + seed.xyz * 20.0 + time * 0.4) * 0.3 * r * r * t * 4.0;
    // Only one can win a place. The others turn away before they reach it.
    vec3 away = vec3(-0.25, 0.8, 0.5 - seed.y * 0.6);
    return p + away * lost * pow(smoothstep(0.6, 1.0, t), 1.6) * 2.4;
  }

  void main() {
    float period = 3.2 + seed.z * 3.6;
    float progress = fract(time / period + seed.w * 7.13) * 1.22;
    float lost = step(0.72, fract(seed.w * 31.7));
    float t = clamp(progress - position.x * (0.09 + seed.y * 0.13), 0.0, 1.0);
    t = mix(t, t * t, 0.55);

    gl_Position = trail(way(t, lost), way(t + 0.004, lost), 1.0 + seed.x * 1.6);

    vColor = mix(mix(EMBER, FLAME, seed.y), vec3(1.0, 0.36, 0.5), step(0.8, seed.z));
    vColor = mix(vColor, ICE * 0.55, lost * smoothstep(0.55, 0.85, t));
    vAlpha = (1.0 - position.x) * smoothstep(0.02, 0.3, t);
    vAlpha *= 1.0 - smoothstep(mix(0.995, 0.8, lost), 1.0, t);
    vAlpha *= smoothstep(3.0, 7.0, gl_Position.w) * 0.85;
  }
`;
