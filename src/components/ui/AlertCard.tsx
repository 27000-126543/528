import { AlertTriangle, Heart, Zap, Clock, User, MapPin, Send, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useRunnerStore } from '@/store';
import type { MedicalAlert } from '@/types';

interface AlertCardProps {
  alert: MedicalAlert;
  onDispatch?: (alertId: string) => void;
  onIgnore?: (alertId: string) => void;
}

export default function AlertCard({ alert, onDispatch, onIgnore }: AlertCardProps) {
  const runners = useRunnerStore((state) => state.runners);
  const runner = runners.find((r) => r.id === alert.runnerId);

  const isCritical = alert.severity === 'critical';
  const alertTypeLabel = alert.type === 'heartRate' ? '心率异常' : '血氧异常';
  const alertTypeIcon = alert.type === 'heartRate' ? <Heart size={14} /> : <Zap size={14} />;

  const formatTime = (timestamp: number) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString('zh-CN', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    });
  };

  const statusLabel = {
    pending: '待处理',
    dispatched: '已派单',
    resolved: '已解决',
  };

  const statusColor = {
    pending: 'bg-amber-500/15 text-amber-400 border-amber-500/30',
    dispatched: 'bg-blue-500/15 text-blue-400 border-blue-500/30',
    resolved: 'bg-green-500/15 text-green-400 border-green-500/30',
  };

  return (
    <div
      className={cn(
        'group relative overflow-hidden rounded-lg border p-4 transition-all duration-300',
        isCritical
          ? 'border-red-500/40 bg-red-500/5'
          : 'border-amber-500/40 bg-amber-500/5'
      )}
      style={
        isCritical
          ? {
              boxShadow: '0 0 20px rgba(255, 77, 79, 0.15)',
              animation: 'pulse-border-critical 2s infinite',
            }
          : {
              boxShadow: '0 0 15px rgba(250, 173, 20, 0.1)',
              animation: 'pulse-border-warning 2s infinite',
            }
      }
    >
      <style>
        {`
          @keyframes pulse-border-critical {
            0%, 100% { box-shadow: 0 0 20px rgba(255, 77, 79, 0.15), inset 0 0 20px rgba(255, 77, 79, 0.05); }
            50% { box-shadow: 0 0 35px rgba(255, 77, 79, 0.3), inset 0 0 30px rgba(255, 77, 79, 0.1); }
          }
          @keyframes pulse-border-warning {
            0%, 100% { box-shadow: 0 0 15px rgba(250, 173, 20, 0.1), inset 0 0 15px rgba(250, 173, 20, 0.03); }
            50% { box-shadow: 0 0 25px rgba(250, 173, 20, 0.2), inset 0 0 20px rgba(250, 173, 20, 0.06); }
          }
        `}
      </style>

      {alert.status === 'pending' && (
        <span
          className={cn(
            'absolute right-0 top-0 h-full w-1',
            isCritical ? 'bg-red-500' : 'bg-amber-500'
          )}
          style={{
            animation: 'pulse 1.5s ease-in-out infinite',
          }}
        />
      )}

      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3 flex-1">
          <div
            className={cn(
              'flex h-10 w-10 shrink-0 items-center justify-center rounded-lg',
              isCritical
                ? 'bg-red-500/20 text-red-400'
                : 'bg-amber-500/20 text-amber-400'
            )}
          >
            <AlertTriangle size={20} />
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span
                className={cn(
                  'inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-semibold',
                  isCritical
                    ? 'bg-red-500/20 text-red-400'
                    : 'bg-amber-500/20 text-amber-400'
                )}
              >
                {isCritical ? '紧急' : '警告'}
              </span>
              <span
                className={cn(
                  'inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-xs',
                  statusColor[alert.status]
                )}
              >
                {statusLabel[alert.status]}
              </span>
              <span className="inline-flex items-center gap-1 text-xs text-gray-400">
                {alertTypeIcon}
                {alertTypeLabel}
              </span>
            </div>

            <div className="mt-2 space-y-1">
              {runner && (
                <div className="flex items-center gap-2 text-sm">
                  <User size={13} className="text-gray-500" />
                  <span className="text-white font-medium">{runner.name}</span>
                  <span className="text-gray-500">#{runner.bibNumber}</span>
                  <span className="text-gray-500">·</span>
                  <span
                    className={cn(
                      'font-mono font-semibold tabular-nums',
                      isCritical ? 'text-red-400' : 'text-amber-400'
                    )}
                  >
                    {alert.type === 'heartRate'
                      ? `${alert.value} bpm`
                      : `${alert.value}% SpO₂`}
                  </span>
                </div>
              )}
              <div className="flex items-center gap-4 text-xs text-gray-500">
                <span className="flex items-center gap-1">
                  <MapPin size={12} />
                  赛段 {runner?.segmentId ?? '-'}
                </span>
                <span className="flex items-center gap-1">
                  <Clock size={12} />
                  {formatTime(alert.timestamp)}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {alert.status === 'pending' && (
        <div className="mt-4 flex gap-2">
          <button
            onClick={() => onDispatch?.(alert.id)}
            className={cn(
              'flex flex-1 items-center justify-center gap-1.5 rounded-md px-3 py-2 text-xs font-medium transition-all',
              isCritical
                ? 'bg-red-500/20 text-red-400 border border-red-500/30 hover:bg-red-500/30'
                : 'bg-blue-500/20 text-blue-400 border border-blue-500/30 hover:bg-blue-500/30'
            )}
          >
            <Send size={14} />
            立即派单
          </button>
          <button
            onClick={() => onIgnore?.(alert.id)}
            className="flex items-center justify-center gap-1.5 rounded-md border border-gray-600/30 bg-gray-500/10 px-3 py-2 text-xs font-medium text-gray-400 transition-all hover:bg-gray-500/20"
          >
            <X size={14} />
            忽略
          </button>
        </div>
      )}
    </div>
  );
}
