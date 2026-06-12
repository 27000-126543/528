import { useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { Text, Billboard } from '@react-three/drei';
import { useSupplyStore } from '@/store';
import type { SupplyStation } from '@/types';

interface SupplyStationProps {
  station: SupplyStation;
  onClick?: (station: SupplyStation) => void;
}

function SingleSupplyStation({ station, onClick }: SupplyStationProps) {
  const borderRef = useRef<THREE.Mesh>(null);
  const waterProgress = station.waterStock / station.waterMax;
  const gelProgress = station.gelStock / station.gelMax;
  const isLowStock = station.status !== 'normal';
  const isCritical = station.status === 'critical';
  const borderColor = isCritical ? '#ef4444' : '#f97316';

  useFrame((state) => {
    if (borderRef.current && isLowStock) {
      const mat = borderRef.current.material as THREE.MeshStandardMaterial;
      const time = state.clock.getElapsedTime();
      const flash = Math.sin(time * (isCritical ? 5 : 3)) > 0 ? 1 : 0.4;
      mat.emissiveIntensity = flash * 1.5;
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
      <mesh position={[0, 2, 0]} castShadow>
        <boxGeometry args={[5, 4, 5]} />
        <meshStandardMaterial color="#e2e8f0" metalness={0.1} roughness={0.7} />
      </mesh>

      <mesh position={[0, 4.01, 2.51]}>
        <boxGeometry args={[4.2, 0.8, 0.05]} />
        <meshStandardMaterial color="#334155" />
      </mesh>
      <mesh position={[-2 + waterProgress * 2, 4.01, 2.54]}>
        <boxGeometry args={[waterProgress * 4, 0.5, 0.05]} />
        <meshStandardMaterial
          color="#3b82f6"
          emissive="#3b82f6"
          emissiveIntensity={0.8}
          toneMapped={false}
        />
      </mesh>

      <mesh position={[0, 2.8, 2.51]}>
        <boxGeometry args={[4.2, 0.8, 0.05]} />
        <meshStandardMaterial color="#334155" />
      </mesh>
      <mesh position={[-2 + gelProgress * 2, 2.8, 2.54]}>
        <boxGeometry args={[gelProgress * 4, 0.5, 0.05]} />
        <meshStandardMaterial
          color="#f59e0b"
          emissive="#f59e0b"
          emissiveIntensity={0.8}
          toneMapped={false}
        />
      </mesh>

      <Billboard position={[-1.5, 4.01, 2.8]}>
        <Text fontSize={0.4} color="#60a5fa" anchorX="center" anchorY="middle">
          水 {Math.round(waterProgress * 100)}%
        </Text>
      </Billboard>
      <Billboard position={[-1.5, 2.8, 2.8]}>
        <Text fontSize={0.4} color="#fbbf24" anchorX="center" anchorY="middle">
          能量胶 {Math.round(gelProgress * 100)}%
        </Text>
      </Billboard>

      {isLowStock && (
        <mesh ref={borderRef} position={[0, 2, 0]}>
          <boxGeometry args={[5.4, 4.4, 5.4]} />
          <meshStandardMaterial
            color={borderColor}
            emissive={borderColor}
            emissiveIntensity={1.5}
            toneMapped={false}
            transparent
            opacity={0.12}
            side={THREE.BackSide}
          />
        </mesh>
      )}

      <mesh position={[0, 0.05, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[4, 4.5, 32]} />
        <meshBasicMaterial
          color={isLowStock ? borderColor : '#22c55e'}
          transparent
          opacity={0.6}
          side={THREE.DoubleSide}
        />
      </mesh>

      <Billboard position={[0, 7, 0]}>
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
      </Billboard>
    </group>
  );
}

interface SupplyStationsProps {
  onStationClick?: (station: SupplyStation) => void;
}

export default function SupplyStations({ onStationClick }: SupplyStationsProps) {
  const supplyStations = useSupplyStore((state) => state.supplyStations);

  return (
    <group>
      {supplyStations.map((station) => (
        <SingleSupplyStation
          key={station.id}
          station={station}
          onClick={onStationClick}
        />
      ))}
    </group>
  );
}
