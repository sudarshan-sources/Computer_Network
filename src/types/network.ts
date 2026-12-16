export type VlanId = 10 | 20 | 30;
export type GroupKey = 'faculty' | 'students' | 'guests';
export type ScenarioId = 'A' | 'B';
export type TrafficLoadMode = 'light' | 'congested';
export type DataProvenance = 'Configured' | 'Simulated' | 'Illustrative';

export type DeviceKind = 'router' | 'switch' | 'server' | 'client' | 'ap';

export interface VlanConfig {
  id: VlanId;
  group: GroupKey;
  name: string;
  label: string;
  subnet: string;
  gateway: string;
  subinterface: string;
  qosGuaranteePct: number;
  colorHex: string;
  badgeText: string;
}

export interface NetworkDevice {
  id: string;
  name: string;
  kind: DeviceKind;
  model?: string;
  ip?: string;
  mask?: string;
  gateway?: string;
  vlanId?: VlanId;
  group?: GroupKey;
  switchPort: string; // "Not specified" placeholder in config
  status: 'Active' | 'Proposed';
  position3D: [number, number, number];
  interfaces?: Array<{
    name: string;
    ip: string;
    role: string;
  }>;
}

export interface PingTestResult {
  id: string;
  source: string;
  destination: string;
  result: 'PASS';
  provenance: 'Configured';
  note: string;
}

export interface GroupDemand {
  faculty: number;
  students: number;
  guests: number;
}

export interface GroupAllocationResult {
  group: GroupKey;
  vlanId: VlanId;
  demand: number;
  delivered: number;
  dropped: number;
  guarantee: number;
  shareOfDeliveredPct: number;
}

export interface SimulationSnapshot {
  scenario: ScenarioId;
  loadMode: TrafficLoadMode;
  capacity: number;
  totalDemand: number;
  totalDelivered: number;
  totalDropped: number;
  isCongested: boolean;
  groups: Record<GroupKey, GroupAllocationResult>;
}

export interface TrafficLogEntry {
  id: string;
  timestamp: string;
  sourceIp: string;
  sourceName: string;
  destinationIp: string;
  vlanId: VlanId;
  group: GroupKey;
  status: 'Delivered' | 'Dropped';
  category: 'Academic / Faculty' | 'Student Traffic' | 'Guest Traffic';
  units: number;
}

export interface NotificationItem {
  id: string;
  timestamp: string;
  title: string;
  detail: string;
  severity: 'info' | 'warning' | 'success';
}
