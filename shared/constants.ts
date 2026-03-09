/**
 * SYNAPSE CORE - Application Constants
 * Scientific Research Laboratory Management Platform
 */

import { NavItem, UserRole } from './types';

// ============================================================================
// APP CONFIGURATION
// ============================================================================

export const APP_NAME = 'SYNAPSE CORE';
export const APP_TAGLINE = 'Where Intelligence Meets Automation';
export const APP_VERSION = '1.0.0';

// ============================================================================
// NAVIGATION SECTIONS
// ============================================================================

export const NAV_SECTIONS: NavItem[] = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    icon: 'LayoutDashboard',
    href: '/dashboard',
  },
  {
    id: 'experiments',
    label: 'Experiments',
    icon: 'FlaskConical',
    href: '/experiments',
  },
  {
    id: 'devices',
    label: 'Devices',
    icon: 'Cpu',
    href: '/devices',
  },
  {
    id: 'workflows',
    label: 'Workflows',
    icon: 'Workflow',
    href: '/workflows',
  },
  {
    id: 'samples',
    label: 'Samples',
    icon: 'TestTube',
    href: '/samples',
  },
  {
    id: 'analytics',
    label: 'Analytics',
    icon: 'BarChart3',
    href: '/analytics',
  },
  {
    id: 'settings',
    label: 'Settings',
    icon: 'Settings',
    href: '/settings',
  },
];

// ============================================================================
// USER ROLES & PERMISSIONS
// ============================================================================

export const USER_ROLES: Record<UserRole, { label: string; permissions: string[] }> = {
  admin: {
    label: 'Administrator',
    permissions: ['*'],
  },
  researcher: {
    label: 'Researcher',
    permissions: [
      'experiments:read',
      'experiments:create',
      'experiments:update',
      'experiments:delete',
      'samples:read',
      'samples:create',
      'samples:update',
      'devices:read',
      'workflows:read',
      'workflows:create',
      'workflows:update',
    ],
  },
  technician: {
    label: 'Lab Technician',
    permissions: [
      'experiments:read',
      'experiments:update',
      'samples:read',
      'samples:create',
      'samples:update',
      'devices:read',
      'devices:update',
    ],
  },
  viewer: {
    label: 'Viewer',
    permissions: [
      'experiments:read',
      'samples:read',
      'devices:read',
    ],
  },
};

// ============================================================================
// API ENDPOINTS
// ============================================================================

export const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:3001/api';

export const API_ENDPOINTS = {
  // Auth
  auth: {
    login: '/auth/login',
    logout: '/auth/logout',
    refresh: '/auth/refresh',
    me: '/auth/me',
  },
  // Users
  users: {
    list: '/users',
    detail: (id: string) => `/users/${id}`,
    create: '/users',
    update: (id: string) => `/users/${id}`,
    delete: (id: string) => `/users/${id}`,
  },
  // Experiments
  experiments: {
    list: '/experiments',
    detail: (id: string) => `/experiments/${id}`,
    create: '/experiments',
    update: (id: string) => `/experiments/${id}`,
    delete: (id: string) => `/experiments/${id}`,
    start: (id: string) => `/experiments/${id}/start`,
    stop: (id: string) => `/experiments/${id}/stop`,
    results: (id: string) => `/experiments/${id}/results`,
  },
  // Devices
  devices: {
    list: '/devices',
    detail: (id: string) => `/devices/${id}`,
    metrics: (id: string) => `/devices/${id}/metrics`,
    alerts: (id: string) => `/devices/${id}/alerts`,
    command: (id: string) => `/devices/${id}/command`,
  },
  // Workflows
  workflows: {
    list: '/workflows',
    detail: (id: string) => `/workflows/${id}`,
    create: '/workflows',
    update: (id: string) => `/workflows/${id}`,
    execute: (id: string) => `/workflows/${id}/execute`,
  },
  // Samples
  samples: {
    list: '/samples',
    detail: (id: string) => `/samples/${id}`,
    create: '/samples',
    update: (id: string) => `/samples/${id}`,
  },
  // Dashboard
  dashboard: {
    stats: '/dashboard/stats',
    activity: '/dashboard/activity',
  },
  // Notifications
  notifications: {
    list: '/notifications',
    markRead: (id: string) => `/notifications/${id}/read`,
    markAllRead: '/notifications/read-all',
  },
};

// ============================================================================
// DEFAULT VALUES
// ============================================================================

