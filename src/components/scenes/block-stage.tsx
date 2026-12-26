"use client";

import { OrthographicCamera } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import type { RefObject } from "react";
import * as THREE from "three";

/** What the scenes made of plain blocks share: view, boxes and labels. */

const TILT = 0.56;
const DISTANCE = 60;

/** Looks down at a scene of the given size and keeps all of it in view. */
export function FittedCamera({
  width,
  height,
  lookAt,
}: {
  width: number;
  height: number;
  lookAt: [number, number, number];
}) {
  const size = useThree((state) => state.size);
  return (
    <OrthographicCamera
      makeDefault
      zoom={Math.min(size.width / width, size.height / height)}
      near={0.1}
      far={DISTANCE * 3}
      position={[0, Math.sin(TILT) * DISTANCE, Math.cos(TILT) * DISTANCE]}
      onUpdate={(camera) => camera.lookAt(...lookAt)}
    />
  );
}

/** A box standing on the ground, darker towards the bottom. */
export function shadedBox(width: number, height: number, depth: number) {
  const box = new THREE.BoxGeometry(width, height, depth);
  box.translate(0, height / 2, 0);
  const position = box.getAttribute("position");
  const shade = new Float32Array(position.count * 3);
  for (let i = 0; i < position.count; i++) {
    shade.fill(position.getY(i) > height / 2 ? 1 : 0.32, i * 3, i * 3 + 3);
  }
  return box.setAttribute("color", new THREE.BufferAttribute(shade, 3));
}

export type Label = { key: string; text: string; at: [number, number, number] };

/**
 * Moves plain page elements to their points in the scene. They are ordinary
 * text over the canvas, because one React tree inside another breaks when the
 * scene is taken away.
 */
export function LabelPlacer({
  labels,
  parent,
  turn,
}: {
  labels: Label[];
  parent: RefObject<HTMLDivElement | null>;
  /** How far the group with the points is turned. */
  turn: number;
}) {
  const camera = useThree((state) => state.camera);
  const { width, height } = useThree((state) => state.size);

  useFrame(() => {
    const point = new THREE.Vector3();
    const rotation = new THREE.Euler(0, turn, 0);
    labels.forEach(({ at }, i) => {
      const element = parent.current?.children[i];
      if (!(element instanceof HTMLElement)) return;
      point
        .set(...at)
        .applyEuler(rotation)
        .project(camera);
      const half = (element.firstElementChild?.clientWidth ?? 0) / 2 + 2;
      const x = THREE.MathUtils.clamp(
        ((point.x + 1) / 2) * width,
        half,
        Math.max(half, width - half),
      );
      const y = ((1 - point.y) / 2) * height;
      element.style.translate = `${x}px ${y}px`;
      element.style.visibility = "visible";
    });
  });
  return null;
}
