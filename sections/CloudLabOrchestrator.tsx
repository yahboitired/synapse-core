"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence, Reorder } from "framer-motion";
import {
  Cloud,
  Calendar,
  Clock,
  Play,
  Pause,
  CheckCircle,
  AlertCircle,
  ChevronUp,
  ChevronDown,
  X,
  Languages,
  Cpu,
  Beaker,
  Zap,
  TrendingUp,
  MoreHorizontal,
  RefreshCw,
  ArrowRight,
  Database,
  Server,
  HardDrive,
  Activity,
  Sparkles,
  Copy,
  Check,
  Timer,
  BarChart3,
  Layers,
  Plus,
  Search,
  Filter,
  Download,
  Maximize2,
  Minimize2,
  Settings,
  Info,
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";

// ============================================
// TYPES & INTERFACES
// ============================================

type ExperimentStatus = "scheduled" | "running" | "pending" | "completed";

interface Experiment {
  id: string;
  name: string;
  startTime: Date;
  endTime: Date;
  status: ExperimentStatus;
  resourceType: string;
  priority: number;
  description?: string;
}

interface ProtocolTranslation {
  id: string;
  input: string;
  output: string;
  confidence: number;
  timestamp: Date;
}

interface QueuedExperiment {
  id: string;
  name: string;
  priority: "high" | "medium" | "low";
  estimatedStart: Date;
  resources: {
    cpu: number;
    memory: number;
    storage: number;
  };
  duration: number; // minutes
}

interface ResourceAllocation {
  id: string;
  name: string;
  resourceType: "cpu" | "memory" | "storage" | "gpu";
  startTime: Date;
  endTime: Date;
  utilization: number;
}

interface TimelineConflict {
  id: string;
  resourceType: string;
  timeRange: string;
  severity: "warning" | "critical";
  message: string;
}

// ============================================
// MOCK DATA
// ============================================

const generateMockExperiments = (): Experiment[] => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  return [
    {
      id: "exp-001",
      name: "Protein Folding Analysis",
      startTime: new Date(today.getTime() + 9 * 60 * 60 * 1000),
      endTime: new Date(today.getTime() + 11 * 60 * 60 * 1000),
      status: "completed",
      resourceType: "GPU Cluster A",
      priority: 1,
      description: "AlphaFold2-based protein structure prediction",
    },
    {
      id: "exp-002",
      name: "CRISPR Sequence Validation",
      startTime: new Date(today.getTime() + 10 * 60 * 60 * 1000),
      endTime: new Date(today.getTime() + 12.5 * 60 * 60 * 1000),
      status: "running",
      resourceType: "Compute Node B",
      priority: 2,
      description: "Off-target analysis for guide RNA sequences",
    },
    {
      id: "exp-003",
      name: "Metabolomics Profiling",
      startTime: new Date(today.getTime() + 14 * 60 * 60 * 1000),
      endTime: new Date(today.getTime() + 16 * 60 * 60 * 1000),
      status: "scheduled",
      resourceType: "Mass Spec Queue",
      priority: 3,
      description: "LC-MS/MS analysis of cellular metabolites",
    },
    {
      id: "exp-004",
      name: "Single-Cell RNA Seq",
      startTime: new Date(today.getTime() + 15 * 60 * 60 * 1000),
      endTime: new Date(today.getTime() + 18 * 60 * 60 * 1000),
      status: "pending",
      resourceType: "GPU Cluster A",
      priority: 1,
      description: "Cell type clustering and differential expression",
    },
    {
      id: "exp-005",
      name: "Drug Screening Assay",
      startTime: new Date(today.getTime() + 13 * 60 * 60 * 1000),
      endTime: new Date(today.getTime() + 15 * 60 * 60 * 1000),
      status: "scheduled",
      resourceType: "Robotic Platform",
      priority: 2,
      description: "High-throughput compound library screening",
    },
    {
      id: "exp-006",
      name: "Genome Assembly",
      startTime: new Date(today.getTime() + 16 * 60 * 60 * 1000),
      endTime: new Date(today.getTime() + 20 * 60 * 60 * 1000),
      status: "pending",
      resourceType: "Compute Node C",
      priority: 3,
      description: "De novo assembly of long-read sequencing data",
    },
    {
      id: "exp-007",
      name: "Flow Cytometry Analysis",
      startTime: new Date(today.getTime() + 11 * 60 * 60 * 1000),
      endTime: new Date(today.getTime() + 12 * 60 * 60 * 1000),
      status: "completed",
      resourceType: "Flow Cytometer",
      priority: 2,
      description: "Immunophenotyping of PBMC samples",
    },
  ];
};

const generateMockQueue = (): QueuedExperiment[] => [
  {
    id: "queue-001",
    name: "Western Blot Quantification",
    priority: "high",
    estimatedStart: new Date(Date.now() + 30 * 60 * 1000),
    resources: { cpu: 4, memory: 16, storage: 50 },
    duration: 45,
  },
  {
    id: "queue-002",
    name: "qPCR Data Analysis",
    priority: "medium",
    estimatedStart: new Date(Date.now() + 90 * 60 * 1000),
    resources: { cpu: 2, memory: 8, storage: 20 },
    duration: 30,
  },
  {
    id: "queue-003",
    name: "Microscopy Image Stitching",
    priority: "low",
    estimatedStart: new Date(Date.now() + 150 * 60 * 1000),
    resources: { cpu: 8, memory: 32, storage: 200 },
    duration: 120,
  },
  {
    id: "queue-004",
    name: "ELISA Plate Reader",
    priority: "high",
    estimatedStart: new Date(Date.now() + 45 * 60 * 1000),
    resources: { cpu: 1, memory: 4, storage: 10 },
    duration: 15,
  },
  {
    id: "queue-005",
    name: "NMR Spectra Processing",
    priority: "medium",
    estimatedStart: new Date(Date.now() + 180 * 60 * 1000),
    resources: { cpu: 6, memory: 24, storage: 100 },
    duration: 60,
  },
];

