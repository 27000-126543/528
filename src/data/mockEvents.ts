import type {
  MedicalAlert,
  SupplyRequest,
  Volunteer,
  TrafficControlPlan,
  MediaVehicle,
  Position3D,
} from '@/types';
import { mockRunners, getAbnormalRunners } from './mockRunners';
import { mockMedicalStations, mockSupplyStations } from './mockStations';
import { getTrackPointAtDistance, MARATHON_DISTANCE, trackPoints } from './mockTrack';
import { generatePathBetween } from '@/utils/trackUtils';

function randomInRange(min: number, max: number): number {
  return min + Math.random() * (max - min);
}

function randomInt(min: number, max: number): number {
  return Math.floor(randomInRange(min, max + 1));
}

function pickFromArray<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

const volunteerNames = [
  '张三', '李四', '王五', '赵六', '钱七', '孙八', '周九', '吴十',
  '郑十一', '冯十二', '陈十三', '卫十四', '蒋十五', '沈十六',
  '韩十七', '杨十八', '朱十九', '秦二十',
];

const volunteerRoles = [
  '医疗志愿者', '补给志愿者', '交通引导', '计时志愿者',
  '摄影志愿者', '翻译志愿者', '后勤保障', '信息咨询',
];

export function generateMedicalAlerts(): MedicalAlert[] {
  const alerts: MedicalAlert[] = [];
  const abnormalRunners = getAbnormalRunners().slice(0, 8);

  abnormalRunners.forEach((runner, index) => {
    const isHeartRate = runner.heartRate > 160 || runner.heartRate < 80;
    const severity: MedicalAlert['severity'] =
      (isHeartRate && (runner.heartRate > 170 || runner.heartRate < 70)) ||
      (!isHeartRate && runner.bloodOxygen < 92)
        ? 'critical'
        : 'warning';

    const statusRand = Math.random();
    const status: MedicalAlert['status'] =
      statusRand < 0.4 ? 'pending' : statusRand < 0.8 ? 'dispatched' : 'resolved';

    const station = pickFromArray(mockMedicalStations);
    const rescuePath = generatePathBetween(station.position, runner.position, 15);

    alerts.push({
      id: `alert-${Date.now()}-${index}`,
      runnerId: runner.id,
      type: isHeartRate ? 'heartRate' : 'bloodOxygen',
      severity,
      value: isHeartRate ? runner.heartRate : runner.bloodOxygen,
      timestamp: Date.now() - randomInt(60000, 600000),
      status,
      medicalStationId: station.id,
      rescuePath,
    });
  });

  return alerts;
}

export function generateSupplyRequests(): SupplyRequest[] {
  const requests: SupplyRequest[] = [];
  const lowStations = mockSupplyStations.filter((s) => s.status !== 'normal');

  const statuses: SupplyRequest['status'][] = [
    'pending_leader',
    'pending_material',
    'pending_director',
    'approved',
    'delivering',
    'delivered',
  ];

  lowStations.forEach((station, index) => {
    const items: SupplyRequest['items'] = [];
    if (station.waterStock < station.waterMax * 0.5) {
      items.push({
        type: 'water',
        quantity: randomInt(50, 150),
      });
    }
    if (station.gelStock < station.gelMax * 0.5) {
      items.push({
        type: 'gel',
        quantity: randomInt(30, 80),
      });
    }

    const status = pickFromArray(statuses);
    const approvals: SupplyRequest['approvals'] = [];

    if (status !== 'pending_leader' && status !== 'rejected') {
      approvals.push({ role: '组长', status: 'approved', time: Date.now() - 3600000 });
    }
    if (
      status !== 'pending_leader' &&
      status !== 'pending_material' &&
      status !== 'rejected'
    ) {
      approvals.push({ role: '物资科', status: 'approved', time: Date.now() - 1800000 });
    }
    if (status === 'approved' || status === 'delivering' || status === 'delivered') {
      approvals.push({ role: '主任', status: 'approved', time: Date.now() - 900000 });
    }

    let deliveryPath: Position3D[] | undefined;
    if (status === 'delivering' || status === 'delivered') {
      const startPoint = getTrackPointAtDistance(0);
      deliveryPath = generatePathBetween(startPoint, station.position, 20);
    }

    requests.push({
      id: `request-${Date.now()}-${index}`,
      stationId: station.id,
      items,
      status,
      approvals,
      deliveryPath,
      createdAt: Date.now() - randomInt(1800000, 7200000),
    });
  });

  return requests;
}

