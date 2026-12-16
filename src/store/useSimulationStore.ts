import { create } from 'zustand';
import { computeAllocation } from '../simulation/allocator';
import type {
  DataProvenance,
  GroupKey,
  NotificationItem,
  ScenarioId,
  SimulationSnapshot,
  TrafficLoadMode,
  TrafficLogEntry,
  VlanId,
} from '../types/network';

export type PageId =
  | 'overview'
  | 'topology'
  | 'vlans'
  | 'bandwidth'
  | 'monitoring'
  | 'comparison'
  | 'devices'
  | 'documentation'
  | 'settings';

export interface SimulationState {
  activePage: PageId;
  sidebarOpen: boolean;
  scenario: ScenarioId;
  loadMode: TrafficLoadMode;
  isPlaying: boolean;
  speed: number; // 0.5x to 2.5x
  packetDensity: number; // 0.5 to 1.5
  reducedMotion: boolean;
  showLabels: boolean;
  selectedDeviceId: string | null;
  highlightedVlanId: VlanId | null;
  cameraResetTrigger: number;

  // Live simulation counters (reset on scenario/load switch or manual reset)
  snapshot: SimulationSnapshot;
  sentPackets: number;
  deliveredPackets: number;
  droppedPackets: number;
  groupDeliveredCount: Record<GroupKey, number>;
  groupDroppedCount: Record<GroupKey, number>;
  logs: TrafficLogEntry[];
  notifications: NotificationItem[];

  // Actions
  setActivePage: (page: PageId) => void;
  setSidebarOpen: (open: boolean) => void;
  setScenario: (scenario: ScenarioId) => void;
  setLoadMode: (mode: TrafficLoadMode) => void;
  togglePlay: () => void;
  setIsPlaying: (playing: boolean) => void;
  setSpeed: (speed: number) => void;
  setPacketDensity: (density: number) => void;
  setReducedMotion: (reduced: boolean) => void;
  setShowLabels: (show: boolean) => void;
  selectDevice: (deviceId: string | null) => void;
  highlightVlan: (vlanId: VlanId | null) => void;
  triggerCameraReset: () => void;
  resetSimulation: () => void;
  recordPacketEvent: (entry: Omit<TrafficLogEntry, 'id' | 'timestamp'>) => void;
  pushNotification: (
    title: string,
    detail: string,
    severity?: NotificationItem['severity'],
  ) => void;
  clearNotifications: () => void;
}

