/** Decorative illustration of a rice leaf with a blast-type lesion. Not model output. */
export function LeafIllustration() {
  return (
    <figure>
      <div className="relative">
      <svg
        viewBox="0 0 560 460"
        className="h-auto w-full"
        role="img"
        aria-label="Illustration of a rice leaf with a spindle-shaped lesion that has a grey centre and brown margin"
      >
        <defs>
          <linearGradient id="leafFill" x1="0" y1="1" x2="1" y2="0">
            <stop offset="0" stopColor="#3e8a45" />
            <stop offset="1" stopColor="#7fb069" />
          </linearGradient>
        </defs>
        <path
          d="M30 410C130 330 250 250 340 170C420 100 490 60 540 40C525 120 470 190 395 255C300 335 170 390 30 410Z"
          fill="url(#leafFill)"
        />
        <path d="M34 408C170 330 320 220 538 44" stroke="#c5dcb6" strokeWidth="3" fill="none" strokeLinecap="round" />
        <g opacity="0.35" stroke="#1e4a27" strokeWidth="1.4" fill="none">
          <path d="M120 372C200 330 260 280 330 215" />
          <path d="M190 336C260 290 330 230 410 150" />
          <path d="M260 300C330 250 400 190 470 110" />
        </g>
        <g transform="rotate(-38 300 240)">
          <ellipse cx="300" cy="240" rx="58" ry="22" fill="#8a6a4a" />
          <ellipse cx="300" cy="240" rx="44" ry="14" fill="#c9c5b8" />
          <ellipse cx="300" cy="240" rx="58" ry="22" fill="none" stroke="#5e4630" strokeWidth="2" />
        </g>
        <g stroke="#14301f" strokeWidth="1.5" fill="none">
          <path d="M300 240L300 100" />
          <path d="M330 262L330 380L360 380" />
        </g>
        <circle cx="300" cy="240" r="4" fill="#14301f" />
      </svg>
      <div className="absolute bottom-[78.3%] left-[53.6%] max-w-[10.5rem] rounded-lg bg-white px-3 py-2 text-xs leading-snug text-paddy-900 shadow-soft sm:text-sm">
        Spindle-shaped lesion with a grey centre
      </div>
      <div className="absolute left-[64.3%] top-[82.6%] max-w-[10.5rem] -translate-y-1/2 rounded-lg bg-white px-3 py-2 text-xs leading-snug text-paddy-900 shadow-soft sm:text-sm">
        Brown margin around the spot
      </div>
      </div>
      <figcaption className="mt-2 text-xs text-paddy-900/60">
        Illustration of a blast lesion, shown to explain what the model looks for. Not a real diagnosis.
      </figcaption>
    </figure>
  );
}
