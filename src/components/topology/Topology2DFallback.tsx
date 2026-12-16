import { DEVICES, VLANS } from '../../config/network';
import { useSimulationStore } from '../../store/useSimulationStore';

export function Topology2DFallback() {
  const { selectDevice, selectedDeviceId, highlightedVlanId } =
    useSimulationStore();

  const router = DEVICES.find((d) => d.id === 'router-1')!;
  const sw = DEVICES.find((d) => d.id === 'switch-1')!;
  const server = DEVICES.find((d) => d.id === 'server-1')!;
  const clients = DEVICES.filter((d) => d.kind === 'client');

  // Map 3D X/Z to 2D SVG coordinates
  const toSvg = (pos: [number, number, number]): [number, number] => [
    400 + pos[0] * 55,
    250 + pos[2] * 45,
  ];

  const [rx, ry] = toSvg(router.position3D);
  const [sx, sy] = toSvg(sw.position3D);
  const [svx, svy] = toSvg(server.position3D);

  return (
    <div className="relative h-full w-full overflow-hidden rounded-2xl border border-[#7CE7A8]/20 bg-[#06140F] p-4">
      <div className="mb-2 flex items-center justify-between text-xs text-[#9AB8A8]">
        <span>2D Topology Fallback (WebGL unavailable or disabled)</span>
        <span className="font-mono">11 Devices • 3 VLANs</span>
      </div>
      <svg viewBox="0 0 800 460" className="h-[calc(100%-24px)] w-full">
        {/* VLAN Pill Containers */}
        {VLANS.map((vlan) => {
          const isHighlighted = highlightedVlanId === vlan.id;
          const box =
            vlan.id === 10
              ? { x: 40, y: 175, w: 200, h: 110 }
              : vlan.id === 20
                ? { x: 220, y: 345, w: 360, h: 100 }
                : { x: 560, y: 175, w: 200, h: 110 };

          return (
            <g key={vlan.id}>
              <rect
                x={box.x}
                y={box.y}
                width={box.w}
                height={box.h}
                rx={32}
                fill="#0D241B"
                fillOpacity={0.7}
                stroke={vlan.colorHex}
                strokeWidth={isHighlighted ? 2.5 : 1.2}
                strokeOpacity={isHighlighted ? 0.95 : 0.45}
              />
              <text
                x={box.x + box.w / 2}
                y={box.y + 20}
                textAnchor="middle"
                fill={vlan.colorHex}
                fontSize="11"
                fontWeight="600"
              >
                {vlan.label}
              </text>
            </g>
          );
        })}

        {/* Links */}
        <line x1={svx} y1={svy} x2={rx} y2={ry} stroke="#7CE7A8" strokeWidth="2" strokeOpacity="0.6" />
        <line x1={rx} y1={ry} x2={sx} y2={sy} stroke="#7CE7A8" strokeWidth="2.5" strokeOpacity="0.7" />
        {clients.map((c) => {
          const [cx, cy] = toSvg(c.position3D);
          return (
            <line
              key={`link-${c.id}`}
              x1={cx}
              y1={cy}
              x2={sx}
              y2={sy}
              stroke="#9AB8A8"
              strokeWidth="1.2"
              strokeOpacity="0.45"
            />
          );
        })}

        {/* Core & Client Nodes */}
        {DEVICES.map((d) => {
          const [x, y] = toSvg(d.position3D);
          const selected = selectedDeviceId === d.id;
          return (
            <g
              key={d.id}
              onClick={() => selectDevice(d.id)}
              className="cursor-pointer"
            >
              <circle
                cx={x}
                cy={y}
                r={d.kind === 'client' ? 12 : 16}
                fill="#0D241B"
                stroke={selected ? '#7CE7A8' : '#9AB8A8'}
                strokeWidth={selected ? 2.5 : 1.5}
              />
              <text
                x={x}
                y={y + 28}
                textAnchor="middle"
                fill="#EDF5F0"
                fontSize="10"
              >
                {d.name}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
