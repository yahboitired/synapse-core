'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Cpu,
  Code,
  Database,
  Cloud,
  FileText,
  Server,
  Play,
  Pause,
  RotateCw,
  CheckCircle,
  Clock,
  AlertTriangle,
  Zap,
  Activity,
  HardDrive,
  Layers,
  Terminal,
  ChevronRight,
  Wifi,
  WifiOff,
  RefreshCw,
  BarChart3,
  Brain,
  Box,
  TrendingUp,
  MoreHorizontal,
  Trash2,
  Settings,
  Download,
  Eye
} from 'lucide-react';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line
} from 'recharts';

// ============================================
// TYPES & INTERFACES
// ============================================

interface Simulation {
  id: string;
  name: string;
  progress: number;
  status: 'running' | 'queued' | 'completed' | 'failed';
  eta: string;
  cpuUsage: number;
  memoryUsage: number;
  startedAt: Date;
}

interface DataSource {
  id: string;
  name: string;
  type: 'database' | 'api' | 'filesystem' | 'cloud';
  status: 'connected' | 'disconnected' | 'syncing' | 'error';
  lastSync: Date;
  recordsCount: number;
}

interface MLModel {
  id: string;
  name: string;
  version: string;
  accuracy: number;
  trainingStatus: 'idle' | 'training' | 'completed' | 'failed';
  deploymentStatus: 'undeployed' | 'deploying' | 'deployed' | 'error';
  lastTrained: Date;
  datasetSize: number;
}

interface ComputeMetrics {
  timestamp: string;
  gpu: number;
  cpu: number;
  memory: number;
  queue: number;
}

interface LogEntry {
  id: string;
  timestamp: Date;
  level: 'INFO' | 'WARN' | 'ERROR' | 'DEBUG';
  message: string;
  source: string;
}

// ============================================
// MOCK DATA GENERATORS
// ============================================

const generateSimulations = (): Simulation[] => [
  {
    id: 'sim-001',
    name: 'Neural Network Training v2.1',
    progress: 78,
    status: 'running',
    eta: '12m 34s',
    cpuUsage: 87,
    memoryUsage: 64,
    startedAt: new Date(Date.now() - 3600000),
  },
  {
    id: 'sim-002',
    name: 'Climate Pattern Analysis',
    progress: 45,
    status: 'running',
    eta: '45m 12s',
    cpuUsage: 92,
    memoryUsage: 78,
    startedAt: new Date(Date.now() - 1800000),
  },
  {
    id: 'sim-003',
    name: 'Protein Folding Simulation',
    progress: 100,
    status: 'completed',
    eta: 'Completed',
    cpuUsage: 0,
    memoryUsage: 0,
    startedAt: new Date(Date.now() - 7200000),
  },
  {
    id: 'sim-004',
    name: 'Financial Market Prediction',
    progress: 23,
    status: 'running',
    eta: '2h 15m',
    cpuUsage: 45,
    memoryUsage: 32,
    startedAt: new Date(Date.now() - 900000),
  },
  {
    id: 'sim-005',
    name: 'Genomic Sequence Analysis',
    progress: 0,
    status: 'queued',
    eta: 'Waiting...',
    cpuUsage: 0,
    memoryUsage: 0,
    startedAt: new Date(),
  },
  {
    id: 'sim-006',
    name: 'Quantum State Simulation',
    progress: 67,
    status: 'running',
    eta: '28m 45s',
    cpuUsage: 95,
    memoryUsage: 82,
    startedAt: new Date(Date.now() - 2400000),
  },
  {
    id: 'sim-007',
    name: 'Fluid Dynamics Model',
    progress: 0,
    status: 'failed',
    eta: 'Failed',
    cpuUsage: 0,
    memoryUsage: 0,
    startedAt: new Date(Date.now() - 600000),
  },
  {
    id: 'sim-008',
    name: 'Drug Interaction Model',
    progress: 0,
    status: 'queued',
    eta: 'Queued (#3)',
    cpuUsage: 0,
    memoryUsage: 0,
    startedAt: new Date(),
  },
];

const generateDataSources = (): DataSource[] => [
  {
    id: 'ds-001',
    name: 'Primary PostgreSQL',
    type: 'database',
    status: 'connected',
    lastSync: new Date(Date.now() - 300000),
    recordsCount: 2847291,
  },
  {
    id: 'ds-002',
    name: 'External API Gateway',
    type: 'api',
    status: 'syncing',
    lastSync: new Date(Date.now() - 60000),
    recordsCount: 45230,
  },
  {
    id: 'ds-003',
    name: 'Research Data Lake',
    type: 'cloud',
    status: 'connected',
    lastSync: new Date(Date.now() - 900000),
    recordsCount: 8923410,
  },
  {
    id: 'ds-004',
    name: 'Local File System',
    type: 'filesystem',
    status: 'connected',
    lastSync: new Date(Date.now() - 180000),
    recordsCount: 156789,
  },
  {
    id: 'ds-005',
    name: 'Backup MongoDB',
    type: 'database',
    status: 'error',
    lastSync: new Date(Date.now() - 86400000),
    recordsCount: 0,
  },
  {
    id: 'ds-006',
    name: 'AWS S3 Bucket',
    type: 'cloud',
    status: 'connected',
    lastSync: new Date(Date.now() - 1200000),
    recordsCount: 5672341,
  },
];

