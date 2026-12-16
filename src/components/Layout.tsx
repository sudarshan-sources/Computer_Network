import { useState, type ReactNode } from 'react';
import {
  Activity,
  BarChart3,
  Bell,
  BookOpen,
  Box,
  Cpu,
  GitCompare,
  Layers,
  LayoutDashboard,
  Menu,
  Pause,
  Play,
  Settings,
  User,
  X,
} from 'lucide-react';
import { useSimulationStore, type PageId } from '../store/useSimulationStore';

const NAV_ITEMS: Array<{ id: PageId; label: string; icon: typeof LayoutDashboard }> = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'topology', label: '3D Network Topology', icon: Box },
  { id: 'vlans', label: 'VLAN Management', icon: Layers },
  { id: 'bandwidth', label: 'Bandwidth Allocation', icon: BarChart3 },
  { id: 'monitoring', label: 'Traffic Monitoring', icon: Activity },
  { id: 'comparison', label: 'Scenario Comparison', icon: GitCompare },
  { id: 'devices', label: 'Device Information', icon: Cpu },
  { id: 'documentation', label: 'Project Documentation', icon: BookOpen },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export function Layout({ children }: { children: ReactNode }) {
  const {
    activePage,
    setActivePage,
    sidebarOpen,
    setSidebarOpen,
    scenario,
    setScenario,
    isPlaying,
    togglePlay,
    snapshot,
    notifications,
    clearNotifications,
  } = useSimulationStore();

  const [notifOpen, setNotifOpen] = useState(false);

  return (
    <div className="flex min-h-screen bg-[#06140F] text-[#EDF5F0]">
      {/* Mobile sidebar backdrop */}
      {sidebarOpen && (
        <button
          type="button"
          aria-label="Close navigation menu"
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-30 bg-black/60 backdrop-blur-xs lg:hidden"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-[#7CE7A8]/15 bg-[#081A13]/95 backdrop-blur-xl transition-transform duration-200 lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-[#7CE7A8]/15 px-5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#7CE7A8]/15 text-[#7CE7A8] ring-1 ring-[#7CE7A8]/30">
              <Box className="h-4 w-4" />
            </div>
            <div>
              <div className="text-xs font-semibold tracking-wide text-[#EDF5F0]">
                CAMPUS NOC
              </div>
              <div className="text-[10px] text-[#9AB8A8]">
                Packet Tracer Visual
              </div>
            </div>
          </div>
          <button
            type="button"
            aria-label="Close sidebar"
            onClick={() => setSidebarOpen(false)}
            className="rounded-lg p-1.5 text-[#9AB8A8] hover:bg-[#0D241B] hover:text-[#EDF5F0] lg:hidden"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto p-3" aria-label="Main navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActivePage(item.id)}
                className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-left text-sm font-medium transition-all ${
                  active
                    ? 'bg-[#7CE7A8]/15 text-[#7CE7A8] ring-1 ring-[#7CE7A8]/30 shadow-[0_0_15px_rgba(124,231,168,0.1)]'
                    : 'text-[#9AB8A8] hover:bg-[#0D241B] hover:text-[#EDF5F0]'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="border-t border-[#7CE7A8]/15 p-4">
          <div className="rounded-xl border border-[#7CE7A8]/15 bg-[#0D241B]/70 p-3 text-[11px] text-[#9AB8A8]">
            <div className="font-semibold text-[#EDF5F0]">Simulation Notice</div>
            <p className="mt-1 leading-relaxed">
              Frontend-only visualization of a Cisco Packet Tracer design. Not
              connected to a live network.
            </p>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Bar */}
        <header className="sticky top-0 z-20 flex flex-wrap items-center justify-between gap-3 border-b border-[#7CE7A8]/15 bg-[#06140F]/85 px-4 py-3 backdrop-blur-xl lg:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              aria-label="Open navigation menu"
              onClick={() => setSidebarOpen(true)}
              className="rounded-xl border border-[#7CE7A8]/20 bg-[#0D241B] p-2 text-[#EDF5F0] hover:border-[#7CE7A8]/40 lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div>
              <h1 className="text-sm font-semibold text-[#EDF5F0] sm:text-base">
                Smart Bandwidth Allocation System
              </h1>
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#9AB8A8]">
                <span className="inline-flex items-center gap-1.5">
                  <span
                    className={`h-2 w-2 rounded-full ${
                      snapshot.isCongested ? 'bg-amber-400' : 'bg-[#7CE7A8]'
                    }`}
                  />
                  {snapshot.isCongested ? 'Congested' : 'Normal Load'}
                </span>
                <span>•</span>
                <button
                  type="button"
                  onClick={togglePlay}
                  className="inline-flex items-center gap-1 rounded-full border border-[#7CE7A8]/25 bg-[#0D241B] px-2 py-0.5 text-[11px] text-[#EDF5F0] hover:border-[#7CE7A8]/50"
                >
                  {isPlaying ? (
                    <>
                      <Pause className="h-3 w-3 text-[#7CE7A8]" /> Running
                    </>
                  ) : (
                    <>
                      <Play className="h-3 w-3 text-amber-300" /> Paused
                    </>
                  )}
                </button>
                <span className="hidden sm:inline">•</span>
                <span className="hidden sm:inline">
                  Scenario {scenario} ({scenario === 'A' ? 'No QoS' : 'QoS Active'})
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {/* Prominent Scenario Toggle */}
            <div
              className="flex items-center rounded-full border border-[#7CE7A8]/25 bg-[#0D241B] p-1"
              role="group"
              aria-label="Scenario Toggle"
            >
              <button
                type="button"
                onClick={() => setScenario('A')}
                className={`rounded-full px-3 py-1 text-xs font-semibold tracking-wide transition-all ${
                  scenario === 'A'
                    ? 'bg-amber-400/20 text-amber-300 ring-1 ring-amber-400/40'
                    : 'text-[#9AB8A8] hover:text-[#EDF5F0]'
                }`}
              >
                SCENARIO A
              </button>
              <button
                type="button"
                onClick={() => setScenario('B')}
                className={`rounded-full px-3 py-1 text-xs font-semibold tracking-wide transition-all ${
                  scenario === 'B'
                    ? 'bg-[#7CE7A8]/20 text-[#7CE7A8] ring-1 ring-[#7CE7A8]/45'
                    : 'text-[#9AB8A8] hover:text-[#EDF5F0]'
                }`}
              >
                SCENARIO B
              </button>
            </div>

            {/* Notifications */}
            <div className="relative">
              <button
                type="button"
                aria-label="Notifications"
                onClick={() => setNotifOpen((v) => !v)}
                className="relative rounded-full border border-[#7CE7A8]/20 bg-[#0D241B] p-2 text-[#EDF5F0] hover:border-[#7CE7A8]/45"
              >
                <Bell className="h-4 w-4" />
                {notifications.length > 0 && (
                  <span className="absolute -right-0.5 -top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-[#7CE7A8] text-[10px] font-bold text-[#06140F]">
                    {notifications.length > 9 ? '9+' : notifications.length}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 rounded-2xl border border-[#7CE7A8]/20 bg-[#0D241B]/95 p-3 shadow-2xl backdrop-blur-xl z-50">
                  <div className="mb-2 flex items-center justify-between">
                    <span className="text-xs font-semibold text-[#EDF5F0]">
                      Simulation Events
                    </span>
                    <button
                      type="button"
                      onClick={clearNotifications}
                      className="text-[11px] text-[#9AB8A8] hover:text-[#7CE7A8]"
                    >
                      Clear
                    </button>
                  </div>
                  <div className="max-h-64 space-y-2 overflow-y-auto">
                    {notifications.length === 0 ? (
                      <p className="py-4 text-center text-xs text-[#9AB8A8]">
                        No notifications
                      </p>
                    ) : (
                      notifications.map((n) => (
                        <div
                          key={n.id}
                          className="rounded-xl border border-[#7CE7A8]/10 bg-[#06140F]/70 p-2.5 text-xs"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-medium text-[#EDF5F0]">
                              {n.title}
                            </span>
                            <span className="font-mono text-[10px] text-[#9AB8A8]">
                              {n.timestamp}
                            </span>
                          </div>
                          <p className="mt-1 text-[11px] text-[#9AB8A8]">
                            {n.detail}
                          </p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* User Profile Placeholder */}
            <div
              className="hidden items-center gap-2 rounded-full border border-[#7CE7A8]/20 bg-[#0D241B] py-1 pl-1.5 pr-3 sm:flex"
              title="Student / Network Admin Placeholder"
            >
              <div className="flex h-6 w-6 items-center justify-center rounded-full bg-[#7CE7A8]/20 text-[#7CE7A8]">
                <User className="h-3.5 w-3.5" />
              </div>
              <span className="text-xs font-medium text-[#EDF5F0]">
                NetAdmin
              </span>
            </div>
          </div>
        </header>

        {/* Page Body */}
        <main className="flex-1 p-4 lg:p-6">{children}</main>
      </div>
    </div>
  );
}
