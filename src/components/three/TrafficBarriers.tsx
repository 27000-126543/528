import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { Text, Billboard } from '@react-three/drei';
import { useTrafficStore } from '@/store';
import { getTrackPointAtDistance, trackPoints } from '@/data';
import type { TrafficControlPlan, TrafficSegment, Position3D } from '@/types';

interface SegmentBarriersProps {
  segment: TrafficSegment;
  plan: TrafficControlPlan;
}

function SegmentBarriers({ segment, plan }: SegmentBarriersProps) {
  const barriersRef = useRef<THREE.Group>(null);
  const arrowRef = useRef<THREE.Group>(null);

  const barrierData = useMemo(() => {
    const barriers: { pos: Position3D; rotation: number }[] = [];
    const step = 0.05;
    for (let d = segment.start; d <= segment.end; d += step) {
      const point = getTrackPointAtDistance(d);
      const nextDist = Math.min(d + step, segment.end);
      const next = getTrackPointAtDistance(nextDist);
      const dx = next.x - point.x;
      const dz = next.z - point.z;
      const len = Math.sqrt(dx * dx + dz * dz) || 1;
      const nx = -dz / len;
      const nz = dx / len;
      const rotation = Math.atan2(dx, dz);

      barriers.push({
        pos: { x: point.x + nx * 3.5, y: 0, z: point.z + nz * 3.5 },
        rotation,
      });
      barriers.push({
        pos: { x: point.x - nx * 3.5, y: 0, z: point.z - nz * 3.5 },
        rotation,
      });
    }
    return barriers;
  }, [segment]);

  const arrowPath = useMemo(() => {
    if (plan.diversionPath.length < 2) return null;
    const threePoints = plan.diversionPath.map(
      (p) => new THREE.Vector3(p.x, 1.5, p.z)
    );
    return new THREE.CatmullRomCurve3(threePoints, false, 'catmullrom', 0.3);
  }, [plan.diversionPath]);

  useFrame((state) => {
    const time = state.clock.getElapsedTime();
    if (barriersRef.current) {
      barriersRef.current.children.forEach((child, i) => {
        const mesh = child as THREE.Mesh;
        if (mesh.material) {
          const mat = mesh.material as THREE.MeshStandardMaterial;
          const flash = Math.sin(time * 4 + i * 0.3) > 0 ? 1 : 0.5;
          mat.emissiveIntensity = flash * 1.5;
        }
      });
    }
    if (arrowRef.current) {
      arrowRef.current.rotation.y = time * 2;
    }
  });

  if (plan.status !== 'active') return null;

  return (
    <group>
      <group ref={barriersRef}>
        {barrierData.map((b, i) => (
          <group key={i} position={[b.pos.x, 0, b.pos.z]} rotation={[0, b.rotation, 0]}>
            <mesh position={[0, 0.5, 0]} castShadow>
              <boxGeometry args={[0.2, 1, 0.8]} />
              <meshStandardMaterial
                color="#ef4444"
                emissive="#ef4444"
                emissiveIntensity={1}
                toneMapped={false}
              />
            </mesh>
            <mesh position={[0, 0.3, 0]}>
              <boxGeometry args={[0.25, 0.08, 0.85]} />
              <meshStandardMaterial color="#ffffff" />
            </mesh>
            <mesh position={[0, 0.7, 0]}>
              <boxGeometry args={[0.25, 0.08, 0.85]} />
              <meshStandardMaterial color="#ffffff" />
            </mesh>
          </group>
        ))}
      </group>

      {arrowPath && plan.diversionPath.map((point, i) => (
        <group key={`arrow-${i}`} position={[point.x + 5, 2, point.z]}>
          <group ref={arrowRef}>
            <mesh>
              <coneGeometry args={[0.5, 1.2, 4]} />
              <meshStandardMaterial
                color="#fbbf24"
                emissive="#fbbf24"
                emissiveIntensity={1.5}
                toneMapped={false}
              />
            </mesh>
          </group>
          <Billboard position={[0, 1.5, 0]}>
            <Text
              fontSize={0.6}
              color="#fbbf24"
              anchorX="center"
              anchorY="middle"
              outlineWidth={0.05}
              outlineColor="#000000"
            >
              ➜ 绕行
            </Text>
          </Billboard>
        </group>
      ))}
    </group>
  );
}

export default function TrafficBarriers() {
  const controlPlans = useTrafficStore((state) => state.controlPlans);

  return (
    <group>
      {controlPlans.map((plan) =>
        plan.segments.map((seg, i) => (
          <SegmentBarriers key={`${plan.id}-${i}`} segment={seg} plan={plan} />
        ))
      )}
    </group>
  );
}
