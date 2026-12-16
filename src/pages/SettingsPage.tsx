import { useSimulationStore } from '../store/useSimulationStore';

export function SettingsPage() {
  const {
    speed,
    setSpeed,
    loadMode,
    setLoadMode,
    packetDensity,
    setPacketDensity,
    reducedMotion,
    setReducedMotion,
    showLabels,
    setShowLabels,
    resetSimulation,
  } = useSimulationStore();

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-[#EDF5F0]">Settings</h2>
        <p className="text-sm text-[#9AB8A8]">
          Configure simulation playback, traffic load, and 3D scene preferences.
        </p>
      </div>

      <div className="max-w-2xl space-y-4 rounded-3xl border border-[#7CE7A8]/15 bg-[#0D241B]/75 p-6">
        {/* Traffic Load */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#7CE7A8]/10 pb-4">
          <div>
            <div className="text-sm font-medium text-[#EDF5F0]">
              Traffic Load
            </div>
            <div className="text-xs text-[#9AB8A8]">
              Light (75 units) delivers all demand; Congested (200 units)
              triggers QoS vs Best-Effort.
            </div>
          </div>
          <div className="flex rounded-full border border-[#7CE7A8]/25 bg-[#06140F] p-1">
            <button
              type="button"
              onClick={() => setLoadMode('light')}
              className={`rounded-full px-3 py-1 text-xs font-medium ${
                loadMode === 'light'
                  ? 'bg-[#7CE7A8]/20 text-[#7CE7A8]'
                  : 'text-[#9AB8A8]'
              }`}
            >
              Light
            </button>
            <button
              type="button"
              onClick={() => setLoadMode('congested')}
              className={`rounded-full px-3 py-1 text-xs font-medium ${
                loadMode === 'congested'
                  ? 'bg-amber-400/20 text-amber-300'
                  : 'text-[#9AB8A8]'
              }`}
            >
              Congested
            </button>
          </div>
        </div>

        {/* Animation Speed */}
        <div className="flex items-center justify-between gap-4 border-b border-[#7CE7A8]/10 pb-4">
          <div>
            <div className="text-sm font-medium text-[#EDF5F0]">
              Animation Speed ({speed.toFixed(1)}x)
            </div>
            <div className="text-xs text-[#9AB8A8]">
              Controls packet travel speed along cables.
            </div>
          </div>
          <input
            type="range"
            min={0.5}
            max={2.5}
            step={0.25}
            value={speed}
            onChange={(e) => setSpeed(Number(e.target.value))}
            className="accent-[#7CE7A8]"
          />
        </div>

        {/* Packet Density */}
        <div className="flex items-center justify-between gap-4 border-b border-[#7CE7A8]/10 pb-4">
          <div>
            <div className="text-sm font-medium text-[#EDF5F0]">
              Packet Density ({Math.round(packetDensity * 100)}%)
            </div>
            <div className="text-xs text-[#9AB8A8]">
              Number of active pooled packets in the 3D scene.
            </div>
          </div>
          <input
            type="range"
            min={0.5}
            max={1.5}
            step={0.25}
            value={packetDensity}
            onChange={(e) => setPacketDensity(Number(e.target.value))}
            className="accent-[#7CE7A8]"
          />
        </div>

        {/* Reduced Motion */}
        <label className="flex cursor-pointer items-center justify-between border-b border-[#7CE7A8]/10 pb-4">
          <div>
            <div className="text-sm font-medium text-[#EDF5F0]">
              Reduced Motion
            </div>
            <div className="text-xs text-[#9AB8A8]">
              Slows packet motion for accessibility.
            </div>
          </div>
          <input
            type="checkbox"
            checked={reducedMotion}
            onChange={(e) => setReducedMotion(e.target.checked)}
            className="h-4 w-4 accent-[#7CE7A8]"
          />
        </label>

        {/* Label Visibility */}
        <label className="flex cursor-pointer items-center justify-between border-b border-[#7CE7A8]/10 pb-4">
          <div>
            <div className="text-sm font-medium text-[#EDF5F0]">
              3D Label Visibility
            </div>
            <div className="text-xs text-[#9AB8A8]">
              Show persistent device and VLAN labels in 3D.
            </div>
          </div>
          <input
            type="checkbox"
            checked={showLabels}
            onChange={(e) => setShowLabels(e.target.checked)}
            className="h-4 w-4 accent-[#7CE7A8]"
          />
        </label>

        <div className="pt-2">
          <button
            type="button"
            onClick={resetSimulation}
            className="rounded-full border border-[#7CE7A8]/35 bg-[#7CE7A8]/15 px-5 py-2 text-xs font-semibold text-[#7CE7A8] hover:bg-[#7CE7A8]/25"
          >
            Reset Simulation & Counters
          </button>
        </div>
      </div>
    </div>
  );
}