const generateMockResourceAllocations = (): ResourceAllocation[] => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  return [
    {
      id: "res-001",
      name: "GPU Cluster A",
      resourceType: "gpu",
      startTime: new Date(today.getTime() + 9 * 60 * 60 * 1000),
      endTime: new Date(today.getTime() + 11 * 60 * 60 * 1000),
      utilization: 85,
    },
    {
      id: "res-002",
      name: "Compute Node B",
      resourceType: "cpu",
      startTime: new Date(today.getTime() + 10 * 60 * 60 * 1000),
      endTime: new Date(today.getTime() + 12.5 * 60 * 60 * 1000),
      utilization: 72,
    },
    {
      id: "res-003",
      name: "Mass Spec Queue",
      resourceType: "storage",
      startTime: new Date(today.getTime() + 14 * 60 * 60 * 1000),
      endTime: new Date(today.getTime() + 16 * 60 * 60 * 1000),
      utilization: 60,
    },
    {
      id: "res-004",
      name: "Memory Pool C",
      resourceType: "memory",
      startTime: new Date(today.getTime() + 11 * 60 * 60 * 1000),
      endTime: new Date(today.getTime() + 15 * 60 * 60 * 1000),
      utilization: 90,
    },
    {
      id: "res-005",
      name: "Robotic Platform",
      resourceType: "cpu",
      startTime: new Date(today.getTime() + 13 * 60 * 60 * 1000),
      endTime: new Date(today.getTime() + 15 * 60 * 60 * 1000),
      utilization: 45,
    },
  ];
};

const exampleProtocols = [
  "Run PCR with 95°C denaturation for 30 seconds, followed by 35 cycles of 95°C/15s, 60°C/30s, 72°C/60s",
  "Incubate cells at 37°C with 5% CO2 for 24 hours, then harvest and extract total RNA using TRIzol",
  "Perform SDS-PAGE with 12% gel at 120V for 90 minutes, transfer to PVDF membrane at 100V for 60 minutes",
  "Centrifuge samples at 12,000g for 15 minutes at 4°C, collect supernatant and store at -80°C",
];

// ============================================
// UTILITY FUNCTIONS
// ============================================

const getStatusColor = (status: ExperimentStatus): string => {
  switch (status) {
    case "scheduled":
      return "#10B981"; // Green
    case "running":
      return "#00F0FF"; // Blue (cyan)
    case "pending":
      return "#FBBF24"; // Yellow
    case "completed":
      return "#6B7280"; // Gray
    default:
      return "#6B7280";
  }
};

const getStatusIcon = (status: ExperimentStatus) => {
  switch (status) {
    case "scheduled":
      return Calendar;
    case "running":
      return Play;
    case "pending":
      return Clock;
    case "completed":
      return CheckCircle;
    default:
      return Clock;
  }
};

const getPriorityColor = (priority: string): string => {
  switch (priority) {
    case "high":
      return "#EF4444";
    case "medium":
      return "#FBBF24";
    case "low":
      return "#10B981";
    default:
      return "#6B7280";
  }
};

const getResourceTypeColor = (type: string): string => {
  switch (type) {
    case "cpu":
      return "#00F0FF";
    case "memory":
      return "#10B981";
    case "storage":
      return "#FBBF24";
    case "gpu":
      return "#A855F7";
    default:
      return "#6B7280";
  }
};

const formatTime = (date: Date): string => {
  return date.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
};

const formatDuration = (minutes: number): string => {
  if (minutes < 60) return `${minutes}m`;
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
};

// ============================================
// SUB-COMPONENTS
// ============================================

// --- Scheduling Calendar Component ---
interface SchedulingCalendarProps {
  experiments: Experiment[];
  onExperimentClick: (exp: Experiment) => void;
}

