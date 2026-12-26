"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import {
  FittedCamera,
  type Label,
  LabelPlacer,
  shadedBox,
} from "@/components/scenes/block-stage";
import {
  type Block,
  LOG_BLOCKS,
  RECORDS_PER_BLOCK,
  type WalCounts,
  WalPipeline,
  WRITERS,
} from "@/lib/wal/pipeline";

/** Hot in memory, cold on disk. */
const WRITING = new THREE.Color("#ff6b3d");
const SEALED = new THREE.Color("#ffb454");
const COOLING = new THREE.Color("#a06ae0"); // straight to blue would turn grey
const STORED = new THREE.Color("#3f9fd0");

const TURN = -0.42;
const SEGMENTS = 2;
const PER_SEGMENT = LOG_BLOCKS / SEGMENTS;
const QUEUE_PLACES = 4;
const MOST_BLOCKS = LOG_BLOCKS + 12;
const FIRST_RECORDS = 9; // written by itself when the scene appears

const BLOCK = { w: 2.6, h: 0.55, d: 1 };
const RECORD = { w: 0.52, h: 0.42, d: 0.78 };

const writerAt = (i: number) =>
  new THREE.Vector3(-7, 0, (i - (WRITERS - 1) / 2) * 2.6);
const queueAt = (i: number) =>
  new THREE.Vector3(-0.6 - Math.min(i, QUEUE_PLACES - 1) * 0.35, 0, 0).setY(
    Math.min(i, QUEUE_PLACES - 1) * 0.62,
  );
const FLUSHER = new THREE.Vector3(2.7, 0, 0);
const logAt = (i: number) =>
  new THREE.Vector3(
    6 + Math.floor(i / PER_SEGMENT) * 3.3,
    0,
    ((i % PER_SEGMENT) - (PER_SEGMENT - 1) / 2) * 1.25,
  );

const LABELS: Label[] = [
  { key: "writers", text: "Writers", at: [-7, 0, 3.5] },
  { key: "queue", text: "Queue", at: [-0.6, 0, 1.2] },
  { key: "flusher", text: "Flusher", at: [2.7, 3.8, 0] },
  { key: "log", text: "Log segments", at: [7.65, 0, 4.4] },
];

/** The way of a block, drawn on the ground. */
const WAYS = new Float32Array(
  [
    ...Array.from({ length: WRITERS }, (_, i) => [
      writerAt(i).setX(-5.5),
      new THREE.Vector3(-2.2, 0, 0),
    ]),
    [new THREE.Vector3(1, 0, 0), new THREE.Vector3(2.3, 0, 0)],
    [new THREE.Vector3(3.1, 0, 0), new THREE.Vector3(4.5, 0, 0)],
  ].flatMap(([from, to]) => [...from.toArray(), ...to.toArray()]),
);

/** 1 is hot, 0 is cold. */
function heatColor(heat: number, out: THREE.Color) {
  return heat > 0.5
    ? out.lerpColors(COOLING, SEALED, heat * 2 - 1)
    : out.lerpColors(STORED, COOLING, heat * 2);
}

function Outline({
  at,
  size,
  color,
  opacity = 1,
}: {
  at: THREE.Vector3;
  size: { w: number; h: number; d: number };
  color: string;
  opacity?: number;
}) {
  const edges = useMemo(() => {
    const box = new THREE.BoxGeometry(size.w, size.h, size.d);
    const lines = new THREE.EdgesGeometry(box.translate(0, size.h / 2, 0));
    box.dispose();
    return lines;
  }, [size.w, size.h, size.d]);
  useEffect(() => () => edges.dispose(), [edges]);

  return (
    <lineSegments position={at} geometry={edges}>
      <lineBasicMaterial color={color} transparent opacity={opacity} />
    </lineSegments>
  );
}

/** Where a block is now, on its way from the last place to the next. */
function blockPosition(block: Block, out: THREE.Vector3) {
  const [from, to, hop] =
    block.stage === "queue"
      ? [writerAt(block.writer), queueAt(block.index), 1.2]
      : block.stage === "flush"
        ? [queueAt(0), FLUSHER, 0]
        : [FLUSHER, logAt(block.index), 1.6];
  const t = THREE.MathUtils.smootherstep(block.progress, 0, 1);
  out.lerpVectors(from, to, t);
  out.y += Math.sin(t * Math.PI) * hop;
}

