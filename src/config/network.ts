import type {
  GroupDemand,
  NetworkDevice,
  PingTestResult,
  VlanConfig,
} from '../types/network';

/**
 * Editable placeholders for values not specified in the Packet Tracer documentation.
 * Update these if your physical/PT lab assigns specific port numbers or policy-map names.
 */
export const UNSPECIFIED_PLACEHOLDERS = {
  switchTrunkPort: 'Not specified',
  switchAccessPortLabel: 'Not specified',
  qosPolicyMapName: 'Not specified',
  qosClassMapFaculty: 'Not specified',
  qosClassMapStudents: 'Not specified',
  qosClassMapGuests: 'Not specified',
} as const;

export const LINK_CAPACITY_UNITS = 100;

export const CONGESTED_DEFAULT_DEMAND: GroupDemand = {
  faculty: 50,
  students: 90,
  guests: 60,
};

export const LIGHT_DEFAULT_DEMAND: GroupDemand = {
  faculty: 25,
  students: 35,
  guests: 15,
};

export const VLANS: VlanConfig[] = [
  {
    id: 10,
    group: 'faculty',
    name: 'Faculty',
    label: 'FACULTY – VLAN 10',
    subnet: '192.168.10.0/24',
    gateway: '192.168.10.1',
    subinterface: 'G0/0.10',
    qosGuaranteePct: 40,
    colorHex: '#7CE7A8', // Mint
    badgeText: 'VLAN 10',
  },
  {
    id: 20,
    group: 'students',
    name: 'Students',
    label: 'STUDENTS – VLAN 20',
    subnet: '192.168.20.0/24',
    gateway: '192.168.20.1',
    subinterface: 'G0/0.20',
    qosGuaranteePct: 40,
    colorHex: '#60A5FA', // Sky blue
    badgeText: 'VLAN 20',
  },
  {
    id: 30,
    group: 'guests',
    name: 'Guests',
    label: 'GUESTS – VLAN 30',
    subnet: '192.168.30.0/24',
    gateway: '192.168.30.1',
    subinterface: 'G0/0.30',
    qosGuaranteePct: 20,
    colorHex: '#FBBF24', // Amber
    badgeText: 'VLAN 30',
  },
];