const generateMLModels = (): MLModel[] => [
  {
    id: 'model-001',
    name: 'ResNet-152 Image Classifier',
    version: '3.2.1',
    accuracy: 94.7,
    trainingStatus: 'completed',
    deploymentStatus: 'deployed',
    lastTrained: new Date(Date.now() - 172800000),
    datasetSize: 1250000,
  },
  {
    id: 'model-002',
    name: 'BERT Sentiment Analysis',
    version: '2.0.4',
    accuracy: 91.3,
    trainingStatus: 'training',
    deploymentStatus: 'undeployed',
    lastTrained: new Date(Date.now() - 3600000),
    datasetSize: 890000,
  },
  {
    id: 'model-003',
    name: 'LSTM Time Series',
    version: '1.5.2',
    accuracy: 87.8,
    trainingStatus: 'completed',
    deploymentStatus: 'deployed',
    lastTrained: new Date(Date.now() - 604800000),
    datasetSize: 456000,
  },
  {
    id: 'model-004',
    name: 'YOLO Object Detection',
    version: '4.0.0',
    accuracy: 89.2,
    trainingStatus: 'idle',
    deploymentStatus: 'deploying',
    lastTrained: new Date(Date.now() - 259200000),
    datasetSize: 2340000,
  },
  {
    id: 'model-005',
    name: 'Transformer Seq2Seq',
    version: '1.1.0',
    accuracy: 0,
    trainingStatus: 'failed',
    deploymentStatus: 'undeployed',
    lastTrained: new Date(Date.now() - 86400000),
    datasetSize: 678000,
  },
];

const generateComputeMetrics = (): ComputeMetrics[] => {
  const data: ComputeMetrics[] = [];
  for (let i = 0; i < 20; i++) {
    data.push({
      timestamp: `${i * 3}s`,
      gpu: Math.floor(Math.random() * 40) + 50,
      cpu: Math.floor(Math.random() * 30) + 40,
      memory: Math.floor(Math.random() * 25) + 45,
      queue: Math.floor(Math.random() * 5) + 1,
    });
  }
  return data;
};

const generateInitialLogs = (): LogEntry[] => [
  {
    id: 'log-001',
    timestamp: new Date(Date.now() - 300000),
    level: 'INFO',
    message: 'Simulation core initialized successfully',
    source: 'System',
  },
  {
    id: 'log-002',
    timestamp: new Date(Date.now() - 295000),
    level: 'INFO',
    message: 'Connected to 6 data sources',
    source: 'DataManager',
  },
  {
    id: 'log-003',
    timestamp: new Date(Date.now() - 290000),
    level: 'WARN',
    message: 'Backup MongoDB connection timeout - retrying',
    source: 'Database',
  },
  {
    id: 'log-004',
    timestamp: new Date(Date.now() - 285000),
    level: 'INFO',
    message: 'Loaded 5 ML models from registry',
    source: 'ModelRegistry',
  },
  {
    id: 'log-005',
    timestamp: new Date(Date.now() - 280000),
    level: 'INFO',
    message: 'Neural Network Training v2.1 started - Epoch 1/100',
    source: 'Simulation',
  },
  {
    id: 'log-006',
    timestamp: new Date(Date.now() - 275000),
    level: 'DEBUG',
    message: 'GPU memory allocated: 8.4 GB / 16 GB',
    source: 'GPU',
  },
  {
    id: 'log-007',
    timestamp: new Date(Date.now() - 270000),
    level: 'INFO',
    message: 'Climate Pattern Analysis queued for execution',
    source: 'Scheduler',
  },
  {
    id: 'log-008',
    timestamp: new Date(Date.now() - 265000),
    level: 'INFO',
    message: 'Protein Folding Simulation completed - results saved',
    source: 'Simulation',
  },
  {
    id: 'log-009',
    timestamp: new Date(Date.now() - 260000),
    level: 'WARN',
    message: 'High memory usage detected: 78%',
    source: 'Monitor',
  },
  {
    id: 'log-010',
    timestamp: new Date(Date.now() - 255000),
    level: 'INFO',
    message: 'BERT Sentiment Analysis training resumed',
    source: 'Training',
  },
];

// ============================================
// UTILITY COMPONENTS
// ============================================

