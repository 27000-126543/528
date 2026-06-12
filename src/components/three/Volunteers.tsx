import { useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { Text, Billboard } from '@react-three/drei';
import { mockVolunteers } from '@/data';
import type { Volunteer } from '@/types';

interface SingleVolunteerProps {
  volunteer: Volunteer;
}

function SingleVolunteer({ volunteer }: SingleVolunteerProps) {
  const bodyRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (bodyRef.current && volunteer.inDangerZone) {
      const mat = bodyRef.current.material as THREE.MeshStandardMaterial;
      const time = state.clock.getElapsedTime();
      const flash = Math.sin(time * 8) > 0 ? 1 : 0.2;
      mat.emissiveIntensity = flash * 2;
    }
  });

  const bodyColor = volunteer.inDangerZone ? '#ef4444' : '#06b6d4';

  return (
    <group position={[volunteer.position.x, 0, volunteer.position.z]}>
      <mesh ref={bodyRef} position={[0, 1, 0]} castShadow>
        <cylinderGeometry args={[0.35, 0.4, 1.6, 12]} />
        <meshStandardMaterial
          color={bodyColor}
          emissive={bodyColor}
          emissiveIntensity={volunteer.inDangerZone ? 1 : 0.3}
          toneMapped={false}
          roughness={0.5}
          metalness={0.2}
        />
      </mesh>

      <mesh position={[0, 2.1, 0]} castShadow>
        <sphereGeometry args={[0.35, 16, 16]} />
        <meshStandardMaterial color="#fde68a" roughness={0.7} />
      </mesh>

      <mesh position={[0, 0.05, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.6, 0.8, 24]} />
        <meshBasicMaterial
          color={bodyColor}
          transparent
          opacity={0.5}
          side={THREE.DoubleSide}
        />
      </mesh>

      <Billboard position={[0, 3, 0]}>
        <Text
          fontSize={0.5}
          color="#ffffff"
          anchorX="center"
          anchorY="middle"
          outlineWidth={0.04}
          outlineColor="#000000"
        >
          {volunteer.name}
        </Text>
        <Text
          position={[0, -0.6, 0]}
          fontSize={0.35}
          color={bodyColor}
          anchorX="center"
          anchorY="middle"
          outlineWidth={0.03}
          outlineColor="#000000"
        >
          {volunteer.role}
        </Text>
      </Billboard>
    </group>
  );
}

export default function Volunteers() {
  return (
    <group>
      {mockVolunteers.map((volunteer) => (
        <SingleVolunteer key={volunteer.id} volunteer={volunteer} />
      ))}
    </group>
  );
}
