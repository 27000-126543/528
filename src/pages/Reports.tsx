import { useMemo } from 'react';
import ReactECharts from 'echarts-for-react';
import { Users, Trophy, Heart, AlertTriangle, Download } from 'lucide-react';
import Sidebar from '@/components/ui/Sidebar';
import StatusBar from '@/components/ui/StatusBar';
import StatCard from '@/components/ui/StatCard';
import {
  useRunnerStore,
  useMedicalStore,
  useSupplyStore,
  useMediaStore,
} from '@/store';
import { exportDailyReport, generateReportFromMock } from '@/utils/exportExcel';
import { mockVolunteers } from '@/data';

export default function Reports() {
  const runners = useRunnerStore((s) => s.runners);
  const { medicalStations, alerts } = useMedicalStore();
  const { supplyStations, requests } = useSupplyStore();
  const { vehicles } = useMediaStore();

  const totalRunners = runners.length;
  const finishedRunners = runners.filter((r) => r.distance >= 42.195).length;
  const abnormalRunners = runners.filter((r) => r.isAbnormal).length;
  const avgHeartRate =
    runners.length > 0
      ? Math.round(runners.reduce((acc, r) => acc + r.heartRate, 0) / runners.length)
      : 0;

  const finishRate = totalRunners > 0 ? ((finishedRunners / totalRunners) * 100).toFixed(1) : '0';

  const pieOption = useMemo(() => {
    return {
      backgroundColor: 'transparent',
      tooltip: {
        trigger: 'item',
        backgroundColor: 'rgba(10, 22, 40, 0.95)',
        borderColor: 'rgba(24, 144, 255, 0.3)',
        textStyle: { color: '#e2e8f0', fontSize: 12 },
      },
      legend: {
        orient: 'vertical',
        right: 10,
        top: 'center',
        textStyle: { color: '#94a3b8', fontSize: 11 },
        itemWidth: 10,
        itemHeight: 10,
      },
      series: [
        {
          type: 'pie',
          radius: ['45%', '70%'],
          center: ['35%', '50%'],
          avoidLabelOverlap: false,
          label: { show: false },
          emphasis: {
            label: { show: true, fontSize: 14, fontWeight: 'bold', color: '#e2e8f0' },
          },
          data: [
            {
              value: finishedRunners,
              name: '已完赛',
              itemStyle: { color: '#22c55e' },
            },
            {
              value: abnormalRunners,
              name: '异常',
              itemStyle: { color: '#ef4444' },
            },
            {
              value: totalRunners - finishedRunners - abnormalRunners,
              name: '进行中',
              itemStyle: { color: '#3b82f6' },
            },
          ].filter((d) => d.value > 0),
        },
      ],
    };
  }, [totalRunners, finishedRunners, abnormalRunners]);

  const trendOption = useMemo(() => {
    const hours = Array.from({ length: 24 }, (_, i) => `${i}:00`);
    const warningData = Array.from({ length: 24 }, () =>
      Math.floor(Math.random() * 5)
    );
    const criticalData = Array.from({ length: 24 }, () =>
      Math.floor(Math.random() * 3)
    );

    return {
      backgroundColor: 'transparent',
      tooltip: {
        trigger: 'axis',
        backgroundColor: 'rgba(10, 22, 40, 0.95)',
        borderColor: 'rgba(24, 144, 255, 0.3)',
        textStyle: { color: '#e2e8f0', fontSize: 11 },
      },
      legend: {
        top: 0,
        textStyle: { color: '#94a3b8', fontSize: 11 },
        itemWidth: 10,
        itemHeight: 10,
      },
      grid: { top: 30, right: 10, bottom: 24, left: 36 },
      xAxis: {
        type: 'category',
        data: hours,
        axisLine: { lineStyle: { color: 'rgba(24, 144, 255, 0.2)' } },
        axisLabel: { color: '#64748b', fontSize: 9, interval: 3 },
        axisTick: { show: false },
      },
      yAxis: {
        type: 'value',
        axisLine: { show: false },
        axisLabel: { color: '#64748b', fontSize: 9 },
        splitLine: { lineStyle: { color: 'rgba(24, 144, 255, 0.08)', type: 'dashed' } },
      },
      series: [
        {
          name: '警告',
          type: 'line',
          data: warningData,
          smooth: true,
          symbol: 'none',
          lineStyle: { color: '#f59e0b', width: 2 },
          areaStyle: {
            color: {
              type: 'linear',
              x: 0, y: 0, x2: 0, y2: 1,
              colorStops: [
                { offset: 0, color: 'rgba(245, 158, 11, 0.25)' },
                { offset: 1, color: 'rgba(245, 158, 11, 0)' },
              ],
            },
          },
        },
        {
          name: '紧急',
          type: 'line',
          data: criticalData,
          smooth: true,
          symbol: 'none',
          lineStyle: { color: '#ef4444', width: 2 },
          areaStyle: {
            color: {
              type: 'linear',
              x: 0, y: 0, x2: 0, y2: 1,
              colorStops: [
                { offset: 0, color: 'rgba(239, 68, 68, 0.25)' },
                { offset: 1, color: 'rgba(239, 68, 68, 0)' },
              ],
            },
          },
        },
      ],
    };
  }, []);

  const barOption = useMemo(() => {
    const stationNames = supplyStations.map((s) => s.name.replace('号补给站', '#'));
    const waterData = supplyStations.map((s) => s.waterStock);
    const gelData = supplyStations.map((s) => s.gelStock);

    return {
      backgroundColor: 'transparent',
      tooltip: {
        trigger: 'axis',
        backgroundColor: 'rgba(10, 22, 40, 0.95)',
        borderColor: 'rgba(24, 144, 255, 0.3)',
        textStyle: { color: '#e2e8f0', fontSize: 11 },
      },
      legend: {
        top: 0,
        textStyle: { color: '#94a3b8', fontSize: 11 },
        itemWidth: 10,
        itemHeight: 10,
      },
      grid: { top: 30, right: 10, bottom: 24, left: 36 },
      xAxis: {
        type: 'category',
        data: stationNames,
        axisLine: { lineStyle: { color: 'rgba(24, 144, 255, 0.2)' } },
        axisLabel: { color: '#64748b', fontSize: 9, rotate: 30 },
        axisTick: { show: false },
      },
      yAxis: {
        type: 'value',
        axisLine: { show: false },
        axisLabel: { color: '#64748b', fontSize: 9 },
        splitLine: { lineStyle: { color: 'rgba(24, 144, 255, 0.08)', type: 'dashed' } },
      },
      series: [
        {
          name: '饮用水',
          type: 'bar',
          data: waterData,
          barWidth: 12,
          itemStyle: {
            color: {
              type: 'linear',
              x: 0, y: 0, x2: 0, y2: 1,
              colorStops: [
                { offset: 0, color: '#3b82f6' },
                { offset: 1, color: '#1d4ed8' },
              ],
            },
            borderRadius: [2, 2, 0, 0],
          },
        },
        {
          name: '能量胶',
          type: 'bar',
          data: gelData,
          barWidth: 12,
          itemStyle: {
            color: {
              type: 'linear',
              x: 0, y: 0, x2: 0, y2: 1,
              colorStops: [
                { offset: 0, color: '#f59e0b' },
                { offset: 1, color: '#d97706' },
              ],
            },
            borderRadius: [2, 2, 0, 0],
          },
        },
      ],
    };
  }, [supplyStations]);

  const handleExport = () => {
    const reportData = generateReportFromMock(
      runners,
      medicalStations,
      supplyStations,
      alerts,
      requests,
      mockVolunteers,
      vehicles
    );
    exportDailyReport(reportData);
  };

  return (
    <div className="flex h-screen bg-[#050d1a]">
      <Sidebar />

      <div className="flex flex-1 flex-col overflow-hidden">
        <div className="flex-1 overflow-auto p-6">
          <div className="mb-6 grid grid-cols-4 gap-4">
            <StatCard
              title="参赛总人数"
              value={totalRunners}
              icon={<Users size={20} />}
              color="blue"
            />
            <StatCard
              title="完赛率"
              value={`${finishRate}%`}
              icon={<Trophy size={20} />}
              color="green"
            />
            <StatCard
              title="平均心率"
              value={avgHeartRate}
              suffix="bpm"
              icon={<Heart size={20} />}
              color="amber"
            />
            <StatCard
              title="异常预警"
              value={alerts.filter((a) => a.status !== 'resolved').length}
              icon={<AlertTriangle size={20} />}
              color="red"
            />
          </div>

          <div className="grid grid-cols-3 gap-6 mb-6">
            <div className="rounded-lg border border-blue-500/20 bg-[#0A1628]/50 p-4">
              <h3 className="mb-3 text-xs font-medium uppercase tracking-wider text-gray-500">
                完赛率
              </h3>
              <ReactECharts
                option={pieOption}
                style={{ height: 240, width: '100%' }}
                opts={{ renderer: 'canvas' }}
              />
            </div>

            <div className="rounded-lg border border-blue-500/20 bg-[#0A1628]/50 p-4">
              <h3 className="mb-3 text-xs font-medium uppercase tracking-wider text-gray-500">
                医疗事件趋势
              </h3>
              <ReactECharts
                option={trendOption}
                style={{ height: 240, width: '100%' }}
                opts={{ renderer: 'canvas' }}
              />
            </div>

            <div className="rounded-lg border border-blue-500/20 bg-[#0A1628]/50 p-4">
              <h3 className="mb-3 text-xs font-medium uppercase tracking-wider text-gray-500">
                各补给点消耗
              </h3>
              <ReactECharts
                option={barOption}
                style={{ height: 240, width: '100%' }}
                opts={{ renderer: 'canvas' }}
              />
            </div>
          </div>

          <div className="flex justify-end">
            <button
              onClick={handleExport}
              className="flex items-center gap-2 rounded-lg bg-gradient-to-r from-green-600 to-green-500 px-6 py-2.5 text-sm font-semibold text-white shadow-lg shadow-green-500/25 transition-all hover:from-green-500 hover:to-green-400"
            >
              <Download size={18} />
              导出Excel报表
            </button>
          </div>
        </div>

        <StatusBar />
      </div>
    </div>
  );
}
