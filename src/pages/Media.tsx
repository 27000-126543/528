import { Radio, Video, MapPin, Send, Plane } from 'lucide-react';
import Sidebar from '@/components/ui/Sidebar';
import StatusBar from '@/components/ui/StatusBar';
import { useMediaStore, useRunnerStore } from '@/store';
import { cn } from '@/lib/utils';
import type { MediaVehicle } from '@/types';

const vehicleStatusLabels: Record<string, string> = {
  idle: '待命',
  following: '跟拍中',
  patrolling: '巡逻中',
  returning: '返航中',
};

const vehicleStatusColors: Record<string, string> = {
  idle: 'bg-gray-500/15 text-gray-400 border-gray-500/30',
  following: 'bg-blue-500/15 text-blue-400 border-blue-500/30',
  patrolling: 'bg-green-500/15 text-green-400 border-green-500/30',
  returning: 'bg-amber-500/15 text-amber-400 border-amber-500/30',
};

const hotspots = [
  { id: 'hs-1', name: '起跑区域', density: 'high', description: '大量选手聚集，需重点跟拍' },
  { id: 'hs-2', name: '10km补给站', density: 'medium', description: '选手密集补水，适合特写镜头' },
  { id: 'hs-3', name: '半程终点', density: 'high', description: '半马终点冲刺，精彩画面' },
  { id: 'hs-4', name: '30km极限区', density: 'medium', description: '选手体力临界，情感画面丰富' },
  { id: 'hs-5', name: '全程终点', density: 'high', description: '终点冲刺，最高优先级' },
];

const densityLabels: Record<string, string> = {
  high: '密集',
  medium: '中等',
  low: '稀疏',
};

const densityColors: Record<string, string> = {
  high: 'text-red-400',
  medium: 'text-amber-400',
  low: 'text-green-400',
};

export default function Media() {
  const { vehicles, assignVehicle } = useMediaStore();
  const runners = useRunnerStore((s) => s.runners);

  const drones = vehicles.filter((v) => v.type === 'drone');
  const broadcasts = vehicles.filter((v) => v.type === 'broadcast');

  const renderVehicle = (vehicle: MediaVehicle) => (
    <div
      key={vehicle.id}
      className="rounded-lg border border-blue-500/20 bg-[#0A1628]/50 p-4 transition-all hover:border-blue-500/30"
    >
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          {vehicle.type === 'drone' ? (
            <Plane size={14} className="text-cyan-400" />
          ) : (
            <Video size={14} className="text-blue-400" />
          )}
          <span className="text-sm font-semibold text-white">{vehicle.name}</span>
        </div>
        <span
          className={cn(
            'inline-flex items-center rounded-md border px-2 py-0.5 text-[10px] font-medium',
            vehicleStatusColors[vehicle.status]
          )}
        >
          {vehicleStatusLabels[vehicle.status]}
        </span>
      </div>

      <div className="mb-3 space-y-1 text-xs text-gray-400">
        <div className="flex items-center gap-1.5">
          <MapPin size={11} />
          <span className="font-mono tabular-nums">
            ({vehicle.position.x.toFixed(0)}, {vehicle.position.y.toFixed(0)},{' '}
            {vehicle.position.z.toFixed(0)})
          </span>
        </div>
        {vehicle.targetId && (
          <div className="flex items-center gap-1.5">
            <Radio size={11} />
            <span>
              跟踪:{' '}
              {runners.find((r) => r.id === vehicle.targetId)?.name ?? vehicle.targetId}
            </span>
          </div>
        )}
      </div>

      {vehicle.status === 'idle' && (
        <div className="flex gap-1.5">
          <button
            onClick={() =>
              assignVehicle(vehicle.id, {
                status: 'patrolling',
              })
            }
            className="flex items-center gap-1 rounded-md border border-green-500/30 bg-green-500/10 px-2 py-1.5 text-[10px] text-green-400 hover:bg-green-500/20"
          >
            <Send size={10} />
            巡逻
          </button>
          <button
            onClick={() => {
              const target = runners[Math.floor(Math.random() * runners.length)];
              assignVehicle(vehicle.id, {
                status: 'following',
                targetId: target.id,
              });
            }}
            className="flex items-center gap-1 rounded-md border border-blue-500/30 bg-blue-500/10 px-2 py-1.5 text-[10px] text-blue-400 hover:bg-blue-500/20"
          >
            <Radio size={10} />
            跟拍
          </button>
          <button
            onClick={() =>
              assignVehicle(vehicle.id, {
                status: 'returning',
              })
            }
            className="flex items-center gap-1 rounded-md border border-amber-500/30 bg-amber-500/10 px-2 py-1.5 text-[10px] text-amber-400 hover:bg-amber-500/20"
          >
            <Plane size={10} />
            返航
          </button>
        </div>
      )}
    </div>
  );

  return (
    <div className="flex h-screen bg-[#050d1a]">
      <Sidebar />

      <div className="flex flex-1 flex-col overflow-hidden">
        <div className="flex flex-1 overflow-hidden">
          <div className="w-[420px] shrink-0 overflow-y-auto border-r border-blue-500/20 p-6">
            <h2 className="mb-4 text-sm font-semibold tracking-wider text-gray-400">
              转播车
            </h2>
            <div className="space-y-3 mb-6">
              {broadcasts.map(renderVehicle)}
            </div>

            <h2 className="mb-4 text-sm font-semibold tracking-wider text-gray-400">
              无人机
            </h2>
            <div className="space-y-3">
              {drones.map(renderVehicle)}
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-6">
            <h2 className="mb-4 text-sm font-semibold tracking-wider text-gray-400">
              热点区域推荐
            </h2>
            <div className="space-y-3">
              {hotspots.map((hs) => (
                <div
                  key={hs.id}
                  className="rounded-lg border border-blue-500/20 bg-[#0A1628]/50 p-4 transition-all hover:border-blue-500/30"
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-semibold text-white">{hs.name}</span>
                    <span className={cn('text-xs font-medium', densityColors[hs.density])}>
                      {densityLabels[hs.density]}
                    </span>
                  </div>
                  <p className="text-xs text-gray-400 mb-3">{hs.description}</p>
                  <div className="flex gap-2">
                    <button
                      onClick={() => {
                        const idleDrone = drones.find((d) => d.status === 'idle');
                        if (idleDrone) {
                          assignVehicle(idleDrone.id, { status: 'patrolling' });
                        }
                      }}
                      className="flex items-center gap-1 rounded-md border border-blue-500/30 bg-blue-500/10 px-3 py-1.5 text-xs text-blue-400 hover:bg-blue-500/20"
                    >
                      <Send size={12} />
                      分配无人机
                    </button>
                    <button
                      onClick={() => {
                        const idleBroadcast = broadcasts.find((b) => b.status === 'idle');
                        if (idleBroadcast) {
                          assignVehicle(idleBroadcast.id, { status: 'patrolling' });
                        }
                      }}
                      className="flex items-center gap-1 rounded-md border border-cyan-500/30 bg-cyan-500/10 px-3 py-1.5 text-xs text-cyan-400 hover:bg-cyan-500/20"
                    >
                      <Video size={12} />
                      分配转播车
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <StatusBar />
      </div>
    </div>
  );
}
