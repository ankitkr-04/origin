"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import {
  blockFragment,
  blockVertex,
  glowFragment,
  glowVertex,
  LOG,
  LOG_BLOCKS,
  streamFragment,
  streamVertex,
} from "@/components/scenes/commit-log-shaders";

const COMMITS_PER_SECOND = 7;
const STILL_AT = 96.4; // seconds; the picture shown without motion
const STREAM_PARTS = 14;
const CAMERA = { fov: 35, distance: 16 };
const TILT = -0.62;

const HEAD = new THREE.Vector3(
  Math.cos(LOG.headAngle) * LOG.radius,
  Math.sin(LOG.headAngle) * LOG.radius,
  0.2,
);

/** Adds light to what is behind it and leaves the page's own background alone. */
const ADDED_LIGHT = {
  transparent: true,
  depthWrite: false,
  blending: THREE.CustomBlending,
  blendSrc: THREE.OneFactor,
  blendDst: THREE.OneFactor,
  blendSrcAlpha: THREE.ZeroFactor,
  blendDstAlpha: THREE.OneFactor,
} as const;

function blockGeometry() {
  const box = new THREE.BoxGeometry(1, 1, 1).translate(0, 0, 0.5);
  const geometry = new THREE.InstancedBufferGeometry();
  geometry.index = box.index;
  geometry.setAttribute("position", box.getAttribute("position"));
  geometry.setAttribute("normal", box.getAttribute("normal"));
  const slots = Float32Array.from({ length: LOG_BLOCKS }, (_, i) => i);
  geometry.setAttribute("slot", new THREE.InstancedBufferAttribute(slots, 1));
  return geometry;
}

/** A ribbon: x runs from its head (0) to its tail (1), y across it. */
function streamGeometry(count: number) {
  const points: number[] = [];
  const index: number[] = [];
  for (let i = 0; i <= STREAM_PARTS; i++) {
    points.push(i / STREAM_PARTS, -1, 0, i / STREAM_PARTS, 1, 0);
    if (i === STREAM_PARTS) break;
    const a = i * 2;
    index.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
  }
  const geometry = new THREE.InstancedBufferGeometry();
  geometry.setIndex(index);
  geometry.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(points, 3),
  );
  const seeds = Float32Array.from({ length: count * 4 }, () => Math.random());
  geometry.setAttribute("seed", new THREE.InstancedBufferAttribute(seeds, 4));
  return geometry;
}

function buildParts(streams: number) {
  const shared = {
    time: { value: STILL_AT },
    commits: { value: STILL_AT * COMMITS_PER_SECOND },
    head: { value: HEAD },
    viewport: { value: new THREE.Vector2(1, 1) },
  };
  return {
    shared,
    geometries: {
      blocks: blockGeometry(),
      streams: streamGeometry(streams),
      glow: new THREE.PlaneGeometry(2, 2),
    },
    materials: {
      blocks: new THREE.ShaderMaterial({
        vertexShader: blockVertex,
        fragmentShader: blockFragment,
        uniforms: shared,
      }),
      streams: new THREE.ShaderMaterial({
        vertexShader: streamVertex,
        fragmentShader: streamFragment,
        uniforms: shared,
        side: THREE.DoubleSide,
        ...ADDED_LIGHT,
      }),
      glow: new THREE.ShaderMaterial({
        vertexShader: glowVertex,
        fragmentShader: glowFragment,
        uniforms: { ...shared, size: { value: 3.4 } },
        depthTest: false,
        ...ADDED_LIGHT,
      }),
    },
  };
}

/** The middle and the radius of the log in pixels: around the status card if there is room. */
function spotFor(width: number, height: number) {
  const card = document.querySelector("[data-log-anchor]");
  if (width >= 1024 && card) {
    const { left, top, width: w, height: h } = card.getBoundingClientRect();
    return {
      x: left + w / 2,
      y: top + window.scrollY + h / 2,
      radius: Math.max(340, Math.min(height * 0.42, 400)),
    };
  }
  // Below the introduction, where the least text is.
  if (width >= 640)
    return { x: width * 0.6, y: height * 0.76, radius: width * 0.4 };
  return { x: width * 0.54, y: height * 0.7, radius: width * 0.46 };
}

function placeFor(width: number, height: number) {
  const { x, y, radius } = spotFor(width, height);
  const unit =
    (2 * CAMERA.distance * Math.tan((CAMERA.fov * Math.PI) / 360)) / height;
  return {
    x: (x - width / 2) * unit,
    y: (height / 2 - y) * unit,
    scale: (radius * unit) / LOG.radius,
  };
}

function CommitLog({
  animate,
  streams,
}: {
  animate: boolean;
  streams: number;
}) {
  const [parts] = useState(() => buildParts(streams));
  const groupRef = useRef<THREE.Group>(null);
  const size = useThree((state) => state.size);
  const place = useMemo(() => placeFor(size.width, size.height), [size]);
  const pointer = useRef({ x: 0, y: 0 });

  useEffect(() => {
    if (!animate) return;
    const follow = (event: PointerEvent) => {
      pointer.current.x = event.clientX / window.innerWidth - 0.5;
      pointer.current.y = event.clientY / window.innerHeight - 0.5;
    };
    window.addEventListener("pointermove", follow, { passive: true });
    return () => window.removeEventListener("pointermove", follow);
  }, [animate]);

  useEffect(
    () => () => {
      for (const part of Object.values(parts.geometries)) part.dispose();
      for (const part of Object.values(parts.materials)) part.dispose();
    },
    [parts],
  );

  useFrame((_, delta) => {
    const group = groupRef.current;
    if (!group) return;
    const { time, commits, viewport } = parts.shared;
    viewport.value.set(size.width, size.height);
    const scrolled = animate ? Math.min(window.scrollY / size.height, 1) : 0;
    if (animate) {
      time.value += Math.min(delta, 0.05);
      commits.value = time.value * COMMITS_PER_SECOND;
    }
    const ease = animate ? 1 - Math.exp(-delta * 3) : 1;
    const { x, y } = pointer.current;
    group.rotation.x +=
      (TILT + y * 0.16 - scrolled * 0.4 - group.rotation.x) * ease;
    group.rotation.y += (0.2 + x * 0.24 - group.rotation.y) * ease;
  });

  return (
    <group
      ref={groupRef}
      position={[place.x, place.y, 0]}
      scale={place.scale}
      rotation={[TILT, 0.2, 0]}
    >
      <mesh
        geometry={parts.geometries.blocks}
        material={parts.materials.blocks}
        frustumCulled={false}
      />
      <mesh
        geometry={parts.geometries.streams}
        material={parts.materials.streams}
        frustumCulled={false}
      />
      <mesh
        position={HEAD}
        geometry={parts.geometries.glow}
        material={parts.materials.glow}
        frustumCulled={false}
        renderOrder={1}
      />
    </group>
  );
}

export interface CommitLogSceneProps {
  animate: boolean;
  lowDetail: boolean;
}

/**
 * The headline as a picture: everything arrives at once, one point decides, and
 * what leaves it is one ordered log that cools with age.
 */
export default function CommitLogScene({
  animate,
  lowDetail,
}: CommitLogSceneProps) {
  return (
    <Canvas
      className="scene-arrive"
      frameloop={animate ? "always" : "demand"}
      dpr={lowDetail ? 1 : [1, 1.5]}
      gl={{ antialias: true, alpha: true, powerPreference: "default" }}
      camera={{ fov: CAMERA.fov, position: [0, 0, CAMERA.distance] }}
      flat
    >
      <CommitLog animate={animate} streams={lowDetail ? 160 : 420} />
    </Canvas>
  );
}
