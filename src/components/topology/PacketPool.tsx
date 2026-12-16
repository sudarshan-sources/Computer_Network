import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { DEVICES } from '../../config/network';
import { useSimulationStore } from '../../store/useSimulationStore';
import type { GroupKey, VlanId } from '../../types/network';

interface PacketSlot {
  active: boolean;
  progress: number; // 0..1 along path
  clientId: string;
  clientName: string;
  clientIp: string;
  group: GroupKey;
  vlanId: VlanId;
  willDrop: boolean;
  waypoints: THREE.Vector3[];
  logged: boolean;
}

const POOL_SIZE = 36;
const COLOR_FACULTY = new THREE.Color('#7CE7A8');
const COLOR_STUDENTS = new THREE.Color('#60A5FA');
const COLOR_GUESTS = new THREE.Color('#FBBF24');
const COLOR_DROPPED = new THREE.Color('#EF4444');

const CATEGORY_MAP: Record<
  GroupKey,
  'Academic / Faculty' | 'Student Traffic' | 'Guest Traffic'
> = {
  faculty: 'Academic / Faculty',
  students: 'Student Traffic',
  guests: 'Guest Traffic',
};

function getGroupColor(group: GroupKey): THREE.Color {
  if (group === 'faculty') return COLOR_FACULTY;
  if (group === 'students') return COLOR_STUDENTS;
  return COLOR_GUESTS;
}

function interpolatePath(
  waypoints: THREE.Vector3[],
  t: number,
  out: THREE.Vector3,
) {
  const segments = waypoints.length - 1;
  const scaled = Math.min(Math.max(t, 0), 1) * segments;
  const idx = Math.min(Math.floor(scaled), segments - 1);
  const localT = scaled - idx;
  out.lerpVectors(waypoints[idx], waypoints[idx + 1], localT);
}

