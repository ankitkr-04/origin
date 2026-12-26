import type { SVGProps } from "react";

/** Two bars while it plays, a triangle while it is paused. */
export function PlaybackIcon({
  paused,
  ...props
}: SVGProps<SVGSVGElement> & { paused: boolean }) {
  return (
    <svg
      aria-hidden="true"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="currentColor"
      {...props}
    >
      <path d={paused ? "M7 4l13 8-13 8z" : "M7 4h3v16H7zM14 4h3v16h-3z"} />
    </svg>
  );
}
