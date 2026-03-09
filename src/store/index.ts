import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type {
  User, Experiment, Device, Workflow, DataSource, MLModel, Agent,
  SystemStats, Alert, Activity, CalendarEvent, Section
} from '@/types';
import { generateId } from '@/utils/id';

interface AppState {
  // Navigation
  activeSection: Section;
  sidebarCollapsed: boolean;
  setActiveSection: (section: Section) => void;
  toggleSidebar: () => void;

  // Data
  users: User[];
  experiments: Experiment[];
  devices: Device[];
  workflows: Workflow[];
  dataSources: DataSource[];
  mlModels: MLModel[];
  agents: Agent[];
  alerts: Alert[];
  activities: Activity[];
  calendarEvents: CalendarEvent[];
  systemStats: SystemStats;

  // Actions - Users
  addUser: (user: Omit<User, 'id' | 'createdAt'>) => void;
  updateUser: (id: string, updates: Partial<User>) => void;
  deleteUser: (id: string) => void;

  // Actions - Experiments
  addExperiment: (experiment: Omit<Experiment, 'id' | 'createdAt'>) => void;
  updateExperiment: (id: string, updates: Partial<Experiment>) => void;
  deleteExperiment: (id: string) => void;
  startExperiment: (id: string) => void;
  stopExperiment: (id: string) => void;
  pauseExperiment: (id: string) => void;

  // Actions - Devices
  updateDevice: (id: string, updates: Partial<Device>) => void;
  controlDevice: (id: string, action: 'start' | 'stop' | 'reset') => void;

  // Actions - Workflows
  addWorkflow: (workflow: Omit<Workflow, 'id' | 'createdAt'>) => void;
  updateWorkflow: (id: string, updates: Partial<Workflow>) => void;
  executeWorkflow: (id: string) => void;
  pauseWorkflow: (id: string) => void;
  stopWorkflow: (id: string) => void;

  // Actions - Alerts
  dismissAlert: (id: string) => void;
  dismissAllAlerts: () => void;
  addAlert: (alert: Omit<Alert, 'id' | 'timestamp'>) => void;

  // Actions - Activities
  addActivity: (activity: Omit<Activity, 'id' | 'timestamp'>) => void;

  // Search
  searchQuery: string;
  setSearchQuery: (query: string) => void;

  // Filters
  userFilter: string;
  setUserFilter: (filter: string) => void;
  experimentFilter: string;
  setExperimentFilter: (filter: string) => void;
  deviceFilter: string;
  setDeviceFilter: (filter: string) => void;
}

const initialUsers: User[] = [
  { id: '1', name: 'Dr. Sarah Chen', email: 's.chen@synapse.io', role: 'Admin', status: 'active', lastActive: new Date(Date.now() - 2 * 60000).toISOString(), avatar: 'SC', createdAt: new Date().toISOString() },
  { id: '2', name: 'Prof. James Miller', email: 'j.miller@synapse.io', role: 'Researcher', status: 'active', lastActive: new Date(Date.now() - 5 * 60000).toISOString(), avatar: 'JM', createdAt: new Date().toISOString() },
  { id: '3', name: 'Dr. Emily Watson', email: 'e.watson@synapse.io', role: 'Researcher', status: 'offline', lastActive: new Date(Date.now() - 2 * 60 * 60000).toISOString(), avatar: 'EW', createdAt: new Date().toISOString() },
  { id: '4', name: 'Alex Rodriguez', email: 'a.rodriguez@synapse.io', role: 'Technician', status: 'active', lastActive: new Date(Date.now() - 1 * 60000).toISOString(), avatar: 'AR', createdAt: new Date().toISOString() },
  { id: '5', name: 'Dr. Michael Park', email: 'm.park@synapse.io', role: 'Viewer', status: 'offline', lastActive: new Date(Date.now() - 24 * 60 * 60000).toISOString(), avatar: 'MP', createdAt: new Date().toISOString() },
  { id: '6', name: 'Lisa Thompson', email: 'l.thompson@synapse.io', role: 'Researcher', status: 'active', lastActive: new Date(Date.now() - 15 * 60000).toISOString(), avatar: 'LT', createdAt: new Date().toISOString() },
];

