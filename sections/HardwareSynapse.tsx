"use client";

import React, { useState, useEffect, useCallback, useMemo } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  AreaChart,
  Area,
} from "recharts";
import {
  Server,
  Settings,
  Microscope,
  Fan,
  Cpu,
  Thermometer,
  Activity,
  Power,
  RotateCcw,
  Play,
  Square,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Clock,
  Wifi,
  WifiOff,
  HardDrive,
  Beaker,
  Droplets,
  Zap,
  RefreshCw,
  ChevronDown,
  ChevronUp,
  Filter,
  Search,
  Calendar,
  Wrench,
  FileText,
  MoreVertical,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

// ============================================================================
// TYPES & INTERFACES
// ============================================================================

type DeviceStatus = "online" | "offline" | "maintenance" | "error";
type DeviceType = "microscope" | "centrifuge" | "robot" | "spectrometer" | "incubator" | "analyzer";

interface Device {
  id: string;
  name: string;
  type: DeviceType;
  status: DeviceStatus;
  temperature: number;
  utilization: number;
  location: string;
  lastMaintenance: string;
  nextMaintenance: string;
  specifications: {
    model: string;
    serialNumber: string;
    manufacturer: string;
    installedDate: string;
    maxTemperature: number;
    minTemperature: number;
  };
  alerts: Alert[];
}

interface Alert {
  id: string;
  severity: "low" | "medium" | "high" | "critical";
  message: string;
  timestamp: string;
  resolved: boolean;
}

interface MetricDataPoint {
  time: string;
  temperature: number;
  pressure: number;
  utilization: number;
}

interface SoftwareModule {
  id: string;
  name: string;
  version: string;
  status: "running" | "stopped" | "error" | "updating";
  lastUpdate: string;
  uptime: string;
}

// ============================================================================
// MOCK DATA GENERATORS
// ============================================================================

const generateDeviceMetrics = (deviceId: string): MetricDataPoint[] => {
  const data: MetricDataPoint[] = [];
  const now = new Date();
  
  for (let i = 23; i >= 0; i--) {
    const time = new Date(now.getTime() - i * 60 * 60 * 1000);
    data.push({
      time: time.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" }),
      temperature: 20 + Math.random() * 15 + (Math.sin(i * 0.5) * 3),
      pressure: 100 + Math.random() * 20 + (Math.cos(i * 0.3) * 5),
      utilization: 30 + Math.random() * 50 + (Math.sin(i * 0.8) * 15),
    });
  }
  return data;
};

const MOCK_DEVICES: Device[] = [
  {
    id: "dev-001",
    name: "Electron Microscope X-2000",
    type: "microscope",
    status: "online",
    temperature: 22.5,
    utilization: 78,
    location: "Lab A-101",
    lastMaintenance: "2024-01-15",
    nextMaintenance: "2024-04-15",
    specifications: {
      model: "X-2000 Pro",
      serialNumber: "EM-2024-001",
      manufacturer: "NanoVision Systems",
      installedDate: "2023-06-01",
      maxTemperature: 35,
      minTemperature: 15,
    },
    alerts: [],
  },
  {
    id: "dev-002",
    name: "High-Speed Centrifuge C-500",
    type: "centrifuge",
    status: "online",
    temperature: 18.2,
    utilization: 45,
    location: "Lab A-102",
    lastMaintenance: "2024-02-01",
    nextMaintenance: "2024-05-01",
    specifications: {
      model: "C-500 Ultra",
      serialNumber: "CF-2024-015",
      manufacturer: "SpinTech Industries",
      installedDate: "2023-08-15",
      maxTemperature: 40,
      minTemperature: 10,
    },
    alerts: [],
  },
  {
    id: "dev-003",
    name: "Sample Processing Robot R-1",
    type: "robot",
    status: "maintenance",
    temperature: 24.0,
    utilization: 0,
    location: "Lab B-201",
    lastMaintenance: "2024-03-01",
    nextMaintenance: "2024-03-15",
    specifications: {
      model: "AutoLab R-1",
      serialNumber: "RB-2023-042",
      manufacturer: "RoboLab Solutions",
      installedDate: "2023-03-20",
      maxTemperature: 30,
      minTemperature: 18,
    },
    alerts: [
      {
        id: "alert-001",
        severity: "medium",
        message: "Scheduled maintenance due",
        timestamp: "2024-03-10T08:00:00Z",
        resolved: false,
      },
    ],
  },
  {
    id: "dev-004",
    name: "Mass Spectrometer MS-900",
    type: "spectrometer",
    status: "online",
    temperature: 21.8,
    utilization: 92,
    location: "Lab A-103",
    lastMaintenance: "2024-01-20",
    nextMaintenance: "2024-04-20",
    specifications: {
      model: "MS-900 Elite",
      serialNumber: "MS-2024-008",
      manufacturer: "SpecAnalytics Corp",
      installedDate: "2023-07-10",
      maxTemperature: 32,
      minTemperature: 16,
    },
    alerts: [],
  },
  {
    id: "dev-005",
    name: "CO2 Incubator I-300",
    type: "incubator",
    status: "error",
    temperature: 38.5,
    utilization: 0,
    location: "Lab C-301",
    lastMaintenance: "2024-02-15",
    nextMaintenance: "2024-03-15",
    specifications: {
      model: "I-300 Climate",
      serialNumber: "IC-2023-089",
      manufacturer: "CellGrowth Systems",
      installedDate: "2023-05-15",
      maxTemperature: 50,
      minTemperature: 20,
    },
    alerts: [
      {
        id: "alert-002",
        severity: "critical",
        message: "Temperature exceeded safe threshold",
        timestamp: "2024-03-10T14:30:00Z",
        resolved: false,
      },
      {
        id: "alert-003",
        severity: "high",
        message: "CO2 level unstable",
        timestamp: "2024-03-10T14:25:00Z",
        resolved: false,
      },
    ],
  },
  {
    id: "dev-006",
    name: "Blood Analyzer BA-400",
    type: "analyzer",
    status: "online",
    temperature: 20.1,
    utilization: 65,
    location: "Lab A-104",
    lastMaintenance: "2024-02-28",
    nextMaintenance: "2024-05-28",
    specifications: {
      model: "BA-400 Hematology",
      serialNumber: "BA-2024-023",
      manufacturer: "MediLab Diagnostics",
      installedDate: "2023-09-01",
      maxTemperature: 28,
      minTemperature: 15,
    },
    alerts: [],
  },
  {
    id: "dev-007",
    name: "Confocal Microscope CM-700",
    type: "microscope",
    status: "online",
    temperature: 23.2,
    utilization: 34,
    location: "Lab B-202",
    lastMaintenance: "2024-01-10",
    nextMaintenance: "2024-04-10",
    specifications: {
      model: "CM-700 Confocal",
      serialNumber: "CM-2023-056",
      manufacturer: "NanoVision Systems",
      installedDate: "2023-04-20",
      maxTemperature: 30,
      minTemperature: 18,
    },
    alerts: [],
  },
  {
    id: "dev-008",
    name: "Ultracentrifuge UC-100",
    type: "centrifuge",
    status: "offline",
    temperature: 19.5,
    utilization: 0,
    location: "Lab B-203",
    lastMaintenance: "2024-03-05",
    nextMaintenance: "2024-06-05",
    specifications: {
      model: "UC-100 Ultra",
      serialNumber: "UC-2023-067",
      manufacturer: "SpinTech Industries",
      installedDate: "2023-02-28",
      maxTemperature: 35,
      minTemperature: 12,
    },
    alerts: [
      {
        id: "alert-004",
        severity: "low",
        message: "Powered down for energy saving",
        timestamp: "2024-03-10T18:00:00Z",
        resolved: false,
      },
    ],
  },
  {
    id: "dev-009",
    name: "Liquid Handler LH-200",
    type: "robot",
    status: "online",
    temperature: 21.0,
    utilization: 88,
    location: "Lab C-302",
    lastMaintenance: "2024-02-20",
    nextMaintenance: "2024-05-20",
    specifications: {
      model: "LH-200 Precision",
      serialNumber: "LH-2024-012",
      manufacturer: "RoboLab Solutions",
      installedDate: "2023-10-15",
      maxTemperature: 28,
      minTemperature: 16,
    },
    alerts: [],
  },
];

const MOCK_SOFTWARE_MODULES: SoftwareModule[] = [
  {
    id: "sw-001",
    name: "Device Control Service",
    version: "2.4.1",
    status: "running",
    lastUpdate: "2024-03-08T10:30:00Z",
    uptime: "45d 12h 33m",
  },
  {
    id: "sw-002",
    name: "Data Acquisition Engine",
    version: "3.1.0",
    status: "running",
    lastUpdate: "2024-03-05T14:20:00Z",
    uptime: "30d 8h 15m",
  },
  {
    id: "sw-003",
    name: "Safety Monitor",
    version: "1.8.5",
    status: "running",
    lastUpdate: "2024-03-01T09:00:00Z",
    uptime: "60d 4h 45m",
  },
  {
    id: "sw-004",
    name: "Calibration Manager",
    version: "2.0.2",
    status: "updating",
    lastUpdate: "2024-03-10T15:00:00Z",
    uptime: "15d 6h 20m",
  },
  {
    id: "sw-005",
    name: "Alert Notification System",
    version: "1.5.3",
    status: "running",
    lastUpdate: "2024-02-28T11:45:00Z",
    uptime: "12d 18h 55m",
  },
  {
    id: "sw-006",
    name: "Maintenance Scheduler",
    version: "2.2.0",
    status: "error",
    lastUpdate: "2024-03-09T16:30:00Z",
    uptime: "5d 2h 10m",
  },
];

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

const getStatusColor = (status: DeviceStatus): string => {
  switch (status) {
    case "online":
      return "#10B981";
    case "offline":
      return "#6B7280";
    case "maintenance":
      return "#F59E0B";
    case "error":
      return "#EF4444";
    default:
      return "#6B7280";
  }
};

const getStatusBgColor = (status: DeviceStatus): string => {
  switch (status) {
    case "online":
      return "bg-emerald-500/20";
    case "offline":
      return "bg-gray-500/20";
    case "maintenance":
      return "bg-amber-500/20";
    case "error":
      return "bg-red-500/20";
    default:
      return "bg-gray-500/20";
  }
};

const getDeviceIcon = (type: DeviceType) => {
  switch (type) {
    case "microscope":
      return Microscope;
    case "centrifuge":
      return Fan;
    case "robot":
      return Cpu;
    case "spectrometer":
      return Activity;
    case "incubator":
      return Thermometer;
    case "analyzer":
      return Beaker;
    default:
      return Server;
  }
};

const getSeverityColor = (severity: string): string => {
  switch (severity) {
    case "critical":
      return "#EF4444";
    case "high":
      return "#F97316";
    case "medium":
      return "#F59E0B";
    case "low":
      return "#3B82F6";
    default:
      return "#6B7280";
  }
};

// ============================================================================
// COMPONENT: MetricGauge
// ============================================================================

interface MetricGaugeProps {
  value: number;
  min: number;
  max: number;
  unit: string;
  label: string;
  color?: string;
  size?: "sm" | "md" | "lg";
}

const MetricGauge: React.FC<MetricGaugeProps> = ({
  value,
  min,
  max,
  unit,
  label,
  color = "#F59E0B",
  size = "md",
}) => {
  const percentage = Math.min(100, Math.max(0, ((value - min) / (max - min)) * 100));
  
  const sizeClasses = {
    sm: { container: "w-20 h-20", text: "text-sm", value: "text-lg" },
    md: { container: "w-28 h-28", text: "text-xs", value: "text-xl" },
    lg: { container: "w-36 h-36", text: "text-sm", value: "text-2xl" },
  };

  const circumference = 2 * Math.PI * 40;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  return (
    <div className="flex flex-col items-center">
      <div className={`relative ${sizeClasses[size].container}`}>
        <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
          {/* Background circle */}
          <circle
            cx="50"
            cy="50"
            r="40"
            fill="none"
            stroke="#1F2937"
            strokeWidth="8"
          />
          {/* Progress circle */}
          <motion.circle
            cx="50"
            cy="50"
            r="40"
            fill="none"
            stroke={color}
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset }}
            transition={{ duration: 1, ease: "easeOut" }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <motion.span
            className={`font-bold text-white ${sizeClasses[size].value}`}
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.3 }}
          >
            {value.toFixed(1)}
          </motion.span>
          <span className={`text-gray-400 ${sizeClasses[size].text}`}>{unit}</span>
        </div>
      </div>
      <span className={`mt-2 text-gray-400 ${sizeClasses[size].text}`}>{label}</span>
    </div>
  );
};

