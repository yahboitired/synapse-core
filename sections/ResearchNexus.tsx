'use client';

import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Share2,
  Users,
  FileText,
  GitBranch,
  Activity,
  Clock,
  CheckCircle2,
  AlertCircle,
  TrendingUp,
  ArrowRight,
  Database,
  BarChart3,
  Brain,
  BookOpen,
  ChevronRight,
  ExternalLink,
  Zap,
  Globe,
  Microscope,
  Network,
} from 'lucide-react';

// ============================================================================
// TYPES
// ============================================================================

interface NetworkNode {
  id: string;
  name: string;
  x: number;
  y: number;
  size: number;
  activity: number;
  type: 'university' | 'corporate' | 'government' | 'international';
  papers: number;
  collaborations: number;
}

interface NetworkEdge {
  id: string;
  source: string;
  target: string;
  intensity: number;
  projects: number;
}

interface Collaboration {
  id: string;
  labA: string;
  labB: string;
  project: string;
  status: 'active' | 'pending' | 'completed';
  timestamp: Date;
  description: string;
}

interface PipelineStage {
  name: string;
  icon: React.ElementType;
  count: number;
  throughput: number;
  status: 'processing' | 'complete' | 'idle';
}

interface ResearchStats {
  activeCollaborations: number;
  researchPapers: number;
  crossLabProjects: number;
  collaborationTrend: number;
  papersTrend: number;
  projectsTrend: number;
}

// ============================================================================
// MOCK DATA
// ============================================================================

const MOCK_NODES: NetworkNode[] = [
  { id: '1', name: 'MIT AI Lab', x: 400, y: 250, size: 35, activity: 0.95, type: 'university', papers: 127, collaborations: 24 },
  { id: '2', name: 'Stanford HAI', x: 550, y: 180, size: 32, activity: 0.88, type: 'university', papers: 98, collaborations: 19 },
  { id: '3', name: 'Google DeepMind', x: 680, y: 280, size: 38, activity: 0.92, type: 'corporate', papers: 156, collaborations: 31 },
  { id: '4', name: 'OpenAI', x: 620, y: 380, size: 36, activity: 0.90, type: 'corporate', papers: 89, collaborations: 22 },
  { id: '5', name: 'Berkeley AI Research', x: 480, y: 120, size: 30, activity: 0.85, type: 'university', papers: 76, collaborations: 16 },
  { id: '6', name: 'Microsoft Research', x: 750, y: 200, size: 34, activity: 0.87, type: 'corporate', papers: 112, collaborations: 26 },
  { id: '7', name: 'CMU ML Dept', x: 320, y: 180, size: 28, activity: 0.82, type: 'university', papers: 68, collaborations: 14 },
  { id: '8', name: 'NVIDIA Research', x: 820, y: 320, size: 33, activity: 0.89, type: 'corporate', papers: 94, collaborations: 20 },
  { id: '9', name: 'ETH Zurich AI', x: 250, y: 300, size: 26, activity: 0.78, type: 'university', papers: 54, collaborations: 12 },
  { id: '10', name: 'Oxford AI Society', x: 180, y: 220, size: 24, activity: 0.72, type: 'university', papers: 43, collaborations: 9 },
  { id: '11', name: 'Meta AI', x: 720, y: 420, size: 31, activity: 0.84, type: 'corporate', papers: 87, collaborations: 18 },
  { id: '12', name: 'NSF AI Institute', x: 380, y: 380, size: 27, activity: 0.75, type: 'government', papers: 38, collaborations: 11 },
  { id: '13', name: 'Vector Institute', x: 520, y: 450, size: 25, activity: 0.70, type: 'university', papers: 41, collaborations: 8 },
  { id: '14', name: 'Mila Quebec', x: 280, y: 420, size: 23, activity: 0.68, type: 'university', papers: 35, collaborations: 7 },
  { id: '15', name: 'RIKEN AIP', x: 150, y: 350, size: 22, activity: 0.65, type: 'international', papers: 29, collaborations: 6 },
  { id: '16', name: 'Allen Institute', x: 450, y: 50, size: 29, activity: 0.80, type: 'government', papers: 62, collaborations: 13 },
  { id: '17', name: 'IBM Research', x: 880, y: 250, size: 28, activity: 0.76, type: 'corporate', papers: 58, collaborations: 12 },
  { id: '18', name: 'Tsinghua AI', x: 100, y: 280, size: 26, activity: 0.73, type: 'international', papers: 51, collaborations: 10 },
];

