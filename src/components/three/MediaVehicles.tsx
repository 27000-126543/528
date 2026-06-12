import { useRef, useMemo } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { Text, Billboard } from '@react-three/drei';
import { useMediaStore, useRunnerStore } from '@/store';
import { statusToColor } from '@/utils/colorUtils';
import type { MediaVehicle, Position3D } from '@/types';

interface BroadcastVehicleProps {
  vehicle: MediaVehicle;
}

function BroadcastVehicle({ vehicle }: BroadcastVehicleProps) {
  const groupRef = useRef<THREE.Group>(null);
  const lightRef = useRef<THREE.Mesh>(null);
  const progressRef = useRef(0);

  const runners = useRunnerStore((state) => state.runners);

  const targetPosition = useMemo<Position3D>(() => {
    if (vehicle.targetId) {
      const runner = runners.find((r) => r.id === vehicle.targetId);
      if (runner) return runner.position;
    }
    if (vehicle.assignedPath && vehicle.assignedPath.length > 0) {
      return vehicle.assignedPath[vehicle.assignedPath.length - 1];
    }
    return vehicle.position;
  }, [vehicle.targetId, vehicle.assignedPath, vehicle.position, runners]);

  useFrame((state, delta) => {
    if (!groupRef.current) return;

    if (vehicle.status === 'following' || vehicle.status === 'patrolling') {
      progressRef.current = Math.min(1, progressRef.current + delta * 0.1);
      const lerp = progressRef.current;
      groupRef.current.position.x += (targetPosition.x - groupRef.current.position.x) * lerp;
      groupRef.current.position.z += (targetPosition.z - groupRef.current.position.z) * lerp;

      const dx = targetPosition.x - groupRef.current.position.x;
      const dz = targetPosition.z - groupRef.current.position.z;
      if (Math.abs(dx) > 0.01 || Math.abs(dz) > 0.01) {
        groupRef.current.rotation.y = Math.atan2(dx, dz);
      }
    }

    if (lightRef.current) {
      const mat = lightRef.current.material as THREE.MeshStandardMaterial;
      const time = state.clock.getElapsedTime();
      const flash = Math.sin(time * 8) > 0 ? 1 : 0.2;
      mat.emissiveIntensity = flash * 2;
    }
  });

  const statusColor = statusToColor(vehicle.status);

  return (
    <group ref={groupRef} position={[vehicle.position.x, 0, vehicle.position.z]}>
      <mesh position={[0, 1.5, 0]} castShadow>
        <boxGeometry args={[3, 2.5, 6]} />
        <meshStandardMaterial color="#1e293b" metalness={0.6} roughness={0.3} />
      </mesh>

      <mesh position={[0, 3.2, -1.5]} castShadow>
        <boxGeometry args={[2.8, 1.2, 2.5]} />
        <meshStandardMaterial color="#334155" metalness={0.5} roughness={0.4} />
      </mesh>

      <mesh position={[0, 3.2, -0.3]}>
        <boxGeometry args={[2.6, 0.9, 0.05]} />
        <meshStandardMaterial color="#60a5fa" transparent opacity={0.6} />
      </mesh>

      <mesh position={[-1.5, 0.6, -2.2]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.5, 0.5, 0.4, 16]} />
        <meshStandardMaterial color="#0f172a" metalness={0.8} roughness={0.2} />
      </mesh>
      <mesh position={[1.5, 0.6, -2.2]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.5, 0.5, 0.4, 16]} />
        <meshStandardMaterial color="#0f172a" metalness={0.8} roughness={0.2} />
      </mesh>
      <mesh position={[-1.5, 0.6, 2.2]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.5, 0.5, 0.4, 16]} />
        <meshStandardMaterial color="#0f172a" metalness={0.8} roughness={0.2} />
      </mesh>
      <mesh position={[1.5, 0.6, 2.2]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.5, 0.5, 0.4, 16]} />
        <meshStandardMaterial color="#0f172a" metalness={0.8} roughness={0.2} />
      </mesh>

      <mesh ref={lightRef} position={[0, 4.5, 0]}>
        <sphereGeometry args={[0.3, 16, 16]} />
        <meshStandardMaterial
          color="#ef4444"
          emissive="#ef4444"
          emissiveIntensity={1.5}
          toneMapped={false}
        />
      </mesh>

      <mesh position={[0, 5, 0]}>
        <cylinderGeometry args={[0.05, 0.05, 1.5, 8]} />
        <meshStandardMaterial color="#64748b" metalness={0.8} />
      </mesh>

      <Billboard position={[0, 6.5, 0]}>
        <Text
          fontSize={0.6}
          color="#ffffff"
          anchorX="center"
          anchorY="middle"
          outlineWidth={0.04}
          outlineColor="#000000"
        >
          {vehicle.name}
        </Text>
        <Text
          position={[0, -0.7, 0]}
          fontSize={0.4}
          color={statusColor}
          anchorX="center"
          anchorY="middle"
          outlineWidth={0.03}
          outlineColor="#000000"
        >
          {vehicle.status}
        </Text>
      </Billboard>
    </group>
  );
}

