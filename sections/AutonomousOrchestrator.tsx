'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  ReferenceLine,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import {
  Zap,
  Play,
  Pause,
  Square,
  Clock,
  TrendingUp,
  TrendingDown,
  DollarSign,
  Cpu,
  Activity,
  CheckCircle2,
  AlertCircle,
  XCircle,
  Timer,
  BarChart3,
  Target,
  Layers,
  GitBranch,
  Workflow,
  ChevronRight,
  Sparkles,
  Calendar,
  ArrowRight,
  Bot,
  Terminal,
  Database,
  Brain,
  Shield,
  MessageSquare,
  Settings,
} from 'lucide-react';

// =============================================================================
// TYPES & INTERFACES
// =============================================================================

interface WorkflowNode {
  id: string;
  type: 'start' | 'task' | 'decision' | 'end';
  label: string;
  x: number;
  y: number;
  status: 'pending' | 'active' | 'completed' | 'error';
}

interface WorkflowEdge {
  id: string;
  from: string;
  to: string;
  status: 'inactive' | 'active' | 'completed';
}

interface Workflow {
  id: string;
  name: string;
  progress: number;
  status: 'running' | 'paused' | 'completed' | 'error';
  currentStep: string;
  eta: string;
  startedAt: Date;
}

interface BusinessMetric {
  label: string;
  value: number;
  change: number;
  prefix?: string;
  suffix?: string;
}

interface RoadmapItem {
  id: string;
  title: string;
  quarter: string;
  status: 'completed' | 'in-progress' | 'upcoming';
  description: string;
}

interface Agent {
  id: string;
  name: string;
  icon: React.ElementType;
  status: 'active' | 'idle' | 'error';
  lastAction: string;
  queueDepth: number;
  health: number;
  logs: string[];
}

// =============================================================================
// MOCK DATA
// =============================================================================

const initialWorkflowNodes: WorkflowNode[] = [
  { id: 'start', type: 'start', label: 'Start', x: 50, y: 200, status: 'completed' },
  { id: 'validate', type: 'task', label: 'Validate Input', x: 200, y: 200, status: 'completed' },
  { id: 'decide', type: 'decision', label: 'Decision', x: 350, y: 200, status: 'active' },
  { id: 'process-a', type: 'task', label: 'Process A', x: 500, y: 120, status: 'pending' },
  { id: 'process-b', type: 'task', label: 'Process B', x: 500, y: 280, status: 'pending' },
  { id: 'merge', type: 'task', label: 'Merge Results', x: 650, y: 200, status: 'pending' },
  { id: 'end', type: 'end', label: 'Complete', x: 800, y: 200, status: 'pending' },
];

const initialWorkflowEdges: WorkflowEdge[] = [
  { id: 'e1', from: 'start', to: 'validate', status: 'completed' },
  { id: 'e2', from: 'validate', to: 'decide', status: 'completed' },
  { id: 'e3', from: 'decide', to: 'process-a', status: 'active' },
  { id: 'e4', from: 'decide', to: 'process-b', status: 'inactive' },
  { id: 'e5', from: 'process-a', to: 'merge', status: 'inactive' },
  { id: 'e6', from: 'process-b', to: 'merge', status: 'inactive' },
  { id: 'e7', from: 'merge', to: 'end', status: 'inactive' },
];

const initialWorkflows: Workflow[] = [
  { id: 'wf1', name: 'Experiment Pipeline', progress: 67, status: 'running', currentStep: 'Data Processing', eta: '2m 34s', startedAt: new Date() },
  { id: 'wf2', name: 'Model Training', progress: 34, status: 'running', currentStep: 'Feature Engineering', eta: '15m 20s', startedAt: new Date() },
  { id: 'wf3', name: 'Data Ingestion', progress: 100, status: 'completed', currentStep: 'Complete', eta: 'Done', startedAt: new Date() },
  { id: 'wf4', name: 'Report Generation', progress: 12, status: 'paused', currentStep: 'Gathering Metrics', eta: 'Paused', startedAt: new Date() },
];

const costTrendData = [
  { month: 'Jan', cost: 4500, revenue: 3200 },
  { month: 'Feb', cost: 4200, revenue: 4100 },
  { month: 'Mar', cost: 3800, revenue: 5200 },
  { month: 'Apr', cost: 3500, revenue: 6800 },
  { month: 'May', cost: 3200, revenue: 8500 },
  { month: 'Jun', cost: 2900, revenue: 10200 },
];

const resourceUtilData = [
  { name: 'Compute', value: 45, color: '#00F0FF' },
  { name: 'Storage', value: 25, color: '#8B5CF6' },
  { name: 'Network', value: 20, color: '#FF006E' },
  { name: 'Other', value: 10, color: '#6B7280' },
];

