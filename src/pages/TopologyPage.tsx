import { ProvenanceBadge } from '../components/Badge';
import { TopologyCanvas } from '../components/topology/TopologyCanvas';

export function TopologyPage() {
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-xl font-semibold text-[#EDF5F0]">
            3D Network Topology
          </h2>
          <p className="text-sm text-[#9AB8A8]">
            Drag to rotate, scroll to zoom, right-drag to pan. Click any device
            to inspect its configuration.
          </p>
        </div>
        <ProvenanceBadge type="Simulated" />
      </div>

      <TopologyCanvas />
    </div>
  );
}
