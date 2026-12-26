"use client";

import { OrthographicCamera } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { type RefObject, useEffect, useLayoutEffect, useRef } from "react";
import * as THREE from "three";
import { describeDay, type HeatmapDay, heatLevel } from "@/lib/heatmap";

/** From cold to hot, the same steps as the squares of the grid. */
const COLORS = ["#1c2c44", "#3f9fd0", "#a06ae0", "#ffb454", "#ff6b3d"].map(
  (color) => new THREE.Color(color),
);
const SELECTED = new THREE.Color("#ffffff");

const SIZE = 0.78; // of a building; one day is one unit
const TURN = -0.32; // the streets run a little into the distance
const TILT = 0.56;
const RISE_SECONDS = 0.5;
const WAVE_SECONDS = 0.9;

const monthName = new Intl.DateTimeFormat("en", {
  month: "short",
  timeZone: "UTC",
});

/** Tall enough to see one commit, and a day with fifty does not hide the rest. */
const heightOf = (count: number) =>
  count === 0 ? 0.12 : 0.35 + Math.sqrt(count) * 0.62;

type Place = HeatmapDay & { x: number; z: number; height: number };

/** One column a week, Sunday at the back, the year from left to right. */
function placeDays(days: HeatmapDay[]): Place[] {
  const offset = days[0] ? new Date(days[0].date).getUTCDay() : 0;
  const weeks = Math.ceil((days.length + offset) / 7);
  return days.map((day, i) => ({
    ...day,
    x: Math.floor((i + offset) / 7) - (weeks - 1) / 2,
    z: ((i + offset) % 7) - 3,
    height: heightOf(day.count),
  }));
}

/** A box standing on the ground, darker towards the street. */
function buildingGeometry() {
  const box = new THREE.BoxGeometry(SIZE, 1, SIZE).translate(0, 0.5, 0);
  const position = box.getAttribute("position");
  const shade = new Float32Array(position.count * 3);
  for (let i = 0; i < position.count; i++) {
    shade.fill(position.getY(i) > 0.5 ? 1 : 0.32, i * 3, i * 3 + 3);
  }
  return box.setAttribute("color", new THREE.BufferAttribute(shade, 3));
}

function Buildings({
  places,
  selected,
  onSelect,
}: {
  places: Place[];
  selected: number | null;
  onSelect: (index: number | null) => void;
}) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const elapsed = useRef(0);
  const invalidate = useThree((state) => state.invalidate);

  useLayoutEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const geometry = buildingGeometry();
    mesh.geometry = geometry;
    return () => geometry.dispose();
  }, []);

  useLayoutEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;
    places.forEach(({ count }, i) => {
      mesh.setColorAt(i, i === selected ? SELECTED : COLORS[heatLevel(count)]);
    });
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    invalidate();
  }, [places, selected, invalidate]);

  // Frames are drawn only while the city rises, and when something changes.
  useFrame((_, delta) => {
    const mesh = meshRef.current;
    if (!mesh || elapsed.current >= WAVE_SECONDS + RISE_SECONDS) return;
    elapsed.current += Math.min(delta, 0.05);

    const matrix = new THREE.Matrix4();
    places.forEach(({ x, z, height }, i) => {
      const start = (i / places.length) * WAVE_SECONDS;
      const t = THREE.MathUtils.clamp(
        (elapsed.current - start) / RISE_SECONDS,
        0,
        1,
      );
      const eased = 1 - (1 - t) ** 3;
      matrix.makeScale(1, Math.max(0.02, height * eased), 1);
      matrix.setPosition(x, 0, z);
      mesh.setMatrixAt(i, matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
    mesh.computeBoundingSphere();
    invalidate();
  });

  return (
    <instancedMesh
      ref={meshRef}
      args={[undefined, undefined, places.length]}
      onPointerMove={(e) => {
        e.stopPropagation();
        onSelect(e.instanceId ?? null);
      }}
      onPointerOut={() => onSelect(null)}
    >
      <meshLambertMaterial vertexColors />
    </instancedMesh>
  );
}

/** Keeps the whole year in view at every width. */
function FittedCamera({ weeks }: { weeks: number }) {
  const { width, height } = useThree((state) => state.size);
  const zoom = Math.min(width / (weeks + 3), height / 17);
  return (
    <OrthographicCamera
      makeDefault
      zoom={zoom}
      near={0.1}
      far={200}
      position={[0, Math.sin(TILT) * 60, Math.cos(TILT) * 60]}
      onUpdate={(camera) => camera.lookAt(0, 1.2, 0)}
    />
  );
}

type Label = { key: string; text: string; at: [number, number, number] };

/**
 * Moves plain page elements to their points in the city. They are ordinary
 * text over the canvas, because one React tree inside another breaks when the
 * scene is taken away.
 */
function LabelPlacer({
  labels,
  parent,
}: {
  labels: Label[];
  parent: RefObject<HTMLDivElement | null>;
}) {
  const camera = useThree((state) => state.camera);
  const { width, height } = useThree((state) => state.size);

  useFrame(() => {
    const point = new THREE.Vector3();
    const turn = new THREE.Euler(0, TURN, 0);
    labels.forEach(({ at }, i) => {
      const element = parent.current?.children[i];
      if (!(element instanceof HTMLElement)) return;
      point
        .set(...at)
        .applyEuler(turn)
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

export interface CommitCitySceneProps {
  days: HeatmapDay[];
  selected: number | null;
  onSelect: (index: number | null) => void;
  onReady: () => void;
}

export default function CommitCityScene({
  days,
  selected,
  onSelect,
  onReady,
}: CommitCitySceneProps) {
  const labelsRef = useRef<HTMLDivElement>(null);
  const places = placeDays(days);
  const weeks = (places.at(-1)?.x ?? 0) * 2 + 1;
  const chosen = selected === null ? undefined : places[selected];

  const labels: Label[] = places
    .filter(({ date }) => date.endsWith("-01"))
    .map(({ date, x }) => ({
      key: date,
      text: monthName.format(new Date(date)),
      at: [x, 0, 4.6],
    }));
  if (chosen) {
    labels.push({
      key: "chosen",
      text: describeDay(chosen),
      at: [chosen.x, chosen.height + 0.6, chosen.z],
    });
  }

  // biome-ignore lint/correctness/useExhaustiveDependencies: once, when the scene has loaded
  useEffect(onReady, []);

  return (
    <div className="relative size-full overflow-hidden">
      <Canvas
        frameloop="demand"
        dpr={[1, 2]}
        gl={{ antialias: true, alpha: true }}
        flat
      >
        <FittedCamera weeks={weeks} />
        <ambientLight intensity={1.5} />
        <directionalLight position={[-12, 18, 14]} intensity={2.2} />
        <group rotation-y={TURN}>
          <Buildings places={places} selected={selected} onSelect={onSelect} />
        </group>
        <LabelPlacer labels={labels} parent={labelsRef} />
      </Canvas>
      <div
        ref={labelsRef}
        aria-hidden
        className="pointer-events-none absolute inset-0 font-mono text-xs select-none"
      >
        {labels.map(({ key, text }) => (
          <span key={key} className="invisible absolute top-0 left-0">
            {key === "chosen" ? (
              <span className="absolute bottom-0 -translate-x-1/2 rounded border border-line/70 bg-abyss/95 px-2 py-1 whitespace-nowrap text-polar shadow-lg">
                {text}
              </span>
            ) : (
              <span className="absolute -translate-x-1/2 text-mist">
                {text}
              </span>
            )}
          </span>
        ))}
      </div>
    </div>
  );
}