const MOCK_EDGES: NetworkEdge[] = [
  { id: 'e1', source: '1', target: '2', intensity: 0.9, projects: 8 },
  { id: 'e2', source: '1', target: '3', intensity: 0.85, projects: 6 },
  { id: 'e3', source: '2', target: '3', intensity: 0.88, projects: 7 },
  { id: 'e4', source: '3', target: '4', intensity: 0.92, projects: 9 },
  { id: 'e5', source: '1', target: '5', intensity: 0.75, projects: 5 },
  { id: 'e6', source: '2', target: '5', intensity: 0.80, projects: 6 },
  { id: 'e7', source: '3', target: '6', intensity: 0.87, projects: 7 },
  { id: 'e8', source: '4', target: '6', intensity: 0.78, projects: 4 },
  { id: 'e9', source: '1', target: '7', intensity: 0.72, projects: 4 },
  { id: 'e10', source: '3', target: '8', intensity: 0.85, projects: 6 },
  { id: 'e11', source: '6', target: '8', intensity: 0.80, projects: 5 },
  { id: 'e12', source: '7', target: '9', intensity: 0.68, projects: 3 },
  { id: 'e13', source: '9', target: '10', intensity: 0.65, projects: 2 },
  { id: 'e14', source: '4', target: '11', intensity: 0.82, projects: 5 },
  { id: 'e15', source: '1', target: '12', intensity: 0.70, projects: 3 },
  { id: 'e16', source: '5', target: '13', intensity: 0.62, projects: 2 },
  { id: 'e17', source: '9', target: '14', intensity: 0.58, projects: 2 },
  { id: 'e18', source: '10', target: '15', intensity: 0.55, projects: 1 },
  { id: 'e19', source: '5', target: '16', intensity: 0.75, projects: 4 },
  { id: 'e20', source: '6', target: '17', intensity: 0.72, projects: 3 },
  { id: 'e21', source: '15', target: '18', intensity: 0.60, projects: 2 },
  { id: 'e22', source: '2', target: '7', intensity: 0.68, projects: 3 },
  { id: 'e23', source: '8', target: '11', intensity: 0.77, projects: 4 },
  { id: 'e24', source: '12', target: '14', intensity: 0.52, projects: 1 },
  { id: 'e25', source: '13', target: '16', intensity: 0.65, projects: 2 },
  { id: 'e26', source: '3', target: '11', intensity: 0.79, projects: 5 },
  { id: 'e27', source: '7', target: '12', intensity: 0.61, projects: 2 },
];

const MOCK_COLLABORATIONS: Collaboration[] = [
  { id: 'c1', labA: 'MIT AI Lab', labB: 'Google DeepMind', project: 'Neural Architecture Search', status: 'active', timestamp: new Date(Date.now() - 1000 * 60 * 30), description: 'Developing automated methods for neural network architecture optimization' },
  { id: 'c2', labA: 'Stanford HAI', labB: 'OpenAI', project: 'AI Safety Framework', status: 'active', timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2), description: 'Creating safety evaluation protocols for large language models' },
  { id: 'c3', labA: 'Berkeley AI Research', labB: 'Microsoft Research', project: 'Distributed Training', status: 'completed', timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24), description: 'Efficient distributed training algorithms for large-scale models' },
  { id: 'c4', labA: 'CMU ML Dept', labB: 'NVIDIA Research', project: 'GPU Optimization', status: 'pending', timestamp: new Date(Date.now() - 1000 * 60 * 60 * 5), description: 'Kernel optimization for transformer architectures on modern GPUs' },
  { id: 'c5', labA: 'ETH Zurich AI', labB: 'Oxford AI Society', project: 'Multilingual NLP', status: 'active', timestamp: new Date(Date.now() - 1000 * 60 * 60 * 8), description: 'Cross-lingual transfer learning for low-resource languages' },
  { id: 'c6', labA: 'Meta AI', labB: 'Vector Institute', project: 'Computer Vision', status: 'completed', timestamp: new Date(Date.now() - 1000 * 60 * 60 * 48), description: 'Self-supervised learning for visual representation' },
  { id: 'c7', labA: 'NSF AI Institute', labB: 'Allen Institute', project: 'Scientific Discovery', status: 'active', timestamp: new Date(Date.now() - 1000 * 60 * 60 * 12), description: 'AI-driven hypothesis generation for biological research' },
];

// ============================================================================
// UTILITY COMPONENTS
// ============================================================================

