export interface User {
  id: string;
  name: string;
  email: string;
  role: 'Admin' | 'Researcher' | 'Technician' | 'Viewer';
  status: 'active' | 'offline' | 'busy';
  lastActive: string;
  avatar: string;
  createdAt: string;
}

export interface Experiment {
  id: string;
  name: string;
  description?: string;
  status: 'running' | 'queued' | 'completed' | 'failed' | 'paused';
  progress: number;
  eta: string;
  cpu: number;
  memory: number;
  startTime?: string;
  endTime?: string;
  createdAt: string;
}

export interface Device {
  id: string;
  name: string;
  type: 'centrifuge' | 'microscope' | 'pcr' | 'spectrometer' | 'robot' | 'incubator' | 'other';
  status: 'online' | 'offline' | 'busy' | 'maintenance';
  temp: number;
  utilization: number;
  model: string;
  serialNumber: string;
  firmware: string;
  lastMaintenance: string;
  location?: string;
}

export interface Workflow {
  id: string;
  name: string;
  description?: string;
  status: 'running' | 'queued' | 'completed' | 'failed' | 'paused';
  progress: number;
  currentStep: string;
  eta: string;
  steps: WorkflowStep[];
  createdAt: string;
}

export interface WorkflowStep {
  id: string;
  name: string;
  status: 'pending' | 'running' | 'completed' | 'failed';
  order: number;
}

export interface DataSource {
  id: string;
  name: string;
  type: 'Database' | 'API' | 'Cloud' | 'File System';
  status: 'connected' | 'syncing' | 'disconnected';
  records: string;
  lastSync: string;
}

export interface MLModel {
  id: string;
  name: string;
  version: string;
  accuracy: number;
  status: 'deployed' | 'training' | 'testing';
  lastTrained: string;
}

export interface Agent {
  id: string;
  name: string;
  status: 'active' | 'idle' | 'error';
  health: number;
  queue: number;
  lastAction: string;
}

export interface SystemStats {
  cpu: number;
  memory: number;
  users: number;
  status: 'healthy' | 'warning' | 'critical';
  uptime: string;
}

export interface Alert {
  id: string;
  title: string;
  message: string;
  severity: 'info' | 'warning' | 'error' | 'success';
  timestamp: string;
  read: boolean;
}

export interface Activity {
  id: string;
  action: string;
  user: string;
  timestamp: string;
  type: 'user' | 'experiment' | 'device' | 'system';
}

export interface CalendarEvent {
  id: string;
  title: string;
  day: number;
  start: number;
  duration: number;
  status: 'scheduled' | 'running' | 'completed';
  color: string;
}

export type Section = 'admin' | 'research' | 'simulation' | 'cloud' | 'hardware' | 'autonomous';