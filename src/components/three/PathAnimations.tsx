import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { useMedicalStore, useSupplyStore, useEmergencyStore } from '@/store';
import { trackPoints } from '@/data';
import type { Position3D } from '@/types';

export type PathAnimationType = 'rescue' | 'delivery' | 'evacuation';

interface PathAnimationProps {
  points: Position3D[];
  type: PathAnimationType;
  particleCount?: number;
  speed?: number;
  height?: number;
}

function SinglePathAnimation({
  points,
  type,
  particleCount = 30,
  speed = 0.003,
  height = 1,
}: PathAnimationProps) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const progressRef = useRef<number[]>(useMemo(() => {
    return Array.from({ length: particleCount }, (_, i) => i / particleCount);
  }, [particleCount]));
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const color = type === 'rescue' ? '#3b82f6' : type === 'delivery' ? '#22c55e' : '#eab308';

  const curve = useMemo(() => {
    if (points.length < 2) return null;
    const threePoints = points.map(
      (p) => new THREE.Vector3(p.x, p.y + height, p.z)
    );
    return new THREE.CatmullRomCurve3(threePoints, false, 'catmullrom', 0.3);
  }, [points, height]);

  useFrame(() => {
    if (!meshRef.current || !curve) return;

    progressRef.current.forEach((progress, i) => {
      progressRef.current[i] = (progress + speed) % 1;
      const pos = curve.getPointAt(progressRef.current[i]);
      dummy.position.copy(pos);
      dummy.scale.setScalar(0.4 + Math.sin(progressRef.current[i] * Math.PI) * 0.3);
      dummy.updateMatrix();
      meshRef.current!.setMatrixAt(i, dummy.matrix);
    });

    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  if (!curve) return null;

  return (
    <group>
      <mesh>
        <tubeGeometry args={[curve, 64, 0.08, 6, false]} />
        <meshBasicMaterial color={color} transparent opacity={0.2} />
      </mesh>
      <instancedMesh ref={meshRef} args={[undefined, undefined, particleCount]}>
        <sphereGeometry args={[0.3, 12, 12]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={2}
          toneMapped={false}
          transparent
          opacity={0.9}
        />
      </instancedMesh>
    </group>
  );
}

export default function PathAnimations() {
  const alerts = useMedicalStore((state) => state.alerts);
  const requests = useSupplyStore((state) => state.requests);
  const isEvacuationActive = useEmergencyStore((state) => state.isEvacuationActive);

  const rescuePaths = useMemo(
    () =>
      alerts
        .filter((a) => a.status === 'dispatched')
        .map((a) => ({ points: a.rescuePath, type: 'rescue' as PathAnimationType })),
    [alerts]
  );

  const deliveryPaths = useMemo(
    () =>
      requests
        .filter((r) => r.status === 'delivering' && r.deliveryPath)
        .map((r) => ({ points: r.deliveryPath!, type: 'delivery' as PathAnimationType })),
    [requests]
  );

  const evacuationPath = useMemo(() => {
    if (!isEvacuationActive) return null;
    return {
      points: trackPoints.slice().reverse().map((p) => ({ x: p.x, y: 2, z: p.z })),
      type: 'evacuation' as PathAnimationType,
    };
  }, [isEvacuationActive]);

  return (
    <group>
      {rescuePaths.map((path, i) => (
        <SinglePathAnimation
          key={`rescue-${i}`}
          points={path.points}
          type={path.type}
        />
      ))}
      {deliveryPaths.map((path, i) => (
        <SinglePathAnimation
          key={`delivery-${i}`}
          points={path.points}
          type={path.type}
        />
      ))}
      {evacuationPath && (
        <SinglePathAnimation
          points={evacuationPath.points}
          type={evacuationPath.type}
          height={2}
          particleCount={60}
          speed={0.005}
        />
      )}
    </group>
  );
}
