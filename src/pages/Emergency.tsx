import { useEffect } from 'react';
import { Radio, Activity, Navigation, ShieldAlert, Wifi } from 'lucide-react';
import Sidebar from '@/components/ui/Sidebar';
import StatusBar from '@/components/ui/StatusBar';
import EvacuationButton from '@/components/ui/EvacuationButton';
import { useEmergencyStore, useMedicalStore, useRunnerStore } from '@/store';
import { cn } from '@/lib/utils';

export default function Emergency() {
  const { isEvacuationActive, evacuationProgress, updateEvacuationProgress } =
    useEmergencyStore();
  const { alerts } = useMedicalStore();
  const runners = useRunnerStore((s) => s.runners);

  useEffect(() => {
    if (!isEvacuationActive) return;
    const interval = setInterval(() => {
      updateEvacuationProgress(Math.min(100, evacuationProgress + 2));
    }, 500);
    return () => clearInterval(interval);
  }, [isEvacuationActive, evacuationProgress, updateEvacuationProgress]);

  const activeRescues = alerts.filter((a) => a.status === 'dispatched');
  const pendingAlerts = alerts.filter((a) => a.status === 'pending');

  const terminals = [
    { id: 't1', name: '1号医疗站终端', online: true, pushed: isEvacuationActive },
    { id: 't2', name: '2号医疗站终端', online: true, pushed: isEvacuationActive },
    { id: 't3', name: '3号医疗站终端', online: false, pushed: false },
    { id: 't4', name: '4号医疗站终端', online: true, pushed: isEvacuationActive },
    { id: 't5', name: '5号医疗站终端', online: true, pushed: isEvacuationActive },
    { id: 't6', name: '指挥中心终端', online: true, pushed: isEvacuationActive },
    { id: 't7', name: '志愿者调度终端', online: true, pushed: isEvacuationActive },
    { id: 't8', name: '安保中心终端', online: true, pushed: isEvacuationActive },
  ];

  return (
    <div className="flex h-screen bg-[#050d1a]">
      <Sidebar />

      <div className="flex flex-1 flex-col overflow-hidden">
        <div className="flex-1 overflow-auto p-6">
          <div className="flex flex-col items-center py-8">
            <EvacuationButton className="text-lg px-12 py-4" />

            {isEvacuationActive && (
              <div className="mt-6 w-full max-w-md">
                <div className="mb-2 flex items-center justify-between text-xs">
                  <span className="text-gray-400">疏散进度</span>
                  <span className="font-mono font-bold tabular-nums text-blue-400">
                    {evacuationProgress}%
                  </span>
                </div>
                <div className="h-3 w-full overflow-hidden rounded-full bg-gray-800">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-blue-500 to-cyan-400 transition-all"
                    style={{ width: `${evacuationProgress}%` }}
                  />
                </div>
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-6 mt-4">
            <div>
              <h2 className="mb-4 text-sm font-semibold tracking-wider text-gray-400">
                终端推送状态
              </h2>
              <div className="space-y-2">
                {terminals.map((terminal) => (
                  <div
                    key={terminal.id}
                    className="flex items-center justify-between rounded-lg border border-blue-500/20 bg-[#0A1628]/50 px-4 py-3"
                  >
                    <div className="flex items-center gap-3">
                      <Wifi
                        size={14}
                        className={cn(
                          terminal.online ? 'text-green-400' : 'text-gray-600'
                        )}
                      />
                      <span className="text-sm text-gray-300">{terminal.name}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span
                        className={cn(
                          'h-2 w-2 rounded-full',
                          terminal.online
                            ? 'bg-green-400 shadow-[0_0_6px_rgba(82,196,26,0.8)]'
                            : 'bg-gray-600'
                        )}
                      />
                      <span
                        className={cn(
                          'text-xs',
                          terminal.pushed
                            ? 'text-blue-400'
                            : terminal.online
                            ? 'text-amber-400'
                            : 'text-gray-600'
                        )}
                      >
                        {terminal.pushed
                          ? '已推送'
                          : terminal.online
                          ? '未推送'
                          : '离线'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h2 className="mb-4 text-sm font-semibold tracking-wider text-gray-400">
                活跃救援路径
              </h2>
              {activeRescues.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-gray-500">
                  <ShieldAlert size={32} className="mb-2 opacity-30" />
                  <p className="text-sm">暂无活跃救援</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {activeRescues.map((alert) => {
                    const runner = runners.find((r) => r.id === alert.runnerId);
                    return (
                      <div
                        key={alert.id}
                        className="rounded-lg border border-amber-500/30 bg-amber-500/5 p-4"
                      >
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-2">
                            <Navigation size={14} className="text-amber-400" />
                            <span className="text-sm font-semibold text-white">
                              {runner?.name ?? alert.runnerId}
                            </span>
                          </div>
                          <span
                            className={cn(
                              'rounded-md px-2 py-0.5 text-[10px] font-medium',
                              alert.severity === 'critical'
                                ? 'bg-red-500/20 text-red-400'
                                : 'bg-amber-500/20 text-amber-400'
                            )}
                          >
                            {alert.severity === 'critical' ? '紧急' : '警告'}
                          </span>
                        </div>
                        <div className="flex items-center gap-4 text-xs text-gray-400">
                          <span className="flex items-center gap-1">
                            <Activity size={11} />
                            {alert.type === 'heartRate' ? '心率异常' : '血氧异常'}
                          </span>
                          <span className="flex items-center gap-1">
                            <Radio size={11} />
                            医疗站: {alert.medicalStationId}
                          </span>
                          <span>路径节点: {alert.rescuePath.length}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {pendingAlerts.length > 0 && (
                <div className="mt-4 rounded-lg border border-red-500/30 bg-red-500/5 p-3">
                  <div className="flex items-center gap-2 text-xs text-red-400">
                    <span className="h-2 w-2 animate-pulse rounded-full bg-red-400" />
                    <span className="font-medium">{pendingAlerts.length} 条预警待处理</span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        <StatusBar />
      </div>
    </div>
  );
}
