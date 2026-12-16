import { DEVICES, UNSPECIFIED_PLACEHOLDERS } from '../config/network';
import { useSimulationStore } from '../store/useSimulationStore';
import { ProvenanceBadge } from '../components/Badge';

export function DeviceInformationPage() {
  const { scenario, snapshot } = useSimulationStore();
  const router = DEVICES.find((d) => d.kind === 'router')!;
  const sw = DEVICES.find((d) => d.kind === 'switch')!;
  const server = DEVICES.find((d) => d.kind === 'server')!;
  const clients = DEVICES.filter((d) => d.kind === 'client');

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold text-[#EDF5F0]">
            Device Information
          </h2>
          <p className="text-sm text-[#9AB8A8]">
            Configured Packet Tracer inventory (11 active devices). Unspecified
            switch ports and policy-map names are marked &ldquo;Not specified&rdquo;.
          </p>
        </div>
        <ProvenanceBadge type="Configured" />
      </div>

      {/* Core Infrastructure */}
      <div className="grid gap-5 lg:grid-cols-3">
        {/* Router */}
        <div className="rounded-3xl border border-[#7CE7A8]/15 bg-[#0D241B]/75 p-5">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-[#EDF5F0]">{router.name}</h3>
            <span className="rounded-full bg-[#7CE7A8]/15 px-2.5 py-0.5 text-[11px] text-[#7CE7A8]">
              {router.model}
            </span>
          </div>
          <div className="mt-3 space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-[#9AB8A8]">QoS Status</span>
              <span className="font-mono text-[#EDF5F0]">
                {scenario === 'B' ? 'Active on G0/1' : 'Disabled (Scenario A)'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#9AB8A8]">Policy-Map</span>
              <span className="font-mono text-[#9AB8A8]">
                {UNSPECIFIED_PLACEHOLDERS.qosPolicyMapName}
              </span>
            </div>
          </div>
          <div className="mt-4 space-y-1.5 border-t border-[#7CE7A8]/10 pt-3 text-xs">
            {router.interfaces?.map((iface) => (
              <div key={iface.name} className="flex justify-between gap-2">
                <span className="font-mono text-[#7CE7A8]">{iface.name}</span>
                <span className="font-mono text-[#EDF5F0]">{iface.ip}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Switch */}
        <div className="rounded-3xl border border-[#7CE7A8]/15 bg-[#0D241B]/75 p-5">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-[#EDF5F0]">{sw.name}</h3>
            <span className="rounded-full bg-[#7CE7A8]/15 px-2.5 py-0.5 text-[11px] text-[#7CE7A8]">
              {sw.model}
            </span>
          </div>
          <dl className="mt-3 space-y-2 text-xs">
            <div className="flex justify-between">
              <dt className="text-[#9AB8A8]">VLANs</dt>
              <dd className="font-mono text-[#EDF5F0]">10, 20, 30</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-[#9AB8A8]">Trunk Port</dt>
              <dd className="font-mono text-[#9AB8A8]">
                {UNSPECIFIED_PLACEHOLDERS.switchTrunkPort}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-[#9AB8A8]">Access Ports</dt>
              <dd className="font-mono text-[#9AB8A8]">
                {UNSPECIFIED_PLACEHOLDERS.switchAccessPortLabel}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-[#9AB8A8]">Trunk Status</dt>
              <dd className="font-mono text-[#7CE7A8]">802.1Q Active</dd>
            </div>
          </dl>
        </div>

        {/* Server */}
        <div className="rounded-3xl border border-[#7CE7A8]/15 bg-[#0D241B]/75 p-5">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-[#EDF5F0]">{server.name}</h3>
            <ProvenanceBadge type="Configured" />
          </div>
          <dl className="mt-3 space-y-2 text-xs">
            <div className="flex justify-between">
              <dt className="text-[#9AB8A8]">IP Address</dt>
              <dd className="font-mono text-[#7CE7A8]">{server.ip}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-[#9AB8A8]">Subnet Mask</dt>
              <dd className="font-mono text-[#EDF5F0]">{server.mask}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-[#9AB8A8]">Default Gateway</dt>
              <dd className="font-mono text-[#EDF5F0]">{server.gateway}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-[#9AB8A8]">Traffic Activity</dt>
              <dd className="font-mono text-sky-300">
                {snapshot.totalDelivered} units/cycle (Simulated)
              </dd>
            </div>
          </dl>
        </div>
      </div>

      {/* Clients Table */}
      <div className="overflow-x-auto rounded-3xl border border-[#7CE7A8]/15 bg-[#0D241B]/75 p-5">
        <h3 className="mb-3 text-sm font-semibold text-[#EDF5F0]">
          Client Workstations (8)
        </h3>
        <table className="w-full text-left text-xs">
          <thead className="border-b border-[#7CE7A8]/15 text-[#9AB8A8]">
            <tr>
              <th className="py-2 pr-4">Name</th>
              <th className="py-2 pr-4">IP Address</th>
              <th className="py-2 pr-4">Gateway</th>
              <th className="py-2 pr-4">VLAN</th>
              <th className="py-2 pr-4">Switch Port</th>
              <th className="py-2">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#7CE7A8]/10">
            {clients.map((c) => (
              <tr key={c.id}>
                <td className="py-2 pr-4 font-medium text-[#EDF5F0]">
                  {c.name}
                </td>
                <td className="py-2 pr-4 font-mono text-[#7CE7A8]">{c.ip}</td>
                <td className="py-2 pr-4 font-mono text-[#EDF5F0]">
                  {c.gateway}
                </td>
                <td className="py-2 pr-4 font-mono">VLAN {c.vlanId}</td>
                <td className="py-2 pr-4 font-mono text-[#9AB8A8]">
                  {c.switchPort}
                </td>
                <td className="py-2">
                  <span className="rounded-full bg-[#7CE7A8]/15 px-2 py-0.5 text-[10px] text-[#7CE7A8]">
                    {c.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
