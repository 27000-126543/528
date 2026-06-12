import { create } from 'zustand';

interface EmergencyState {
  isEvacuationActive: boolean;
  evacuationProgress: number;
  startEvacuation: () => void;
  endEvacuation: () => void;
  updateEvacuationProgress: (progress: number) => void;
}

export const useEmergencyStore = create<EmergencyState>((set) => ({
  isEvacuationActive: false,
  evacuationProgress: 0,

  startEvacuation: () => set({ isEvacuationActive: true, evacuationProgress: 0 }),

  endEvacuation: () => set({ isEvacuationActive: false, evacuationProgress: 100 }),

  updateEvacuationProgress: (progress) =>
    set((state) => ({
      evacuationProgress: Math.max(0, Math.min(100, progress)),
      isEvacuationActive: state.isEvacuationActive && progress < 100,
    })),
}));
