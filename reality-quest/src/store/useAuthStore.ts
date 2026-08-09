import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { zustandStorageAdapter } from '@/lib/storage';
import { createId } from '@/lib/id';

/**
 * Local-first authentication for Reality Quest.
 *
 * There is no backend in this build, so "accounts" are local to the device:
 * a username/password pair hashed with the Web Crypto API and stored in
 * localStorage, or an instant Guest session with no credentials at all.
 * Every player's actual game progress lives in `useGameStore`, keyed by this
 * account's `id` — the interfaces below (`AuthUser`, `signUp`/`signIn`) are
 * intentionally shaped like a real backend so swapping in one later (email
 * verification, Google OAuth, Apple sign-in) only touches this file.
 */

export interface AuthUser {
  id: string;
  email: string | null;
  username: string;
  isGuest: boolean;
}

interface StoredAccount {
  id: string;
  email: string;
  username: string;
  passwordHash: string;
}

interface AuthState {
  currentUser: AuthUser | null;
  accounts: StoredAccount[];
  signUpWithPassword: (email: string, password: string, username: string) => Promise<{ ok: boolean; reason?: string }>;
  signInWithPassword: (email: string, password: string) => Promise<{ ok: boolean; reason?: string }>;
  continueAsGuest: () => void;
  signInWithGoogle: () => Promise<{ ok: boolean; reason?: string }>;
  signOut: () => void;
}

async function hashPassword(password: string): Promise<string> {
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const data = new TextEncoder().encode(password);
    const digest = await crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  // Extremely small environments without SubtleCrypto: fall back to a weak
  // hash rather than storing the plaintext password.
  let hash = 0;
  for (let i = 0; i < password.length; i++) {
    hash = (hash << 5) - hash + password.charCodeAt(i);
    hash |= 0;
  }
  return `weak-${hash}`;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      currentUser: null,
      accounts: [],

      signUpWithPassword: async (email, password, username) => {
        const trimmedEmail = email.trim().toLowerCase();
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) return { ok: false, reason: 'Enter a valid email address.' };
        if (password.length < 6) return { ok: false, reason: 'Password must be at least 6 characters.' };
        if (get().accounts.some((a) => a.email === trimmedEmail)) {
          return { ok: false, reason: 'An account with this email already exists.' };
        }
        const passwordHash = await hashPassword(password);
        const account: StoredAccount = {
          id: createId(),
          email: trimmedEmail,
          username: username.trim().slice(0, 24) || 'Adventurer',
          passwordHash,
        };
        set((state) => ({
          accounts: [...state.accounts, account],
          currentUser: { id: account.id, email: account.email, username: account.username, isGuest: false },
        }));
        return { ok: true };
      },

      signInWithPassword: async (email, password) => {
        const trimmedEmail = email.trim().toLowerCase();
        const account = get().accounts.find((a) => a.email === trimmedEmail);
        if (!account) return { ok: false, reason: 'No account found with that email.' };
        const passwordHash = await hashPassword(password);
        if (passwordHash !== account.passwordHash) return { ok: false, reason: 'Incorrect password.' };
        set({ currentUser: { id: account.id, email: account.email, username: account.username, isGuest: false } });
        return { ok: true };
      },

      continueAsGuest: () => {
        set({ currentUser: { id: `guest-${createId()}`, email: null, username: 'Guest', isGuest: true } });
      },

      // Google sign-in requires a real OAuth client + backend token exchange,
      // neither of which exist in this offline-first build. Surfaced here so
      // the UI can show a real (if unavailable) option rather than hiding it.
      signInWithGoogle: async () => {
        return { ok: false, reason: 'Google sign-in requires backend credentials that are not configured in this build. Try Guest mode or email/password instead.' };
      },

      signOut: () => set({ currentUser: null }),
    }),
    {
      name: 'reality-quest-auth',
      storage: {
        getItem: (name) => {
          const raw = zustandStorageAdapter.getItem(name);
          if (!raw) return null;
          try {
            return JSON.parse(raw);
          } catch {
            return null;
          }
        },
        setItem: (name, value) => zustandStorageAdapter.setItem(name, JSON.stringify(value)),
        removeItem: (name) => zustandStorageAdapter.removeItem(name),
      },
      version: 1,
    },
  ),
);
