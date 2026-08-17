import { create } from "zustand";
import { api, ApiError } from "../lib/api";
import type { User } from "../types";

interface AuthState {
  user: User | null;
  loading: boolean;
  initialized: boolean;
  error: string | null;
  init: () => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  signup: (data: { email: string; password: string; username: string; firstName: string; birthYear?: number }) => Promise<void>;
  logout: () => Promise<void>;
  refresh: () => Promise<void>;
  setUser: (user: User) => void;
  clearError: () => void;
}

export const useAuth = create<AuthState>((set) => ({
  user: null,
  loading: false,
  initialized: false,
  error: null,

  init: async () => {
    try {
      const { user } = await api.get<{ user: User }>("/auth/me");
      set({ user, initialized: true });
    } catch {
      set({ user: null, initialized: true });
    }
  },

  login: async (email, password) => {
    set({ loading: true, error: null });
    try {
      const { user } = await api.post<{ user: User }>("/auth/login", { email, password });
      set({ user, loading: false });
    } catch (e) {
      set({ loading: false, error: e instanceof ApiError ? e.message : "Something went wrong" });
      throw e;
    }
  },

  signup: async (data) => {
    set({ loading: true, error: null });
    try {
      const { user } = await api.post<{ user: User }>("/auth/signup", data);
      set({ user, loading: false });
    } catch (e) {
      set({ loading: false, error: e instanceof ApiError ? e.message : "Something went wrong" });
      throw e;
    }
  },

  logout: async () => {
    await api.post("/auth/logout").catch(() => {});
    set({ user: null });
  },

  refresh: async () => {
    const { user } = await api.get<{ user: User }>("/auth/me");
    set({ user });
  },

  setUser: (user) => set({ user }),
  clearError: () => set({ error: null }),
}));
