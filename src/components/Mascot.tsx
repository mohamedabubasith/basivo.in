// The Basivo agent: the logo mark as a character. Prongs use currentColor, the body the
// accent gradient, the eyes the page colour, so it follows the theme. Parts carry classes
// (.prongs, .eye) so CSS can plug it in and make it blink. Decorative: aria-hidden.
export default function Mascot({ className = "" }: { className?: string }) {
  return (
    <svg className={`mascot ${className}`} viewBox="8 30 236 196" aria-hidden="true">
      <defs>
        <linearGradient id="mascot-g" gradientUnits="userSpaceOnUse" x1="70" y1="40" x2="230" y2="216">
          <stop offset="0" style={{ stopColor: "color-mix(in srgb, var(--accent) 55%, #ffb07c)" }} />
          <stop offset="1" style={{ stopColor: "var(--accent)" }} />
        </linearGradient>
      </defs>
      <g className="prongs" fill="currentColor">
        <rect x="16" y="98" width="62" height="20" rx="10" />
        <rect x="16" y="138" width="62" height="20" rx="10" />
      </g>
      <circle className="body" cx="150" cy="128" r="88" fill="url(#mascot-g)" />
      <g className="eyes" fill="var(--paper)">
        <rect className="eye" x="150" y="86" width="28" height="46" rx="14" />
        <rect className="eye" x="194" y="86" width="28" height="46" rx="14" />
      </g>
    </svg>
  );
}
