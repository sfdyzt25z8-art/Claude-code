import type { MapArea } from '@/types';

export const MAP_AREAS: MapArea[] = [
  {
    id: 'starter-village',
    name: 'Starter Village',
    order: 1,
    xpRequired: 0,
    theme: { gradient: 'from-emerald-500/30 to-lime-400/20', accent: '#4ade80', icon: 'Home' },
    lore: 'A cozy village at the edge of the map, where every adventurer begins. Warm lanterns line the paths, and the whole town seems to know your name already.',
    locations: [
      { name: "Elder's Hall", description: 'Where quests are first posted on the notice board.' },
      { name: 'Training Yard', description: 'A quiet spot to practice new skills before heading out.' },
      { name: 'Market Square', description: 'Traders sell trinkets and swap rumors about the road ahead.' },
    ],
    npcs: [
      { name: 'Mira the Guide', role: 'Village Elder', quote: 'Every great journey starts with one small quest completed.' },
      { name: 'Tomas', role: 'Blacksmith', quote: 'Bring me coins and I will fit you out for the road.' },
    ],
    collectibles: [
      { id: 'village-lantern', name: 'Lucky Lantern', icon: 'Lamp' },
      { id: 'village-map', name: 'Torn Map Fragment', icon: 'Map' },
    ],
  },
  {
    id: 'crystal-forest',
    name: 'Crystal Forest',
    order: 2,
    xpRequired: 500,
    theme: { gradient: 'from-cyan-500/30 to-teal-400/20', accent: '#22d3ee', icon: 'Trees' },
    lore: 'Ancient trees grown from living crystal hum with quiet light. Adventurers say the forest rewards patience — and quests completed with real focus.',
    locations: [
      { name: 'Glimmering Grove', description: 'Crystal trees that chime softly when the wind moves through them.' },
      { name: 'Hidden Spring', description: 'A pool said to sharpen the mind of anyone who studies beside it.' },
    ],
    npcs: [
      { name: 'Sable', role: 'Forest Ranger', quote: 'Slow down. The forest only shows its secrets to those who are paying attention.' },
    ],
    collectibles: [
      { id: 'forest-shard', name: 'Crystal Shard', icon: 'Gem' },
      { id: 'forest-leaf', name: 'Glowing Leaf', icon: 'Leaf' },
    ],
  },
  {
    id: 'desert-kingdom',
    name: 'Desert Kingdom',
    order: 3,
    xpRequired: 1200,
    theme: { gradient: 'from-amber-500/30 to-orange-400/20', accent: '#fbbf24', icon: 'Sun' },
    lore: 'A sunbaked kingdom of sandstone towers and endless dunes. Its people prize discipline and organization above all — nothing gets done here without a plan.',
    locations: [
      { name: 'Sunspire Palace', description: 'Seat of the Desert Court, and home to the realm\'s great library.' },
      { name: 'Caravan Bazaar', description: 'A bustling trade post where rare cosmetics change hands.' },
    ],
    npcs: [
      { name: 'Zahra', role: 'Court Scholar', quote: 'A goal without a plan is just a wish. Bring me your quests, and let us plan them properly.' },
    ],
    collectibles: [
      { id: 'desert-relic', name: 'Sunstone Relic', icon: 'Sparkles' },
      { id: 'desert-scroll', name: 'Ancient Scroll', icon: 'ScrollText' },
    ],
  },
  {
    id: 'frozen-mountains',
    name: 'Frozen Mountains',
    order: 4,
    xpRequired: 2000,
    theme: { gradient: 'from-sky-500/30 to-indigo-400/20', accent: '#38bdf8', icon: 'Mountain' },
    lore: 'Jagged peaks wrapped in permanent frost. Only the most consistent adventurers make it this far — the mountain tests streaks, not strength.',
    locations: [
      { name: "Frostpeak Summit", description: "The highest point on the known map, wreathed in cloud." },
      { name: 'Ice Hollow', description: 'A cavern of blue ice where echoes carry your own encouragement back to you.' },
    ],
    npcs: [
      { name: 'Bjorn', role: 'Mountain Guide', quote: 'It is not the biggest quest that gets you up the mountain. It is showing up again tomorrow.' },
    ],
    collectibles: [
      { id: 'mountain-crystal', name: 'Frost Crystal', icon: 'Snowflake' },
      { id: 'mountain-horn', name: "Guide's Horn", icon: 'BellRing' },
    ],
  },
  {
    id: 'sky-islands',
    name: 'Sky Islands',
    order: 5,
    xpRequired: 3000,
    theme: { gradient: 'from-fuchsia-500/30 to-purple-400/20', accent: '#e879f9', icon: 'CloudSun' },
    lore: 'Islands of floating stone drift above the clouds, connected by bridges of light. Only adventurers who have proven real dedication ever set foot here.',
    locations: [
      { name: 'Skyport Landing', description: 'Where floating skiffs dock between the islands.' },
      { name: 'Starlit Observatory', description: 'A place to reflect on how far you have come.' },
    ],
    npcs: [
      { name: 'Aeliana', role: 'Skyward Navigator', quote: 'From up here, you can finally see how much ground you have covered.' },
    ],
    collectibles: [
      { id: 'sky-feather', name: 'Phoenix Feather', icon: 'Feather' },
      { id: 'sky-star', name: 'Fallen Star', icon: 'Star' },
    ],
  },
  {
    id: 'ancient-castle',
    name: 'Ancient Castle',
    order: 6,
    xpRequired: 5000,
    theme: { gradient: 'from-violet-600/30 to-rose-500/20', accent: '#a855f7', icon: 'Castle' },
    lore: 'The final stronghold, said to hold the legacy of every great adventurer who came before. Reaching its gates is proof of a true Master Adventurer.',
    locations: [
      { name: 'Throne Hall', description: "The seat of the realm's oldest legends." },
      { name: 'Hall of Legacies', description: 'A gallery honoring adventurers who completed every corner of the map.' },
    ],
    npcs: [
      { name: 'The Keeper', role: 'Castle Guardian', quote: 'You have earned your place here. Few make it this far — fewer still keep going.' },
    ],
    collectibles: [
      { id: 'castle-crown', name: 'Ancient Crown Fragment', icon: 'Crown' },
      { id: 'castle-seal', name: "Keeper's Seal", icon: 'ShieldCheck' },
    ],
  },
];

export function getUnlockedAreas(totalXp: number): MapArea[] {
  return MAP_AREAS.filter((area) => totalXp >= area.xpRequired);
}

export function getNextLockedArea(totalXp: number): MapArea | null {
  const locked = MAP_AREAS.filter((area) => totalXp < area.xpRequired).sort((a, b) => a.order - b.order);
  return locked[0] ?? null;
}
