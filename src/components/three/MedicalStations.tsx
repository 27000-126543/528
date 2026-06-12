import { useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { Text, Billboard } from '@react-three/drei';
import { useMedicalStore } from '@/store';
import { statusToColor } from '@/utils/colorUtils';
import type { MedicalStation } from '@/types';

interface MedicalStationProps {
  station: MedicalStation;
  onClick?: (station: MedicalStation) => void;
}

function SingleMedicalStation({ station, onClick }: MedicalStationProps) {
  const borderRef = useRef<THREE.Mesh>(null);
  const borderColor = statusToColor(station.status);

  useFrame((state) => {
    if (borderRef.current) {
      const mat = borderRef.current.material as THREE.MeshStandardMaterial;
      if (station.status !== 'normal') {
        const time = state.clock.getElapsedTime();
        const pulse = station.status === 'emergency'
          ? Math.sin(time * 6) * 0.5 + 1
          : Math.sin(time * 2) * 0.2 + 0.8;
        mat.emissiveIntensity = pulse * 1.5;
      }
    }
  });

  return (
    <group
      position={[station.position.x, 0, station.position.z]}
      onClick={(e) => {
        e.stopPropagation();
        onClick?.(station);
      }}
    >
      <mesh position={[0, 1.5, 0]} castShadow>
        <boxGeometry args={[4, 3, 4]} />
        <meshStandardMaterial color="#f1f5f9" metalness={0.1} roughness={0.8} />
      </mesh>

      <mesh position={[0, 3.8, 2.01]}>
        <boxGeometry args={[1.8, 1.8, 0.2]} />
        <meshStandardMaterial color="#ffffff" />
      </mesh>
      <mesh position={[0, 3.8, 2.12]}>
        <boxGeometry args={[0.4, 1.4, 0.05]} />
        <meshStandardMaterial color="#ef4444" emissive="#ef4444" emissiveIntensity={1} toneMapped={false} />
      </mesh>
      <mesh position={[0, 3.8, 2.12]}>
        <boxGeometry args={[1.4, 0.4, 0.05]} />
        <meshStandardMaterial color="#ef4444" emissive="#ef4444" emissiveIntensity={1} toneMapped={false} />
      </mesh>

      <mesh ref={borderRef} position={[0, 1.5, 0]}>
        <boxGeometry args={[4.3, 3.3, 4.3]} />
        <meshStandardMaterial
          color={borderColor}
          emissive={borderColor}
          emissiveIntensity={1}
          toneMapped={false}
          transparent
          opacity={0.15}
          side={THREE.BackSide}
        />
      </mesh>

      <mesh position={[0, 0.05, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[3.5, 4, 32]} />
        <meshBasicMaterial color={borderColor} transparent opacity={0.6} side={THREE.DoubleSide} />
      </mesh>

      <Billboard position={[0, 6, 0]}>
        <Text
          fontSize={0.8}
          color="#ffffff"
          anchorX="center"
          anchorY="middle"
          outlineWidth={0.05}
          outlineColor="#000000"
        >
          {station.name}
        </Text>
        <Text
          position={[0, -1, 0]}
          fontSize={0.6}
          color={borderColor}
          anchorX="center"
          anchorY="middle"
          outlineWidth={0.04}
          outlineColor="#000000"
        >
          医生:{station.doctors} 急救车:{station.ambulances}
        </Text>
      </Billboard>
    </group>
  );
}

interface MedicalStationsProps {
  onStationClick?: (station: MedicalStation) => void;
}

export default function MedicalStations({ onStationClick }: MedicalStationsProps) {
  const medicalStations = useMedicalStore((state) => state.medicalStations);

  return (
    <group>
      {medicalStations.map((station) => (
        <SingleMedicalStation
          key={station.id}
          station={station}
          onClick={onStationClick}
        />
      ))}
    </group>
  );
}
