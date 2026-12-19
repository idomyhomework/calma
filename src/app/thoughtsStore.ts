import { create } from "zustand";

interface ThoughtsState {
  revision: number;
  bump: () => void;
}

export const useThoughtsStore = create<ThoughtsState>()((set) => ({
  revision: 0,
  bump: () => set((state) => ({ revision: state.revision + 1 })),
}));
