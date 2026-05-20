import { create } from "zustand";
import { persist } from "zustand/middleware";

import { api, ACCESS_TOKEN_KEY, REFRESH_TOKEN_KEY } from "./api";
import type { User } from "@/types";

type AuthState = {
  user: User | null;
  hydrated: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (data: { email: string; password: string; first_name?: string; last_name?: string }) => Promise<void>;
  logout: () => void;
  refresh: () => Promise<void>;
  setHydrated: () => void;
};

const setTokens = (access: string, refresh?: string) => {
  if (typeof window === "undefined") return;
  localStorage.setItem(ACCESS_TOKEN_KEY, access);
  if (refresh) localStorage.setItem(REFRESH_TOKEN_KEY, refresh);
};

const clearTokens = () => {
  if (typeof window === "undefined") return;
  localStorage.removeItem(ACCESS_TOKEN_KEY);
  localStorage.removeItem(REFRESH_TOKEN_KEY);
};

/**
 * Token refresh is a single-flight operation. Without this guard, React strict
 * mode (dev) or any concurrent caller would fire two requests with the same
 * refresh token; SimpleJWT's `BLACKLIST_AFTER_ROTATION` then invalidates the
 * second one and we get spuriously logged out on every page reload.
 */
let refreshInFlight: Promise<void> | null = null;

export const useAuth = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      hydrated: false,
      setHydrated: () => set({ hydrated: true }),

      async login(email, password) {
        const data = await api.post<{ access: string; refresh: string; user: User }>(
          "/auth/login/",
          { email, password },
          { auth: false },
        );
        setTokens(data.access, data.refresh);
        set({ user: data.user });
      },

      async register(payload) {
        await api.post("/auth/register/", payload, { auth: false });
        await useAuth.getState().login(payload.email, payload.password);
      },

      logout() {
        clearTokens();
        set({ user: null });
      },

      async refresh() {
        if (typeof window === "undefined") return;
        if (refreshInFlight) return refreshInFlight;

        const refreshToken = localStorage.getItem(REFRESH_TOKEN_KEY);
        if (!refreshToken) return;

        refreshInFlight = (async () => {
          try {
            // SimpleJWT with ROTATE_REFRESH_TOKENS=True returns a new refresh
            // token too — store it so the next refresh isn't blacklisted.
            const data = await api.post<{ access: string; refresh?: string }>(
              "/auth/refresh/",
              { refresh: refreshToken },
              { auth: false },
            );
            setTokens(data.access, data.refresh);
            const user = await api.get<User>("/auth/me/");
            set({ user });
          } catch {
            clearTokens();
            set({ user: null });
          } finally {
            refreshInFlight = null;
          }
        })();
        return refreshInFlight;
      },
    }),
    { name: "beauty-auth", partialize: (s) => ({ user: s.user }) },
  ),
);
