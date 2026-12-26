"use client";

import { Canvas } from "@react-three/fiber";
import { type ReactNode, useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { sunFragment, sunVertex } from "@/components/scenes/thermal-shaders";
import { useIntersectionObserver } from "@/hooks/use-intersection-observer";

const FIELD_OF_VIEW = 35;
const CAMERA_DISTANCE = 16;

/** Adds light to what is behind it and leaves the page's own background alone. */
export const ADDED_LIGHT = {
  transparent: true,
  depthWrite: false,
  blending: THREE.CustomBlending,
  blendSrc: THREE.OneFactor,
  blendDst: THREE.OneFactor,
  blendSrcAlpha: THREE.ZeroFactor,
  blendDstAlpha: THREE.OneFactor,
} as const;

/** A box on the ground, drawn once for each instance. */
export function blockGeometry() {
  const box = new THREE.BoxGeometry(1, 1, 1).translate(0, 0, 0.5);
  const geometry = new THREE.InstancedBufferGeometry();
  geometry.index = box.index;
  geometry.setAttribute("position", box.getAttribute("position"));
  geometry.setAttribute("normal", box.getAttribute("normal"));
  return geometry;
}

const TRAIL_PARTS = 16;

/** The strip for `trail()`, with four random numbers for each instance. */
export function trailGeometry(count: number) {
  const points: number[] = [];
  const index: number[] = [];
  for (let i = 0; i <= TRAIL_PARTS; i++) {
    points.push(i / TRAIL_PARTS, -1, 0, i / TRAIL_PARTS, 1, 0);
    if (i === TRAIL_PARTS) break;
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

type Uniform = { value: number };

export function sunMaterial(beats: Uniform, strength: Uniform, size: number) {
  return new THREE.ShaderMaterial({
    vertexShader: sunVertex,
    fragmentShader: sunFragment,
    uniforms: { beats, strength, sunSize: { value: size } },
    depthTest: false,
    ...ADDED_LIGHT,
  });
}

export type Spot = { x: number; y: number; radius: number };

/**
 * Shows the middle of the scene at a spot of the canvas, given in pixels, and
 * returns the scale of a group with the given radius. The picture is moved, not
 * the group: beside the middle of the view, perspective would distort it.
 */
export function aim(
  camera: THREE.Camera,
  { width, height }: { width: number; height: number },
  { x, y, radius }: Spot,
  sceneRadius: number,
) {
  if (camera instanceof THREE.PerspectiveCamera) {
    const left = width / 2 - x;
    const top = height / 2 - y;
    camera.setViewOffset(width, height, left, top, width, height);
  }
  const unit =
    (2 * CAMERA_DISTANCE * Math.tan((FIELD_OF_VIEW * Math.PI) / 360)) / height;
  return (radius * unit) / sceneRadius;
}

/** Where the mouse is, from -0.5 to 0.5. Stays in the middle without motion. */
export function usePointer(active: boolean) {
  const pointer = useRef({ x: 0, y: 0 });
  useEffect(() => {
    if (!active) return;
    const follow = (event: PointerEvent) => {
      pointer.current.x = event.clientX / window.innerWidth - 0.5;
      pointer.current.y = event.clientY / window.innerHeight - 0.5;
    };
    window.addEventListener("pointermove", follow, { passive: true });
    return () => window.removeEventListener("pointermove", follow);
  }, [active]);
  return pointer;
}

export interface ThermalSceneProps {
  animate: boolean;
  lowDetail: boolean;
  /** Nothing moves any more: draws only when something changes. */
  resting?: boolean;
}

/** The canvas of a scene. It draws only while it can be seen. */
export function ThermalStage({
  animate,
  lowDetail,
  resting = false,
  children,
}: ThermalSceneProps & { children: ReactNode }) {
  const frame = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);
  useIntersectionObserver(frame, (entry) => setVisible(entry.isIntersecting));

  return (
    <div ref={frame} className="scene-arrive size-full">
      <Canvas
        frameloop={
          !animate || resting ? "demand" : visible ? "always" : "never"
        }
        // The scenes never ask where the canvas is, so scrolling costs nothing.
        resize={{ scroll: false }}
        dpr={lowDetail ? 1 : [1, 1.5]}
        gl={{ antialias: true, alpha: true, powerPreference: "default" }}
        camera={{ fov: FIELD_OF_VIEW, position: [0, 0, CAMERA_DISTANCE] }}
        flat
      >
        {children}
      </Canvas>
    </div>
  );
}