const StatusBadge: React.FC<{ status: string }> = ({ status }) => {
  const styles: Record<string, string> = {
    running: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
    queued: 'bg-amber-500/20 text-amber-400 border-amber-500/30',
    completed: 'bg-cyan-500/20 text-cyan-400 border-cyan-500/30',
    failed: 'bg-red-500/20 text-red-400 border-red-500/30',
    connected: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
    disconnected: 'bg-gray-500/20 text-gray-400 border-gray-500/30',
    syncing: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
    error: 'bg-red-500/20 text-red-400 border-red-500/30',
    idle: 'bg-gray-500/20 text-gray-400 border-gray-500/30',
    training: 'bg-violet-500/20 text-violet-400 border-violet-500/30',
    undeployed: 'bg-gray-500/20 text-gray-400 border-gray-500/30',
    deploying: 'bg-amber-500/20 text-amber-400 border-amber-500/30',
    deployed: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
  };

  return (
    <span className={`px-2 py-0.5 text-xs font-mono uppercase tracking-wider border rounded ${styles[status] || styles.idle}`}>
      {status}
    </span>
  );
};

const ProgressBar: React.FC<{ progress: number; status: string; size?: 'sm' | 'md' | 'lg' }> = ({ 
  progress, 
  status,
  size = 'md' 
}) => {
  const heightClass = size === 'sm' ? 'h-1' : size === 'md' ? 'h-2' : 'h-3';
  
  const getBarColor = () => {
    if (status === 'failed') return 'bg-red-500';
    if (status === 'completed') return 'bg-cyan-500';
    if (progress > 80) return 'bg-emerald-500';
    if (progress > 50) return 'bg-amber-500';
    return 'bg-violet-500';
  };

  return (
    <div className={`w-full ${heightClass} bg-white/5 rounded-full overflow-hidden`}>
      <motion.div
        className={`${heightClass} rounded-full ${getBarColor()}`}
        initial={{ width: 0 }}
        animate={{ width: `${progress}%` }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
      />
    </div>
  );
};

const ResourceBar: React.FC<{ label: string; value: number; color: string; icon: React.ReactNode }> = ({ 
  label, 
  value, 
  color,
  icon 
}) => (
  <div className="flex items-center gap-3">
    <div className="text-white/60">{icon}</div>
    <div className="flex-1">
      <div className="flex justify-between items-center mb-1">
        <span className="text-xs text-white/60 font-mono">{label}</span>
        <span className="text-xs font-mono font-bold" style={{ color }}>{value}%</span>
      </div>
      <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
        <motion.div
          className="h-full rounded-full"
          style={{ backgroundColor: color }}
          initial={{ width: 0 }}
          animate={{ width: `${value}%` }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
        />
      </div>
    </div>
  </div>
);

const GlowCard: React.FC<{ children: React.ReactNode; className?: string; glowColor?: string }> = ({ 
  children, 
  className = '',
  glowColor = '#FF006E'
}) => (
  <motion.div
    className={`relative bg-[#12121A]/80 backdrop-blur-sm border border-white/10 rounded-xl overflow-hidden ${className}`}
    whileHover={{ 
      boxShadow: `0 0 30px ${glowColor}20`,
      borderColor: `${glowColor}40`
    }}
    transition={{ duration: 0.3 }}
  >
    <div 
      className="absolute inset-0 opacity-0 hover:opacity-100 transition-opacity duration-300 pointer-events-none"
      style={{ 
        background: `radial-gradient(circle at 50% 0%, ${glowColor}10, transparent 70%)` 
      }}
    />
    {children}
  </motion.div>
);

// ============================================
// TERMINAL COMPONENT
// ============================================

const TerminalComponent: React.FC<{ logs: LogEntry[] }> = ({ logs }) => {
  const terminalRef = useRef<HTMLDivElement>(null);
  const [isAutoScroll, setIsAutoScroll] = useState(true);

  useEffect(() => {
    if (isAutoScroll && terminalRef.current) {
      terminalRef.current.scrollTop = terminalRef.current.scrollHeight;
    }
  }, [logs, isAutoScroll]);

  const getLevelColor = (level: string) => {
    switch (level) {
      case 'ERROR': return 'text-red-400';
      case 'WARN': return 'text-amber-400';
      case 'INFO': return 'text-cyan-400';
      case 'DEBUG': return 'text-violet-400';
      default: return 'text-white/60';
    }
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('en-US', { 
      hour12: false, 
      hour: '2-digit', 
      minute: '2-digit', 
      second: '2-digit',
      fractionalSecondDigits: 3 
    });
  };

  return (
    <GlowCard className="h-full" glowColor="#00F0FF">
      <div className="flex items-center justify-between px-4 py-3 border-b border-white/10 bg-white/5">
        <div className="flex items-center gap-3">
          <Terminal className="w-4 h-4 text-cyan-400" />
          <span className="text-sm font-mono text-white/80">Simulation Logs</span>
          <span className="text-xs text-white/40 font-mono">{logs.length} entries</span>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsAutoScroll(!isAutoScroll)}
            className={`px-2 py-1 text-xs font-mono rounded border transition-colors ${
              isAutoScroll 
                ? 'bg-cyan-500/20 text-cyan-400 border-cyan-500/30' 
                : 'bg-white/5 text-white/40 border-white/10 hover:border-white/20'
            }`}
          >
            AUTO-SCROLL
          </button>
          <button className="p-1.5 text-white/40 hover:text-white/80 transition-colors">
            <Download className="w-4 h-4" />
          </button>
          <button className="p-1.5 text-white/40 hover:text-white/80 transition-colors">
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>
      
      <div 
        ref={terminalRef}
        className="h-48 overflow-y-auto p-4 font-mono text-sm bg-black/40"
        onScroll={() => setIsAutoScroll(false)}
      >
        <div className="space-y-1">
          {logs.map((log, index) => (
            <motion.div
              key={log.id}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.2, delay: index * 0.01 }}
              className="flex items-start gap-3 hover:bg-white/5 px-1 -mx-1 rounded"
            >
              <span className="text-white/30 text-xs shrink-0">{formatTime(log.timestamp)}</span>
              <span className={`text-xs font-bold shrink-0 w-14 ${getLevelColor(log.level)}`}>
                [{log.level}]
              </span>
              <span className="text-white/40 text-xs shrink-0 w-24">{log.source}:</span>
              <span className="text-white/80">{log.message}</span>
            </motion.div>
          ))}
          <motion.div 
            className="flex items-center gap-2 mt-2"
            animate={{ opacity: [1, 0, 1] }}
            transition={{ duration: 1, repeat: Infinity }}
          >
            <span className="text-cyan-400">{'>'}</span>
            <span className="w-2 h-4 bg-cyan-400/80" />
          </motion.div>
        </div>
      </div>
    </GlowCard>
  );
};

