const COLORS = ['#a855f7', '#22d3ee', '#fbbf24', '#f87171', '#34d399', '#ec4899'];

const PIECES = Array.from({ length: 40 }, (_, i) => ({
  left: Math.round((i / 40) * 100 + (i % 3) * 1.5),
  delay: (i % 10) * 0.12,
  duration: 2.4 + (i % 5) * 0.3,
  color: COLORS[i % COLORS.length],
  size: 6 + (i % 4) * 3,
}));

export function Confetti() {
  return (
    <div className="pointer-events-none fixed inset-0 z-[70] overflow-hidden" aria-hidden="true">
      {PIECES.map((p, i) => (
        <span
          key={i}
          className="animate-confetti absolute top-0 rounded-sm"
          style={{
            left: `${p.left}%`,
            width: p.size,
            height: p.size * 1.6,
            backgroundColor: p.color,
            animationDelay: `${p.delay}s`,
            animationDuration: `${p.duration}s`,
          }}
        />
      ))}
    </div>
  );
}
