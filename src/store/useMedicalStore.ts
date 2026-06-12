import { create } from 'zustand';
import type { MedicalAlert, MedicalStation, Position3D } from '../types';
import { mockMedicalStations, mockMedicalAlerts } from '../data';

interface MedicalState {
  medicalStations: MedicalStation[];
  alerts: MedicalAlert[];
  createAlert: (
    runnerId: string,
    type: 'heartRate' | 'bloodOxygen',
    severity: 'warning' | 'critical',
    value: number,
    medicalStationId: string,
    rescuePath: Position3D[]
  ) => void;
  dispatchRescue: (alertId: string) => void;
  resolveAlert: (alertId: string) => void;
}

export const useMedicalStore = create<MedicalState>((set) => ({
  medicalStations: mockMedicalStations,
  alerts: mockMedicalAlerts,

  createAlert: (runnerId, type, severity, value, medicalStationId, rescuePath) =>
    set((state) => ({
      alerts: [
        ...state.alerts,
        {
          id: `alert_${Date.now()}`,
          runnerId,
          type,
          severity,
          value,
          timestamp: Date.now(),
          status: 'pending',
          medicalStationId,
          rescuePath,
        },
      ],
    })),

  dispatchRescue: (alertId) =>
    set((state) => ({
      alerts: state.alerts.map((alert) =>
        alert.id === alertId ? { ...alert, status: 'dispatched' } : alert
      ),
    })),

  resolveAlert: (alertId) =>
    set((state) => ({
      alerts: state.alerts.map((alert) =>
        alert.id === alertId ? { ...alert, status: 'resolved' } : alert
      ),
    })),
}));