const SchedulingCalendar: React.FC<SchedulingCalendarProps> = ({
  experiments,
  onExperimentClick,
}) => {
  const hours = Array.from({ length: 14 }, (_, i) => i + 8); // 8 AM to 9 PM
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const [selectedDay, setSelectedDay] = useState(1); // Tuesday (today)
  const [draggedExp, setDraggedExp] = useState<Experiment | null>(null);

  const getExperimentsForHour = (hour: number): Experiment[] => {
    return experiments.filter((exp) => {
      const startHour = exp.startTime.getHours();
      const endHour = exp.endTime.getHours();
      return hour >= startHour && hour < endHour;
    });
  };

  const handleDragStart = (exp: Experiment) => {
    setDraggedExp(exp);
  };

  const handleDragEnd = () => {
    setDraggedExp(null);
  };

  return (
    <div className="bg-[#12121A]/80 backdrop-blur-xl rounded-xl border border-[#00F0FF]/20 overflow-hidden">
      {/* Calendar Header */}
      <div className="flex items-center justify-between p-4 border-b border-[#00F0FF]/10">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <Calendar className="w-5 h-5 text-[#00F0FF]" />
            <span className="text-white font-semibold">Weekly Schedule</span>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-[#10B981]" />
              Scheduled
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-[#00F0FF]" />
              Running
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-[#FBBF24]" />
              Pending
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-gray-500" />
              Completed
            </span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button className="p-2 hover:bg-[#00F0FF]/10 rounded-lg transition-colors">
            <ChevronUp className="w-4 h-4 text-gray-400" />
          </button>
          <span className="text-white text-sm">Jan 14-20, 2025</span>
          <button className="p-2 hover:bg-[#00F0FF]/10 rounded-lg transition-colors">
            <ChevronDown className="w-4 h-4 text-gray-400" />
          </button>
        </div>
      </div>

      {/* Day Selector */}
      <div className="flex border-b border-[#00F0FF]/10">
        {days.map((day, index) => (
          <button
            key={day}
            onClick={() => setSelectedDay(index)}
            className={`flex-1 py-3 text-sm font-medium transition-all ${
              selectedDay === index
                ? "bg-[#00F0FF]/10 text-[#00F0FF] border-b-2 border-[#00F0FF]"
                : "text-gray-400 hover:text-white hover:bg-[#00F0FF]/5"
            }`}
          >
            {day}
          </button>
        ))}
      </div>

      {/* Time Grid */}
      <div className="relative h-[400px] overflow-y-auto">
        <div className="flex">
          {/* Time Labels */}
          <div className="w-16 flex-shrink-0 border-r border-[#00F0FF]/10 bg-[#0A0A0F]/50">
            {hours.map((hour) => (
              <div
                key={hour}
                className="h-16 flex items-start justify-end pr-2 pt-1"
              >
                <span className="text-xs text-gray-500">
                  {hour % 12 || 12} {hour >= 12 ? "PM" : "AM"}
                </span>
              </div>
            ))}
          </div>

          {/* Events Grid */}
          <div className="flex-1 relative">
            {/* Hour Lines */}
            {hours.map((hour) => (
              <div
                key={hour}
                className="h-16 border-b border-[#00F0FF]/5"
              />
            ))}

            {/* Experiment Blocks */}
            <AnimatePresence>
              {experiments.map((exp, index) => {
                const startHour = exp.startTime.getHours();
                const startMinute = exp.startTime.getMinutes();
                const duration =
                  (exp.endTime.getTime() - exp.startTime.getTime()) /
                  (1000 * 60);
                const top =
                  (startHour - 8) * 64 + (startMinute / 60) * 64;
                const height = (duration / 60) * 64;

                const StatusIcon = getStatusIcon(exp.status);

                return (
                  <motion.div
                    key={exp.id}
                    initial={{ opacity: 0, x: -20, scale: 0.9 }}
                    animate={{ opacity: 1, x: 0, scale: 1 }}
                    exit={{ opacity: 0, x: 20, scale: 0.9 }}
                    transition={{
                      delay: index * 0.05,
                      duration: 0.3,
                      ease: "easeOut",
                    }}
                    drag="y"
                    dragConstraints={{ top: 0, bottom: 0 }}
                    dragElastic={0.1}
                    onDragStart={() => handleDragStart(exp)}
                    onDragEnd={handleDragEnd}
                    onClick={() => onExperimentClick(exp)}
                    className="absolute left-2 right-2 rounded-lg p-2 cursor-pointer overflow-hidden group"
                    style={{
                      top: `${top}px`,
                      height: `${Math.max(height, 40)}px`,
                      backgroundColor: `${getStatusColor(exp.status)}20`,
                      borderLeft: `3px solid ${getStatusColor(exp.status)}`,
                    }}
                    whileHover={{
                      scale: 1.02,
                      boxShadow: `0 0 20px ${getStatusColor(exp.status)}40`,
                    }}
                    whileDrag={{
                      scale: 1.05,
                      zIndex: 50,
                    }}
                  >
                    <div className="flex items-start gap-2">
                      <StatusIcon
                        className="w-3 h-3 mt-0.5 flex-shrink-0"
                        style={{ color: getStatusColor(exp.status) }}
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-medium text-white truncate">
                          {exp.name}
                        </p>
                        <p className="text-[10px] text-gray-400 truncate">
                          {formatTime(exp.startTime)} -{" "}
                          {formatTime(exp.endTime)}
                        </p>
                        {height > 50 && (
                          <p className="text-[10px] text-gray-500 truncate mt-1">
                            {exp.resourceType}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Hover Actions */}
                    <motion.div
                      initial={{ opacity: 0 }}
                      whileHover={{ opacity: 1 }}
                      className="absolute top-1 right-1 flex gap-1"
                    >
                      <button className="p-1 bg-black/50 rounded hover:bg-[#00F0FF]/20 transition-colors">
                        <MoreHorizontal className="w-3 h-3 text-gray-400" />
                      </button>
                    </motion.div>
                  </motion.div>
                );
              })}
            </AnimatePresence>

            {/* Current Time Indicator */}
            <motion.div
              className="absolute left-0 right-0 border-t border-red-500 z-10 pointer-events-none"
              style={{
                top: `${(new Date().getHours() - 8 + new Date().getMinutes() / 60) * 64}px`,
              }}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              <div className="absolute -left-1.5 -top-1.5 w-3 h-3 bg-red-500 rounded-full" />
              <span className="absolute left-2 -top-3 text-[10px] text-red-500 bg-[#0A0A0F] px-1">
                Now
              </span>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
};

// --- Protocol Translation Engine Component ---
interface ProtocolTranslationEngineProps {
  onTranslate: (input: string) => void;
}

const ProtocolTranslationEngine: React.FC<
  ProtocolTranslationEngineProps
> = ({ onTranslate }) => {
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [isTranslating, setIsTranslating] = useState(false);
  const [confidence, setConfidence] = useState(0);
  const [history, setHistory] = useState<ProtocolTranslation[]>([]);
  const [showTyping, setShowTyping] = useState(false);
  const [copied, setCopied] = useState(false);

  const simulateTranslation = async (text: string) => {
    setIsTranslating(true);
    setOutput("");
    setShowTyping(true);

    // Simulate API call delay
    await new Promise((resolve) => setTimeout(resolve, 800));

    // Generate mock machine instructions based on input
    const mockOutput = generateMachineInstructions(text);
    setConfidence(Math.floor(Math.random() * 15) + 85); // 85-99%

    // Type out the output
    let currentOutput = "";
    for (let i = 0; i < mockOutput.length; i++) {
      await new Promise((resolve) => setTimeout(resolve, 15));
      currentOutput += mockOutput[i];
      setOutput(currentOutput);
    }

    setIsTranslating(false);
    setShowTyping(false);

    // Add to history
    const newTranslation: ProtocolTranslation = {
      id: `trans-${Date.now()}`,
      input: text,
      output: mockOutput,
      confidence: confidence || 92,
      timestamp: new Date(),
    };
    setHistory((prev) => [newTranslation, ...prev.slice(0, 4)]);
  };

  const generateMachineInstructions = (input: string): string => {
    const lowerInput = input.toLowerCase();

    if (lowerInput.includes("pcr")) {
      return `{
  "protocol": "PCR_AMPLIFICATION",
  "steps": [
    {"step": 1, "action": "INITIAL_DENATURATION", "temp": 95, "time": 30},
    {"step": 2, "action": "CYCLE", "count": 35, "substeps": [
      {"action": "DENATURATION", "temp": 95, "time": 15},
      {"action": "ANNEALING", "temp": 60, "time": 30},
      {"action": "EXTENSION", "temp": 72, "time": 60}
    ]},
    {"step": 3, "action": "FINAL_EXTENSION", "temp": 72, "time": 300}
  ],
  "volume_ul": 50,
  "validated": true
}`;
    } else if (lowerInput.includes("incubate") || lowerInput.includes("cells")) {
      return `{
  "protocol": "CELL_CULTURE_INCUBATION",
  "steps": [
    {"step": 1, "action": "SET_ENVIRONMENT", "temp": 37, "co2_percent": 5},
    {"step": 2, "action": "INCUBATE", "duration_hours": 24},
    {"step": 3, "action": "HARVEST_CELLS", "method": "TRYPSINIZATION"},
    {"step": 4, "action": "EXTRACT_RNA", "reagent": "TRIZOL", "store_temp": -80}
  ],
  "validated": true
}`;
    } else if (lowerInput.includes("sds-page") || lowerInput.includes("gel")) {
      return `{
  "protocol": "SDS_PAGE_ELECTROPHORESIS",
  "steps": [
    {"step": 1, "action": "PREPARE_GEL", "concentration_percent": 12},
    {"step": 2, "action": "LOAD_SAMPLES", "volume_ul": 20},
    {"step": 3, "action": "RUN_ELECTROPHORESIS", "voltage": 120, "time_min": 90},
    {"step": 4, "action": "TRANSFER_TO_MEMBRANE", "type": "PVDF", "voltage": 100, "time_min": 60}
  ],
  "validated": true
}`;
    } else if (lowerInput.includes("centrifuge")) {
      return `{
  "protocol": "CENTRIFUGATION_SEPARATION",
  "steps": [
    {"step": 1, "action": "LOAD_SAMPLES", "balance": true},
    {"step": 2, "action": "SPIN", "rcf": 12000, "time_min": 15, "temp_c": 4},
    {"step": 3, "action": "COLLECT_SUPERNATANT", "careful": true},
    {"step": 4, "action": "STORE", "temp_c": -80, "container": "RNAse_free"}
  ],
  "validated": true
}`;
    }

    return `{
  "protocol": "GENERIC_LAB_PROTOCOL",
  "steps": [
    {"step": 1, "action": "PARSE_INSTRUCTIONS", "confidence": "high"},
    {"step": 2, "action": "VALIDATE_PARAMETERS"},
    {"step": 3, "action": "EXECUTE_SEQUENCE"},
    {"step": 4, "action": "LOG_RESULTS"}
  ],
  "note": "Protocol translated with ${confidence || 92}% confidence",
  "validated": true
}`;
  };

  const handleTranslate = () => {
    if (input.trim()) {
      simulateTranslation(input);
      onTranslate(input);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(output);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const loadExample = (example: string) => {
    setInput(example);
  };

  return (
    <div className="bg-[#12121A]/80 backdrop-blur-xl rounded-xl border border-[#00F0FF]/20 overflow-hidden h-full flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-[#00F0FF]/10">
        <div className="flex items-center gap-2">
          <Languages className="w-5 h-5 text-[#00F0FF]" />
          <span className="text-white font-semibold">
            Protocol Translation
          </span>
        </div>
        {confidence > 0 && (
          <div className="flex items-center gap-2">
            <span className="text-xs text-gray-400">Confidence:</span>
            <div className="flex items-center gap-1">
              <div className="w-20 h-2 bg-gray-700 rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${confidence}%` }}
                  className="h-full rounded-full"
                  style={{
                    backgroundColor:
                      confidence >= 90
                        ? "#10B981"
                        : confidence >= 70
                        ? "#FBBF24"
                        : "#EF4444",
                  }}
                />
              </div>
              <span
                className={`text-xs font-medium ${
                  confidence >= 90
                    ? "text-green-400"
                    : confidence >= 70
                    ? "text-yellow-400"
                    : "text-red-400"
                }`}
              >
                {confidence}%
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Input Section */}
      <div className="p-4 space-y-3">
        <div className="relative">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Describe your protocol in natural language..."
            className="w-full h-24 bg-[#0A0A0F] border border-[#00F0FF]/20 rounded-lg p-3 text-sm text-white placeholder-gray-500 resize-none focus:outline-none focus:border-[#00F0FF]/50 transition-colors"
          />
          <div className="absolute bottom-2 right-2 text-xs text-gray-500">
            {input.length} chars
          </div>
        </div>

        {/* Example Protocols */}
        <div className="flex flex-wrap gap-2">
          <span className="text-xs text-gray-500">Try:</span>
          {exampleProtocols.slice(0, 3).map((example, index) => (
            <button
              key={index}
              onClick={() => loadExample(example)}
              className="text-xs text-[#00F0FF]/70 hover:text-[#00F0FF] bg-[#00F0FF]/5 hover:bg-[#00F0FF]/10 px-2 py-1 rounded transition-colors truncate max-w-[150px]"
            >
              {example.substring(0, 30)}...
            </button>
          ))}
        </div>

        <button
          onClick={handleTranslate}
          disabled={!input.trim() || isTranslating}
          className="w-full flex items-center justify-center gap-2 py-2 bg-gradient-to-r from-[#00F0FF]/20 to-[#00F0FF]/10 border border-[#00F0FF]/30 rounded-lg text-[#00F0FF] font-medium hover:bg-[#00F0FF]/20 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
        >
          {isTranslating ? (
            <>
              <RefreshCw className="w-4 h-4 animate-spin" />
              Translating...
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4" />
              Translate Protocol
            </>
          )}
        </button>
      </div>

      {/* Output Section */}
      <div className="flex-1 px-4 pb-4">
        <div className="h-full bg-[#0A0A0F] border border-[#00F0FF]/10 rounded-lg overflow-hidden flex flex-col">
          <div className="flex items-center justify-between px-3 py-2 border-b border-[#00F0FF]/10 bg-[#12121A]/50">
            <span className="text-xs text-gray-400 flex items-center gap-1">
              <Cpu className="w-3 h-3" />
              Machine Instructions
            </span>
            {output && (
              <button
                onClick={handleCopy}
                className="text-xs text-gray-500 hover:text-[#00F0FF] flex items-center gap-1 transition-colors"
              >
                {copied ? (
                  <>
                    <Check className="w-3 h-3" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="w-3 h-3" />
                    Copy
                  </>
                )}
              </button>
            )}
          </div>
          <div className="flex-1 p-3 overflow-auto">
            {output ? (
              <pre className="text-xs text-green-400 font-mono whitespace-pre-wrap">
                {output}
                {showTyping && (
                  <motion.span
                    animate={{ opacity: [1, 0] }}
                    transition={{ repeat: Infinity, duration: 0.5 }}
                    className="inline-block w-2 h-4 bg-green-400 ml-1"
                  />
                )}
              </pre>
            ) : (
              <div className="h-full flex items-center justify-center text-gray-500 text-sm">
                <div className="text-center">
                  <Cpu className="w-8 h-8 mx-auto mb-2 opacity-30" />
                  <p>Translated instructions will appear here</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* History */}
      {history.length > 0 && (
        <div className="px-4 pb-4">
          <p className="text-xs text-gray-500 mb-2">Recent Translations</p>
          <div className="space-y-2 max-h-32 overflow-auto">
            {history.map((item) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-2 bg-[#0A0A0F] rounded-lg border border-[#00F0FF]/10 cursor-pointer hover:border-[#00F0FF]/30 transition-colors"
                onClick={() => {
                  setInput(item.input);
                  setOutput(item.output);
                  setConfidence(item.confidence);
                }}
              >
                <p className="text-xs text-gray-300 truncate">{item.input}</p>
                <div className="flex items-center justify-between mt-1">
                  <span className="text-[10px] text-gray-500">
                    {item.timestamp.toLocaleTimeString()}
                  </span>
                  <span
                    className={`text-[10px] ${
                      item.confidence >= 90
                        ? "text-green-400"
                        : "text-yellow-400"
                    }`}
                  >
                    {item.confidence}% confidence
                  </span>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

// --- Experiment Queue Component ---
interface ExperimentQueueProps {
  queue: QueuedExperiment[];
  onQueueUpdate: (queue: QueuedExperiment[]) => void;
}

const ExperimentQueue: React.FC<ExperimentQueueProps> = ({
  queue,
  onQueueUpdate,
}) => {
  const [items, setItems] = useState(queue);
  const [removedId, setRemovedId] = useState<string | null>(null);

  useEffect(() => {
    setItems(queue);
  }, [queue]);

  const moveItem = (index: number, direction: "up" | "down") => {
    const newItems = [...items];
    const newIndex = direction === "up" ? index - 1 : index + 1;

    if (newIndex >= 0 && newIndex < newItems.length) {
      [newItems[index], newItems[newIndex]] = [
        newItems[newIndex],
        newItems[index],
      ];
      setItems(newItems);
      onQueueUpdate(newItems);
    }
  };

  const removeItem = (id: string) => {
    setRemovedId(id);
    setTimeout(() => {
      const newItems = items.filter((item) => item.id !== id);
      setItems(newItems);
      onQueueUpdate(newItems);
      setRemovedId(null);
    }, 300);
  };

  return (
    <div className="bg-[#12121A]/80 backdrop-blur-xl rounded-xl border border-[#00F0FF]/20 overflow-hidden h-full flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-[#00F0FF]/10">
        <div className="flex items-center gap-2">
          <Layers className="w-5 h-5 text-[#00F0FF]" />
          <span className="text-white font-semibold">Experiment Queue</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-gray-400">{items.length} items</span>
          <button className="p-1.5 hover:bg-[#00F0FF]/10 rounded-lg transition-colors">
            <Plus className="w-4 h-4 text-[#00F0FF]" />
          </button>
        </div>
      </div>

      {/* Queue List */}
      <div className="flex-1 overflow-auto p-4">
        <div className="space-y-2">
          <AnimatePresence mode="popLayout">
            {items.map((item, index) => (
              <motion.div
                key={item.id}
                layout
                initial={{ opacity: 0, x: -20 }}
                animate={{
                  opacity: removedId === item.id ? 0 : 1,
                  x: removedId === item.id ? 100 : 0,
                  scale: removedId === item.id ? 0.8 : 1,
                }}
                exit={{ opacity: 0, x: 100, scale: 0.8 }}
                transition={{ duration: 0.3, ease: "easeInOut" }}
                className="p-3 bg-[#0A0A0F] rounded-lg border border-[#00F0FF]/10 hover:border-[#00F0FF]/30 transition-all group"
              >
                <div className="flex items-start gap-3">
                  {/* Priority Indicator */}
                  <div
                    className="w-1 h-full min-h-[40px] rounded-full"
                    style={{ backgroundColor: getPriorityColor(item.priority) }}
                  />

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-medium text-white truncate">
                        {item.name}
                      </p>
                      <span
                        className="text-[10px] px-1.5 py-0.5 rounded uppercase"
                        style={{
                          backgroundColor: `${getPriorityColor(
                            item.priority
                          )}20`,
                          color: getPriorityColor(item.priority),
                        }}
                      >
                        {item.priority}
                      </span>
                    </div>

                    <div className="flex items-center gap-4 mt-2 text-xs text-gray-400">
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {formatTime(item.estimatedStart)}
                      </span>
                      <span className="flex items-center gap-1">
                        <Timer className="w-3 h-3" />
                        {formatDuration(item.duration)}
                      </span>
                    </div>

                    {/* Resource Requirements */}
                    <div className="flex items-center gap-3 mt-2">
                      <span className="flex items-center gap-1 text-[10px] text-gray-500">
                        <Cpu className="w-3 h-3" />
                        {item.resources.cpu} cores
                      </span>
                      <span className="flex items-center gap-1 text-[10px] text-gray-500">
                        <Database className="w-3 h-3" />
                        {item.resources.memory}GB
                      </span>
                      <span className="flex items-center gap-1 text-[10px] text-gray-500">
                        <HardDrive className="w-3 h-3" />
                        {item.resources.storage}GB
                      </span>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex flex-col gap-1">
                    <button
                      onClick={() => moveItem(index, "up")}
                      disabled={index === 0}
                      className="p-1 hover:bg-[#00F0FF]/10 rounded disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                    >
                      <ChevronUp className="w-3 h-3 text-gray-400" />
                    </button>
                    <button
                      onClick={() => moveItem(index, "down")}
                      disabled={index === items.length - 1}
                      className="p-1 hover:bg-[#00F0FF]/10 rounded disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                    >
                      <ChevronDown className="w-3 h-3 text-gray-400" />
                    </button>
                  </div>

                  <button
                    onClick={() => removeItem(item.id)}
                    className="p-1.5 hover:bg-red-500/20 rounded-lg transition-colors opacity-0 group-hover:opacity-100"
                  >
                    <X className="w-4 h-4 text-red-400" />
                  </button>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>

          {items.length === 0 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-8 text-gray-500"
            >
              <Layers className="w-12 h-12 mx-auto mb-2 opacity-30" />
              <p>Queue is empty</p>
              <p className="text-sm">Add experiments to get started</p>
            </motion.div>
          )}
        </div>
      </div>

      {/* Footer Stats */}
      <div className="p-4 border-t border-[#00F0FF]/10 bg-[#0A0A0F]/50">
        <div className="flex items-center justify-between text-xs">
          <span className="text-gray-500">Total Resources Needed:</span>
          <div className="flex items-center gap-3">
            <span className="text-[#00F0FF]">
              {items.reduce((sum, item) => sum + item.resources.cpu, 0)} CPU
            </span>
            <span className="text-[#10B981]">
              {items.reduce((sum, item) => sum + item.resources.memory, 0)}GB RAM
            </span>
            <span className="text-[#FBBF24]">
              {items.reduce((sum, item) => sum + item.resources.storage, 0)}GB
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

// --- Resource Timeline Component ---
interface ResourceTimelineProps {
  allocations: ResourceAllocation[];
}

const ResourceTimeline: React.FC<ResourceTimelineProps> = ({
  allocations,
}) => {
  const [conflicts] = useState<TimelineConflict[]>([
    {
      id: "conflict-001",
      resourceType: "GPU Cluster A",
      timeRange: "2:00 PM - 4:00 PM",
      severity: "warning",
      message: "High utilization predicted (95%)",
    },
    {
      id: "conflict-002",
      resourceType: "Memory Pool C",
      timeRange: "3:00 PM - 5:00 PM",
      severity: "critical",
      message: "Resource overallocation detected",
    },
  ]);

  const hours = Array.from({ length: 14 }, (_, i) => i + 8);
  const resourceTypes = ["cpu", "memory", "storage", "gpu"] as const;

  const getAllocationsForResource = (type: string) => {
    return allocations.filter((a) => a.resourceType === type);
  };

  return (
    <div className="bg-[#12121A]/80 backdrop-blur-xl rounded-xl border border-[#00F0FF]/20 overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-[#00F0FF]/10">
        <div className="flex items-center gap-2">
          <BarChart3 className="w-5 h-5 text-[#00F0FF]" />
          <span className="text-white font-semibold">Resource Timeline</span>
        </div>
        <div className="flex items-center gap-4">
          {/* Legend */}
          <div className="flex items-center gap-3 text-xs">
            {resourceTypes.map((type) => (
              <span key={type} className="flex items-center gap-1">
                <span
                  className="w-2 h-2 rounded-full"
                  style={{ backgroundColor: getResourceTypeColor(type) }}
                />
                <span className="text-gray-400 uppercase">{type}</span>
              </span>
            ))}
          </div>
          <button className="p-1.5 hover:bg-[#00F0FF]/10 rounded-lg transition-colors">
            <Settings className="w-4 h-4 text-gray-400" />
          </button>
        </div>
      </div>

      {/* Timeline Content */}
      <div className="p-4">
        {/* Time Scale */}
        <div className="flex ml-24 mb-2">
          {hours.map((hour) => (
            <div key={hour} className="flex-1 text-center">
              <span className="text-[10px] text-gray-500">
                {hour % 12 || 12} {hour >= 12 ? "P" : "A"}
              </span>
            </div>
          ))}
        </div>

        {/* Resource Rows */}
        <div className="space-y-3">
          {resourceTypes.map((type) => {
            const typeAllocations = getAllocationsForResource(type);

            return (
              <motion.div
                key={type}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3 }}
                className="flex items-center"
              >
                {/* Resource Label */}
                <div className="w-24 flex-shrink-0">
                  <span className="text-xs text-gray-400 uppercase font-medium">
                    {type}
                  </span>
                </div>

                {/* Timeline Bar */}
                <div className="flex-1 h-10 bg-[#0A0A0F] rounded-lg relative overflow-hidden">
                  {/* Hour Markers */}
                  <div className="absolute inset-0 flex">
                    {hours.map((_, i) => (
                      <div
                        key={i}
                        className="flex-1 border-r border-[#00F0FF]/5"
                      />
                    ))}
                  </div>

                  {/* Allocation Bars */}
                  {typeAllocations.map((allocation, index) => {
                    const startHour = allocation.startTime.getHours();
                    const startMinute = allocation.startTime.getMinutes();
                    const endHour = allocation.endTime.getHours();
                    const endMinute = allocation.endTime.getMinutes();

                    const left =
                      ((startHour - 8 + startMinute / 60) / 14) * 100;
                    const width =
                      ((endHour - startHour + (endMinute - startMinute) / 60) /
                        14) *
                      100;

                    return (
                      <motion.div
                        key={allocation.id}
                        initial={{ width: 0, opacity: 0 }}
                        animate={{ width: `${width}%`, opacity: 1 }}
                        transition={{
                          duration: 0.8,
                          delay: index * 0.1,
                          ease: "easeOut",
                        }}
                        className="absolute h-6 top-2 rounded-md flex items-center px-2 cursor-pointer group"
                        style={{
                          left: `${left}%`,
                          backgroundColor: `${getResourceTypeColor(type)}30`,
                          border: `1px solid ${getResourceTypeColor(type)}`,
                        }}
                      >
                        <span className="text-[10px] text-white truncate opacity-0 group-hover:opacity-100 transition-opacity">
                          {allocation.name}
                        </span>

                        {/* Tooltip */}
                        <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 bg-[#0A0A0F] border border-[#00F0FF]/30 rounded text-xs text-white opacity-0 group-hover:opacity-100 pointer-events-none whitespace-nowrap z-10">
                          {allocation.name}: {allocation.utilization}%
                          utilization
                        </div>
                      </motion.div>
                    );
                  })}

                  {/* Empty State */}
                  {typeAllocations.length === 0 && (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <span className="text-[10px] text-gray-600">
                        No allocations
                      </span>
                    </div>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Conflict Warnings */}
        {conflicts.length > 0 && (
          <div className="mt-4 space-y-2">
            <p className="text-xs text-gray-500 flex items-center gap-1">
              <AlertCircle className="w-3 h-3" />
              Optimization Suggestions
            </p>
            {conflicts.map((conflict) => (
              <motion.div
                key={conflict.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`flex items-center gap-3 p-2 rounded-lg ${
                  conflict.severity === "critical"
                    ? "bg-red-500/10 border border-red-500/30"
                    : "bg-yellow-500/10 border border-yellow-500/30"
                }`}
              >
                <AlertCircle
                  className={`w-4 h-4 ${
                    conflict.severity === "critical"
                      ? "text-red-400"
                      : "text-yellow-400"
                  }`}
                />
                <div className="flex-1">
                  <p className="text-xs text-white">{conflict.message}</p>
                  <p className="text-[10px] text-gray-500">
                    {conflict.resourceType} • {conflict.timeRange}
                  </p>
                </div>
                <button
                  className={`text-xs px-2 py-1 rounded transition-colors ${
                    conflict.severity === "critical"
                      ? "bg-red-500/20 text-red-400 hover:bg-red-500/30"
                      : "bg-yellow-500/20 text-yellow-400 hover:bg-yellow-500/30"
                  }`}
                >
                  Optimize
                </button>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

// --- Experiment Detail Modal ---
interface ExperimentDetailModalProps {
  experiment: Experiment | null;
  onClose: () => void;
}

const ExperimentDetailModal: React.FC<ExperimentDetailModalProps> = ({
  experiment,
  onClose,
}) => {
  if (!experiment) return null;

  const StatusIcon = getStatusIcon(experiment.status);

  return (
    <AnimatePresence>
      {experiment && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            className="bg-[#12121A] border border-[#00F0FF]/30 rounded-xl max-w-md w-full overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div
              className="p-4 border-b border-[#00F0FF]/10"
              style={{
                background: `linear-gradient(135deg, ${getStatusColor(
                  experiment.status
                )}10, transparent)`,
              }}
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div
                    className="w-10 h-10 rounded-lg flex items-center justify-center"
                    style={{
                      backgroundColor: `${getStatusColor(
                        experiment.status
                      )}20`,
                    }}
                  >
                    <StatusIcon
                      className="w-5 h-5"
                      style={{ color: getStatusColor(experiment.status) }}
                    />
                  </div>
                  <div>
                    <h3 className="text-white font-semibold">
                      {experiment.name}
                    </h3>
                    <span
                      className="text-xs uppercase"
                      style={{ color: getStatusColor(experiment.status) }}
                    >
                      {experiment.status}
                    </span>
                  </div>
                </div>
                <button
                  onClick={onClose}
                  className="p-1 hover:bg-[#00F0FF]/10 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5 text-gray-400" />
                </button>
              </div>
            </div>

            {/* Content */}
            <div className="p-4 space-y-4">
              <div>
                <p className="text-xs text-gray-500 mb-1">Description</p>
                <p className="text-sm text-gray-300">
                  {experiment.description || "No description available"}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-gray-500 mb-1">Start Time</p>
                  <p className="text-sm text-white flex items-center gap-1">
                    <Clock className="w-3 h-3 text-[#00F0FF]" />
                    {formatTime(experiment.startTime)}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 mb-1">End Time</p>
                  <p className="text-sm text-white flex items-center gap-1">
                    <Clock className="w-3 h-3 text-[#00F0FF]" />
                    {formatTime(experiment.endTime)}
                  </p>
                </div>
              </div>

              <div>
                <p className="text-xs text-gray-500 mb-1">Resource</p>
                <p className="text-sm text-white flex items-center gap-1">
                  <Server className="w-3 h-3 text-[#10B981]" />
                  {experiment.resourceType}
                </p>
              </div>

              <div>
                <p className="text-xs text-gray-500 mb-1">Priority Level</p>
                <div className="flex items-center gap-2">
                  <div className="flex">
                    {[1, 2, 3].map((level) => (
                      <div
                        key={level}
                        className={`w-6 h-2 rounded-sm mr-1 ${
                          level <= experiment.priority
                            ? "bg-[#00F0FF]"
                            : "bg-gray-700"
                        }`}
                      />
                    ))}
                  </div>
                  <span className="text-xs text-gray-400">
                    Level {experiment.priority}
                  </span>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="p-4 border-t border-[#00F0FF]/10 flex gap-2">
              {experiment.status === "scheduled" && (
                <button className="flex-1 flex items-center justify-center gap-2 py-2 bg-[#00F0FF]/20 border border-[#00F0FF]/30 rounded-lg text-[#00F0FF] text-sm font-medium hover:bg-[#00F0FF]/30 transition-colors">
                  <Play className="w-4 h-4" />
                  Start Now
                </button>
              )}
              {experiment.status === "running" && (
                <button className="flex-1 flex items-center justify-center gap-2 py-2 bg-yellow-500/20 border border-yellow-500/30 rounded-lg text-yellow-400 text-sm font-medium hover:bg-yellow-500/30 transition-colors">
                  <Pause className="w-4 h-4" />
                  Pause
                </button>
              )}
              <button className="flex-1 flex items-center justify-center gap-2 py-2 bg-[#0A0A0F] border border-[#00F0FF]/20 rounded-lg text-gray-400 text-sm hover:text-white hover:border-[#00F0FF]/40 transition-colors">
                <Settings className="w-4 h-4" />
                Configure
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

// ============================================
// MAIN COMPONENT
// ============================================

export default function CloudLabOrchestrator() {
  const [experiments, setExperiments] = useState<Experiment[]>([]);
  const [queue, setQueue] = useState<QueuedExperiment[]>([]);
  const [resourceAllocations, setResourceAllocations] = useState<
    ResourceAllocation[]
  >([]);
  const [selectedExperiment, setSelectedExperiment] = useState<Experiment | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const wsRef = useRef<WebSocket | null>(null);

  // Initialize data
  useEffect(() => {
    setExperiments(generateMockExperiments());
    setQueue(generateMockQueue());
    setResourceAllocations(generateMockResourceAllocations());

    // Simulate WebSocket connection
    const connectWebSocket = () => {
      setIsConnected(true);

      // Simulate receiving updates
      const interval = setInterval(() => {
        // Randomly update an experiment status
        setExperiments((prev) => {
          const newExperiments = [...prev];
          const runningIndex = newExperiments.findIndex(
            (e) => e.status === "running"
          );
          if (runningIndex !== -1 && Math.random() > 0.7) {
            newExperiments[runningIndex] = {
              ...newExperiments[runningIndex],
              status: "completed",
            };
          }
          return newExperiments;
        });
      }, 10000);

      return () => clearInterval(interval);
    };

    connectWebSocket();

    return () => {
      if (wsRef.current) {
        wsRef.current.close();
      }
    };
  }, []);

  const handleExperimentClick = (exp: Experiment) => {
    setSelectedExperiment(exp);
  };

  const handleQueueUpdate = (newQueue: QueuedExperiment[]) => {
    setQueue(newQueue);
  };

  const handleProtocolTranslate = (input: string) => {
    console.log("Protocol translation requested:", input);
  };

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
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#00F0FF]/20 to-[#10B981]/20 border border-[#00F0FF]/30 flex items-center justify-center">
              <Cloud className="w-6 h-6 text-[#00F0FF]" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white">
                Cloud Lab Orchestrator
              </h1>
              <p className="text-sm text-gray-400">
                Experiment scheduling and protocol translation
              </p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 px-3 py-1.5 bg-[#12121A] rounded-lg border border-[#00F0FF]/20">
              <div
                className={`w-2 h-2 rounded-full ${
                  isConnected ? "bg-green-400 animate-pulse" : "bg-red-400"
                }`}
              />
              <span className="text-xs text-gray-400">
                {isConnected ? "Live Sync" : "Disconnected"}
              </span>
            </div>
            <button className="p-2 hover:bg-[#00F0FF]/10 rounded-lg transition-colors">
              <RefreshCw className="w-5 h-5 text-gray-400" />
            </button>
          </div>
        </div>
      </motion.div>

      {/* Main Content */}
      <div className="space-y-6">
        {/* Top Section: Scheduling Calendar */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <SchedulingCalendar
            experiments={experiments}
            onExperimentClick={handleExperimentClick}
          />
        </motion.section>

        {/* Middle Section: 2-Column Layout */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="grid grid-cols-1 lg:grid-cols-2 gap-6"
        >
          {/* Left: Protocol Translation Engine */}
          <div className="h-[500px]">
            <ProtocolTranslationEngine onTranslate={handleProtocolTranslate} />
          </div>

          {/* Right: Experiment Queue */}
          <div className="h-[500px]">
            <ExperimentQueue queue={queue} onQueueUpdate={handleQueueUpdate} />
          </div>
        </motion.section>

        {/* Bottom Section: Resource Timeline */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <ResourceTimeline allocations={resourceAllocations} />
        </motion.section>
      </div>

      {/* Experiment Detail Modal */}
      <ExperimentDetailModal
        experiment={selectedExperiment}
        onClose={() => setSelectedExperiment(null)}
      />
    </div>
  );
}
