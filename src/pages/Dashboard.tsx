import { useEffect, useState, useCallback } from 'react';
import Sidebar from '@/components/ui/Sidebar';
import RightPanel from '@/components/ui/RightPanel';
import StatusBar from '@/components/ui/StatusBar';
import RunnerDetail from '@/components/ui/RunnerDetail';
import ViewPresets from '@/components/ui/ViewPresets';
import type { ViewPresetKey } from '@/components/ui/ViewPresets';
import MarathonScene from '@/components/three/MarathonScene';
import { useRunnerStore } from '@/store';

export default function Dashboard() {
  const { runners, selectedRunnerId, updateRunnerVitals, setSelectedRunner } = useRunnerStore();
  const [activePreset, setActivePreset] = useState<ViewPresetKey>('global');

  useEffect(() => {
    const interval = setInterval(() => {
      const indicesToUpdate = new Set<number>();
      const count = Math.floor(Math.random() * 5) + 3;
      while (indicesToUpdate.size < count && indicesToUpdate.size < runners.length) {
        indicesToUpdate.add(Math.floor(Math.random() * runners.length));
      }
      indicesToUpdate.forEach((idx) => {
        const runner = runners[idx];
        const hrDelta = Math.floor(Math.random() * 11) - 5;
        const spo2Delta = Math.floor(Math.random() * 5) - 2;
        const paceDelta = Math.floor(Math.random() * 21) - 10;
        updateRunnerVitals(runner.id, {
          heartRate: Math.max(50, Math.min(200, runner.heartRate + hrDelta)),
          bloodOxygen: Math.max(80, Math.min(100, runner.bloodOxygen + spo2Delta)),
          pace: Math.max(180, Math.min(600, runner.pace + paceDelta)),
        });
      });
    }, 2000);
    return () => clearInterval(interval);
  }, [runners, updateRunnerVitals]);

  const handlePresetChange = useCallback((preset: ViewPresetKey) => {
    setActivePreset(preset);
  }, []);

  const handleRunnerClick = useCallback(
    (runnerId: string) => {
      setSelectedRunner(runnerId);
    },
    [setSelectedRunner]
  );

  return (
    <div className="flex h-screen bg-[#050d1a]">
      <Sidebar />

      <div className="flex flex-1 flex-col overflow-hidden">
        <div className="flex flex-1 overflow-hidden">
          <div className="relative flex-1">
            <MarathonScene />

            <div className="absolute left-4 top-4 z-10">
              <ViewPresets
                activePreset={activePreset}
                onChange={handlePresetChange}
              />
            </div>

            <div className="absolute bottom-4 left-4 z-10 rounded-lg border border-blue-500/20 bg-[#0A1628]/80 px-4 py-2 backdrop-blur-xl">
              <div className="flex items-center gap-4 text-xs text-gray-400">
                <span>
                  视角: <span className="text-blue-400 font-medium">{activePreset === 'global' ? '全局' : activePreset === 'start' ? '起点' : activePreset === 'finish' ? '终点' : activePreset === 'medical' ? '医疗区' : '补给区'}</span>
                </span>
                <span className="h-3 w-px bg-blue-500/20" />
                <span>
                  选手: <span className="text-cyan-400 font-semibold tabular-nums">{runners.length}</span>
                </span>
                <span className="h-3 w-px bg-blue-500/20" />
                <span>
                  异常: <span className="text-red-400 font-semibold tabular-nums">{runners.filter((r) => r.isAbnormal).length}</span>
                </span>
              </div>
            </div>

            <div className="absolute right-4 bottom-4 z-10 flex flex-col gap-2 max-h-60 overflow-y-auto">
              {runners
                .filter((r) => r.isAbnormal)
                .slice(0, 5)
                .map((runner) => (
                  <button
                    key={runner.id}
                    onClick={() => handleRunnerClick(runner.id)}
                    className="flex items-center gap-2 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-1.5 text-xs text-red-300 backdrop-blur-sm transition-all hover:bg-red-500/20"
                  >
                    <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-red-400" />
                    <span>{runner.name}</span>
                    <span className="text-red-400 font-mono tabular-nums">{runner.heartRate}bpm</span>
                  </button>
                ))}
            </div>
          </div>

          <RightPanel title="实时监控" />
        </div>

        <StatusBar />
      </div>

      <RunnerDetail
        runnerId={selectedRunnerId}
        onClose={() => setSelectedRunner(null)}
      />
    </div>
  );
}
