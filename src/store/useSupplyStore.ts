import { create } from 'zustand';
import type { SupplyRequest, SupplyStation, Position3D } from '../types';
import { mockSupplyStations, mockSupplyRequests } from '../data';

interface SupplyState {
  supplyStations: SupplyStation[];
  requests: SupplyRequest[];
  createRequest: (
    stationId: string,
    items: { type: 'water' | 'gel'; quantity: number }[]
  ) => void;
  approveRequest: (requestId: string, role: 'leader' | 'material' | 'director') => void;
  rejectRequest: (requestId: string, role: 'leader' | 'material' | 'director') => void;
  dispatchDelivery: (requestId: string, deliveryPath: Position3D[]) => void;
}

const approvalOrder: ('leader' | 'material' | 'director')[] = [
  'leader',
  'material',
  'director',
];

const nextStatusMap: Record<string, SupplyRequest['status']> = {
  leader: 'pending_material',
  material: 'pending_director',
  director: 'approved',
};

export const useSupplyStore = create<SupplyState>((set) => ({
  supplyStations: mockSupplyStations,
  requests: mockSupplyRequests,

  createRequest: (stationId, items) =>
    set((state) => ({
      requests: [
        ...state.requests,
        {
          id: `req_${Date.now()}`,
          stationId,
          items,
          status: 'pending_leader',
          approvals: [
            { role: 'leader', status: 'pending' },
            { role: 'material', status: 'pending' },
            { role: 'director', status: 'pending' },
          ],
          createdAt: Date.now(),
        },
      ],
    })),

  approveRequest: (requestId, role) =>
    set((state) => ({
      requests: state.requests.map((req) => {
        if (req.id !== requestId) return req;
        const currentIndex = approvalOrder.indexOf(role);
        const expectedStatus =
          currentIndex === 0
            ? 'pending_leader'
            : (`pending_${approvalOrder[currentIndex - 1]}` as SupplyRequest['status']);
        if (req.status !== expectedStatus && req.status !== `pending_${role}`) return req;
        return {
          ...req,
          status: nextStatusMap[role],
          approvals: req.approvals.map((app) =>
            app.role === role ? { ...app, status: 'approved', time: Date.now() } : app
          ),
        };
      }),
    })),

  rejectRequest: (requestId, role) =>
    set((state) => ({
      requests: state.requests.map((req) =>
        req.id === requestId
          ? {
              ...req,
              status: 'rejected',
              approvals: req.approvals.map((app) =>
                app.role === role ? { ...app, status: 'rejected', time: Date.now() } : app
              ),
            }
          : req
      ),
    })),

  dispatchDelivery: (requestId, deliveryPath) =>
    set((state) => ({
      requests: state.requests.map((req) =>
        req.id === requestId && req.status === 'approved'
          ? { ...req, status: 'delivering', deliveryPath }
          : req
      ),
    })),
}));