// ============================================
// SECTION COMPONENTS
// ============================================

const SimulationCard: React.FC<{ simulation: Simulation; onAction: (id: string, action: string) => void }> = ({ 
  simulation, 
  onAction 
}) => {
  const getStatusIcon = () => {
    switch (simulation.status) {
      case 'running': return <Activity className="w-4 h-4 text-emerald-400 animate-pulse" />;
      case 'queued': return <Clock className="w-4 h-4 text-amber-400" />;
      case 'completed': return <CheckCircle className="w-4 h-4 text-cyan-400" />;
      case 'failed': return <AlertTriangle className="w-4 h-4 text-red-400" />;
      default: return null;
    }
  };

  return (
    <GlowCard className="p-4" glowColor={simulation.status === 'running' ? '#10B981' : '#FF006E'}>
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2">
          {getStatusIcon()}
          <span className="text-sm font-medium text-white/90 truncate max-w-[180px]">{simulation.name}</span>
        </div>
        <StatusBadge status={simulation.status} />
      </div>
      
      <div className="mb-3">
        <div className="flex justify-between items-center mb-1.5">
          <span className="text-xs text-white/50 font-mono">Progress</span>
          <span className="text-xs font-mono font-bold text-white/80">{simulation.progress}%</span>
        </div>
        <ProgressBar progress={simulation.progress} status={simulation.status} />
      </div>
      
      <div className="flex items-center justify-between text-xs mb-3">
        <div className="flex items-center gap-1 text-white/50">
          <Clock className="w-3 h-3" />
          <span className="font-mono">{simulation.eta}</span>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-white/40 font-mono">CPU: {simulation.cpuUsage}%</span>
          <span className="text-white/40 font-mono">MEM: {simulation.memoryUsage}%</span>
        </div>
      </div>
      
      <div className="flex items-center gap-2">
        {simulation.status === 'running' && (
          <>
            <button 
              onClick={() => onAction(simulation.id, 'pause')}
              className="flex-1 flex items-center justify-center gap-1.5 px-3 py-1.5 bg-amber-500/20 text-amber-400 border border-amber-500/30 rounded text-xs font-mono hover:bg-amber-500/30 transition-colors"
            >
              <Pause className="w-3 h-3" />
              PAUSE
            </button>
            <button 
              onClick={() => onAction(simulation.id, 'stop')}
              className="flex-1 flex items-center justify-center gap-1.5 px-3 py-1.5 bg-red-500/20 text-red-400 border border-red-500/30 rounded text-xs font-mono hover:bg-red-500/30 transition-colors"
            >
              <AlertTriangle className="w-3 h-3" />
              STOP
            </button>
          </>
        )}
        {simulation.status === 'queued' && (
          <button 
            onClick={() => onAction(simulation.id, 'start')}
            className="flex-1 flex items-center justify-center gap-1.5 px-3 py-1.5 bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 rounded text-xs font-mono hover:bg-emerald-500/30 transition-colors"
          >
            <Play className="w-3 h-3" />
            START NOW
          </button>
        )}
        {(simulation.status === 'completed' || simulation.status === 'failed') && (
          <>
            <button 
              onClick={() => onAction(simulation.id, 'restart')}
              className="flex-1 flex items-center justify-center gap-1.5 px-3 py-1.5 bg-cyan-500/20 text-cyan-400 border border-cyan-500/30 rounded text-xs font-mono hover:bg-cyan-500/30 transition-colors"
            >
              <RotateCw className="w-3 h-3" />
              RESTART
            </button>
            <button 
              onClick={() => onAction(simulation.id, 'view')}
              className="flex-1 flex items-center justify-center gap-1.5 px-3 py-1.5 bg-violet-500/20 text-violet-400 border border-violet-500/30 rounded text-xs font-mono hover:bg-violet-500/30 transition-colors"
            >
              <Eye className="w-3 h-3" />
              VIEW
            </button>
          </>
        )}
      </div>
    </GlowCard>
  );
};

