import { describe, expect, it } from 'vitest';
import { computeAllocation } from './allocator';

describe('computeAllocation', () => {
  it('delivers 25 / 45 / 30 in Congested Scenario A (without QoS)', () => {
    const snap = computeAllocation('A', 'congested');
    expect(snap.isCongested).toBe(true);
    expect(snap.totalDemand).toBe(200);
    expect(snap.totalDelivered).toBe(100);
    expect(snap.totalDropped).toBe(100);
    expect(snap.groups.faculty.delivered).toBe(25);
    expect(snap.groups.students.delivered).toBe(45);
    expect(snap.groups.guests.delivered).toBe(30);
    expect(snap.groups.faculty.dropped).toBe(25);
    expect(snap.groups.students.dropped).toBe(45);
    expect(snap.groups.guests.dropped).toBe(30);
  });

  it('delivers 40 / 40 / 20 in Congested Scenario B (with QoS)', () => {
    const snap = computeAllocation('B', 'congested');
    expect(snap.isCongested).toBe(true);
    expect(snap.totalDemand).toBe(200);
    expect(snap.totalDelivered).toBe(100);
    expect(snap.totalDropped).toBe(100);
    expect(snap.groups.faculty.delivered).toBe(40);
    expect(snap.groups.students.delivered).toBe(40);
    expect(snap.groups.guests.delivered).toBe(20);
    expect(snap.groups.faculty.dropped).toBe(10);
    expect(snap.groups.students.dropped).toBe(50);
    expect(snap.groups.guests.dropped).toBe(40);
  });

  it('delivers full demand in Light load for both Scenario A and Scenario B', () => {
    const snapA = computeAllocation('A', 'light');
    const snapB = computeAllocation('B', 'light');

    for (const snap of [snapA, snapB]) {
      expect(snap.isCongested).toBe(false);
      expect(snap.totalDropped).toBe(0);
      expect(snap.groups.faculty.delivered).toBe(snap.groups.faculty.demand);
      expect(snap.groups.students.delivered).toBe(snap.groups.students.demand);
      expect(snap.groups.guests.delivered).toBe(snap.groups.guests.demand);
    }
  });

  it('redistributes unused QoS guarantee capacity proportionally to unmet demand', () => {
    // Faculty needs only 10 (30 unused), Students need 80, Guests need 50
    // Remaining 30 shared between Students (40) and Guests (20) -> 20 to Students, 10 to Guests
    const snap = computeAllocation('B', 'congested', {
      faculty: 10,
      students: 80,
      guests: 50,
    });
    expect(snap.groups.faculty.delivered).toBe(10);
    expect(snap.groups.students.delivered).toBe(60);
    expect(snap.groups.guests.delivered).toBe(30);
    expect(snap.totalDelivered).toBe(100);
  });
});
