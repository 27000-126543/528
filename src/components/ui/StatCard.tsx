import { useMemo } from 'react';
import ReactECharts from 'echarts-for-react';
import { TrendingUp, TrendingDown } from 'lucide-react';
import { cn } from '@/lib/utils';

export type StatCardColor = 'blue' | 'green' | 'red' | 'amber' | 'purple' | 'gray';

interface StatCardProps {
  title: string;
  value: number | string;
  icon?: React.ReactNode;
  suffix?: string;
  prefix?: string;
  trend?: number;
  color?: StatCardColor;
  sparklineData?: number[];
  className?: string;
}

const colorMap: Record<
  StatCardColor,
  {
    text: string;
    border: string;
    bg: string;
    iconBg: string;
    gradient: [string, string];
  }
> = {
  blue: {
    text: 'text-blue-400',
    border: 'border-blue-500/20',
    bg: 'bg-blue-500/5',
    iconBg: 'bg-blue-500/10',
    gradient: ['#22d3ee', '#3b82f6'],
  },
  green: {
    text: 'text-green-400',
    border: 'border-green-500/20',
    bg: 'bg-green-500/5',
    iconBg: 'bg-green-500/10',
    gradient: ['#34d399', '#22c55e'],
  },
  red: {
    text: 'text-red-400',
    border: 'border-red-500/20',
    bg: 'bg-red-500/5',
    iconBg: 'bg-red-500/10',
    gradient: ['#f87171', '#ef4444'],
  },
  amber: {
    text: 'text-amber-400',
    border: 'border-amber-500/20',
    bg: 'bg-amber-500/5',
    iconBg: 'bg-amber-500/10',
    gradient: ['#fbbf24', '#f59e0b'],
  },
  purple: {
    text: 'text-purple-400',
    border: 'border-purple-500/20',
    bg: 'bg-purple-500/5',
    iconBg: 'bg-purple-500/10',
    gradient: ['#a78bfa', '#8b5cf6'],
  },
  gray: {
    text: 'text-gray-400',
    border: 'border-gray-500/20',
    bg: 'bg-gray-500/5',
    iconBg: 'bg-gray-500/10',
    gradient: ['#9ca3af', '#6b7280'],
  },
};

export default function StatCard({
  title,
  value,
  icon,
  suffix,
  prefix,
  trend,
  color = 'blue',
  sparklineData,
  className,
}: StatCardProps) {
  const colors = colorMap[color];

  const defaultSparkline = useMemo(() => {
    return Array.from({ length: 12 }, () => Math.floor(Math.random() * 50) + 30);
  }, []);

  const data = sparklineData || defaultSparkline;

  const sparklineOption = useMemo(() => {
    return {
      backgroundColor: 'transparent',
      grid: { top: 5, right: 0, bottom: 0, left: 0 },
      xAxis: { type: 'category', show: false, data: data.map((_, i) => i) },
      yAxis: { type: 'value', show: false },
      tooltip: {
        show: false,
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
                { offset: 0, color: colors.gradient[0] },
                { offset: 1, color: colors.gradient[1] },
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
                { offset: 0, color: `${colors.gradient[1]}40` },
                { offset: 1, color: `${colors.gradient[1]}00` },
              ],
            },
          },
        },
      ],
    };
  }, [data, colors.gradient]);

  return (
    <div
      className={cn(
        'group relative overflow-hidden rounded-lg border p-3 transition-all duration-300 hover:scale-[1.02]',
        colors.border,
        colors.bg,
        className
      )}
      style={{
        boxShadow: '0 2px 10px rgba(0, 0, 0, 0.2)',
      }}
    >
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-xs text-gray-500">{title}</p>
          <div className="mt-1.5 flex items-baseline gap-0.5">
            {prefix && <span className={cn('text-sm', colors.text)}>{prefix}</span>}
            <span className={cn('text-2xl font-bold tabular-nums', colors.text)}>
              {typeof value === 'number' ? value.toLocaleString() : value}
            </span>
            {suffix && <span className="text-xs text-gray-500 ml-0.5">{suffix}</span>}
          </div>
        </div>
        {icon && (
          <div className={cn('flex h-8 w-8 items-center justify-center rounded-lg', colors.iconBg)}>
            <span className={colors.text}>{icon}</span>
          </div>
        )}
      </div>

      <div className="mt-2 flex items-center justify-between">
        {trend !== undefined && (
          <div
            className={cn(
              'flex items-center gap-0.5 text-xs font-medium',
              trend >= 0 ? 'text-green-400' : 'text-red-400'
            )}
          >
            {trend >= 0 ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
            <span>{Math.abs(trend)}%</span>
            <span className="text-gray-600 ml-0.5">vs 昨日</span>
          </div>
        )}
        {trend === undefined && <div />}
        <div className="h-8 w-20">
          <ReactECharts
            option={sparklineOption}
            style={{ height: '100%', width: '100%' }}
            opts={{ renderer: 'canvas' }}
          />
        </div>
      </div>
    </div>
  );
}
