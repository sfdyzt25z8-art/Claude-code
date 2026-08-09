import { Lock, MapPin, Users, Gem } from 'lucide-react';
import type { MapArea } from '@/types';
import { Modal } from '@/components/ui/Modal';
import { getIcon } from '@/lib/iconRegistry';

interface AreaDetailModalProps {
  area: MapArea | null;
  unlocked: boolean;
  currentXp: number;
  onClose: () => void;
}

export function AreaDetailModal({ area, unlocked, currentXp, onClose }: AreaDetailModalProps) {
  if (!area) return null;
  const Icon = getIcon(area.theme.icon);

  return (
    <Modal open={Boolean(area)} onClose={onClose} title={area.name} maxWidthClassName="max-w-lg">
      <div
        className="mb-4 flex h-28 items-center justify-center rounded-2xl text-white"
        style={{ backgroundColor: area.theme.accent }}
      >
        <Icon size={44} />
      </div>

      {!unlocked ? (
        <div className="flex flex-col items-center gap-2 rounded-xl bg-[var(--color-surface-hover)] p-5 text-center">
          <Lock size={22} className="text-[var(--color-text-subtle)]" />
          <p className="text-sm font-semibold text-[var(--color-text)]">Locked</p>
          <p className="text-xs text-[var(--color-text-muted)]">
            Reach {area.xpRequired} total XP to unlock this area. You currently have {currentXp} XP.
          </p>
        </div>
      ) : (
        <>
          <p className="text-sm leading-relaxed text-[var(--color-text-muted)]">{area.lore}</p>

          <div className="mt-4">
            <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-[var(--color-text-subtle)]">
              <MapPin size={13} /> Locations
            </p>
            <div className="flex flex-col gap-2">
              {area.locations.map((loc) => (
                <div key={loc.name} className="rounded-xl bg-[var(--color-surface-hover)] p-3">
                  <p className="text-sm font-medium text-[var(--color-text)]">{loc.name}</p>
                  <p className="text-xs text-[var(--color-text-muted)]">{loc.description}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-4">
            <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-[var(--color-text-subtle)]">
              <Users size={13} /> Characters
            </p>
            <div className="flex flex-col gap-2">
              {area.npcs.map((npc) => (
                <div key={npc.name} className="rounded-xl bg-[var(--color-surface-hover)] p-3">
                  <p className="text-sm font-medium text-[var(--color-text)]">
                    {npc.name} <span className="font-normal text-[var(--color-text-subtle)]">— {npc.role}</span>
                  </p>
                  <p className="text-xs italic text-[var(--color-text-muted)]">"{npc.quote}"</p>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-4">
            <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-[var(--color-text-subtle)]">
              <Gem size={13} /> Collectibles
            </p>
            <div className="flex flex-wrap gap-2">
              {area.collectibles.map((c) => {
                const CIcon = getIcon(c.icon);
                return (
                  <div key={c.id} className="flex items-center gap-1.5 rounded-full bg-[var(--color-gold-soft)] px-3 py-1.5 text-xs font-medium text-[var(--color-gold)]">
                    <CIcon size={13} /> {c.name}
                  </div>
                );
              })}
            </div>
          </div>
        </>
      )}
    </Modal>
  );
}
