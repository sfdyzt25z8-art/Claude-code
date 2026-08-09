export type Difficulty = 'easy' | 'medium' | 'hard' | 'epic';

export type QuestCategory = 'school' | 'fitness' | 'creativity' | 'organization' | 'personal' | 'other';

export interface Quest {
  id: string;
  title: string;
  description: string;
  difficulty: Difficulty;
  category: QuestCategory;
  xpReward: number;
  coinReward: number;
  deadline?: string; // ISO date
  status: 'active' | 'completed';
  createdAt: string;
  completedAt?: string;
  source: 'manual' | 'quest-master' | 'onboarding' | 'sample';
}

export type HairStyle = 'short' | 'spiky' | 'long' | 'braided' | 'curly' | 'bald';
export type Outfit = 'traveler' | 'warrior' | 'mage' | 'ranger' | 'royal' | 'ninja';
export type Shoes = 'boots' | 'sandals' | 'sneakers' | 'greaves';
export type Accessory = 'none' | 'scarf' | 'amulet' | 'crown' | 'goggles' | 'cape';
export type Backpack = 'none' | 'satchel' | 'explorer' | 'enchanted';
export type SkinTone = 'fair' | 'tan' | 'deep' | 'olive';

export interface CharacterCustomization {
  skinTone: SkinTone;
  hairStyle: HairStyle;
  hairColor: string;
  outfit: Outfit;
  outfitColor: string;
  shoes: Shoes;
  accessory: Accessory;
  backpack: Backpack;
}

export type CosmeticSlot = 'hairStyle' | 'outfit' | 'shoes' | 'accessory' | 'backpack';

export interface CosmeticItem {
  id: string;
  slot: CosmeticSlot;
  value: string;
  name: string;
  description: string;
  cost: number;
  unlockedBy: 'default' | 'coins' | 'achievement';
  requiredAchievementId?: string;
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
}

export interface InventoryCollectible {
  id: string;
  name: string;
  description: string;
  areaId: string;
  icon: string;
  foundAt: string;
}

export type AchievementConditionType =
  | 'quests-completed'
  | 'level-reached'
  | 'streak-current'
  | 'streak-longest'
  | 'areas-unlocked'
  | 'all-areas-unlocked';

export interface AchievementDefinition {
  id: string;
  name: string;
  description: string;
  icon: string;
  conditionType: AchievementConditionType;
  target: number;
  coinReward: number;
}

export interface UnlockedAchievement {
  id: string;
  unlockedAt: string;
}

export interface MapNPC {
  name: string;
  role: string;
  quote: string;
}

export interface MapLocation {
  name: string;
  description: string;
}

export interface MapAreaCollectible {
  id: string;
  name: string;
  icon: string;
}

export interface MapArea {
  id: string;
  name: string;
  order: number;
  xpRequired: number;
  theme: {
    gradient: string;
    accent: string;
    icon: string;
  };
  lore: string;
  locations: MapLocation[];
  npcs: MapNPC[];
  collectibles: MapAreaCollectible[];
}

export interface StreakState {
  current: number;
  longest: number;
  lastCompletedDate: string | null; // ISO date (yyyy-mm-dd)
  freezeAvailable: boolean;
}

export type NotificationType =
  | 'daily-quests'
  | 'area-unlocked'
  | 'achievement-unlocked'
  | 'level-up'
  | 'shop-item'
  | 'streak'
  | 'quest-complete'
  | 'system';

export interface AppNotification {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  createdAt: string;
  read: boolean;
}

export interface Friend {
  id: string;
  username: string;
  level: number;
  xp: number;
  isMock: true;
}

export interface PlayerProfile {
  username: string;
  createdAt: string;
  level: number;
  xp: number;
  coins: number;
  totalXpEarned: number;
  totalQuestsCompleted: number;
  totalCoinsEarned: number;
  favoriteCategories: QuestCategory[];
  onboarded: boolean;
}

export interface QuestPreset {
  title: string;
  description: string;
  difficulty: Difficulty;
  category: QuestCategory;
  xpReward: number;
}
