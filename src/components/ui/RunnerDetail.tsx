import { useEffect, useMemo } from 'react';
import { X, User, Heart, Activity, Clock, MapPin, Trophy, Zap } from 'lucide-react';
import ReactECharts from 'echarts-for-react';
import { cn } from '@/lib/utils';
import { useRunnerStore } from '@/store';
import type { Runner } from '@/types';

interface RunnerDetailProps {
  runnerId: string | null;
  onClose: () => void;
}

interface VitalCardProps {
  icon: React.ReactNode;
  label: string;
  value: number;
  unit: string;
  normalRange: string;
  isAbnormal: boolean;
  color: 'red' | 'blue' | 'green' | 'amber';
}

function VitalCard({ icon, label, value, unit, normalRange, isAbnormal, color }: VitalCardProps) {
  const colorClasses = {
    red: 'text-red-400 border-red-500/30 bg-red-500/5',
    blue: 'text-blue-400 border-blue-500/30 bg-blue-500/5',
    green: 'text-green-400 border-green-500/30 bg-green-500/5',
    amber: 'text-amber-400 border-amber-500/30 bg-amber-500/5',
  };

  return (
    <div
      className={cn(
        'rounded-lg border p-3 transition-all',
        isAbnormal && 'animate-pulse',
        colorClasses[color]
      )}
    >
      <div className="flex items-center gap-2 mb-2">
        {icon}
        <span className="text-xs text-gray-400">{label}</span>
      </div>
      <div className="flex items-baseline gap-1">
        <span className={cn('text-2xl font-bold tabular-nums', isAbnormal ? 'text-red-400' : '')}>
          {value}
        </span>
        <span className="text-xs text-gray-500">{unit}</span>
      </div>
      <p className="mt-1 text-[10px] text-gray-500">正常范围: {normalRange}</p>
    </div>
  );
}

