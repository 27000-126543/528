import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { trackPoints } from '@/data';
import type { TrackPoint } from '@/types';

interface TrackProps {
  width?: number;
  height?: number;
  color?: string;
  edgeColor?: string;
  glowIntensity?: number;
}

function createCatmullRomCurve(points: TrackPoint[]) {
  const threePoints = points.map(
    (p) => new THREE.Vector3(p.x, p.y, p.z)
  );
  return new THREE.CatmullRomCurve3(threePoints, false, 'catmullrom', 0.5);
}

export default function Track({
  width = 4,
  height = 0.2,
  color = '#1e40af',
  edgeColor = '#3b82f6',
  glowIntensity = 1.5,
}: TrackProps) {
  const tubeRef = useRef<THREE.Mesh>(null);
  const edgeLeftRef = useRef<THREE.Mesh>(null);
  const edgeRightRef = useRef<THREE.Mesh>(null);

  const { tubeGeometry, edgeGeometry } = useMemo(() => {
    const centerCurve = createCatmullRomCurve(trackPoints);
    const tubeGeo = new THREE.TubeGeometry(centerCurve, 1000, width / 2, 16, false);

    const edgeOffset = width / 2 + 0.3;
    const leftPoints: THREE.Vector3[] = [];
    const rightPoints: THREE.Vector3[] = [];

    for (let i = 0; i < trackPoints.length; i++) {
      const curr = trackPoints[i];
      const next = trackPoints[Math.min(i + 1, trackPoints.length - 1)];
      const dx = next.x - curr.x;
      const dz = next.z - curr.z;
      const len = Math.sqrt(dx * dx + dz * dz) || 1;
      const nx = -dz / len;
      const nz = dx / len;

      leftPoints.push(new THREE.Vector3(
        curr.x + nx * edgeOffset,
        curr.y + height,
        curr.z + nz * edgeOffset
      ));
      rightPoints.push(new THREE.Vector3(
        curr.x - nx * edgeOffset,
        curr.y + height,
        curr.z - nz * edgeOffset
      ));
    }

    const leftCurve = new THREE.CatmullRomCurve3(leftPoints, false, 'catmullrom', 0.5);
    const rightCurve = new THREE.CatmullRomCurve3(rightPoints, false, 'catmullrom', 0.5);
    const edgeGeo = {
      left: new THREE.TubeGeometry(leftCurve, 1000, 0.15, 8, false),
      right: new THREE.TubeGeometry(rightCurve, 1000, 0.15, 8, false),
    };

    return { tubeGeometry: tubeGeo, edgeGeometry: edgeGeo };
  }, [width, height]);

  useFrame((state) => {
    const time = state.clock.getElapsedTime();
    if (edgeLeftRef.current) {
      const mat = edgeLeftRef.current.material as THREE.MeshStandardMaterial;
      mat.emissiveIntensity = glowIntensity + Math.sin(time * 2) * 0.3;
    }
    if (edgeRightRef.current) {
      const mat = edgeRightRef.current.material as THREE.MeshStandardMaterial;
      mat.emissiveIntensity = glowIntensity + Math.sin(time * 2 + 1) * 0.3;
    }
  });

  return (
    <group>
      <mesh ref={tubeRef} geometry={tubeGeometry} receiveShadow>
        <meshStandardMaterial
          color={color}
          transparent
          opacity={0.85}
          roughness={0.3}
          metalness={0.2}
        />
      </mesh>
      <mesh ref={edgeLeftRef} geometry={edgeGeometry.left}>
        <meshStandardMaterial
          color={edgeColor}
          emissive={edgeColor}
          emissiveIntensity={glowIntensity}
          toneMapped={false}
        />
      </mesh>
      <mesh ref={edgeRightRef} geometry={edgeGeometry.right}>
        <meshStandardMaterial
          color={edgeColor}
          emissive={edgeColor}
          emissiveIntensity={glowIntensity}
          toneMapped={false}
        />
      </mesh>
    </group>
  );
}
