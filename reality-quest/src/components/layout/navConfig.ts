import { Backpack, Home, Map, Swords, User, type LucideIcon } from 'lucide-react';

export interface NavItem {
  label: string;
  path: string;
  icon: LucideIcon;
}

export const navItems: NavItem[] = [
  { label: 'Home', path: '/', icon: Home },
  { label: 'Quests', path: '/quests', icon: Swords },
  { label: 'Map', path: '/map', icon: Map },
  { label: 'Inventory', path: '/inventory', icon: Backpack },
  { label: 'Profile', path: '/profile', icon: User },
];
