/** The BongoMaker lockup: the circuit "b" badge and the wordmark. `onDark` uses the yellow wordmark, for purple backgrounds. */
export function Logo({ className = "h-9", onDark = false }: { className?: string; onDark?: boolean }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- a small local SVG; there is nothing to optimise
    <img src={onDark ? "/logo-on-dark.svg" : "/logo.svg"} alt="BongoMaker" width={1053} height={200} className={`w-auto ${className}`} />
  );
}
