import { useState, useEffect, useRef, useCallback } from 'react';
import { useRunnerStore, useMedicalStore, useSupplyStore } from '@/store';
import { getTrackPointAtDistance, MARATHON_DISTANCE } from '@/data';
import type { Position3D } from '@/types';

function randomInRange(min: number, max: number): number {
  return min + Math.random() * (max - min);
}

function findNearestMedicalStationId(
  runnerPosition: Position3D,
  stations: { id: string; position: Position3D }[]
): string {
  let minDist = Infinity;
  let nearestId = stations[0]?.id ?? 'medical-1';
  for (const station of stations) {
    const dx = runnerPosition.x - station.position.x;
    const dz = runnerPosition.z - station.position.z;
    const dist = dx * dx + dz * dz;
    if (dist < minDist) {
      minDist = dist;
      nearestId = station.id;
    }
  }
  return nearestId;
}

function buildRescuePath(from: Position3D, to: Position3D): Position3D[] {
  const steps = 5;
  const path: Position3D[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    path.push({
      x: from.x + (to.x - from.x) * t,
      y: 0,
      z: from.z + (to.z - from.z) * t,
    });
  }
  return path;
}

export function useRealTimeSimulation() {
  const [isRunning, setIsRunning] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const startSimulation = useCallback(() => {
    setIsRunning(true);
  }, []);

  const stopSimulation = useCallback(() => {
    setIsRunning(false);
  }, []);

  useEffect(() => {
    if (!isRunning) {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      return;
    }

    intervalRef.current = setInterval(() => {
      const { runners, updateRunnerVitals } = useRunnerStore.getState();
      const { createAlert } = useMedicalStore.getState();
      const { medicalStations } = useMedicalStore.getState();

      const sampleSize = Math.min(30, runners.length);
      const sampledIndices = new Set<number>();
      while (sampledIndices.size < sampleSize) {
        sampledIndices.add(Math.floor(Math.random() * runners.length));
      }

      for (const idx of sampledIndices) {
        const runner = runners[idx];

        const newHeartRate = Math.max(
          50,
          Math.min(200, runner.heartRate + Math.round(randomInRange(-5, 5)))
        );
        const newBloodOxygen = Math.max(
          85,
          Math.min(100, runner.bloodOxygen + Math.round(randomInRange(-1, 1)))
        );
        const newPace = Math.max(
          2,
          Math.min(12, runner.pace + Math.round(randomInRange(-0.1, 0.1) * 100) / 100)
        );
        const distanceIncrement = randomInRange(0.005, 0.03);
        const newDistance = Math.min(
          MARATHON_DISTANCE,
          Math.round((runner.distance + distanceIncrement) * 1000) / 1000
        );

        const newTrackPoint = getTrackPointAtDistance(newDistance);

        updateRunnerVitals(runner.id, {
          heartRate: newHeartRate,
          bloodOxygen: newBloodOxygen,
          pace: newPace,
          distance: newDistance,
          position: { x: newTrackPoint.x, y: 0, z: newTrackPoint.z },
        });

        const isAbnormalHR = newHeartRate > 170;
        const isAbnormalBO = newBloodOxygen < 90;

        if (isAbnormalHR || isAbnormalBO) {
          const type = isAbnormalHR ? 'heartRate' : 'bloodOxygen';
          const severity: 'warning' | 'critical' =
            newHeartRate > 185 || newBloodOxygen < 85 ? 'critical' : 'warning';
          const value = type === 'heartRate' ? newHeartRate : newBloodOxygen;
          const nearestStationId = findNearestMedicalStationId(
            newTrackPoint,
            medicalStations
          );
          const nearestStation = medicalStations.find(
            (s) => s.id === nearestStationId
          );
          const rescuePath = nearestStation
            ? buildRescuePath(newTrackPoint, nearestStation.position)
            : [newTrackPoint];

          const existingAlerts = useMedicalStore.getState().alerts;
          const hasPendingAlert = existingAlerts.some(
            (a) =>
              a.runnerId === runner.id &&
              a.type === type &&
              a.status === 'pending'
          );

          if (!hasPendingAlert) {
            createAlert(
              runner.id,
              type,
              severity,
              value,
              nearestStationId,
              rescuePath
            );
          }
        }
      }

      const { supplyStations } = useSupplyStore.getState();
      const updatedStations = supplyStations.map((station) => {
        const waterDecrement = Math.floor(randomInRange(0, 5));
        const gelDecrement = Math.floor(randomInRange(0, 3));
        const newWaterStock = Math.max(0, station.waterStock - waterDecrement);
        const newGelStock = Math.max(0, station.gelStock - gelDecrement);

        const waterRate = newWaterStock / station.waterMax;
        const gelRate = newGelStock / station.gelMax;
        const minRate = Math.min(waterRate, gelRate);

        let status: 'normal' | 'low' | 'critical' = 'normal';
        if (minRate < 0.1) {
          status = 'critical';
        } else if (minRate < 0.2) {
          status = 'low';
        }

        return {
          ...station,
          waterStock: newWaterStock,
          gelStock: newGelStock,
          status,
        };
      });

      useSupplyStore.setState({ supplyStations: updatedStations });
    }, 2000);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [isRunning]);

  return { isRunning, startSimulation, stopSimulation };
}