export const DEFAULTS = {
  // Pagination
  PAGE_SIZE: 20,
  MAX_PAGE_SIZE: 100,
  
  // Timeouts
  API_TIMEOUT: 30000, // 30 seconds
  SESSION_TIMEOUT: 3600000, // 1 hour
  
  // Refresh intervals
  DASHBOARD_REFRESH_INTERVAL: 30000, // 30 seconds
  DEVICE_METRICS_INTERVAL: 5000, // 5 seconds
  NOTIFICATION_CHECK_INTERVAL: 60000, // 1 minute
  
  // Chart defaults
  CHART_HEIGHT: 300,
  CHART_ANIMATION_DURATION: 1000,
  
  // Date formats
  DATE_FORMAT: 'MMM DD, YYYY',
  DATETIME_FORMAT: 'MMM DD, YYYY HH:mm',
  TIME_FORMAT: 'HH:mm',
};

// ============================================================================
// STATUS MAPPINGS
// ============================================================================

export const EXPERIMENT_STATUS_LABELS: Record<string, string> = {
  draft: 'Draft',
  pending: 'Pending',
  running: 'Running',
  paused: 'Paused',
  completed: 'Completed',
  failed: 'Failed',
  cancelled: 'Cancelled',
};

export const DEVICE_STATUS_LABELS: Record<string, string> = {
  online: 'Online',
  offline: 'Offline',
  maintenance: 'Maintenance',
  error: 'Error',
  busy: 'Busy',
  standby: 'Standby',
};

export const WORKFLOW_STATUS_LABELS: Record<string, string> = {
  idle: 'Idle',
  running: 'Running',
  paused: 'Paused',
  completed: 'Completed',
  failed: 'Failed',
};

export const SAMPLE_STATUS_LABELS: Record<string, string> = {
  received: 'Received',
  processing: 'Processing',
  stored: 'Stored',
  analyzed: 'Analyzed',
  discarded: 'Discarded',
  transferred: 'Transferred',
};

// ============================================================================
// COLOR MAPPINGS
// ============================================================================

export const STATUS_COLORS = {
  success: '#10B981',
  warning: '#F59E0B',
  error: '#EF4444',
  info: '#00F0FF',
  default: '#71717A',
};

export const EXPERIMENT_STATUS_COLORS: Record<string, string> = {
  draft: '#71717A',
  pending: '#F59E0B',
  running: '#00F0FF',
  paused: '#8B5CF6',
  completed: '#10B981',
  failed: '#EF4444',
  cancelled: '#71717A',
};

export const DEVICE_STATUS_COLORS: Record<string, string> = {
  online: '#10B981',
  offline: '#71717A',
  maintenance: '#F59E0B',
  error: '#EF4444',
  busy: '#00F0FF',
  standby: '#8B5CF6',
};

export const PRIORITY_COLORS: Record<string, string> = {
  low: '#10B981',
  medium: '#F59E0B',
  high: '#FF006E',
  critical: '#EF4444',
};

// ============================================================================
// DEVICE TYPE ICONS
// ============================================================================

export const DEVICE_TYPE_ICONS: Record<string, string> = {
  spectrometer: 'Activity',
  microscope: 'Eye',
  centrifuge: 'RotateCw',
  incubator: 'Thermometer',
  pcr: 'Dna',
  sequencer: 'Dna',
  robotic_arm: 'Move',
  sensor_array: 'Radio',
  other: 'Cpu',
};

// ============================================================================
// ERROR MESSAGES
// ============================================================================

export const ERROR_MESSAGES = {
  generic: 'An unexpected error occurred. Please try again.',
  network: 'Network error. Please check your connection.',
  unauthorized: 'You are not authorized to perform this action.',
  notFound: 'The requested resource was not found.',
  validation: 'Please check your input and try again.',
  timeout: 'The request timed out. Please try again.',
  server: 'Server error. Please try again later.',
};

// ============================================================================
// LOCAL STORAGE KEYS
// ============================================================================

export const STORAGE_KEYS = {
  authToken: 'synapse_auth_token',
  refreshToken: 'synapse_refresh_token',
  user: 'synapse_user',
  preferences: 'synapse_preferences',
  sidebarCollapsed: 'synapse_sidebar_collapsed',
  dashboardLayout: 'synapse_dashboard_layout',
};

// ============================================================================
// CHART COLORS
// ============================================================================

export const CHART_COLORS = {
  primary: '#00F0FF',
  secondary: '#8B5CF6',
  tertiary: '#FF006E',
  success: '#10B981',
  warning: '#F59E0B',
  error: '#EF4444',
  grid: 'rgba(255, 255, 255, 0.05)',
  text: '#A1A1AA',
};
