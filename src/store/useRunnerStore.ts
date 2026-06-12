import { create } from 'zustand';
import type { Runner } from '../types';
import { mockRunners } from '../data';
import { MARATHON_DISTANCE } from '../utils/trackUtils';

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
          ? (() => {
              const newPace = vitals.pace ?? runner.pace;
              const predictedFinishTime = newPace * MARATHON_DISTANCE;
              return {
                ...runner,
                ...vitals,
                predictedFinishTime:
                  vitals.pace !== undefined || vitals.distance !== undefined
                    ? Math.round(predictedFinishTime * 100) / 100
                    : runner.predictedFinishTime,
                isAbnormal:
                  (vitals.heartRate !== undefined && vitals.heartRate > 170) ||
                  (vitals.bloodOxygen !== undefined && vitals.bloodOxygen < 90) ||
                  ((vitals.heartRate === undefined && vitals.bloodOxygen === undefined) &&
                    runner.isAbnormal),
              };
            })()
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
