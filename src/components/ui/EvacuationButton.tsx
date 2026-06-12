import { useState, useEffect } from 'react';
import { AlertTriangle, ShieldAlert, X, Check, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useEmergencyStore } from '@/store';

interface EvacuationButtonProps {
  className?: string;
  onConfirm?: () => void;
  onCancel?: () => void;
}

export default function EvacuationButton({ className, onConfirm, onCancel }: EvacuationButtonProps) {
  const [showConfirm, setShowConfirm] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const [confirmed, setConfirmed] = useState(false);
  const { isEvacuationActive, evacuationProgress, startEvacuation, endEvacuation } =
    useEmergencyStore();

  useEffect(() => {
    if (showConfirm && countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [showConfirm, countdown]);

  const handleClick = () => {
    if (isEvacuationActive) {
      setShowConfirm(true);
      return;
    }
    setShowConfirm(true);
    setCountdown(3);
    setConfirmed(false);
  };

  const handleConfirm = () => {
    if (isEvacuationActive) {
      endEvacuation();
    } else {
      startEvacuation();
    }
    setShowConfirm(false);
    setConfirmed(true);
    onConfirm?.();
    setTimeout(() => setConfirmed(false), 2000);
  };

  const handleCancel = () => {
    setShowConfirm(false);
    setCountdown(0);
    onCancel?.();
  };

  useEffect(() => {
    if (showConfirm) {
      const handleEscape = (e: KeyboardEvent) => {
        if (e.key === 'Escape') handleCancel();
      };
      window.addEventListener('keydown', handleEscape);
      return () => window.removeEventListener('keydown', handleEscape);
    }
  }, [showConfirm]);

  return (
    <>
      <button
        onClick={handleClick}
        className={cn(
          'group relative overflow-hidden rounded-lg px-6 py-3 font-semibold text-white transition-all duration-300',
          isEvacuationActive
            ? 'bg-green-600 hover:bg-green-500'
            : 'bg-gradient-to-r from-red-600 to-red-500 hover:from-red-500 hover:to-red-400',
          className
        )}
        style={
          !isEvacuationActive
            ? {
                animation: 'evacuation-pulse 2s ease-in-out infinite',
                boxShadow:
                  '0 0 20px rgba(239, 68, 68, 0.4), 0 0 40px rgba(239, 68, 68, 0.2)',
              }
            : {
                boxShadow: '0 0 20px rgba(34, 197, 94, 0.3)',
              }
        }
      >
        <style>
          {`
            @keyframes evacuation-pulse {
              0%, 100% {
                box-shadow: 0 0 20px rgba(239, 68, 68, 0.4), 0 0 40px rgba(239, 68, 68, 0.2);
              }
              50% {
                box-shadow: 0 0 30px rgba(239, 68, 68, 0.6), 0 0 60px rgba(239, 68, 68, 0.3);
              }
            }
            @keyframes evacuation-border-pulse {
              0%, 100% {
                border-color: rgba(239, 68, 68, 0.5);
                box-shadow: 0 0 30px rgba(239, 68, 68, 0.2), inset 0 0 30px rgba(239, 68, 68, 0.05);
              }
              50% {
                border-color: rgba(239, 68, 68, 0.8);
                box-shadow: 0 0 50px rgba(239, 68, 68, 0.4), inset 0 0 50px rgba(239, 68, 68, 0.1);
              }
            }
          `}
        </style>

        {!isEvacuationActive && (
          <span
            className="absolute inset-0 rounded-lg border-2 border-red-400/60"
            style={{
              animation: 'ping 1.5s cubic-bezier(0, 0, 0.2, 1) infinite',
            }}
          />
        )}

        <span className="relative z-10 flex items-center gap-2">
          {isEvacuationActive ? (
            <>
              <ShieldAlert size={20} />
              <span>疏散进行中 ({evacuationProgress}%)</span>
            </>
          ) : (
            <>
              <AlertTriangle size={20} />
              <span>一键疏散</span>
            </>
          )}
        </span>
      </button>

      {showConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={handleCancel} />

          <div
            className="relative w-full max-w-md overflow-hidden rounded-xl border border-red-500/40 bg-[#0A1628]/95 backdrop-blur-2xl"
            style={{
              animation: 'evacuation-border-pulse 1.5s ease-in-out infinite',
            }}
          >
            <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-transparent via-red-500 to-transparent" />

            <div className="p-6">
              <div className="flex items-start gap-4">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-red-500/20">
                  <AlertTriangle size={28} className="text-red-400" />
                </div>
                <div className="flex-1">
                  <h3 className="text-lg font-bold text-white">
                    {isEvacuationActive ? '确认结束疏散？' : '确认启动紧急疏散？'}
                  </h3>
                  <p className="mt-1.5 text-sm text-gray-400">
                    {isEvacuationActive
                      ? '结束疏散后将停止所有疏散引导程序，所有终端恢复正常模式。'
                      : '此操作将立即启动全赛道紧急疏散程序，所有终端将收到疏散通知并显示引导路线。'}
                  </p>

                  {!isEvacuationActive && countdown > 0 && (
                    <div className="mt-4 flex items-center gap-2 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3">
                      <Loader2 size={16} className="animate-spin text-red-400" />
                      <span className="text-sm text-red-300">
                        请在 <span className="font-mono font-bold text-red-400">{countdown}</span> 秒内确认操作...
                      </span>
                    </div>
                  )}

                  <div className="mt-4 space-y-1.5">
                    <div className="flex items-center gap-2 text-xs text-gray-500">
                      <span className="h-1.5 w-1.5 rounded-full bg-red-400" />
                      所有医疗站将收到最高优先级警报
                    </div>
                    <div className="flex items-center gap-2 text-xs text-gray-500">
                      <span className="h-1.5 w-1.5 rounded-full bg-red-400" />
                      赛道志愿者终端将显示疏散引导
                    </div>
                    <div className="flex items-center gap-2 text-xs text-gray-500">
                      <span className="h-1.5 w-1.5 rounded-full bg-red-400" />
                      赛事总监将收到短信/电话通知
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex gap-3 border-t border-red-500/20 bg-black/20 p-4">
              <button
                onClick={handleCancel}
                className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-gray-600/30 bg-gray-500/10 px-4 py-2.5 text-sm font-medium text-gray-300 transition-all hover:bg-gray-500/20"
              >
                <X size={16} />
                取消
              </button>
              <button
                onClick={handleConfirm}
                disabled={!isEvacuationActive && countdown > 0}
                className={cn(
                  'flex flex-1 items-center justify-center gap-1.5 rounded-lg px-4 py-2.5 text-sm font-semibold text-white transition-all',
                  isEvacuationActive
                    ? 'bg-green-600 hover:bg-green-500'
                    : 'bg-gradient-to-r from-red-600 to-red-500 hover:from-red-500 hover:to-red-400 disabled:opacity-50 disabled:cursor-not-allowed'
                )}
              >
                <Check size={16} />
                {isEvacuationActive ? '确认结束' : '确认启动'}
              </button>
            </div>
          </div>
        </div>
      )}

      {confirmed && (
        <div className="fixed top-6 right-6 z-50 animate-in slide-in-from-right">
          <div
            className={cn(
              'flex items-center gap-3 rounded-lg border px-4 py-3 shadow-xl backdrop-blur-xl',
              isEvacuationActive
                ? 'border-green-500/40 bg-green-500/10'
                : 'border-red-500/40 bg-red-500/10'
            )}
          >
            <Check
              size={18}
              className={isEvacuationActive ? 'text-green-400' : 'text-red-400'}
            />
            <span
              className={cn(
                'text-sm font-medium',
                isEvacuationActive ? 'text-green-400' : 'text-red-400'
              )}
            >
              {isEvacuationActive ? '疏散程序已启动' : '疏散程序已结束'}
            </span>
          </div>
        </div>
      )}
    </>
  );
}