// ============================================================================
// COMPONENT: DeviceCard
// ============================================================================

interface DeviceCardProps {
  device: Device;
  isSelected: boolean;
  onClick: () => void;
}

const DeviceCard: React.FC<DeviceCardProps> = ({ device, isSelected, onClick }) => {
  const Icon = getDeviceIcon(device.type);
  const statusColor = getStatusColor(device.status);
  const isActive = device.status === "online" && device.utilization > 50;

  return (
    <motion.div
      layout
      onClick={onClick}
      className={`
        relative p-4 rounded-xl cursor-pointer overflow-hidden
        transition-all duration-300
        ${isSelected 
          ? "bg-gradient-to-br from-amber-500/20 to-orange-600/20 border-2 border-amber-500/50" 
          : "bg-[#12121A]/80 border border-gray-800/50 hover:border-amber-500/30"
        }
      `}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      animate={isActive ? {
        boxShadow: [
          "0 0 0 0 rgba(16, 185, 129, 0)",
          "0 0 20px 2px rgba(16, 185, 129, 0.3)",
          "0 0 0 0 rgba(16, 185, 129, 0)",
        ],
      } : {}}
      transition={isActive ? {
        duration: 2,
        repeat: Infinity,
        ease: "easeInOut",
      } : {}}
    >
      {/* Status indicator pulse */}
      {isActive && (
        <motion.div
          className="absolute top-3 right-3 w-2 h-2 rounded-full bg-emerald-500"
          animate={{
            scale: [1, 1.5, 1],
            opacity: [1, 0.5, 1],
          }}
          transition={{
            duration: 1.5,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
      )}

      {/* Status badge */}
      <div className="flex items-center justify-between mb-3">
        <div className={`flex items-center gap-2 px-2 py-1 rounded-full ${getStatusBgColor(device.status)}`}>
          <div
            className="w-2 h-2 rounded-full"
            style={{ backgroundColor: statusColor }}
          />
          <span className="text-xs font-medium capitalize" style={{ color: statusColor }}>
            {device.status}
          </span>
        </div>
        {device.alerts.length > 0 && (
          <div className="flex items-center gap-1 text-red-400">
            <AlertTriangle className="w-4 h-4" />
            <span className="text-xs font-medium">{device.alerts.length}</span>
          </div>
        )}
      </div>

      {/* Device icon and name */}
      <div className="flex items-center gap-3 mb-4">
        <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-gray-800 to-gray-900 flex items-center justify-center">
          <Icon className="w-6 h-6 text-amber-500" />
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="text-sm font-semibold text-white truncate">{device.name}</h3>
          <p className="text-xs text-gray-500 capitalize">{device.type}</p>
        </div>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-2 gap-3">
        <div className="flex items-center gap-2">
          <Thermometer className="w-4 h-4 text-gray-500" />
          <div>
            <p className="text-xs text-gray-500">Temp</p>
            <p className="text-sm font-medium text-white">{device.temperature.toFixed(1)}°C</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Activity className="w-4 h-4 text-gray-500" />
          <div>
            <p className="text-xs text-gray-500">Util</p>
            <p className="text-sm font-medium text-white">{device.utilization}%</p>
          </div>
        </div>
      </div>

      {/* Utilization bar */}
      <div className="mt-3">
        <div className="h-1.5 bg-gray-800 rounded-full overflow-hidden">
          <motion.div
            className="h-full rounded-full"
            style={{
              background: `linear-gradient(90deg, #10B981 0%, #F59E0B 70%, #EF4444 100%)`,
            }}
            initial={{ width: 0 }}
            animate={{ width: `${device.utilization}%` }}
            transition={{ duration: 1, ease: "easeOut" }}
          />
        </div>
      </div>
    </motion.div>
  );
};

// ============================================================================
// COMPONENT: StatCard
// ============================================================================

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: React.ElementType;
  trend?: "up" | "down" | "neutral";
  trendValue?: string;
  color?: string;
}

const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  subtitle,
  icon: Icon,
  trend,
  trendValue,
  color = "#F59E0B",
}) => {
  return (
    <motion.div
      className="p-4 rounded-xl bg-[#12121A]/80 border border-gray-800/50 backdrop-blur-sm"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-gray-400 mb-1">{title}</p>
          <h3 className="text-2xl font-bold text-white">{value}</h3>
          {subtitle && <p className="text-xs text-gray-500 mt-1">{subtitle}</p>}
          {trend && trendValue && (
            <div className={`flex items-center gap-1 mt-2 text-xs ${
              trend === "up" ? "text-emerald-400" : trend === "down" ? "text-red-400" : "text-gray-400"
            }`}>
              {trend === "up" ? <ChevronUp className="w-3 h-3" /> : trend === "down" ? <ChevronDown className="w-3 h-3" /> : null}
              <span>{trendValue}</span>
            </div>
          )}
        </div>
        <div
          className="w-12 h-12 rounded-lg flex items-center justify-center"
          style={{ backgroundColor: `${color}20` }}
        >
          <Icon className="w-6 h-6" style={{ color }} />
        </div>
      </div>
    </motion.div>
  );
};

