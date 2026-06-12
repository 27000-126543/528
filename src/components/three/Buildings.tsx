import { useMemo } from 'react';
import * as THREE from 'three';
import { trackPoints } from '@/data';

interface BuildingsProps {
  count?: number;
  minHeight?: number;
  maxHeight?: number;
  minDistance?: number;
  maxDistance?: number;
}

interface BuildingData {
  position: THREE.Vector3;
  width: number;
  depth: number;
  height: number;
  rotation: number;
  color: string;
  windowColor: string;
  windows: { x: number; y: number; z: number; lit: boolean }[];
}

function seededRandom(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}

export default function Buildings({
  count = 200,
  minHeight = 10,
  maxHeight = 80,
  minDistance = 20,
  maxDistance = 150,
}: BuildingsProps) {
  const buildings = useMemo<BuildingData[]>(() => {
    const rand = seededRandom(42);
    const result: BuildingData[] = [];
    const colors = ['#1e293b', '#0f172a', '#334155', '#1e3a5f', '#0c4a6e'];
    const windowColors = ['#fbbf24', '#60a5fa', '#f97316', '#a78bfa'];

    for (let i = 0; i < count; i++) {
      const trackIndex = Math.floor(rand() * trackPoints.length);
      const trackPoint = trackPoints[trackIndex];
      const nextPoint = trackPoints[Math.min(trackIndex + 3, trackPoints.length - 1)];
      const dx = nextPoint.x - trackPoint.x;
      const dz = nextPoint.z - trackPoint.z;
      const len = Math.sqrt(dx * dx + dz * dz) || 1;
      const nx = -dz / len;
      const nz = dx / len;

      const side = rand() > 0.5 ? 1 : -1;
      const dist = minDistance + rand() * (maxDistance - minDistance);
      const offsetAlong = (rand() - 0.5) * 40;

      const posX = trackPoint.x + nx * dist * side + (dx / len) * offsetAlong;
      const posZ = trackPoint.z + nz * dist * side + (dz / len) * offsetAlong;

      const width = 5 + rand() * 15;
      const depth = 5 + rand() * 15;
      const height = minHeight + rand() * (maxHeight - minHeight);

      const windows: { x: number; y: number; z: number; lit: boolean }[] = [];
      const floors = Math.floor(height / 4);
      const windowsPerFloor = Math.floor(width / 3);

      for (let f = 0; f < floors; f++) {
        for (let w = 0; w < windowsPerFloor; w++) {
          if (rand() > 0.4) {
            windows.push({
              x: -width / 2 + 1.5 + w * 3,
              y: 2 + f * 4,
              z: depth / 2 + 0.01,
              lit: rand() > 0.35,
            });
            windows.push({
              x: -width / 2 + 1.5 + w * 3,
              y: 2 + f * 4,
              z: -depth / 2 - 0.01,
              lit: rand() > 0.35,
            });
          }
        }
      }

      result.push({
        position: new THREE.Vector3(posX, 0, posZ),
        width,
        depth,
        height,
        rotation: rand() * Math.PI * 0.25 - Math.PI * 0.125,
        color: colors[Math.floor(rand() * colors.length)],
        windowColor: windowColors[Math.floor(rand() * windowColors.length)],
        windows,
      });
    }

    return result;
  }, [count, minHeight, maxHeight, minDistance, maxDistance]);

  return (
    <group>
      {buildings.map((b, i) => (
        <group key={i} position={b.position} rotation={[0, b.rotation, 0]}>
          <mesh position={[0, b.height / 2, 0]} castShadow receiveShadow>
            <boxGeometry args={[b.width, b.height, b.depth]} />
            <meshStandardMaterial
              color={b.color}
              metalness={0.3}
              roughness={0.8}
            />
          </mesh>
          {b.windows.map((w, wi) => (
            <mesh
              key={`win-${wi}`}
              position={[w.x, w.y, w.z]}
            >
              <planeGeometry args={[1.2, 1.8]} />
              <meshStandardMaterial
                color={w.lit ? b.windowColor : '#1e293b'}
                emissive={w.lit ? b.windowColor : '#000000'}
                emissiveIntensity={w.lit ? 0.6 : 0}
                toneMapped={false}
              />
            </mesh>
          ))}
        </group>
      ))}

      <mesh position={[0, -0.1, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[2000, 2000]} />
        <meshStandardMaterial color="#0a0a1a" roughness={0.9} />
      </mesh>
    </group>
  );
}
