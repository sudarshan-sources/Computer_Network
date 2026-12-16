import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { VLANS } from '../config/network';
import { computeAllocation } from '../simulation/allocator';
import { useSimulationStore } from '../store/useSimulationStore';
import { ProvenanceBadge } from '../components/Badge';

export function ScenarioComparisonPage() {
  const { loadMode } = useSimulationStore();
  const snapA = computeAllocation('A', loadMode);
  const snapB = computeAllocation('B', loadMode);

  const chartData = VLANS.map((v) => ({
    name: v.name,
    'Scenario A (No QoS)': snapA.groups[v.group].delivered,
    'Scenario B (QoS)': snapB.groups[v.group].delivered,
  }));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold text-[#EDF5F0]">
            Scenario Comparison
          </h2>
          <p className="text-sm text-[#9AB8A8]">
            Side-by-side comparison under identical{' '}
            <span className="font-semibold text-[#EDF5F0]">{loadMode}</span>{' '}
            demand (100-unit capacity).
          </p>
        </div>
        <ProvenanceBadge type="Simulated" />
      </div>

      <div className="rounded-3xl border border-[#7CE7A8]/15 bg-[#0D241B]/75 p-5">
        <h3 className="mb-3 text-sm font-semibold text-[#EDF5F0]">
          Delivered Share by Group (Simulated Units)
        </h3>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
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
              <Legend />
              <Bar dataKey="Scenario A (No QoS)" fill="#FBBF24" radius={[6, 6, 0, 0]} />
              <Bar dataKey="Scenario B (QoS)" fill="#7CE7A8" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="overflow-x-auto rounded-3xl border border-[#7CE7A8]/15 bg-[#0D241B]/75 p-5">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-[#7CE7A8]/15 text-[#9AB8A8]">
            <tr>
              <th className="py-2 pr-4">Group</th>
              <th className="py-2 pr-4">Demand</th>
              <th className="py-2 pr-4">Scenario A Delivered</th>
              <th className="py-2 pr-4">Scenario B Delivered</th>
              <th className="py-2">Difference (B − A)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#7CE7A8]/10">
            {VLANS.map((v) => {
              const a = snapA.groups[v.group];
              const b = snapB.groups[v.group];
              const diff = Number((b.delivered - a.delivered).toFixed(2));
              return (
                <tr key={v.id}>
                  <td className="py-2.5 pr-4 font-medium text-[#EDF5F0]">
                    {v.name} (VLAN {v.id})
                  </td>
                  <td className="py-2.5 pr-4 font-mono">{a.demand}</td>
                  <td className="py-2.5 pr-4 font-mono text-amber-300">
                    {a.delivered}
                  </td>
                  <td className="py-2.5 pr-4 font-mono text-[#7CE7A8]">
                    {b.delivered}
                  </td>
                  <td
                    className={`py-2.5 font-mono font-semibold ${
                      diff > 0
                        ? 'text-[#7CE7A8]'
                        : diff < 0
                          ? 'text-amber-300'
                          : 'text-[#9AB8A8]'
                    }`}
                  >
                    {diff > 0 ? `+${diff}` : diff}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
