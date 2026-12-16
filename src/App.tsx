import { Layout } from './components/Layout';
import { BandwidthAllocationPage } from './pages/BandwidthAllocationPage';
import { DeviceInformationPage } from './pages/DeviceInformationPage';
import { DocumentationPage } from './pages/DocumentationPage';
import { OverviewPage } from './pages/OverviewPage';
import { ScenarioComparisonPage } from './pages/ScenarioComparisonPage';
import { SettingsPage } from './pages/SettingsPage';
import { TopologyPage } from './pages/TopologyPage';
import { TrafficMonitoringPage } from './pages/TrafficMonitoringPage';
import { VlanManagementPage } from './pages/VlanManagementPage';
import { useSimulationStore } from './store/useSimulationStore';

export function App() {
  const activePage = useSimulationStore((s) => s.activePage);

  return (
    <Layout>
      {activePage === 'overview' && <OverviewPage />}
      {activePage === 'topology' && <TopologyPage />}
      {activePage === 'vlans' && <VlanManagementPage />}
      {activePage === 'bandwidth' && <BandwidthAllocationPage />}
      {activePage === 'monitoring' && <TrafficMonitoringPage />}
      {activePage === 'comparison' && <ScenarioComparisonPage />}
      {activePage === 'devices' && <DeviceInformationPage />}
      {activePage === 'documentation' && <DocumentationPage />}
      {activePage === 'settings' && <SettingsPage />}
    </Layout>
  );
}

export default App;
