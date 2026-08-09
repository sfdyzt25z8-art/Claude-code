import type { HTMLAttributes, ReactNode } from 'react';

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  children?: ReactNode;
  hoverable?: boolean;
  glow?: boolean;
}

export function Card({ children, className = '', hoverable = false, glow = false, ...props }: CardProps) {
  return (
    <div
      className={`rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-lg shadow-black/10 ${
        hoverable ? 'transition-all hover:shadow-xl hover:shadow-black/20 hover:-translate-y-0.5' : ''
      } ${glow ? 'animate-glow-pulse' : ''} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