const initialExperiments: Experiment[] = [
  { id: '1', name: 'Protein Folding Analysis', status: 'running', progress: 67, eta: '2h 15m', cpu: 78, memory: 64, createdAt: new Date().toISOString() },
  { id: '2', name: 'Drug Compound Screening', status: 'queued', progress: 0, eta: '--', cpu: 0, memory: 0, createdAt: new Date().toISOString() },
  { id: '3', name: 'Genome Sequencing Batch A', status: 'completed', progress: 100, eta: 'Done', cpu: 0, memory: 0, createdAt: new Date().toISOString() },
  { id: '4', name: 'Molecular Dynamics Sim', status: 'running', progress: 34, eta: '5h 42m', cpu: 92, memory: 81, createdAt: new Date().toISOString() },
  { id: '5', name: 'Cell Culture Analysis', status: 'failed', progress: 45, eta: 'Failed', cpu: 0, memory: 0, createdAt: new Date().toISOString() },
  { id: '6', name: 'CRISPR Efficiency Test', status: 'running', progress: 89, eta: '32m', cpu: 65, memory: 72, createdAt: new Date().toISOString() },
];

const initialDevices: Device[] = [
  { id: '1', name: 'Centrifuge A-1', type: 'centrifuge', status: 'online', temp: 24, utilization: 78, model: 'X-2000 Pro', serialNumber: 'SN-847291', firmware: 'v2.4.1', lastMaintenance: '2024-01-15' },
  { id: '2', name: 'Microscope X-200', type: 'microscope', status: 'online', temp: 22, utilization: 45, model: 'Optima X200', serialNumber: 'SN-739201', firmware: 'v1.8.2', lastMaintenance: '2024-02-01' },
  { id: '3', name: 'PCR Machine B-3', type: 'pcr', status: 'busy', temp: 95, utilization: 100, model: 'ThermoCycler Pro', serialNumber: 'SN-920384', firmware: 'v3.1.0', lastMaintenance: '2024-01-20' },
  { id: '4', name: 'Spectrometer S-1', type: 'spectrometer', status: 'offline', temp: 0, utilization: 0, model: 'SpectraMax 500', serialNumber: 'SN-112938', firmware: 'v2.0.1', lastMaintenance: '2023-12-10' },
  { id: '5', name: 'Robot Arm R-5', type: 'robot', status: 'online', temp: 28, utilization: 62, model: 'AutoLab R5', serialNumber: 'SN-556677', firmware: 'v4.2.0', lastMaintenance: '2024-02-05' },
  { id: '6', name: 'Incubator I-2', type: 'incubator', status: 'online', temp: 37, utilization: 88, model: 'CellGrow I2', serialNumber: 'SN-334455', firmware: 'v1.5.3', lastMaintenance: '2024-01-28' },
];

const initialWorkflows: Workflow[] = [
  { id: '1', name: 'Automated Sample Processing', status: 'running', progress: 67, currentStep: 'Data Analysis', eta: '45m', steps: [], createdAt: new Date().toISOString() },
  { id: '2', name: 'Nightly Data Backup', status: 'completed', progress: 100, currentStep: 'Complete', eta: 'Done', steps: [], createdAt: new Date().toISOString() },
  { id: '3', name: 'ML Model Retraining', status: 'running', progress: 23, currentStep: 'Feature Extraction', eta: '3h 12m', steps: [], createdAt: new Date().toISOString() },
  { id: '4', name: 'System Health Check', status: 'queued', progress: 0, currentStep: 'Waiting', eta: '--', steps: [], createdAt: new Date().toISOString() },
];

const initialDataSources: DataSource[] = [
  { id: '1', name: 'NCBI Database', type: 'Database', status: 'connected', records: '2.8M', lastSync: new Date(Date.now() - 5 * 60000).toISOString() },
  { id: '2', name: 'Lab Instruments', type: 'API', status: 'connected', records: 'Live', lastSync: new Date().toISOString() },
  { id: '3', name: 'Cloud Storage', type: 'Cloud', status: 'syncing', records: '847 GB', lastSync: new Date(Date.now() - 2 * 60000).toISOString() },
  { id: '4', name: 'Local Files', type: 'File System', status: 'connected', records: '12K', lastSync: new Date(Date.now() - 30 * 60000).toISOString() },
];

const initialMLModels: MLModel[] = [
  { id: '1', name: 'ProteinFold-v3', version: '3.2.1', accuracy: 94.7, status: 'deployed', lastTrained: '2024-02-10' },
  { id: '2', name: 'DrugPredict-2.1', version: '2.1.0', accuracy: 87.3, status: 'training', lastTrained: '2024-02-15' },
  { id: '3', name: 'CellClassifier', version: '1.5.2', accuracy: 91.2, status: 'deployed', lastTrained: '2024-01-28' },
  { id: '4', name: 'GenomeAnalyzer', version: '2.0.0', accuracy: 89.8, status: 'deployed', lastTrained: '2024-02-05' },
];

