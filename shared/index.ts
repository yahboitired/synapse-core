/**
 * SYNAPSE CORE - Shared Components Index
 * Scientific Research Laboratory Management Platform
 * 
 * This file exports all shared components, types, utilities, and constants
 * for easy importing throughout the application.
 */

// ============================================================================
// TYPES
// ============================================================================

export type {
  // User Types
  User,
  UserRole,
  UserSession,
  
  // Experiment Types
  Experiment,
  ExperimentStatus,
  ExperimentPriority,
  ExperimentResult,
  
  // Protocol Types
  Protocol,
  ProtocolStep,
  Material,
  
  // Device Types
  Device,
  DeviceStatus,
  DeviceType,
  DeviceMetrics,
  DeviceAlert,
  
  // Workflow Types
  Workflow,
  WorkflowStatus,
  WorkflowNode,
  WorkflowEdge,
  
  // Sample Types
  Sample,
  SampleStatus,
  
  // Notification Types
  Notification,
  NotificationType,
  
  // Dashboard Types
  DashboardStats,
  TimeSeriesData,
  ChartDataset,
  
  // UI Types
  ButtonVariant,
  ButtonSize,
  BadgeVariant,
  StatusType,
  NavItem,
  
  // API Types
  ApiResponse,
  ApiError,
  ApiMeta,
  PaginatedResponse,
  
  // Settings Types
  LabSettings,
  UserPreferences,
} from './types';

// ============================================================================
// CONSTANTS
// ============================================================================

export {
  APP_NAME,
  APP_TAGLINE,
  APP_VERSION,
  NAV_SECTIONS,
  USER_ROLES,
  API_BASE_URL,
  API_ENDPOINTS,
  DEFAULTS,
  EXPERIMENT_STATUS_LABELS,
  DEVICE_STATUS_LABELS,
  WORKFLOW_STATUS_LABELS,
  SAMPLE_STATUS_LABELS,
  STATUS_COLORS,
  EXPERIMENT_STATUS_COLORS,
  DEVICE_STATUS_COLORS,
  PRIORITY_COLORS,
  DEVICE_TYPE_ICONS,
  ERROR_MESSAGES,
  STORAGE_KEYS,
  CHART_COLORS,
} from './constants';

// ============================================================================
// UTILITIES
// ============================================================================

export {
  // Class Name Utilities
  classNames,
  cx,
  
  // Date Utilities
  formatDate,
  formatDateTime,
  formatTime,
  formatRelativeTime,
  formatDuration,
  
  // Number Utilities
  formatNumber,
  formatPercent,
  formatBytes,
  formatCurrency,
  round,
  clamp,
  
  // ID Generation
  generateId,
  generateUUID,
  
  // String Utilities
  capitalize,
  toTitleCase,
  truncate,
  camelToSnake,
  snakeToCamel,
  toKebabCase,
  
  // Debounce & Throttle
  debounce,
  throttle,
  
  // Local Storage
  getLocalStorage,
  setLocalStorage,
  removeLocalStorage,
  
  // Validation
  isValidEmail,
  isValidURL,
  isEmpty,
  
  // Array Utilities
  groupBy,
  sortBy,
  unique,
  partition,
  
  // Object Utilities
  deepClone,
  pick,
  omit,
  
  // Color Utilities
  hexToRgb,
  rgbToHex,
  setOpacity,
  
  // Device/Sensor Utilities
  convertTemperature,
  formatSensorReading,
} from './utils';

// ============================================================================
// COMPONENTS
// ============================================================================

// Button
export { 
  default as Button,
  IconButton,
  type ButtonProps,
  type IconButtonProps,
} from './Button';

// Card
export { 
  default as Card,
  StatCard,
  InfoCard,
  type CardProps,
  type StatCardProps,
  type InfoCardProps,
} from './Card';

// Input
export { 
  default as Input,
  Textarea,
  Select,
  type InputProps,
  type TextareaProps,
  type SelectProps,
  type SelectOption,
} from './Input';

// Badge
export { 
  default as Badge,
  StatusBadge,
  CountBadge,
  PriorityBadge,
  type BadgeProps,
  type StatusBadgeProps,
  type CountBadgeProps,
  type PriorityBadgeProps,
  type PriorityLevel,
  type StatusType as BadgeStatusType,
} from './Badge';

// Chart Components
export {
  LineChartComponent as LineChart,
  AreaChartComponent as AreaChart,
  BarChartComponent as BarChart,
  PieChartComponent as PieChart,
  Sparkline,
  type ChartDataPoint,
  type ChartSeries,
  type BaseChartProps,
  type LineChartProps,
  type AreaChartProps,
  type BarChartProps,
  type PieChartData,
  type PieChartProps,
  type SparklineProps,
} from './ChartComponents';

// Status Indicator
export {
  default as StatusIndicator,
  DeviceStatusIndicator,
  ConnectionStatusIndicator,
  ActivityPulse,
  ProgressStatus,
  type StatusIndicatorProps,
  type DeviceStatus,
  type DeviceStatusIndicatorProps,
  type ConnectionStatusIndicatorProps,
  type ActivityPulseProps,
  type ProgressStatusProps,
} from './StatusIndicator';

// Navigation
export {
  default as Navigation,
  MobileBottomNav,
  Breadcrumb,
  type NavigationProps,
  type NavSection,
  type MobileBottomNavProps,
  type BreadcrumbProps,
  type BreadcrumbItem,
} from './Navigation';

// Header
export {
  default as Header,
  type HeaderProps,
  type Notification,
  type UserProfile,
} from './Header';

// ============================================================================
// STYLES
// ============================================================================

// Import the global styles in your app's entry point:
// import './shared/styles.css';