const DataSourceItem: React.FC<{ source: DataSource; onSync: (id: string) => void }> = ({ source, onSync }) => {
  const getIcon = () => {
    switch (source.type) {
      case 'database': return <Database className="w-4 h-4" />;
      case 'api': return <Cloud className="w-4 h-4" />;
      case 'filesystem': return <FileText className="w-4 h-4" />;
      case 'cloud': return <Server className="w-4 h-4" />;
      default: return <Database className="w-4 h-4" />;
    }
  };

  const getStatusIcon = () => {
    switch (source.status) {
      case 'connected': return <Wifi className="w-3 h-3 text-emerald-400" />;
      case 'disconnected': return <WifiOff className="w-3 h-3 text-gray-400" />;
      case 'syncing': return <RefreshCw className="w-3 h-3 text-blue-400 animate-spin" />;
      case 'error': return <AlertTriangle className="w-3 h-3 text-red-400" />;
      default: return null;
    }
  };

  const formatTimeAgo = (date: Date) => {
    const seconds = Math.floor((Date.now() - date.getTime()) / 1000);
    if (seconds < 60) return `${seconds}s ago`;
    if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
    return `${Math.floor(seconds / 86400)}d ago`;
  };

  return (
    <div className="flex items-center gap-3 p-3 bg-white/5 rounded-lg hover:bg-white/10 transition-colors group">
      <div className={`p-2 rounded-lg ${
        source.status === 'connected' ? 'bg-emerald-500/20 text-emerald-400' :
        source.status === 'syncing' ? 'bg-blue-500/20 text-blue-400' :
        source.status === 'error' ? 'bg-red-500/20 text-red-400' :
        'bg-gray-500/20 text-gray-400'
      }`}>
        {getIcon()}
      </div>
      
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium text-white/90 truncate">{source.name}</span>
          {getStatusIcon()}
        </div>
        <div className="flex items-center gap-3 text-xs text-white/50 mt-0.5">
          <span className="uppercase">{source.type}</span>
          <span>•</span>
          <span>Last sync: {formatTimeAgo(source.lastSync)}</span>
        </div>
      </div>
      
      <div className="text-right">
        <div className="text-xs font-mono text-white/60">{source.recordsCount.toLocaleString()}</div>
        <div className="text-xs text-white/40">records</div>
      </div>
      
      <button
        onClick={() => onSync(source.id)}
        disabled={source.status === 'syncing'}
        className="p-2 text-white/40 hover:text-cyan-400 hover:bg-cyan-500/10 rounded-lg transition-colors disabled:opacity-50"
      >
        <RefreshCw className={`w-4 h-4 ${source.status === 'syncing' ? 'animate-spin' : ''}`} />
      </button>
    </div>
  );
};

