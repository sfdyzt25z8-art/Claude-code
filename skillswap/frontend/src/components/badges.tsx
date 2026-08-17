import type { LearningFormat, SkillLevel } from "../types";
import { MessageCircle, Video, MapPin, Users } from "lucide-react";

const LEVEL_STYLES: Record<SkillLevel, string> = {
  BEGINNER: "bg-sky-100 text-sky-700 dark:bg-sky-500/10 dark:text-sky-300",
  INTERMEDIATE: "bg-amber-100 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300",
  ADVANCED: "bg-violet-100 text-violet-700 dark:bg-violet-500/10 dark:text-violet-300",
};

export function LevelBadge({ level }: { level: SkillLevel }) {
  return <span className={`badge ${LEVEL_STYLES[level]}`}>{level.charAt(0) + level.slice(1).toLowerCase()}</span>;
}

const FORMAT_META: Record<LearningFormat, { label: string; icon: typeof MessageCircle }> = {
  CHAT: { label: "Chat", icon: MessageCircle },
  VIDEO_CALL: { label: "Video call", icon: Video },
  IN_PERSON: { label: "In person", icon: MapPin },
  SHARED_PROJECT: { label: "Shared project", icon: Users },
};

export function FormatBadge({ format }: { format: LearningFormat }) {
  const meta = FORMAT_META[format];
  const Icon = meta.icon;
  return (
    <span className="badge bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
      <Icon className="h-3 w-3" /> {meta.label}
    </span>
  );
}

export function CompatibilityRing({ score, size = 56 }: { score: number; size?: number }) {
  const radius = (size - 6) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - score / 100);
  const color = score >= 75 ? "#10b981" : score >= 50 ? "#6366f1" : "#f59e0b";

  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={radius} stroke="currentColor" strokeWidth="5" fill="none" className="text-slate-100 dark:text-slate-800" />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={color}
          strokeWidth="5"
          fill="none"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          style={{ transition: "stroke-dashoffset 0.6s ease" }}
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center text-xs font-bold text-slate-700 dark:text-slate-200">
        {score}%
      </div>
    </div>
  );
}