const roadmapData: RoadmapItem[] = [
  { id: 'r1', title: 'Core Platform Launch', quarter: 'Q1 2024', status: 'completed', description: 'Initial release with basic workflow automation' },
  { id: 'r2', title: 'AI Agent Integration', quarter: 'Q1 2024', status: 'completed', description: '6 autonomous agents deployed' },
  { id: 'r3', title: 'Advanced Analytics', quarter: 'Q2 2024', status: 'in-progress', description: 'Real-time metrics and business intelligence' },
  { id: 'r4', title: 'Multi-Cloud Support', quarter: 'Q2 2024', status: 'in-progress', description: 'AWS, GCP, Azure deployment options' },
  { id: 'r5', title: 'Auto-Scaling', quarter: 'Q3 2024', status: 'upcoming', description: 'Dynamic resource allocation' },
  { id: 'r6', title: 'Enterprise Security', quarter: 'Q3 2024', status: 'upcoming', description: 'SOC2, HIPAA compliance' },
  { id: 'r7', title: 'Global CDN', quarter: 'Q4 2024', status: 'upcoming', description: 'Edge computing worldwide' },
];

const initialAgents: Agent[] = [
  { id: 'agent1', name: 'Data Processor', icon: Database, status: 'active', lastAction: 'Processed 1.2M records', queueDepth: 3, health: 98, logs: ['[10:42:01] Batch processing started', '[10:42:15] Records validated', '[10:42:30] Writing to storage'] },
  { id: 'agent2', name: 'ML Trainer', icon: Brain, status: 'active', lastAction: 'Training epoch 45/100', queueDepth: 1, health: 95, logs: ['[10:40:00] Model training initiated', '[10:41:30] Epoch 44 complete', '[10:42:00] Loss: 0.0234'] },
  { id: 'agent3', name: 'Security Monitor', icon: Shield, status: 'active', lastAction: 'Scanning for threats', queueDepth: 0, health: 100, logs: ['[10:42:00] Security scan started', '[10:42:15] No threats detected', '[10:42:30] Scan complete'] },
  { id: 'agent4', name: 'API Gateway', icon: Layers, status: 'idle', lastAction: 'Waiting for requests', queueDepth: 0, health: 100, logs: ['[10:30:00] Gateway initialized', '[10:35:00] Health check passed', '[10:40:00] Idle mode'] },
  { id: 'agent5', name: 'Message Broker', icon: MessageSquare, status: 'active', lastAction: 'Routing 234 messages', queueDepth: 12, health: 92, logs: ['[10:42:00] Message queue active', '[10:42:10] 200 msgs routed', '[10:42:20] Queue depth: 12'] },
  { id: 'agent6', name: 'Orchestrator', icon: Settings, status: 'active', lastAction: 'Coordinating workflows', queueDepth: 5, health: 97, logs: ['[10:42:00] Workflow sync started', '[10:42:15] 4 workflows active', '[10:42:30] Resources allocated'] },
];

// =============================================================================
// WORKFLOW VISUALIZER COMPONENT
// =============================================================================

