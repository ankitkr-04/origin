/** The write-ahead log as a drawing, for reduced motion and without WebGL. */
export function WalDiagram({ reason }: { reason: string }) {
  return (
    <div className="relative overflow-hidden rounded-xl border border-line bg-abyss p-6">
      <h3 className="font-mono text-sm tracking-widest text-mist uppercase">
        Write-Ahead Log
      </h3>
      <p className="mt-2 text-sm text-polar/60">
        A static diagram of the StrataDB ring buffer. {reason}
      </p>
      <div className="mt-8 flex justify-center opacity-30 select-none">
        <svg
          viewBox="0 0 200 200"
          fill="none"
          className="w-full max-w-xs h-auto text-ice"
          stroke="currentColor"
          role="img"
          aria-labelledby="wal-diagram-title"
        >
          <title id="wal-diagram-title">WAL Ring Buffer Diagram</title>
          <circle
            cx="100"
            cy="100"
            r="80"
            strokeWidth="1"
            strokeDasharray="4 4"
          />

          {/* Diagram boxes around the ring */}
          <rect x="90" y="10" width="20" height="20" rx="3" strokeWidth="1" />
          <rect x="146" y="24" width="20" height="20" rx="3" strokeWidth="1" />
          <rect x="170" y="90" width="20" height="20" rx="3" strokeWidth="1" />
          <rect x="146" y="156" width="20" height="20" rx="3" strokeWidth="1" />
          <rect x="90" y="170" width="20" height="20" rx="3" strokeWidth="1" />
          <rect x="34" y="156" width="20" height="20" rx="3" strokeWidth="1" />
          <rect x="10" y="90" width="20" height="20" rx="3" strokeWidth="1" />
          <rect x="34" y="24" width="20" height="20" rx="3" strokeWidth="1" />

          <text
            x="100"
            y="104"
            fontSize="10"
            fontFamily="monospace"
            textAnchor="middle"
            fill="currentColor"
          >
            Ring Buffer
          </text>
        </svg>
      </div>
    </div>
  );
}