const AnimatedCounter: React.FC<{ value: number; duration?: number; suffix?: string }> = ({ 
  value, 
  duration = 2, 
  suffix = '' 
}) => {
  const [count, setCount] = useState(0);
  const countRef = useRef(0);
  const startTimeRef = useRef<number | null>(null);

  useEffect(() => {
    const animate = (timestamp: number) => {
      if (!startTimeRef.current) startTimeRef.current = timestamp;
      const progress = Math.min((timestamp - startTimeRef.current) / (duration * 1000), 1);
      
      // Easing function
      const easeOutQuart = 1 - Math.pow(1 - progress, 4);
      countRef.current = Math.floor(easeOutQuart * value);
      setCount(countRef.current);

      if (progress < 1) {
        requestAnimationFrame(animate);
      }
    };

    requestAnimationFrame(animate);
    return () => { startTimeRef.current = null; };
  }, [value, duration]);

  return <span>{count.toLocaleString()}{suffix}</span>;
};

const StatusBadge: React.FC<{ status: 'active' | 'pending' | 'completed' }> = ({ status }) => {
  const config = {
    active: { color: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30', icon: Activity, label: 'Active' },
    pending: { color: 'bg-amber-500/20 text-amber-400 border-amber-500/30', icon: Clock, label: 'Pending' },
    completed: { color: 'bg-blue-500/20 text-blue-400 border-blue-500/30', icon: CheckCircle2, label: 'Completed' },
  };

  const { color, icon: Icon, label } = config[status];

  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border ${color}`}>
      <Icon className="w-3 h-3" />
      {label}
    </span>
  );
};

const TrendIndicator: React.FC<{ value: number; isPositive?: boolean }> = ({ value, isPositive = true }) => (
  <div className={`flex items-center gap-1 text-sm ${isPositive ? 'text-emerald-400' : 'text-rose-400'}`}>
    <TrendingUp className={`w-4 h-4 ${!isPositive && 'rotate-180'}`} />
    <span>{isPositive ? '+' : ''}{value}%</span>
  </div>
);

// ============================================================================
// NETWORK GRAPH COMPONENT
// ============================================================================

interface NetworkGraphProps {
  nodes: NetworkNode[];
  edges: NetworkEdge[];
  onNodeHover: (node: NetworkNode | null) => void;
  hoveredNode: NetworkNode | null;
}

const NetworkGraph: React.FC<NetworkGraphProps> = ({ nodes, edges, onNodeHover, hoveredNode }) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const [dimensions, setDimensions] = useState({ width: 900, height: 500 });
  const [pulsePhase, setPulsePhase] = useState(0);
  const [flowOffset, setFlowOffset] = useState(0);

  // Animation loop for pulses and flow
  useEffect(() => {
    let animationId: number;
    let lastTime = 0;
    
    const animate = (time: number) => {
      const delta = time - lastTime;
      lastTime = time;
      
      setPulsePhase((prev) => (prev + delta * 0.002) % (Math.PI * 2));
      setFlowOffset((prev) => (prev + delta * 0.05) % 20);
      
      animationId = requestAnimationFrame(animate);
    };
    
    animationId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animationId);
  }, []);

  // Handle resize
  useEffect(() => {
    const handleResize = () => {
      if (svgRef.current?.parentElement) {
        const rect = svgRef.current.parentElement.getBoundingClientRect();
        setDimensions({ width: rect.width, height: 500 });
      }
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const getNodeColor = (type: NetworkNode['type']) => {
    switch (type) {
      case 'university': return '#8B5CF6'; // violet
      case 'corporate': return '#00F0FF'; // cyan
      case 'government': return '#F59E0B'; // amber
      case 'international': return '#EC4899'; // pink
      default: return '#8B5CF6';
    }
  };

  const getNodeById = useCallback((id: string) => nodes.find(n => n.id === id), [nodes]);

  // Scale positions to fit container
  const scaleX = (x: number) => (x / 1000) * dimensions.width;
  const scaleY = (y: number) => (y / 500) * dimensions.height;

  return (
    <svg
      ref={svgRef}
      width={dimensions.width}
      height={dimensions.height}
      className="w-full"
      style={{ overflow: 'visible' }}
    >
      <defs>
        {/* Glow filter */}
        <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="3" result="coloredBlur" />
          <feMerge>
            <feMergeNode in="coloredBlur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        
        {/* Gradient for edges */}
        <linearGradient id="edgeGradient" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#8B5CF6" stopOpacity="0.3" />
          <stop offset="50%" stopColor="#00F0FF" stopOpacity="0.6" />
          <stop offset="100%" stopColor="#8B5CF6" stopOpacity="0.3" />
        </linearGradient>

        {/* Animated flow pattern */}
        <pattern id="flowPattern" width="20" height="4" patternUnits="userSpaceOnUse">
          <rect width="20" height="4" fill="none" />
          <circle cx={flowOffset} cy="2" r="1.5" fill="#00F0FF" opacity="0.8" />
        </pattern>
      </defs>

      {/* Background grid */}
      <g opacity="0.05">
        {Array.from({ length: 20 }).map((_, i) => (
          <line
            key={`h-${i}`}
            x1={0}
            y1={(i / 20) * dimensions.height}
            x2={dimensions.width}
            y2={(i / 20) * dimensions.height}
            stroke="#8B5CF6"
            strokeWidth={0.5}
          />
        ))}
        {Array.from({ length: 30 }).map((_, i) => (
          <line
            key={`v-${i}`}
            x1={(i / 30) * dimensions.width}
            y1={0}
            x2={(i / 30) * dimensions.width}
            y2={dimensions.height}
            stroke="#8B5CF6"
            strokeWidth={0.5}
          />
        ))}
      </g>

      {/* Edges */}
      <g>
        {edges.map((edge) => {
          const source = getNodeById(edge.source);
          const target = getNodeById(edge.target);
          if (!source || !target) return null;

          const isHighlighted = hoveredNode && 
            (hoveredNode.id === edge.source || hoveredNode.id === edge.target);

          return (
            <g key={edge.id}>
              {/* Base edge */}
              <line
                x1={scaleX(source.x)}
                y1={scaleY(source.y)}
                x2={scaleX(target.x)}
                y2={scaleY(target.y)}
                stroke="url(#edgeGradient)"
                strokeWidth={edge.intensity * (isHighlighted ? 4 : 2)}
                opacity={isHighlighted ? 1 : 0.4}
                className="transition-all duration-300"
              />
              {/* Animated flow dots on edge */}
              <line
                x1={scaleX(source.x)}
                y1={scaleY(source.y)}
                x2={scaleX(target.x)}
                y2={scaleY(target.y)}
                stroke="#00F0FF"
                strokeWidth={2}
                strokeDasharray="4 16"
                strokeDashoffset={-flowOffset}
                opacity={isHighlighted ? 0.8 : 0.3}
                filter="url(#glow)"
              />
            </g>
          );
        })}
      </g>

      {/* Nodes */}
      <g>
        {nodes.map((node) => {
          const isHovered = hoveredNode?.id === node.id;
          const isConnected = hoveredNode && edges.some(
            e => (e.source === hoveredNode.id && e.target === node.id) ||
                 (e.target === hoveredNode.id && e.source === node.id)
          );
          const isDimmed = hoveredNode && !isHovered && !isConnected;

          const pulseScale = 1 + Math.sin(pulsePhase + parseInt(node.id) * 0.5) * 0.1 * node.activity;
          const color = getNodeColor(node.type);

          return (
            <g
              key={node.id}
              transform={`translate(${scaleX(node.x)}, ${scaleY(node.y)})`}
              className="cursor-pointer transition-all duration-300"
              onMouseEnter={() => onNodeHover(node)}
              onMouseLeave={() => onNodeHover(null)}
              style={{ opacity: isDimmed ? 0.3 : 1 }}
            >
              {/* Pulse ring */}
              <circle
                r={node.size * pulseScale * 1.5}
                fill="none"
                stroke={color}
                strokeWidth={1}
                opacity={0.3 * node.activity}
                className="animate-pulse"
              />
              
              {/* Outer glow */}
              <circle
                r={node.size * 1.2}
                fill={color}
                opacity={isHovered ? 0.2 : 0.1}
                filter="url(#glow)"
              />

              {/* Main node */}
              <circle
                r={node.size}
                fill={`${color}20`}
                stroke={color}
                strokeWidth={isHovered ? 3 : 2}
                className="transition-all duration-300"
              />

              {/* Inner core */}
              <circle
                r={node.size * 0.4}
                fill={color}
                opacity={0.8}
              />

              {/* Activity indicator */}
              <circle
                r={4}
                cx={node.size * 0.7}
                cy={-node.size * 0.7}
                fill="#10B981"
                opacity={node.activity}
                className="animate-pulse"
              />

              {/* Label */}
              {(isHovered || node.size > 28) && (
                <g transform={`translate(0, ${node.size + 15})`}>
                  <rect
                    x={-60}
                    y={-12}
                    width={120}
                    height={24}
                    rx={4}
                    fill="#0A0A0F"
                    stroke={color}
                    strokeWidth={1}
                    opacity={0.9}
                  />
                  <text
                    y={4}
                    textAnchor="middle"
                    fill="#FFFFFF"
                    fontSize={10}
                    fontWeight={500}
                  >
                    {node.name}
                  </text>
                </g>
              )}
            </g>
          );
        })}
      </g>
    </svg>
  );
};

// ============================================================================
// NODE DETAILS PANEL
// ============================================================================

const NodeDetailsPanel: React.FC<{ node: NetworkNode | null }> = ({ node }) => {
  if (!node) {
    return (
      <div className="h-full flex flex-col items-center justify-center text-zinc-500 p-6">
        <Network className="w-12 h-12 mb-4 opacity-30" />
        <p className="text-sm text-center">Hover over a node to view lab details</p>
      </div>
    );
  }

  const getTypeLabel = (type: NetworkNode['type']) => {
    const labels = {
      university: 'University Lab',
      corporate: 'Corporate Research',
      government: 'Government Institute',
      international: 'International Lab',
    };
    return labels[type];
  };

  const getTypeIcon = (type: NetworkNode['type']) => {
    const icons = {
      university: Microscope,
      corporate: Building2,
      government: Globe,
      international: Globe,
    };
    return icons[type];
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 20 }}
      className="h-full p-4"
    >
      <div className="flex items-start gap-3 mb-4">
        <div 
          className="w-12 h-12 rounded-xl flex items-center justify-center"
          style={{ 
            background: `linear-gradient(135deg, ${node.type === 'corporate' ? '#00F0FF20' : '#8B5CF620'}, transparent)` 
          }}
        >
          {node.type === 'corporate' ? (
            <Zap className="w-6 h-6 text-cyan-400" />
          ) : (
            <Microscope className="w-6 h-6 text-violet-400" />
          )}
        </div>
        <div className="flex-1 min-w-0">
          <h4 className="text-white font-semibold truncate">{node.name}</h4>
          <p className="text-zinc-400 text-sm">{getTypeLabel(node.type)}</p>
        </div>
      </div>

      <div className="space-y-3">
        <div className="flex items-center justify-between p-2.5 rounded-lg bg-zinc-900/50">
          <div className="flex items-center gap-2 text-zinc-400">
            <Activity className="w-4 h-4" />
            <span className="text-sm">Activity Score</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-20 h-2 bg-zinc-800 rounded-full overflow-hidden">
              <div 
                className="h-full rounded-full bg-gradient-to-r from-violet-500 to-cyan-500"
                style={{ width: `${node.activity * 100}%` }}
              />
            </div>
            <span className="text-white text-sm font-medium">{Math.round(node.activity * 100)}%</span>
          </div>
        </div>

        <div className="flex items-center justify-between p-2.5 rounded-lg bg-zinc-900/50">
          <div className="flex items-center gap-2 text-zinc-400">
            <FileText className="w-4 h-4" />
            <span className="text-sm">Research Papers</span>
          </div>
          <span className="text-white font-semibold">{node.papers}</span>
        </div>

        <div className="flex items-center justify-between p-2.5 rounded-lg bg-zinc-900/50">
          <div className="flex items-center gap-2 text-zinc-400">
            <Share2 className="w-4 h-4" />
            <span className="text-sm">Active Collaborations</span>
          </div>
          <span className="text-white font-semibold">{node.collaborations}</span>
        </div>
      </div>

      <div className="mt-4 pt-4 border-t border-zinc-800">
        <button className="w-full py-2.5 px-4 rounded-lg bg-violet-500/20 text-violet-400 text-sm font-medium hover:bg-violet-500/30 transition-colors flex items-center justify-center gap-2">
          <ExternalLink className="w-4 h-4" />
          View Lab Profile
        </button>
      </div>
    </motion.div>
  );
};

// Building2 icon component
const Building2: React.FC<{ className?: string }> = ({ className }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18Z" />
    <path d="M6 12H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2" />
    <path d="M18 12h2a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2h-2" />
    <path d="M10 6h4" />
    <path d="M10 10h4" />
    <path d="M10 14h4" />
    <path d="M10 18h4" />
  </svg>
);

// ============================================================================
// RESEARCH FLOW DIAGRAM
// ============================================================================

const ResearchFlowDiagram: React.FC = () => {
  const [activeStage, setActiveStage] = useState(1);
  const [particlePositions, setParticlePositions] = useState([0, 0, 0]);

  const stages: PipelineStage[] = [
    { name: 'Data', icon: Database, count: 1247, throughput: 98.5, status: 'complete' },
    { name: 'Analysis', icon: BarChart3, count: 892, throughput: 87.2, status: 'processing' },
    { name: 'Model', icon: Brain, count: 456, throughput: 72.8, status: 'processing' },
    { name: 'Publication', icon: BookOpen, count: 128, throughput: 45.3, status: 'idle' },
  ];

  // Animate particles flowing through pipeline
  useEffect(() => {
    const interval = setInterval(() => {
      setParticlePositions(prev => [
        (prev[0] + 2) % 100,
        (prev[1] + 1.5) % 100,
        (prev[2] + 1) % 100,
      ]);
    }, 50);

    return () => clearInterval(interval);
  }, []);

  // Rotate active stage
  useEffect(() => {
    const interval = setInterval(() => {
      setActiveStage(prev => (prev + 1) % stages.length);
    }, 3000);

    return () => clearInterval(interval);
  }, [stages.length]);

  return (
    <div className="h-full flex flex-col">
      <div className="flex-1 flex items-center justify-between gap-2 px-2">
        {stages.map((stage, index) => {
          const Icon = stage.icon;
          const isActive = activeStage === index;
          const isComplete = index < activeStage;

          return (
            <React.Fragment key={stage.name}>
              <motion.div
                className={`relative flex flex-col items-center ${index === 0 ? 'flex-1' : 'flex-1'}`}
                animate={{ scale: isActive ? 1.05 : 1 }}
                transition={{ duration: 0.3 }}
              >
                {/* Stage node */}
                <div
                  className={`relative w-14 h-14 rounded-xl flex items-center justify-center transition-all duration-500 ${
                    isActive
                      ? 'bg-gradient-to-br from-violet-500 to-cyan-500 shadow-lg shadow-violet-500/30'
                      : isComplete
                      ? 'bg-emerald-500/20 border border-emerald-500/50'
                      : 'bg-zinc-800/50 border border-zinc-700'
                  }`}
                >
                  <Icon className={`w-6 h-6 ${isActive ? 'text-white' : isComplete ? 'text-emerald-400' : 'text-zinc-500'}`} />
                  
                  {/* Processing indicator */}
                  {isActive && (
                    <div className="absolute -top-1 -right-1 w-4 h-4 bg-cyan-400 rounded-full animate-ping" />
                  )}

                  {/* Particle effects */}
                  {isActive && (
                    <>
                      <motion.div
                        className="absolute w-2 h-2 bg-cyan-400 rounded-full"
                        animate={{
                          x: [0, 20, 40, 60],
                          opacity: [1, 0.8, 0.5, 0],
                        }}
                        transition={{ duration: 2, repeat: Infinity }}
                      />
                    </>
                  )}
                </div>

                {/* Stage info */}
                <div className="mt-3 text-center">
                  <p className={`text-sm font-medium ${isActive ? 'text-white' : 'text-zinc-400'}`}>
                    {stage.name}
                  </p>
                  <p className="text-xs text-zinc-500 mt-0.5">
                    {stage.count.toLocaleString()} items
                  </p>
                  <div className="flex items-center justify-center gap-1 mt-1">
                    <Zap className="w-3 h-3 text-cyan-400" />
                    <span className="text-xs text-cyan-400">{stage.throughput}%</span>
                  </div>
                </div>

                {/* Status indicator */}
                <div className={`absolute -bottom-2 px-2 py-0.5 rounded-full text-[10px] font-medium ${
                  stage.status === 'processing' ? 'bg-cyan-500/20 text-cyan-400' :
                  stage.status === 'complete' ? 'bg-emerald-500/20 text-emerald-400' :
                  'bg-zinc-700 text-zinc-500'
                }`}>
                  {stage.status === 'processing' ? 'Processing' :
                   stage.status === 'complete' ? 'Complete' : 'Idle'}
                </div>
              </motion.div>

              {/* Connector arrow */}
              {index < stages.length - 1 && (
                <div className="flex items-center px-1">
                  <div className="relative w-8 h-0.5 bg-zinc-700 overflow-hidden">
                    <motion.div
                      className="absolute inset-y-0 w-4 bg-gradient-to-r from-violet-500 to-cyan-500"
                      animate={{ x: [-16, 32] }}
                      transition={{ duration: 1.5, repeat: Infinity, ease: 'linear' }}
                    />
                  </div>
                  <ChevronRight className="w-4 h-4 text-zinc-600 -ml-1" />
                </div>
              )}
            </React.Fragment>
          );
        })}
      </div>

      {/* Throughput summary */}
      <div className="mt-6 pt-4 border-t border-zinc-800">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Activity className="w-4 h-4 text-violet-400" />
            <span className="text-sm text-zinc-400">Pipeline Throughput</span>
          </div>
          <span className="text-lg font-semibold text-white">
            <AnimatedCounter value={76} suffix="%" duration={1.5} />
          </span>
        </div>
        <div className="mt-2 h-2 bg-zinc-800 rounded-full overflow-hidden">
          <motion.div
            className="h-full bg-gradient-to-r from-violet-500 via-cyan-500 to-emerald-500"
            initial={{ width: 0 }}
            animate={{ width: '76%' }}
            transition={{ duration: 1.5, delay: 0.5 }}
          />
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// COLLABORATION FEED
// ============================================================================

const CollaborationFeed: React.FC = () => {
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [collaborations, setCollaborations] = useState(MOCK_COLLABORATIONS);

  // Simulate real-time updates
  useEffect(() => {
    const interval = setInterval(() => {
      // Randomly update a collaboration status
      setCollaborations(prev => {
        const newCollabs = [...prev];
        const randomIndex = Math.floor(Math.random() * newCollabs.length);
        const statuses: ('active' | 'pending' | 'completed')[] = ['active', 'pending', 'completed'];
        newCollabs[randomIndex] = {
          ...newCollabs[randomIndex],
          status: statuses[Math.floor(Math.random() * statuses.length)],
        };
        return newCollabs;
      });
    }, 10000);

    return () => clearInterval(interval);
  }, []);

  const formatTime = (date: Date) => {
    const hours = Math.floor((Date.now() - date.getTime()) / (1000 * 60 * 60));
    if (hours < 1) return 'Just now';
    if (hours === 1) return '1 hour ago';
    if (hours < 24) return `${hours} hours ago`;
    return `${Math.floor(hours / 24)} days ago`;
  };

  return (
    <div className="h-full flex flex-col">
      <div className="flex-1 overflow-y-auto space-y-2 pr-1 custom-scrollbar">
        {collaborations.map((collab, index) => (
          <motion.div
            key={collab.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className={`p-3 rounded-xl border transition-all duration-300 cursor-pointer ${
              expandedId === collab.id
                ? 'bg-violet-500/10 border-violet-500/50'
                : 'bg-zinc-900/50 border-zinc-800 hover:border-zinc-700'
            }`}
            onClick={() => setExpandedId(expandedId === collab.id ? null : collab.id)}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-white font-medium text-sm truncate">{collab.labA}</span>
                  <ArrowRight className="w-3 h-3 text-zinc-500 flex-shrink-0" />
                  <span className="text-white font-medium text-sm truncate">{collab.labB}</span>
                </div>
                <p className="text-zinc-400 text-xs truncate">{collab.project}</p>
              </div>
              <div className="flex flex-col items-end gap-1">
                <StatusBadge status={collab.status} />
                <span className="text-zinc-500 text-xs">{formatTime(collab.timestamp)}</span>
              </div>
            </div>

            <AnimatePresence>
              {expandedId === collab.id && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="overflow-hidden"
                >
                  <div className="pt-3 mt-3 border-t border-zinc-800">
                    <p className="text-zinc-400 text-sm leading-relaxed">{collab.description}</p>
                    <div className="mt-3 flex items-center gap-2">
                      <button className="flex-1 py-2 px-3 rounded-lg bg-violet-500/20 text-violet-400 text-xs font-medium hover:bg-violet-500/30 transition-colors">
                        View Details
                      </button>
                      <button className="flex-1 py-2 px-3 rounded-lg bg-zinc-800 text-zinc-400 text-xs font-medium hover:bg-zinc-700 transition-colors">
                        Contact Teams
                      </button>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

// ============================================================================
// MAIN RESEARCH NEXUS COMPONENT
// ============================================================================

const ResearchNexus: React.FC = () => {
  const [hoveredNode, setHoveredNode] = useState<NetworkNode | null>(null);
  const [stats, setStats] = useState<ResearchStats>({
    activeCollaborations: 156,
    researchPapers: 2847,
    crossLabProjects: 89,
    collaborationTrend: 12.5,
    papersTrend: 8.3,
    projectsTrend: 15.2,
  });

  // Simulate real-time stats updates
  useEffect(() => {
    const interval = setInterval(() => {
      setStats(prev => ({
        ...prev,
        activeCollaborations: prev.activeCollaborations + Math.floor(Math.random() * 3) - 1,
        researchPapers: prev.researchPapers + Math.floor(Math.random() * 2),
      }));
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  const statCards = [
    {
      label: 'Active Collaborations',
      value: stats.activeCollaborations,
      trend: stats.collaborationTrend,
      icon: Share2,
      color: 'from-violet-500 to-purple-600',
    },
    {
      label: 'Research Papers',
      value: stats.researchPapers,
      trend: stats.papersTrend,
      icon: FileText,
      color: 'from-cyan-500 to-blue-600',
    },
    {
      label: 'Cross-Lab Projects',
      value: stats.crossLabProjects,
      trend: stats.projectsTrend,
      icon: GitBranch,
      color: 'from-emerald-500 to-teal-600',
    },
  ];

  return (
    <div className="min-h-screen bg-[#0A0A0F] p-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-6"
      >
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-cyan-500 flex items-center justify-center">
            <Network className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">Research Nexus</h1>
            <p className="text-zinc-400 text-sm">Lab connections, collaborations, and research flows</p>
          </div>
        </div>
      </motion.div>

      {/* Network Visualization */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="mb-6"
      >
        <div className="bg-[#12121A]/80 backdrop-blur-xl border border-zinc-800/50 rounded-2xl overflow-hidden">
          <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-800/50">
            <div className="flex items-center gap-2">
              <Globe className="w-5 h-5 text-violet-400" />
              <h2 className="text-lg font-semibold text-white">Global Research Network</h2>
            </div>
            <div className="flex items-center gap-4 text-sm">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-violet-500" />
                <span className="text-zinc-400">University</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-cyan-400" />
                <span className="text-zinc-400">Corporate</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-amber-500" />
                <span className="text-zinc-400">Government</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-pink-500" />
                <span className="text-zinc-400">International</span>
              </div>
            </div>
          </div>
          
          <div className="flex">
            <div className="flex-1 p-4">
              <NetworkGraph
                nodes={MOCK_NODES}
                edges={MOCK_EDGES}
                onNodeHover={setHoveredNode}
                hoveredNode={hoveredNode}
              />
            </div>
            
            {/* Node Details Sidebar */}
            <div className="w-72 border-l border-zinc-800/50 bg-zinc-900/30">
              <AnimatePresence mode="wait">
                <NodeDetailsPanel key={hoveredNode?.id || 'empty'} node={hoveredNode} />
              </AnimatePresence>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Stats Section */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="grid grid-cols-3 gap-4 mb-6"
      >
        {statCards.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 + index * 0.1 }}
              className="bg-[#12121A]/80 backdrop-blur-xl border border-zinc-800/50 rounded-2xl p-5 hover:border-violet-500/30 transition-all duration-300"
            >
              <div className="flex items-start justify-between mb-4">
                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${stat.color} flex items-center justify-center`}>
                  <Icon className="w-6 h-6 text-white" />
                </div>
                <TrendIndicator value={stat.trend} />
              </div>
              <p className="text-zinc-400 text-sm mb-1">{stat.label}</p>
              <p className="text-3xl font-bold text-white">
                <AnimatedCounter value={stat.value} />
              </p>
            </motion.div>
          );
        })}
      </motion.div>

      {/* Bottom Section */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="grid grid-cols-2 gap-6"
      >
        {/* Collaboration Feed */}
        <div className="bg-[#12121A]/80 backdrop-blur-xl border border-zinc-800/50 rounded-2xl p-5">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Users className="w-5 h-5 text-violet-400" />
              <h3 className="text-lg font-semibold text-white">Recent Collaborations</h3>
            </div>
            <button className="text-sm text-violet-400 hover:text-violet-300 transition-colors flex items-center gap-1">
              View All
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
          <div className="h-80">
            <CollaborationFeed />
          </div>
        </div>

        {/* Research Flow Diagram */}
        <div className="bg-[#12121A]/80 backdrop-blur-xl border border-zinc-800/50 rounded-2xl p-5">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <GitBranch className="w-5 h-5 text-cyan-400" />
              <h3 className="text-lg font-semibold text-white">Research Pipeline</h3>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse" />
              <span className="text-sm text-emerald-400">Live</span>
            </div>
          </div>
          <div className="h-80">
            <ResearchFlowDiagram />
          </div>
        </div>
      </motion.div>

      {/* Custom scrollbar styles */}
      <style jsx global>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: rgba(39, 39, 42, 0.5);
          border-radius: 2px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(139, 92, 246, 0.5);
          border-radius: 2px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(139, 92, 246, 0.7);
        }
      `}</style>
    </div>
  );
};

export default ResearchNexus;
