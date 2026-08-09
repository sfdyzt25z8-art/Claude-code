import type { CharacterCustomization, CosmeticItem, SkinTone } from '@/types';

export const SKIN_TONES: { value: SkinTone; label: string; color: string }[] = [
  { value: 'fair', label: 'Fair', color: '#f4c9a0' },
  { value: 'tan', label: 'Tan', color: '#d9a066' },
  { value: 'olive', label: 'Olive', color: '#b98554' },
  { value: 'deep', label: 'Deep', color: '#7a4b30' },
];

export const HAIR_COLORS = ['#2d2233', '#5c3a21', '#a855f7', '#22d3ee', '#f87171', '#fbbf24', '#f4f1ff'];
export const OUTFIT_COLORS = ['#7c3aed', '#0ea5e9', '#22c55e', '#f97316', '#ec4899', '#64748b'];

export const DEFAULT_CHARACTER: CharacterCustomization = {
  skinTone: 'tan',
  hairStyle: 'short',
  hairColor: '#2d2233',
  outfit: 'traveler',
  outfitColor: '#7c3aed',
  shoes: 'boots',
  accessory: 'none',
  backpack: 'none',
};

/** Cosmetic catalog. `default` items are owned from the start; others must
 * be bought with coins or earned via an achievement. */
export const COSMETIC_CATALOG: CosmeticItem[] = [
  // Hair
  { id: 'hair-short', slot: 'hairStyle', value: 'short', name: 'Short Hair', description: 'Simple and practical.', cost: 0, unlockedBy: 'default', rarity: 'common' },
  { id: 'hair-bald', slot: 'hairStyle', value: 'bald', name: 'Bald', description: 'Aerodynamic and bold.', cost: 0, unlockedBy: 'default', rarity: 'common' },
  { id: 'hair-spiky', slot: 'hairStyle', value: 'spiky', name: 'Spiky Hair', description: 'For adventurers with main-character energy.', cost: 40, unlockedBy: 'coins', rarity: 'common' },
  { id: 'hair-long', slot: 'hairStyle', value: 'long', name: 'Long Hair', description: 'Flows dramatically in the wind.', cost: 60, unlockedBy: 'coins', rarity: 'rare' },
  { id: 'hair-braided', slot: 'hairStyle', value: 'braided', name: 'Braided Hair', description: 'Neatly braided for long journeys.', cost: 80, unlockedBy: 'coins', rarity: 'rare' },
  { id: 'hair-curly', slot: 'hairStyle', value: 'curly', name: 'Curly Hair', description: 'Bouncy and full of personality.', cost: 0, unlockedBy: 'achievement', requiredAchievementId: 'quest-beginner', rarity: 'rare' },

  // Outfits
  { id: 'outfit-traveler', slot: 'outfit', value: 'traveler', name: "Traveler's Garb", description: 'A sturdy outfit for the road.', cost: 0, unlockedBy: 'default', rarity: 'common' },
  { id: 'outfit-ranger', slot: 'outfit', value: 'ranger', name: 'Ranger Cloak', description: 'Light armor favored by scouts.', cost: 100, unlockedBy: 'coins', rarity: 'rare' },
  { id: 'outfit-warrior', slot: 'outfit', value: 'warrior', name: 'Warrior Plate', description: 'Battle-tested armor plating.', cost: 150, unlockedBy: 'coins', rarity: 'epic' },
  { id: 'outfit-mage', slot: 'outfit', value: 'mage', name: 'Mage Robes', description: 'Woven with faint, glowing thread.', cost: 150, unlockedBy: 'coins', rarity: 'epic' },
  { id: 'outfit-ninja', slot: 'outfit', value: 'ninja', name: 'Shadow Garb', description: 'Silent, swift, and stylish.', cost: 0, unlockedBy: 'achievement', requiredAchievementId: 'quest-10', rarity: 'epic' },
  { id: 'outfit-royal', slot: 'outfit', value: 'royal', name: 'Royal Regalia', description: 'Fit for a Master Adventurer.', cost: 0, unlockedBy: 'achievement', requiredAchievementId: 'level-10', rarity: 'legendary' },

  // Shoes
  { id: 'shoes-boots', slot: 'shoes', value: 'boots', name: 'Travel Boots', description: 'Comfortable for long walks.', cost: 0, unlockedBy: 'default', rarity: 'common' },
  { id: 'shoes-sandals', slot: 'shoes', value: 'sandals', name: 'Desert Sandals', description: 'Light and breathable.', cost: 30, unlockedBy: 'coins', rarity: 'common' },
  { id: 'shoes-sneakers', slot: 'shoes', value: 'sneakers', name: 'Adventure Sneakers', description: 'Built for speed.', cost: 50, unlockedBy: 'coins', rarity: 'rare' },
  { id: 'shoes-greaves', slot: 'shoes', value: 'greaves', name: 'Iron Greaves', description: 'Heavy-duty leg armor.', cost: 90, unlockedBy: 'coins', rarity: 'epic' },

  // Accessories
  { id: 'accessory-none', slot: 'accessory', value: 'none', name: 'No Accessory', description: 'Keep it simple.', cost: 0, unlockedBy: 'default', rarity: 'common' },
  { id: 'accessory-scarf', slot: 'accessory', value: 'scarf', name: 'Cozy Scarf', description: 'A splash of color.', cost: 25, unlockedBy: 'coins', rarity: 'common' },
  { id: 'accessory-goggles', slot: 'accessory', value: 'goggles', name: 'Explorer Goggles', description: 'For squinting at distant horizons.', cost: 45, unlockedBy: 'coins', rarity: 'rare' },
  { id: 'accessory-amulet', slot: 'accessory', value: 'amulet', name: 'Glowing Amulet', description: 'Hums faintly with quest energy.', cost: 70, unlockedBy: 'coins', rarity: 'epic' },
  { id: 'accessory-cape', slot: 'accessory', value: 'cape', name: "Hero's Cape", description: 'Billows dramatically at all times.', cost: 0, unlockedBy: 'achievement', requiredAchievementId: 'streak-7', rarity: 'epic' },
  { id: 'accessory-crown', slot: 'accessory', value: 'crown', name: 'Adventurer Crown', description: 'Only for those who have proven themselves.', cost: 0, unlockedBy: 'achievement', requiredAchievementId: 'master-adventurer', rarity: 'legendary' },

  // Backpacks
  { id: 'backpack-none', slot: 'backpack', value: 'none', name: 'No Backpack', description: 'Traveling light.', cost: 0, unlockedBy: 'default', rarity: 'common' },
  { id: 'backpack-satchel', slot: 'backpack', value: 'satchel', name: 'Leather Satchel', description: 'Just enough room for the essentials.', cost: 35, unlockedBy: 'coins', rarity: 'common' },
  { id: 'backpack-explorer', slot: 'backpack', value: 'explorer', name: "Explorer's Pack", description: 'Ready for a long expedition.', cost: 65, unlockedBy: 'coins', rarity: 'rare' },
  { id: 'backpack-enchanted', slot: 'backpack', value: 'enchanted', name: 'Enchanted Pack', description: 'Faintly sparkles — bigger on the inside.', cost: 0, unlockedBy: 'achievement', requiredAchievementId: 'explorer', rarity: 'legendary' },
];

export function isCosmeticUnlocked(
  item: CosmeticItem,
  ownedIds: Set<string>,
  unlockedAchievementIds: Set<string>,
): boolean {
  if (item.unlockedBy === 'default') return true;
  if (item.unlockedBy === 'coins') return ownedIds.has(item.id);
  if (item.unlockedBy === 'achievement') {
    return item.requiredAchievementId ? unlockedAchievementIds.has(item.requiredAchievementId) : false;
  }
  return false;
}