export function generateVolunteers(count: number = 30): Volunteer[] {
  const volunteers: Volunteer[] = [];

  for (let i = 0; i < count; i++) {
    const distance = randomInRange(0, MARATHON_DISTANCE);
    const trackPoint = getTrackPointAtDistance(distance);

    volunteers.push({
      id: `volunteer-${i + 1}`,
      name: volunteerNames[i % volunteerNames.length],
      position: {
        x: trackPoint.x + randomInRange(-3, 3),
        y: 0,
        z: trackPoint.z + randomInRange(-3, 3),
      },
      role: pickFromArray(volunteerRoles),
      inDangerZone: Math.random() < 0.1,
    });
  }

  return volunteers;
}

export function generateTrafficControlPlans(): TrafficControlPlan[] {
  const plans: TrafficControlPlan[] = [];

  const planConfigs: { name: string; segments: { start: number; end: number }[]; status: TrafficControlPlan['status'] }[] = [
    {
      name: '起点区域交通管制',
      segments: [{ start: 0, end: 3 }],
      status: 'active',
    },
    {
      name: '中段密集区交通管制',
      segments: [
        { start: 15, end: 18 },
        { start: 20, end: 23 },
      ],
      status: 'signing',
    },
    {
      name: '终点冲刺区交通管制',
      segments: [{ start: 38, end: 42.195 }],
      status: 'approved',
    },
    {
      name: '全赛道封路方案',
      segments: [{ start: 0, end: 42.195 }],
      status: 'draft',
    },
  ];

  planConfigs.forEach((config, index) => {
    const signoffs: TrafficControlPlan['signoffs'] = [
      { role: 'police', status: config.status === 'draft' ? 'pending' : 'approved' },
      {
        role: 'committee',
        status:
          config.status === 'draft' || config.status === 'signing'
            ? 'pending'
            : 'approved',
      },
      {
        role: 'government',
        status:
          config.status === 'approved' || config.status === 'active' || config.status === 'completed'
            ? 'approved'
            : 'pending',
      },
    ];

    const pathPoints = config.segments.map((seg) =>
      getTrackPointAtDistance((seg.start + seg.end) / 2)
    );
    const diversionPath = pathPoints.map(
      (p) => ({ x: p.x + 5, y: 0, z: p.z } as Position3D)
    );

    plans.push({
      id: `traffic-plan-${index + 1}`,
      name: config.name,
      segments: config.segments,
      signoffs,
      status: config.status,
      diversionPath,
    });
  });

  return plans;
}

export function generateMediaVehicles(): MediaVehicle[] {
  const vehicles: MediaVehicle[] = [];

  const broadcastNames = ['1号转播车', '2号转播车', '3号转播车'];
  const droneNames = ['无人机A', '无人机B', '无人机C', '无人机D'];

  broadcastNames.forEach((name, index) => {
    const distance = randomInRange(5, MARATHON_DISTANCE - 5);
    const trackPoint = getTrackPointAtDistance(distance);
    const statusRand = Math.random();
    const status: MediaVehicle['status'] =
      statusRand < 0.5 ? 'following' : statusRand < 0.8 ? 'patrolling' : 'idle';

    const target =
      status === 'following' ? pickFromArray(mockRunners).id : undefined;

    vehicles.push({
      id: `broadcast-${index + 1}`,
      type: 'broadcast',
      name,
      position: { x: trackPoint.x, y: 0.5, z: trackPoint.z },
      status,
      targetId: target,
      assignedPath: status === 'patrolling' ? trackPoints.slice(0, 20) : undefined,
    });
  });

  droneNames.forEach((name, index) => {
    const distance = (index + 1) * (MARATHON_DISTANCE / (droneNames.length + 1));
    const trackPoint = getTrackPointAtDistance(distance);
    const statusRand = Math.random();
    const status: MediaVehicle['status'] =
      statusRand < 0.6 ? 'patrolling' : statusRand < 0.85 ? 'following' : 'returning';

    const target =
      status === 'following' ? pickFromArray(mockRunners).id : undefined;

    vehicles.push({
      id: `drone-${index + 1}`,
      type: 'drone',
      name,
      position: { x: trackPoint.x, y: 15 + randomInRange(-3, 3), z: trackPoint.z },
      status,
      targetId: target,
      assignedPath: status === 'patrolling' ? trackPoints.slice(index * 20, index * 20 + 30) : undefined,
    });
  });

  return vehicles;
}

export const mockMedicalAlerts: MedicalAlert[] = generateMedicalAlerts();
export const mockSupplyRequests: SupplyRequest[] = generateSupplyRequests();
export const mockVolunteers: Volunteer[] = generateVolunteers(30);
export const mockTrafficPlans: TrafficControlPlan[] = generateTrafficControlPlans();
export const mockMediaVehicles: MediaVehicle[] = generateMediaVehicles();
