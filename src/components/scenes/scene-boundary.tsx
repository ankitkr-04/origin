"use client";

import { Component, type ReactNode, useSyncExternalStore } from "react";
import { supportsWebGL } from "@/lib/webgl";

type SceneBoundaryProps = {
  children: ReactNode;
  /** Shown without WebGL, and when the scene throws. */
  fallback?: ReactNode;
  /** Shown on the server and until the browser has been checked. */
  pending?: ReactNode;
};

class SceneErrorBoundary extends Component<
  { children: ReactNode; fallback: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

const noSubscription = () => () => {};

/**
 * Wrap every 3D scene in this. A scene is decoration: when it cannot run, the
 * page around it must stay readable.
 */
export function SceneBoundary({
  children,
  fallback = null,
  pending = fallback,
}: SceneBoundaryProps) {
  const webgl = useSyncExternalStore<boolean | null>(
    noSubscription,
    supportsWebGL,
    () => null,
  );

  if (webgl === null) return pending;
  if (!webgl) return fallback;
  return (
    <SceneErrorBoundary fallback={fallback}>{children}</SceneErrorBoundary>
  );
}
