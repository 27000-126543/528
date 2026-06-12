import { useState } from 'react';
import { Droplets, Zap, Package, Plus, Check, X } from 'lucide-react';
import Sidebar from '@/components/ui/Sidebar';
import StatusBar from '@/components/ui/StatusBar';
import StatCard from '@/components/ui/StatCard';
import ApprovalFlow from '@/components/ui/ApprovalFlow';
import type { ApprovalNode } from '@/components/ui/ApprovalFlow';
import { useSupplyStore } from '@/store';
import { cn } from '@/lib/utils';
import type { SupplyStation } from '@/types';

export default function Supply() {
  const { supplyStations, requests, createRequest, approveRequest, rejectRequest } = useSupplyStore();
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedStationId, setSelectedStationId] = useState<string>('');
  const [newWaterQty, setNewWaterQty] = useState(50);
  const [newGelQty, setNewGelQty] = useState(30);

  const totalWater = supplyStations.reduce((s, st) => s + st.waterStock, 0);
  const totalWaterMax = supplyStations.reduce((s, st) => s + st.waterMax, 0);
  const totalGel = supplyStations.reduce((s, st) => s + st.gelStock, 0);
  const totalGelMax = supplyStations.reduce((s, st) => s + st.gelMax, 0);
  const lowCount = supplyStations.filter((s) => s.status === 'low').length;
  const criticalCount = supplyStations.filter((s) => s.status === 'critical').length;

  const statusLabel: Record<string, string> = {
    pending_leader: '待组长审批',
    pending_material: '待物资科审批',
    pending_director: '待主任审批',
    approved: '已批准',
    rejected: '已驳回',
    delivering: '配送中',
    delivered: '已送达',
  };

  const statusColor: Record<string, string> = {
    pending_leader: 'text-amber-400',
    pending_material: 'text-amber-400',
    pending_director: 'text-amber-400',
    approved: 'text-green-400',
    rejected: 'text-red-400',
    delivering: 'text-blue-400',
    delivered: 'text-green-400',
  };

  const getApprovalNodes = (req: (typeof requests)[0]): ApprovalNode[] => {
    return req.approvals.map((app) => ({
      role: app.role,
      status: app.status,
      time: app.time,
    }));
  };

  const getCurrentApprovalRole = (
    req: (typeof requests)[0]
  ): 'leader' | 'material' | 'director' | null => {
    if (req.status === 'pending_leader') return 'leader';
    if (req.status === 'pending_material') return 'material';
    if (req.status === 'pending_director') return 'director';
    return null;
  };

  const handleCreate = () => {
    if (!selectedStationId) return;
    const items: { type: 'water' | 'gel'; quantity: number }[] = [];
    if (newWaterQty > 0) items.push({ type: 'water', quantity: newWaterQty });
    if (newGelQty > 0) items.push({ type: 'gel', quantity: newGelQty });
    if (items.length === 0) return;
    createRequest(selectedStationId, items);
    setShowCreateModal(false);
    setSelectedStationId('');
    setNewWaterQty(50);
    setNewGelQty(30);
  };

  const stockBar = (current: number, max: number, label: string) => {
    const pct = Math.round((current / max) * 100);
    const color =
      pct < 30 ? 'bg-red-500' : pct < 50 ? 'bg-amber-500' : 'bg-green-500';
    return (
      <div className="space-y-1">
        <div className="flex items-center justify-between text-xs">
          <span className="text-gray-400">{label}</span>
          <span className="font-mono tabular-nums text-gray-300">
            {current}/{max}
          </span>
        </div>
        <div className="h-2 w-full overflow-hidden rounded-full bg-gray-800">
          <div
            className={cn('h-full rounded-full transition-all', color)}
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>
    );
  };

  const getStationById = (id: string): SupplyStation | undefined =>
    supplyStations.find((s) => s.id === id);

  return (
    <div className="flex h-screen bg-[#050d1a]">
      <Sidebar />

      <div className="flex flex-1 flex-col overflow-hidden">
        <div className="flex-1 overflow-auto p-6">
          <div className="mb-6 grid grid-cols-4 gap-4">
            <StatCard
              title="饮用水库存"
              value={totalWater}
              suffix={`/ ${totalWaterMax}`}
              icon={<Droplets size={20} />}
              color="blue"
            />
            <StatCard
              title="能量胶库存"
              value={totalGel}
              suffix={`/ ${totalGelMax}`}
              icon={<Zap size={20} />}
              color="amber"
            />
            <StatCard
              title="库存低"
              value={lowCount}
              icon={<Package size={20} />}
              color="amber"
            />
            <StatCard
              title="告急"
              value={criticalCount}
              icon={<Package size={20} />}
              color="red"
            />
          </div>

          <div className="mb-6">
            <h2 className="mb-3 text-sm font-semibold tracking-wider text-gray-400">
              各补给点库存
            </h2>
            <div className="grid grid-cols-5 gap-3">
              {supplyStations.map((station) => (
                <div
                  key={station.id}
                  className={cn(
                    'rounded-lg border p-3',
                    station.status === 'critical'
                      ? 'border-red-500/30 bg-red-500/5'
                      : station.status === 'low'
                      ? 'border-amber-500/30 bg-amber-500/5'
                      : 'border-blue-500/20 bg-blue-500/5'
                  )}
                >
                  <div className="mb-2 flex items-center justify-between">
                    <span className="text-xs font-semibold text-white">{station.name}</span>
                    <span
                      className={cn(
                        'rounded px-1.5 py-0.5 text-[10px] font-medium',
                        station.status === 'critical'
                          ? 'bg-red-500/20 text-red-400'
                          : station.status === 'low'
                          ? 'bg-amber-500/20 text-amber-400'
                          : 'bg-green-500/20 text-green-400'
                      )}
                    >
                      {station.status === 'critical' ? '告急' : station.status === 'low' ? '低' : '正常'}
                    </span>
                  </div>
                  {stockBar(station.waterStock, station.waterMax, '水')}
                  <div className="mt-2">
                    {stockBar(station.gelStock, station.gelMax, '能量胶')}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mb-6">
            <h2 className="mb-3 text-sm font-semibold tracking-wider text-gray-400">
              补货申请
            </h2>
            <div className="space-y-4">
              {requests.map((req) => {
                const station = getStationById(req.stationId);
                const approvalRole = getCurrentApprovalRole(req);
                return (
                  <div
                    key={req.id}
                    className="rounded-lg border border-blue-500/20 bg-[#0A1628]/50 p-4"
                  >
                    <div className="mb-3 flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <span className="text-sm font-semibold text-white">
                          {station?.name ?? req.stationId}
                        </span>
                        <span className="text-xs text-gray-500">
                          {req.items
                            .map((i) => `${i.type === 'water' ? '水' : '能量胶'}×${i.quantity}`)
                            .join(' + ')}
                        </span>
                        <span className={cn('text-xs font-medium', statusColor[req.status])}>
                          {statusLabel[req.status]}
                        </span>
                      </div>
                      {approvalRole && (
                        <div className="flex gap-2">
                          <button
                            onClick={() => approveRequest(req.id, approvalRole)}
                            className="flex items-center gap-1 rounded-md border border-green-500/30 bg-green-500/10 px-3 py-1.5 text-xs text-green-400 transition-all hover:bg-green-500/20"
                          >
                            <Check size={14} />
                            审批通过
                          </button>
                          <button
                            onClick={() => rejectRequest(req.id, approvalRole)}
                            className="flex items-center gap-1 rounded-md border border-red-500/30 bg-red-500/10 px-3 py-1.5 text-xs text-red-400 transition-all hover:bg-red-500/20"
                          >
                            <X size={14} />
                            驳回
                          </button>
                        </div>
                      )}
                    </div>
                    <ApprovalFlow nodes={getApprovalNodes(req)} />
                  </div>
                );
              })}
            </div>
          </div>

          <div className="flex justify-end">
            <button
              onClick={() => setShowCreateModal(true)}
              className="flex items-center gap-2 rounded-lg bg-gradient-to-r from-blue-600 to-blue-500 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-blue-500/25 transition-all hover:from-blue-500 hover:to-blue-400"
            >
              <Plus size={18} />
              创建补货申请
            </button>
          </div>
        </div>

        <StatusBar />
      </div>

      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setShowCreateModal(false)}
          />
          <div className="relative w-full max-w-md rounded-xl border border-blue-500/20 bg-[#0A1628]/95 p-6 backdrop-blur-2xl">
            <h3 className="mb-4 text-lg font-bold text-white">创建补货申请</h3>
            <div className="space-y-4">
              <div>
                <label className="mb-1.5 block text-xs text-gray-400">补给站</label>
                <select
                  value={selectedStationId}
                  onChange={(e) => setSelectedStationId(e.target.value)}
                  className="w-full rounded-md border border-blue-500/20 bg-[#0A1628] px-3 py-2 text-sm text-white outline-none focus:border-blue-500/40"
                >
                  <option value="">选择补给站</option>
                  {supplyStations.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1.5 block text-xs text-gray-400">饮用水数量</label>
                <input
                  type="number"
                  value={newWaterQty}
                  onChange={(e) => setNewWaterQty(Number(e.target.value))}
                  className="w-full rounded-md border border-blue-500/20 bg-[#0A1628] px-3 py-2 text-sm text-white outline-none focus:border-blue-500/40"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs text-gray-400">能量胶数量</label>
                <input
                  type="number"
                  value={newGelQty}
                  onChange={(e) => setNewGelQty(Number(e.target.value))}
                  className="w-full rounded-md border border-blue-500/20 bg-[#0A1628] px-3 py-2 text-sm text-white outline-none focus:border-blue-500/40"
                />
              </div>
            </div>
            <div className="mt-6 flex gap-3">
              <button
                onClick={() => setShowCreateModal(false)}
                className="flex-1 rounded-lg border border-gray-600/30 bg-gray-500/10 py-2.5 text-sm text-gray-300 hover:bg-gray-500/20"
              >
                取消
              </button>
              <button
                onClick={handleCreate}
                disabled={!selectedStationId}
                className="flex-1 rounded-lg bg-blue-600 py-2.5 text-sm font-semibold text-white hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-40"
              >
                提交申请
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
