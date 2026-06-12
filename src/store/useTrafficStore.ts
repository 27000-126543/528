import { create } from 'zustand';
import type { TrafficControlPlan, TrafficSignoff } from '../types';
import { mockTrafficPlans } from '../data';

interface TrafficState {
  controlPlans: TrafficControlPlan[];
  activePlanId: string | null;
  signoffPlan: (
    planId: string,
    role: 'police' | 'committee' | 'government',
    approved: boolean
  ) => void;
  activatePlan: (planId: string) => void;
}

export const useTrafficStore = create<TrafficState>((set, get) => ({
  controlPlans: mockTrafficPlans,
  activePlanId: null,

  signoffPlan: (planId, role, approved) =>
    set((state) => ({
      controlPlans: state.controlPlans.map((plan) => {
        if (plan.id !== planId) return plan;
        const updatedSignoffs: TrafficSignoff[] = plan.signoffs.map((s) =>
          s.role === role ? { ...s, status: approved ? 'approved' : 'rejected' } : s
        );
        const allApproved = updatedSignoffs.every((s) => s.status === 'approved');
        const anyRejected = updatedSignoffs.some((s) => s.status === 'rejected');
        let newStatus: TrafficControlPlan['status'] = plan.status;
        if (anyRejected) {
          newStatus = 'draft';
        } else if (allApproved) {
          newStatus = 'approved';
        } else {
          newStatus = 'signing';
        }
        return {
          ...plan,
          signoffs: updatedSignoffs,
          status: newStatus,
        };
      }),
    })),

  activatePlan: (planId) => {
    const { controlPlans } = get();
    const plan = controlPlans.find((p) => p.id === planId);
    if (!plan || plan.status !== 'approved') return;
    set((state) => ({
      activePlanId: planId,
      controlPlans: state.controlPlans.map((p) =>
        p.id === planId ? { ...p, status: 'active' } : p
      ),
    }));
  },
}));
