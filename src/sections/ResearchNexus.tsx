import { useState } from 'react';
import { Plus } from 'lucide-react';
import { useAppStore } from '@/store';
import { StatCard } from '@/components/StatCard';
import { Badge } from '@/components/Badge';
import { ProgressBar } from '@/components/ProgressBar';
import { cn } from '@/utils/cn';

export function ResearchNexus() {
  const [selectedCollaboration, setSelectedCollaboration] = useState<string | null>(null);

  const collaborations = [
    { labs: 'MIT + SYNAPSE', project: 'Quantum ML Algorithms', status: 'active', description: 'Developing quantum-enhanced machine learning algorithms for protein folding prediction.' },
    { labs: 'Stanford + NIH', project: 'Genomic Data Analysis', status: 'pending', description: 'Large-scale genomic data analysis for cancer research.' },
    { labs: 'DeepMind + CERN', project: 'Particle Physics AI', status: 'active', description: 'AI-driven particle detection and classification systems.' },
    { labs: 'OpenAI + SYNAPSE', project: 'Protein Folding', status: 'completed', description: 'Completed project on advanced protein structure prediction.' },
  ];

  const pipelineStages = [
    { stage: 'Data Collection', throughput: '1.2 TB/day', status: 'complete', progress: 100 },
    { stage: 'Analysis', throughput: '847 GB/day', status: 'processing', progress: 65 },
    { stage: 'Model Training', throughput: '156 models/day', status: 'processing', progress: 65 },
    { stage: 'Publication', throughput: '23 papers/day', status: 'idle', progress: 0 },
  ];

  return (
    <div className="space-y-8 fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-serif font-semibold text-charcoal-700 gold-accent pb-2">
            Research Nexus
          </h2>
          <p className="text-charcoal-400 mt-3">
            Lab connections, collaborations, and research flows
          </p>
        </div>
        <button className="btn-premium flex items-center gap-2">
          <Plus className="w-4 h-4" />
          New Collaboration
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-6">
        <StatCard title="Active Collaborations" value="156" trend="12.5%" trendUp={true} icon="🤝" />
        <StatCard title="Research Papers" value="2,847" trend="8.3%" trendUp={true} icon="📄" />
        <StatCard title="Cross-Lab Projects" value="89" trend="15.2%" trendUp={true} icon="🔬" />
      </div>

      {/* Network Graph */}
      <div className="premium-card p-8">
        <h3 className="text-xl font-serif font-semibold text-charcoal-700 mb-6">
          Research Network
        </h3>
        <div className="relative h-80 flex items-center justify-center">
          <svg viewBox="0 0 800 300" className="w-full h-full">
            <defs>
              <linearGradient id="edgeGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#D4AF37" stopOpacity="0.4" />
                <stop offset="100%" stopColor="#C9A227" stopOpacity="0.4" />
              </linearGradient>
              <filter id="glow">
                <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
                <feMerge>
                  <feMergeNode in="coloredBlur"/>
                  <feMergeNode in="SourceGraphic"/>
                </feMerge>
              </filter>
            </defs>

            {/* Edges */}
            <line x1="100" y1="150" x2="250" y2="100" stroke="url(#edgeGradient)" strokeWidth="2" strokeDasharray="5,5">
              <animate attributeName="stroke-dashoffset" from="0" to="10" dur="3s" repeatCount="indefinite" />
            </line>
            <line x1="100" y1="150" x2="250" y2="200" stroke="url(#edgeGradient)" strokeWidth="2" strokeDasharray="5,5">
              <animate attributeName="stroke-dashoffset" from="0" to="10" dur="3s" repeatCount="indefinite" />
            </line>
            <line x1="250" y1="100" x2="400" y2="150" stroke="url(#edgeGradient)" strokeWidth="2" />
            <line x1="250" y1="200" x2="400" y2="150" stroke="url(#edgeGradient)" strokeWidth="2" />
            <line x1="400" y1="150" x2="550" y2="100" stroke="url(#edgeGradient)" strokeWidth="2" strokeDasharray="5,5">
              <animate attributeName="stroke-dashoffset" from="10" to="0" dur="3s" repeatCount="indefinite" />
            </line>
            <line x1="400" y1="150" x2="550" y2="200" stroke="url(#edgeGradient)" strokeWidth="2" />
            <line x1="550" y1="100" x2="700" y2="150" stroke="url(#edgeGradient)" strokeWidth="2" />
            <line x1="550" y1="200" x2="700" y2="150" stroke="url(#edgeGradient)" strokeWidth="2" strokeDasharray="5,5">
              <animate attributeName="stroke-dashoffset" from="10" to="0" dur="3s" repeatCount="indefinite" />
            </line>

            {/* Nodes */}
            <circle cx="100" cy="150" r="25" fill="white" stroke="#D4AF37" strokeWidth="2" filter="url(#glow)">
              <animate attributeName="r" values="25;27;25" dur="4s" repeatCount="indefinite" />
            </circle>
            <text x="100" y="155" textAnchor="middle" fill="#B8941F" fontSize="10" fontWeight="600">MIT</text>

            <circle cx="250" cy="100" r="20" fill="white" stroke="#D4AF37" strokeWidth="2" filter="url(#glow)">
              <animate attributeName="r" values="20;22;20" dur="3.5s" repeatCount="indefinite" />
            </circle>
            <text x="250" y="104" textAnchor="middle" fill="#B8941F" fontSize="9" fontWeight="600">Stanford</text>

            <circle cx="250" cy="200" r="20" fill="white" stroke="#C4B7A6" strokeWidth="2" filter="url(#glow)" />
            <text x="250" y="204" textAnchor="middle" fill="#6B6B6B" fontSize="9" fontWeight="600">DeepMind</text>

            <circle cx="400" cy="150" r="35" fill="white" stroke="#D4AF37" strokeWidth="3" filter="url(#glow)">
              <animate attributeName="r" values="35;38;35" dur="3s" repeatCount="indefinite" />
            </circle>
            <text x="400" y="155" textAnchor="middle" fill="#B8941F" fontSize="14" fontWeight="700" fontFamily="Playfair Display">SYNAPSE</text>

            <circle cx="550" cy="100" r="20" fill="white" stroke="#D4AF37" strokeWidth="2" filter="url(#glow)" />
            <text x="550" y="104" textAnchor="middle" fill="#B8941F" fontSize="9" fontWeight="600">OpenAI</text>

            <circle cx="550" cy="200" r="20" fill="white" stroke="#C4B7A6" strokeWidth="2" filter="url(#glow)" />
            <text x="550" y="204" textAnchor="middle" fill="#6B6B6B" fontSize="9" fontWeight="600">NIH</text>

            <circle cx="700" cy="150" r="22" fill="white" stroke="#D4AF37" strokeWidth="2" filter="url(#glow)">
              <animate attributeName="r" values="22;24;22" dur="4s" repeatCount="indefinite" />
            </circle>
            <text x="700" y="155" textAnchor="middle" fill="#B8941F" fontSize="10" fontWeight="600">CERN</text>
          </svg>
        </div>
      </div>

      {/* Bottom Section */}
      <div className="grid grid-cols-2 gap-8">
        {/* Collaborations */}
        <div className="premium-card p-6">
          <h3 className="text-xl font-serif font-semibold text-charcoal-700 mb-6">
            Recent Collaborations
          </h3>
          <div className="space-y-4">
            {collaborations.map((item) => (
              <div
                key={item.project}
                onClick={() => setSelectedCollaboration(selectedCollaboration === item.project ? null : item.project)}
                className={cn(
                  'p-4 bg-cream-50 rounded-xl border border-cream-200 cursor-pointer transition-all',
                  selectedCollaboration === item.project && 'ring-2 ring-gold/30'
                )}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-charcoal-700 font-medium">{item.labs}</p>
                    <p className="text-xs text-charcoal-400 mt-1">{item.project}</p>
                  </div>
                  <Badge
                    variant={
                      item.status === 'active'
                        ? 'green'
                        : item.status === 'pending'
                        ? 'amber'
                        : 'gold'
                    }
                  >
                    {item.status}
                  </Badge>
                </div>
                {selectedCollaboration === item.project && (
                  <p className="text-sm text-charcoal-500 mt-3 pt-3 border-t border-cream-200">
                    {item.description}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Pipeline */}
        <div className="premium-card p-6">
          <h3 className="text-xl font-serif font-semibold text-charcoal-700 mb-6">
            Research Pipeline
          </h3>
          <div className="space-y-6">
            {pipelineStages.map((item) => (
              <div key={item.stage} className="flex items-center gap-4">
                <div
                  className={cn(
                    'w-3 h-3 rounded-full',
                    item.status === 'complete'
                      ? 'bg-green-500'
                      : item.status === 'processing'
                      ? 'bg-gold'
                      : 'bg-gray-300'
                  )}
                />
                <div className="flex-1">
                  <div className="flex justify-between mb-2">
                    <span className="text-sm text-charcoal-700 font-medium">{item.stage}</span>
                    <span className="text-xs text-charcoal-400 font-mono">{item.throughput}</span>
                  </div>
                  <ProgressBar progress={item.progress} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}