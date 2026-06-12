import { Car, Shield, Check, X, Eye } from 'lucide-react';
import Sidebar from '@/components/ui/Sidebar';
import StatusBar from '@/components/ui/StatusBar';
import MarathonScene from '@/components/three/MarathonScene';
import { useTrafficStore } from '@/store';
import { cn } from '@/lib/utils';
import type { TrafficSignoffRole } from '@/types';

const roleLabels: Record<TrafficSignoffRole, string> = {
  police: '交警',
  committee: '组委会',
  government: '市政府',
};

const statusLabels: Record<string, string> = {
  draft: '草稿',
  signing: '会签中',
  approved: '已批准',
  active: '执行中',
  completed: '已完成',
};

const statusColors: Record<string, string> = {
  draft: 'bg-gray-500/15 text-gray-400 border-gray-500/30',
  signing: 'bg-amber-500/15 text-amber-400 border-amber-500/30',
  approved: 'bg-green-500/15 text-green-400 border-green-500/30',
  active: 'bg-blue-500/15 text-blue-400 border-blue-500/30',
  completed: 'bg-green-500/15 text-green-400 border-green-500/30',
};

const signoffStatusIcon: Record<string, React.ReactNode> = {
  approved: <Check size={12} className="text-green-400" />,
  rejected: <X size={12} className="text-red-400" />,
  pending: <span className="h-2 w-2 rounded-full bg-amber-400" />,
};

export default function Traffic() {
  const { controlPlans, activePlanId, signoffPlan, activatePlan } = useTrafficStore();

  return (
    <div className="flex h-screen bg-[#050d1a]">
      <Sidebar />

      <div className="flex flex-1 flex-col overflow-hidden">
        <div className="flex flex-1 overflow-hidden">
          <div className="w-[480px] shrink-0 overflow-y-auto border-r border-blue-500/20 p-6">
            <h2 className="mb-4 text-sm font-semibold tracking-wider text-gray-400">
              管制方案列表
            </h2>
            <div className="space-y-4">
              {controlPlans.map((plan) => (
                <div
                  key={plan.id}
                  className={cn(
                    'rounded-lg border p-4 transition-all',
                    activePlanId === plan.id
                      ? 'border-blue-500/40 bg-blue-500/10'
                      : 'border-blue-500/20 bg-[#0A1628]/50'
                  )}
                >
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-sm font-semibold text-white">{plan.name}</span>
                    <span
                      className={cn(
                        'inline-flex items-center rounded-md border px-2 py-0.5 text-[10px] font-medium',
                        statusColors[plan.status]
                      )}
                    >
                      {statusLabels[plan.status]}
                    </span>
                  </div>

                  <div className="mb-3 space-y-1.5">
                    {plan.signoffs.map((signoff) => (
                      <div
                        key={signoff.role}
                        className="flex items-center justify-between text-xs"
                      >
                        <span className="flex items-center gap-2 text-gray-400">
                          {signoff.role === 'police' ? (
                            <Shield size={12} className="text-blue-400" />
                          ) : (
                            <Car size={12} className="text-blue-400" />
                          )}
                          {roleLabels[signoff.role as TrafficSignoffRole]}
                        </span>
                        <span className="flex items-center gap-1.5">
                          {signoffStatusIcon[signoff.status]}
                          <span
                            className={cn(
                              'text-[10px]',
                              signoff.status === 'approved'
                                ? 'text-green-400'
                                : signoff.status === 'rejected'
                                ? 'text-red-400'
                                : 'text-amber-400'
                            )}
                          >
                            {signoff.status === 'approved'
                              ? '已通过'
                              : signoff.status === 'rejected'
                              ? '已驳回'
                              : '待审批'}
                          </span>
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="flex items-center gap-2 text-xs text-gray-500 mb-3">
                    <Eye size={12} />
                    <span>
                      管制路段:
                      {plan.segments.map((seg) => `${seg.start}-${seg.end}km`).join('、')}
                    </span>
                  </div>

                  <div className="flex gap-2">
                    {plan.signoffs
                      .filter((s) => s.status === 'pending')
                      .map((s) => (
                        <button
                          key={s.role}
                          onClick={() =>
                            signoffPlan(plan.id, s.role as TrafficSignoffRole, true)
                          }
                          className="flex items-center gap-1 rounded-md border border-green-500/30 bg-green-500/10 px-2.5 py-1.5 text-[11px] text-green-400 transition-all hover:bg-green-500/20"
                        >
                          <Check size={12} />
                          {roleLabels[s.role as TrafficSignoffRole]}通过
                        </button>
                      ))}
                    {plan.signoffs
                      .filter((s) => s.status === 'pending')
                      .map((s) => (
                        <button
                          key={`reject-${s.role}`}
                          onClick={() =>
                            signoffPlan(plan.id, s.role as TrafficSignoffRole, false)
                          }
                          className="flex items-center gap-1 rounded-md border border-red-500/30 bg-red-500/10 px-2.5 py-1.5 text-[11px] text-red-400 transition-all hover:bg-red-500/20"
                        >
                          <X size={12} />
                          驳回
                        </button>
                      ))}
                    {plan.status === 'approved' && plan.id !== activePlanId && (
                      <button
                        onClick={() => activatePlan(plan.id)}
                        className="flex items-center gap-1 rounded-md border border-blue-500/30 bg-blue-500/10 px-2.5 py-1.5 text-[11px] text-blue-400 transition-all hover:bg-blue-500/20"
                      >
                        <Eye size={12} />
                        激活方案
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex-1 relative">
            <MarathonScene
              showRunners={false}
              showMedical={false}
              showSupply={false}
              showVolunteers={false}
              showHeatmap={false}
              showBuildings={false}
              showMedia={false}
            />
            <div className="absolute left-4 top-4 z-10 rounded-lg border border-blue-500/20 bg-[#0A1628]/80 px-4 py-2 backdrop-blur-xl">
              <span className="text-xs text-gray-400">3D封路模拟</span>
              {activePlanId && (
                <span className="ml-2 text-xs text-blue-400">
                  · {controlPlans.find((p) => p.id === activePlanId)?.name}
                </span>
              )}
            </div>
          </div>
        </div>

        <StatusBar />
      </div>
    </div>
  );
}
