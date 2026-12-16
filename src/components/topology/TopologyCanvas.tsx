import { Component, type ReactNode, useEffect, useState } from 'react';
import {
  Pause,
  Play,
  RotateCcw,
  RotateCw,
  X,
  Gauge,
} from 'lucide-react';
import { DEVICES, PROPOSED_ACCESS_POINTS } from '../../config/network';
import { useSimulationStore } from '../../store/useSimulationStore';
import { ProvenanceBadge } from '../Badge';
import { Topology2DFallback } from './Topology2DFallback';
import { TopologyScene3D } from './TopologyScene3D';

class WebGLErrorBoundary extends Component<
  { children: ReactNode; fallback: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

function hasWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    return !!(
      window.WebGLRenderingContext &&
      (canvas.getContext('webgl') || canvas.getContext('experimental-webgl'))
    );
  } catch {
    return false;
  }
}

export function TopologyCanvas({ compact = false }: { compact?: boolean }) {
  const [webglOk, setWebglOk] = useState(true);
  const {
    isPlaying,
    togglePlay,
    speed,
    setSpeed,
    resetSimulation,
    triggerCameraReset,
    selectedDeviceId,
    selectDevice,
  } = useSimulationStore();

  useEffect(() => {
    setWebglOk(hasWebGL());
  }, []);

  const selectedDevice = [...DEVICES, ...PROPOSED_ACCESS_POINTS].find(
    (d) => d.id === selectedDeviceId,
  );

  return (
    <div
      className={`relative overflow-hidden rounded-3xl border border-[#7CE7A8]/20 bg-[#0D241B]/60 shadow-2xl ${
        compact ? 'h-[340px]' : 'h-[560px] lg:h-[640px]'
      }`}
    >
      {webglOk ? (
        <WebGLErrorBoundary fallback={<Topology2DFallback />}>
          <TopologyScene3D />
        </WebGLErrorBoundary>
      ) : (
        <Topology2DFallback />
      )}

      {/* Top-left overlay: Controls */}
      <div className="pointer-events-auto absolute left-3 top-3 flex flex-wrap items-center gap-1.5 rounded-full border border-[#7CE7A8]/20 bg-[#06140F]/85 px-2.5 py-1.5 backdrop-blur-md">
        <button
          type="button"
          onClick={togglePlay}
          aria-label={isPlaying ? 'Pause simulation' : 'Play simulation'}
          className="flex items-center gap-1 rounded-full bg-[#7CE7A8]/15 px-2.5 py-1 text-xs font-medium text-[#7CE7A8] hover:bg-[#7CE7A8]/25"
        >
          {isPlaying ? (
            <>
              <Pause className="h-3.5 w-3.5" /> Pause
            </>
          ) : (
            <>
              <Play className="h-3.5 w-3.5" /> Play
            </>
          )}
        </button>

        <button
          type="button"
          onClick={resetSimulation}
          aria-label="Reset simulation"
          className="flex items-center gap-1 rounded-full px-2.5 py-1 text-xs text-[#9AB8A8] hover:bg-[#0D241B] hover:text-[#EDF5F0]"
        >
          <RotateCcw className="h-3.5 w-3.5" /> Reset
        </button>

        <button
          type="button"
          onClick={triggerCameraReset}
          aria-label="Reset 3D camera view"
          className="flex items-center gap-1 rounded-full px-2.5 py-1 text-xs text-[#9AB8A8] hover:bg-[#0D241B] hover:text-[#EDF5F0]"
        >
          <RotateCw className="h-3.5 w-3.5" /> Reset View
        </button>

        <div className="flex items-center gap-1 border-l border-[#7CE7A8]/15 pl-2 text-xs text-[#9AB8A8]">
          <Gauge className="h-3.5 w-3.5 text-[#7CE7A8]" />
          <select
            aria-label="Animation speed"
            value={speed}
            onChange={(e) => setSpeed(Number(e.target.value))}
            className="bg-transparent text-xs font-medium text-[#EDF5F0] focus:outline-none"
          >
            <option value={0.5} className="bg-[#0D241B]">0.5x</option>
            <option value={1} className="bg-[#0D241B]">1.0x</option>
            <option value={1.5} className="bg-[#0D241B]">1.5x</option>
            <option value={2} className="bg-[#0D241B]">2.0x</option>
          </select>
        </div>
      </div>

      {/* Bottom-left overlay: Packet Legend */}
      <div className="pointer-events-none absolute bottom-3 left-3 flex flex-wrap items-center gap-3 rounded-full border border-[#7CE7A8]/15 bg-[#06140F]/85 px-3.5 py-1.5 text-[11px] text-[#EDF5F0] backdrop-blur-md">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-[#7CE7A8]" /> Faculty
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-[#60A5FA]" /> Students
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-[#FBBF24]" /> Guests
        </span>
        <span className="inline-flex items-center gap-1.5 text-red-300">
          <span className="inline-flex h-3.5 w-3.5 items-center justify-center rounded-full bg-red-500/25 text-[9px] font-bold text-red-400">
            ✕
          </span>
          Dropped
        </span>
      </div>

      {/* Right overlay: Selected Device Info */}
      {selectedDevice && !compact && (
        <div className="absolute right-3 top-3 w-72 rounded-2xl border border-[#7CE7A8]/25 bg-[#06140F]/92 p-4 shadow-2xl backdrop-blur-xl">
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="text-sm font-semibold text-[#EDF5F0]">
                {selectedDevice.name}
              </div>
              <div className="mt-0.5 flex items-center gap-2">
                <ProvenanceBadge
                  type={
                    selectedDevice.status === 'Proposed'
                      ? 'Illustrative'
                      : 'Configured'
                  }
                />
                <span className="text-[11px] text-[#9AB8A8]">
                  {selectedDevice.status}
                </span>
              </div>
            </div>
            <button
              type="button"
              aria-label="Close device panel"
              onClick={() => selectDevice(null)}
              className="rounded-lg p-1 text-[#9AB8A8] hover:bg-[#0D241B] hover:text-[#EDF5F0]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <dl className="mt-3 space-y-1.5 text-xs">
            {selectedDevice.model && (
              <div className="flex justify-between">
                <dt className="text-[#9AB8A8]">Model</dt>
                <dd className="font-mono text-[#EDF5F0]">{selectedDevice.model}</dd>
              </div>
            )}
            {selectedDevice.ip && (
              <div className="flex justify-between">
                <dt className="text-[#9AB8A8]">IP Address</dt>
                <dd className="font-mono text-[#7CE7A8]">{selectedDevice.ip}</dd>
              </div>
            )}
            {selectedDevice.gateway && (
              <div className="flex justify-between">
                <dt className="text-[#9AB8A8]">Gateway</dt>
                <dd className="font-mono text-[#EDF5F0]">{selectedDevice.gateway}</dd>
              </div>
            )}
            {selectedDevice.vlanId && (
              <div className="flex justify-between">
                <dt className="text-[#9AB8A8]">VLAN</dt>
                <dd className="font-mono text-[#EDF5F0]">VLAN {selectedDevice.vlanId}</dd>
              </div>
            )}
            <div className="flex justify-between">
              <dt className="text-[#9AB8A8]">Switch Port</dt>
              <dd className="font-mono text-[#9AB8A8]">{selectedDevice.switchPort}</dd>
            </div>
          </dl>
        </div>
      )}
    </div>
  );
}
