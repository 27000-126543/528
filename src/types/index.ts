export interface Position3D {
  x: number;
  y: number;
  z: number;
}

export interface Runner {
  id: string;
  bibNumber: string;
  name: string;
  age: number;
  gender: 'male' | 'female';
  position: Position3D;
  heartRate: number;
  bloodOxygen: number;
  pace: number;
  distance: number;
  predictedFinishTime: number;
  isAbnormal: boolean;
  isRecordBreaking: boolean;
  segmentId: number;
}

export interface MedicalStation {
  id: string;
  name: string;
  position: Position3D;
  doctors: number;
  ambulances: number;
  status: 'normal' | 'busy' | 'emergency';
}

export interface SupplyStation {
  id: string;
  name: string;
  position: Position3D;
  waterStock: number;
  waterMax: number;
  gelStock: number;
  gelMax: number;
  status: 'normal' | 'low' | 'critical';
}

export interface MedicalAlert {
  id: string;
  runnerId: string;
  type: 'heartRate' | 'bloodOxygen';
  severity: 'warning' | 'critical';
  value: number;
  timestamp: number;
  status: 'pending' | 'dispatched' | 'resolved';
  medicalStationId: string;
  rescuePath: Position3D[];
}

export interface SupplyItem {
  type: 'water' | 'gel';
  quantity: number;
}

export type ApprovalStatus = 'pending' | 'approved' | 'rejected';

export interface ApprovalEntry {
  role: string;
  status: ApprovalStatus;
  time?: number;
}

export interface SupplyRequest {
  id: string;
  stationId: string;
  items: SupplyItem[];
  status:
    | 'pending_leader'
    | 'pending_material'
    | 'pending_director'
    | 'approved'
    | 'rejected'
    | 'delivering'
    | 'delivered';
  approvals: ApprovalEntry[];
  deliveryPath?: Position3D[];
  createdAt: number;
}

export interface Volunteer {
  id: string;
  name: string;
  position: Position3D;
  role: string;
  inDangerZone: boolean;
}

export interface TrackSegment {
  id: number;
  startDistance: number;
  endDistance: number;
  runnerCount: number;
  density: number;
  densityLevel: 'normal' | 'warning' | 'critical';
  centerPosition: Position3D;
}

export interface TrafficSegment {
  start: number;
  end: number;
}

export type TrafficSignoffRole = 'police' | 'committee' | 'government';

export interface TrafficSignoff {
  role: TrafficSignoffRole;
  status: 'pending' | 'approved' | 'rejected';
}

export interface TrafficControlPlan {
  id: string;
  name: string;
  segments: TrafficSegment[];
  signoffs: TrafficSignoff[];
  status: 'draft' | 'signing' | 'approved' | 'active' | 'completed';
  diversionPath: Position3D[];
}

export interface MediaVehicle {
  id: string;
  type: 'broadcast' | 'drone';
  name: string;
  position: Position3D;
  status: 'idle' | 'following' | 'patrolling' | 'returning';
  targetId?: string;
  assignedPath?: Position3D[];
}

export interface TrackPoint extends Position3D {
  distance: number;
  segmentId: number;
}
