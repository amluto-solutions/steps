/** A four-pointed sparkle centred on (x, y). */
function sparkle(x: number, y: number, r: number): string {
  const w = r * 0.28;
  return `M${x} ${y - r}L${x + w} ${y - w}L${x + r} ${y}L${x + w} ${y + w}L${x} ${y + r}L${x - w} ${y + w}L${x - r} ${y}L${x - w} ${y - w}Z`;
}

const CLOUD = (
  <svg viewBox="0 0 60 30" aria-hidden="true">
    <circle cx="11" cy="21" r="9" />
    <circle cx="23" cy="13" r="10" />
    <circle cx="36" cy="16" r="9" />
    <circle cx="48" cy="21" r="8" />
    <rect x="11" y="20" width="38" height="10" />
  </svg>
);

/** The picture: day sky and sun, or night sky and moon. The button around it carries the state. */
export function SkySwitch({ dark }: { dark: boolean }) {
  return (
    <span className="sky-switch" data-dark={dark ? "" : undefined} aria-hidden="true">
      <span className="sky-switch-sky">
        <span className="sky-switch-stars">
          <svg viewBox="0 0 40 26">
            <path d={sparkle(6, 7, 2.6)} />
            <path d={sparkle(17, 15, 2)} />
            <path d={sparkle(9, 20, 1.5)} />
            <path d={sparkle(28, 6, 1.8)} />
            <path d={sparkle(24, 21, 1.2)} />
            <circle cx="14" cy="4" r="0.7" />
            <circle cx="31" cy="14" r="0.7" />
            <circle cx="3" cy="14" r="0.6" />
          </svg>
        </span>
        <span className="sky-switch-cloud sky-switch-cloud-back">{CLOUD}</span>
        <span className="sky-switch-cloud sky-switch-cloud-front">{CLOUD}</span>
      </span>
      <span className="sky-switch-orb" />
    </span>
  );
}
