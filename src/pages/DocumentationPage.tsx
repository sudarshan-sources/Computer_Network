import { RECORDED_PING_TESTS, VLANS } from '../config/network';
import { ProvenanceBadge } from '../components/Badge';

export function DocumentationPage() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-[#EDF5F0]">
          Project Documentation
        </h2>
        <p className="text-sm text-[#9AB8A8]">
          Smart Bandwidth Allocation System for College Wi-Fi Networks
        </p>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <section className="rounded-3xl border border-[#7CE7A8]/15 bg-[#0D241B]/75 p-5">
          <h3 className="text-sm font-semibold text-[#7CE7A8]">
            Overview & Problem Statement
          </h3>
          <p className="mt-2 text-xs leading-relaxed text-[#EDF5F0]">
            Faculty, students, and guests share one campus network. Under heavy
            use, congestion delays important academic traffic. This project uses
            VLAN segmentation, router-on-a-stick inter-VLAN routing, and QoS
            egress prioritization to organize and prioritize traffic.
          </p>
        </section>

        <section className="rounded-3xl border border-[#7CE7A8]/15 bg-[#0D241B]/75 p-5">
          <h3 className="text-sm font-semibold text-[#7CE7A8]">
            Architecture & Methodology
          </h3>
          <p className="mt-2 text-xs leading-relaxed text-[#EDF5F0]">
            A Cisco 2960 switch segments 8 clients into VLAN 10 (Faculty), VLAN
            20 (Students), and VLAN 30 (Guests). A Cisco 2911 router connects
            via 802.1Q trunk on G0/0 with subinterfaces G0/0.10, G0/0.20, and
            G0/0.30, and forwards to the campus server (192.168.100.2) on G0/1.
            QoS does not increase total capacity; it changes how congested
            capacity is shared.
          </p>
        </section>
      </div>

      {/* IP Table */}
      <section className="overflow-x-auto rounded-3xl border border-[#7CE7A8]/15 bg-[#0D241B]/75 p-5">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-sm font-semibold text-[#EDF5F0]">
            IP Addressing Table
          </h3>
          <ProvenanceBadge type="Configured" />
        </div>
        <table className="w-full text-left text-xs">
          <thead className="border-b border-[#7CE7A8]/15 text-[#9AB8A8]">
            <tr>
              <th className="py-2 pr-4">Group</th>
              <th className="py-2 pr-4">VLAN</th>
              <th className="py-2 pr-4">Network</th>
              <th className="py-2 pr-4">Gateway</th>
              <th className="py-2">QoS Guarantee (Congested)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#7CE7A8]/10">
            {VLANS.map((v) => (
              <tr key={v.id}>
                <td className="py-2 pr-4 font-medium text-[#EDF5F0]">
                  {v.name}
                </td>
                <td className="py-2 pr-4 font-mono">VLAN {v.id}</td>
                <td className="py-2 pr-4 font-mono text-[#7CE7A8]">
                  {v.subnet}
                </td>
                <td className="py-2 pr-4 font-mono">{v.gateway}</td>
                <td className="py-2 font-mono">{v.qosGuaranteePct}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      {/* Recorded Packet Tracer Ping Results */}
      <section className="rounded-3xl border border-[#7CE7A8]/15 bg-[#0D241B]/75 p-5">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-sm font-semibold text-[#EDF5F0]">
            Recorded Cisco Packet Tracer Ping Results
          </h3>
          <ProvenanceBadge type="Configured" />
        </div>
        <div className="space-y-2">
          {RECORDED_PING_TESTS.map((t) => (
            <div
              key={t.id}
              className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#7CE7A8]/10 bg-[#06140F]/70 px-4 py-2.5 text-xs"
            >
              <div>
                <span className="font-mono text-[#EDF5F0]">{t.source}</span>
                <span className="mx-2 text-[#9AB8A8]">→</span>
                <span className="font-mono text-[#EDF5F0]">
                  {t.destination}
                </span>
                <div className="mt-0.5 text-[11px] text-[#9AB8A8]">{t.note}</div>
              </div>
              <span className="rounded-full bg-[#7CE7A8]/15 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[#7CE7A8]">
                {t.result}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* Limitations & Future Enhancements */}
      <section className="rounded-3xl border border-[#7CE7A8]/15 bg-[#0D241B]/75 p-5">
        <h3 className="text-sm font-semibold text-[#7CE7A8]">
          Limitations & Future Enhancements
        </h3>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-xs text-[#EDF5F0]">
          <li>
            No guest access restrictions (ACLs) are currently configured;
            inter-VLAN reachability is open.
          </li>
          <li>
            Future enhancements: full wireless coverage, usage reports,
            authentication, guest restrictions, real-time monitoring, dynamic
            allocation, and central administration.
          </li>
        </ul>
      </section>
    </div>
  );
}
