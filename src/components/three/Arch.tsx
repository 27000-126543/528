import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { Text } from '@react-three/drei';
import { trackPoints } from '@/data';
import type { TrackPoint } from '@/types';

const startLine = trackPoints[0];
const finishLine = trackPoints[trackPoints.length - 1];

interface SingleArchProps {
  position: TrackPoint;
  label: string;
  color: string;
  width?: number;
  height?: number;
  pillarRadius?: number;
}

function SingleArch({
  position,
  label,
  color,
  width = 12,
  height = 15,
  pillarRadius = 0.6,
}: SingleArchProps) {
  const leftPillarRef = useRef<THREE.Mesh>(null);
  const rightPillarRef = useRef<THREE.Mesh>(null);
  const topBarRef = useRef<THREE.Mesh>(null);

  const rotation = useMemo(() => {
    const next = trackPoints[Math.min(5, trackPoints.length - 1)];
    const dx = next.x - position.x;
    const dz = next.z - position.z;
    return Math.atan2(dx, dz);
  }, [position.x, position.z]);

  useFrame((state) => {
    const time = state.clock.getElapsedTime();
    const pulse = 1.2 + Math.sin(time * 1.5) * 0.4;
    [leftPillarRef, rightPillarRef, topBarRef].forEach((ref) => {
      if (ref.current) {
        const mat = ref.current.material as THREE.MeshStandardMaterial;
        mat.emissiveIntensity = pulse;
      }
    });
  });

  return (
    <group position={[position.x, 0, position.z]} rotation={[0, rotation, 0]}>
      <mesh ref={leftPillarRef} position={[-width / 2, height / 2, 0]} castShadow>
        <cylinderGeometry args={[pillarRadius, pillarRadius, height, 16]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={1.2}
          toneMapped={false}
          metalness={0.5}
          roughness={0.2}
        />
      </mesh>

      <mesh ref={rightPillarRef} position={[width / 2, height / 2, 0]} castShadow>
        <cylinderGeometry args={[pillarRadius, pillarRadius, height, 16]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={1.2}
          toneMapped={false}
          metalness={0.5}
          roughness={0.2}
        />
      </mesh>

      <mesh ref={topBarRef} position={[0, height + 0.5, 0]} castShadow>
        <boxGeometry args={[width + pillarRadius * 2, 1.2, 1.2]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={1.2}
          toneMapped={false}
          metalness={0.5}
          roughness={0.2}
        />
      </mesh>

      <Text
        position={[0, height + 0.5, 1]}
        fontSize={2}
        color="#ffffff"
        anchorX="center"
        anchorY="middle"
        outlineWidth={0.05}
        outlineColor={color}
      >
        {label}
      </Text>
    </group>
  );
}

export default function Arch() {
  return (
    <group>
      <SingleArch position={startLine} label="START" color="#22c55e" />
      <SingleArch position={finishLine} label="FINISH" color="#ef4444" />
    </group>
  );
}
