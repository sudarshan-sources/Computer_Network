import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { Html, Line, OrbitControls, RoundedBox } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import {
  DEVICES,
  PROPOSED_ACCESS_POINTS,
  VLANS,
} from '../../config/network';
import { useSimulationStore } from '../../store/useSimulationStore';
import type { NetworkDevice, VlanId } from '../../types/network';
import { PacketPool } from './PacketPool';

const DEFAULT_CAMERA_POS: [number, number, number] = [0, 7.2, 8.8];
const DEFAULT_TARGET: [number, number, number] = [0, 0, -0.4];

function VlanPillContainer({
  vlanId,
  label,
  colorHex,
  center,
  width,
  depth,
}: {
  vlanId: VlanId;
  label: string;
  colorHex: string;
  center: [number, number, number];
  width: number;
  depth: number;
}) {
  const { highlightedVlanId, showLabels, highlightVlan } =
    useSimulationStore();
  const isHighlighted = highlightedVlanId === vlanId;

  return (
    <group
      position={center}
      onClick={(e) => {
        e.stopPropagation();
        highlightVlan(isHighlighted ? null : vlanId);
      }}
    >
      {/* Translucent dark green pill body */}
      <RoundedBox args={[width, 0.18, depth]} radius={0.45} smoothness={4}>
        <meshStandardMaterial
          color="#0D241B"
          transparent
          opacity={isHighlighted ? 0.85 : 0.62}
          roughness={0.4}
          metalness={0.2}
        />
      </RoundedBox>

      {/* Light green / VLAN-colored rim */}
      <RoundedBox
        args={[width + 0.08, 0.06, depth + 0.08]}
        radius={0.45}
        smoothness={4}
        position={[0, 0.07, 0]}
      >
        <meshStandardMaterial
          color={colorHex}
          emissive={colorHex}
          emissiveIntensity={isHighlighted ? 0.7 : 0.25}
          transparent
          opacity={isHighlighted ? 0.55 : 0.28}
          wireframe={false}
        />
      </RoundedBox>

      {showLabels && (
        <Html position={[0, 0.25, -depth / 2 - 0.25]} center distanceFactor={11}>
          <div
            className="pointer-events-none whitespace-nowrap rounded-full border px-2.5 py-0.5 text-[10px] font-semibold tracking-wider shadow-lg backdrop-blur-md"
            style={{
              borderColor: `${colorHex}66`,
              backgroundColor: 'rgba(6, 20, 15, 0.88)',
              color: colorHex,
            }}
          >
            {label}
          </div>
        </Html>
      )}
    </group>
  );
}

function DeviceMesh({ device }: { device: NetworkDevice }) {
  const [hovered, setHovered] = useState(false);
  const { selectedDeviceId, selectDevice, showLabels } = useSimulationStore();
  const isSelected = selectedDeviceId === device.id;
  const isProposed = device.status === 'Proposed';

  const baseColor =
    device.kind === 'router'
      ? '#7CE7A8'
      : device.kind === 'switch'
        ? '#34D399'
        : device.kind === 'server'
          ? '#60A5FA'
          : isProposed
            ? '#9AB8A8'
            : '#A7F3D0';

  const emissiveIntensity = isSelected ? 0.75 : hovered ? 0.45 : 0.12;

  return (
    <group
      position={device.position3D}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        setHovered(false);
        document.body.style.cursor = 'auto';
      }}
      onClick={(e) => {
        e.stopPropagation();
        selectDevice(device.id);
      }}
    >
      {device.kind === 'router' && (
        <mesh castShadow>
          <cylinderGeometry args={[0.55, 0.55, 0.36, 20]} />
          <meshStandardMaterial
            color="#0F3526"
            emissive={baseColor}
            emissiveIntensity={emissiveIntensity}
            roughness={0.35}
            metalness={0.4}
          />
        </mesh>
      )}

      {device.kind === 'switch' && (
        <RoundedBox args={[1.35, 0.26, 0.75]} radius={0.06} smoothness={2}>
          <meshStandardMaterial
            color="#0F3526"
            emissive={baseColor}
            emissiveIntensity={emissiveIntensity}
            roughness={0.35}
            metalness={0.45}
          />
        </RoundedBox>
      )}

      {device.kind === 'server' && (
        <RoundedBox args={[0.75, 1.0, 0.75]} radius={0.08} smoothness={2}>
          <meshStandardMaterial
            color="#0E2A38"
            emissive={baseColor}
            emissiveIntensity={emissiveIntensity}
            roughness={0.3}
            metalness={0.5}
          />
        </RoundedBox>
      )}

      {device.kind === 'client' && (
        <group>
          <RoundedBox
            args={[0.52, 0.36, 0.08]}
            radius={0.03}
            position={[0, 0.24, 0]}
          >
            <meshStandardMaterial
              color="#102C21"
              emissive={baseColor}
              emissiveIntensity={emissiveIntensity}
              roughness={0.35}
              metalness={0.35}
            />
          </RoundedBox>
          <mesh position={[0, 0.04, 0]}>
            <boxGeometry args={[0.35, 0.06, 0.26]} />
            <meshStandardMaterial color="#0A1E16" roughness={0.5} />
          </mesh>
        </group>
      )}

      {device.kind === 'ap' && (
        <mesh>
          <cylinderGeometry args={[0.32, 0.36, 0.12, 16]} />
          <meshStandardMaterial
            color="#1E3A2F"
            transparent
            opacity={0.38}
            roughness={0.5}
          />
        </mesh>
      )}

      {/* Selection ring */}
      {isSelected && (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.1, 0]}>
          <ringGeometry args={[0.62, 0.72, 24]} />
          <meshBasicMaterial color="#7CE7A8" />
        </mesh>
      )}

      {/* Hover or persistent label */}
      {(hovered || showLabels) && (
        <Html
          position={[0, device.kind === 'server' ? 0.78 : 0.58, 0]}
          center
          distanceFactor={11}
        >
          <div
            className={`pointer-events-none whitespace-nowrap rounded-lg border px-2 py-0.5 text-[10px] font-medium shadow-md backdrop-blur-md ${
              isProposed
                ? 'border-amber-400/40 bg-[#06140F]/80 text-amber-300/80'
                : 'border-[#7CE7A8]/35 bg-[#06140F]/90 text-[#EDF5F0]'
            }`}
          >
            {device.name}
            {isProposed ? ' (Proposed)' : ''}
            {hovered && device.ip ? ` • ${device.ip}` : ''}
          </div>
        </Html>
      )}
    </group>
  );
}