export function PacketPool() {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const dropMarkerRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const posVec = useMemo(() => new THREE.Vector3(), []);

  const clients = useMemo(
    () => DEVICES.filter((d) => d.kind === 'client'),
    [],
  );
  const switchPos = useMemo(
    () =>
      new THREE.Vector3(
        ...DEVICES.find((d) => d.id === 'switch-1')!.position3D,
      ),
    [],
  );
  const routerPos = useMemo(
    () =>
      new THREE.Vector3(
        ...DEVICES.find((d) => d.id === 'router-1')!.position3D,
      ),
    [],
  );
  const serverPos = useMemo(
    () =>
      new THREE.Vector3(
        ...DEVICES.find((d) => d.id === 'server-1')!.position3D,
      ),
    [],
  );

  const slots = useRef<PacketSlot[]>([]);
  const spawnCounter = useRef(0);

  if (slots.current.length === 0) {
    for (let i = 0; i < POOL_SIZE; i++) {
      const client = clients[i % clients.length];
      slots.current.push({
        active: true,
        progress: (i / POOL_SIZE) % 1,
        clientId: client.id,
        clientName: client.name,
        clientIp: client.ip ?? '0.0.0.0',
        group: client.group ?? 'students',
        vlanId: client.vlanId ?? 20,
        willDrop: false,
        waypoints: [
          new THREE.Vector3(...client.position3D),
          switchPos,
          routerPos,
          serverPos,
        ],
        logged: false,
      });
    }
  }

  useFrame((_, delta) => {
    const mesh = meshRef.current;
    const dropMesh = dropMarkerRef.current;
    if (!mesh || !dropMesh) return;

    const {
      isPlaying,
      speed,
      packetDensity,
      reducedMotion,
      snapshot,
      recordPacketEvent,
    } = useSimulationStore.getState();

    const activeCount = Math.max(
      6,
      Math.min(POOL_SIZE, Math.round(POOL_SIZE * packetDensity)),
    );

    const effectiveSpeed = reducedMotion ? speed * 0.35 : speed;

    for (let i = 0; i < POOL_SIZE; i++) {
      const slot = slots.current[i];

      if (i >= activeCount) {
        dummy.scale.set(0, 0, 0);
        dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);
        dropMesh.setMatrixAt(i, dummy.matrix);
        continue;
      }

      if (isPlaying) {
        slot.progress += delta * 0.28 * effectiveSpeed;

        // If packet is marked to drop, it queues at router (t ~ 0.66) then drops
        if (slot.willDrop && slot.progress >= 0.72) {
          if (!slot.logged) {
            slot.logged = true;
            recordPacketEvent({
              sourceIp: slot.clientIp,
              sourceName: slot.clientName,
              destinationIp: '192.168.100.2',
              vlanId: slot.vlanId,
              group: slot.group,
              status: 'Dropped',
              category: CATEGORY_MAP[slot.group],
              units: 1,
            });
          }
          if (slot.progress >= 0.92) {
            // Respawn
            slot.progress = 0;
            slot.logged = false;
            spawnCounter.current += 1;
            const nextClient = clients[spawnCounter.current % clients.length];
            slot.clientId = nextClient.id;
            slot.clientName = nextClient.name;
            slot.clientIp = nextClient.ip ?? '0.0.0.0';
            slot.group = nextClient.group ?? 'students';
            slot.vlanId = nextClient.vlanId ?? 20;
            slot.waypoints[0].set(...nextClient.position3D);

            const grpSnap = snapshot.groups[slot.group];
            const dropRatio =
              grpSnap.demand > 0 ? grpSnap.dropped / grpSnap.demand : 0;
            slot.willDrop = (spawnCounter.current % 10) / 10 < dropRatio;
          }
        } else if (slot.progress >= 1) {
          if (!slot.logged) {
            slot.logged = true;
            recordPacketEvent({
              sourceIp: slot.clientIp,
              sourceName: slot.clientName,
              destinationIp: '192.168.100.2',
              vlanId: slot.vlanId,
              group: slot.group,
              status: 'Delivered',
              category: CATEGORY_MAP[slot.group],
              units: 1,
            });
          }
          // Respawn
          slot.progress = 0;
          slot.logged = false;
          spawnCounter.current += 1;
          const nextClient = clients[spawnCounter.current % clients.length];
          slot.clientId = nextClient.id;
          slot.clientName = nextClient.name;
          slot.clientIp = nextClient.ip ?? '0.0.0.0';
          slot.group = nextClient.group ?? 'students';
          slot.vlanId = nextClient.vlanId ?? 20;
          slot.waypoints[0].set(...nextClient.position3D);

          const grpSnap = snapshot.groups[slot.group];
          const dropRatio =
            grpSnap.demand > 0 ? grpSnap.dropped / grpSnap.demand : 0;
          slot.willDrop = (spawnCounter.current % 10) / 10 < dropRatio;
        }
      }

      const isDroppingPhase = slot.willDrop && slot.progress > 0.66;
      if (isDroppingPhase) {
        const dropT = (slot.progress - 0.66) / 0.26;
        posVec.copy(routerPos);
        posVec.y += 0.35 - dropT * 0.7;
        posVec.z -= 0.35;
        dummy.position.copy(posVec);
        dummy.scale.setScalar(Math.max(0.2, 1 - dropT * 0.6));
        dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);
        mesh.setColorAt(i, COLOR_DROPPED);

        // X marker on dropped packets
        dummy.rotation.set(0, 0, Math.PI / 4);
        dummy.scale.setScalar(1.1);
        dummy.updateMatrix();
        dropMesh.setMatrixAt(i, dummy.matrix);
        dummy.rotation.set(0, 0, 0);
      } else {
        interpolatePath(slot.waypoints, slot.progress, posVec);
        posVec.y += 0.22;
        dummy.position.copy(posVec);
        dummy.scale.setScalar(1);
        dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);
        mesh.setColorAt(i, getGroupColor(slot.group));

        // Hide X marker
        dummy.scale.set(0, 0, 0);
        dummy.updateMatrix();
        dropMesh.setMatrixAt(i, dummy.matrix);
      }
    }

    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    dropMesh.instanceMatrix.needsUpdate = true;
  });

  return (
    <>
      <instancedMesh ref={meshRef} args={[undefined, undefined, POOL_SIZE]}>
        <sphereGeometry args={[0.11, 10, 10]} />
        <meshStandardMaterial
          roughness={0.25}
          metalness={0.1}
          emissive="#111111"
        />
      </instancedMesh>
      <instancedMesh
        ref={dropMarkerRef}
        args={[undefined, undefined, POOL_SIZE]}
      >
        <boxGeometry args={[0.26, 0.05, 0.05]} />
        <meshBasicMaterial color="#EF4444" />
      </instancedMesh>
    </>
  );
}
