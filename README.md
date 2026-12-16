# Smart Bandwidth Allocation System — 3D Network Operations Dashboard

A frontend-only React + TypeScript + Three.js (React Three Fiber) dashboard that visualizes a Cisco Packet Tracer college campus network and simulates VLAN-based QoS bandwidth allocation.

> **Disclaimer:** This application visualizes a Cisco Packet Tracer design and simulates traffic locally in the browser. It is not connected to Packet Tracer or any live network.

## Tech Stack
- React 19, TypeScript, Vite
- Three.js via `@react-three/fiber` & `@react-three/drei`
- Tailwind CSS v4, Recharts, Lucide Icons, Zustand
- Vitest for deterministic simulation unit tests

## Run Instructions
```bash
npm install
npm run dev
```

## Build & Test
```bash
npm test
npm run build
```