function SceneContent() {
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const cameraResetTrigger = useSimulationStore((s) => s.cameraResetTrigger);
  const selectDevice = useSimulationStore((s) => s.selectDevice);

  useEffect(() => {
    if (cameraResetTrigger > 0 && controlsRef.current) {
      controlsRef.current.object.position.set(...DEFAULT_CAMERA_POS);
      controlsRef.current.target.set(...DEFAULT_TARGET);
      controlsRef.current.update();
    }
  }, [cameraResetTrigger]);

  const cables = useMemo(() => {
    const router = DEVICES.find((d) => d.id === 'router-1')!;
    const sw = DEVICES.find((d) => d.id === 'switch-1')!;
    const server = DEVICES.find((d) => d.id === 'server-1')!;
    const clients = DEVICES.filter((d) => d.kind === 'client');

    const lines: Array<{
      id: string;
      points: [number, number, number][];
      color: string;
    }> = [
      {
        id: 'cable-router-server',
        points: [router.position3D, server.position3D],
        color: '#60A5FA',
      },
      {
        id: 'cable-switch-router',
        points: [sw.position3D, router.position3D],
        color: '#7CE7A8',
      },
    ];

    for (const c of clients) {
      const vlanColor =
        c.group === 'faculty'
          ? '#7CE7A8'
          : c.group === 'students'
            ? '#60A5FA'
            : '#FBBF24';
      lines.push({
        id: `cable-${c.id}`,
        points: [c.position3D, sw.position3D],
        color: vlanColor,
      });
    }

    return lines;
  }, []);

  return (
    <>
      <color attach="background" args={['#06140F']} />
      <ambientLight intensity={0.65} />
      <directionalLight position={[6, 10, 6]} intensity={1.1} color="#E6FFF2" />
      <pointLight position={[0, 3, -1]} intensity={0.8} color="#7CE7A8" />

      {/* Subtle floor grid */}
      <gridHelper
        args={[18, 18, '#174231', '#0B2118']}
        position={[0, -0.12, 0]}
        onClick={() => selectDevice(null)}
      />

      {/* Three non-overlapping pill-shaped VLAN containers */}
      <VlanPillContainer
        vlanId={10}
        label={VLANS[0].label}
        colorHex={VLANS[0].colorHex}
        center={[-4.8, 0.0, -0.4]}
        width={3.1}
        depth={1.8}
      />
      <VlanPillContainer
        vlanId={20}
        label={VLANS[1].label}
        colorHex={VLANS[1].colorHex}
        center={[0, 0.0, 3.6]}
        width={5.8}
        depth={1.8}
      />
      <VlanPillContainer
        vlanId={30}
        label={VLANS[2].label}
        colorHex={VLANS[2].colorHex}
        center={[4.8, 0.0, -0.4]}
        width={3.1}
        depth={1.8}
      />

      {/* Cables */}
      {cables.map((c) => (
        <Line
          key={c.id}
          points={c.points}
          color={c.color}
          lineWidth={1.6}
          transparent
          opacity={0.5}
        />
      ))}

      {/* Devices (11 active + 1 proposed AP) */}
      {DEVICES.map((device) => (
        <DeviceMesh key={device.id} device={device} />
      ))}
      {PROPOSED_ACCESS_POINTS.map((ap) => (
        <DeviceMesh key={ap.id} device={ap} />
      ))}

      {/* Pooled Packet Animation */}
      <PacketPool />

      <OrbitControls
        ref={controlsRef}
        target={DEFAULT_TARGET}
        enableDamping
        dampingFactor={0.07}
        minDistance={4}
        maxDistance={16}
        maxPolarAngle={Math.PI / 2.15}
        minPolarAngle={0.2}
      />
    </>
  );
}

export function TopologyScene3D() {
  return (
    <Canvas
      dpr={[1, 1.75]}
      camera={{ position: DEFAULT_CAMERA_POS, fov: 46 }}
      className="h-full w-full"
    >
      <SceneContent />
    </Canvas>
  );
}
