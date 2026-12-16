import {
  Activity,
  Cpu,
  Layers,
  Monitor,
  ShieldCheck,
  Wifi,
} from 'lucide-react';
import { NETWORK_TOTALS } from '../config/network';
import { useSimulationStore } from '../store/useSimulationStore';
import { ProvenanceBadge } from '../components/Badge';
import { TopologyCanvas } from '../components/topology/TopologyCanvas';

export function OverviewPage() {
  const { scenario, snapshot, sentPackets, setActivePage } =
    useSimulationStore();

  const cards = [
    {
      label: 'Total Devices',
      value: NETWORK_TOTALS.totalDevices,
      sub: '1 Router • 1 Switch • 1 Server • 8 PCs',
      icon: Cpu,
      provenance: 'Configured' as const,
    },
    {
      label: 'Active VLANs',
      value: NETWORK_TOTALS.vlans,
      sub: 'VLAN 10, VLAN 20, VLAN 30',
      icon: Layers,
      provenance: 'Configured' as const,
    },
    {
      label: 'Connected Clients',
      value: NETWORK_TOTALS.clients,
      sub: '2 Faculty • 4 Students • 2 Guests',
      icon: Monitor,
      provenance: 'Configured' as const,
    },
    {
      label: 'Network Status',
      value: snapshot.isCongested ? 'Congested' : 'Normal',
      sub: `${snapshot.totalDemand} / ${snapshot.capacity} simulated units`,
      icon: Wifi,
      provenance: 'Simulated' as const,
    },
    {
      label: 'QoS Status',
      value: scenario === 'B' ? 'Active (40/40/20)' : 'Disabled',
      sub: scenario === 'B' ? 'Router G0/1 egress policy' : 'Best-effort forwarding',
      icon: ShieldCheck,
      provenance: 'Simulated' as const,
    },
    {
      label: 'Active Transfers',
      value: sentPackets,
      sub: `${snapshot.totalDelivered} delivered • ${snapshot.totalDropped} dropped/cycle`,
      icon: Activity,
      provenance: 'Simulated' as const,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold text-[#EDF5F0]">
            Campus Network Overview
          </h2>
          <p className="text-sm text-[#9AB8A8]">
            VLAN-segmented campus topology with simulated QoS bandwidth
            allocation on Router G0/1 egress.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setActivePage('topology')}
          className="rounded-full border border-[#7CE7A8]/35 bg-[#7CE7A8]/15 px-4 py-2 text-xs font-semibold text-[#7CE7A8] hover:bg-[#7CE7A8]/25"
        >
          Open Full 3D Topology
        </button>
      </div>

      {/* Clear Scenario A vs B Difference Banner */}
      <div className="grid gap-3 rounded-2xl border border-[#7CE7A8]/25 bg-[#0D241B]/90 p-4 sm:grid-cols-2">
        <div
          className={`rounded-xl border p-3 transition-all ${
            scenario === 'A'
              ? 'border-amber-400/50 bg-amber-400/10'
              : 'border-[#7CE7A8]/10 bg-[#06140F]/50 opacity-70'
          }`}
        >
          <div className="flex items-center justify-between text-xs font-semibold">
            <span className="text-amber-300">Scenario A — Without QoS</span>
            <span className="font-mono text-[#9AB8A8]">Best-Effort</span>
          </div>
          <div className="mt-1.5 font-mono text-xs text-[#EDF5F0]">
            Faculty: <strong>25</strong> • Students: <strong>45</strong> • Guests:{' '}
            <strong>30</strong>
          </div>
        </div>

        <div
          className={`rounded-xl border p-3 transition-all ${
            scenario === 'B'
              ? 'border-[#7CE7A8]/60 bg-[#7CE7A8]/10'
              : 'border-[#7CE7A8]/10 bg-[#06140F]/50 opacity-70'
          }`}
        >
          <div className="flex items-center justify-between text-xs font-semibold">
            <span className="text-[#7CE7A8]">Scenario B — With QoS</span>
            <span className="font-mono text-[#7CE7A8]">+15 Faculty</span>
          </div>
          <div className="mt-1.5 font-mono text-xs text-[#EDF5F0]">
            Faculty: <strong>40</strong> • Students: <strong>40</strong> • Guests:{' '}
            <strong>20</strong>
          </div>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <div
              key={c.label}
              className="rounded-2xl border border-[#7CE7A8]/15 bg-[#0D241B]/75 p-4 shadow-lg backdrop-blur-md"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[#9AB8A8]">
                  {c.label}
                </span>
                <ProvenanceBadge type={c.provenance} />
              </div>
              <div className="mt-2 flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#7CE7A8]/10 text-[#7CE7A8]">
                  <Icon className="h-5 w-5" />
                </div>
                <div>
                  <div className="text-2xl font-bold text-[#EDF5F0]">
                    {c.value}
                  </div>
                  <div className="text-xs text-[#9AB8A8]">{c.sub}</div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div>
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-sm font-semibold text-[#EDF5F0]">
            3D Topology Preview
          </h3>
          <ProvenanceBadge type="Simulated" />
        </div>
        <TopologyCanvas compact />
      </div>
    </div>
  );
}
