import { AlertTriangle, Heart, Clock, CheckCircle2 } from 'lucide-react';
import Sidebar from '@/components/ui/Sidebar';
import StatusBar from '@/components/ui/StatusBar';
import StatCard from '@/components/ui/StatCard';
import AlertCard from '@/components/ui/AlertCard';
import { useMedicalStore } from '@/store';
import { cn } from '@/lib/utils';

export default function Medical() {
  const { medicalStations, alerts, dispatchRescue, resolveAlert } = useMedicalStore();

  const pendingCount = alerts.filter((a) => a.status === 'pending').length;
  const dispatchedCount = alerts.filter((a) => a.status === 'dispatched').length;
  const criticalCount = alerts.filter((a) => a.severity === 'critical' && a.status !== 'resolved').length;
  const resolvedCount = alerts.filter((a) => a.status === 'resolved').length;

  const stationStatusColor: Record<string, string> = {
    normal: 'border-green-500/30 bg-green-500/5',
    busy: 'border-amber-500/30 bg-amber-500/5',
    emergency: 'border-red-500/30 bg-red-500/5',
  };

  const stationStatusLabel: Record<string, string> = {
    normal: '正常',
    busy: '繁忙',
    emergency: '紧急',
  };

  const stationStatusBadge: Record<string, string> = {
    normal: 'bg-green-500/15 text-green-400 border-green-500/30',
    busy: 'bg-amber-500/15 text-amber-400 border-amber-500/30',
    emergency: 'bg-red-500/15 text-red-400 border-red-500/30 animate-pulse',
  };

  return (
    <div className="flex h-screen bg-[#050d1a]">
      <Sidebar />

      <div className="flex flex-1 flex-col overflow-hidden">
        <div className="flex-1 overflow-auto p-6">
          <div className="mb-6 grid grid-cols-4 gap-4">
            <StatCard
              title="待处理预警"
              value={pendingCount}
              icon={<AlertTriangle size={20} />}
              color="red"
            />
            <StatCard
              title="已派单"
              value={dispatchedCount}
              icon={<Clock size={20} />}
              color="blue"
            />
            <StatCard
              title="紧急预警"
              value={criticalCount}
              icon={<Heart size={20} />}
              color="amber"
            />
            <StatCard
              title="已解决"
              value={resolvedCount}
              icon={<CheckCircle2 size={20} />}
              color="green"
            />
          </div>

          <div className="flex gap-6">
            <div className="flex-1 min-w-0">
              <h2 className="mb-4 text-sm font-semibold tracking-wider text-gray-400">
                预警列表
              </h2>
              <div className="space-y-3 max-h-[calc(100vh-280px)] overflow-y-auto pr-2">
                {alerts.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-20 text-gray-500">
                    <CheckCircle2 size={40} className="mb-3 text-green-500/30" />
                    <p>暂无活跃预警</p>
                  </div>
                ) : (
                  alerts.map((alert) => (
                    <AlertCard
                      key={alert.id}
                      alert={alert}
                      onDispatch={(alertId) => dispatchRescue(alertId)}
                      onIgnore={(alertId) => resolveAlert(alertId)}
                    />
                  ))
                )}
              </div>
            </div>

            <div className="w-96 shrink-0">
              <h2 className="mb-4 text-sm font-semibold tracking-wider text-gray-400">
                医疗站状态
              </h2>
              <div className="grid grid-cols-2 gap-3">
                {medicalStations.map((station) => (
                  <div
                    key={station.id}
                    className={cn(
                      'rounded-lg border p-4 transition-all',
                      stationStatusColor[station.status]
                    )}
                  >
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-sm font-semibold text-white">{station.name}</span>
                      <span
                        className={cn(
                          'inline-flex items-center rounded-md border px-2 py-0.5 text-[10px] font-medium',
                          stationStatusBadge[station.status]
                        )}
                      >
                        {stationStatusLabel[station.status]}
                      </span>
                    </div>

                    <div className="space-y-2 text-xs text-gray-400">
                      <div className="flex items-center justify-between">
                        <span className="flex items-center gap-1.5">
                          <Heart size={12} className="text-red-400" />
                          医生
                        </span>
                        <span className="font-mono tabular-nums text-white">
                          {station.doctors}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="flex items-center gap-1.5">
                          <svg
                            width="12"
                            height="12"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            className="text-blue-400"
                          >
                            <path d="M7 17m-2 0a2 2 0 1 0 4 0a2 2 0 1 0 -4 0" />
                            <path d="M17 17m-2 0a2 2 0 1 0 4 0a2 2 0 1 0 -4 0" />
                            <path d="M5 17h-2v-6l2-5h9l4 5h1a2 2 0 0 1 2 2v4h-2m-4 0h-6" />
                          </svg>
                          救护车
                        </span>
                        <span className="font-mono tabular-nums text-white">
                          {station.ambulances}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span>活跃预警</span>
                        <span className="font-mono tabular-nums text-amber-400">
                          {alerts.filter(
                            (a) =>
                              a.medicalStationId === station.id && a.status !== 'resolved'
                          ).length}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <StatusBar />
      </div>
    </div>
  );
}
