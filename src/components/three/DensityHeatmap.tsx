import { useMemo } from 'react';
import * as THREE from 'three';
import { trackSegments, trackPoints, getTrackPointAtDistance } from '@/data';
import { useRunnerStore } from '@/store';
import { densityLevelToColor, hexToRgb } from '@/utils/colorUtils';
import type { TrackSegment } from '@/types';

interface HeatmapPanelProps {
  segment: TrackSegment;
  density: number;
}

function HeatmapPanel({ segment, density }: HeatmapPanelProps) {
  const startPoint = getTrackPointAtDistance(segment.startDistance);
  const endPoint = getTrackPointAtDistance(segment.endDistance);
  const midPoint = getTrackPointAtDistance((segment.startDistance + segment.endDistance) / 2);

  const dx = endPoint.x - startPoint.x;
  const dz = endPoint.z - startPoint.z;
  const len = Math.sqrt(dx * dx + dz * dz) || 1;
  const nx = -dz / len;
  const nz = dx / len;

  const width = 6;
  const height = len;

  const position = useMemo(() => {
    return new THREE.Vector3(
      midPoint.x + nx * 0,
      0.15,
      midPoint.z + nz * 0
    );
  }, [midPoint.x, midPoint.z, nx, nz]);

  const rotation = useMemo(() => {
    return new THREE.Euler(-Math.PI / 2, Math.atan2(dx, dz), 0);
  }, [dx, dz]);

  const color = densityLevelToColor(segment.densityLevel);
  const rgb = hexToRgb(color);
  const baseOpacity = 0.3 + (density / 80) * 0.4;

  return (
    <mesh position={position} rotation={rotation}>
      <planeGeometry args={[width, Math.max(height, 3)]} />
      <meshBasicMaterial
        color={`rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`}
        transparent
        opacity={baseOpacity}
        side={THREE.DoubleSide}
        depthWrite={false}
      />
    </mesh>
  );
}

export default function DensityHeatmap() {
  const runners = useRunnerStore((state) => state.runners);

  const segmentsWithDensity = useMemo(() => {
    const segmentRunners = new Map<number, number>();
    runners.forEach((r) => {
      const count = segmentRunners.get(r.segmentId) ?? 0;
      segmentRunners.set(r.segmentId, count + 1);
    });

    return trackSegments.map((seg) => {
      const count = segmentRunners.get(seg.id) ?? 0;
      const density = Math.min(count * 2, 100);
      let densityLevel: 'normal' | 'warning' | 'critical' = 'normal';
      if (density > 60) densityLevel = 'critical';
      else if (density > 35) densityLevel = 'warning';
      return {
        ...seg,
        runnerCount: count,
        density,
        densityLevel,
      };
    });
  }, [runners]);

  return (
    <group>
      {segmentsWithDensity.map((seg) => (
        <HeatmapPanel
          key={seg.id}
          segment={seg}
          density={seg.density}
        />
      ))}
    </group>
  );
}
