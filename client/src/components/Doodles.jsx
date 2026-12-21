const Scribble = ({ className = "" }) => (
  <svg viewBox="0 0 200 12" preserveAspectRatio="none" className={`absolute left-0 -bottom-2 w-full h-3 text-accent ${className}`}>
    <path d="M2 8 Q 25 0 50 7 T 100 6 T 150 7 T 198 4" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
  </svg>
)

const Arrow = ({ className = "" }) => (
  <svg viewBox="0 0 120 80" className={`text-accent ${className}`}>
    <g fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
      <path d="M6 72 C 14 14, 70 6, 110 32" strokeDasharray="7 7" />
      <path d="M96 18 L111 32 L92 40" />
    </g>
  </svg>
)

export { Scribble, Arrow }
