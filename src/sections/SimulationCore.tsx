import { useState } from 'react';
import { Plus, Play, Pause, RotateCcw } from 'lucide-react';
import { useAppStore } from '@/store';
import { StatusDot } from '@/components/StatusDot';
import { Badge } from '@/components/Badge';
import { ProgressBar } from '@/components/ProgressBar';
import { cn } from '@/utils/cn';

export function SimulationCore() {
  const [selectedExperiment, setSelectedExperiment] = useState<string | null>(null);
  const { experiments, dataSources, mlModels, startExperiment, stopExperiment, pauseExperiment } = useAppStore();

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'running':
        return 'border-l-green-500';
      case 'failed':
        return 'border-l-red-500';
      case 'completed':
        return 'border-l-gold';
      default:
        return 'border-l-gray-300';
    }
  };

  return (
    <div className="space-y-8 fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-serif font-semibold text-charcoal-700 gold-accent pb-2">
            Simulation Core
          </h2>
          <p className="text-charcoal-400 mt-3">Simulations, data sources, and ML models</p>
        </div>
        <button className="btn-premium flex items-center gap-2">
          <Plus className="w-4 h-4" />
          New Simulation
        </button>
      </div>

      {/* Running Simulations */}
      <div className="premium-card p-6">
        <h3 className="text-xl font-serif font-semibold text-charcoal-700 mb-6">
          Running Simulations
        </h3>
        <div className="grid grid-cols-3 gap-6">
          {experiments.map((sim) => (
            <div
              key={sim.id}
              className={cn(
                'premium-card p-5 border-l-4 cursor-pointer transition-all',
                getStatusColor(sim.status),
                selectedExperiment === sim.id && 'ring-2 ring-gold/30'
              )}
              onClick={() => setSelectedExperiment(selectedExperiment === sim.id ? null : sim.id)}
            >
              <div className="flex items-start justify-between mb-4">
                <div>
                  <p className="text-sm font-medium text-charcoal-700">{sim.name}</p>
                  <div className="flex items-center gap-2 mt-2">
                    <StatusDot status={sim.status} />
                    <span className="text-xs text-charcoal-400 capitalize">{sim.status}</span>
                  </div>
                </div>
                <span className="text-xs text-charcoal-400 font-mono">{sim.eta}</span>
              </div>
              <ProgressBar progress={sim.progress} />
              <div className="flex justify-between mt-4 text-xs text-charcoal-400">
                <span>CPU: {Math.round(sim.cpu)}%</span>
                <span>MEM: {Math.round(sim.memory)}%</span>
              </div>

              {selectedExperiment === sim.id && sim.status === 'running' && (
                <div className="flex gap-2 mt-4 pt-4 border-t border-cream-200">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      pauseExperiment(sim.id);
                    }}
                    className="flex-1 btn-secondary-premium flex items-center justify-center gap-2 py-2"
                  >
                    <Pause className="w-4 h-4" />
                    Pause
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      stopExperiment(sim.id);
                    }}
                    className="flex-1 bg-red-100 text-red-600 border border-red-200 rounded-xl flex items-center justify-center gap-2 py-2 hover:bg-red-200 transition-colors"
                  >
                    <RotateCcw className="w-4 h-4" />
                    Stop
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Three Column Section */}
      <div className="grid grid-cols-3 gap-8">
        {/* Data Sources */}
        <div className="premium-card p-6">
          <h3 className="text-xl font-serif font-semibold text-charcoal-700 mb-6">
            Data Sources
          </h3>
          <div className="space-y-4">
            {dataSources.map((source) => (
              <div
                key={source.id}
                className="flex items-center justify-between p-4 bg-cream-50 rounded-xl border border-cream-200"
              >
                <div className="flex items-center gap-3">
                  <div
                    className={cn(
                      'w-2 h-2 rounded-full',
                      source.status === 'connected'
                        ? 'bg-green-500'
                        : source.status === 'syncing'
                        ? 'bg-amber-400 animate-pulse'
                        : 'bg-red-500'
                    )}
                  />
                  <div>
                    <p className="text-sm text-charcoal-700 font-medium">{source.name}</p>
                    <p className="text-xs text-charcoal-400">{source.type}</p>
                  </div>
                </div>
                <span className="text-xs text-charcoal-400 font-mono">{source.records}</span>
              </div>
            ))}
          </div>
        </div>

        {/* ML Models */}
        <div className="premium-card p-6">
          <h3 className="text-xl font-serif font-semibold text-charcoal-700 mb-6">
            ML Models
          </h3>
          <div className="space-y-4">
            {mlModels.map((model) => (
              <div key={model.id} className="p-4 bg-cream-50 rounded-xl border border-cream-200">
                <div className="flex justify-between items-center mb-3">
                  <span className="text-sm text-charcoal-700 font-medium">{model.name}</span>
                  <Badge variant={model.status === 'deployed' ? 'green' : 'amber'}>
                    {model.status}
                  </Badge>
                </div>
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-xs text-charcoal-400">Accuracy:</span>
                  <span className="text-sm text-gold font-mono font-medium">{model.accuracy}%</span>
                </div>
                <ProgressBar progress={model.accuracy} />
              </div>
            ))}
          </div>
        </div>

        {/* Compute Resources */}
        <div className="premium-card p-6">
          <h3 className="text-xl font-serif font-semibold text-charcoal-700 mb-6">
            Compute Resources
          </h3>
          <div className="space-y-6">
            <div>
              <div className="flex justify-between mb-3">
                <span className="text-sm text-charcoal-600">GPU Cluster</span>
                <span className="text-sm text-gold font-mono font-medium">78%</span>
              </div>
              <div className="h-20 bg-cream-100 rounded-xl overflow-hidden relative">
                <svg viewBox="0 0 100 40" className="w-full h-full" preserveAspectRatio="none">
                  <path
                    d="M0,35 Q10,30 20,32 T40,25 T60,28 T80,15 T100,20 L100,40 L0,40 Z"
                    fill="rgba(212,175,55,0.2)"
                    stroke="#D4AF37"
                    strokeWidth="0.5"
                  />
                </svg>
              </div>
            </div>
            <div>
              <div className="flex justify-between mb-3">
                <span className="text-sm text-charcoal-600">Memory</span>
                <span className="text-sm text-gold font-mono font-medium">64%</span>
              </div>
              <div className="h-4 bg-cream-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-gold-light to-gold-dark"
                  style={{ width: '64%' }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Logs */}
      <div className="premium-card p-6">
        <h3 className="text-xl font-serif font-semibold text-charcoal-700 mb-6">
          Simulation Logs
        </h3>
        <div className="bg-charcoal-800 rounded-xl p-5 font-mono text-sm h-48 overflow-auto">
          <div className="flex gap-4 mb-2">
            <span className="text-charcoal-400">14:32:15</span>
            <span className="text-gold-light">[INFO]</span>
            <span className="text-cream-200">Simulation &quot;Protein Folding&quot; started</span>
          </div>
          <div className="flex gap-4 mb-2">
            <span className="text-charcoal-400">14:31:42</span>
            <span className="text-green-400">[SUCCESS]</span>
            <span className="text-cream-200">Genome Sequencing completed successfully</span>
          </div>
          <div className="flex gap-4 mb-2">
            <span className="text-charcoal-400">14:30:18</span>
            <span className="text-amber-400">[WARN]</span>
            <span className="text-cream-200">High memory usage detected on GPU-2</span>
          </div>
          <div className="flex gap-4 mb-2">
            <span className="text-charcoal-400">14:28:55</span>
            <span className="text-gold-light">[INFO]</span>
            <span className="text-cream-200">Data source &quot;NCBI&quot; synced - 2,847 new records</span>
          </div>
          <div className="flex gap-4 mb-2">
            <span className="text-charcoal-400">14:25:33</span>
            <span className="text-red-400">[ERROR]</span>
            <span className="text-cream-200">Cell Culture Analysis failed - timeout</span>
          </div>
          <span className="text-gold-light animate-pulse">_</span>
        </div>
      </div>
    </div>
  );
}