function Pipeline({
  writes,
  onCounts,
}: {
  writes: number;
  onCounts: (counts: WalCounts) => void;
}) {
  const wal = useRef(new WalPipeline());
  const lastWrites = useRef(0);
  const lastCounts = useRef("");
  const recordsRef = useRef<THREE.InstancedMesh>(null);
  const blocksRef = useRef<THREE.InstancedMesh>(null);
  const invalidate = useThree((state) => state.invalidate);

  const shapes = useMemo(
    () => ({
      record: shadedBox(RECORD.w, RECORD.h, RECORD.d),
      block: shadedBox(BLOCK.w, BLOCK.h, BLOCK.d),
    }),
    [],
  );
  useEffect(
    () => () => {
      shapes.record.dispose();
      shapes.block.dispose();
    },
    [shapes],
  );

  useLayoutEffect(() => {
    wal.current.write(writes - lastWrites.current);
    lastWrites.current = writes;
    invalidate();
  }, [writes, invalidate]);

  useFrame((_, delta) => {
    const records = recordsRef.current;
    const blocks = blocksRef.current;
    if (!records || !blocks) return;
    const pipeline = wal.current;
    pipeline.update(Math.min(delta, 0.05));

    const matrix = new THREE.Matrix4();
    const position = new THREE.Vector3();
    const color = new THREE.Color();

    let n = 0;
    pipeline.writers.forEach((writer, w) => {
      writer.records.forEach((landed, i) => {
        position.copy(writerAt(w));
        position.x += (i - (RECORDS_PER_BLOCK - 1) / 2) * 0.62;
        position.y += 0.06 + (1 - landed) ** 2 * 2.4;
        records.setMatrixAt(n, matrix.makeTranslation(position));
        const sealed = writer.sealing > 0 ? 1 : 0;
        records.setColorAt(n, color.lerpColors(WRITING, SEALED, sealed));
        n++;
      });
    });
    records.count = n;

    pipeline.blocks.slice(0, MOST_BLOCKS).forEach((block, i) => {
      blockPosition(block, position);
      const size = block.stage === "log" ? pipeline.logOpacity : 1;
      matrix.makeScale(size, size, size).setPosition(position);
      blocks.setMatrixAt(i, matrix);
      blocks.setColorAt(i, heatColor(block.heat, color));
    });
    blocks.count = Math.min(pipeline.blocks.length, MOST_BLOCKS);

    for (const mesh of [records, blocks]) {
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    }

    const counts = pipeline.counts;
    const key = `${counts.inMemory} ${counts.inLog}`;
    if (key !== lastCounts.current) {
      lastCounts.current = key;
      onCounts(counts);
    }
    if (!pipeline.isStill) invalidate();
  });

  return (
    <>
      <instancedMesh
        ref={recordsRef}
        args={[shapes.record, undefined, WRITERS * RECORDS_PER_BLOCK]}
        frustumCulled={false}
      >
        <meshLambertMaterial vertexColors />
      </instancedMesh>
      <instancedMesh
        ref={blocksRef}
        args={[shapes.block, undefined, MOST_BLOCKS]}
        frustumCulled={false}
      >
        <meshLambertMaterial vertexColors />
      </instancedMesh>
    </>
  );
}

/** The places that wait for records: they are there before anything is written. */
function Places() {
  return (
    <>
      {Array.from({ length: WRITERS }, (_, i) => (
        <Outline
          // biome-ignore lint/suspicious/noArrayIndexKey: fixed places
          key={i}
          at={writerAt(i)}
          size={{ w: 2.8, h: 0.62, d: 1.1 }}
          color="#ff9a6b"
          opacity={0.55}
        />
      ))}
      <lineSegments>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[WAYS, 3]} />
        </bufferGeometry>
        <lineBasicMaterial color="#94a6c2" transparent opacity={0.35} />
      </lineSegments>
      <mesh position={[2.7, 1, 0]} rotation-y={Math.PI / 2}>
        <planeGeometry args={[1.9, 2]} />
        <meshBasicMaterial
          color="#ffb454"
          transparent
          opacity={0.12}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>
      <Outline
        at={queueAt(0)}
        size={{ w: 2.9, h: 0.1, d: 1.3 }}
        color="#c084fc"
        opacity={0.8}
      />
      <Outline
        at={FLUSHER}
        size={{ w: 0.5, h: 2, d: 1.9 }}
        color="#ffb454"
        opacity={0.9}
      />
      {Array.from({ length: LOG_BLOCKS }, (_, i) => (
        <Outline
          // biome-ignore lint/suspicious/noArrayIndexKey: fixed places
          key={i}
          at={logAt(i)}
          size={{ w: BLOCK.w + 0.1, h: 0.08, d: BLOCK.d + 0.08 }}
          color="#7dd3fc"
          opacity={0.3}
        />
      ))}
    </>
  );
}

export interface WalVisualizerSceneProps {
  /** Records the visitor has asked for so far. */
  records: number;
  onCounts: (counts: WalCounts) => void;
}

/** StrataDB's log: many writers, one queue, one flusher, prepared segments. */
export default function WalVisualizerScene({
  records,
  onCounts,
}: WalVisualizerSceneProps) {
  const labelsRef = useRef<HTMLDivElement>(null);
  const [started, setStarted] = useState(false);
  useEffect(() => setStarted(true), []);

  return (
    <div className="relative size-full overflow-hidden">
      <Canvas
        frameloop="demand"
        dpr={[1, 2]}
        gl={{ antialias: true, alpha: true }}
        flat
      >
        <FittedCamera width={20.5} height={11.5} lookAt={[1.1, 0.4, 0.2]} />
        <ambientLight intensity={1.5} />
        <directionalLight position={[-12, 18, 14]} intensity={2.2} />
        <group rotation-y={TURN}>
          <Places />
          <Pipeline
            writes={(started ? FIRST_RECORDS : 0) + records}
            onCounts={onCounts}
          />
        </group>
        <LabelPlacer labels={LABELS} parent={labelsRef} turn={TURN} />
      </Canvas>
      <div
        ref={labelsRef}
        aria-hidden
        className="pointer-events-none absolute inset-0 font-mono text-xs text-mist select-none"
      >
        {LABELS.map(({ key, text }) => (
          <span key={key} className="invisible absolute top-0 left-0">
            <span className="absolute -translate-x-1/2 whitespace-nowrap">
              {text}
            </span>
          </span>
        ))}
      </div>
    </div>
  );
}
