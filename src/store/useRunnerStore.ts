import { create } from 'zustand';
import type { Runner } from '../types';
import { mockRunners } from '../data';

interface RunnerState {
  runners: Runner[];
  selectedRunnerId: string | null;
  updateRunnerVitals: (
    runnerId: string,
    vitals: Partial<Pick<Runner, 'heartRate' | 'bloodOxygen' | 'pace' | 'position' | 'distance'>>
  ) => void;
  setSelectedRunner: (runnerId: string | null) => void;
  checkAbnormalities: () => string[];
}

export const useRunnerStore = create<RunnerState>((set, get) => ({
  runners: mockRunners,
  selectedRunnerId: null,

  updateRunnerVitals: (runnerId, vitals) =>
    set((state) => ({
      runners: state.runners.map((runner) =>
        runner.id === runnerId
          ? {
              ...runner,
              ...vitals,
              isAbnormal:
                (vitals.heartRate !== undefined && vitals.heartRate > 170) ||
                (vitals.bloodOxygen !== undefined && vitals.bloodOxygen < 90),
            }
          : runner
      ),
    })),

  setSelectedRunner: (runnerId) => set({ selectedRunnerId: runnerId }),

  checkAbnormalities: () => {
    const { runners } = get();
    return runners
      .filter(
        (runner) => runner.heartRate > 170 || runner.bloodOxygen < 90 || runner.isAbnormal
      )
      .map((runner) => runner.id);
  },
}));
