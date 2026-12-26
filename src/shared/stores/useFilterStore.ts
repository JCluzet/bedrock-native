import { create } from 'zustand';

interface FilterState {
  readonly pendingOnly: boolean;
  readonly toggle: () => void;
}
export const useFilterStore = create<FilterState>((set) => ({
  pendingOnly: false,
  toggle: () => {
    set((state) => ({ pendingOnly: !state.pendingOnly }));
  },
}));
