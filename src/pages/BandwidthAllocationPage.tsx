import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { VLANS } from '../config/network';
import { useSimulationStore } from '../store/useSimulationStore';
import { ProvenanceBadge } from '../components/Badge';

export function BandwidthAllocationPage() {
  const { snapshot, scenario } = useSimulationStore();

  const chartData = VLANS.map((v) => ({
    name: v.name,
    value: snapshot.groups[v.group].delivered,
    guarantee: v.qosGuaranteePct,
    color: v.colorHex,
  }));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold text-[#EDF5F0]">
            Bandwidth Allocation
          </h2>
          <p className="text-sm text-[#9AB8A8]">
            Router G0/1 egress capacity is 100 simulated units. QoS redistributes
            congested capacity without increasing total link capacity.
          </p>
        </div>
        <ProvenanceBadge type="Simulated" />
      </div>

      <div className="rounded-2xl border border-[#7CE7A8]/25 bg-[#0D241B]/90 px-4 py-3 text-xs text-[#EDF5F0]">
        <span className="font-semibold text-[#7CE7A8]">Note:</span> These are
        proposed minimum guarantees during congestion, not strict maximum
        limits.
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Donut Chart */}
        <div className="rounded-3xl border border-[#7CE7A8]/15 bg-[#0D241B]/75 p-5">
          <div className="mb-2 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-[#EDF5F0]">
              Delivered Share (Scenario {scenario})
            </h3>
            <span className="font-mono text-xs text-[#9AB8A8]">
              {snapshot.totalDelivered} / {snapshot.capacity} units
            </span>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={chartData}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={62}
                  outerRadius={95}
                  paddingAngle={4}
                  isAnimationActive={true}
                >
                  {chartData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#06140F',
                    borderColor: 'rgba(124,231,168,0.25)',
                    borderRadius: '12px',
                    color: '#EDF5F0',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Group Cards & Progress Bars */}
        <div className="space-y-4">
          {VLANS.map((v) => {
            const grp = snapshot.groups[v.group];
            return (
              <div
                key={v.id}
                className="rounded-2xl border border-[#7CE7A8]/15 bg-[#0D241B]/75 p-4"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span
                      className="h-3 w-3 rounded-full"
                      style={{ backgroundColor: v.colorHex }}
                    />
                    <span className="font-semibold text-[#EDF5F0]">
                      {v.name} (VLAN {v.id})
                    </span>
                  </div>
                  <span className="font-mono text-xs text-[#9AB8A8]">
                    Guarantee: {v.qosGuaranteePct}%
                  </span>
                </div>

                <div className="mt-3 flex items-baseline justify-between text-xs">
                  <span className="text-[#9AB8A8]">
                    Delivered:{' '}
                    <strong className="font-mono text-sm text-[#EDF5F0]">
                      {grp.delivered}
                    </strong>{' '}
                    / {grp.demand} demanded
                  </span>
                  <span className="font-mono text-red-300">
                    Dropped: {grp.dropped}
                  </span>
                </div>

                <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-[#06140F]">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${Math.min(100, grp.delivered)}%`,
                      backgroundColor: v.colorHex,
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