const WorkflowVisualizer: React.FC = () => {
  const [nodes, setNodes] = useState<WorkflowNode[]>(initialWorkflowNodes);
  const [edges, setEdges] = useState<WorkflowEdge[]>(initialWorkflowEdges);
  const [particles, setParticles] = useState<{ id: number; edgeId: string; progress: number }[]>([]);
  const svgRef = useRef<SVGSVGElement>(null);

  // Simulate workflow progress
  useEffect(() => {
    const interval = setInterval(() => {
      setNodes(prev => prev.map(node => {
        if (node.status === 'active') {
          // Randomly complete active nodes
          if (Math.random() > 0.7) {
            return { ...node, status: 'completed' as const };
          }
        }
        return node;
      }));

      setEdges(prev => prev.map(edge => {
        if (edge.status === 'active') {
          if (Math.random() > 0.6) {
            return { ...edge, status: 'completed' as const };
          }
        }
        return edge;
      }));
    }, 2000);

    return () => clearInterval(interval);
  }, []);

  // Create flowing particles on active edges
  useEffect(() => {
    const activeEdges = edges.filter(e => e.status === 'active' || e.status === 'completed');
    const newParticles = activeEdges.flatMap((edge, idx) => {
      const fromNode = nodes.find(n => n.id === edge.from);
      const toNode = nodes.find(n => n.id === edge.to);
      if (!fromNode || !toNode) return [];

      return Array.from({ length: 3 }, (_, i) => ({
        id: Date.now() + idx * 10 + i,
        edgeId: edge.id,
        progress: i * 0.33,
      }));
    });
    setParticles(newParticles);
  }, [edges, nodes]);

  // Animate particles
  useEffect(() => {
    const interval = setInterval(() => {
      setParticles(prev => prev.map(p => ({
        ...p,
        progress: (p.progress + 0.02) % 1,
      })));
    }, 50);

    return () => clearInterval(interval);
  }, []);

  const getNodeColor = (status: WorkflowNode['status'], type: WorkflowNode['type']) => {
    if (status === 'error') return '#EF4444';
    if (status === 'active') return '#00F0FF';
    if (status === 'completed') return '#10B981';
    return type === 'start' || type === 'end' ? '#8B5CF6' : '#6B7280';
  };

  const getEdgeColor = (status: WorkflowEdge['status']) => {
    if (status === 'completed') return '#10B981';
    if (status === 'active') return '#00F0FF';
    return '#374151';
  };

  const getNodeIcon = (type: WorkflowNode['type']) => {
    switch (type) {
      case 'start': return <Play className="w-4 h-4" />;
      case 'end': return <CheckCircle2 className="w-4 h-4" />;
      case 'decision': return <GitBranch className="w-4 h-4" />;
      default: return <Zap className="w-4 h-4" />;
    }
  };

  return (
    <div className="relative w-full h-[280px] bg-gradient-to-br from-[#12121A] to-[#0A0A0F] rounded-xl border border-[#1E1E2E] overflow-hidden">
      {/* Background Grid */}
      <div className="absolute inset-0 opacity-10">
        <svg width="100%" height="100%">
          <defs>
            <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#00F0FF" strokeWidth="0.5" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid)" />
        </svg>
      </div>

      <svg ref={svgRef} className="absolute inset-0 w-full h-full">
        {/* Edges */}
        {edges.map(edge => {
          const fromNode = nodes.find(n => n.id === edge.from);
          const toNode = nodes.find(n => n.id === edge.to);
          if (!fromNode || !toNode) return null;

          return (
            <g key={edge.id}>
              <line
                x1={fromNode.x}
                y1={fromNode.y}
                x2={toNode.x}
                y2={toNode.y}
                stroke={getEdgeColor(edge.status)}
                strokeWidth={edge.status === 'active' ? 3 : 2}
                strokeDasharray={edge.status === 'inactive' ? '5,5' : 'none'}
                className="transition-all duration-500"
              />
              {/* Arrow head */}
              <polygon
                points={`${toNode.x - 12},${toNode.y - 6} ${toNode.x - 12},${toNode.y + 6} ${toNode.x - 4},${toNode.y}`}
                fill={getEdgeColor(edge.status)}
                className="transition-all duration-500"
              />
            </g>
          );
        })}

        {/* Flowing Particles */}
        {particles.map(particle => {
          const edge = edges.find(e => e.id === particle.edgeId);
          if (!edge) return null;
          const fromNode = nodes.find(n => n.id === edge.from);
          const toNode = nodes.find(n => n.id === edge.to);
          if (!fromNode || !toNode) return null;

          const x = fromNode.x + (toNode.x - fromNode.x) * particle.progress;
          const y = fromNode.y + (toNode.y - fromNode.y) * particle.progress;

          return (
            <circle
              key={particle.id}
              cx={x}
              cy={y}
              r={4}
              fill="#00F0FF"
              className="animate-pulse"
              style={{ filter: 'drop-shadow(0 0 6px #00F0FF)' }}
            />
          );
        })}

        {/* Nodes */}
        {nodes.map(node => (
          <g key={node.id}>
            {/* Glow effect for active nodes */}
            {node.status === 'active' && (
              <circle
                cx={node.x}
                cy={node.y}
                r={35}
                fill="none"
                stroke="#00F0FF"
                strokeWidth={2}
                opacity={0.3}
                className="animate-ping"
              />
            )}
            {/* Node circle */}
            <motion.circle
              cx={node.x}
              cy={node.y}
              r={28}
              fill="#12121A"
              stroke={getNodeColor(node.status, node.type)}
              strokeWidth={3}
              initial={{ scale: 0 }}
              animate={{ scale: node.status === 'active' ? [1, 1.1, 1] : 1 }}
              transition={{ duration: 0.5, repeat: node.status === 'active' ? Infinity : 0 }}
              style={{ filter: `drop-shadow(0 0 10px ${getNodeColor(node.status, node.type)})` }}
            />
            {/* Node icon */}
            <foreignObject x={node.x - 12} y={node.y - 12} width={24} height={24}>
              <div className="flex items-center justify-center w-full h-full" style={{ color: getNodeColor(node.status, node.type) }}>
                {getNodeIcon(node.type)}
              </div>
            </foreignObject>
            {/* Node label */}
            <text
              x={node.x}
              y={node.y + 45}
              textAnchor="middle"
              fill="#FFFFFF"
              fontSize="11"
              fontWeight="500"
            >
              {node.label}
            </text>
            {/* Status indicator */}
            <circle
              cx={node.x + 20}
              cy={node.y - 20}
              r={6}
              fill={node.status === 'completed' ? '#10B981' : node.status === 'active' ? '#00F0FF' : node.status === 'error' ? '#EF4444' : '#6B7280'}
              stroke="#12121A"
              strokeWidth={2}
            />
          </g>
        ))}
      </svg>

      {/* Legend */}
      <div className="absolute bottom-3 left-3 flex gap-4 text-xs">
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded-full bg-[#10B981]" />
          <span className="text-gray-400">Completed</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded-full bg-[#00F0FF] animate-pulse" />
          <span className="text-gray-400">Active</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded-full bg-[#6B7280]" />
          <span className="text-gray-400">Pending</span>
        </div>
      </div>

      {/* Progress indicator */}
      <div className="absolute top-3 right-3 flex items-center gap-2">
        <span className="text-xs text-gray-400">Workflow Progress</span>
        <div className="w-24 h-2 bg-[#1E1E2E] rounded-full overflow-hidden">
          <motion.div
            className="h-full bg-gradient-to-r from-[#00F0FF] to-[#8B5CF6]"
            initial={{ width: '0%' }}
            animate={{ width: '67%' }}
            transition={{ duration: 2, ease: 'easeOut' }}
          />
        </div>
        <span className="text-xs text-[#00F0FF] font-mono">67%</span>
      </div>
    </div>
  );
};

// =============================================================================
// ACTIVE WORKFLOWS COMPONENT
// =============================================================================

const ActiveWorkflows: React.FC = () => {
  const [workflows, setWorkflows] = useState<Workflow[]>(initialWorkflows);

  // Simulate workflow updates
  useEffect(() => {
    const interval = setInterval(() => {
      setWorkflows(prev => prev.map(wf => {
        if (wf.status === 'running') {
          const newProgress = Math.min(wf.progress + Math.random() * 2, 100);
          return {
            ...wf,
            progress: newProgress,
            status: newProgress >= 100 ? 'completed' : 'running',
            eta: newProgress >= 100 ? 'Done' : wf.eta,
          };
        }
        return wf;
      }));
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  const handlePause = (id: string) => {
    setWorkflows(prev => prev.map(wf =>
      wf.id === id ? { ...wf, status: wf.status === 'paused' ? 'running' : 'paused' } : wf
    ));
  };

  const handleStop = (id: string) => {
    setWorkflows(prev => prev.map(wf =>
      wf.id === id ? { ...wf, status: 'error', progress: 0 } : wf
    ));
  };

  const getStatusColor = (status: Workflow['status']) => {
    switch (status) {
      case 'running': return 'text-[#00F0FF]';
      case 'completed': return 'text-emerald-400';
      case 'paused': return 'text-amber-400';
      case 'error': return 'text-red-400';
    }
  };

  const getStatusIcon = (status: Workflow['status']) => {
    switch (status) {
      case 'running': return <Activity className="w-4 h-4 animate-pulse" />;
      case 'completed': return <CheckCircle2 className="w-4 h-4" />;
      case 'paused': return <Pause className="w-4 h-4" />;
      case 'error': return <XCircle className="w-4 h-4" />;
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-white flex items-center gap-2">
          <Workflow className="w-4 h-4 text-[#00F0FF]" />
          Active Workflows
        </h3>
        <span className="text-xs text-gray-400">{workflows.filter(w => w.status === 'running').length} running</span>
      </div>

      <AnimatePresence>
        {workflows.map((workflow, index) => (
          <motion.div
            key={workflow.id}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            transition={{ delay: index * 0.1 }}
            className="bg-[#1A1A24] rounded-lg p-3 border border-[#2A2A3A] hover:border-[#00F0FF]/30 transition-colors"
          >
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <span className={getStatusColor(workflow.status)}>
                  {getStatusIcon(workflow.status)}
                </span>
                <span className="text-sm font-medium text-white">{workflow.name}</span>
              </div>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => handlePause(workflow.id)}
                  className="p-1.5 rounded hover:bg-[#2A2A3A] text-gray-400 hover:text-white transition-colors"
                >
                  {workflow.status === 'paused' ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
                </button>
                <button
                  onClick={() => handleStop(workflow.id)}
                  className="p-1.5 rounded hover:bg-red-500/20 text-gray-400 hover:text-red-400 transition-colors"
                >
                  <Square className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs text-gray-400 mb-2">
              <span className="flex items-center gap-1">
                <Zap className="w-3 h-3" />
                {workflow.currentStep}
              </span>
              <span className="flex items-center gap-1">
                <Clock className="w-3 h-3" />
                {workflow.eta}
              </span>
            </div>

            <div className="relative h-2 bg-[#2A2A3A] rounded-full overflow-hidden">
              <motion.div
                className={`absolute inset-y-0 left-0 rounded-full ${
                  workflow.status === 'error' ? 'bg-red-500' :
                  workflow.status === 'completed' ? 'bg-emerald-500' :
                  'bg-gradient-to-r from-[#00F0FF] to-[#8B5CF6]'
                }`}
                initial={{ width: 0 }}
                animate={{ width: `${workflow.progress}%` }}
                transition={{ duration: 0.5, ease: 'easeOut' }}
              />
            </div>
            <div className="flex justify-end mt-1">
              <span className="text-xs font-mono text-gray-400">{workflow.progress.toFixed(0)}%</span>
            </div>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
};

// =============================================================================
// BUSINESS METRICS COMPONENT
// =============================================================================

const BusinessMetrics: React.FC = () => {
  const [metrics, setMetrics] = useState({
    costPerExperiment: 12.45,
    monthlyRevenue: 10200,
    resourceCost: 2900,
    automationSavings: 3400,
    roi: 252,
  });

  // Simulate metric updates
  useEffect(() => {
    const interval = setInterval(() => {
      setMetrics(prev => ({
        ...prev,
        costPerExperiment: prev.costPerExperiment + (Math.random() - 0.5) * 0.5,
        monthlyRevenue: prev.monthlyRevenue + Math.floor((Math.random() - 0.3) * 100),
      }));
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-white flex items-center gap-2">
          <BarChart3 className="w-4 h-4 text-[#8B5CF6]" />
          Business Metrics
        </h3>
        <span className="text-xs text-emerald-400 flex items-center gap-1">
          <TrendingUp className="w-3 h-3" />
          +24% MoM
        </span>
      </div>

      {/* Key Metrics Grid */}
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-[#1A1A24] rounded-lg p-3 border border-[#2A2A3A]">
          <div className="text-xs text-gray-400 mb-1">Cost/Experiment</div>
          <div className="text-lg font-bold text-white">${metrics.costPerExperiment.toFixed(2)}</div>
          <div className="text-xs text-emerald-400 flex items-center gap-1">
            <TrendingDown className="w-3 h-3" />
            -18%
          </div>
        </div>
        <div className="bg-[#1A1A24] rounded-lg p-3 border border-[#2A2A3A]">
          <div className="text-xs text-gray-400 mb-1">Monthly Revenue</div>
          <div className="text-lg font-bold text-white">${metrics.monthlyRevenue.toLocaleString()}</div>
          <div className="text-xs text-emerald-400 flex items-center gap-1">
            <TrendingUp className="w-3 h-3" />
            +32%
          </div>
        </div>
        <div className="bg-[#1A1A24] rounded-lg p-3 border border-[#2A2A3A]">
          <div className="text-xs text-gray-400 mb-1">Auto Savings</div>
          <div className="text-lg font-bold text-[#00F0FF]">${metrics.automationSavings.toLocaleString()}</div>
          <div className="text-xs text-emerald-400 flex items-center gap-1">
            <TrendingUp className="w-3 h-3" />
            +45%
          </div>
        </div>
        <div className="bg-[#1A1A24] rounded-lg p-3 border border-[#2A2A3A]">
          <div className="text-xs text-gray-400 mb-1">ROI</div>
          <div className="text-lg font-bold text-[#8B5CF6]">{metrics.roi}%</div>
          <div className="text-xs text-emerald-400 flex items-center gap-1">
            <TrendingUp className="w-3 h-3" />
            +67%
          </div>
        </div>
      </div>

      {/* Cost vs Revenue Chart */}
      <div className="bg-[#1A1A24] rounded-lg p-3 border border-[#2A2A3A]">
        <div className="text-xs text-gray-400 mb-2">Cost vs Revenue Trend</div>
        <div className="h-32">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={costTrendData}>
              <defs>
                <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#00F0FF" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#00F0FF" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="colorCost" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#FF006E" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#FF006E" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#2A2A3A" />
              <XAxis dataKey="month" tick={{ fill: '#6B7280', fontSize: 10 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#6B7280', fontSize: 10 }} axisLine={false} tickLine={false} tickFormatter={(v) => `$${v/1000}k`} />
              <Tooltip
                contentStyle={{ backgroundColor: '#1A1A24', border: '1px solid #2A2A3A', borderRadius: '8px' }}
                labelStyle={{ color: '#FFFFFF' }}
                itemStyle={{ color: '#FFFFFF' }}
                formatter={(value: number) => [`$${value.toLocaleString()}`, '']}
              />
              <Area type="monotone" dataKey="revenue" stroke="#00F0FF" fillOpacity={1} fill="url(#colorRevenue)" strokeWidth={2} />
              <Area type="monotone" dataKey="cost" stroke="#FF006E" fillOpacity={1} fill="url(#colorCost)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Resource Utilization */}
      <div className="bg-[#1A1A24] rounded-lg p-3 border border-[#2A2A3A]">
        <div className="text-xs text-gray-400 mb-2">Resource Utilization</div>
        <div className="flex items-center gap-4">
          <div className="w-20 h-20">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={resourceUtilData}
                  cx="50%"
                  cy="50%"
                  innerRadius={20}
                  outerRadius={35}
                  dataKey="value"
                  stroke="none"
                >
                  {resourceUtilData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex-1 space-y-1">
            {resourceUtilData.map(item => (
              <div key={item.name} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-1.5">
                  <div className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color }} />
                  <span className="text-gray-400">{item.name}</span>
                </div>
                <span className="text-white font-mono">{item.value}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

// =============================================================================
// IMPLEMENTATION ROADMAP COMPONENT
// =============================================================================

const ImplementationRoadmap: React.FC = () => {
  const [selectedQuarter, setSelectedQuarter] = useState<string>('Q2 2024');

  const quarters = ['Q1 2024', 'Q2 2024', 'Q3 2024', 'Q4 2024'];

  const getStatusColor = (status: RoadmapItem['status']) => {
    switch (status) {
      case 'completed': return 'bg-emerald-500';
      case 'in-progress': return 'bg-[#00F0FF]';
      case 'upcoming': return 'bg-gray-600';
    }
  };

  const getStatusIcon = (status: RoadmapItem['status']) => {
    switch (status) {
      case 'completed': return <CheckCircle2 className="w-4 h-4 text-emerald-500" />;
      case 'in-progress': return <Activity className="w-4 h-4 text-[#00F0FF] animate-pulse" />;
      case 'upcoming': return <Clock className="w-4 h-4 text-gray-500" />;
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-white flex items-center gap-2">
          <Target className="w-4 h-4 text-[#FF006E]" />
          Roadmap
        </h3>
        <span className="text-xs text-[#00F0FF]">Current: Q2 2024</span>
      </div>

      {/* Quarter Selector */}
      <div className="flex gap-1 bg-[#1A1A24] rounded-lg p-1">
        {quarters.map(quarter => (
          <button
            key={quarter}
            onClick={() => setSelectedQuarter(quarter)}
            className={`flex-1 py-1.5 px-2 rounded text-xs font-medium transition-all ${
              selectedQuarter === quarter
                ? 'bg-[#00F0FF] text-black'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            {quarter}
          </button>
        ))}
      </div>

      {/* Timeline */}
      <div className="relative">
        <div className="absolute left-3 top-0 bottom-0 w-0.5 bg-gradient-to-b from-emerald-500 via-[#00F0FF] to-gray-600" />
        
        <div className="space-y-3">
          {roadmapData
            .filter(item => item.quarter === selectedQuarter)
            .map((item, index) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                className="relative pl-8"
              >
                <div className={`absolute left-1.5 top-1.5 w-3 h-3 rounded-full ${getStatusColor(item.status)} ring-4 ring-[#12121A]`} />
                <div className="bg-[#1A1A24] rounded-lg p-3 border border-[#2A2A3A] hover:border-[#00F0FF]/30 transition-colors">
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        {getStatusIcon(item.status)}
                        <span className="text-sm font-medium text-white">{item.title}</span>
                      </div>
                      <p className="text-xs text-gray-400 mt-1">{item.description}</p>
                    </div>
                    <span className={`text-xs px-2 py-0.5 rounded-full ${
                      item.status === 'completed' ? 'bg-emerald-500/20 text-emerald-400' :
                      item.status === 'in-progress' ? 'bg-[#00F0FF]/20 text-[#00F0FF]' :
                      'bg-gray-700 text-gray-400'
                    }`}>
                      {item.status === 'in-progress' ? 'In Progress' : item.status === 'completed' ? 'Done' : 'Planned'}
                    </span>
                  </div>
                </div>
              </motion.div>
            ))}
        </div>
      </div>

      {/* Progress Overview */}
      <div className="bg-[#1A1A24] rounded-lg p-3 border border-[#2A2A3A]">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs text-gray-400">Overall Progress</span>
          <span className="text-xs text-[#00F0FF] font-mono">43%</span>
        </div>
        <div className="h-2 bg-[#2A2A3A] rounded-full overflow-hidden">
          <motion.div
            className="h-full bg-gradient-to-r from-emerald-500 via-[#00F0FF] to-[#8B5CF6]"
            initial={{ width: 0 }}
            animate={{ width: '43%' }}
            transition={{ duration: 1.5, ease: 'easeOut' }}
          />
        </div>
        <div className="flex justify-between mt-2 text-xs">
          <span className="text-emerald-400">3 Completed</span>
          <span className="text-[#00F0FF]">2 In Progress</span>
          <span className="text-gray-500">2 Upcoming</span>
        </div>
      </div>
    </div>
  );
};

// =============================================================================
// AGENT STATUS DASHBOARD COMPONENT
// =============================================================================

const AgentStatusDashboard: React.FC = () => {
  const [agents, setAgents] = useState<Agent[]>(initialAgents);
  const [selectedAgent, setSelectedAgent] = useState<string | null>(null);
  const [flashingAgents, setFlashingAgents] = useState<Set<string>>(new Set());

  // Simulate agent activity
  useEffect(() => {
    const interval = setInterval(() => {
      setAgents(prev => prev.map(agent => {
        if (Math.random() > 0.7) {
          const newLog = `[${new Date().toLocaleTimeString()}] ${getRandomLog(agent.name)}`;
          setFlashingAgents(prev => new Set(prev).add(agent.id));
          setTimeout(() => {
            setFlashingAgents(prev => {
              const next = new Set(prev);
              next.delete(agent.id);
              return next;
            });
          }, 500);
          return {
            ...agent,
            lastAction: getRandomAction(agent.name),
            queueDepth: Math.max(0, agent.queueDepth + Math.floor((Math.random() - 0.5) * 3)),
            logs: [newLog, ...agent.logs.slice(0, 4)],
          };
        }
        return agent;
      }));
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  const getRandomAction = (agentName: string): string => {
    const actions: Record<string, string[]> = {
      'Data Processor': ['Processed 50K records', 'Validated schema', 'Compressed data', 'Synced tables'],
      'ML Trainer': ['Epoch 46 complete', 'Saving checkpoint', 'Evaluating model', 'Tuning hyperparams'],
      'Security Monitor': ['Scanning ports', 'Analyzing traffic', 'Checking signatures', 'Updating rules'],
      'API Gateway': ['Routing request', 'Rate limiting', 'Auth check', 'Caching response'],
      'Message Broker': ['Publishing event', 'Consuming queue', 'Acking message', 'Retrying failed'],
      'Orchestrator': ['Scheduling task', 'Allocating resources', 'Monitoring health', 'Scaling workers'],
    };
    const agentActions = actions[agentName] || ['Processing'];
    return agentActions[Math.floor(Math.random() * agentActions.length)];
  };

  const getRandomLog = (agentName: string): string => {
    return `${getRandomAction(agentName)} - ${Math.floor(Math.random() * 100)}ms`;
  };

  const getStatusColor = (status: Agent['status']) => {
    switch (status) {
      case 'active': return 'text-emerald-400';
      case 'idle': return 'text-gray-400';
      case 'error': return 'text-red-400';
    }
  };

  const getHealthColor = (health: number) => {
    if (health >= 95) return 'bg-emerald-500';
    if (health >= 80) return 'bg-[#00F0FF]';
    if (health >= 60) return 'bg-amber-500';
    return 'bg-red-500';
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-white flex items-center gap-2">
          <Bot className="w-4 h-4 text-[#00F0FF]" />
          Agent Status
        </h3>
        <div className="flex items-center gap-4 text-xs">
          <span className="flex items-center gap-1 text-emerald-400">
            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            {agents.filter(a => a.status === 'active').length} Active
          </span>
          <span className="flex items-center gap-1 text-gray-400">
            <div className="w-2 h-2 rounded-full bg-gray-500" />
            {agents.filter(a => a.status === 'idle').length} Idle
          </span>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        {agents.map((agent, index) => {
          const Icon = agent.icon;
          const isFlashing = flashingAgents.has(agent.id);
          
          return (
            <motion.div
              key={agent.id}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: index * 0.05 }}
              onClick={() => setSelectedAgent(selectedAgent === agent.id ? null : agent.id)}
              className={`relative bg-[#1A1A24] rounded-lg p-3 border cursor-pointer transition-all ${
                isFlashing ? 'border-[#00F0FF] shadow-[0_0_15px_rgba(0,240,255,0.3)]' : 'border-[#2A2A3A] hover:border-[#00F0FF]/50'
              } ${selectedAgent === agent.id ? 'ring-2 ring-[#00F0FF]/50' : ''}`}
            >
              {/* Activity indicator */}
              <div className={`absolute top-2 right-2 w-2 h-2 rounded-full ${
                agent.status === 'active' ? 'bg-emerald-500 animate-pulse' :
                agent.status === 'idle' ? 'bg-gray-500' : 'bg-red-500'
              }`} />

              <div className="flex flex-col items-center text-center">
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center mb-2 ${
                  agent.status === 'active' ? 'bg-[#00F0FF]/20 text-[#00F0FF]' :
                  agent.status === 'idle' ? 'bg-gray-800 text-gray-400' :
                  'bg-red-500/20 text-red-400'
                }`}>
                  <Icon className="w-5 h-5" />
                </div>
                <span className="text-xs font-medium text-white truncate w-full">{agent.name}</span>
                <span className={`text-xs ${getStatusColor(agent.status)} mt-0.5`}>
                  {agent.status === 'active' ? 'Active' : agent.status === 'idle' ? 'Idle' : 'Error'}
                </span>
              </div>

              {/* Health bar */}
              <div className="mt-2">
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-gray-500">Health</span>
                  <span className="text-white font-mono">{agent.health}%</span>
                </div>
                <div className="h-1.5 bg-[#2A2A3A] rounded-full overflow-hidden">
                  <motion.div
                    className={`h-full ${getHealthColor(agent.health)}`}
                    initial={{ width: 0 }}
                    animate={{ width: `${agent.health}%` }}
                    transition={{ duration: 0.5 }}
                  />
                </div>
              </div>

              {/* Queue depth */}
              <div className="mt-2 flex items-center justify-between text-xs">
                <span className="text-gray-500">Queue</span>
                <span className={`font-mono ${agent.queueDepth > 10 ? 'text-amber-400' : 'text-white'}`}>
                  {agent.queueDepth}
                </span>
              </div>

              {/* Last action */}
              <div className="mt-1 text-xs text-gray-400 truncate">
                {agent.lastAction}
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Selected Agent Logs */}
      <AnimatePresence>
        {selectedAgent && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="bg-[#0D0D12] rounded-lg border border-[#2A2A3A] overflow-hidden"
          >
            <div className="flex items-center justify-between px-4 py-2 bg-[#1A1A24] border-b border-[#2A2A3A]">
              <div className="flex items-center gap-2">
                <Terminal className="w-4 h-4 text-[#00F0FF]" />
                <span className="text-sm font-medium text-white">
                  {agents.find(a => a.id === selectedAgent)?.name} Logs
                </span>
              </div>
              <button
                onClick={() => setSelectedAgent(null)}
                className="text-gray-400 hover:text-white"
              >
                <XCircle className="w-4 h-4" />
              </button>
            </div>
            <div className="p-4 font-mono text-xs space-y-1 max-h-32 overflow-y-auto">
              {agents.find(a => a.id === selectedAgent)?.logs.map((log, i) => (
                <div key={i} className="text-gray-400">
                  <span className="text-[#00F0FF]">→</span> {log}
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

// =============================================================================
// MAIN PANEL COMPONENT
// =============================================================================

const AutonomousOrchestrator: React.FC = () => {
  const [isConnected, setIsConnected] = useState(false);

  // Simulate WebSocket connection
  useEffect(() => {
    const timer = setTimeout(() => setIsConnected(true), 1000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="min-h-screen bg-[#0A0A0F] text-white p-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-6"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#00F0FF] to-[#8B5CF6] flex items-center justify-center">
              <Workflow className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white">Autonomous Orchestrator</h1>
              <p className="text-sm text-gray-400">Workflow automation, pricing & roadmaps</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 px-3 py-1.5 bg-[#1A1A24] rounded-lg border border-[#2A2A3A]">
              <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'}`} />
              <span className="text-xs text-gray-400">
                {isConnected ? 'WebSocket Connected' : 'Connecting...'}
              </span>
            </div>
            <button className="px-4 py-2 bg-[#00F0FF] text-black rounded-lg text-sm font-medium hover:bg-[#00F0FF]/90 transition-colors flex items-center gap-2">
              <Sparkles className="w-4 h-4" />
              New Workflow
            </button>
          </div>
        </div>
      </motion.div>

      {/* Top Section: Workflow Visualization */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="mb-6"
      >
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider">Workflow Visualization</h2>
          <div className="flex items-center gap-2">
            <button className="px-3 py-1 text-xs bg-[#1A1A24] border border-[#2A2A3A] rounded hover:border-[#00F0FF]/50 transition-colors">
              Reset View
            </button>
            <button className="px-3 py-1 text-xs bg-[#1A1A24] border border-[#2A2A3A] rounded hover:border-[#00F0FF]/50 transition-colors">
              Export
            </button>
          </div>
        </div>
        <WorkflowVisualizer />
      </motion.section>

      {/* Middle Section: 3-Column Layout */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="mb-6"
      >
        <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-3">Operations Dashboard</h2>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Column 1: Active Workflows */}
          <div className="bg-gradient-to-br from-[#12121A] to-[#0A0A0F] rounded-xl border border-[#1E1E2E] p-4">
            <ActiveWorkflows />
          </div>

          {/* Column 2: Business Metrics */}
          <div className="bg-gradient-to-br from-[#12121A] to-[#0A0A0F] rounded-xl border border-[#1E1E2E] p-4">
            <BusinessMetrics />
          </div>

          {/* Column 3: Implementation Roadmap */}
          <div className="bg-gradient-to-br from-[#12121A] to-[#0A0A0F] rounded-xl border border-[#1E1E2E] p-4">
            <ImplementationRoadmap />
          </div>
        </div>
      </motion.section>

      {/* Bottom Section: Agent Status Dashboard */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
      >
        <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-3">Agent Status Dashboard</h2>
        <div className="bg-gradient-to-br from-[#12121A] to-[#0A0A0F] rounded-xl border border-[#1E1E2E] p-4">
          <AgentStatusDashboard />
        </div>
      </motion.section>

      {/* Footer Stats */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.4 }}
        className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-4"
      >
        {[
          { label: 'Total Workflows', value: '1,247', change: '+12%', icon: Workflow },
          { label: 'Active Agents', value: '6/6', change: '100%', icon: Bot },
          { label: 'Avg Completion', value: '3m 42s', change: '-18%', icon: Timer },
          { label: 'Success Rate', value: '99.7%', change: '+0.3%', icon: CheckCircle2 },
        ].map((stat, i) => (
          <div key={i} className="bg-[#1A1A24] rounded-lg p-3 border border-[#2A2A3A] flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-[#00F0FF]/10 flex items-center justify-center">
              <stat.icon className="w-5 h-5 text-[#00F0FF]" />
            </div>
            <div>
              <div className="text-lg font-bold text-white">{stat.value}</div>
              <div className="flex items-center gap-1">
                <span className="text-xs text-gray-400">{stat.label}</span>
                <span className={`text-xs ${stat.change.startsWith('+') ? 'text-emerald-400' : 'text-[#00F0FF]'}`}>
                  {stat.change}
                </span>
              </div>
            </div>
          </div>
        ))}
      </motion.div>
    </div>
  );
};

export default AutonomousOrchestrator;
