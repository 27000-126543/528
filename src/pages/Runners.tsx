import { useState, useMemo } from 'react';
import { Users, Trophy, AlertTriangle, Timer } from 'lucide-react';
import Sidebar from '@/components/ui/Sidebar';
import StatusBar from '@/components/ui/StatusBar';
import StatCard from '@/components/ui/StatCard';
import DataTable from '@/components/ui/DataTable';
import type { Column } from '@/components/ui/DataTable';
import RunnerDetail from '@/components/ui/RunnerDetail';
import { useRunnerStore } from '@/store';
import { cn } from '@/lib/utils';
import type { Runner } from '@/types';

type FilterKey = 'all' | 'abnormal' | 'record';

export default function Runners() {
  const { runners, selectedRunnerId, setSelectedRunner } = useRunnerStore();
  const [filter, setFilter] = useState<FilterKey>('all');

  const totalRunners = runners.length;
  const finishedRunners = runners.filter((r) => r.distance >= 42195).length;
  const abnormalRunners = runners.filter((r) => r.isAbnormal).length;
  const avgPace =
    runners.length > 0
      ? Math.round(runners.reduce((acc, r) => acc + r.pace, 0) / runners.length)
      : 0;

  const filteredRunners = useMemo(() => {
    if (filter === 'abnormal') return runners.filter((r) => r.isAbnormal);
    if (filter === 'record') return runners.filter((r) => r.isRecordBreaking);
    return runners;
  }, [runners, filter]);

  const columns: Column<Runner>[] = useMemo(
    () => [
      {
        key: 'bibNumber',
        title: '编号',
        dataIndex: 'bibNumber',
        width: 80,
        sortable: true,
        render: (value) => (
          <span className="font-mono text-blue-400 tabular-nums">{String(value)}</span>
        ),
      },
      {
        key: 'name',
        title: '姓名',
        dataIndex: 'name',
        width: 100,
        sortable: true,
      },
      {
        key: 'heartRate',
        title: '心率',
        dataIndex: 'heartRate',
        width: 100,
        sortable: true,
        align: 'right',
        render: (value, record) => (
          <span
            className={cn(
              'font-mono tabular-nums',
              (record as Runner).heartRate > 170 ? 'text-red-400 font-semibold' : 'text-gray-300'
            )}
          >
            {String(value)} bpm
          </span>
        ),
      },
      {
        key: 'bloodOxygen',
        title: '血氧',
        dataIndex: 'bloodOxygen',
        width: 90,
        sortable: true,
        align: 'right',
        render: (value, record) => (
          <span
            className={cn(
              'font-mono tabular-nums',
              (record as Runner).bloodOxygen < 90 ? 'text-red-400 font-semibold' : 'text-gray-300'
            )}
          >
            {String(value)}%
          </span>
        ),
      },
      {
        key: 'pace',
        title: '配速',
        dataIndex: 'pace',
        width: 90,
        sortable: true,
        align: 'right',
        render: (value) => {
          const pace = Number(value);
          const min = Math.floor(pace);
          const sec = Math.round((pace - min) * 60);
          return (
            <span className="font-mono tabular-nums text-amber-400">
              {min}'{sec.toString().padStart(2, '0')}"
            </span>
          );
        },
      },
      {
        key: 'distance',
        title: '距离',
        dataIndex: 'distance',
        width: 90,
        sortable: true,
        align: 'right',
        render: (value) => (
          <span className="font-mono tabular-nums text-cyan-400">
            {Number(value).toFixed(1)} km
          </span>
        ),
      },
      {
        key: 'status',
        title: '状态',
        dataIndex: 'isAbnormal',
        width: 100,
        filterable: true,
        filterOptions: [
          { label: '正常', value: 'false' },
          { label: '异常', value: 'true' },
        ],
        render: (_, record) => {
          const r = record as Runner;
          if (r.isAbnormal)
            return (
              <span className="inline-flex items-center gap-1 rounded-md border border-red-500/30 bg-red-500/15 px-2 py-0.5 text-xs text-red-400">
                <span className="h-1.5 w-1.5 rounded-full bg-red-400 animate-pulse" />
                异常
              </span>
            );
          if (r.isRecordBreaking)
            return (
              <span className="inline-flex items-center gap-1 rounded-md border border-amber-500/30 bg-amber-500/15 px-2 py-0.5 text-xs text-amber-400">
                破纪录
              </span>
            );
          return (
            <span className="inline-flex items-center gap-1 rounded-md border border-green-500/30 bg-green-500/15 px-2 py-0.5 text-xs text-green-400">
              正常
            </span>
          );
        },
      },
    ],
    []
  );

  const filters: { key: FilterKey; label: string; count: number }[] = [
    { key: 'all', label: '全部', count: totalRunners },
    { key: 'abnormal', label: '异常', count: abnormalRunners },
    { key: 'record', label: '破纪录', count: runners.filter((r) => r.isRecordBreaking).length },
  ];

  return (
    <div className="flex h-screen bg-[#050d1a]">
      <Sidebar />

      <div className="flex flex-1 flex-col overflow-hidden">
        <div className="flex-1 overflow-auto p-6">
          <div className="mb-6 grid grid-cols-4 gap-4">
            <StatCard
              title="总人数"
              value={totalRunners}
              icon={<Users size={20} />}
              color="blue"
            />
            <StatCard
              title="完赛"
              value={finishedRunners}
              icon={<Trophy size={20} />}
              color="green"
            />
            <StatCard
              title="异常"
              value={abnormalRunners}
              icon={<AlertTriangle size={20} />}
              color="red"
            />
            <StatCard
              title="平均配速"
              value={`${Math.floor(avgPace)}'${Math.round((avgPace - Math.floor(avgPace)) * 60).toString().padStart(2, '0')}"`}
              icon={<Timer size={20} />}
              color="amber"
            />
          </div>

          <div className="flex gap-6">
            <div className="flex-1 min-w-0">
              <DataTable
                columns={columns as unknown as Column<Record<string, unknown>>[]}
                data={filteredRunners as unknown as Record<string, unknown>[]}
                rowKey="id"
                pageSize={12}
                searchPlaceholder="搜索选手编号/姓名..."
                searchKeys={['bibNumber', 'name'] as unknown as (keyof Record<string, unknown>)[]}
                onRowClick={(record) => setSelectedRunner((record as unknown as Runner).id)}
                className="h-[calc(100vh-280px)]"
              />
            </div>

            <div className="w-48 shrink-0">
              <h3 className="mb-3 text-xs font-medium uppercase tracking-wider text-gray-500">
                筛选
              </h3>
              <div className="flex flex-col gap-2">
                {filters.map((f) => (
                  <button
                    key={f.key}
                    onClick={() => setFilter(f.key)}
                    className={cn(
                      'flex items-center justify-between rounded-lg border px-3 py-2.5 text-sm transition-all',
                      filter === f.key
                        ? 'border-blue-500/40 bg-blue-500/15 text-blue-400'
                        : 'border-blue-500/10 bg-transparent text-gray-400 hover:border-blue-500/20 hover:bg-blue-500/5'
                    )}
                  >
                    <span>{f.label}</span>
                    <span
                      className={cn(
                        'text-xs font-mono tabular-nums',
                        filter === f.key ? 'text-blue-400' : 'text-gray-500'
                      )}
                    >
                      {f.count}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        <StatusBar />
      </div>

      <RunnerDetail
        runnerId={selectedRunnerId}
        onClose={() => setSelectedRunner(null)}
      />
    </div>
  );
}
