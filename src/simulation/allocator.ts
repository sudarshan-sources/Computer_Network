import {
  CONGESTED_DEFAULT_DEMAND,
  LIGHT_DEFAULT_DEMAND,
  LINK_CAPACITY_UNITS,
  VLANS,
} from '../config/network';
import type {
  GroupAllocationResult,
  GroupDemand,
  GroupKey,
  ScenarioId,
  SimulationSnapshot,
  TrafficLoadMode,
} from '../types/network';

const GROUP_ORDER: GroupKey[] = ['faculty', 'students', 'guests'];

const VLAN_BY_GROUP: Record<GroupKey, 10 | 20 | 30> = {
  faculty: 10,
  students: 20,
  guests: 30,
};

const GUARANTEE_BY_GROUP: Record<GroupKey, number> = {
  faculty: VLANS.find((v) => v.group === 'faculty')!.qosGuaranteePct,
  students: VLANS.find((v) => v.group === 'students')!.qosGuaranteePct,
  guests: VLANS.find((v) => v.group === 'guests')!.qosGuaranteePct,
};

export function getDefaultDemand(loadMode: TrafficLoadMode): GroupDemand {
  return loadMode === 'light'
    ? { ...LIGHT_DEFAULT_DEMAND }
    : { ...CONGESTED_DEFAULT_DEMAND };
}

/**
 * Deterministic bandwidth allocation model for router G0/1 egress (100 simulated units).
 * - If totalDemand <= capacity: all groups receive their full demand in both scenarios.
 * - Scenario A (without QoS): proportional to demand (best-effort simplification).
 * - Scenario B (with QoS): guarantees (40/40/20) with iterative proportional redistribution
 *   of any unused capacity among groups with unmet demand.
 */
export function computeAllocation(
  scenario: ScenarioId,
  loadMode: TrafficLoadMode,
  customDemand?: GroupDemand,
  capacity: number = LINK_CAPACITY_UNITS,
): SimulationSnapshot {
  const demand = customDemand ?? getDefaultDemand(loadMode);
  const totalDemand = demand.faculty + demand.students + demand.guests;
  const isCongested = totalDemand > capacity;

  const delivered: Record<GroupKey, number> = {
    faculty: 0,
    students: 0,
    guests: 0,
  };

  if (!isCongested || totalDemand === 0) {
    for (const g of GROUP_ORDER) {
      delivered[g] = demand[g];
    }
  } else if (scenario === 'A') {
    // Scenario A: Best-effort proportional to demand
    for (const g of GROUP_ORDER) {
      delivered[g] = Number(((demand[g] / totalDemand) * capacity).toFixed(2));
    }
  } else {
    // Scenario B: QoS guarantees + iterative unused capacity redistribution
    let remainingCapacity = capacity;
    const unmet: Record<GroupKey, number> = {
      faculty: demand.faculty,
      students: demand.students,
      guests: demand.guests,
    };

    // First pass: satisfy up to each group's guarantee
    for (const g of GROUP_ORDER) {
      const initialAlloc = Math.min(unmet[g], GUARANTEE_BY_GROUP[g]);
      delivered[g] += initialAlloc;
      unmet[g] -= initialAlloc;
      remainingCapacity -= initialAlloc;
    }

    // Iterative redistribution of unused capacity in proportion to guarantees
    while (remainingCapacity > 1e-6) {
      const activeGroups = GROUP_ORDER.filter((g) => unmet[g] > 1e-6);
      if (activeGroups.length === 0) break;

      const activeGuaranteeSum = activeGroups.reduce(
        (sum, g) => sum + GUARANTEE_BY_GROUP[g],
        0,
      );
      if (activeGuaranteeSum <= 0) break;

      let distributedThisRound = 0;
      for (const g of activeGroups) {
        const share =
          (GUARANTEE_BY_GROUP[g] / activeGuaranteeSum) * remainingCapacity;
        const grant = Math.min(unmet[g], share);
        delivered[g] += grant;
        unmet[g] -= grant;
        distributedThisRound += grant;
      }

      if (distributedThisRound <= 1e-6) break;
      remainingCapacity -= distributedThisRound;
    }

    for (const g of GROUP_ORDER) {
      delivered[g] = Number(delivered[g].toFixed(2));
    }
  }

  const totalDelivered = Number(
    (delivered.faculty + delivered.students + delivered.guests).toFixed(2),
  );
  const totalDropped = Number(Math.max(0, totalDemand - totalDelivered).toFixed(2));

  const groups = {} as Record<GroupKey, GroupAllocationResult>;
  for (const g of GROUP_ORDER) {
    const del = delivered[g];
    const dem = demand[g];
    groups[g] = {
      group: g,
      vlanId: VLAN_BY_GROUP[g],
      demand: dem,
      delivered: del,
      dropped: Number(Math.max(0, dem - del).toFixed(2)),
      guarantee: GUARANTEE_BY_GROUP[g],
      shareOfDeliveredPct:
        totalDelivered > 0 ? Number(((del / totalDelivered) * 100).toFixed(1)) : 0,
    };
  }

  return {
    scenario,
    loadMode,
    capacity,
    totalDemand,
    totalDelivered,
    totalDropped,
    isCongested,
    groups,
  };
}
