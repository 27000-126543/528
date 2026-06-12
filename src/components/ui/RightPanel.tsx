import { useState } from 'react';
import { ChevronRight, ChevronLeft, Activity, Zap, Wrench, Settings } from 'lucide-react';
import { cn } from '@/lib/utils';
import StatCard from './StatCard';
import { useRunnerStore } from '@/store';
import type { ReactNode } from 'react';

interface RightPanelProps {
  children?: ReactNode;
  title?: string;
}

const quickActions = [
  { icon: <Activity size={18} />, label: '实时监控', color: 'blue' as const },
  { icon: <Zap size={18} />, label: '快捷派单', color: 'amber' as const },
  { icon: <Wrench size={18} />, label: '资源调度', color: 'green' as const },
  { icon: <Settings size={18} />, label: '系统设置', color: 'gray' as const },
];

export default function RightPanel({ children, title = '数据面板' }: RightPanelProps) {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const runners = useRunnerStore((state) => state.runners);

  const totalRunners = runners.length;
  const finishedRunners = runners.filter((r) => r.distance >= 42.195).length;
  const abnormalRunners = runners.filter((r) => r.isAbnormal).length;
  const avgHeartRate =
    runners.length > 0 ? Math.round(runners.reduce((acc, r) => acc + r.heartRate, 0) / runners.length) : 0;

  return (
    <div
      className={cn(
        'relative flex h-full flex-col border-l border-blue-500/20 bg-[#0A1628]/70 backdrop-blur-xl transition-all duration-300',
        isCollapsed ? 'w-12' : 'w-80'
      )}
      style={{
        boxShadow: isCollapsed
          ? 'inset 2px 0 20px rgba(24, 144, 255, 0.05)'
          : 'inset 2px 0 30px rgba(24, 144, 255, 0.08)',
      }}
    >
      <button
        onClick={() => setIsCollapsed(!isCollapsed)}
        className="absolute -left-3 top-8 z-10 flex h-7 w-7 items-center justify-center rounded-full border border-blue-500/30 bg-[#0A1628] text-blue-400 shadow-lg shadow-blue-500/10 transition-all hover:bg-blue-500/20 hover:text-blue-300"
      >
        {isCollapsed ? <ChevronLeft size={16} /> : <ChevronRight size={16} />}
      </button>

      {!isCollapsed && (
        <>
          <div className="border-b border-blue-500/20 px-5 py-4">
            <h2 className="text-base font-semibold tracking-wide text-blue-300">{title}</h2>
            <p className="mt-0.5 text-xs text-gray-500">实时数据监控与操作面板</p>
          </div>

          <div className="flex-1 overflow-y-auto">
            <div className="grid grid-cols-2 gap-3 p-4">
              <StatCard
                title="参赛人数"
                value={totalRunners}
                icon={<Activity size={20} />}
                trend={2.5}
                color="blue"
              />
              <StatCard
                title="完赛人数"
                value={finishedRunners}
                icon={<Zap size={20} />}
                trend={12.3}
                color="green"
              />
              <StatCard
                title="异常预警"
                value={abnormalRunners}
                icon={<Activity size={20} />}
                trend={-1.2}
                color="red"
              />
              <StatCard
                title="平均心率"
                value={avgHeartRate}
                suffix="bpm"
                icon={<Activity size={20} />}
                trend={0.8}
                color="amber"
              />
            </div>

            <div className="px-4 pb-4">
              <h3 className="mb-3 text-xs font-medium uppercase tracking-wider text-gray-500">
                快捷操作
              </h3>
              <div className="grid grid-cols-4 gap-2">
                {quickActions.map((action, idx) => (
                  <button
                    key={idx}
                    className={cn(
                      'group flex flex-col items-center gap-1.5 rounded-lg border p-3 transition-all duration-300',
                      action.color === 'blue' &&
                        'border-blue-500/20 bg-blue-500/5 text-blue-400 hover:border-blue-500/40 hover:bg-blue-500/10',
                      action.color === 'amber' &&
                        'border-amber-500/20 bg-amber-500/5 text-amber-400 hover:border-amber-500/40 hover:bg-amber-500/10',
                      action.color === 'green' &&
                        'border-green-500/20 bg-green-500/5 text-green-400 hover:border-green-500/40 hover:bg-green-500/10',
                      action.color === 'gray' &&
                        'border-gray-500/20 bg-gray-500/5 text-gray-400 hover:border-gray-500/40 hover:bg-gray-500/10'
                    )}
                  >
                    <span className="transition-transform group-hover:scale-110">{action.icon}</span>
                    <span className="text-[10px]">{action.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {children && (
              <div className="border-t border-blue-500/20 p-4">
                {children}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
