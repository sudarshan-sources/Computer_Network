import { DEVICES, VLANS } from '../config/network';
import { useSimulationStore } from '../store/useSimulationStore';
import { ProvenanceBadge } from '../components/Badge';

export function VlanManagementPage() {
  const { highlightedVlanId, highlightVlan, setActivePage } =
    useSimulationStore();

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold text-[#EDF5F0]">
            VLAN Management
          </h2>
          <p className="text-sm text-[#9AB8A8]">
            Read-only Packet Tracer VLAN segmentation. Select a VLAN to
            highlight it in the 3D topology.
          </p>
        </div>
        <ProvenanceBadge type="Configured" />
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        {VLANS.map((vlan) => {
          const clients = DEVICES.filter(
            (d) => d.kind === 'client' && d.vlanId === vlan.id,
          );
          const isSelected = highlightedVlanId === vlan.id;

          return (
            <div
              key={vlan.id}
              onClick={() => highlightVlan(isSelected ? null : vlan.id)}
              className={`cursor-pointer rounded-3xl border p-5 transition-all ${
                isSelected
                  ? 'border-[#7CE7A8] bg-[#0D241B] shadow-[0_0_24px_rgba(124,231,168,0.18)]'
                  : 'border-[#7CE7A8]/15 bg-[#0D241B]/70 hover:border-[#7CE7A8]/40'
              }`}
            >
              <div className="flex items-center justify-between">
                <span
                  className="rounded-full px-3 py-1 text-xs font-semibold"
                  style={{
                    backgroundColor: `${vlan.colorHex}20`,
                    color: vlan.colorHex,
                  }}
                >
                  {vlan.badgeText}
                </span>
                <span className="text-xs text-[#9AB8A8]">Read-only</span>
              </div>

              <h3 className="mt-3 text-lg font-semibold text-[#EDF5F0]">
                {vlan.name}
              </h3>

              <dl className="mt-4 space-y-2 text-xs">
                <div className="flex justify-between">
                  <dt className="text-[#9AB8A8]">Subnet</dt>
                  <dd className="font-mono text-[#EDF5F0]">{vlan.subnet}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-[#9AB8A8]">Default Gateway</dt>
                  <dd className="font-mono text-[#7CE7A8]">{vlan.gateway}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-[#9AB8A8]">Router Subinterface</dt>
                  <dd className="font-mono text-[#EDF5F0]">
                    {vlan.subinterface}
                  </dd>
                </div>
              </dl>

              <div className="mt-4 border-t border-[#7CE7A8]/10 pt-3">
                <div className="mb-2 text-xs font-medium text-[#9AB8A8]">
                  Assigned Clients ({clients.length})
                </div>
                <div className="space-y-1.5">
                  {clients.map((c) => (
                    <div
                      key={c.id}
                      className="flex items-center justify-between rounded-xl bg-[#06140F]/70 px-3 py-1.5 text-xs"
                    >
                      <span className="text-[#EDF5F0]">{c.name}</span>
                      <span className="font-mono text-[#9AB8A8]">{c.ip}</span>
                    </div>
                  ))}
                </div>
              </div>

              {isSelected && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setActivePage('topology');
                  }}
                  className="mt-4 w-full rounded-full bg-[#7CE7A8]/15 py-2 text-xs font-semibold text-[#7CE7A8] hover:bg-[#7CE7A8]/25"
                >
                  View Highlighted in 3D →
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