const initialAgents: Agent[] = [
  { id: '1', name: 'Data Processor', status: 'active', health: 98, queue: 12, lastAction: 'Processing batch #8472' },
  { id: '2', name: 'ML Trainer', status: 'active', health: 94, queue: 5, lastAction: 'Training DrugPredict-2.1' },
  { id: '3', name: 'Security Monitor', status: 'active', health: 100, queue: 0, lastAction: 'Scanning complete' },
  { id: '4', name: 'API Gateway', status: 'idle', health: 100, queue: 2, lastAction: 'Handling 847 req/s' },
  { id: '5', name: 'Message Broker', status: 'active', health: 97, queue: 847, lastAction: 'Routing messages' },
  { id: '6', name: 'Orchestrator', status: 'active', health: 99, queue: 3, lastAction: 'Coordinating workflows' },
];

const initialAlerts: Alert[] = [
  { id: '1', title: 'High CPU Usage', message: 'Server-3 CPU above 85%', severity: 'warning', timestamp: new Date().toISOString(), read: false },
  { id: '2', title: 'Backup Complete', message: 'Daily backup finished successfully', severity: 'success', timestamp: new Date(Date.now() - 30 * 60000).toISOString(), read: false },
];

const initialActivities: Activity[] = [
  { id: '1', action: 'User login', user: 'Dr. Sarah Chen', timestamp: new Date(Date.now() - 2 * 60000).toISOString(), type: 'user' },
  { id: '2', action: 'Experiment started', user: 'Protein Folding', timestamp: new Date(Date.now() - 15 * 60000).toISOString(), type: 'experiment' },
  { id: '3', action: 'Device connected', user: 'Centrifuge A-1', timestamp: new Date(Date.now() - 32 * 60000).toISOString(), type: 'device' },
  { id: '4', action: 'Report exported', user: 'Monthly Analytics', timestamp: new Date(Date.now() - 60 * 60000).toISOString(), type: 'system' },
];

const initialCalendarEvents: CalendarEvent[] = [
  { id: '1', title: 'Protein Analysis', day: 1, start: 9, duration: 3, status: 'running', color: 'bg-gold' },
  { id: '2', title: 'Drug Screening', day: 2, start: 10, duration: 2, status: 'scheduled', color: 'bg-green-500' },
  { id: '3', title: 'Genome Seq', day: 3, start: 14, duration: 4, status: 'scheduled', color: 'bg-green-500' },
  { id: '4', title: 'ML Training', day: 4, start: 11, duration: 2, status: 'scheduled', color: 'bg-amber-400' },
  { id: '5', title: 'Batch Process', day: 5, start: 9, duration: 6, status: 'scheduled', color: 'bg-green-500' },
];

