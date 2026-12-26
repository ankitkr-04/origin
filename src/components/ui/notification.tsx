import { CloseIcon, InfoIcon } from "@/components/icons";

/**
 * A message in the page that stays until it is dismissed. Put it inside a
 * `role="status"` element that is there before the message, or screen readers
 * do not announce it.
 */
export function Notification({
  message,
  onDismiss,
}: {
  message: string;
  onDismiss: () => void;
}) {
  return (
    <div className="flex items-center gap-3 rounded-lg border border-ember/30 bg-abyss py-1 pr-1 pl-4">
      <InfoIcon width="16" height="16" className="shrink-0 text-flame" />
      <p className="flex-1 py-2 text-sm text-polar">{message}</p>
      <button
        type="button"
        onClick={onDismiss}
        className="flex size-11 shrink-0 items-center justify-center rounded-full text-mist transition-colors hover:text-polar"
        aria-label="Dismiss"
      >
        <CloseIcon width="16" height="16" />
      </button>
    </div>
  );
}