export const DEVICES: NetworkDevice[] = [
  // Core infrastructure
  {
    id: 'router-1',
    name: 'Cisco 2911 Router',
    kind: 'router',
    model: 'Cisco 2911',
    switchPort: UNSPECIFIED_PLACEHOLDERS.switchTrunkPort,
    status: 'Active',
    position3D: [0, 0.45, -1.6],
    interfaces: [
      { name: 'G0/0', ip: 'Trunk to Switch', role: 'Router-on-a-Stick Trunk' },
      { name: 'G0/0.10', ip: '192.168.10.1/24', role: 'Faculty Gateway (VLAN 10)' },
      { name: 'G0/0.20', ip: '192.168.20.1/24', role: 'Students Gateway (VLAN 20)' },
      { name: 'G0/0.30', ip: '192.168.30.1/24', role: 'Guests Gateway (VLAN 30)' },
      { name: 'G0/1', ip: '192.168.100.1/24', role: 'Server Link & QoS Egress' },
    ],
  },
  {
    id: 'switch-1',
    name: 'Cisco 2960 Switch',
    kind: 'switch',
    model: 'Cisco 2960',
    switchPort: UNSPECIFIED_PLACEHOLDERS.switchTrunkPort,
    status: 'Active',
    position3D: [0, 0.25, 0.3],
    interfaces: [
      { name: 'Trunk Port', ip: UNSPECIFIED_PLACEHOLDERS.switchTrunkPort, role: '802.1Q Trunk to Router G0/0' },
      { name: 'Access Ports', ip: UNSPECIFIED_PLACEHOLDERS.switchAccessPortLabel, role: 'VLAN 10, 20, 30 Clients' },
    ],
  },
  {
    id: 'server-1',
    name: 'Campus Server',
    kind: 'server',
    model: 'Server-PT',
    ip: '192.168.100.2',
    mask: '255.255.255.0',
    gateway: '192.168.100.1',
    switchPort: 'Connected to Router G0/1',
    status: 'Active',
    position3D: [0, 0.5, -4.0],
  },

  // Faculty VLAN 10 Clients (.10, .11)
  {
    id: 'faculty-pc-1',
    name: 'Faculty PC 1',
    kind: 'client',
    ip: '192.168.10.10',
    mask: '255.255.255.0',
    gateway: '192.168.10.1',
    vlanId: 10,
    group: 'faculty',
    switchPort: UNSPECIFIED_PLACEHOLDERS.switchAccessPortLabel,
    status: 'Active',
    position3D: [-5.6, 0.25, -0.4],
  },
  {
    id: 'faculty-pc-2',
    name: 'Faculty PC 2',
    kind: 'client',
    ip: '192.168.10.11',
    mask: '255.255.255.0',
    gateway: '192.168.10.1',
    vlanId: 10,
    group: 'faculty',
    switchPort: UNSPECIFIED_PLACEHOLDERS.switchAccessPortLabel,
    status: 'Active',
    position3D: [-4.0, 0.25, -0.4],
  },

  // Students VLAN 20 Clients (.10 to .13)
  {
    id: 'student-pc-1',
    name: 'Student PC 1',
    kind: 'client',
    ip: '192.168.20.10',
    mask: '255.255.255.0',
    gateway: '192.168.20.1',
    vlanId: 20,
    group: 'students',
    switchPort: UNSPECIFIED_PLACEHOLDERS.switchAccessPortLabel,
    status: 'Active',
    position3D: [-2.1, 0.25, 3.6],
  },
  {
    id: 'student-pc-2',
    name: 'Student PC 2',
    kind: 'client',
    ip: '192.168.20.11',
    mask: '255.255.255.0',
    gateway: '192.168.20.1',
    vlanId: 20,
    group: 'students',
    switchPort: UNSPECIFIED_PLACEHOLDERS.switchAccessPortLabel,
    status: 'Active',
    position3D: [-0.7, 0.25, 3.6],
  },
  {
    id: 'student-pc-3',
    name: 'Student PC 3',
    kind: 'client',
    ip: '192.168.20.12',
    mask: '255.255.255.0',
    gateway: '192.168.20.1',
    vlanId: 20,
    group: 'students',
    switchPort: UNSPECIFIED_PLACEHOLDERS.switchAccessPortLabel,
    status: 'Active',
    position3D: [0.7, 0.25, 3.6],
  },
  {
    id: 'student-pc-4',
    name: 'Student PC 4',
    kind: 'client',
    ip: '192.168.20.13',
    mask: '255.255.255.0',
    gateway: '192.168.20.1',
    vlanId: 20,
    group: 'students',
    switchPort: UNSPECIFIED_PLACEHOLDERS.switchAccessPortLabel,
    status: 'Active',
    position3D: [2.1, 0.25, 3.6],
  },

  // Guests VLAN 30 Clients (.10, .11)
  {
    id: 'guest-pc-1',
    name: 'Guest PC 1',
    kind: 'client',
    ip: '192.168.30.10',
    mask: '255.255.255.0',
    gateway: '192.168.30.1',
    vlanId: 30,
    group: 'guests',
    switchPort: UNSPECIFIED_PLACEHOLDERS.switchAccessPortLabel,
    status: 'Active',
    position3D: [4.0, 0.25, -0.4],
  },
  {
    id: 'guest-pc-2',
    name: 'Guest PC 2',
    kind: 'client',
    ip: '192.168.30.11',
    mask: '255.255.255.0',
    gateway: '192.168.30.1',
    vlanId: 30,
    group: 'guests',
    switchPort: UNSPECIFIED_PLACEHOLDERS.switchAccessPortLabel,
    status: 'Active',
    position3D: [5.6, 0.25, -0.4],
  },
];

// Proposed wireless enhancement (not active in current Packet Tracer topology)
export const PROPOSED_ACCESS_POINTS: NetworkDevice[] = [
  {
    id: 'ap-proposed-1',
    name: 'Proposed Campus AP',
    kind: 'ap',
    model: 'Wireless AP (Proposed)',
    switchPort: UNSPECIFIED_PLACEHOLDERS.switchAccessPortLabel,
    status: 'Proposed',
    position3D: [2.6, 0.85, 0.3],
  },
];

export const RECORDED_PING_TESTS: PingTestResult[] = [
  {
    id: 'ping-1',
    source: 'Faculty PC (192.168.10.10)',
    destination: 'Faculty PC (192.168.10.11)',
    result: 'PASS',
    provenance: 'Configured',
    note: 'Intra-VLAN 10 switching verified in Cisco Packet Tracer',
  },
  {
    id: 'ping-2',
    source: 'Faculty PC (192.168.10.10)',
    destination: 'Student PC (192.168.20.10)',
    result: 'PASS',
    provenance: 'Configured',
    note: 'Inter-VLAN routing via Router G0/0.10 ↔ G0/0.20 verified',
  },
  {
    id: 'ping-3',
    source: 'Faculty PC (192.168.10.10)',
    destination: 'Guest PC (192.168.30.10)',
    result: 'PASS',
    provenance: 'Configured',
    note: 'Inter-VLAN routing via Router G0/0.10 ↔ G0/0.30 verified (no ACLs configured)',
  },
  {
    id: 'ping-4',
    source: 'All Client PCs (VLAN 10, 20, 30)',
    destination: 'Respective Default Gateways (.10.1, .20.1, .30.1)',
    result: 'PASS',
    provenance: 'Configured',
    note: 'Router-on-a-stick subinterface reachability verified',
  },
];

export const NETWORK_TOTALS = {
  clients: 8,
  routers: 1,
  switches: 1,
  servers: 1,
  totalDevices: 11,
  vlans: 3,
} as const;
