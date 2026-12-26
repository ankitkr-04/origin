"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { type RefObject, useEffect, useRef, useState } from "react";
import * as THREE from "three";
import {
  buildForge,
  sunHeight,
  WHEEL_RADIUS,
} from "@/components/scenes/forge-parts";
import {
  QUICK_STRIKES,
  STRIKES,
  WORK_SECONDS,
} from "@/components/scenes/forge-shaders";
import {
  aim,
  type ThermalSceneProps,
  ThermalStage,
  usePointer,
} from "@/components/scenes/thermal-stage";
import type { Work } from "@/lib/forge/blocks";

const TILT = 0.42;
const TURN = -0.28;
/** A finished, cooled work: what is shown without motion. */
const COOLED = 7.5;
/** A pause lets the work be finished: nobody wants to look at flying blocks. */
const PAUSE_AT = 4.2;
/** Without a next work, a small screen stops drawing after this. */
const REST_AFTER = 9;

export interface ForgeSceneProps extends ThermalSceneProps {
  works: Work[];
  /** The work the visitor wants to see; a new object asks again. */
  wanted: { work: number };
  /** Goes on to the next work by itself and calls this each time. */
  onNext?: (work: number) => void;
  paused?: boolean;
  /** Kept beside the glowing part; `data-on` says when it may be seen. */
  note: RefObject<HTMLElement | null>;
}

function Forge({
  animate,
  sparks,
  works,
  wanted,
  onNext,
  paused,
  note,
  onRest,
}: Omit<ForgeSceneProps, "lowDetail"> & {
  sparks: number;
  /** Everything has cooled and nothing follows by itself. */
  onRest: () => void;
}) {
  const strikes = onNext ? STRIKES : QUICK_STRIKES;
  const [parts] = useState(() => buildForge(works, strikes, sparks));
  const group = useRef<THREE.Group>(null);
  const sun = useRef<THREE.Mesh>(null);
  const size = useThree((state) => state.size);
  const invalidate = useThree((state) => state.invalidate);
  const pointer = usePointer(animate);
  const work = useRef(-1);
  const stepsBefore = useRef(0);

  useEffect(
    () => () => {
      for (const part of Object.values(parts.geometries)) part.dispose();
      for (const part of Object.values(parts.materials)) part.dispose();
    },
    [parts],
  );

  useEffect(() => {
    const { beat, steps } = parts.clock;
    const isFirst = work.current < 0;
    parts.begin(wanted.work);
    work.current = wanted.work;
    stepsBefore.current = Math.round(steps.value) % 1000;
    // The answer to a click comes at once, just before the first strike.
    if (!animate) beat.value = COOLED;
    else beat.value = isFirst ? 0 : Math.max(strikes[0] - 0.3, 0);
    invalidate();
  }, [wanted, animate, parts, strikes, invalidate]);

  useFrame(({ camera }, delta) => {
    if (!group.current || !sun.current) return;
    const { beat, steps, sunY, viewport } = parts.clock;
    const dt = Math.min(delta, 0.05);

    if (animate && !(paused && beat.value > PAUSE_AT)) beat.value += dt;
    if (!onNext && beat.value > REST_AFTER) onRest();
    if (onNext && beat.value > WORK_SECONDS) {
      work.current = (work.current + 1) % works.length;
      parts.begin(work.current);
      stepsBefore.current = Math.round(steps.value) % 1000;
      beat.value = 0;
      onNext(work.current);
    }

    steps.value = strikes.reduce(
      (sum, strike) =>
        sum + THREE.MathUtils.smoothstep(beat.value, strike, strike + 0.35),
      stepsBefore.current,
    );
    sunY.value = sunHeight(beat.value, strikes);
    sun.current.position.y = sunY.value;

    viewport.value.set(size.width, size.height);
    // The sun above and the front of the wheel below just fit into the height.
    const radius = Math.min(size.width * 0.46, size.height * 0.5);
    const y = size.height / 2 + radius * 0.5;
    const spot = { x: size.width / 2, y, radius };
    group.current.scale.setScalar(aim(camera, size, spot, WHEEL_RADIUS));
    if (animate) {
      const ease = 1 - Math.exp(-dt * 3);
      const { rotation } = group.current;
      rotation.x += (TILT + pointer.current.y * 0.12 - rotation.x) * ease;
      rotation.y += (TURN + pointer.current.x * 0.5 - rotation.y) * ease;
    }

    const label = note.current;
    const shown = works[work.current];
    if (!label || !shown) return;
    group.current.updateMatrixWorld();
    const at = new THREE.Vector3(...shown.at)
      .applyMatrix4(group.current.matrixWorld)
      .project(camera);
    const x = ((at.x + 1) / 2) * size.width;
    label.style.translate = `${x}px ${((1 - at.y) / 2) * size.height}px`;
    const roomRight = size.width - x;
    const noteWidth = label.firstElementChild?.clientWidth ?? 0;
    label.dataset.side = roomRight < noteWidth + 12 ? "left" : "right";
    const isMade = beat.value > (strikes.at(-1) ?? 0) + 0.7;
    label.dataset.on = String(
      isMade && !(onNext && beat.value > WORK_SECONDS - 0.2),
    );
  });

  const { geometries, materials } = parts;
  return (
    <group ref={group} rotation={[TILT, TURN, 0]}>
      <mesh
        geometry={geometries.wheel}
        material={materials.wheel}
        frustumCulled={false}
      />
      <mesh
        geometry={geometries.work}
        material={materials.work}
        frustumCulled={false}
      />
      <mesh
        geometry={geometries.sparks}
        material={materials.sparks}
        frustumCulled={false}
      />
      <mesh
        ref={sun}
        geometry={geometries.sun}
        material={materials.sun}
        frustumCulled={false}
        renderOrder={1}
      />
    </group>
  );
}

/** The sun is the hammer: with three strikes one work is made into the next. */
export default function ForgeScene({
  animate,
  lowDetail,
  ...forge
}: ForgeSceneProps) {
  // The work that has cooled, so that another one wakes the forge again.
  const [cooled, setCooled] = useState<object | null>(null);
  return (
    <ThermalStage
      animate={animate}
      lowDetail={lowDetail}
      resting={lowDetail && cooled === forge.wanted}
    >
      <Forge
        animate={animate}
        sparks={lowDetail ? 110 : 260}
        onRest={() => setCooled(forge.wanted)}
        {...forge}
      />
    </ThermalStage>
  );
}
