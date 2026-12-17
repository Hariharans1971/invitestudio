/** Original continuous line motif; decorative, never an icon-only control. */
export function Kolam({ className = "" }: { className?: string }) {
  return <svg className={className} viewBox="0 0 160 160" fill="none" aria-hidden="true">
    <g stroke="currentColor" strokeWidth="1">
      <path d="M80 12C112 12 148 48 148 80S112 148 80 148 12 112 12 80 48 12 80 12Z" />
      <path d="M80 24C120 24 120 136 80 136S40 24 80 24ZM24 80C24 40 136 40 136 80S24 120 24 80Z" />
      <path d="M40 40C70 10 150 90 120 120S10 70 40 40ZM120 40C150 70 70 150 40 120S90 10 120 40Z" />
    </g>
    {[56, 80, 104].flatMap(x => [56, 80, 104].map(y => <circle key={`${x}-${y}`} cx={x} cy={y} r="2" fill="currentColor" />))}
  </svg>;
}
