import { useState } from 'react';
import { Plus, Play, Pause, Square } from 'lucide-react';
import { useAppStore } from '@/store';
import { StatusDot } from '@/components/StatusDot';
import { Badge } from '@/components/Badge';
import { ProgressBar } from '@/components/ProgressBar';
import { cn } from '@/utils/cn';

export function AutonomousOrchestrator() {
  const [selectedWorkflow, setSelectedWorkflow] = useState<string | null>(null);
  const { workflows, agents, executeWorkflow, pauseWorkflow, stopWorkflow } = useAppStore();

  const metrics = [
    { label: 'Cost per Experiment', value: '$47.50', color: 'text-gold' },
    { label: 'Monthly Revenue', value: '$124K', color: 'text-green-600' },
    { label: 'Automation Savings', value: '$38K', color: 'text-gold' },
    { label: 'ROI', value: '247%', color: 'text-gold-dark' },
  ];

  return (
    <div className="space-y-8 fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-serif font-semibold text-charcoal-700 gold-accent pb-2">
            Autonomous Orchestrator
          </h2>
          <p className="text-charcoal-400 mt-3">Workflow automation and business intelligence</p>
        </div>
        <button className="btn-premium flex items-center gap-2">
          <Plus className="w-4 h-4" />
          Create Workflow
        </button>
      </div>

      {/* Workflow Visualizer */}
      <div className="premium-card p-8">
        <h3 className="text-xl font-serif font-semibold text-charcoal-700 mb-6">
          Active Workflow
        </h3>
        <div className="relative h-48 flex items-center justify-center">
          <svg viewBox="0 0 700 150" className="w-full">
            <defs>
              <linearGradient id="goldLine" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#D4AF37" />
                <stop offset="100%" stopColor="#C9A227" />
              </linearGradient>
              <filter id="nodeGlow">
                <feGaussianBlur stdDeviation="2" result="coloredBlur"/>
                <feMerge>
                  <feMergeNode in="coloredBlur"/>
                  <feMergeNode in="SourceGraphic"/>
                </feMerge>
              </filter>
            </defs>

            <line x1="75" y1="75" x2="175" y2="75" stroke="url(#goldLine)" strokeWidth="2" strokeDasharray="5,5">
              <animate attributeName="stroke-dashoffset" from="0" to="10" dur="2s" repeatCount="indefinite" />
            </line>
            <line x1="225" y1="75" x2="325" y2="75" stroke="url(#goldLine)" strokeWidth="2" strokeDasharray="5,5">
              <animate attributeName="stroke-dashoffset" from="0" to="10" dur="2s" repeatCount="indefinite" />
            </line>
            <line x1="375" y1="75" x2="475" y2="75" stroke="url(#goldLine)" strokeWidth="2" strokeDasharray="5,5">
              <animate attributeName="stroke-dashoffset" from="0" to="10" dur="2s" repeatCount="indefinite" />
            </line>
            <line x1="525" y1="75" x2="625" y2="75" stroke="url(#goldLine)" strokeWidth="2" strokeDasharray="5,5">
              <animate attributeName="stroke-dashoffset" from="0" to="10" dur="2s" repeatCount="indefinite" />
            </line>

            <circle cx="50" cy="75" r="25" fill="white" stroke="#D4AF37" strokeWidth="2" filter="url(#nodeGlow)" />
            <text x="50" y="79" textAnchor="middle" fill="#B8941F" fontSize="10" fontWeight="600">Start</text>

            <circle cx="200" cy="75" r="25" fill="white" stroke="#D4AF37" strokeWidth="3" filter="url(#nodeGlow)">
              <animate attributeName="r" values="25;28;25" dur="2s" repeatCount="indefinite" />
            </circle>
            <text x="200" y="79" textAnchor="middle" fill="#B8941F" fontSize="9" fontWeight="600">Extract</text>

            <circle cx="350" cy="75" r="25" fill="white" stroke="#C4B7A6" strokeWidth="2" filter="url(#nodeGlow)" />
            <text x="350" y="79" textAnchor="middle" fill="#6B6B6B" fontSize="9" fontWeight="600">Analyze</text>

            <circle cx="500" cy="75" r="25" fill="white" stroke="#C4B7A6" strokeWidth="2" filter="url(#nodeGlow)" />
            <text x="500" y="79" textAnchor="middle" fill="#6B6B6B" fontSize="9" fontWeight="600">Process</text>

            <circle cx="650" cy="75" r="25" fill="white" stroke="#10B981" strokeWidth="2" filter="url(#nodeGlow)" />
            <text x="650" y="79" textAnchor="middle" fill="#10B981" fontSize="10" fontWeight="600">Done</text>

            <text x="350" y="130" textAnchor="middle" fill="#2D2D2D" fontSize="14" fontFamily="Playfair Display" fontWeight="600">
              Progress: 67%
            </text>
            <rect x="250" y="140" width="200" height="8" fill="#F2EEE6" rx="4" />
            <rect x="250" y="140" width="134" height="8" fill="url(#goldLine)" rx="4">
              <animate attributeName="width" values="130;138;130" dur="2s" repeatCount="indefinite" />
            </rect>
          </svg>
        </div>
      </div>

      {/* Three Column Section */}
      <div className="grid grid-cols-3 gap-8">
        {/* Active Workflows */}
        <div className="premium-card p-6">
          <h3 className="text-xl font-serif font-semibold text-charcoal-700 mb-6">
            Active Workflows
          </h3>
          <div className="space-y-4">
            {workflows.map((workflow) => (
              <div
                key={workflow.id}
                onClick={() => setSelectedWorkflow(selectedWorkflow === workflow.id ? null : workflow.id)}
                className={cn(
                  'p-4 bg-cream-50 rounded-xl border border-cream-200 cursor-pointer transition-all',
                  selectedWorkflow === workflow.id && 'ring-2 ring-gold/30'
                )}
              >
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm text-charcoal-700 font-medium">{workflow.name}</span>
                  {workflow.status === 'running' && (
                    <div className="flex gap-2">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          pauseWorkflow(workflow.id);
                        }}
                        className="p-1.5 hover:bg-white rounded-lg transition-colors"
                      >
                        <Pause className="w-4 h-4" />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          stopWorkflow(workflow.id);
                        }}
                        className="p-1.5 hover:bg-red-50 text-red-500 rounded-lg transition-colors"
                      >
                        <Square className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>
                <p className="text-xs text-charcoal-400 mb-3">
                  {workflow.currentStep} • {workflow.eta}
                </p>
                <ProgressBar progress={workflow.progress} />
              </div>
            ))}
          </div>
        </div>

        {/* Business Metrics */}
        <div className="premium-card p-6">
          <h3 className="text-xl font-serif font-semibold text-charcoal-700 mb-6">
            Business Metrics
          </h3>
          <div className="space-y-4">
            {metrics.map((metric) => (
              <div
                key={metric.label}
                className="flex items-center justify-between p-4 bg-cream-50 rounded-xl border border-cream-200"
              >
                <span className="text-sm text-charcoal-500">{metric.label}</span>
                <span className={cn('text-lg font-serif font-semibold', metric.color)}>
                  {metric.value}
                </span>
              </div>
            ))}
          </div>
          <div className="h-24 mt-6 bg-cream-100 rounded-xl overflow-hidden">
            <svg viewBox="0 0 100 40" className="w-full h-full" preserveAspectRatio="none">
              <path
                d="M0,35 Q10,30 20,28 T40,25 T60,20 T80,18 T100,10 L100,40 L0,40 Z"
                fill="rgba(16,185,129,0.2)"
                stroke="#10B981"
                strokeWidth="0.5"
              />
            </svg>
          </div>
        </div>

        {/* Agent Status */}
        <div className="premium-card p-6">
          <h3 className="text-xl font-serif font-semibold text-charcoal-700 mb-6">
            Agent Status
          </h3>
          <div className="space-y-4">
            {agents.map((agent) => (
              <div
                key={agent.id}
                className="flex items-center justify-between p-4 bg-cream-50 rounded-xl border border-cream-200"
              >
                <div className="flex items-center gap-3">
                  <StatusDot status={agent.status === 'active' ? 'online' : 'offline'} size="sm" />
                  <div>
                    <p className="text-sm text-charcoal-700 font-medium">{agent.name}</p>
                    <p className="text-xs text-charcoal-400">Queue: {agent.queue}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-mono text-gold font-medium">{agent.health}%</p>
                  <div className="w-20 h-2 bg-cream-200 rounded-full mt-1">
                    <div
                      className="h-full bg-gradient-to-r from-gold-light to-gold-dark rounded-full"
                      style={{ width: `${agent.health}%` }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}