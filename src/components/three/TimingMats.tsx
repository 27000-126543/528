import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { Text, Billboard } from '@react-three/drei';
import { getTrackPointAtDistance, MARATHON_DISTANCE, trackPoints } from '@/data';
import type { TrackPoint } from '@/types';

interface TimingMatProps {
  distance: number;
  index: number;
}

function SingleTimingMat({ distance, index }: TimingMatProps) {
  const matRef = useRef<THREE.Mesh>(null);
  const point = getTrackPointAtDistance(distance);

  const rotation = useMemo(() => {
    const nextDist = Math.min(distance + 0.5, MARATHON_DISTANCE);
    const next = getTrackPointAtDistance(nextDist);
    const dx = next.x - point.x;
    const dz = next.z - point.z;
    return Math.atan2(dx, dz);
  }, [point.x, point.z, distance]);

  useFrame((state) => {
    if (matRef.current) {
      const mat = matRef.current.material as THREE.MeshStandardMaterial;
      const time = state.clock.getElapsedTime();
      mat.emissiveIntensity = 1 + Math.sin(time * 2 + index * 0.5) * 0.3;
    }
  });

  return (
    <group position={[point.x, 0.02, point.z]} rotation={[0, rotation, 0]}>
      <mesh ref={matRef} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[6, 1.5]} />
        <meshStandardMaterial
          color="#8b5cf6"
          emissive="#8b5cf6"
          emissiveIntensity={1}
          toneMapped={false}
          transparent
          opacity={0.85}
        />
      </mesh>
      <mesh position={[0, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[5.8, 1.3]} />
        <meshBasicMaterial color="#000000" transparent opacity={0.3} />
      </mesh>
      <Billboard position={[0, 2.5, 0]}>
        <Text
          fontSize={1.2}
          color="#a855f7"
          anchorX="center"
          anchorY="middle"
          outlineWidth={0.06}
          outlineColor="#000000"
          fontWeight="bold"
        >
          {Math.round(distance)}KM
        </Text>
      </Billboard>
    </group>
  );
}

export default function TimingMats() {
  const kmPoints = useMemo(() => {
    const points: { distance: number; index: number }[] = [];
    const numMats = Math.floor(MARATHON_DISTANCE);
    for (let i = 1; i <= numMats; i++) {
      points.push({ distance: i, index: i });
    }
    return points;
  }, []);

  return (
    <group>
      {kmPoints.map((item) => (
        <SingleTimingMat key={item.index} distance={item.distance} index={item.index} />
      ))}
    </group>
  );
}
