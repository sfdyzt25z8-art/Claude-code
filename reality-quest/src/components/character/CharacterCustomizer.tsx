import { Lock } from 'lucide-react';
import type { CosmeticSlot } from '@/types';
import { COSMETIC_CATALOG, HAIR_COLORS, OUTFIT_COLORS, SKIN_TONES, isCosmeticUnlocked } from '@/lib/characterOptions';
import { useGameStore } from '@/store/useGameStore';
import { toast } from '@/store/useToastStore';

const SLOT_LABELS: Record<CosmeticSlot, string> = {
  hairStyle: 'Hair',
  outfit: 'Outfit',
  shoes: 'Shoes',
  accessory: 'Accessory',
  backpack: 'Backpack',
};

export function CharacterCustomizer() {
  const character = useGameStore((s) => s.character);
  const equip = useGameStore((s) => s.equipCosmetic);
  const setColor = useGameStore((s) => s.setCharacterColor);
  const ownedCosmeticIds = useGameStore((s) => s.ownedCosmeticIds);
  const unlockedAchievements = useGameStore((s) => s.unlockedAchievements);
  const ownedSet = new Set(ownedCosmeticIds);
  const achievementSet = new Set(unlockedAchievements.map((a) => a.id));

  const slots: CosmeticSlot[] = ['hairStyle', 'outfit', 'shoes', 'accessory', 'backpack'];

  return (
    <div className="flex flex-col gap-6">
      <div>
        <p className="mb-2 text-sm font-semibold text-[var(--color-text)]">Skin Tone</p>
        <div className="flex gap-2">
          {SKIN_TONES.map((tone) => (
            <button
              key={tone.value}
              type="button"
              onClick={() => useGameStore.setState((s) => ({ character: { ...s.character, skinTone: tone.value } }))}
              className={`h-9 w-9 rounded-full border-2 transition-transform hover:scale-110 ${
                character.skinTone === tone.value ? 'border-[var(--color-primary)] scale-110' : 'border-transparent'
              }`}
              style={{ backgroundColor: tone.color }}
              aria-label={tone.label}
            />
          ))}
        </div>
      </div>

      {slots.map((slot) => (
        <div key={slot}>
          <p className="mb-2 text-sm font-semibold text-[var(--color-text)]">{SLOT_LABELS[slot]}</p>
          <div className="flex flex-wrap gap-2">
            {COSMETIC_CATALOG.filter((item) => item.slot === slot).map((item) => {
              const unlocked = isCosmeticUnlocked(item, ownedSet, achievementSet);
              const active = character[slot] === item.value;
              return (
                <button
                  key={item.id}
                  type="button"
                  disabled={!unlocked}
                  onClick={() => {
                    if (!unlocked) {
                      toast(`Locked — ${item.unlockedBy === 'coins' ? `buy for ${item.cost} coins in the shop` : 'earn the required achievement first'}.`, 'info');
                      return;
                    }
                    equip(slot, item.value);
                  }}
                  className={`relative flex min-w-[92px] flex-col items-center gap-1 rounded-xl border px-3 py-2.5 text-center text-xs transition-all ${
                    active
                      ? 'border-[var(--color-primary)] bg-[var(--color-primary-soft)] text-[var(--color-text)]'
                      : 'border-[var(--color-border)] bg-[var(--color-bg-elevated)] text-[var(--color-text-muted)] hover:border-[var(--color-primary)]/50'
                  } ${!unlocked ? 'opacity-60' : ''}`}
                >
                  {!unlocked && <Lock size={12} className="absolute right-2 top-2 text-[var(--color-text-subtle)]" />}
                  <span className="font-medium">{item.name}</span>
                  {item.unlockedBy === 'coins' && !unlocked && <span className="text-[10px] text-[var(--color-gold)]">{item.cost} coins</span>}
                </button>
              );
            })}
          </div>
        </div>
      ))}

      <div>
        <p className="mb-2 text-sm font-semibold text-[var(--color-text)]">Hair Color</p>
        <div className="flex gap-2">
          {HAIR_COLORS.map((color) => (
            <button
              key={color}
              type="button"
              onClick={() => setColor('hairColor', color)}
              className={`h-8 w-8 rounded-full border-2 transition-transform hover:scale-110 ${
                character.hairColor === color ? 'border-[var(--color-primary)] scale-110' : 'border-transparent'
              }`}
              style={{ backgroundColor: color }}
              aria-label={`Hair color ${color}`}
            />
          ))}
        </div>
      </div>

      <div>
        <p className="mb-2 text-sm font-semibold text-[var(--color-text)]">Outfit Color</p>
        <div className="flex gap-2">
          {OUTFIT_COLORS.map((color) => (
            <button
              key={color}
              type="button"
              onClick={() => setColor('outfitColor', color)}
              className={`h-8 w-8 rounded-full border-2 transition-transform hover:scale-110 ${
                character.outfitColor === color ? 'border-[var(--color-primary)] scale-110' : 'border-transparent'
              }`}
              style={{ backgroundColor: color }}
              aria-label={`Outfit color ${color}`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