function nowTime(): string {
  return new Date().toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

const initialSnapshot = computeAllocation('B', 'congested');

export const useSimulationStore = create<SimulationState>((set, get) => ({
  activePage: 'overview',
  sidebarOpen: false,
  scenario: 'B',
  loadMode: 'congested',
  isPlaying: true,
  speed: 1,
  packetDensity: 1,
  reducedMotion: false,
  showLabels: true,
  selectedDeviceId: null,
  highlightedVlanId: null,
  cameraResetTrigger: 0,

  snapshot: initialSnapshot,
  sentPackets: 0,
  deliveredPackets: 0,
  droppedPackets: 0,
  groupDeliveredCount: { faculty: 0, students: 0, guests: 0 },
  groupDroppedCount: { faculty: 0, students: 0, guests: 0 },
  logs: [],
  notifications: [
    {
      id: 'init-1',
      timestamp: nowTime(),
      title: 'Simulation Ready (Scenario B)',
      detail: 'QoS policy active on Router G0/1 egress (40% / 40% / 20% guarantees).',
      severity: 'success',
    },
  ],

  setActivePage: (activePage) => set({ activePage, sidebarOpen: false }),
  setSidebarOpen: (sidebarOpen) => set({ sidebarOpen }),

  setScenario: (scenario) => {
    const { loadMode } = get();
    const snapshot = computeAllocation(scenario, loadMode);
    set((state) => ({
      scenario,
      snapshot,
      sentPackets: 0,
      deliveredPackets: 0,
      droppedPackets: 0,
      groupDeliveredCount: { faculty: 0, students: 0, guests: 0 },
      groupDroppedCount: { faculty: 0, students: 0, guests: 0 },
      logs: [],
      notifications: [
        {
          id: `scen-${Date.now()}`,
          timestamp: nowTime(),
          title: `Switched to Scenario ${scenario}`,
          detail:
            scenario === 'A'
              ? 'Best-effort forwarding (no QoS). Counters reset.'
              : 'QoS guarantees active (40% / 40% / 20%). Counters reset.',
          severity: scenario === 'A' ? 'warning' : 'success',
        },
        ...state.notifications.slice(0, 14),
      ],
    }));
  },

  setLoadMode: (loadMode) => {
    const { scenario } = get();
    const snapshot = computeAllocation(scenario, loadMode);
    set((state) => ({
      loadMode,
      snapshot,
      sentPackets: 0,
      deliveredPackets: 0,
      droppedPackets: 0,
      groupDeliveredCount: { faculty: 0, students: 0, guests: 0 },
      groupDroppedCount: { faculty: 0, students: 0, guests: 0 },
      logs: [],
      notifications: [
        {
          id: `load-${Date.now()}`,
          timestamp: nowTime(),
          title: `Traffic Load: ${loadMode === 'congested' ? 'Congested' : 'Light'}`,
          detail:
            loadMode === 'congested'
              ? 'Total demand 200 units > 100-unit G0/1 capacity.'
              : 'Total demand 75 units <= 100-unit capacity (no drops).',
          severity: loadMode === 'congested' ? 'warning' : 'info',
        },
        ...state.notifications.slice(0, 14),
      ],
    }));
  },

  togglePlay: () => set((s) => ({ isPlaying: !s.isPlaying })),
  setIsPlaying: (isPlaying) => set({ isPlaying }),
  setSpeed: (speed) => set({ speed }),
  setPacketDensity: (packetDensity) => set({ packetDensity }),
  setReducedMotion: (reducedMotion) => set({ reducedMotion }),
  setShowLabels: (showLabels) => set({ showLabels }),
  selectDevice: (selectedDeviceId) => set({ selectedDeviceId }),
  highlightVlan: (highlightedVlanId) => set({ highlightedVlanId }),
  triggerCameraReset: () =>
    set((s) => ({ cameraResetTrigger: s.cameraResetTrigger + 1 })),

  resetSimulation: () => {
    const { scenario, loadMode } = get();
    set({
      snapshot: computeAllocation(scenario, loadMode),
      sentPackets: 0,
      deliveredPackets: 0,
      droppedPackets: 0,
      groupDeliveredCount: { faculty: 0, students: 0, guests: 0 },
      groupDroppedCount: { faculty: 0, students: 0, guests: 0 },
      logs: [],
      speed: 1,
      packetDensity: 1,
    });
  },

  recordPacketEvent: (entry) =>
    set((state) => {
      const isDelivered = entry.status === 'Delivered';
      const newEntry: TrafficLogEntry = {
        ...entry,
        id: `pkt-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        timestamp: nowTime(),
      };
      return {
        sentPackets: state.sentPackets + 1,
        deliveredPackets: state.deliveredPackets + (isDelivered ? 1 : 0),
        droppedPackets: state.droppedPackets + (isDelivered ? 0 : 1),
        groupDeliveredCount: {
          ...state.groupDeliveredCount,
          [entry.group]:
            state.groupDeliveredCount[entry.group] + (isDelivered ? 1 : 0),
        },
        groupDroppedCount: {
          ...state.groupDroppedCount,
          [entry.group]:
            state.groupDroppedCount[entry.group] + (isDelivered ? 0 : 1),
        },
        logs: [newEntry, ...state.logs.slice(0, 99)],
      };
    }),

  pushNotification: (title, detail, severity = 'info') =>
    set((state) => ({
      notifications: [
        {
          id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          timestamp: nowTime(),
          title,
          detail,
          severity,
        },
        ...state.notifications.slice(0, 14),
      ],
    })),

  clearNotifications: () => set({ notifications: [] }),
}));

export type { DataProvenance };
