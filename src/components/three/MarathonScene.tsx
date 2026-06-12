import { Canvas } from '@react-three/fiber';
import { OrbitControls, Sky, Stars } from '@react-three/drei';
import type { ReactNode } from 'react';
import Track from './Track';
import Arch from './Arch';
import RunnerPoints from './RunnerPoints';
import MedicalStations from './MedicalStations';
import SupplyStations from './SupplyStations';
import TimingMats from './TimingMats';
import Volunteers from './Volunteers';
import DensityHeatmap from './DensityHeatmap';
import PathAnimations from './PathAnimations';
import TrafficBarriers from './TrafficBarriers';
import MediaVehicles from './MediaVehicles';
import Effects from './Effects';
import Buildings from './Buildings';

interface MarathonSceneProps {
  showTrack?: boolean;
  showRunners?: boolean;
  showMedical?: boolean;
  showSupply?: boolean;
  showVolunteers?: boolean;
  showHeatmap?: boolean;
  showBuildings?: boolean;
  showMedia?: boolean;
  showTraffic?: boolean;
  children?: ReactNode;
}

export default function MarathonScene({
  showTrack = true,
  showRunners = true,
  showMedical = true,
  showSupply = true,
  showVolunteers = true,
  showHeatmap = false,
  showBuildings = true,
  showMedia = true,
  showTraffic = true,
  children,
}: MarathonSceneProps) {
  return (
    <Canvas
      camera={{ position: [0, 120, 200], fov: 50 }}
      dpr={[1, 2]}
      gl={{ antialias: true, alpha: false }}
      style={{ width: '100%', height: '100%' }}
    >
      <color attach="background" args={['#0a0a1a']} />
      <fog attach="fog" args={['#0a0a1a', 300, 800]} />

      <ambientLight intensity={0.4} />
      <directionalLight
        position={[100, 200, 100]}
        intensity={1}
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
      />
      <pointLight position={[0, 50, 0]} intensity={0.5} color="#3b82f6" />
      <pointLight position={[200, 30, 50]} intensity={0.3} color="#8b5cf6" />

      <Stars radius={500} depth={100} count={3000} factor={4} saturation={0} fade speed={0.5} />

      {showBuildings && <Buildings />}
      {showTrack && <Track />}
      {showHeatmap && <DensityHeatmap />}
      <Arch />
      <TimingMats />
      {showMedical && <MedicalStations />}
      {showSupply && <SupplyStations />}
      {showVolunteers && <Volunteers />}
      {showRunners && <RunnerPoints />}
      {showTraffic && <TrafficBarriers />}
      {showMedia && <MediaVehicles />}

      <PathAnimations />

      <OrbitControls
        enableDamping
        dampingFactor={0.05}
        minDistance={20}
        maxDistance={500}
        maxPolarAngle={Math.PI / 2.1}
      />

      <Effects />
      {children}
    </Canvas>
  );
}
