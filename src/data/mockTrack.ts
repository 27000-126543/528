import type { TrackPoint, TrackSegment } from '@/types';
import {
  MARATHON_DISTANCE,
  SEGMENT_LENGTH,
  TOTAL_SEGMENTS,
  getSegmentDistance,
  getSegmentIdByDistance,
  distance3D,
} from '@/utils/trackUtils';

function generateCityMarathonTrack(): TrackPoint[] {
  const controlPoints = [
    { x: 0, y: 0, z: 0 },
    { x: 80, y: 0, z: 5 },
    { x: 160, y: 0, z: -20 },
    { x: 240, y: 0, z: 15 },
    { x: 320, y: 0, z: -30 },
    { x: 400, y: 0, z: 0 },
    { x: 480, y: 0, z: 40 },
    { x: 560, y: 0, z: 60 },
    { x: 640, y: 0, z: 30 },
    { x: 720, y: 0, z: -10 },
    { x: 800, y: 0, z: -50 },
    { x: 880, y: 0, z: -70 },
    { x: 960, y: 0, z: -40 },
    { x: 1040, y: 0, z: 0 },
    { x: 1120, y: 0, z: 50 },
    { x: 1200, y: 0, z: 80 },
    { x: 1280, y: 0, z: 60 },
    { x: 1360, y: 0, z: 20 },
    { x: 1440, y: 0, z: -30 },
    { x: 1520, y: 0, z: -60 },
    { x: 1600, y: 0, z: -40 },
    { x: 1680, y: 0, z: 0 },
    { x: 1760, y: 0, z: 40 },
    { x: 1840, y: 0, z: 70 },
    { x: 1920, y: 0, z: 50 },
    { x: 2000, y: 0, z: 10 },
    { x: 2080, y: 0, z: -40 },
    { x: 2160, y: 0, z: -20 },
    { x: 2240, y: 0, z: 30 },
    { x: 2320, y: 0, z: 60 },
    { x: 2400, y: 0, z: 40 },
    { x: 2480, y: 0, z: 0 },
  ];

  const rawPath: { x: number; y: number; z: number }[] = [];
  for (let i = 0; i < controlPoints.length - 1; i++) {
    const p0 = controlPoints[Math.max(0, i - 1)];
    const p1 = controlPoints[i];
    const p2 = controlPoints[i + 1];
    const p3 = controlPoints[Math.min(controlPoints.length - 1, i + 2)];

    for (let t = 0; t < 20; t++) {
      const s = t / 20;
      const s2 = s * s;
      const s3 = s2 * s;

      const x =
        0.5 *
        (2 * p1.x +
          (-p0.x + p2.x) * s +
          (2 * p0.x - 5 * p1.x + 4 * p2.x - p3.x) * s2 +
          (-p0.x + 3 * p1.x - 3 * p2.x + p3.x) * s3);
      const z =
        0.5 *
        (2 * p1.z +
          (-p0.z + p2.z) * s +
          (2 * p0.z - 5 * p1.z + 4 * p2.z - p3.z) * s2 +
          (-p0.z + 3 * p1.z - 3 * p2.z + p3.z) * s3);
      rawPath.push({ x, y: 0, z });
    }
  }

  let cumulativeLength = 0;
  const cumulativeLengths: number[] = [0];
  for (let i = 1; i < rawPath.length; i++) {
    cumulativeLength += distance3D(rawPath[i - 1], rawPath[i]);
    cumulativeLengths.push(cumulativeLength);
  }

  const totalRawLength = cumulativeLengths[cumulativeLengths.length - 1];
  const scaleFactor = (MARATHON_DISTANCE * 10) / totalRawLength;

  const trackPoints: TrackPoint[] = [];
  const numPoints = TOTAL_SEGMENTS + 1;

  for (let i = 0; i < numPoints; i++) {
    const targetDistance = (i / (numPoints - 1)) * totalRawLength;

    let idx = 0;
    for (let j = 1; j < cumulativeLengths.length; j++) {
      if (cumulativeLengths[j] >= targetDistance) {
        idx = j;
        break;
      }
    }

    const prevLen = cumulativeLengths[Math.max(0, idx - 1)];
    const currLen = cumulativeLengths[idx];
    const span = currLen - prevLen;
    const t = span === 0 ? 0 : (targetDistance - prevLen) / span;

    const prev = rawPath[Math.max(0, idx - 1)];
    const curr = rawPath[idx];

    const distanceKm = (i * MARATHON_DISTANCE) / (numPoints - 1);
    trackPoints.push({
      x: (prev.x + (curr.x - prev.x) * t) * scaleFactor,
      y: 0,
      z: (prev.z + (curr.z - prev.z) * t) * scaleFactor,
      distance: Math.min(MARATHON_DISTANCE, distanceKm),
      segmentId: Math.min(TOTAL_SEGMENTS - 1, getSegmentIdByDistance(distanceKm)),
    });
  }

  return trackPoints;
}

export const trackPoints: TrackPoint[] = generateCityMarathonTrack();

export function getTrackPointAtDistance(distance: number): TrackPoint {
  if (trackPoints.length < 2) return trackPoints[0];

  const clamped = Math.max(0, Math.min(MARATHON_DISTANCE, distance));

  for (let i = 0; i < trackPoints.length - 1; i++) {
    const curr = trackPoints[i];
    const next = trackPoints[i + 1];
    if (clamped >= curr.distance && clamped <= next.distance) {
      const span = next.distance - curr.distance;
      const t = span === 0 ? 0 : (clamped - curr.distance) / span;
      return {
        x: curr.x + (next.x - curr.x) * t,
        y: curr.y + (next.y - curr.y) * t,
        z: curr.z + (next.z - curr.z) * t,
        distance: clamped,
        segmentId: curr.segmentId,
      };
    }
  }

  return trackPoints[trackPoints.length - 1];
}

export function generateTrackSegments(): TrackSegment[] {
  const segments: TrackSegment[] = [];

  for (let i = 0; i < TOTAL_SEGMENTS; i++) {
    const { start, end } = getSegmentDistance(i);
    const centerDist = (start + end) / 2;
    const centerPoint = getTrackPointAtDistance(centerDist);

    segments.push({
      id: i,
      startDistance: start,
      endDistance: end,
      runnerCount: 0,
      density: 0,
      densityLevel: 'normal',
      centerPosition: { x: centerPoint.x, y: 0, z: centerPoint.z },
    });
  }

  return segments;
}

export const trackSegments: TrackSegment[] = generateTrackSegments();

export const startLine = trackPoints[0];
export const finishLine = trackPoints[trackPoints.length - 1];

export { MARATHON_DISTANCE, SEGMENT_LENGTH, TOTAL_SEGMENTS };
