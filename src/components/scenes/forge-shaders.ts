import { PALETTE, TRAIL } from "@/components/scenes/thermal-shaders";

/** Shaders of the forge on the About and Projects pages. */

/** One work takes this long and is made with three strikes, at these seconds. */
export const WORK_SECONDS = 8;
export const STRIKES = [0.9, 1.75, 2.6];
/** The strikes for a visitor who scrolls: nobody waits for the hammer. */
export const QUICK_STRIKES = [0.16, 0.3, 0.44];

/** The time since each strike, and the heat that is left of it. */
const STRIKE = /* glsl */ `
  uniform float beat; // seconds since this work was begun
  uniform vec3 strikes;
  float since(float strike) { return beat - strike; }
  float glowOf(float seconds) { return seconds < 0.0 ? 0.0 : exp(-seconds * 0.95); }
`;

/** Each block has a place in the work before and in this one. */
export const workVertex = /* glsl */ `
  ${PALETTE}
  ${STRIKE}
  attribute vec4 from;
  attribute vec4 to;
  uniform float sunY;
  attribute vec2 dice; // two random numbers
  varying vec3 vColor;

  void main() {
    float r = dice.x;
    float r2 = dice.y;
    // Every strike moves its own third of the blocks.
    float strike = strikes[int(floor(r * 2.999))];
    float t = clamp((since(strike) - r2 * 0.12) / 0.62, 0.0, 1.0);
    float eased = 1.0 - pow(1.0 - t, 3.0);

    vec3 place = mix(from.xyz, to.xyz, eased);
    float flight = sin(eased * 3.14159);
    vec3 out_ = normalize(vec3(place.x, 0.25, place.z) + 0.001);
    place += out_ * flight * (0.35 + r2 * 0.9) + vec3(0.0, flight * (0.25 + r * 0.7), 0.0);

    // Each strike presses the whole work down for a moment.
    float press = 0.0;
    float heat = 0.0;
    for (int i = 0; i < 3; i++) {
      float s = since(strikes[i]);
      press += s < 0.0 ? 0.0 : exp(-s * 9.0) * cos(s * 26.0) * 0.09;
      heat = max(heat, glowOf(s) * (0.6 + 0.4 * r2));
    }
    place.y = 0.3 + (place.y - 0.3) * (1.0 - press);
    heat *= 1.0 - abs(place.x) * 0.1;
    // The middle cools last, and one part keeps its heat: it is what the work is about.
    heat = max(heat, 0.24 * exp(-dot(place.xz, place.xz) * 0.5) * (0.6 + 0.8 * r));
    float phase = to.w - 2.0;
    float behind = fract(beat * 0.3 - phase); // how long ago the hot thing was here
    float travels = 0.2 + 0.8 * exp(-behind * 7.0);
    float kept = mix(from.w < 1.5 ? from.w : 0.2, to.w < 1.5 ? to.w : travels, eased);
    heat = clamp(max(heat + flight * 0.35, kept * (0.86 + 0.08 * sin(beat * 3.0 + r * 60.0))), 0.0, 1.0);

    float turn = flight * (r - 0.5) * 6.0;
    vec3 local = (position - vec3(0.0, 0.0, 0.5)) * (0.104 + 0.02 * r2);
    vec3 side = normal;
    float c = cos(turn), s = sin(turn);
    mat3 spin = mat3(c, 0.0, -s, 0.0, 1.0, 0.0, s, 0.0, c);
    place += spin * local;
    side = normalize(normalMatrix * (spin * side));

    float light = 0.32 + 0.68 * max(dot(side, normalize(vec3(-0.35, 0.75, 0.55))), 0.0);
    vColor = heatColor(max(heat, 0.05)) * light * (1.0 + heat * 0.75);
    vec3 toSun = vec3(0.0, sunY, 0.0) - place;
    vec3 lit = normalize(normalMatrix * toSun);
    vColor += FLAME * max(dot(side, lit), 0.0) * 0.9 / (1.0 + dot(toSun, toSun) * 0.8);
    vColor += FLAME * exp(-since(strike) * 5.0) * step(0.0, since(strike)) * 0.5;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(place, 1.0);
  }
`;

/** The wheel below: rings of teeth that turn one step with every strike. */
export const wheelVertex = /* glsl */ `
  ${PALETTE}
  ${STRIKE}
  attribute vec4 tooth; // radius, angle, height, length along the ring
  attribute float ring;
  uniform float steps;
  varying vec3 vColor;

  void main() {
    float way = mod(ring, 2.0) < 0.5 ? 1.0 : -1.0;
    float turned = steps * way * 0.16 / (0.55 + ring * 0.2);
    float angle = tooth.y + turned;
    vec3 outward = vec3(cos(angle), 0.0, sin(angle));
    vec3 along = vec3(-outward.z, 0.0, outward.x);

    float wave = 0.0;
    float heat = 0.0;
    for (int i = 0; i < 3; i++) {
      float s = since(strikes[i]);
      if (s < 0.0) continue;
      wave += exp(-pow((tooth.x - s * 4.2) * 2.2, 2.0)) * exp(-s * 1.4);
      heat = max(heat, exp(-s * 1.1) * exp(-tooth.x * 0.55));
    }
    heat = clamp(heat * 0.95 + wave * 0.75, 0.0, 1.0);

    vec3 size = vec3(0.17, tooth.z * (0.8 + wave * 1.5), tooth.w);
    vec3 local = vec3(position.x, position.z, position.y) * size;
    vec3 n = vec3(normal.x, normal.z, normal.y);
    vec3 place = outward * (tooth.x + local.x) + along * local.z + vec3(0.0, local.y - 0.02, 0.0);
    vec3 side = normalize(normalMatrix * (outward * n.x + along * n.z + vec3(0.0, n.y, 0.0)));

    float light = 0.28 + 0.72 * max(dot(side, normalize(vec3(-0.35, 0.75, 0.55))), 0.0);
    light *= mix(0.45, 1.0, position.z);
    vColor = heatColor(max(heat, 0.02)) * light * (0.62 + heat * 0.8);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(place, 1.0);
  }
`;

/** Sparks fly from the point that was hit and fall in an arc. */
export const sparkVertex = /* glsl */ `
  ${PALETTE}
  ${TRAIL}
  ${STRIKE}
  attribute vec4 seed;
  uniform vec3 hit;
  varying vec3 vColor;
  varying float vAlpha;

  vec3 way(float t) {
    float angle = seed.x * 6.2832;
    float speed = 1.6 + seed.y * 3.6;
    vec3 course = vec3(cos(angle) * speed, 0.8 + seed.z * 3.2, sin(angle) * speed);
    vec3 at = hit + course * t + vec3(0.0, -3.4, 0.0) * t * t;
    at.y = abs(at.y - 0.12) * (at.y < 0.12 ? 0.45 : 1.0) + 0.12; // off the wheel again
    return at;
  }

  void main() {
    float s = since(strikes[int(floor(seed.w * 2.999))]);
    float life = 0.7 + seed.y * 0.8;
    float t = max(s - position.x * 0.14, 0.0);
    gl_Position = trail(way(t), way(t + 0.01), 1.1 + seed.z * 1.4);
    vColor = mix(FLAME, EMBER, clamp(t / life * 1.4, 0.0, 1.0));
    vAlpha = step(0.0, s) * (1.0 - smoothstep(life * 0.45, life, s)) * (1.0 - position.x);
  }
`;
