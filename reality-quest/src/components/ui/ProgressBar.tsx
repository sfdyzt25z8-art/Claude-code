interface ProgressBarProps {
  value: number; // 0-100
  color?: string;
  className?: string;
  trackClassName?: string;
  height?: number;
  striped?: boolean;
}

export function ProgressBar({ value, color, className = '', trackClassName = '', height = 10, striped = false }: ProgressBarProps) {
  const clamped = Math.max(0, Math.min(100, value));
  return (
    <div
      className={`w-full overflow-hidden rounded-full bg-[var(--color-surface-hover)] ${trackClassName}`}
      style={{ height }}
      role="progressbar"
      aria-valuenow={clamped}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div
        className={`relative h-full rounded-full transition-[width] duration-700 ease-out ${className}`}
        style={{ width: `${clamped}%`, background: color ?? 'var(--grad-hero)' }}
      >
        {striped && <div className="absolute inset-0 shimmer" />}
      </div>
    </div>
  );
}
