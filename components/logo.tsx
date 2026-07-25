/**
 * The Ceia mark: a crescent that reads both as a moon and as the rim of a
 * plate seen at an angle. It is the boolean difference of two circles, baked
 * into a single path — no mask, so no element ids to collide and nothing to
 * mismatch between server and client render.
 */
const CRESCENT =
  "M11.691 8.254 A9.75 9.75 0 1 0 24.297 22.121 A10.5 10.5 0 0 1 11.691 8.254 Z";

export function CeiaMark({ className = "size-7" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <path d={CRESCENT} fill="currentColor" />
    </svg>
  );
}

export function Logo({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2 ${className}`}>
      <CeiaMark className="size-6 text-ink" />
      <span className="font-display text-2xl leading-none tracking-tight text-ink">
        ceia
      </span>
    </span>
  );
}