const MLModelCard: React.FC<{ model: MLModel; onAction: (id: string, action: string) => void }> = ({ model, onAction }) => {
  return (
    <div className="p-3 bg-white/5 rounded-lg hover:bg-white/10 transition-colors">
      <div className="flex items-start justify-between mb-2">
        <div className="flex items-center gap-2">
          <Brain className="w-4 h-4 text-violet-400" />
          <span className="text-sm font-medium text-white/90">{model.name}</span>
        </div>
        <span className="text-xs font-mono text-white/50">v{model.version}</span>
      </div>
      
      <div className="flex items-center gap-4 mb-3">
        <div className="flex-1">
          <div className="text-xs text-white/50 mb-1">Accuracy</div>
          <div className="flex items-center gap-2">
            <div className="flex-1 h-1.5 bg-white/10 rounded-full overflow-hidden">
              <motion.div
                className="h-full bg-gradient-to-r from-violet-500 to-fuchsia-500 rounded-full"
                initial={{ width: 0 }}
                animate={{ width: `${model.accuracy}%` }}
                transition={{ duration: 1, ease: 'easeOut' }}
              />
            </div>
            <span className="text-xs font-mono font-bold text-violet-400">{model.accuracy.toFixed(1)}%</span>
          </div>
        </div>
      </div>
      
      <div className="flex items-center gap-2 mb-3">
        <div className="flex-1">
          <div className="text-xs text-white/50 mb-1">Training</div>
          <StatusBadge status={model.trainingStatus} />
        </div>
        <div className="flex-1">
          <div className="text-xs text-white/50 mb-1">Deployment</div>
          <StatusBadge status={model.deploymentStatus} />
        </div>
      </div>
      
      <div className="flex items-center gap-2">
        <button
          onClick={() => onAction(model.id, 'train')}
          disabled={model.trainingStatus === 'training'}
          className="flex-1 flex items-center justify-center gap-1 px-2 py-1.5 bg-violet-500/20 text-violet-400 border border-violet-500/30 rounded text-xs font-mono hover:bg-violet-500/30 transition-colors disabled:opacity-50"
        >
          <Zap className="w-3 h-3" />
          TRAIN
        </button>
        <button
          onClick={() => onAction(model.id, 'deploy')}
          disabled={model.deploymentStatus === 'deploying'}
          className="flex-1 flex items-center justify-center gap-1 px-2 py-1.5 bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 rounded text-xs font-mono hover:bg-emerald-500/30 transition-colors disabled:opacity-50"
        >
          <Cloud className="w-3 h-3" />
          DEPLOY
        </button>
        <button
          onClick={() => onAction(model.id, 'test')}
          className="px-2 py-1.5 bg-cyan-500/20 text-cyan-400 border border-cyan-500/30 rounded text-xs font-mono hover:bg-cyan-500/30 transition-colors"
        >
          <Play className="w-3 h-3" />
        </button>
      </div>
    </div>
  );
};

const ComputeResources: React.FC<{ metrics: ComputeMetrics[] }> = ({ metrics }) => {
  const currentMetrics = metrics[metrics.length - 1];
  
  const memoryData = [
    { name: 'Used', value: currentMetrics?.memory || 0, color: '#FF006E' },
    { name: 'Free', value: 100 - (currentMetrics?.memory || 0), color: '#1a1a2e' },
  ];

  return (
    <div className="space-y-4">
      {/* GPU/CPU Charts */}
      <div className="h-32">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={metrics}>
            <defs>
              <linearGradient id="gpuGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#FF006E" stopOpacity={0.3}/>
                <stop offset="95%" stopColor="#FF006E" stopOpacity={0}/>
              </linearGradient>
              <linearGradient id="cpuGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#00F0FF" stopOpacity={0.3}/>
                <stop offset="95%" stopColor="#00F0FF" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
            <XAxis dataKey="timestamp" tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 10 }} />
            <YAxis tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 10 }} domain={[0, 100]} />
            <Tooltip 
              contentStyle={{ 
                backgroundColor: '#12121A', 
                border: '1px solid rgba(255,255,255,0.1)',
                borderRadius: '8px'
              }}
              labelStyle={{ color: 'rgba(255,255,255,0.6)' }}
            />
            <Area 
              type="monotone" 
              dataKey="gpu" 
              stroke="#FF006E" 
              fillOpacity={1} 
              fill="url(#gpuGradient)" 
              strokeWidth={2}
              name="GPU %"
            />
            <Area 
              type="monotone" 
              dataKey="cpu" 
              stroke="#00F0FF" 
              fillOpacity={1} 
              fill="url(#cpuGradient)" 
              strokeWidth={2}
              name="CPU %"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
      
      {/* Resource Bars */}
      <div className="space-y-3">
        <ResourceBar 
          label="GPU Utilization" 
          value={currentMetrics?.gpu || 0} 
          color="#FF006E"
          icon={<Zap className="w-4 h-4" />}
        />
        <ResourceBar 
          label="CPU Utilization" 
          value={currentMetrics?.cpu || 0} 
          color="#00F0FF"
          icon={<Cpu className="w-4 h-4" />}
        />
        <ResourceBar 
          label="Memory Usage" 
          value={currentMetrics?.memory || 0} 
          color="#A855F7"
          icon={<HardDrive className="w-4 h-4" />}
        />
      </div>
      
      {/* Memory Gauge */}
      <div className="flex items-center gap-4 p-3 bg-white/5 rounded-lg">
        <div className="w-20 h-20 relative">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={memoryData}
                cx="50%"
                cy="50%"
                innerRadius={25}
                outerRadius={35}
                startAngle={90}
                endAngle={-270}
                dataKey="value"
                stroke="none"
              >
                {memoryData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
            </PieChart>
          </ResponsiveContainer>
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-sm font-mono font-bold text-white/80">{currentMetrics?.memory || 0}%</span>
          </div>
        </div>
        <div className="flex-1">
          <div className="text-sm font-medium text-white/80 mb-1">Memory Allocation</div>
          <div className="text-xs text-white/50 font-mono">12.8 GB / 32 GB used</div>
          <div className="mt-2 flex items-center gap-2">
            <div className="flex items-center gap-1">
              <div className="w-2 h-2 rounded-full bg-[#FF006E]" />
              <span className="text-xs text-white/50">Used</span>
            </div>
            <div className="flex items-center gap-1">
              <div className="w-2 h-2 rounded-full bg-[#1a1a2e] border border-white/20" />
              <span className="text-xs text-white/50">Free</span>
            </div>
          </div>
        </div>
      </div>
      
      {/* Queue Depth */}
      <div className="p-3 bg-white/5 rounded-lg">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <Layers className="w-4 h-4 text-amber-400" />
            <span className="text-sm text-white/80">Queue Depth</span>
          </div>
          <span className="text-lg font-mono font-bold text-amber-400">{currentMetrics?.queue || 0}</span>
        </div>
        <div className="h-2 bg-white/10 rounded-full overflow-hidden">
          <motion.div
            className="h-full bg-gradient-to-r from-amber-500 to-orange-500 rounded-full"
            initial={{ width: 0 }}
            animate={{ width: `${Math.min((currentMetrics?.queue || 0) * 20, 100)}%` }}
            transition={{ duration: 0.5 }}
          />
        </div>
        <div className="flex justify-between text-xs text-white/40 mt-1">
          <span>0</span>
          <span>5</span>
          <span>10</span>
        </div>
      </div>
    </div>
  );
};

