import * as THREE from "three";
import {
  sparkVertex,
  wheelVertex,
  workVertex,
} from "@/components/scenes/forge-shaders";
import {
  blockFragment,
  trailFragment,
} from "@/components/scenes/thermal-shaders";
import {
  ADDED_LIGHT,
  blockGeometry,
  sunMaterial,
  trailGeometry,
} from "@/components/scenes/thermal-stage";
import {
  FORGE_BLOCKS,
  placesOf,
  rawMaterial,
  type Work,
} from "@/lib/forge/blocks";

export const WHEEL_RADIUS = 3.6;
/** How high the sun that is the hammer stands. */
const SUN_UP = 4.3;
const SUN_DOWN = 3;
const LIFT_SECONDS = 0.55;
const FALL_SECONDS = 0.17;
const HIT = new THREE.Vector3(0, 1.3, 0);

/** The rings of the wheel, from the middle outwards. */
const RINGS = [
  { radius: 0.55, teeth: 14, height: 0.1 },
  { radius: 0.95, teeth: 26, height: 0.16 },
  { radius: 1.35, teeth: 36, height: 0.1 },
  { radius: 1.75, teeth: 48, height: 0.2 },
  { radius: 2.15, teeth: 56, height: 0.1 },
  { radius: 2.55, teeth: 30, height: 0.3 },
  { radius: 2.95, teeth: 78, height: 0.1 },
  { radius: 3.35, teeth: 44, height: 0.24 },
];

/** The sun is lifted slowly and falls fast on each strike. */
export function sunHeight(beat: number, strikes: number[]) {
  const { lerp, smoothstep } = THREE.MathUtils;
  const last = strikes.findLast((strike) => strike <= beat);
  const next = strikes.find((strike) => strike > beat);
  const lift =
    last === undefined ? 1 : Math.min((beat - last) / LIFT_SECONDS, 1);
  const height = lerp(SUN_DOWN, SUN_UP, 1 - (1 - lift) ** 3);
  if (next === undefined) return height;
  const fall = smoothstep(beat, next - FALL_SECONDS, next) ** 2;
  return lerp(height, SUN_DOWN, fall);
}

function wheelGeometry() {
  const teeth: number[] = [];
  const rings: number[] = [];
  RINGS.forEach(({ radius, teeth: count, height }, ring) => {
    const step = (Math.PI * 2) / count;
    for (let i = 0; i < count; i++) {
      teeth.push(radius, i * step, height, radius * step * 0.74);
      rings.push(ring);
    }
  });
  const geometry = blockGeometry();
  geometry.setAttribute(
    "tooth",
    new THREE.InstancedBufferAttribute(new Float32Array(teeth), 4),
  );
  geometry.setAttribute(
    "ring",
    new THREE.InstancedBufferAttribute(new Float32Array(rings), 1),
  );
  return geometry;
}

export function buildForge(works: Work[], strikes: number[], sparks: number) {
  const strength = { value: 1 };
  const clock = {
    beat: { value: 0 },
    steps: { value: 0 },
    sunY: { value: SUN_UP },
    viewport: { value: new THREE.Vector2(1, 1) },
  };
  const uniforms = {
    ...clock,
    strength,
    strikes: { value: new THREE.Vector3(...strikes) },
    hit: { value: HIT },
  };

  const from = new THREE.InstancedBufferAttribute(rawMaterial(), 4);
  const to = new THREE.InstancedBufferAttribute(rawMaterial(), 4);
  const dice = new THREE.InstancedBufferAttribute(
    Float32Array.from({ length: FORGE_BLOCKS * 2 }, () => Math.random()),
    2,
  );
  const work = blockGeometry();
  work.setAttribute("from", from);
  work.setAttribute("to", to);
  work.setAttribute("dice", dice);

  const solid = (vertexShader: string) =>
    new THREE.ShaderMaterial({
      vertexShader,
      fragmentShader: blockFragment,
      uniforms,
    });
  const places = works.map(placesOf);

  /** Starts another work from where every block is at this moment. */
  function begin(next: number) {
    for (let i = 0; i < FORGE_BLOCKS; i++) {
      // The same way as in the shader, without the flight.
      const strike = strikes[Math.floor(dice.array[i * 2] * 2.999)];
      const since = clock.beat.value - strike - dice.array[i * 2 + 1] * 0.12;
      const t = THREE.MathUtils.clamp(since / 0.62, 0, 1);
      const moved = 1 - (1 - t) ** 3;
      for (let k = 0; k < 4; k++) {
        const j = i * 4 + k;
        const way = k === 3 ? Math.round(moved) : moved;
        from.array[j] += (to.array[j] - from.array[j]) * way;
      }
    }
    to.copyArray(places[next]);
    from.needsUpdate = true;
    to.needsUpdate = true;
  }

  return {
    clock,
    begin,
    geometries: {
      work,
      wheel: wheelGeometry(),
      sparks: trailGeometry(sparks),
      sun: new THREE.PlaneGeometry(2, 2),
    },
    materials: {
      work: solid(workVertex),
      wheel: solid(wheelVertex),
      sparks: new THREE.ShaderMaterial({
        vertexShader: sparkVertex,
        fragmentShader: trailFragment,
        uniforms,
        side: THREE.DoubleSide,
        ...ADDED_LIGHT,
      }),
      sun: sunMaterial({ value: 0.5 }, strength, 2.2),
    },
  };
}
