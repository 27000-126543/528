import * as XLSX from 'xlsx';
import type {
  Runner,
  MedicalStation,
  SupplyStation,
  MedicalAlert,
  SupplyRequest,
  Volunteer,
  MediaVehicle,
} from '@/types';

interface DailyReportData {
  date?: string;
  totalRunners?: number;
  finishedRunners?: number;
  abnormalRunners?: number;
  recordBreakingRunners?: number;
  avgPace?: number;
  avgHeartRate?: number;
  avgBloodOxygen?: number;
  runners?: Runner[];
  medicalStations?: MedicalStation[];
  supplyStations?: SupplyStation[];
  medicalAlerts?: MedicalAlert[];
  supplyRequests?: SupplyRequest[];
  volunteers?: Volunteer[];
  mediaVehicles?: MediaVehicle[];
}

function formatPace(pace: number): string {
  const minutes = Math.floor(pace);
  const seconds = Math.round((pace - minutes) * 60);
  return `${minutes}'${seconds.toString().padStart(2, '0')}"`;
}

function formatTime(seconds: number): string {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = Math.round(seconds % 60);
  return `${hours.toString().padStart(2, '0')}:${minutes
    .toString()
    .padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

function formatDate(timestamp: number): string {
  const date = new Date(timestamp);
  return date.toLocaleString('zh-CN');
}

function statusToText(status: string): string {
  const map: Record<string, string> = {
    normal: '正常',
    busy: '繁忙',
    emergency: '紧急',
    low: '库存低',
    critical: '告急',
    pending: '待处理',
    dispatched: '已派遣',
    resolved: '已解决',
    warning: '警告',
    pending_leader: '待组长审批',
    pending_material: '待物资科审批',
    pending_director: '待主任审批',
    approved: '已批准',
    rejected: '已驳回',
    delivering: '配送中',
    delivered: '已送达',
    draft: '草稿',
    signing: '会签中',
    active: '执行中',
    completed: '已完成',
    idle: '待命',
    following: '跟拍中',
    patrolling: '巡逻中',
    returning: '返航中',
  };
  return map[status] || status;
}

function genderToText(gender: string): string {
  return gender === 'male' ? '男' : '女';
}

export function exportDailyReport(data: DailyReportData): void {
  const wb = XLSX.utils.book_new();
  const reportDate = data.date || new Date().toLocaleDateString('zh-CN');

  const summaryData = [
    ['马拉松运营日报', ''],
    ['日期', reportDate],
    ['总选手数', data.totalRunners ?? 0],
    ['已完赛人数', data.finishedRunners ?? 0],
    ['异常选手数', data.abnormalRunners ?? 0],
    ['破纪录选手数', data.recordBreakingRunners ?? 0],
    ['平均配速', data.avgPace ? formatPace(data.avgPace) : '-'],
    ['平均心率', data.avgHeartRate ? `${data.avgHeartRate.toFixed(0)} BPM` : '-'],
    ['平均血氧', data.avgBloodOxygen ? `${data.avgBloodOxygen.toFixed(1)}%` : '-'],
  ];
  const wsSummary = XLSX.utils.aoa_to_sheet(summaryData);
  XLSX.utils.book_append_sheet(wb, wsSummary, '运营概览');

  if (data.runners && data.runners.length > 0) {
    const runnerData = data.runners.map((r) => ({
      编号: r.bibNumber,
      姓名: r.name,
      性别: genderToText(r.gender),
      年龄: r.age,
      '已跑距离(km)': r.distance.toFixed(3),
      配速: formatPace(r.pace),
      '心率(BPM)': r.heartRate,
      '血氧(%)': r.bloodOxygen,
      预计完赛: formatTime(r.predictedFinishTime),
      状态: r.isAbnormal ? '异常' : r.isRecordBreaking ? '破纪录' : '正常',
      赛段: `第${r.segmentId + 1}段`,
    }));
    const wsRunners = XLSX.utils.json_to_sheet(runnerData);
    XLSX.utils.book_append_sheet(wb, wsRunners, '选手数据');
  }

  if (data.medicalStations && data.medicalStations.length > 0) {
    const medicalData = data.medicalStations.map((s) => ({
      名称: s.name,
      医生数: s.doctors,
      救护车数: s.ambulances,
      状态: statusToText(s.status),
      '位置X': s.position.x.toFixed(2),
      '位置Z': s.position.z.toFixed(2),
    }));
    const wsMedical = XLSX.utils.json_to_sheet(medicalData);
    XLSX.utils.book_append_sheet(wb, wsMedical, '医疗站');
  }

  if (data.supplyStations && data.supplyStations.length > 0) {
    const supplyData = data.supplyStations.map((s) => ({
      名称: s.name,
      '饮用水(库存/最大)': `${s.waterStock}/${s.waterMax}`,
      '能量胶(库存/最大)': `${s.gelStock}/${s.gelMax}`,
      状态: statusToText(s.status),
      '位置X': s.position.x.toFixed(2),
      '位置Z': s.position.z.toFixed(2),
    }));
    const wsSupply = XLSX.utils.json_to_sheet(supplyData);
    XLSX.utils.book_append_sheet(wb, wsSupply, '补给站');
  }

  if (data.medicalAlerts && data.medicalAlerts.length > 0) {
    const alertData = data.medicalAlerts.map((a) => ({
      预警ID: a.id,
      选手ID: a.runnerId,
      类型: a.type === 'heartRate' ? '心率异常' : '血氧异常',
      严重程度: statusToText(a.severity),
      数值: a.value,
      状态: statusToText(a.status),
      所属医疗站: a.medicalStationId,
      触发时间: formatDate(a.timestamp),
    }));
    const wsAlerts = XLSX.utils.json_to_sheet(alertData);
    XLSX.utils.book_append_sheet(wb, wsAlerts, '医疗预警');
  }

  if (data.supplyRequests && data.supplyRequests.length > 0) {
    const requestData = data.supplyRequests.map((r) => ({
      申请ID: r.id,
      补给站ID: r.stationId,
      申请物资: r.items.map((i) => `${i.type === 'water' ? '饮用水' : '能量胶'}x${i.quantity}`).join(', '),
      状态: statusToText(r.status),
      审批进度: r.approvals.map((a) => `${a.role}:${statusToText(a.status)}`).join(' → '),
      申请时间: formatDate(r.createdAt),
    }));
    const wsRequests = XLSX.utils.json_to_sheet(requestData);
    XLSX.utils.book_append_sheet(wb, wsRequests, '补货申请');
  }

  if (data.volunteers && data.volunteers.length > 0) {
    const volunteerData = data.volunteers.map((v) => ({
      编号: v.id,
      姓名: v.name,
      角色: v.role,
      是否在危险区域: v.inDangerZone ? '是' : '否',
      '位置X': v.position.x.toFixed(2),
      '位置Z': v.position.z.toFixed(2),
    }));
    const wsVolunteers = XLSX.utils.json_to_sheet(volunteerData);
    XLSX.utils.book_append_sheet(wb, wsVolunteers, '志愿者');
  }

  if (data.mediaVehicles && data.mediaVehicles.length > 0) {
    const vehicleData = data.mediaVehicles.map((v) => ({
      编号: v.id,
      名称: v.name,
      类型: v.type === 'drone' ? '无人机' : '转播车',
      状态: statusToText(v.status),
      跟踪目标: v.targetId || '-',
      '位置X': v.position.x.toFixed(2),
      '位置Y(高度)': v.position.y.toFixed(2),
      '位置Z': v.position.z.toFixed(2),
    }));
    const wsVehicles = XLSX.utils.json_to_sheet(vehicleData);
    XLSX.utils.book_append_sheet(wb, wsVehicles, '媒体设备');
  }

  const fileName = `马拉松运营日报_${reportDate.replace(/\//g, '-')}.xlsx`;
  XLSX.writeFile(wb, fileName);
}

export function generateReportFromMock(
  runners: Runner[],
  medicalStations: MedicalStation[],
  supplyStations: SupplyStation[],
  medicalAlerts: MedicalAlert[],
  supplyRequests: SupplyRequest[],
  volunteers: Volunteer[],
  mediaVehicles: MediaVehicle[]
): DailyReportData {
  const validRunners = runners.filter((r) => !isNaN(r.pace) && !isNaN(r.heartRate) && !isNaN(r.bloodOxygen));
  const avgPace = validRunners.length > 0 ? validRunners.reduce((s, r) => s + r.pace, 0) / validRunners.length : 0;
  const avgHeartRate = validRunners.length > 0 ? validRunners.reduce((s, r) => s + r.heartRate, 0) / validRunners.length : 0;
  const avgBloodOxygen = validRunners.length > 0 ? validRunners.reduce((s, r) => s + r.bloodOxygen, 0) / validRunners.length : 0;

  return {
    date: new Date().toLocaleDateString('zh-CN'),
    totalRunners: runners.length,
    finishedRunners: runners.filter((r) => r.distance >= 42.195).length,
    abnormalRunners: runners.filter((r) => r.isAbnormal).length,
    recordBreakingRunners: runners.filter((r) => r.isRecordBreaking).length,
    avgPace,
    avgHeartRate,
    avgBloodOxygen,
    runners,
    medicalStations,
    supplyStations,
    medicalAlerts,
    supplyRequests,
    volunteers,
    mediaVehicles,
  };
}
