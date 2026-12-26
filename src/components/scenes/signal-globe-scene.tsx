"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { directionOf, landSpots } from "@/components/scenes/land-spots";
import {
  GLOBE_RADIUS,
  landVertex,
  SIGNAL_EVERY,
  seaFragment,
  seaVertex,
  signalVertex,
} from "@/components/scenes/signal-globe-shaders";
import {
  blockFragment,
  trailFragment,
} from "@/components/scenes/thermal-shaders";
import {
  ADDED_LIGHT,
  aim,
  blockGeometry,
  sunMaterial,
  type ThermalSceneProps,
  ThermalStage,
  trailGeometry,
  usePointer,
} from "@/components/scenes/thermal-stage";

const STILL_AT = 41.3; // seconds; the picture shown without motion
const HOME_LONGITUDE = 79;
const HOME = new THREE.Vector3(...directionOf(22, HOME_LONGITUDE));

/** India stands left of the middle, so signals can be seen on both sides. */
const TURN = ((-HOME_LONGITUDE - 14) * Math.PI) / 180;
const TILT = 0.2;
const SWAY = 0.22;
const LEAN = 0.4;

/** A random place on land for each signal, not too close to home. */
function pickTargets(land: Float32Array, count: number) {
  const targets = new Float32Array(count * 3);
  const spot = new THREE.Vector3();
  for (let i = 0; i < count; i++) {
    do {
      const pick = Math.floor((Math.random() * land.length) / 3);
      spot.fromArray(land, pick * 3);
    } while (spot.angleTo(HOME) < 0.35 || spot.angleTo(HOME) > 2.4);
    spot.toArray(targets, i * 3);
  }
  return targets;
}

/** Leaves out the land that stays behind the globe however far it sways. */
function inSight(land: Float32Array) {
  const front = new THREE.Vector3(0, 0, 1)
    .applyEuler(new THREE.Euler(-TILT, 0, 0))
    .applyEuler(new THREE.Euler(0, -TURN, 0));
  const spot = new THREE.Vector3();
  const seen: number[] = [];
  for (let i = 0; i < land.length; i += 3) {
    spot.fromArray(land, i);
    if (spot.angleTo(front) < Math.PI / 2 + SWAY + LEAN / 2) seen.push(...spot);
  }
  return new Float32Array(seen);
}

function buildParts(signals: number) {
  const time = { value: STILL_AT };
  const beats = { value: 0 };
  const viewport = { value: new THREE.Vector2(1, 1) };
  const strength = { value: 1 };
  const uniforms = { time, viewport, strength, home: { value: HOME } };

  const everywhere = landSpots();
  const spots = inSight(everywhere);
  const land = blockGeometry();
  land.setAttribute("spot", new THREE.InstancedBufferAttribute(spots, 3));
  const trails = trailGeometry(signals);
  trails.setAttribute(
    "target",
    new THREE.InstancedBufferAttribute(pickTargets(everywhere, signals), 3),
  );

  return {
    clock: { time, beats, viewport },
    geometries: {
      land,
      signals: trails,
      sea: new THREE.SphereGeometry(GLOBE_RADIUS, 64, 48),
      sun: new THREE.PlaneGeometry(2, 2),
    },
    materials: {
      land: new THREE.ShaderMaterial({
        vertexShader: landVertex,
        fragmentShader: blockFragment,
        uniforms,
      }),
      sea: new THREE.ShaderMaterial({
        vertexShader: seaVertex,
        fragmentShader: seaFragment,
        uniforms,
      }),
      signals: new THREE.ShaderMaterial({
        vertexShader: signalVertex,
        fragmentShader: trailFragment,
        uniforms,
        side: THREE.DoubleSide,
        ...ADDED_LIGHT,
      }),
      sun: sunMaterial(beats, strength, 2.4),
    },
  };
}

function spotFor(width: number, height: number) {
  if (width >= 460)
    return {
      x: width * 0.57,
      y: height * 0.53,
      radius: Math.min(height * 0.34, width * 0.38),
    };
  return { x: width * 0.6, y: height * 0.72, radius: width * 0.56 };
}

function Globe({ animate, signals }: { animate: boolean; signals: number }) {
  const [parts] = useState(() => buildParts(signals));
  const group = useRef<THREE.Group>(null);
  const size = useThree((state) => state.size);
  const pointer = usePointer(animate);

  useEffect(
    () => () => {
      for (const part of Object.values(parts.geometries)) part.dispose();
      for (const part of Object.values(parts.materials)) part.dispose();
    },
    [parts],
  );

  useFrame(({ camera }, delta) => {
    if (!group.current) return;
    const { time, beats, viewport } = parts.clock;
    viewport.value.set(size.width, size.height);
    const spot = spotFor(size.width, size.height);
    group.current.scale.setScalar(aim(camera, size, spot, GLOBE_RADIUS));
    if (!animate) return;
    time.value += Math.min(delta, 0.05);
    beats.value = (time.value * 2) / SIGNAL_EVERY;

    const ease = 1 - Math.exp(-Math.min(delta, 0.05) * 3);
    const { x, y } = pointer.current;
    const { rotation } = group.current;
    // It sways and does not spin: home always stays in sight.
    const sway = Math.sin(time.value * 0.16) * SWAY;
    rotation.x += (TILT + y * 0.2 - rotation.x) * ease;
    rotation.y += (TURN + sway + x * LEAN - rotation.y) * ease;
  });

  return (
    <group ref={group} rotation={[TILT, TURN, 0]}>
      <mesh geometry={parts.geometries.sea} material={parts.materials.sea} />
      <mesh
        geometry={parts.geometries.land}
        material={parts.materials.land}
        frustumCulled={false}
      />
      <mesh
        geometry={parts.geometries.signals}
        material={parts.materials.signals}
        frustumCulled={false}
      />
      <mesh
        position={HOME.clone().multiplyScalar(GLOBE_RADIUS + 0.12)}
        geometry={parts.geometries.sun}
        material={parts.materials.sun}
        frustumCulled={false}
        renderOrder={1}
      />
    </group>
  );
}

/** "Based in India. Building for anywhere.": signals go out over the globe. */
export default function SignalGlobeScene(props: ThermalSceneProps) {
  return (
    <ThermalStage {...props}>
      <Globe animate={props.animate} signals={props.lowDetail ? 36 : 80} />
    </ThermalStage>
  );
}
