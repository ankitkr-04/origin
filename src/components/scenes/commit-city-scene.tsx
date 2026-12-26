"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useLayoutEffect, useRef } from "react";
import * as THREE from "three";
import {
  FittedCamera,
  type Label,
  LabelPlacer,
  shadedBox,
} from "@/components/scenes/block-stage";
import {
  describeDay,
  type HeatmapDay,
  heatLevel,
  monthLabel,
} from "@/lib/heatmap";

/** From cold to hot, the same steps as the squares of the grid. */
const COLORS = ["#1c2c44", "#3f9fd0", "#a06ae0", "#ffb454", "#ff6b3d"].map(
  (color) => new THREE.Color(color),
);
const SELECTED = new THREE.Color("#ffffff");

const SIZE = 0.78; // of a building; one day is one unit
const TURN = -0.32; // the streets run a little into the distance
const RISE_SECONDS = 0.5;
const WAVE_SECONDS = 0.9;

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
    const geometry = shadedBox(SIZE, 1, SIZE);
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
      text: monthLabel(new Date(date)),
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
        <FittedCamera width={weeks + 3} height={17} lookAt={[0, 1.2, 0]} />
        <ambientLight intensity={1.5} />
        <directionalLight position={[-12, 18, 14]} intensity={2.2} />
        <group rotation-y={TURN}>
          <Buildings places={places} selected={selected} onSelect={onSelect} />
        </group>
        <LabelPlacer labels={labels} parent={labelsRef} turn={TURN} />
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
