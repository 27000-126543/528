import type { MedicalStation, SupplyStation } from '@/types';
import { getTrackPointAtDistance, MARATHON_DISTANCE } from './mockTrack';

const MEDICAL_STATION_COUNT = 8;
const SUPPLY_STATION_COUNT = 10;

function randomInRange(min: number, max: number): number {
  return min + Math.random() * (max - min);
}

function randomInt(min: number, max: number): number {
  return Math.floor(randomInRange(min, max + 1));
}

export function generateMedicalStations(): MedicalStation[] {
  const stations: MedicalStation[] = [];

  for (let i = 0; i < MEDICAL_STATION_COUNT; i++) {
    const distance = (i + 1) * (MARATHON_DISTANCE / (MEDICAL_STATION_COUNT + 1));
    const trackPoint = getTrackPointAtDistance(distance);
    const rand = Math.random();
    const status: MedicalStation['status'] =
      rand < 0.7 ? 'normal' : rand < 0.9 ? 'busy' : 'emergency';

    stations.push({
      id: `medical-${i + 1}`,
      name: `${(i + 1).toString().padStart(2, '0')}号医疗站`,
      position: { x: trackPoint.x, y: 0, z: trackPoint.z },
      doctors: randomInt(2, 5),
      ambulances: randomInt(1, 2),
      status,
    });
  }

  return stations;
}

export function generateSupplyStations(): SupplyStation[] {
  const stations: SupplyStation[] = [];

  for (let i = 0; i < SUPPLY_STATION_COUNT; i++) {
    const distance = (i + 0.5) * (MARATHON_DISTANCE / SUPPLY_STATION_COUNT);
    const trackPoint = getTrackPointAtDistance(distance);
    const waterMax = randomInt(200, 500);
    const gelMax = randomInt(100, 300);
    const waterStockRate = randomInRange(0.3, 1);
    const gelStockRate = randomInRange(0.3, 1);
    const waterStock = Math.round(waterMax * waterStockRate);
    const gelStock = Math.round(gelMax * gelStockRate);

    let status: SupplyStation['status'] = 'normal';
    const minRate = Math.min(waterStockRate, gelStockRate);
    if (minRate < 0.3) {
      status = 'critical';
    } else if (minRate < 0.5) {
      status = 'low';
    }

    stations.push({
      id: `supply-${i + 1}`,
      name: `${(i + 1).toString().padStart(2, '0')}号补给站`,
      position: { x: trackPoint.x, y: 0, z: trackPoint.z },
      waterStock,
      waterMax,
      gelStock,
      gelMax,
      status,
    });
  }

  return stations;
}

export const mockMedicalStations: MedicalStation[] = generateMedicalStations();
export const mockSupplyStations: SupplyStation[] = generateSupplyStations();

export function getMedicalStationById(
  id: string,
  stations: MedicalStation[] = mockMedicalStations
): MedicalStation | undefined {
  return stations.find((s) => s.id === id);
}

export function getSupplyStationById(
  id: string,
  stations: SupplyStation[] = mockSupplyStations
): SupplyStation | undefined {
  return stations.find((s) => s.id === id);
}

export function getBusyMedicalStations(
  stations: MedicalStation[] = mockMedicalStations
): MedicalStation[] {
  return stations.filter((s) => s.status !== 'normal');
}

export function getLowSupplyStations(
  stations: SupplyStation[] = mockSupplyStations
): SupplyStation[] {
  return stations.filter((s) => s.status !== 'normal');
}
