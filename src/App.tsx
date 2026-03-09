import { useEffect } from 'react';
import { useAppStore } from '@/store';
import { Header } from '@/components/Header';
import { Sidebar } from '@/components/Sidebar';
import { AdministrationNexus } from '@/sections/AdministrationNexus';
import { ResearchNexus } from '@/sections/ResearchNexus';
import { SimulationCore } from '@/sections/SimulationCore';
import { CloudLabOrchestrator } from '@/sections/CloudLabOrchestrator';
import { HardwareSynapse } from '@/sections/HardwareSynapse';
import { AutonomousOrchestrator } from '@/sections/AutonomousOrchestrator';
import { cn } from '@/utils/cn';

function App() {
  const { activeSection, sidebarCollapsed, systemStats, updateExperiment, updateDevice } = useAppStore();

  // Simulate real-time updates
  useEffect(() => {
    const interval = setInterval(() => {
      // Update experiment progress
      const experiments = useAppStore.getState().experiments;
      experiments.forEach((exp) => {
        if (exp.status === 'running' && exp.progress < 100) {
          const newProgress = Math.min(100, exp.progress + Math.random() * 2);
          updateExperiment(exp.id, { 
            progress: newProgress,
            cpu: Math.max(30, Math.min(95, exp.cpu + (Math.random() - 0.5) * 10)),
            memory: Math.max(40, Math.min(85, exp.memory + (Math.random() - 0.5) * 8)),
          });
        }
      });

      // Update device metrics
      const devices = useAppStore.getState().devices;
      devices.forEach((device) => {
        if (device.status === 'online' || device.status === 'busy') {
          updateDevice(device.id, {
            temp: Math.max(20, Math.min(100, device.temp + (Math.random() - 0.5) * 2)),
            utilization: Math.max(0, Math.min(100, device.utilization + (Math.random() - 0.5) * 5)),
          });
        }
      });
    }, 3000);

    return () => clearInterval(interval);
  }, [updateExperiment, updateDevice]);

  const renderSection = () => {
    switch (activeSection) {
      case 'admin':
        return <AdministrationNexus />;
      case 'research':
        return <ResearchNexus />;
      case 'simulation':
        return <SimulationCore />;
      case 'cloud':
        return <CloudLabOrchestrator />;
      case 'hardware':
        return <HardwareSynapse />;
      case 'autonomous':
        return <AutonomousOrchestrator />;
      default:
        return <AdministrationNexus />;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-cream-50 to-cream-100">
      <Header />
      <Sidebar />
      <main
        className={cn(
          'pt-20 pb-8 px-8 transition-all duration-500 min-h-screen',
          sidebarCollapsed ? 'ml-20' : 'ml-72'
        )}
      >
        <div className="max-w-7xl mx-auto">
          {renderSection()}
        </div>
      </main>
    </div>
  );
}

export default App;