interface DroneProps {
  vehicle: MediaVehicle;
}

function Drone({ vehicle }: DroneProps) {
  const groupRef = useRef<THREE.Group>(null);
  const rotorsRef = useRef<THREE.Group>(null);
  const progressRef = useRef(0);

  const runners = useRunnerStore((state) => state.runners);

  const targetPosition = useMemo<Position3D>(() => {
    if (vehicle.targetId) {
      const runner = runners.find((r) => r.id === vehicle.targetId);
      if (runner) return { ...runner.position, y: 15 };
    }
    if (vehicle.assignedPath && vehicle.assignedPath.length > 0) {
      const last = vehicle.assignedPath[vehicle.assignedPath.length - 1];
      return { ...last, y: 15 };
    }
    return vehicle.position;
  }, [vehicle.targetId, vehicle.assignedPath, vehicle.position, runners]);

  useFrame((state, delta) => {
    if (!groupRef.current) return;

    if (vehicle.status !== 'idle') {
      progressRef.current = Math.min(1, progressRef.current + delta * 0.15);
      const lerp = progressRef.current;
      groupRef.current.position.x += (targetPosition.x - groupRef.current.position.x) * lerp;
      groupRef.current.position.y += (targetPosition.y - groupRef.current.position.y) * lerp;
      groupRef.current.position.z += (targetPosition.z - groupRef.current.position.z) * lerp;
    }

    if (rotorsRef.current) {
      rotorsRef.current.rotation.y += delta * 30;
    }

    const time = state.clock.getElapsedTime();
    groupRef.current.position.y += Math.sin(time * 3) * 0.05;
  });

  const statusColor = statusToColor(vehicle.status);

  return (
    <group ref={groupRef} position={[vehicle.position.x, vehicle.position.y, vehicle.position.z]}>
      <mesh position={[0, 0, 0]} castShadow>
        <sphereGeometry args={[0.6, 24, 24]} />
        <meshStandardMaterial color="#0f172a" metalness={0.7} roughness={0.3} />
      </mesh>

      <mesh position={[0, 0.3, 0]}>
        <sphereGeometry args={[0.35, 24, 24]} />
        <meshStandardMaterial color="#ef4444" emissive="#ef4444" emissiveIntensity={0.8} />
      </mesh>

      <mesh position={[1.5, -0.1, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.06, 0.06, 3, 8]} />
        <meshStandardMaterial color="#475569" metalness={0.6} />
      </mesh>
      <mesh position={[-1.5, -0.1, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.06, 0.06, 3, 8]} />
        <meshStandardMaterial color="#475569" metalness={0.6} />
      </mesh>
      <mesh position={[0, -0.1, 1.5]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.06, 0.06, 3, 8]} />
        <meshStandardMaterial color="#475569" metalness={0.6} />
      </mesh>
      <mesh position={[0, -0.1, -1.5]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.06, 0.06, 3, 8]} />
        <meshStandardMaterial color="#475569" metalness={0.6} />
      </mesh>

      <group ref={rotorsRef}>
        <mesh position={[1.5, 0.1, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[1.2, 1.2, 0.03, 4]} />
          <meshStandardMaterial color="#1e293b" transparent opacity={0.7} />
        </mesh>
        <mesh position={[-1.5, 0.1, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[1.2, 1.2, 0.03, 4]} />
          <meshStandardMaterial color="#1e293b" transparent opacity={0.7} />
        </mesh>
        <mesh position={[0, 0.1, 1.5]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[1.2, 1.2, 0.03, 4]} />
          <meshStandardMaterial color="#1e293b" transparent opacity={0.7} />
        </mesh>
        <mesh position={[0, 0.1, -1.5]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[1.2, 1.2, 0.03, 4]} />
          <meshStandardMaterial color="#1e293b" transparent opacity={0.7} />
        </mesh>
      </group>

      <Billboard position={[0, 2.5, 0]}>
        <Text
          fontSize={0.5}
          color="#ffffff"
          anchorX="center"
          anchorY="middle"
          outlineWidth={0.04}
          outlineColor="#000000"
        >
          {vehicle.name}
        </Text>
        <Text
          position={[0, -0.6, 0]}
          fontSize={0.35}
          color={statusColor}
          anchorX="center"
          anchorY="middle"
          outlineWidth={0.03}
          outlineColor="#000000"
        >
          {vehicle.status}
        </Text>
      </Billboard>
    </group>
  );
}

export default function MediaVehicles() {
  const vehicles = useMediaStore((state) => state.vehicles);

  return (
    <group>
      {vehicles.map((vehicle) =>
        vehicle.type === 'broadcast' ? (
          <BroadcastVehicle key={vehicle.id} vehicle={vehicle} />
        ) : (
          <Drone key={vehicle.id} vehicle={vehicle} />
        )
      )}
    </group>
  );
}
