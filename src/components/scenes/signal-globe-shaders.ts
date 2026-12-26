import { PALETTE, TRAIL } from "@/components/scenes/thermal-shaders";

/** Shaders of the contact scene: signals go out from one place to everywhere. */

export const GLOBE_RADIUS = 4;

/** A signal starts from home this often, in seconds. */
export const SIGNAL_EVERY = 4;

export const landVertex = /* glsl */ `
  ${PALETTE}
  attribute vec3 spot;
  uniform float time;
  uniform vec3 home;
  varying vec3 vColor;

  void main() {
    float angle = acos(clamp(dot(spot, home), -1.0, 1.0));

    // Rings of heat run over the globe and lift the ground a little.
    float ring = 0.0;
    for (int i = 0; i < 2; i++) {
      float age = fract(time / ${SIGNAL_EVERY.toFixed(1)} * 0.5 + float(i) * 0.5);
      float front = age * 3.3;
      ring += exp(-pow((angle - front) * 6.0, 2.0)) * (1.0 - age * 0.75);
    }
    float heat = clamp(exp(-angle * 4.2) * 0.95 + ring * 0.5, 0.0, 1.0);

    vec3 east = normalize(cross(vec3(0.0, 1.0, 0.0), spot));
    vec3 north = cross(spot, east);
    float height = 0.04 + hash(dot(spot, vec3(17.0, 31.0, 47.0))) * 0.06 + heat * 0.17;
    vec3 size = vec3(0.092, 0.092, height);
    vec3 local = position * size;
    vec3 place = spot * (${GLOBE_RADIUS.toFixed(1)} + local.z) + east * local.x + north * local.y;

    vec3 side = normalize(normalMatrix * (east * normal.x + north * normal.y + spot * normal.z));
    vec3 up = normalize(normalMatrix * spot);
    float light = 0.3 + 0.7 * max(dot(side, normalize(vec3(-0.4, 0.55, 0.75))), 0.0);
    light *= mix(0.5, 1.0, position.z);

    vColor = heatColor(max(heat, 0.06)) * light * (0.95 + heat * 0.6);
    vColor += FLAME * exp(-angle * 5.0) * 0.5 * position.z;
    vColor *= smoothstep(-0.05, 0.5, up.z); // darker towards the edge of the globe
    gl_Position = projectionMatrix * modelViewMatrix * vec4(place, 1.0);
  }
`;

export const seaVertex = /* glsl */ `
  varying vec3 vUp;
  varying vec3 vSpot;
  void main() {
    vSpot = normal;
    vUp = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const seaFragment = /* glsl */ `
  uniform vec3 home;
  varying vec3 vUp;
  varying vec3 vSpot;
  void main() {
    float edge = pow(1.0 - max(vUp.z, 0.0), 3.0);
    float near = exp(-acos(clamp(dot(normalize(vSpot), home), -1.0, 1.0)) * 2.8);
    vec3 color = vec3(0.022, 0.04, 0.078);
    color += vec3(0.49, 0.827, 0.988) * edge * 0.34;
    color += vec3(1.0, 0.42, 0.239) * near * 0.2;
    gl_FragColor = vec4(color, 1.0);
  }
`;

export const signalVertex = /* glsl */ `
  ${PALETTE}
  ${TRAIL}
  attribute vec4 seed;
  attribute vec3 target;
  uniform float time;
  uniform vec3 home;
  varying vec3 vColor;
  varying float vAlpha;

  /** Along the shortest way over the globe, higher the further it goes. */
  vec3 way(float t) {
    float angle = acos(clamp(dot(home, target), -1.0, 1.0));
    vec3 ground = (home * sin((1.0 - t) * angle) + target * sin(t * angle)) / sin(angle);
    return ground * (${(GLOBE_RADIUS + 0.12).toFixed(2)} + sin(t * 3.14159) * angle * (0.24 + seed.y * 0.26));
  }

  void main() {
    float period = 3.6 + seed.z * 3.4;
    float progress = fract(time / period + seed.w * 7.13) * 1.35;
    float t = clamp(progress - position.x * 0.32, 0.0, 1.0);
    gl_Position = trail(way(t), way(t + 0.004), 1.3 + seed.x * 1.3);

    vColor = mix(FLAME, EMBER, smoothstep(0.0, 0.35, t));
    vColor = mix(vColor, PLASMA, smoothstep(0.35, 0.7, t));
    vColor = mix(vColor, ICE, smoothstep(0.7, 1.0, t));
    vAlpha = (1.0 - position.x) * (1.0 - smoothstep(1.0, 1.35, progress)) * 0.95;
  }
`;