// ============================================
// MAIN COMPONENT
// ============================================

const SimulationCore: React.FC = () => {
  const [simulations, setSimulations] = useState<Simulation[]>(generateSimulations());
  const [dataSources, setDataSources] = useState<DataSource[]>(generateDataSources());
  const [mlModels, setMLModels] = useState<MLModel[]>(generateMLModels());
  const [computeMetrics, setComputeMetrics] = useState<ComputeMetrics[]>(generateComputeMetrics());
  const [logs, setLogs] = useState<LogEntry[]>(generateInitialLogs());

  // Real-time updates
  useEffect(() => {
    const interval = setInterval(() => {
      // Update simulation progress
      setSimulations(prev => prev.map(sim => {
        if (sim.status === 'running' && sim.progress < 100) {
          const newProgress = Math.min(sim.progress + Math.random() * 2, 100);
          return {
            ...sim,
            progress: newProgress,
            cpuUsage: Math.floor(Math.random() * 30) + 60,
            memoryUsage: Math.floor(Math.random() * 25) + 50,
          };
        }
        if (sim.progress >= 100 && sim.status === 'running') {
          return { ...sim, status: 'completed', eta: 'Completed' };
        }
        return sim;
      }));

      // Update compute metrics
      setComputeMetrics(prev => {
        const newMetrics = {
          timestamp: `${Date.now()}`,
          gpu: Math.floor(Math.random() * 40) + 50,
          cpu: Math.floor(Math.random() * 30) + 40,
          memory: Math.floor(Math.random() * 25) + 45,
          queue: Math.floor(Math.random() * 5) + 1,
        };
        return [...prev.slice(1), newMetrics];
      });

      // Add random log entries
      if (Math.random() > 0.7) {
        const logMessages = [
          { level: 'INFO' as const, message: 'Simulation progress updated', source: 'Scheduler' },
          { level: 'DEBUG' as const, message: 'GPU batch processing completed', source: 'GPU' },
          { level: 'INFO' as const, message: 'Data sync completed successfully', source: 'DataManager' },
          { level: 'WARN' as const, message: 'Memory usage approaching threshold', source: 'Monitor' },
        ];
        const randomLog = logMessages[Math.floor(Math.random() * logMessages.length)];
        setLogs(prev => [...prev.slice(-49), {
          id: `log-${Date.now()}`,
          timestamp: new Date(),
          ...randomLog,
        }]);
      }
    }, 2000);

    return () => clearInterval(interval);
  }, []);

  const handleSimulationAction = useCallback((id: string, action: string) => {
    setSimulations(prev => prev.map(sim => {
      if (sim.id !== id) return sim;
      switch (action) {
        case 'pause': return { ...sim, status: 'queued', eta: 'Paused' };
        case 'stop': return { ...sim, status: 'failed', eta: 'Stopped' };
        case 'start': return { ...sim, status: 'running', eta: 'Running...' };
        case 'restart': return { ...sim, status: 'running', progress: 0, eta: 'Running...' };
        default: return sim;
      }
    }));
  }, []);

  const handleDataSourceSync = useCallback((id: string) => {
    setDataSources(prev => prev.map(ds => 
      ds.id === id ? { ...ds, status: 'syncing' as const } : ds
    ));
    setTimeout(() => {
      setDataSources(prev => prev.map(ds => 
        ds.id === id ? { ...ds, status: 'connected' as const, lastSync: new Date() } : ds
      ));
    }, 3000);
  }, []);

  const handleModelAction = useCallback((id: string, action: string) => {
    setMLModels(prev => prev.map(model => {
      if (model.id !== id) return model;
      switch (action) {
        case 'train': return { ...model, trainingStatus: 'training' as const };
        case 'deploy': return { ...model, deploymentStatus: 'deploying' as const };
        default: return model;
      }
    }));
  }, []);

  return (
    <div className="min-h-screen bg-[#0A0A0F] text-white p-6 font-sans">
      {/* Header */}
      <motion.div 
        className="flex items-center justify-between mb-6"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="flex items-center gap-4">
          <div className="p-3 bg-gradient-to-br from-[#FF006E] to-[#00F0FF] rounded-xl">
            <Cpu className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">SIMULATION CORE</h1>
            <p className="text-sm text-white/50 font-mono">Simulations • Data Sources • ML Models</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-4 py-2 bg-emerald-500/20 border border-emerald-500/30 rounded-lg">
            <div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse" />
            <span className="text-sm font-mono text-emerald-400">SYSTEM ONLINE</span>
          </div>
          <button className="p-2 bg-white/5 border border-white/10 rounded-lg hover:bg-white/10 transition-colors">
            <Settings className="w-5 h-5 text-white/60" />
          </button>
        </div>
      </motion.div>

      {/* Running Simulations */}
      <motion.section
        className="mb-6"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
      >
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Activity className="w-5 h-5 text-[#FF006E]" />
            <h2 className="text-lg font-semibold text-white">Running Simulations</h2>
            <span className="px-2 py-0.5 bg-white/10 rounded text-xs font-mono text-white/60">
              {simulations.filter(s => s.status === 'running').length} active
            </span>
          </div>
          <button className="flex items-center gap-2 px-3 py-1.5 bg-[#FF006E]/20 text-[#FF006E] border border-[#FF006E]/30 rounded-lg text-sm hover:bg-[#FF006E]/30 transition-colors">
            <Play className="w-4 h-4" />
            New Simulation
          </button>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {simulations.map((sim, index) => (
            <motion.div
              key={sim.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: index * 0.05 }}
            >
              <SimulationCard simulation={sim} onAction={handleSimulationAction} />
            </motion.div>
          ))}
        </div>
      </motion.section>

      {/* Three Column Layout */}
      <motion.section
        className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
      >
        {/* Data Sources */}
        <GlowCard className="p-4" glowColor="#00F0FF">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Database className="w-5 h-5 text-[#00F0FF]" />
              <h3 className="text-lg font-semibold text-white">Data Sources</h3>
            </div>
            <button className="p-1.5 text-white/40 hover:text-[#00F0FF] transition-colors">
              <MoreHorizontal className="w-5 h-5" />
            </button>
          </div>
          <div className="space-y-2 max-h-[400px] overflow-y-auto">
            {dataSources.map(source => (
              <DataSourceItem key={source.id} source={source} onSync={handleDataSourceSync} />
            ))}
          </div>
          <button className="w-full mt-4 flex items-center justify-center gap-2 px-4 py-2 bg-[#00F0FF]/10 text-[#00F0FF] border border-[#00F0FF]/30 rounded-lg text-sm hover:bg-[#00F0FF]/20 transition-colors">
            <Cloud className="w-4 h-4" />
            Add Data Source
          </button>
        </GlowCard>

        {/* ML Models */}
        <GlowCard className="p-4" glowColor="#A855F7">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Brain className="w-5 h-5 text-violet-400" />
              <h3 className="text-lg font-semibold text-white">ML Models</h3>
            </div>
            <button className="p-1.5 text-white/40 hover:text-violet-400 transition-colors">
              <MoreHorizontal className="w-5 h-5" />
            </button>
          </div>
          <div className="space-y-3 max-h-[400px] overflow-y-auto">
            {mlModels.map(model => (
              <MLModelCard key={model.id} model={model} onAction={handleModelAction} />
            ))}
          </div>
          <button className="w-full mt-4 flex items-center justify-center gap-2 px-4 py-2 bg-violet-500/10 text-violet-400 border border-violet-500/30 rounded-lg text-sm hover:bg-violet-500/20 transition-colors">
            <Box className="w-4 h-4" />
            Register Model
          </button>
        </GlowCard>

        {/* Compute Resources */}
        <GlowCard className="p-4" glowColor="#FF006E">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Cpu className="w-5 h-5 text-[#FF006E]" />
              <h3 className="text-lg font-semibold text-white">Compute Resources</h3>
            </div>
            <button className="p-1.5 text-white/40 hover:text-[#FF006E] transition-colors">
              <BarChart3 className="w-5 h-5" />
            </button>
          </div>
          <ComputeResources metrics={computeMetrics} />
        </GlowCard>
      </motion.section>

      {/* Simulation Logs */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.3 }}
      >
        <TerminalComponent logs={logs} />
      </motion.section>
    </div>
  );
};

export default SimulationCore;
