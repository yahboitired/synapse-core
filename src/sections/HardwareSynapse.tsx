import { useState } from 'react';
import { Plus, Play, Square, RotateCcw, Download } from 'lucide-react';
import { useAppStore } from '@/store';
import { StatCard } from '@/components/StatCard';
import { StatusDot } from '@/components/StatusDot';
import { ProgressBar } from '@/components/ProgressBar';
import { cn } from '@/utils/cn';

export function HardwareSynapse() {
  const [selectedDevice, setSelectedDevice] = useState<string | null>(null);
  const { devices, controlDevice } = useAppStore();

  const getDeviceIcon = (type: string) => {
    switch (type) {
      case 'microscope':
        return '🔬';
      case 'centrifuge':
        return '🌪️';
      case 'pcr':
        return '🧬';
      case 'robot':
        return '🤖';
      case 'spectrometer':
        return '💡';
      case 'incubator':
        return '🌡️';
      default:
        return '🔧';
    }
  };

  const selectedDeviceData = devices.find((d) => d.id === selectedDevice);

  return (
    <div className="space-y-8 fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-serif font-semibold text-charcoal-700 gold-accent pb-2">
            Hardware Synapse
          </h2>
          <p className="text-charcoal-400 mt-3">Device management and control systems</p>
        </div>
        <div className="flex gap-3">
          <button className="btn-secondary-premium flex items-center gap-2">
            <Download className="w-4 h-4" />
            Export Report
          </button>
          <button className="btn-premium flex items-center gap-2">
            <Plus className="w-4 h-4" />
            Add Device
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-6">
        <StatCard title="Total Devices" value="27" trend="3 online" trendUp={true} icon="🔌" />
        <StatCard title="Active Workstations" value="18" trend="67%" trendUp={true} icon="💻" />
        <StatCard title="System Uptime" value="99.7%" trend="+0.2%" trendUp={true} icon="⏱️" />
        <StatCard title="Active Alerts" value="2" trend="-1" trendUp={true} icon="🔔" />
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-3 gap-8">
        {/* Device Grid */}
        <div className="col-span-2">
          <div className="premium-card p-6">
            <h3 className="text-xl font-serif font-semibold text-charcoal-700 mb-6">
              Device Status
            </h3>
            <div className="grid grid-cols-3 gap-4">
              {devices.map((device) => (
                <div
                  key={device.id}
                  onClick={() => setSelectedDevice(device.id)}
                  className={cn(
                    'premium-card p-5 cursor-pointer transition-all',
                    selectedDevice === device.id && 'ring-2 ring-gold/30'
                  )}
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="w-12 h-12 rounded-xl bg-cream-100 flex items-center justify-center text-2xl">
                      {getDeviceIcon(device.type)}
                    </div>
                    <StatusDot status={device.status} />
                  </div>
                  <p className="text-sm font-medium text-charcoal-700">{device.name}</p>
                  <p className="text-xs text-charcoal-400 capitalize mb-4">{device.type}</p>
                  <div className="flex justify-between text-xs mb-2">
                    <span className="text-charcoal-400">{Math.round(device.temp)}°C</span>
                    <span className="text-gold font-medium">{Math.round(device.utilization)}%</span>
                  </div>
                  <ProgressBar progress={device.utilization} />
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Device Details */}
        <div className="premium-card p-6">
          <h3 className="text-xl font-serif font-semibold text-charcoal-700 mb-6">
            {selectedDeviceData ? selectedDeviceData.name : 'Device Details'}
          </h3>

          {selectedDeviceData ? (
            <div className="space-y-6">
              {/* Metrics */}
              <div className="grid grid-cols-3 gap-3">
                <div className="text-center p-4 bg-cream-50 rounded-xl border border-cream-200">
                  <p className="text-2xl font-serif font-semibold text-gold">
                    {Math.round(selectedDeviceData.temp)}°C
                  </p>
                  <p className="text-xs text-charcoal-400 mt-1">Temperature</p>
                </div>
                <div className="text-center p-4 bg-cream-50 rounded-xl border border-cream-200">
                  <p className="text-2xl font-serif font-semibold text-gold">
                    {Math.round(selectedDeviceData.utilization)}%
                  </p>
                  <p className="text-xs text-charcoal-400 mt-1">Utilization</p>
                </div>
                <div className="text-center p-4 bg-cream-50 rounded-xl border border-cream-200">
                  <p className="text-2xl font-serif font-semibold text-green-600">2.4k</p>
                  <p className="text-xs text-charcoal-400 mt-1">Cycles</p>
                </div>
              </div>

              {/* Specifications */}
              <div>
                <p className="text-sm text-charcoal-500 mb-3 font-medium">Specifications</p>
                <div className="space-y-3 text-sm">
                  <div className="flex justify-between py-2 border-b border-cream-200">
                    <span className="text-charcoal-400">Model</span>
                    <span className="text-charcoal-700 font-medium">{selectedDeviceData.model}</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-cream-200">
                    <span className="text-charcoal-400">Serial</span>
                    <span className="text-charcoal-700 font-mono">{selectedDeviceData.serialNumber}</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-cream-200">
                    <span className="text-charcoal-400">Firmware</span>
                    <span className="text-charcoal-700 font-medium">{selectedDeviceData.firmware}</span>
                  </div>
                  <div className="flex justify-between py-2">
                    <span className="text-charcoal-400">Last Maintenance</span>
                    <span className="text-charcoal-700 font-medium">{selectedDeviceData.lastMaintenance}</span>
                  </div>
                </div>
              </div>

              {/* Controls */}
              <div className="flex gap-3">
                <button
                  onClick={() => controlDevice(selectedDeviceData.id, 'start')}
                  disabled={selectedDeviceData.status === 'busy'}
                  className="btn-premium flex-1 flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  <Play className="w-4 h-4" />
                  Start
                </button>
                <button
                  onClick={() => controlDevice(selectedDeviceData.id, 'stop')}
                  disabled={selectedDeviceData.status !== 'busy'}
                  className="btn-secondary-premium flex-1 flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  <Square className="w-4 h-4" />
                  Stop
                </button>
              </div>
            </div>
          ) : (
            <div className="text-center py-12 text-charcoal-400">
              <p>Select a device to view details</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}