import { useRef, useMemo } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { useRunnerStore } from '@/store';
import { paceToColor, hexToRgb } from '@/utils/colorUtils';
import type { Runner } from '@/types';

interface RunnerPointsProps {
  pointSize?: number;
}

export default function RunnerPoints({ pointSize = 0.6 }: RunnerPointsProps) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const colorObj = useMemo(() => new THREE.Color(), []);

  const runners = useRunnerStore((state) => state.runners);
  const selectedRunnerId = useRunnerStore((state) => state.selectedRunnerId);
  const setSelectedRunner = useRunnerStore((state) => state.setSelectedRunner);

  const count = runners.length;

  useFrame((state) => {
    if (!meshRef.current) return;
    const time = state.clock.getElapsedTime();

    runners.forEach((runner: Runner, i: number) => {
      dummy.position.set(
        runner.position.x,
        runner.position.y + pointSize,
        runner.position.z
      );

      let color: string;
      let emissiveIntensity = 0.8;
      let scale = 1;

      if (runner.isAbnormal) {
        const flash = Math.sin(time * 8) > 0 ? 1 : 0.3;
        color = '#ef4444';
        emissiveIntensity = 2 * flash;
        scale = 1 + flash * 0.3;
      } else if (runner.isRecordBreaking) {
        color = '#fbbf24';
        emissiveIntensity = 1.5 + Math.sin(time * 3) * 0.5;
        scale = 1.3;
      } else if (runner.id === selectedRunnerId) {
        color = '#ffffff';
        emissiveIntensity = 2.5;
        scale = 1.5;
      } else {
        color = paceToColor(runner.pace);
        emissiveIntensity = 0.6;
      }

      dummy.scale.setScalar(scale);
      dummy.updateMatrix();
      meshRef.current!.setMatrixAt(i, dummy.matrix);

      const rgb = hexToRgb(color);
      colorObj.setRGB(rgb.r / 255, rgb.g / 255, rgb.b / 255);
      meshRef.current!.setColorAt(i, colorObj);
    });

    meshRef.current.instanceMatrix.needsUpdate = true;
    if (meshRef.current.instanceColor) {
      meshRef.current.instanceColor.needsUpdate = true;
    }
  });

  const handleClick = (event: { instanceId?: number; stopPropagation: () => void }) => {
    event.stopPropagation();
    if (event.instanceId !== undefined) {
      const runner = runners[event.instanceId];
      if (runner) {
        setSelectedRunner(runner.id === selectedRunnerId ? null : runner.id);
      }
    }
  };

  return (
    <instancedMesh
      ref={meshRef}
      args={[undefined, undefined, count]}
      onClick={handleClick}
      castShadow
    >
      <sphereGeometry args={[pointSize, 16, 16]} />
      <meshStandardMaterial
        emissive="#ffffff"
        emissiveIntensity={0.8}
        toneMapped={false}
        metalness={0.3}
        roughness={0.2}
      />
    </instancedMesh>
  );
}
