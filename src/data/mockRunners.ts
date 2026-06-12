import type { Runner } from '@/types';
import { getTrackPointAtDistance, MARATHON_DISTANCE } from './mockTrack';
import { getSegmentIdByDistance } from '@/utils/trackUtils';

const chineseSurnames = [
  '王', '李', '张', '刘', '陈', '杨', '赵', '黄', '周', '吴',
  '徐', '孙', '胡', '朱', '高', '林', '何', '郭', '马', '罗',
  '梁', '宋', '郑', '谢', '韩', '唐', '冯', '于', '董', '萧',
  '程', '曹', '袁', '邓', '许', '傅', '沈', '曾', '彭', '吕',
];

const chineseGivenNames = [
  '伟', '芳', '娜', '敏', '静', '丽', '强', '磊', '军', '洋',
  '勇', '艳', '杰', '娟', '涛', '明', '超', '秀英', '霞', '平',
  '刚', '桂英', '鑫', '波', '斌', '宇', '浩', '凯', '健', '俊',
  '睿', '晨', '博', '婷', '雪', '倩', '琳', '欣', '颖', '佳',
  '悦', '璐', '瑶', '琳', '梓', '子轩', '浩然', '雨泽', '思远', '子涵',
];

function randomName(): string {
  const surname = chineseSurnames[Math.floor(Math.random() * chineseSurnames.length)];
  const givenName = chineseGivenNames[Math.floor(Math.random() * chineseGivenNames.length)];
  return surname + givenName;
}

function randomInRange(min: number, max: number): number {
  return min + Math.random() * (max - min);
}

function gaussianRandom(mean: number, stdDev: number): number {
  const u1 = Math.random();
  const u2 = Math.random();
  const z = Math.sqrt(-2.0 * Math.log(u1)) * Math.cos(2.0 * Math.PI * u2);
  return mean + z * stdDev;
}

function generateRunnerDistance(): number {
  const peakPosition = MARATHON_DISTANCE * 0.35;
  const r = Math.random();

  if (r < 0.05) {
    return randomInRange(0, 2);
  } else if (r < 0.8) {
    const spread = MARATHON_DISTANCE * 0.25;
    return Math.max(0, Math.min(MARATHON_DISTANCE, gaussianRandom(peakPosition, spread)));
  } else if (r < 0.95) {
    return randomInRange(MARATHON_DISTANCE * 0.7, MARATHON_DISTANCE * 0.95);
  } else {
    return randomInRange(MARATHON_DISTANCE * 0.95, MARATHON_DISTANCE);
  }
}

function generateRunnerPace(distance: number, isRecordBreaking: boolean): number {
  if (isRecordBreaking) {
    return randomInRange(3, 3.6);
  }

  if (distance < 5) {
    return randomInRange(4.5, 6.5);
  } else if (distance < 20) {
    return randomInRange(4, 6);
  } else if (distance < 35) {
    return randomInRange(4.5, 7);
  } else {
    return randomInRange(5, 8);
  }
}

function generateHeartRate(pace: number, isAbnormal: boolean): number {
  if (isAbnormal) {
    return Math.random() > 0.5
      ? randomInRange(160, 180)
      : randomInRange(60, 80);
  }

  const base = 140 - (pace - 4) * 8;
  return Math.max(60, Math.min(180, Math.round(base + randomInRange(-10, 10))));
}

function generateBloodOxygen(isAbnormal: boolean): number {
  if (isAbnormal) {
    return Math.round(randomInRange(90, 93));
  }
  return Math.round(randomInRange(95, 100));
}

export function generateRunners(count: number = 500): Runner[] {
  const runners: Runner[] = [];

  for (let i = 0; i < count; i++) {
    const bibNumber = String(i + 1).padStart(4, '0');
    const distance = generateRunnerDistance();
    const isRecordBreaking = Math.random() < 0.02 && distance > 10;
    const isAbnormal = Math.random() < 0.03;
    const pace = generateRunnerPace(distance, isRecordBreaking);
    const heartRate = generateHeartRate(pace, isAbnormal);
    const bloodOxygen = generateBloodOxygen(isAbnormal);
    const segmentId = getSegmentIdByDistance(distance);
    const trackPoint = getTrackPointAtDistance(distance);
    const predictedFinishTime = pace * MARATHON_DISTANCE;

    runners.push({
      id: `runner-${bibNumber}`,
      bibNumber,
      name: randomName(),
      age: Math.round(randomInRange(20, 55)),
      gender: Math.random() > 0.35 ? 'male' : 'female',
      position: { x: trackPoint.x, y: 0, z: trackPoint.z },
      heartRate,
      bloodOxygen,
      pace: Math.round(pace * 100) / 100,
      distance: Math.round(distance * 1000) / 1000,
      predictedFinishTime: Math.round(predictedFinishTime),
      isAbnormal,
      isRecordBreaking,
      segmentId,
    });
  }

  return runners;
}

export const mockRunners: Runner[] = generateRunners(500);

export function getAbnormalRunners(runners: Runner[] = mockRunners): Runner[] {
  return runners.filter((r) => r.isAbnormal);
}

export function getRecordBreakingRunners(runners: Runner[] = mockRunners): Runner[] {
  return runners.filter((r) => r.isRecordBreaking);
}

export function getRunnersInSegment(segmentId: number, runners: Runner[] = mockRunners): Runner[] {
  return runners.filter((r) => r.segmentId === segmentId);
}

export function getRunnerById(id: string, runners: Runner[] = mockRunners): Runner | undefined {
  return runners.find((r) => r.id === id);
}
