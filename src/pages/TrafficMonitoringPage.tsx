import { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { VLANS } from '../config/network';
import { useSimulationStore } from '../store/useSimulationStore';
import { ProvenanceBadge } from '../components/Badge';

export function TrafficMonitoringPage() {
  const {
    snapshot,
    sentPackets,
    deliveredPackets,
    droppedPackets,
    logs,
    scenario,
  } = useSimulationStore();

  const [vlanFilter, setVlanFilter] = useState<'ALL' | '10' | '20' | '30'>('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'Delivered' | 'Dropped'>('ALL');

  const filteredLogs = useMemo(() => {
    return logs.filter((l) => {
      if (vlanFilter !== 'ALL' && String(l.vlanId) !== vlanFilter) return false;
      if (statusFilter !== 'ALL' && l.status !== statusFilter) return false;
      return true;
    });
  }, [logs, vlanFilter, statusFilter]);

  const vlanChartData = VLANS.map((v) => ({
    name: `${v.name} (${v.id})`,
    Delivered: snapshot.groups[v.group].delivered,
    Dropped: snapshot.groups[v.group].dropped,
  }));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold text-[#EDF5F0]">
            Traffic Monitoring
          </h2>
          <p className="text-sm text-[#9AB8A8]">
            Simulated traffic relative to Campus Server (192.168.100.2) in
            simulated units.
          </p>
        </div>
        <ProvenanceBadge type="Simulated" />
      </div>

      {/* Counters */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {[
          { label: 'Incoming to Server', value: `${snapshot.totalDelivered} units` },
          { label: 'Outgoing / Egress Demand', value: `${snapshot.totalDemand} units` },
          { label: 'Sent Packets', value: sentPackets },
          { label: 'Successful Packets', value: deliveredPackets },
          { label: 'Failed / Dropped', value: droppedPackets },
        ].map((item) => (
          <div
            key={item.label}
            className="rounded-2xl border border-[#7CE7A8]/15 bg-[#0D241B]/75 p-4"
          >
            <div className="text-xs text-[#9AB8A8]">{item.label}</div>
            <div className="mt-1 font-mono text-xl font-bold text-[#EDF5F0]">
              {item.value}
            </div>
          </div>
        ))}
      </div>

      {/* Traffic by VLAN Chart */}
      <div className="rounded-3xl border border-[#7CE7A8]/15 bg-[#0D241B]/75 p-5">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-sm font-semibold text-[#EDF5F0]">
            Traffic by VLAN & QoS Class (Scenario {scenario})
          </h3>
          <span className="text-xs text-[#9AB8A8]">Simulated units</span>
        </div>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={vlanChartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(124,231,168,0.1)" />
              <XAxis dataKey="name" stroke="#9AB8A8" fontSize={12} />
              <YAxis stroke="#9AB8A8" fontSize={12} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#06140F',
                  borderColor: 'rgba(124,231,168,0.25)',
                  borderRadius: '12px',
                  color: '#EDF5F0',
                }}
              />
              <Bar dataKey="Delivered" fill="#7CE7A8" radius={[6, 6, 0, 0]} />
              <Bar dataKey="Dropped" fill="#EF4444" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Filterable Log */}
      <div className="rounded-3xl border border-[#7CE7A8]/15 bg-[#0D241B]/75 p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-sm font-semibold text-[#EDF5F0]">
            Live Packet Event Log
          </h3>
          <div className="flex flex-wrap gap-2">
            <select
              aria-label="Filter by VLAN"
              value={vlanFilter}
              onChange={(e) =>
                setVlanFilter(e.target.value as 'ALL' | '10' | '20' | '30')
              }
              className="rounded-full border border-[#7CE7A8]/25 bg-[#06140F] px-3 py-1 text-xs text-[#EDF5F0]"
            >
              <option value="ALL">All VLANs</option>
              <option value="10">VLAN 10 (Faculty)</option>
              <option value="20">VLAN 20 (Students)</option>
              <option value="30">VLAN 30 (Guests)</option>
            </select>
            <select
              aria-label="Filter by status"
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(
                  e.target.value as 'ALL' | 'Delivered' | 'Dropped',
                )
              }
              className="rounded-full border border-[#7CE7A8]/25 bg-[#06140F] px-3 py-1 text-xs text-[#EDF5F0]"
            >
              <option value="ALL">All Statuses</option>
              <option value="Delivered">Delivered</option>
              <option value="Dropped">Dropped</option>
            </select>
          </div>
        </div>

        <div className="max-h-72 overflow-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#7CE7A8]/15 text-[#9AB8A8]">
              <tr>
                <th className="py-2 pr-3">Time</th>
                <th className="py-2 pr-3">Source</th>
                <th className="py-2 pr-3">Destination</th>
                <th className="py-2 pr-3">VLAN</th>
                <th className="py-2 pr-3">Category</th>
                <th className="py-2">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#7CE7A8]/10">
              {filteredLogs.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-6 text-center text-[#9AB8A8]">
                    Waiting for packet events...
                  </td>
                </tr>
              ) : (
                filteredLogs.map((l) => (
                  <tr key={l.id}>
                    <td className="py-2 pr-3 font-mono text-[#9AB8A8]">
                      {l.timestamp}
                    </td>
                    <td className="py-2 pr-3 font-mono text-[#EDF5F0]">
                      {l.sourceIp}
                    </td>
                    <td className="py-2 pr-3 font-mono text-[#9AB8A8]">
                      {l.destinationIp}
                    </td>
                    <td className="py-2 pr-3 font-mono">VLAN {l.vlanId}</td>
                    <td className="py-2 pr-3 text-[#9AB8A8]">{l.category}</td>
                    <td className="py-2">
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                          l.status === 'Delivered'
                            ? 'bg-[#7CE7A8]/15 text-[#7CE7A8]'
                            : 'bg-red-500/20 text-red-300'
                        }`}
                      >
                        {l.status}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
