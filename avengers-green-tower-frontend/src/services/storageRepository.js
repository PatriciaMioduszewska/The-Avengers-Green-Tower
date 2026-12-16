const STORAGE_KEY = 'agt_frontend_state_v1';

/**
 * Single Responsibility (SRP):
 * Clean browser persistence adapter so pump actions, simulated readings,
 * and event logs survive page reloads without requiring a backend.
 */
export const storageRepository = {
  load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      return JSON.parse(raw);
    } catch {
      return null;
    }
  },
  save(state) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  },
  clear() {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  },
};
