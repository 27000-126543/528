import { create } from 'zustand';
import type { MediaVehicle, Position3D } from '../types';
import { mockMediaVehicles } from '../data';

interface MediaState {
  vehicles: MediaVehicle[];
  assignVehicle: (
    vehicleId: string,
    task: {
      status: 'following' | 'patrolling' | 'returning';
      targetId?: string;
      assignedPath?: Position3D[];
    }
  ) => void;
  updateVehiclePosition: (vehicleId: string, position: Position3D) => void;
}

export const useMediaStore = create<MediaState>((set) => ({
  vehicles: mockMediaVehicles,

  assignVehicle: (vehicleId, task) =>
    set((state) => ({
      vehicles: state.vehicles.map((vehicle) =>
        vehicle.id === vehicleId
          ? {
              ...vehicle,
              status: task.status,
              targetId: task.targetId,
              assignedPath: task.assignedPath,
            }
          : vehicle
      ),
    })),

  updateVehiclePosition: (vehicleId, position) =>
    set((state) => ({
      vehicles: state.vehicles.map((vehicle) =>
        vehicle.id === vehicleId ? { ...vehicle, position } : vehicle
      ),
    })),
}));
