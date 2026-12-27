"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import {
  blockVertex,
  LOG,
  LOG_BLOCKS,
  streamVertex,
} from "@/components/scenes/commit-log-shaders";
import {
  blockFragment,
  trailFragment,
} from "@/components/scenes/thermal-shaders";
import {
  ADDED_LIGHT,
  aim,
  blockGeometry,
  type Spot,
  sunMaterial,
  type ThermalSceneProps,
  ThermalStage,
  trailGeometry,
  usePointer,
} from "@/components/scenes/thermal-stage";

const COMMITS_PER_SECOND = 7;
const STILL_AT = 96.4; // seconds; the picture shown without motion
const TILT = -0.5;
const FLAT = -1.2;
/** The sun is this share of the radius above the middle, seen with this tilt. */
const SUN_HEIGHT = 0.815;
const SUN_ABOVE_CARD = 38; // pixels

const HEAD = new THREE.Vector3(
  Math.cos(LOG.headAngle) * LOG.radius,
  Math.sin(LOG.headAngle) * LOG.radius,
  0.2,
);

function buildParts(streams: number) {
  const time = { value: STILL_AT };
  const commits = { value: STILL_AT * COMMITS_PER_SECOND };
  const viewport = { value: new THREE.Vector2(1, 1) };
  const strength = { value: 1 };
  const uniforms = { time, commits, viewport, strength, head: { value: HEAD } };

  const log = blockGeometry();
  const slots = Float32Array.from({ length: LOG_BLOCKS }, (_, i) => i);
  log.setAttribute("slot", new THREE.InstancedBufferAttribute(slots, 1));

  return {
    clock: { time, commits, viewport, strength },
    geometries: {
      log,
      streams: trailGeometry(streams),
      sun: new THREE.PlaneGeometry(2, 2),
    },
    materials: {
      log: new THREE.ShaderMaterial({
        vertexShader: blockVertex,
        fragmentShader: blockFragment,
        uniforms,
      }),
      streams: new THREE.ShaderMaterial({
        vertexShader: streamVertex,
        fragmentShader: trailFragment,
        uniforms,
        side: THREE.DoubleSide,
        ...ADDED_LIGHT,
      }),
      sun: sunMaterial(commits, strength, 3),
    },
  };
}

/** Where the log stands at the top of the page: around the status card if there is room. */
function startSpot(canvas: HTMLElement, width: number, height: number): Spot {
  const card = document.querySelector("[data-log-anchor]");
  if (width >= 1024 && card) {
    const frame = canvas.getBoundingClientRect();
    const box = card.getBoundingClientRect();
    return {
      x: box.left - frame.left + box.width / 2,
      y: box.top + window.scrollY + box.height / 2,
      radius: Math.max(
        Math.min((frame.right - box.left - box.width / 2) * 0.97, 400),
        (box.height / 2 + SUN_ABOVE_CARD) / SUN_HEIGHT,
      ),
    };
  }
  // Below the introduction, where the least text is.
  if (width >= 640) {
    const radius = width * 0.36;
    const cardTop = card
      ? card.getBoundingClientRect().top + window.scrollY
      : height;
    // In a very tall window it stays beside the card.
    const y = Math.min(height * 0.8, cardTop + radius);
    return { x: width * 0.68, y, radius };
  }
  // On a phone the sun stands in the free space beside the main button.
  const radius = width * 0.42;
  const button = document.querySelector("[data-sun-anchor] > :first-child");
  const box = button?.getBoundingClientRect();
  const sunY = box ? box.top + window.scrollY + box.height / 2 : height * 0.6;
  return { x: width * 0.72, y: sunY + radius * SUN_HEIGHT, radius };
}

/** Where it comes to rest behind the other sections: flat, like a horizon. */
const horizonSpot = (width: number, height: number): Spot => ({
  x: width / 2,
  y: height * 0.86,
  radius: Math.max(width * 0.44, height * 0.5),
});

function CommitLog({
  animate,
  streams,
}: {
  animate: boolean;
  streams: number;
}) {
  const [parts] = useState(() => buildParts(streams));
  const group = useRef<THREE.Group>(null);
  const size = useThree((state) => state.size);
  const canvas = useThree((state) => state.gl.domElement);
  const invalidate = useThree((state) => state.invalidate);
  const pointer = usePointer(animate);
  const lean = useRef({ x: 0, y: 0 });
  const [start, end] = useMemo(
    () => [
      startSpot(canvas, size.width, size.height),
      horizonSpot(size.width, size.height),
    ],
    [canvas, size],
  );

  useEffect(
    () => () => {
      for (const part of Object.values(parts.geometries)) part.dispose();
      for (const part of Object.values(parts.materials)) part.dispose();
    },
    [parts],
  );

  // Without motion a new picture is only needed when the page has moved.
  useEffect(() => {
    if (animate) return;
    const redraw = () => invalidate();
    window.addEventListener("scroll", redraw, { passive: true });
    return () => window.removeEventListener("scroll", redraw);
  }, [animate, invalidate]);

  useFrame(({ camera }, delta) => {
    if (!group.current) return;
    const { time, commits, viewport, strength } = parts.clock;
    viewport.value.set(size.width, size.height);

    // It leaves with the card and sinks to the horizon while the next section
    // comes. Without motion it only scrolls away, like the rest of the page.
    const { lerp, smoothstep } = THREE.MathUtils;
    const way = animate ? smoothstep(window.scrollY / size.height, 0, 1.1) : 0;
    const spot = {
      x: lerp(start.x, end.x, way),
      y: lerp(start.y - window.scrollY, end.y, way),
      radius: lerp(start.radius, end.radius, way),
    };
    group.current.scale.setScalar(aim(camera, size, spot, LOG.radius));
    // Dimmer from the moment it leaves its place, because it passes behind text.
    strength.value = lerp(1, 0.6, Math.min(way * 5, 1));
    if (!animate) return;

    time.value += Math.min(delta, 0.05);
    commits.value = time.value * COMMITS_PER_SECOND;

    const ease = 1 - Math.exp(-Math.min(delta, 0.05) * 3);
    lean.current.x += (pointer.current.x - lean.current.x) * ease;
    lean.current.y += (pointer.current.y - lean.current.y) * ease;
    group.current.rotation.x = lerp(TILT, FLAT, way) + lean.current.y * 0.14;
    group.current.rotation.y = lean.current.x * 0.2;
  });

  return (
    <group ref={group} rotation-x={TILT}>
      <mesh
        geometry={parts.geometries.log}
        material={parts.materials.log}
        frustumCulled={false}
      />
      <mesh
        geometry={parts.geometries.streams}
        material={parts.materials.streams}
        frustumCulled={false}
      />
      <mesh
        position={HEAD}
        geometry={parts.geometries.sun}
        material={parts.materials.sun}
        frustumCulled={false}
        renderOrder={1}
      />
    </group>
  );
}

/**
 * The headline as a picture: everything arrives at once, one point decides, and
 * what leaves it is one ordered log that cools with age.
 */
export default function CommitLogScene(props: ThermalSceneProps) {
  return (
    <ThermalStage {...props}>
      <CommitLog
        animate={props.animate}
        streams={props.lowDetail ? 160 : 420}
      />
    </ThermalStage>
  );
}
