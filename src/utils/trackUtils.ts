import type { Position3D, TrackPoint } from '@/types';

export const MARATHON_DISTANCE = 42.195;
export const SEGMENT_LENGTH = 0.5;
export const TOTAL_SEGMENTS = Math.ceil(MARATHON_DISTANCE / SEGMENT_LENGTH);
export const SCALE_FACTOR = 10;

export function distance3D(a: Position3D, b: Position3D): number {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  const dz = a.z - b.z;
  return Math.sqrt(dx * dx + dy * dy + dz * dz);
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function lerpPosition(a: Position3D, b: Position3D, t: number): Position3D {
  return {
    x: lerp(a.x, b.x, t),
    y: lerp(a.y, b.y, t),
    z: lerp(a.z, b.z, t),
  };
}

export function kmToMeters(km: number): number {
  return km * 1000;
}

export function metersToKm(meters: number): number {
  return meters / 1000;
}

export function getSegmentIdByDistance(distance: number): number {
  const clamped = Math.max(0, Math.min(MARATHON_DISTANCE, distance));
  return Math.min(TOTAL_SEGMENTS - 1, Math.floor(clamped / SEGMENT_LENGTH));
}

export function getSegmentDistance(segmentId: number): { start: number; end: number } {
  const start = segmentId * SEGMENT_LENGTH;
  const end = Math.min(MARATHON_DISTANCE, start + SEGMENT_LENGTH);
  return { start, end };
}

export function findNearestTrackPoint(
  target: Position3D,
  trackPoints: TrackPoint[]
): TrackPoint {
  let nearest = trackPoints[0];
  let minDist = distance3D(target, nearest);

  for (let i = 1; i < trackPoints.length; i++) {
    const d = distance3D(target, trackPoints[i]);
    if (d < minDist) {
      minDist = d;
      nearest = trackPoints[i];
    }
  }

  return nearest;
}

export function getPositionAtDistance(
  distance: number,
  trackPoints: TrackPoint[]
): Position3D {
  if (trackPoints.length < 2) return trackPoints[0] ?? { x: 0, y: 0, z: 0 };

  const clamped = Math.max(0, Math.min(MARATHON_DISTANCE, distance));

  for (let i = 0; i < trackPoints.length - 1; i++) {
    const curr = trackPoints[i];
    const next = trackPoints[i + 1];
    if (clamped >= curr.distance && clamped <= next.distance) {
      const span = next.distance - curr.distance;
      const t = span === 0 ? 0 : (clamped - curr.distance) / span;
      return lerpPosition(curr, next, t);
    }
  }

  return trackPoints[trackPoints.length - 1];
}

export function generatePathBetween(
  from: Position3D,
  to: Position3D,
  steps: number = 20
): Position3D[] {
  const path: Position3D[] = [];
  for (let i = 0; i <= steps; i++) {
    path.push(lerpPosition(from, to, i / steps));
  }
  return path;
}

export function generateCurvedPath(
  controlPoints: Position3D[],
  resolution: number = 100
): Position3D[] {
  if (controlPoints.length < 2) return controlPoints;

  const path: Position3D[] = [];
  const n = controlPoints.length - 1;

  for (let i = 0; i < resolution; i++) {
    const t = i / (resolution - 1);
    let x = 0;
    let y = 0;
    let z = 0;

    for (let j = 0; j <= n; j++) {
      const blend = bernstein(n, j, t);
      x += controlPoints[j].x * blend;
      y += controlPoints[j].y * blend;
      z += controlPoints[j].z * blend;
    }

    path.push({ x, y, z });
  }

  return path;
}

function bernstein(n: number, i: number, t: number): number {
  return binomialCoefficient(n, i) * Math.pow(t, i) * Math.pow(1 - t, n - i);
}

function binomialCoefficient(n: number, k: number): number {
  if (k < 0 || k > n) return 0;
  if (k === 0 || k === n) return 1;
  k = Math.min(k, n - k);
  let result = 1;
  for (let i = 1; i <= k; i++) {
    result = (result * (n - i + 1)) / i;
  }
  return result;
}

export function computePathLength(path: Position3D[]): number {
  if (path.length < 2) return 0;
  let length = 0;
  for (let i = 1; i < path.length; i++) {
    length += distance3D(path[i - 1], path[i]);
  }
  return length;
}

export function scalePosition(pos: Position3D, scale: number): Position3D {
  return {
    x: pos.x * scale,
    y: pos.y * scale,
    z: pos.z * scale,
  };
}