// ============================================================================
// COMPONENT: DeviceDetailsPanel
// ============================================================================

interface DeviceDetailsPanelProps {
  device: Device | null;
  onControlAction: (action: string) => void;
}

const DeviceDetailsPanel: React.FC<DeviceDetailsPanelProps> = ({ device, onControlAction }) => {
  const [metrics, setMetrics] = useState<MetricDataPoint[]>([]);
  const [activeTab, setActiveTab] = useState<"overview" | "history" | "maintenance" | "alerts">("overview");

  useEffect(() => {
    if (device) {
      setMetrics(generateDeviceMetrics(device.id));
    }
  }, [device?.id]);

  if (!device) {
    return (
      <div className="h-full flex flex-col items-center justify-center text-gray-500 p-8">
        <Server className="w-16 h-16 mb-4 opacity-30" />
        <p className="text-lg font-medium">Select a device to view details</p>
        <p className="text-sm">Click on any device card to see full information</p>
      </div>
    );
  }

  const Icon = getDeviceIcon(device.type);
  const statusColor = getStatusColor(device.status);

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="p-4 border-b border-gray-800/50">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-amber-500/20 to-orange-600/20 flex items-center justify-center">
              <Icon className="w-7 h-7 text-amber-500" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">{device.name}</h2>
              <div className="flex items-center gap-2 mt-1">
                <div className={`flex items-center gap-1.5 px-2 py-0.5 rounded-full ${getStatusBgColor(device.status)}`}>
                  <div className="w-2 h-2 rounded-full" style={{ backgroundColor: statusColor }} />
                  <span className="text-xs font-medium capitalize" style={{ color: statusColor }}>
                    {device.status}
                  </span>
                </div>
                <span className="text-xs text-gray-500">{device.location}</span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {device.status === "online" ? (
              <Wifi className="w-5 h-5 text-emerald-500" />
            ) : (
              <WifiOff className="w-5 h-5 text-gray-500" />
            )}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-gray-800/50">
        {(["overview", "history", "maintenance", "alerts"] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`
              flex-1 px-4 py-3 text-sm font-medium capitalize transition-colors
              ${activeTab === tab 
                ? "text-amber-500 border-b-2 border-amber-500" 
                : "text-gray-400 hover:text-white"
              }
            `}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="flex-1 overflow-auto p-4">
        <AnimatePresence mode="wait">
          {activeTab === "overview" && (
            <motion.div
              key="overview"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-4"
            >
              {/* Control Buttons */}
              <div className="flex gap-2">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => onControlAction("start")}
                  disabled={device.status === "online"}
                  className="flex-1 flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  <Play className="w-4 h-4" />
                  <span className="text-sm font-medium">Start</span>
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => onControlAction("stop")}
                  disabled={device.status === "offline"}
                  className="flex-1 flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-red-500/20 text-red-400 hover:bg-red-500/30 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  <Square className="w-4 h-4" />
                  <span className="text-sm font-medium">Stop</span>
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => onControlAction("reset")}
                  className="flex-1 flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-amber-500/20 text-amber-400 hover:bg-amber-500/30 transition-colors"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span className="text-sm font-medium">Reset</span>
                </motion.button>
              </div>

              {/* Gauges */}
              <div className="flex justify-around py-4">
                <MetricGauge
                  value={device.temperature}
                  min={device.specifications.minTemperature}
                  max={device.specifications.maxTemperature}
                  unit="°C"
                  label="Temperature"
                  color={device.temperature > 35 ? "#EF4444" : "#F59E0B"}
                  size="md"
                />
                <MetricGauge
                  value={device.utilization}
                  min={0}
                  max={100}
                  unit="%"
                  label="Utilization"
                  color="#10B981"
                  size="md"
                />
                <MetricGauge
                  value={100 + Math.random() * 20}
                  min={80}
                  max={140}
                  unit="kPa"
                  label="Pressure"
                  color="#3B82F6"
                  size="md"
                />
              </div>

              {/* Specifications */}
              <div className="bg-[#0A0A0F] rounded-lg p-4">
                <h3 className="text-sm font-semibold text-white mb-3 flex items-center gap-2">
                  <FileText className="w-4 h-4 text-amber-500" />
                  Specifications
                </h3>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <p className="text-gray-500">Model</p>
                    <p className="text-white">{device.specifications.model}</p>
                  </div>
                  <div>
                    <p className="text-gray-500">Serial Number</p>
                    <p className="text-white">{device.specifications.serialNumber}</p>
                  </div>
                  <div>
                    <p className="text-gray-500">Manufacturer</p>
                    <p className="text-white">{device.specifications.manufacturer}</p>
                  </div>
                  <div>
                    <p className="text-gray-500">Installed</p>
                    <p className="text-white">{device.specifications.installedDate}</p>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === "history" && (
            <motion.div
              key="history"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-4"
            >
              <div className="h-64 bg-[#0A0A0F] rounded-lg p-4">
                <h3 className="text-sm font-semibold text-white mb-3">24-Hour Temperature History</h3>
                <ResponsiveContainer width="100%" height="85%">
                  <AreaChart data={metrics}>
                    <defs>
                      <linearGradient id="tempGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#F59E0B" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#F59E0B" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1F2937" />
                    <XAxis dataKey="time" stroke="#6B7280" fontSize={10} />
                    <YAxis stroke="#6B7280" fontSize={10} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#12121A",
                        border: "1px solid #374151",
                        borderRadius: "8px",
                      }}
                      labelStyle={{ color: "#9CA3AF" }}
                    />
                    <Area
                      type="monotone"
                      dataKey="temperature"
                      stroke="#F59E0B"
                      fill="url(#tempGradient)"
                      strokeWidth={2}
                      animationDuration={1500}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>

              <div className="h-64 bg-[#0A0A0F] rounded-lg p-4">
                <h3 className="text-sm font-semibold text-white mb-3">Utilization Trend</h3>
                <ResponsiveContainer width="100%" height="85%">
                  <LineChart data={metrics}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1F2937" />
                    <XAxis dataKey="time" stroke="#6B7280" fontSize={10} />
                    <YAxis stroke="#6B7280" fontSize={10} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#12121A",
                        border: "1px solid #374151",
                        borderRadius: "8px",
                      }}
                      labelStyle={{ color: "#9CA3AF" }}
                    />
                    <Line
                      type="monotone"
                      dataKey="utilization"
                      stroke="#10B981"
                      strokeWidth={2}
                      dot={false}
                      animationDuration={1500}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </motion.div>
          )}

          {activeTab === "maintenance" && (
            <motion.div
              key="maintenance"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-4"
            >
              <div className="bg-[#0A0A0F] rounded-lg p-4">
                <h3 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
                  <Wrench className="w-4 h-4 text-amber-500" />
                  Maintenance Schedule
                </h3>
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3 bg-[#12121A] rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-emerald-500/20 flex items-center justify-center">
                        <CheckCircle className="w-5 h-5 text-emerald-500" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-white">Last Maintenance</p>
                        <p className="text-xs text-gray-500">{device.lastMaintenance}</p>
                      </div>
                    </div>
                    <span className="text-xs text-emerald-400">Completed</span>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-[#12121A] rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-amber-500/20 flex items-center justify-center">
                        <Calendar className="w-5 h-5 text-amber-500" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-white">Next Maintenance</p>
                        <p className="text-xs text-gray-500">{device.nextMaintenance}</p>
                      </div>
                    </div>
                    <span className="text-xs text-amber-400">Scheduled</span>
                  </div>
                </div>
              </div>

              <div className="bg-[#0A0A0F] rounded-lg p-4">
                <h3 className="text-sm font-semibold text-white mb-3">Maintenance History</h3>
                <div className="space-y-2">
                  {[
                    { date: "2024-01-15", type: "Routine Check", technician: "John Smith" },
                    { date: "2023-10-20", type: "Calibration", technician: "Sarah Johnson" },
                    { date: "2023-07-15", type: "Software Update", technician: "Mike Chen" },
                  ].map((record, index) => (
                    <div key={index} className="flex items-center justify-between py-2 border-b border-gray-800 last:border-0">
                      <div>
                        <p className="text-sm text-white">{record.type}</p>
                        <p className="text-xs text-gray-500">{record.technician}</p>
                      </div>
                      <span className="text-xs text-gray-400">{record.date}</span>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === "alerts" && (
            <motion.div
              key="alerts"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-3"
            >
              {device.alerts.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-8 text-gray-500">
                  <CheckCircle className="w-12 h-12 mb-3 text-emerald-500" />
                  <p className="text-sm">No active alerts</p>
                </div>
              ) : (
                device.alerts.map((alert) => (
                  <motion.div
                    key={alert.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="p-4 rounded-lg bg-[#0A0A0F] border-l-4"
                    style={{ borderLeftColor: getSeverityColor(alert.severity) }}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-3">
                        <AlertTriangle
                          className="w-5 h-5 mt-0.5"
                          style={{ color: getSeverityColor(alert.severity) }}
                        />
                        <div>
                          <p className="text-sm font-medium text-white">{alert.message}</p>
                          <p className="text-xs text-gray-500 mt-1">
                            {new Date(alert.timestamp).toLocaleString()}
                          </p>
                        </div>
                      </div>
                      <span
                        className="px-2 py-1 rounded text-xs font-medium uppercase"
                        style={{
                          backgroundColor: `${getSeverityColor(alert.severity)}20`,
                          color: getSeverityColor(alert.severity),
                        }}
                      >
                        {alert.severity}
                      </span>
                    </div>
                  </motion.div>
                ))
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

// ============================================================================
// COMPONENT: SoftwareModuleCard
// ============================================================================

interface SoftwareModuleCardProps {
  module: SoftwareModule;
  onRestart: () => void;
}

const SoftwareModuleCard: React.FC<SoftwareModuleCardProps> = ({ module, onRestart }) => {
  const getStatusIcon = () => {
    switch (module.status) {
      case "running":
        return <CheckCircle className="w-4 h-4 text-emerald-500" />;
      case "stopped":
        return <XCircle className="w-4 h-4 text-gray-500" />;
      case "error":
        return <AlertTriangle className="w-4 h-4 text-red-500" />;
      case "updating":
        return <RefreshCw className="w-4 h-4 text-amber-500 animate-spin" />;
    }
  };

  const getStatusColor = () => {
    switch (module.status) {
      case "running":
        return "text-emerald-400";
      case "stopped":
        return "text-gray-400";
      case "error":
        return "text-red-400";
      case "updating":
        return "text-amber-400";
    }
  };

  return (
    <motion.div
      layout
      className="p-4 rounded-lg bg-[#12121A]/80 border border-gray-800/50"
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3 }}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-gray-800 to-gray-900 flex items-center justify-center">
            <HardDrive className="w-5 h-5 text-amber-500" />
          </div>
          <div>
            <h4 className="text-sm font-semibold text-white">{module.name}</h4>
            <div className="flex items-center gap-2 mt-0.5">
              <span className="text-xs text-gray-500">v{module.version}</span>
              <span className="text-gray-600">|</span>
              <span className="text-xs text-gray-500">Uptime: {module.uptime}</span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            {getStatusIcon()}
            <span className={`text-sm font-medium capitalize ${getStatusColor()}`}>
              {module.status}
            </span>
          </div>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={onRestart}
            disabled={module.status === "updating"}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gray-800 hover:bg-gray-700 text-gray-300 text-xs font-medium transition-colors disabled:opacity-50"
          >
            <RotateCcw className="w-3 h-3" />
            Restart
          </motion.button>
        </div>
      </div>
      <div className="mt-3 pt-3 border-t border-gray-800/50 flex items-center justify-between text-xs text-gray-500">
        <span>Last update: {new Date(module.lastUpdate).toLocaleString()}</span>
      </div>
    </motion.div>
  );
};

// ============================================================================
// MAIN COMPONENT: HardwareSynapse
// ============================================================================

const HardwareSynapse: React.FC = () => {
  const [devices, setDevices] = useState<Device[]>(MOCK_DEVICES);
  const [selectedDeviceId, setSelectedDeviceId] = useState<string | null>(null);
  const [softwareModules, setSoftwareModules] = useState<SoftwareModule[]>(MOCK_SOFTWARE_MODULES);
  const [filterType, setFilterType] = useState<DeviceType | "all">("all");
  const [filterStatus, setFilterStatus] = useState<DeviceStatus | "all">("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [systemUptime, setSystemUptime] = useState("45d 12h 33m");

  // Calculate stats
  const stats = useMemo(() => {
    const online = devices.filter((d) => d.status === "online").length;
    const offline = devices.filter((d) => d.status === "offline").length;
    const maintenance = devices.filter((d) => d.status === "maintenance").length;
    const error = devices.filter((d) => d.status === "error").length;
    const activeWorkstations = devices.filter((d) => d.utilization > 0).length;
    const totalAlerts = devices.reduce((acc, d) => acc + d.alerts.length, 0);

    return {
      totalDevices: devices.length,
      online,
      offline,
      maintenance,
      error,
      activeWorkstations,
      totalAlerts,
    };
  }, [devices]);

  // Filter devices
  const filteredDevices = useMemo(() => {
    return devices.filter((device) => {
      const matchesType = filterType === "all" || device.type === filterType;
      const matchesStatus = filterStatus === "all" || device.status === filterStatus;
      const matchesSearch = device.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        device.location.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesType && matchesStatus && matchesSearch;
    });
  }, [devices, filterType, filterStatus, searchQuery]);

  const selectedDevice = useMemo(
    () => devices.find((d) => d.id === selectedDeviceId) || null,
    [devices, selectedDeviceId]
  );

  // Simulate real-time updates
  useEffect(() => {
    const interval = setInterval(() => {
      setDevices((prev) =>
        prev.map((device) => {
          if (device.status === "online") {
            return {
              ...device,
              temperature: device.temperature + (Math.random() - 0.5) * 0.5,
              utilization: Math.min(100, Math.max(0, device.utilization + (Math.random() - 0.5) * 5)),
            };
          }
          return device;
        })
      );
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  // Handle device control actions
  const handleControlAction = useCallback((action: string) => {
    if (!selectedDeviceId) return;

    setDevices((prev) =>
      prev.map((device) => {
        if (device.id === selectedDeviceId) {
          switch (action) {
            case "start":
              return { ...device, status: "online", utilization: 50 };
            case "stop":
              return { ...device, status: "offline", utilization: 0 };
            case "reset":
              return { ...device, status: "maintenance", utilization: 0 };
            default:
              return device;
          }
        }
        return device;
      })
    );
  }, [selectedDeviceId]);

  // Handle software module restart
  const handleModuleRestart = useCallback((moduleId: string) => {
    setSoftwareModules((prev) =>
      prev.map((mod) => {
        if (mod.id === moduleId) {
          return { ...mod, status: "updating" };
        }
        return mod;
      })
    );

    // Simulate restart completion
    setTimeout(() => {
      setSoftwareModules((prev) =>
        prev.map((mod) => {
          if (mod.id === moduleId) {
            return { ...mod, status: "running", uptime: "0d 0h 0m" };
          }
          return mod;
        })
      );
    }, 3000);
  }, []);

  return (
    <div className="min-h-screen bg-[#0A0A0F] text-white p-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-6"
      >
        <div className="flex items-center gap-3 mb-2">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-500/20 to-orange-600/20 flex items-center justify-center">
            <Server className="w-6 h-6 text-amber-500" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">Hardware Synapse</h1>
            <p className="text-sm text-gray-400">Device management and control center</p>
          </div>
        </div>
      </motion.div>

      {/* Stats Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard
          title="Total Devices"
          value={stats.totalDevices}
          subtitle={`${stats.online} online, ${stats.offline} offline`}
          icon={Server}
          color="#F59E0B"
        />
        <StatCard
          title="Active Workstations"
          value={stats.activeWorkstations}
          subtitle={`${((stats.activeWorkstations / stats.totalDevices) * 100).toFixed(0)}% utilization`}
          icon={Activity}
          trend="up"
          trendValue="+5% from yesterday"
          color="#10B981"
        />
        <StatCard
          title="System Uptime"
          value={systemUptime}
          subtitle="Last restart: 45 days ago"
          icon={Clock}
          color="#3B82F6"
        />
        <StatCard
          title="Active Alerts"
          value={stats.totalAlerts}
          subtitle={`${stats.error} critical, ${stats.maintenance} maintenance`}
          icon={AlertTriangle}
          trend={stats.totalAlerts > 0 ? "up" : "neutral"}
          trendValue={stats.totalAlerts > 0 ? "Requires attention" : "All clear"}
          color={stats.totalAlerts > 0 ? "#EF4444" : "#10B981"}
        />
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        {/* Left Column: Device Grid */}
        <div className="lg:col-span-2 space-y-4">
          {/* Filters */}
          <div className="flex flex-wrap items-center gap-3 p-4 rounded-xl bg-[#12121A]/80 border border-gray-800/50">
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-gray-400" />
              <span className="text-sm text-gray-400">Filter:</span>
            </div>
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value as DeviceType | "all")}
              className="px-3 py-1.5 rounded-lg bg-[#0A0A0F] border border-gray-700 text-sm text-white focus:border-amber-500 focus:outline-none"
            >
              <option value="all">All Types</option>
              <option value="microscope">Microscope</option>
              <option value="centrifuge">Centrifuge</option>
              <option value="robot">Robot</option>
              <option value="spectrometer">Spectrometer</option>
              <option value="incubator">Incubator</option>
              <option value="analyzer">Analyzer</option>
            </select>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value as DeviceStatus | "all")}
              className="px-3 py-1.5 rounded-lg bg-[#0A0A0F] border border-gray-700 text-sm text-white focus:border-amber-500 focus:outline-none"
            >
              <option value="all">All Status</option>
              <option value="online">Online</option>
              <option value="offline">Offline</option>
              <option value="maintenance">Maintenance</option>
              <option value="error">Error</option>
            </select>
            <div className="flex-1 min-w-[200px]">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                <input
                  type="text"
                  placeholder="Search devices..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-1.5 rounded-lg bg-[#0A0A0F] border border-gray-700 text-sm text-white placeholder-gray-500 focus:border-amber-500 focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Device Grid */}
          <motion.div
            layout
            className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4"
          >
            <AnimatePresence>
              {filteredDevices.map((device) => (
                <DeviceCard
                  key={device.id}
                  device={device}
                  isSelected={selectedDeviceId === device.id}
                  onClick={() => setSelectedDeviceId(device.id)}
                />
              ))}
            </AnimatePresence>
          </motion.div>

          {filteredDevices.length === 0 && (
            <div className="flex flex-col items-center justify-center py-12 text-gray-500">
              <Search className="w-12 h-12 mb-3 opacity-30" />
              <p className="text-sm">No devices match your filters</p>
            </div>
          )}
        </div>

        {/* Right Column: Device Details */}
        <div className="lg:col-span-1">
          <div className="h-full min-h-[600px] rounded-xl bg-[#12121A]/80 border border-gray-800/50 backdrop-blur-sm overflow-hidden">
            <DeviceDetailsPanel
              device={selectedDevice}
              onControlAction={handleControlAction}
            />
          </div>
        </div>
      </div>

      {/* Bottom Section: Control Software Status */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="rounded-xl bg-[#12121A]/80 border border-gray-800/50 backdrop-blur-sm overflow-hidden"
      >
        <div className="p-4 border-b border-gray-800/50">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-amber-500/20 to-orange-600/20 flex items-center justify-center">
                <Settings className="w-5 h-5 text-amber-500" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-white">Control Software</h2>
                <p className="text-sm text-gray-400">System modules and services</p>
              </div>
            </div>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-amber-500/20 text-amber-400 hover:bg-amber-500/30 transition-colors"
            >
              <RefreshCw className="w-4 h-4" />
              <span className="text-sm font-medium">Refresh All</span>
            </motion.button>
          </div>
        </div>
        <div className="p-4">
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {softwareModules.map((module) => (
              <SoftwareModuleCard
                key={module.id}
                module={module}
                onRestart={() => handleModuleRestart(module.id)}
              />
            ))}
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default HardwareSynapse;
