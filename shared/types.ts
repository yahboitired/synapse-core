/**
 * SYNAPSE CORE - TypeScript Type Definitions
 * Scientific Research Laboratory Management Platform
 */

// ============================================================================
// USER TYPES
// ============================================================================

export type UserRole = 'admin' | 'researcher' | 'technician' | 'viewer';

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  fullName: string;
  role: UserRole;
  avatar?: string;
  department: string;
  isActive: boolean;
  lastLogin: Date;
  createdAt: Date;
  permissions: string[];
}

export interface UserSession {
  user: User;
  token: string;
  expiresAt: Date;
}

// ============================================================================
// EXPERIMENT TYPES
// ============================================================================

export type ExperimentStatus = 
  | 'draft' 
  | 'pending' 
  | 'running' 
  | 'paused' 
  | 'completed' 
  | 'failed' 
  | 'cancelled';

export type ExperimentPriority = 'low' | 'medium' | 'high' | 'critical';

export interface Experiment {
  id: string;
  name: string;
  description: string;
  status: ExperimentStatus;
  priority: ExperimentPriority;
  createdBy: User;
  assignedTo?: User[];
  startDate?: Date;
  endDate?: Date;
  estimatedDuration: number; // in minutes
  actualDuration?: number; // in minutes
  tags: string[];
  protocol?: Protocol;
  results?: ExperimentResult[];
  notes: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface ExperimentResult {
  id: string;
  experimentId: string;
  data: Record<string, unknown>;
  files: string[];
  notes: string;
  recordedBy: User;
  recordedAt: Date;
}

// ============================================================================
// PROTOCOL TYPES
// ============================================================================

export interface Protocol {
  id: string;
  name: string;
  version: string;
  description: string;
  steps: ProtocolStep[];
  requiredMaterials: Material[];
  estimatedTime: number; // in minutes
  createdBy: User;
  approvedBy?: User;
  isApproved: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface ProtocolStep {
  id: string;
  order: number;
  title: string;
  description: string;
  duration?: number; // in minutes
  temperature?: number;
  warnings?: string[];
}

export interface Material {
  id: string;
  name: string;
  quantity: number;
  unit: string;
  catalogNumber?: string;
  supplier?: string;
}

// ============================================================================
// DEVICE TYPES
// ============================================================================

export type DeviceStatus = 
  | 'online' 
  | 'offline' 
  | 'maintenance' 
  | 'error' 
  | 'busy' 
  | 'standby';

export type DeviceType = 
  | 'spectrometer' 
  | 'microscope' 
  | 'centrifuge' 
  | 'incubator' 
  | 'pcr' 
  | 'sequencer' 
  | 'robotic_arm' 
  | 'sensor_array' 
  | 'other';

export interface Device {
  id: string;
  name: string;
  type: DeviceType;
  model: string;
  manufacturer: string;
  serialNumber: string;
  location: string;
  status: DeviceStatus;
  isConnected: boolean;
  lastSeen: Date;
  firmwareVersion: string;
  calibrationDate?: Date;
  nextMaintenanceDate?: Date;
  metrics: DeviceMetrics;
  alerts: DeviceAlert[];
  createdAt: Date;
  updatedAt: Date;
}

export interface DeviceMetrics {
  temperature?: number;
  humidity?: number;
  pressure?: number;
  uptime: number; // in hours
  utilizationRate: number; // 0-100
  errorCount: number;
  lastReading?: Date;
}

export interface DeviceAlert {
  id: string;
  deviceId: string;
  type: 'warning' | 'error' | 'info';
  message: string;
  isResolved: boolean;
  createdAt: Date;
  resolvedAt?: Date;
}

// ============================================================================
// WORKFLOW TYPES
// ============================================================================

export type WorkflowStatus = 
  | 'idle' 
  | 'running' 
  | 'paused' 
  | 'completed' 
  | 'failed';

export interface Workflow {
  id: string;
  name: string;
  description: string;
  status: WorkflowStatus;
  nodes: WorkflowNode[];
  edges: WorkflowEdge[];
  createdBy: User;
  isActive: boolean;
  lastRun?: Date;
  runCount: number;
  successRate: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface WorkflowNode {
  id: string;
  type: 'start' | 'action' | 'decision' | 'wait' | 'end' | 'device' | 'experiment';
  position: { x: number; y: number };
  data: {
    label: string;
    description?: string;
    config?: Record<string, unknown>;
    deviceId?: string;
    experimentId?: string;
  };
}

export interface WorkflowEdge {
  id: string;
  source: string;
  target: string;
  label?: string;
  condition?: string;
}

// ============================================================================
// SAMPLE TYPES
// ============================================================================

export type SampleStatus = 
  | 'received' 
  | 'processing' 
  | 'stored' 
  | 'analyzed' 
  | 'discarded' 
  | 'transferred';

export interface Sample {
  id: string;
  barcode: string;
  name: string;
  type: string;
  status: SampleStatus;
  quantity: number;
  unit: string;
  storageLocation?: string;
  collectedBy: User;
  collectedAt: Date;
  expiresAt?: Date;
  metadata: Record<string, unknown>;
  experiments: string[]; // experiment IDs
  createdAt: Date;
  updatedAt: Date;
}

// ============================================================================
// NOTIFICATION TYPES
// ============================================================================

export type NotificationType = 
  | 'info' 
  | 'success' 
  | 'warning' 
  | 'error' 
  | 'experiment' 
  | 'device' 
  | 'system';

export interface Notification {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  isRead: boolean;
  link?: string;
  metadata?: Record<string, unknown>;
  createdAt: Date;
}

// ============================================================================
// DASHBOARD TYPES
// ============================================================================

export interface DashboardStats {
  activeExperiments: number;
  completedExperiments: number;
  onlineDevices: number;
  totalDevices: number;
  activeWorkflows: number;
  pendingSamples: number;
  alertsCount: number;
  systemUptime: number; // in hours
}

export interface TimeSeriesData {
  timestamp: Date;
  value: number;
  label?: string;
}

export interface ChartDataset {
  label: string;
  data: number[];
  color?: string;
  fill?: boolean;
}

// ============================================================================
// UI TYPES
// ============================================================================

export type ButtonVariant = 'primary' | 'secondary' | 'danger' | 'ghost';
export type ButtonSize = 'sm' | 'md' | 'lg';

export type BadgeVariant = 'success' | 'warning' | 'error' | 'info' | 'default';

export type StatusType = 'active' | 'inactive' | 'warning' | 'error';

export interface NavItem {
  id: string;
  label: string;
  icon: string;
  href: string;
  badge?: number;
  children?: NavItem[];
}

// ============================================================================
// API TYPES
// ============================================================================

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: ApiError;
  meta?: ApiMeta;
}

export interface ApiError {
  code: string;
  message: string;
  details?: Record<string, unknown>;
}

export interface ApiMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  meta: ApiMeta;
}

// ============================================================================
// SETTINGS TYPES
// ============================================================================

export interface LabSettings {
  name: string;
  timezone: string;
  temperatureUnit: 'celsius' | 'fahrenheit';
  dateFormat: string;
  features: {
    aiAssistant: boolean;
    notifications: boolean;
    autoSave: boolean;
    darkMode: boolean;
  };
}

export interface UserPreferences {
  theme: 'dark' | 'light' | 'system';
  language: string;
  notifications: {
    email: boolean;
    push: boolean;
    sms: boolean;
  };
  dashboardLayout: string[];
}
