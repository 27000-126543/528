import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { useMedicalStore, useSupplyStore, useEmergencyStore } from '@/store';
import { trackPoints, mockMedicalStations } from '@/data';
import type { Position3D } from '@/types';

export type PathAnimationType = 'rescue' | 'delivery' | 'evacuationCrowd' | 'evacuationAmbulance';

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

  const color = type === 'rescue'
    ? '#3b82f6'
    : type === 'delivery'
    ? '#22c55e'
    : type === 'evacuationCrowd'
    ? '#22c55e'
    : '#3b82f6';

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
      {type === 'evacuationCrowd' && curve.getPoints(20).map((pt, idx) => {
        if (idx % 5 !== 0) return null;
        const tangent = curve.getTangentAt(idx / 20);
        const angle = Math.atan2(tangent.x, tangent.z);
        return (
          <group key={`arrow-${idx}`} position={[pt.x, pt.y + 0.5, pt.z]} rotation={[0, angle, 0]}>
            <mesh rotation={[-Math.PI / 2, 0, 0]}>
              <coneGeometry args={[0.5, 1.2, 3]} />
              <meshStandardMaterial
                color="#22c55e"
                emissive="#22c55e"
                emissiveIntensity={1.5}
                toneMapped={false}
                transparent
                opacity={0.7}
              />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}

function EvacuationAmbulancePath() {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const ambulanceRef = useRef<THREE.Mesh>(null);
  const progressRef = useRef(0);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const stations = useMedicalStore((state) => state.medicalStations);

  const ambulancePaths = useMemo(() => {
    const midIdx = Math.floor(trackPoints.length / 2);
    const midPoint = trackPoints[midIdx];
    const paths: { path: THREE.CatmullRomCurve3; startPos: Position3D; endPos: Position3D }[] = [];
    const usedStations = stations.slice(0, Math.min(4, stations.length));

    for (const station of usedStations) {
      const curve = new THREE.CatmullRomCurve3(
        [
          new THREE.Vector3(station.position.x, 2, station.position.z),
          new THREE.Vector3(
            (station.position.x + midPoint.x) / 2,
            2,
            (station.position.z + midPoint.z) / 2
          ),
          new THREE.Vector3(midPoint.x, 2, midPoint.z),
        ],
        false,
        'catmullrom',
        0.3
      );
      paths.push({
        path: curve,
        startPos: station.position,
        endPos: { x: midPoint.x, y: 0, z: midPoint.z },
      });
    }
    return paths;
  }, [stations]);

  const particleCount = 20;

  useFrame((state) => {
    const elapsed = state.clock.getElapsedTime();

    if (meshRef.current) {
      for (let pIdx = 0; pIdx < ambulancePaths.length; pIdx++) {
        const curve = ambulancePaths[pIdx].path;
        for (let i = 0; i < particleCount; i++) {
          const globalIdx = pIdx * particleCount + i;
          const baseProgress = i / particleCount;
          const progress = (baseProgress + elapsed * 0.05) % 1;
          const pos = curve.getPointAt(progress);
          dummy.position.copy(pos);
          dummy.scale.setScalar(0.35);
          dummy.updateMatrix();
          meshRef.current!.setMatrixAt(globalIdx, dummy.matrix);
        }
      }
      meshRef.current.instanceMatrix.needsUpdate = true;
    }

    if (ambulanceRef.current && ambulancePaths.length > 0) {
      const mainPath = ambulancePaths[0].path;
      progressRef.current = (progressRef.current + 0.002) % 1;
      const pos = mainPath.getPointAt(progressRef.current);
      const tangent = mainPath.getTangentAt(progressRef.current);
      ambulanceRef.current.position.copy(pos);
      ambulanceRef.current.lookAt(pos.clone().add(tangent));
    }
  });

  if (ambulancePaths.length === 0) return null;

  return (
    <group>
      {ambulancePaths.map((ap, idx) => (
        <mesh key={`amb-path-${idx}`}>
          <tubeGeometry args={[ap.path, 64, 0.06, 6, false]} />
          <meshBasicMaterial color="#3b82f6" transparent opacity={0.15} />
        </mesh>
      ))}
      <instancedMesh
        ref={meshRef}
        args={[undefined, undefined, ambulancePaths.length * particleCount]}
      >
        <sphereGeometry args={[0.25, 8, 8]} />
        <meshStandardMaterial
          color="#3b82f6"
          emissive="#3b82f6"
          emissiveIntensity={2}
          toneMapped={false}
          transparent
          opacity={0.9}
        />
      </instancedMesh>
      <mesh ref={ambulanceRef}>
        <boxGeometry args={[1.5, 1, 0.8]} />
        <meshStandardMaterial
          color="#1d4ed8"
          emissive="#3b82f6"
          emissiveIntensity={1}
          toneMapped={false}
        />
      </mesh>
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

  const evacuationCrowdPath = useMemo(() => {
    if (!isEvacuationActive) return null;
    return {
      points: trackPoints.slice().reverse().map((p) => ({ x: p.x, y: 2, z: p.z })),
      type: 'evacuationCrowd' as PathAnimationType,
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
      {evacuationCrowdPath && (
        <SinglePathAnimation
          points={evacuationCrowdPath.points}
          type={evacuationCrowdPath.type}
          height={2}
          particleCount={60}
          speed={0.005}
        />
      )}
      {isEvacuationActive && <EvacuationAmbulancePath />}
    </group>
  );
}
