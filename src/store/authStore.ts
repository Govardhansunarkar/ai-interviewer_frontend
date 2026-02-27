export interface AuthUser {
  email: string;
  name: string;
  picture: string;
}

export interface AuthState {
  token: string;
  user: AuthUser | null;
  isAuthenticated: boolean;
}

const STORAGE_KEY = "ai_interviewer_auth";

function loadFromStorage(): AuthState {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);
      if (parsed.token && parsed.user) {
        return { token: parsed.token, user: parsed.user, isAuthenticated: true };
      }
    }
  } catch {}
  return { token: "", user: null, isAuthenticated: false };
}

let state: AuthState = loadFromStorage();
let listeners: Array<() => void> = [];

export const authStore = {
  getState: () => state,

  login(token: string, user: AuthUser) {
    state = { token, user, isAuthenticated: true };
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ token, user }));
    listeners.forEach((fn) => fn());
  },

  logout() {
    state = { token: "", user: null, isAuthenticated: false };
    localStorage.removeItem(STORAGE_KEY);
    listeners.forEach((fn) => fn());
  },

  subscribe(listener: () => void) {
    listeners.push(listener);
    return () => {
      listeners = listeners.filter((fn) => fn !== listener);
    };
  },
};
