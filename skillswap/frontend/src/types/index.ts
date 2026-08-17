export type SkillLevel = "BEGINNER" | "INTERMEDIATE" | "ADVANCED";
export type UserSkillType = "TEACH" | "LEARN";
export type LearningFormat = "CHAT" | "VIDEO_CALL" | "IN_PERSON" | "SHARED_PROJECT";
export type SkillCategory =
  | "TECHNOLOGY" | "LANGUAGE" | "MUSIC" | "ART_DESIGN" | "BUSINESS"
  | "FITNESS_HEALTH" | "COOKING" | "WRITING" | "ACADEMIC" | "LIFESTYLE" | "OTHER";

export interface User {
  id: string;
  email: string;
  username: string;
  firstName: string;
  bio: string;
  avatarEmoji: string;
  avatarColor: string;
  isMinor: boolean;
  allowInPerson: boolean;
  showOnlineStatus: boolean;
  discoverable: boolean;
  goals: string;
  weeklyHours: number;
  preferredFormats: LearningFormat[];
  role: string;
  plan: "FREE" | "PRO";
  onboardingComplete: boolean;
  currentStreak: number;
  longestStreak: number;
  totalLearningMinutes: number;
  memberSince: string;
}

export interface Skill {
  id: string;
  name: string;
  category: SkillCategory;
}

export interface UserSkill {
  id: string;
  type: UserSkillType;
  level: SkillLevel;
  skill: Skill;
}

export interface LearningGoal {
  id: string;
  title: string;
  status: "ACTIVE" | "COMPLETED" | "ARCHIVED";
  progress: number;
  targetDate: string | null;
  skill: Skill | null;
  createdAt: string;
}

export interface MatchCard {
  id: string;
  username: string;
  firstName: string;
  bio: string;
  avatarEmoji: string;
  avatarColor: string;
  goals: string;
  weeklyHours: number;
  preferredFormats: LearningFormat[];
  isPro: boolean;
  teachSkills: { name: string; level: SkillLevel; category?: SkillCategory }[];
  learnSkills: { name: string; level: SkillLevel; category?: SkillCategory }[];
  compatibility: number;
  matchReasons: string[];
  youTeachThem?: string[];
  theyTeachYou?: string[];
  status?: "SUGGESTED" | "CONNECTED" | "DISMISSED";
}

export interface LearningSession {
  id: string;
  hostId: string;
  hostName: string;
  partnerId: string | null;
  partnerName: string | null;
  skill: Skill;
  topic: string;
  scheduledAt: string;
  durationMinutes: number;
  format: "ONLINE" | "IN_PERSON";
  goals: string;
  status: "SCHEDULED" | "COMPLETED" | "CANCELLED";
  recurrence: "NONE" | "WEEKLY" | "BIWEEKLY";
}

export interface Conversation {
  id: string;
  otherUser: { id: string; username: string; firstName: string; avatarEmoji: string; avatarColor: string };
  lastMessage: { body: string; senderId: string; createdAt: string } | null;
  lastMessageAt: string;
  unreadCount: number;
}

export interface Message {
  id: string;
  senderId: string;
  body: string;
  createdAt: string;
  readAt?: string | null;
}

export interface Badge {
  key: string;
  emoji: string;
  title: string;
  description: string;
  earned: boolean;
  earnedAt: string | null;
}

export interface Progress {
  skillsTeaching: number;
  skillsLearning: number;
  activeGoals: number;
  completedGoals: number;
  sessionsCompleted: number;
  learningHours: number;
  currentStreak: number;
  longestStreak: number;
  badges: Badge[];
  isPro: boolean;
  analytics?: {
    minutesBySkill: { skill: string; minutes: number }[];
    minutesByWeek: { weekStart: string; minutes: number }[];
  };
}

export interface Notification {
  id: string;
  type: string;
  title: string;
  body: string;
  link: string;
  readAt: string | null;
  createdAt: string;
}

export interface AiMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  createdAt: string;
}