export default function RunnerDetail({ runnerId, onClose }: RunnerDetailProps) {
  const runners = useRunnerStore((state) => state.runners);
  const selectedRunner = runners.find((r) => r.id === runnerId) as Runner | undefined;

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [onClose]);

  const paceHistoryOption = useMemo(() => {
    const times = Array.from({ length: 20 }, (_, i) => `${i * 3}min`);
    const data = Array.from({ length: 20 }, () => {
      const base = selectedRunner?.pace || 300;
      return Math.round(base + (Math.random() - 0.5) * 60);
    });

    return {
      backgroundColor: 'transparent',
      grid: { top: 10, right: 10, bottom: 24, left: 36 },
      tooltip: {
        trigger: 'axis',
        backgroundColor: 'rgba(10, 22, 40, 0.95)',
        borderColor: 'rgba(24, 144, 255, 0.3)',
        textStyle: { color: '#e2e8f0', fontSize: 11 },
        formatter: (params: unknown) => {
          const p = (params as Array<{ axisValue: string; value: number }>)[0];
          const pace = p.value;
          const min = Math.floor(pace);
          const sec = Math.round((pace - min) * 60);
          return `${p.axisValue}<br/>配速: ${min}'${sec.toString().padStart(2, '0')}"`;
        },
      },
      xAxis: {
        type: 'category',
        data: times,
        axisLine: { lineStyle: { color: 'rgba(24, 144, 255, 0.2)' } },
        axisLabel: { color: '#64748b', fontSize: 9, interval: 3 },
        axisTick: { show: false },
      },
      yAxis: {
        type: 'value',
        axisLine: { show: false },
        axisLabel: {
          color: '#64748b',
          fontSize: 9,
          formatter: (value: number) => {
            const min = Math.floor(value);
            return `${min}'`;
          },
        },
        splitLine: { lineStyle: { color: 'rgba(24, 144, 255, 0.08)', type: 'dashed' } },
      },
      series: [
        {
          type: 'line',
          data,
          smooth: true,
          symbol: 'none',
          lineStyle: {
            color: {
              type: 'linear',
              x: 0,
              y: 0,
              x2: 1,
              y2: 0,
              colorStops: [
                { offset: 0, color: '#22d3ee' },
                { offset: 1, color: '#3b82f6' },
              ],
            },
            width: 2,
          },
          areaStyle: {
            color: {
              type: 'linear',
              x: 0,
              y: 0,
              x2: 0,
              y2: 1,
              colorStops: [
                { offset: 0, color: 'rgba(59, 130, 246, 0.25)' },
                { offset: 1, color: 'rgba(59, 130, 246, 0)' },
              ],
            },
          },
        },
      ],
    };
  }, [selectedRunner?.pace]);

  if (!runnerId || !selectedRunner) return null;

  const formatPace = (paceMinPerKm: number) => {
    const min = Math.floor(paceMinPerKm);
    const sec = Math.round((paceMinPerKm - min) * 60);
    return `${min}'${sec.toString().padStart(2, '0')}"`;
  };

  const formatTime = (totalMinutes: number) => {
    const totalSeconds = Math.round(totalMinutes * 60);
    const h = Math.floor(totalSeconds / 3600);
    const m = Math.floor((totalSeconds % 3600) / 60);
    const s = totalSeconds % 60;
    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s
      .toString()
      .padStart(2, '0')}`;
  };

  const distanceKm = selectedRunner.distance.toFixed(2);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />
      <div
        className="relative w-full max-w-lg overflow-hidden rounded-xl border border-blue-500/20 bg-[#0A1628]/95 backdrop-blur-2xl"
        style={{
          boxShadow:
            '0 0 60px rgba(24, 144, 255, 0.15), 0 20px 60px rgba(0, 0, 0, 0.5)',
        }}
      >
        <div
          className="absolute inset-x-0 top-0 h-px"
          style={{
            background:
              'linear-gradient(90deg, transparent 0%, rgba(24, 144, 255, 0.5) 50%, transparent 100%)',
          }}
        />

        <div className="relative flex items-start justify-between border-b border-blue-500/20 p-5">
          <div className="flex items-start gap-4">
            <div className="relative">
              <div className="flex h-16 w-16 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500/30 to-cyan-400/30 border border-blue-500/30">
                <User size={32} className="text-blue-300" />
              </div>
              {selectedRunner.isAbnormal && (
                <span className="absolute -top-1 -right-1 h-4 w-4 animate-pulse rounded-full bg-red-500 border-2 border-[#0A1628] shadow-[0_0_10px_rgba(255,77,79,0.8)]" />
              )}
              {selectedRunner.isRecordBreaking && (
                <span className="absolute -bottom-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-amber-400 border-2 border-[#0A1628] shadow-[0_0_10px_rgba(250,173,20,0.8)]">
                  <Trophy size={10} className="text-[#0A1628]" />
                </span>
              )}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-xl font-bold text-white">{selectedRunner.name}</h3>
                <span className="rounded-md bg-blue-500/15 px-2 py-0.5 text-xs font-mono font-semibold text-blue-400 border border-blue-500/20">
                  #{selectedRunner.bibNumber}
                </span>
              </div>
              <p className="mt-1 text-sm text-gray-400">
                {selectedRunner.gender === 'male' ? '男' : '女'} · {selectedRunner.age}岁
              </p>
              <div className="mt-2 flex items-center gap-3 text-xs text-gray-500">
                <span className="flex items-center gap-1">
                  <MapPin size={12} />
                  赛段 {selectedRunner.segmentId}
                </span>
                <span className="flex items-center gap-1">
                  <Activity size={12} />
                  {distanceKm} km
                </span>
              </div>
            </div>
          </div>
          <button
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-gray-500 transition-all hover:bg-white/5 hover:text-gray-300"
          >
            <X size={18} />
          </button>
        </div>

        <div className="max-h-[70vh] overflow-y-auto p-5">
          <div className="grid grid-cols-3 gap-3">
            <VitalCard
              icon={<Heart size={16} />}
              label="心率"
              value={selectedRunner.heartRate}
              unit="bpm"
              normalRange="60-170"
              isAbnormal={selectedRunner.heartRate > 170}
              color={selectedRunner.heartRate > 170 ? 'red' : 'green'}
            />
            <VitalCard
              icon={<Zap size={16} />}
              label="血氧"
              value={selectedRunner.bloodOxygen}
              unit="%"
              normalRange="90-100"
              isAbnormal={selectedRunner.bloodOxygen < 90}
              color={selectedRunner.bloodOxygen < 90 ? 'red' : 'blue'}
            />
            <VitalCard
              icon={<Activity size={16} />}
              label="配速"
              value={parseFloat(selectedRunner.pace.toFixed(1))}
              unit="min/km"
              normalRange="3-8"
              isAbnormal={false}
              color="amber"
            />
          </div>

          <div className="mt-5 grid grid-cols-2 gap-3">
            <div className="rounded-lg border border-blue-500/20 bg-blue-500/5 p-3">
              <div className="flex items-center gap-2 mb-1">
                <Clock size={14} className="text-blue-400" />
                <span className="text-xs text-gray-400">完赛预测</span>
              </div>
              <p className="text-xl font-mono font-bold text-blue-400 tabular-nums">
                {formatTime(selectedRunner.predictedFinishTime)}
              </p>
            </div>
            <div className="rounded-lg border border-green-500/20 bg-green-500/5 p-3">
              <div className="flex items-center gap-2 mb-1">
                <Trophy size={14} className="text-green-400" />
                <span className="text-xs text-gray-400">当前配速</span>
              </div>
              <p className="text-xl font-mono font-bold text-green-400 tabular-nums">
                {formatPace(selectedRunner.pace)}/km
              </p>
            </div>
          </div>

          <div className="mt-5">
            <h4 className="mb-3 text-xs font-medium uppercase tracking-wider text-gray-500">
              历史配速趋势
            </h4>
            <div className="h-40 rounded-lg border border-blue-500/10 bg-white/[0.02] p-2">
              <ReactECharts option={paceHistoryOption} style={{ height: '100%', width: '100%' }} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
