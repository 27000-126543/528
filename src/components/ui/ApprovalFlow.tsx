import { Check, X, Clock, User, Users, Crown } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { ApprovalStatus } from '@/types';

export interface ApprovalNode {
  role: string;
  name?: string;
  status: ApprovalStatus;
  time?: number;
  icon?: React.ReactNode;
}

interface ApprovalFlowProps {
  nodes: ApprovalNode[];
  currentStep?: number;
  className?: string;
}

const defaultNodes: ApprovalNode[] = [
  { role: '补给组长', status: 'pending', icon: <User size={18} /> },
  { role: '物资组', status: 'pending', icon: <Users size={18} /> },
  { role: '赛事总监', status: 'pending', icon: <Crown size={18} /> },
];

function formatTime(timestamp?: number) {
  if (!timestamp) return '';
  const date = new Date(timestamp);
  return date.toLocaleTimeString('zh-CN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
}

function StatusBadge({ status }: { status: ApprovalStatus }) {
  const config = {
    approved: {
      icon: <Check size={14} />,
      label: '已通过',
      className: 'bg-green-500/20 text-green-400 border-green-500/30',
    },
    rejected: {
      icon: <X size={14} />,
      label: '已驳回',
      className: 'bg-red-500/20 text-red-400 border-red-500/30',
    },
    pending: {
      icon: <Clock size={14} />,
      label: '待审批',
      className: 'bg-amber-500/20 text-amber-400 border-amber-500/30',
    },
  };
  const { icon, label, className } = config[status];

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-md border px-1.5 py-0.5 text-[10px] font-medium',
        className
      )}
    >
      {icon}
      {label}
    </span>
  );
}

export default function ApprovalFlow({
  nodes = defaultNodes,
  currentStep,
  className,
}: ApprovalFlowProps) {
  const displayNodes = nodes.length > 0 ? nodes : defaultNodes;
  const activeIndex =
    currentStep !== undefined
      ? currentStep
      : displayNodes.findIndex((n) => n.status === 'pending');

  return (
    <div className={cn('w-full', className)}>
      <div className="flex items-stretch">
        {displayNodes.map((node, index) => {
          const isActive = index === activeIndex;
          const isPast = node.status === 'approved' || node.status === 'rejected';
          const isLast = index === displayNodes.length - 1;

          const iconColor =
            node.status === 'approved'
              ? 'text-green-400 border-green-500/40 bg-green-500/10'
              : node.status === 'rejected'
              ? 'text-red-400 border-red-500/40 bg-red-500/10'
              : isActive
              ? 'text-blue-400 border-blue-500/50 bg-blue-500/10'
              : 'text-gray-500 border-gray-600/30 bg-gray-500/5';

          return (
            <div key={index} className="flex flex-1 items-start">
              <div className="flex flex-col items-center flex-1">
                <div
                  className={cn(
                    'relative flex h-12 w-12 items-center justify-center rounded-full border-2 transition-all duration-300',
                    iconColor,
                    isActive && 'shadow-[0_0_20px_rgba(24,144,255,0.4)]'
                  )}
                >
                  {isActive && (
                    <span
                      className="absolute inset-0 rounded-full border-2 border-blue-400/50"
                      style={{ animation: 'ping 1.5s cubic-bezier(0, 0, 0.2, 1) infinite' }}
                    />
                  )}
                  <span className="relative z-10">
                    {node.icon || defaultNodes[index]?.icon || <User size={18} />}
                  </span>
                </div>

                <div className="mt-3 text-center">
                  <p
                    className={cn(
                      'text-sm font-semibold',
                      node.status === 'approved'
                        ? 'text-green-400'
                        : node.status === 'rejected'
                        ? 'text-red-400'
                        : isActive
                        ? 'text-blue-400'
                        : 'text-gray-400'
                    )}
                  >
                    {node.role}
                  </p>
                  {node.name && (
                    <p className="mt-0.5 text-xs text-gray-500">{node.name}</p>
                  )}
                  <div className="mt-2">
                    <StatusBadge status={node.status} />
                  </div>
                  {node.time && (
                    <p className="mt-1.5 text-[10px] text-gray-600 tabular-nums">
                      {formatTime(node.time)}
                    </p>
                  )}
                </div>
              </div>

              {!isLast && (
                <div className="mx-1 mt-6 flex h-0.5 flex-1 items-center">
                  <div
                    className={cn(
                      'h-full w-full rounded-full transition-all duration-500',
                      isPast
                        ? 'bg-gradient-to-r from-green-500/50 to-blue-500/30'
                        : 'bg-gray-700/50'
                    )}
                  />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
