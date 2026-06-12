import { useEffect, useState } from 'react';
import { Clock, Users, Trophy, AlertTriangle, Server } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useRunnerStore } from '@/store';

interface StatusItemProps {
  icon: React.ReactNode;
  label: string;
  value: string | number;
  color?: 'blue' | 'green' | 'red' | 'amber' | 'gray';
}

function StatusItem({ icon, label, value, color = 'blue' }: StatusItemProps) {
  const colorClasses = {
    blue: 'text-blue-400',
    green: 'text-green-400',
    red: 'text-red-400',
    amber: 'text-amber-400',
    gray: 'text-gray-400',
  };

  return (
    <div className="flex items-center gap-2.5">
      <span className={cn(colorClasses[color])}>{icon}</span>
      <div className="flex flex-col leading-tight">
        <span className="text-[10px] text-gray-500">{label}</span>
        <span className={cn('text-sm font-semibold', colorClasses[color])}>{value}</span>
      </div>
    </div>
  );
}

export default function StatusBar() {
  const [currentTime, setCurrentTime] = useState(new Date());
  const runners = useRunnerStore((state) => state.runners);

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const totalRunners = runners.length;
  const finishedRunners = runners.filter((r) => r.distance >= 42.195).length;
  const abnormalCount = runners.filter((r) => r.isAbnormal).length;
  const systemStatus = abnormalCount === 0 ? '正常' : '预警';

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('zh-CN', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    });
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      weekday: 'short',
    });
  };

  return (
    <div
      className="flex h-12 items-center justify-between border-t border-blue-500/20 bg-[#0A1628]/90 px-5 backdrop-blur-xl"
      style={{ boxShadow: 'inset 0 2px 20px rgba(24, 144, 255, 0.05)' }}
    >
      <div className="flex items-center gap-8">
        <div className="flex items-center gap-2.5">
          <Clock size={16} className="text-blue-400" />
          <div className="flex flex-col leading-tight">
            <span className="text-sm font-mono font-semibold text-blue-400 tabular-nums">
              {formatTime(currentTime)}
            </span>
            <span className="text-[10px] text-gray-500">{formatDate(currentTime)}</span>
          </div>
        </div>

        <div className="h-6 w-px bg-blue-500/10" />

        <StatusItem
          icon={<Users size={16} />}
          label="参赛人数"
          value={totalRunners}
          color="blue"
        />

        <div className="h-6 w-px bg-blue-500/10" />

        <StatusItem
          icon={<Trophy size={16} />}
          label="完赛人数"
          value={`${finishedRunners} / ${totalRunners}`}
          color="green"
        />

        <div className="h-6 w-px bg-blue-500/10" />

        <StatusItem
          icon={<AlertTriangle size={16} />}
          label="预警数"
          value={abnormalCount}
          color={abnormalCount > 0 ? 'red' : 'gray'}
        />
      </div>

      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2 rounded-md border border-blue-500/20 bg-blue-500/5 px-3 py-1">
          <Server size={14} className="text-blue-400" />
          <span className="text-[11px] text-gray-400">系统状态</span>
          <span
            className={cn(
              'h-2 w-2 rounded-full',
              systemStatus === '正常'
                ? 'bg-green-400 shadow-[0_0_8px_rgba(82,196,26,0.8)]'
                : 'bg-red-400 shadow-[0_0_8px_rgba(255,77,79,0.8)] animate-pulse'
            )}
          />
          <span
            className={cn(
              'text-xs font-medium',
              systemStatus === '正常' ? 'text-green-400' : 'text-red-400'
            )}
          >
            {systemStatus}
          </span>
        </div>
      </div>
    </div>
  );
}