const initialSystemStats: SystemStats = {
  cpu: 67,
  memory: 54,
  users: 12,
  status: 'healthy',
  uptime: '99.9%',
};

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      // Navigation
      activeSection: 'admin',
      sidebarCollapsed: false,
      setActiveSection: (section) => set({ activeSection: section }),
      toggleSidebar: () => set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),

      // Data
      users: initialUsers,
      experiments: initialExperiments,
      devices: initialDevices,
      workflows: initialWorkflows,
      dataSources: initialDataSources,
      mlModels: initialMLModels,
      agents: initialAgents,
      alerts: initialAlerts,
      activities: initialActivities,
      calendarEvents: initialCalendarEvents,
      systemStats: initialSystemStats,

      // Actions - Users
      addUser: (user) => {
        const newUser: User = {
          ...user,
          id: generateId(),
          createdAt: new Date().toISOString(),
        };
        set((state) => ({ users: [...state.users, newUser] }));
        get().addActivity({ action: 'User created', user: newUser.name, type: 'user' });
      },

      updateUser: (id, updates) => {
        set((state) => ({
          users: state.users.map((u) => (u.id === id ? { ...u, ...updates } : u)),
        }));
      },

      deleteUser: (id) => {
        const user = get().users.find((u) => u.id === id);
        set((state) => ({ users: state.users.filter((u) => u.id !== id) }));
        if (user) {
          get().addActivity({ action: 'User deleted', user: user.name, type: 'user' });
        }
      },

      // Actions - Experiments
      addExperiment: (experiment) => {
        const newExperiment: Experiment = {
          ...experiment,
          id: generateId(),
          createdAt: new Date().toISOString(),
        };
        set((state) => ({ experiments: [...state.experiments, newExperiment] }));
        get().addActivity({ action: 'Experiment created', user: newExperiment.name, type: 'experiment' });
      },

      updateExperiment: (id, updates) => {
        set((state) => ({
          experiments: state.experiments.map((e) => (e.id === id ? { ...e, ...updates } : e)),
        }));
      },

      deleteExperiment: (id) => {
        set((state) => ({ experiments: state.experiments.filter((e) => e.id !== id) }));
      },

      startExperiment: (id) => {
        get().updateExperiment(id, { status: 'running', startTime: new Date().toISOString() });
        get().addActivity({ action: 'Experiment started', user: get().experiments.find((e) => e.id === id)?.name || '', type: 'experiment' });
      },

      stopExperiment: (id) => {
        get().updateExperiment(id, { status: 'completed', progress: 100, endTime: new Date().toISOString() });
        get().addActivity({ action: 'Experiment completed', user: get().experiments.find((e) => e.id === id)?.name || '', type: 'experiment' });
      },

      pauseExperiment: (id) => {
        get().updateExperiment(id, { status: 'paused' });
      },

      // Actions - Devices
      updateDevice: (id, updates) => {
        set((state) => ({
          devices: state.devices.map((d) => (d.id === id ? { ...d, ...updates } : d)),
        }));
      },

      controlDevice: (id, action) => {
        const device = get().devices.find((d) => d.id === id);
        if (!device) return;

        let updates: Partial<Device> = {};
        switch (action) {
          case 'start':
            updates = { status: 'busy', utilization: 100 };
            break;
          case 'stop':
            updates = { status: 'online', utilization: 0, temp: 22 };
            break;
          case 'reset':
            updates = { status: 'online', utilization: 0, temp: 22 };
            break;
        }
        get().updateDevice(id, updates);
        get().addActivity({ action: `Device ${action}ed`, user: device.name, type: 'device' });
      },

      // Actions - Workflows
      addWorkflow: (workflow) => {
        const newWorkflow: Workflow = {
          ...workflow,
          id: generateId(),
          createdAt: new Date().toISOString(),
        };
        set((state) => ({ workflows: [...state.workflows, newWorkflow] }));
      },

      updateWorkflow: (id, updates) => {
        set((state) => ({
          workflows: state.workflows.map((w) => (w.id === id ? { ...w, ...updates } : w)),
        }));
      },

      executeWorkflow: (id) => {
        get().updateWorkflow(id, { status: 'running' });
        get().addActivity({ action: 'Workflow executed', user: get().workflows.find((w) => w.id === id)?.name || '', type: 'system' });
      },

      pauseWorkflow: (id) => {
        get().updateWorkflow(id, { status: 'paused' });
      },

      stopWorkflow: (id) => {
        get().updateWorkflow(id, { status: 'queued', progress: 0 });
      },

      // Actions - Alerts
      dismissAlert: (id) => {
        set((state) => ({ alerts: state.alerts.filter((a) => a.id !== id) }));
      },

      dismissAllAlerts: () => {
        set({ alerts: [] });
      },

      addAlert: (alert) => {
        const newAlert: Alert = {
          ...alert,
          id: generateId(),
          timestamp: new Date().toISOString(),
        };
        set((state) => ({ alerts: [newAlert, ...state.alerts] }));
      },

      // Actions - Activities
      addActivity: (activity) => {
        const newActivity: Activity = {
          ...activity,
          id: generateId(),
          timestamp: new Date().toISOString(),
        };
        set((state) => ({ activities: [newActivity, ...state.activities].slice(0, 50) }));
      },

      // Search
      searchQuery: '',
      setSearchQuery: (query) => set({ searchQuery: query }),

      // Filters
      userFilter: 'all',
      setUserFilter: (filter) => set({ userFilter: filter }),
      experimentFilter: 'all',
      setExperimentFilter: (filter) => set({ experimentFilter: filter }),
      deviceFilter: 'all',
      setDeviceFilter: (filter) => set({ deviceFilter: filter }),
    }),
    {
      name: 'synapse-core-storage',
      partialize: (state) => ({
        users: state.users,
        experiments: state.experiments,
        devices: state.devices,
        workflows: state.workflows,
        alerts: state.alerts,
        sidebarCollapsed: state.sidebarCollapsed,
      }),
    }
  )
);