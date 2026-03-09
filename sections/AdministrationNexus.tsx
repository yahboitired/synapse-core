/**
 * SYNAPSE CORE - Administration Nexus Panel
 * User management, permissions, and system monitoring dashboard
 */

import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  Users,
  Shield,
  Cpu,
  MemoryStick,
  Activity,
  Server,
  UserPlus,
  Settings,
  FileDown,
  Edit2,
  Trash2,
  Eye,
  Search,
  AlertTriangle,
  AlertCircle,
  CheckCircle,
  X,
  LogIn,
  FlaskConical,
  Microscope,
  MoreHorizontal,
  ChevronLeft,
  ChevronRight,
  Power,
  Lock,
  Unlock,
  FileText,
  Bell,
  RefreshCw,
} from 'lucide-react';
import {
  Card,
  StatCard,
  Button,
  IconButton,
  StatusIndicator,
  Badge,
  Sparkline,
  classNames,
  formatRelativeTime,
  formatNumber,
  formatPercent,
  type User,
  type UserRole,
} from '../shared';

// ============================================================================
// TYPES
// ============================================================================

interface SystemStats {
  cpuUsage: number;
  memoryUsage: number;
  activeUsers: number;
  systemStatus: 'healthy' | 'warning' | 'error';
  cpuHistory: number[];
  memoryHistory: number[];
}

interface AdminUser extends User {
  status: 'active' | 'inactive' | 'suspended';
  lastActive: Date;
  loginCount: number;
}

interface Permission {
  id: string;
  name: string;
  description: string;
}

interface RolePermission {
  role: UserRole;
  permissions: Record<string, boolean>;
}

interface ActivityEvent {
  id: string;
  type: 'login' | 'logout' | 'experiment' | 'device' | 'system' | 'user';
  message: string;
  user?: string;
  timestamp: Date;
  metadata?: Record<string, unknown>;
}

interface SystemAlert {
  id: string;
  severity: 'info' | 'warning' | 'error' | 'critical';
  title: string;
  message: string;
  timestamp: Date;
  isDismissed: boolean;
}

// ============================================================================
// MOCK DATA GENERATORS
// ============================================================================

const generateMockUsers = (): AdminUser[] => [
  {
    id: 'usr_001',
    email: 'sarah.chen@synapse.lab',
    firstName: 'Sarah',
    lastName: 'Chen',
    fullName: 'Sarah Chen',
    role: 'admin',
    department: 'Research',
    isActive: true,
    lastLogin: new Date(Date.now() - 1000 * 60 * 5),
    createdAt: new Date('2023-01-15'),
    permissions: ['all'],
    status: 'active',
    lastActive: new Date(Date.now() - 1000 * 60 * 2),
    loginCount: 342,
  },
  {
    id: 'usr_002',
    email: 'james.rodriguez@synapse.lab',
    firstName: 'James',
    lastName: 'Rodriguez',
    fullName: 'James Rodriguez',
    role: 'researcher',
    department: 'Molecular Biology',
    isActive: true,
    lastLogin: new Date(Date.now() - 1000 * 60 * 30),
    createdAt: new Date('2023-02-20'),
    permissions: ['experiments', 'protocols', 'samples'],
    status: 'active',
    lastActive: new Date(Date.now() - 1000 * 60 * 15),
    loginCount: 189,
  },
  {
    id: 'usr_003',
    email: 'emma.watson@synapse.lab',
    firstName: 'Emma',
    lastName: 'Watson',
    fullName: 'Emma Watson',
    role: 'technician',
    department: 'Equipment',
    isActive: true,
    lastLogin: new Date(Date.now() - 1000 * 60 * 60 * 2),
    createdAt: new Date('2023-03-10'),
    permissions: ['devices', 'maintenance'],
    status: 'active',
    lastActive: new Date(Date.now() - 1000 * 60 * 45),
    loginCount: 256,
  },
  {
    id: 'usr_004',
    email: 'michael.brown@synapse.lab',
    firstName: 'Michael',
    lastName: 'Brown',
    fullName: 'Michael Brown',
    role: 'viewer',
    department: 'QA',
    isActive: true,
    lastLogin: new Date(Date.now() - 1000 * 60 * 60 * 4),
    createdAt: new Date('2023-04-05'),
    permissions: ['view'],
    status: 'inactive',
    lastActive: new Date(Date.now() - 1000 * 60 * 60 * 4),
    loginCount: 67,
  },
  {
    id: 'usr_005',
    email: 'lisa.park@synapse.lab',
    firstName: 'Lisa',
    lastName: 'Park',
    fullName: 'Lisa Park',
    role: 'researcher',
    department: 'Genomics',
    isActive: true,
    lastLogin: new Date(Date.now() - 1000 * 60 * 15),
    createdAt: new Date('2023-05-12'),
    permissions: ['experiments', 'protocols', 'samples'],
    status: 'active',
    lastActive: new Date(Date.now() - 1000 * 60 * 5),
    loginCount: 198,
  },
  {
    id: 'usr_006',
    email: 'david.kim@synapse.lab',
    firstName: 'David',
    lastName: 'Kim',
    fullName: 'David Kim',
    role: 'admin',
    department: 'IT',
    isActive: true,
    lastLogin: new Date(Date.now() - 1000 * 60 * 60),
    createdAt: new Date('2023-01-20'),
    permissions: ['all'],
    status: 'active',
    lastActive: new Date(Date.now() - 1000 * 60 * 30),
    loginCount: 421,
  },
  {
    id: 'usr_007',
    email: 'anna.schmidt@synapse.lab',
    firstName: 'Anna',
    lastName: 'Schmidt',
    fullName: 'Anna Schmidt',
    role: 'technician',
    department: 'Sample Processing',
    isActive: true,
    lastLogin: new Date(Date.now() - 1000 * 60 * 60 * 3),
    createdAt: new Date('2023-06-01'),
    permissions: ['samples', 'devices'],
    status: 'active',
    lastActive: new Date(Date.now() - 1000 * 60 * 60 * 2),
    loginCount: 134,
  },
  {
    id: 'usr_008',
    email: 'robert.taylor@synapse.lab',
    firstName: 'Robert',
    lastName: 'Taylor',
    fullName: 'Robert Taylor',
    role: 'viewer',
    department: 'Management',
    isActive: false,
    lastLogin: new Date(Date.now() - 1000 * 60 * 60 * 24 * 7),
    createdAt: new Date('2023-07-15'),
    permissions: ['view'],
    status: 'suspended',
    lastActive: new Date(Date.now() - 1000 * 60 * 60 * 24 * 7),
    loginCount: 23,
  },
  {
    id: 'usr_009',
    email: 'maria.garcia@synapse.lab',
    firstName: 'Maria',
    lastName: 'Garcia',
    fullName: 'Maria Garcia',
    role: 'researcher',
    department: 'Proteomics',
    isActive: true,
    lastLogin: new Date(Date.now() - 1000 * 60 * 60 * 1),
    createdAt: new Date('2023-08-01'),
    permissions: ['experiments', 'protocols'],
    status: 'active',
    lastActive: new Date(Date.now() - 1000 * 60 * 30),
    loginCount: 156,
  },
  {
    id: 'usr_010',
    email: 'john.anderson@synapse.lab',
    firstName: 'John',
    lastName: 'Anderson',
    fullName: 'John Anderson',
    role: 'technician',
    department: 'Calibration',
    isActive: true,
    lastLogin: new Date(Date.now() - 1000 * 60 * 60 * 5),
    createdAt: new Date('2023-08-20'),
    permissions: ['devices', 'maintenance'],
    status: 'inactive',
    lastActive: new Date(Date.now() - 1000 * 60 * 60 * 5),
    loginCount: 89,
  },
  {
    id: 'usr_011',
    email: 'sophie.martin@synapse.lab',
    firstName: 'Sophie',
    lastName: 'Martin',
    fullName: 'Sophie Martin',
    role: 'researcher',
    department: 'Cell Biology',
    isActive: true,
    lastLogin: new Date(Date.now() - 1000 * 60 * 10),
    createdAt: new Date('2023-09-10'),
    permissions: ['experiments', 'samples'],
    status: 'active',
    lastActive: new Date(Date.now() - 1000 * 60 * 5),
    loginCount: 112,
  },
  {
    id: 'usr_012',
    email: 'alex.johnson@synapse.lab',
    firstName: 'Alex',
    lastName: 'Johnson',
    fullName: 'Alex Johnson',
    role: 'admin',
    department: 'Security',
    isActive: true,
    lastLogin: new Date(Date.now() - 1000 * 60 * 60 * 6),
    createdAt: new Date('2023-02-01'),
    permissions: ['all'],
    status: 'active',
    lastActive: new Date(Date.now() - 1000 * 60 * 60 * 3),
    loginCount: 378,
  },
];

const PERMISSIONS: Permission[] = [
  { id: 'experiments', name: 'Experiments', description: 'Create and manage experiments' },
  { id: 'protocols', name: 'Protocols', description: 'Access and modify protocols' },
  { id: 'samples', name: 'Samples', description: 'Handle sample management' },
  { id: 'devices', name: 'Devices', description: 'Control laboratory devices' },
  { id: 'users', name: 'Users', description: 'Manage user accounts' },
  { id: 'reports', name: 'Reports', description: 'Generate and view reports' },
  { id: 'settings', name: 'Settings', description: 'Modify system settings' },
  { id: 'maintenance', name: 'Maintenance', description: 'Perform system maintenance' },
];

const INITIAL_ROLE_PERMISSIONS: RolePermission[] = [
  {
    role: 'admin',
    permissions: {
      experiments: true,
      protocols: true,
      samples: true,
      devices: true,
      users: true,
      reports: true,
      settings: true,
      maintenance: true,
    },
  },
  {
    role: 'researcher',
    permissions: {
      experiments: true,
      protocols: true,
      samples: true,
      devices: false,
      users: false,
      reports: true,
      settings: false,
      maintenance: false,
    },
  },
  {
    role: 'technician',
    permissions: {
      experiments: false,
      protocols: false,
      samples: true,
      devices: true,
      users: false,
      reports: false,
      settings: false,
      maintenance: true,
    },
  },
  {
    role: 'viewer',
    permissions: {
      experiments: false,
      protocols: false,
      samples: false,
      devices: false,
      users: false,
      reports: true,
      settings: false,
      maintenance: false,
    },
  },
];

const generateMockActivities = (): ActivityEvent[] => [
  {
    id: 'act_001',
    type: 'login',
    message: 'User logged in successfully',
    user: 'Sarah Chen',
    timestamp: new Date(Date.now() - 1000 * 60 * 2),
  },
  {
    id: 'act_002',
    type: 'experiment',
    message: 'Started experiment: CRISPR-Cas9 Gene Editing',
    user: 'James Rodriguez',
    timestamp: new Date(Date.now() - 1000 * 60 * 15),
  },
  {
    id: 'act_003',
    type: 'device',
    message: 'Spectrometer-03 calibration completed',
    user: 'Emma Watson',
    timestamp: new Date(Date.now() - 1000 * 60 * 30),
  },
  {
    id: 'act_004',
    type: 'system',
    message: 'Automated backup completed successfully',
    timestamp: new Date(Date.now() - 1000 * 60 * 45),
  },
  {
    id: 'act_005',
    type: 'user',
    message: 'New user account created for Maria Garcia',
    user: 'David Kim',
    timestamp: new Date(Date.now() - 1000 * 60 * 60),
  },
  {
    id: 'act_006',
    type: 'experiment',
    message: 'Experiment completed: Protein Quantification',
    user: 'Lisa Park',
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2),
  },
  {
    id: 'act_007',
    type: 'login',
    message: 'User logged out',
    user: 'Michael Brown',
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 3),
  },
  {
    id: 'act_008',
    type: 'device',
    message: 'Centrifuge-02 maintenance alert resolved',
    user: 'Anna Schmidt',
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 4),
  },
];

const generateMockAlerts = (): SystemAlert[] => [
  {
    id: 'alt_001',
    severity: 'warning',
    title: 'High CPU Usage',
    message: 'Server CPU usage has exceeded 80% for the last 5 minutes.',
    timestamp: new Date(Date.now() - 1000 * 60 * 5),
    isDismissed: false,
  },
  {
    id: 'alt_002',
    severity: 'info',
    title: 'Scheduled Maintenance',
    message: 'System maintenance scheduled for tonight at 02:00 AM UTC.',
    timestamp: new Date(Date.now() - 1000 * 60 * 30),
    isDismissed: false,
  },
  {
    id: 'alt_003',
    severity: 'error',
    title: 'Device Offline',
    message: 'Microscope-05 has been offline for 15 minutes.',
    timestamp: new Date(Date.now() - 1000 * 60 * 15),
    isDismissed: false,
  },
  {
    id: 'alt_004',
    severity: 'critical',
    title: 'Storage Capacity Critical',
    message: 'Database storage is at 92% capacity. Immediate action required.',
    timestamp: new Date(Date.now() - 1000 * 60 * 10),
    isDismissed: false,
  },
];

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

const getActivityIcon = (type: ActivityEvent['type']) => {
  switch (type) {
    case 'login':
    case 'logout':
      return <LogIn className="w-4 h-4" />;
    case 'experiment':
      return <FlaskConical className="w-4 h-4" />;
    case 'device':
      return <Microscope className="w-4 h-4" />;
    case 'system':
      return <Server className="w-4 h-4" />;
    case 'user':
      return <Users className="w-4 h-4" />;
    default:
      return <Activity className="w-4 h-4" />;
  }
};

const getActivityColor = (type: ActivityEvent['type']): string => {
  switch (type) {
    case 'login':
      return 'bg-[#10B981]/20 text-[#10B981]';
    case 'logout':
      return 'bg-[#71717A]/20 text-[#71717A]';
    case 'experiment':
      return 'bg-[#00F0FF]/20 text-[#00F0FF]';
    case 'device':
      return 'bg-[#8B5CF6]/20 text-[#8B5CF6]';
    case 'system':
      return 'bg-[#F59E0B]/20 text-[#F59E0B]';
    case 'user':
      return 'bg-[#FF006E]/20 text-[#FF006E]';
    default:
      return 'bg-[#A1A1AA]/20 text-[#A1A1AA]';
  }
};

const getAlertIcon = (severity: SystemAlert['severity']) => {
  switch (severity) {
    case 'critical':
      return <AlertCircle className="w-5 h-5" />;
    case 'error':
      return <X className="w-5 h-5" />;
    case 'warning':
      return <AlertTriangle className="w-5 h-5" />;
    case 'info':
      return <CheckCircle className="w-5 h-5" />;
    default:
      return <Bell className="w-5 h-5" />;
  }
};

const getAlertColors = (severity: SystemAlert['severity']) => {
  switch (severity) {
    case 'critical':
      return {
        bg: 'bg-[#EF4444]/10 border-[#EF4444]/30',
        icon: 'text-[#EF4444]',
        title: 'text-[#EF4444]',
      };
    case 'error':
      return {
        bg: 'bg-[#EF4444]/10 border-[#EF4444]/30',
        icon: 'text-[#EF4444]',
        title: 'text-[#EF4444]',
      };
    case 'warning':
      return {
        bg: 'bg-[#F59E0B]/10 border-[#F59E0B]/30',
        icon: 'text-[#F59E0B]',
        title: 'text-[#F59E0B]',
      };
    case 'info':
      return {
        bg: 'bg-[#00F0FF]/10 border-[#00F0FF]/30',
        icon: 'text-[#00F0FF]',
        title: 'text-[#00F0FF]',
      };
    default:
      return {
        bg: 'bg-[#A1A1AA]/10 border-[#A1A1AA]/30',
        icon: 'text-[#A1A1AA]',
        title: 'text-[#A1A1AA]',
      };
  }
};

const getStatusBadge = (status: AdminUser['status']) => {
  switch (status) {
    case 'active':
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-[#10B981]/10 text-[#10B981] border border-[#10B981]/20">
          <span className="w-1.5 h-1.5 rounded-full bg-[#10B981] animate-pulse" />
          Active
        </span>
      );
    case 'inactive':
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-[#71717A]/10 text-[#71717A] border border-[#71717A]/20">
          <span className="w-1.5 h-1.5 rounded-full bg-[#71717A]" />
          Inactive
        </span>
      );
    case 'suspended':
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-[#EF4444]/10 text-[#EF4444] border border-[#EF4444]/20">
          <span className="w-1.5 h-1.5 rounded-full bg-[#EF4444]" />
          Suspended
        </span>
      );
    default:
      return null;
  }
};

const getRoleBadge = (role: UserRole) => {
  const styles = {
    admin: 'bg-[#8B5CF6]/10 text-[#8B5CF6] border-[#8B5CF6]/20',
    researcher: 'bg-[#00F0FF]/10 text-[#00F0FF] border-[#00F0FF]/20',
    technician: 'bg-[#F59E0B]/10 text-[#F59E0B] border-[#F59E0B]/20',
    viewer: 'bg-[#71717A]/10 text-[#71717A] border-[#71717A]/20',
  };

  return (
    <span
      className={classNames(
        'inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium border capitalize',
        styles[role]
      )}
    >
      {role}
    </span>
  );
};

// ============================================================================
// ANIMATION COMPONENTS
// ============================================================================

const FadeIn: React.FC<{
  children: React.ReactNode;
  delay?: number;
  className?: string;
}> = ({ children, delay = 0, className }) => {
  const [isVisible, setIsVisible] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setTimeout(() => setIsVisible(true), delay * 1000);
          observer.disconnect();
        }
      },
      { threshold: 0.1 }
    );

    if (ref.current) {
      observer.observe(ref.current);
    }

    return () => observer.disconnect();
  }, [delay]);

  return (
    <div
      ref={ref}
      className={classNames(
        'transition-all duration-500 ease-out',
        isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4',
        className
      )}
    >
      {children}
    </div>
  );
};

const CountUp: React.FC<{
  end: number;
  duration?: number;
  suffix?: string;
  className?: string;
}> = ({ end, duration = 1500, suffix = '', className }) => {
  const [count, setCount] = useState(0);
  const countRef = useRef<HTMLSpanElement>(null);
  const hasAnimated = useRef(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !hasAnimated.current) {
          hasAnimated.current = true;
          const startTime = Date.now();
          const animate = () => {
            const elapsed = Date.now() - startTime;
            const progress = Math.min(elapsed / duration, 1);
            const easeOut = 1 - Math.pow(1 - progress, 3);
            setCount(Math.floor(easeOut * end));
            if (progress < 1) {
              requestAnimationFrame(animate);
            }
          };
          requestAnimationFrame(animate);
          observer.disconnect();
        }
      },
      { threshold: 0.5 }
    );

    if (countRef.current) {
      observer.observe(countRef.current);
    }

    return () => observer.disconnect();
  }, [end, duration]);

  return (
    <span ref={countRef} className={className}>
      {count}
      {suffix}
    </span>
  );
};

// ============================================================================
// MAIN COMPONENT
// ============================================================================

export const AdministrationNexus: React.FC = () => {
  // State
  const [users, setUsers] = useState<AdminUser[]>(generateMockUsers());
  const [systemStats, setSystemStats] = useState<SystemStats>({
    cpuUsage: 42,
    memoryUsage: 68,
    activeUsers: 8,
    systemStatus: 'healthy',
    cpuHistory: Array(20).fill(0).map(() => Math.floor(Math.random() * 30) + 30),
    memoryHistory: Array(20).fill(0).map(() => Math.floor(Math.random() * 20) + 55),
  });
  const [activities, setActivities] = useState<ActivityEvent[]>(generateMockActivities());
  const [alerts, setAlerts] = useState<SystemAlert[]>(generateMockAlerts());
  const [rolePermissions, setRolePermissions] = useState<RolePermission[]>(INITIAL_ROLE_PERMISSIONS);
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedUser, setSelectedUser] = useState<AdminUser | null>(null);
  const [showUserModal, setShowUserModal] = useState(false);

  const usersPerPage = 6;

  // Filter users based on search
  const filteredUsers = users.filter(
    (user) =>
      user.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.role.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Pagination
  const totalPages = Math.ceil(filteredUsers.length / usersPerPage);
  const paginatedUsers = filteredUsers.slice(
    (currentPage - 1) * usersPerPage,
    currentPage * usersPerPage
  );

  // Simulate real-time updates
  useEffect(() => {
    const interval = setInterval(() => {
      setSystemStats((prev) => {
        const newCpu = Math.max(20, Math.min(90, prev.cpuUsage + (Math.random() - 0.5) * 10));
        const newMemory = Math.max(40, Math.min(85, prev.memoryUsage + (Math.random() - 0.5) * 5));
        return {
          ...prev,
          cpuUsage: Math.round(newCpu),
          memoryUsage: Math.round(newMemory),
          cpuHistory: [...prev.cpuHistory.slice(1), Math.round(newCpu)],
          memoryHistory: [...prev.memoryHistory.slice(1), Math.round(newMemory)],
        };
      });
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  // Simulate WebSocket for user status changes
  useEffect(() => {
    const interval = setInterval(() => {
      setUsers((prev) => {
        const randomIndex = Math.floor(Math.random() * prev.length);
        const updated = [...prev];
        updated[randomIndex] = {
          ...updated[randomIndex],
          lastActive: new Date(),
        };
        return updated;
      });
    }, 15000);

    return () => clearInterval(interval);
  }, []);

  // Handlers
  const handleTogglePermission = (role: UserRole, permissionId: string) => {
    setRolePermissions((prev) =>
      prev.map((rp) =>
        rp.role === role
          ? {
              ...rp,
              permissions: {
                ...rp.permissions,
                [permissionId]: !rp.permissions[permissionId],
              },
            }
          : rp
      )
    );
  };

  const handleDismissAlert = (alertId: string) => {
    setAlerts((prev) => prev.filter((a) => a.id !== alertId));
  };

  const handleViewUser = (user: AdminUser) => {
    setSelectedUser(user);
    setShowUserModal(true);
  };

  const handleDeleteUser = (userId: string) => {
    if (window.confirm('Are you sure you want to delete this user?')) {
      setUsers((prev) => prev.filter((u) => u.id !== userId));
    }
  };

  const handleAddUser = () => {
    alert('Add User functionality would open a modal here');
  };

  const handleExportReport = () => {
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      alert('Report exported successfully!');
    }, 1500);
  };

  // ============================================================================
  // RENDER
  // ============================================================================

  return (
    <div className="min-h-screen bg-[#0A0A0F] p-6">
      {/* Header */}
      <FadeIn>
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#00F0FF]/20 to-[#8B5CF6]/20 flex items-center justify-center border border-[#00F0FF]/20">
              <Shield className="w-6 h-6 text-[#00F0FF]" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white">Administration Nexus</h1>
              <p className="text-[#A1A1AA] text-sm">User management, permissions & system monitoring</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Button variant="ghost" leftIcon={<RefreshCw className="w-4 h-4" />}>
              Refresh
            </Button>
            <StatusIndicator
              status={systemStats.systemStatus === 'healthy' ? 'active' : 'warning'}
              showLabel
              label={systemStats.systemStatus === 'healthy' ? 'System Online' : 'System Warning'}
              pulse
            />
          </div>
        </div>
      </FadeIn>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Left Column (60%) */}
        <div className="lg:col-span-3 space-y-6">
          {/* System Health Overview */}
          <FadeIn delay={0.1}>
            <Card title="System Health Overview" subtitle="Real-time system metrics">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {/* CPU Usage */}
                <div className="bg-[#1A1A24] rounded-lg p-4 border border-white/5">
                  <div className="flex items-center justify-between mb-3">
                    <div className="w-8 h-8 rounded-lg bg-[#00F0FF]/10 flex items-center justify-center">
                      <Cpu className="w-4 h-4 text-[#00F0FF]" />
                    </div>
                    <Sparkline
                      data={systemStats.cpuHistory}
                      color="#00F0FF"
                      width={60}
                      height={30}
                      showArea={false}
                    />
                  </div>
                  <div className="text-2xl font-bold text-white">
                    <CountUp end={systemStats.cpuUsage} suffix="%" />
                  </div>
                  <p className="text-xs text-[#A1A1AA] mt-1">CPU Usage</p>
                </div>

                {/* Memory Usage */}
                <div className="bg-[#1A1A24] rounded-lg p-4 border border-white/5">
                  <div className="flex items-center justify-between mb-3">
                    <div className="w-8 h-8 rounded-lg bg-[#8B5CF6]/10 flex items-center justify-center">
                      <MemoryStick className="w-4 h-4 text-[#8B5CF6]" />
                    </div>
                    <Sparkline
                      data={systemStats.memoryHistory}
                      color="#8B5CF6"
                      width={60}
                      height={30}
                      showArea={false}
                    />
                  </div>
                  <div className="text-2xl font-bold text-white">
                    <CountUp end={systemStats.memoryUsage} suffix="%" />
                  </div>
                  <p className="text-xs text-[#A1A1AA] mt-1">Memory Usage</p>
                </div>

                {/* Active Users */}
                <div className="bg-[#1A1A24] rounded-lg p-4 border border-white/5">
                  <div className="flex items-center justify-between mb-3">
                    <div className="w-8 h-8 rounded-lg bg-[#10B981]/10 flex items-center justify-center">
                      <Users className="w-4 h-4 text-[#10B981]" />
                    </div>
                    <div className="flex -space-x-2">
                      {users.slice(0, 3).map((u, i) => (
                        <div
                          key={u.id}
                          className="w-6 h-6 rounded-full bg-gradient-to-br from-[#00F0FF] to-[#8B5CF6] flex items-center justify-center text-[8px] font-bold text-white border-2 border-[#1A1A24]"
                          style={{ zIndex: 3 - i }}
                        >
                          {u.firstName[0]}
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="text-2xl font-bold text-white">
                    <CountUp end={systemStats.activeUsers} />
                  </div>
                  <p className="text-xs text-[#A1A1AA] mt-1">Active Users</p>
                </div>

                {/* System Status */}
                <div className="bg-[#1A1A24] rounded-lg p-4 border border-white/5">
                  <div className="flex items-center justify-between mb-3">
                    <div className="w-8 h-8 rounded-lg bg-[#10B981]/10 flex items-center justify-center">
                      <Server className="w-4 h-4 text-[#10B981]" />
                    </div>
                    <span className="w-2 h-2 rounded-full bg-[#10B981] animate-pulse" />
                  </div>
                  <div className="text-lg font-bold text-white capitalize">
                    {systemStats.systemStatus}
                  </div>
                  <p className="text-xs text-[#A1A1AA] mt-1">System Status</p>
                </div>
              </div>
            </Card>
          </FadeIn>

          {/* User Management Table */}
          <FadeIn delay={0.2}>
            <Card
              title="User Management"
              subtitle={`${users.length} total users`}
              headerActions={
                <div className="flex items-center gap-3">
                  <div className="relative">
                    <Search className="w-4 h-4 text-[#71717A] absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      placeholder="Search users..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-9 pr-4 py-2 bg-[#1A1A24] border border-white/10 rounded-lg text-sm text-white placeholder-[#71717A] focus:outline-none focus:border-[#00F0FF]/50 focus:ring-1 focus:ring-[#00F0FF]/50 transition-all w-48"
                    />
                  </div>
                  <Button size="sm" leftIcon={<UserPlus className="w-4 h-4" />} onClick={handleAddUser}>
                    Add User
                  </Button>
                </div>
              }
            >
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-white/5">
                      <th className="text-left py-3 px-4 text-xs font-medium text-[#A1A1AA] uppercase tracking-wider">
                        User
                      </th>
                      <th className="text-left py-3 px-4 text-xs font-medium text-[#A1A1AA] uppercase tracking-wider">
                        Role
                      </th>
                      <th className="text-left py-3 px-4 text-xs font-medium text-[#A1A1AA] uppercase tracking-wider">
                        Status
                      </th>
                      <th className="text-left py-3 px-4 text-xs font-medium text-[#A1A1AA] uppercase tracking-wider">
                        Last Active
                      </th>
                      <th className="text-right py-3 px-4 text-xs font-medium text-[#A1A1AA] uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {paginatedUsers.map((user, index) => (
                      <tr
                        key={user.id}
                        className="border-b border-white/5 hover:bg-white/5 transition-colors group"
                        style={{ animationDelay: `${index * 0.05}s` }}
                      >
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-3">
                            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#00F0FF] to-[#8B5CF6] flex items-center justify-center text-sm font-bold text-white">
                              {user.firstName[0]}{user.lastName[0]}
                            </div>
                            <div>
                              <p className="text-sm font-medium text-white">{user.fullName}</p>
                              <p className="text-xs text-[#71717A]">{user.email}</p>
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-4">{getRoleBadge(user.role)}</td>
                        <td className="py-3 px-4">{getStatusBadge(user.status)}</td>
                        <td className="py-3 px-4">
                          <span className="text-sm text-[#A1A1AA]">
                            {formatRelativeTime(user.lastActive)}
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                            <IconButton
                              icon={<Eye className="w-4 h-4" />}
                              aria-label="View user"
                              size="sm"
                              onClick={() => handleViewUser(user)}
                            />
                            <IconButton
                              icon={<Edit2 className="w-4 h-4" />}
                              aria-label="Edit user"
                              size="sm"
                            />
                            <IconButton
                              icon={<Trash2 className="w-4 h-4" />}
                              aria-label="Delete user"
                              size="sm"
                              variant="danger"
                              onClick={() => handleDeleteUser(user.id)}
                            />
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              <div className="flex items-center justify-between mt-4 pt-4 border-t border-white/5">
                <p className="text-sm text-[#A1A1AA]">
                  Showing {(currentPage - 1) * usersPerPage + 1} to{' '}
                  {Math.min(currentPage * usersPerPage, filteredUsers.length)} of{' '}
                  {filteredUsers.length} users
                </p>
                <div className="flex items-center gap-2">
                  <IconButton
                    icon={<ChevronLeft className="w-4 h-4" />}
                    aria-label="Previous page"
                    size="sm"
                    disabled={currentPage === 1}
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  />
                  <span className="text-sm text-[#A1A1AA] px-3">
                    Page {currentPage} of {totalPages}
                  </span>
                  <IconButton
                    icon={<ChevronRight className="w-4 h-4" />}
                    aria-label="Next page"
                    size="sm"
                    disabled={currentPage === totalPages}
                    onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  />
                </div>
              </div>
            </Card>
          </FadeIn>

          {/* Role Permissions Matrix */}
          <FadeIn delay={0.3}>
            <Card title="Role Permissions Matrix" subtitle="Manage access levels by role">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-white/5">
                      <th className="text-left py-3 px-4 text-xs font-medium text-[#A1A1AA] uppercase tracking-wider">
                        Permission
                      </th>
                      {rolePermissions.map((rp) => (
                        <th
                          key={rp.role}
                          className="text-center py-3 px-4 text-xs font-medium text-[#A1A1AA] uppercase tracking-wider"
                        >
                          <div className="flex flex-col items-center gap-1">
                            <span className="capitalize">{rp.role}</span>
                          </div>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {PERMISSIONS.map((permission) => (
                      <tr key={permission.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                        <td className="py-3 px-4">
                          <div>
                            <p className="text-sm font-medium text-white">{permission.name}</p>
                            <p className="text-xs text-[#71717A]">{permission.description}</p>
                          </div>
                        </td>
                        {rolePermissions.map((rp) => (
                          <td key={`${rp.role}-${permission.id}`} className="py-3 px-4 text-center">
                            <button
                              onClick={() => handleTogglePermission(rp.role, permission.id)}
                              className={classNames(
                                'w-10 h-5 rounded-full transition-all duration-200 relative',
                                rp.permissions[permission.id]
                                  ? 'bg-[#10B981]'
                                  : 'bg-[#71717A]/30'
                              )}
                            >
                              <span
                                className={classNames(
                                  'absolute top-0.5 w-4 h-4 rounded-full bg-white transition-all duration-200',
                                  rp.permissions[permission.id] ? 'left-5' : 'left-0.5'
                                )}
                              />
                            </button>
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          </FadeIn>
        </div>

        {/* Right Column (40%) */}
        <div className="lg:col-span-2 space-y-6">
          {/* Quick Actions */}
          <FadeIn delay={0.15}>
            <Card title="Quick Actions" subtitle="Common administrative tasks">
              <div className="grid grid-cols-1 gap-3">
                <Button
                  fullWidth
                  leftIcon={<UserPlus className="w-4 h-4" />}
                  onClick={handleAddUser}
                >
                  Add New User
                </Button>
                <Button
                  fullWidth
                  variant="secondary"
                  leftIcon={<Settings className="w-4 h-4" />}
                >
                  System Settings
                </Button>
                <Button
                  fullWidth
                  variant="ghost"
                  leftIcon={<FileDown className="w-4 h-4" />}
                  onClick={handleExportReport}
                  loading={isLoading}
                >
                  Export Report
                </Button>
              </div>
            </Card>
          </FadeIn>

          {/* System Alerts */}
          <FadeIn delay={0.25}>
            <Card
              title="System Alerts"
              subtitle={`${alerts.length} active alerts`}
              headerActions={
                alerts.length > 0 && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setAlerts([])}
                  >
                    Dismiss All
                  </Button>
                )
              }
            >
              <div className="space-y-3 max-h-80 overflow-y-auto custom-scrollbar">
                {alerts.length === 0 ? (
                  <div className="text-center py-8">
                    <CheckCircle className="w-12 h-12 text-[#10B981] mx-auto mb-3" />
                    <p className="text-[#A1A1AA]">No active alerts</p>
                  </div>
                ) : (
                  alerts.map((alert) => {
                    const colors = getAlertColors(alert.severity);
                    return (
                      <div
                        key={alert.id}
                        className={classNames(
                          'p-4 rounded-lg border transition-all',
                          colors.bg
                        )}
                      >
                        <div className="flex items-start gap-3">
                          <div className={colors.icon}>{getAlertIcon(alert.severity)}</div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between gap-2">
                              <h4 className={classNames('font-medium text-sm', colors.title)}>
                                {alert.title}
                              </h4>
                              <IconButton
                                icon={<X className="w-3 h-3" />}
                                aria-label="Dismiss alert"
                                size="sm"
                                onClick={() => handleDismissAlert(alert.id)}
                              />
                            </div>
                            <p className="text-sm text-[#A1A1AA] mt-1">{alert.message}</p>
                            <p className="text-xs text-[#71717A] mt-2">
                              {formatRelativeTime(alert.timestamp)}
                            </p>
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </Card>
          </FadeIn>

          {/* Recent Activity Feed */}
          <FadeIn delay={0.35}>
            <Card title="Recent Activity" subtitle="Latest system events">
              <div className="space-y-4 max-h-96 overflow-y-auto custom-scrollbar">
                {activities.map((activity, index) => (
                  <div
                    key={activity.id}
                    className="flex items-start gap-3 group"
                    style={{ animationDelay: `${index * 0.05}s` }}
                  >
                    {/* Timeline connector */}
                    <div className="flex flex-col items-center">
                      <div
                        className={classNames(
                          'w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0',
                          getActivityColor(activity.type)
                        )}
                      >
                        {getActivityIcon(activity.type)}
                      </div>
                      {index < activities.length - 1 && (
                        <div className="w-px h-full bg-white/10 mt-2 min-h-[24px]" />
                      )}
                    </div>

                    {/* Content */}
                    <div className="flex-1 pb-4">
                      <p className="text-sm text-white">{activity.message}</p>
                      {activity.user && (
                        <p className="text-xs text-[#00F0FF] mt-0.5">by {activity.user}</p>
                      )}
                      <p className="text-xs text-[#71717A] mt-1">
                        {formatRelativeTime(activity.timestamp)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </FadeIn>
        </div>
      </div>

      {/* User Detail Modal */}
      {showUserModal && selectedUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-[#12121A] border border-white/10 rounded-xl max-w-md w-full p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-bold text-white">User Details</h3>
              <IconButton
                icon={<X className="w-5 h-5" />}
                aria-label="Close modal"
                onClick={() => setShowUserModal(false)}
              />
            </div>

            <div className="flex items-center gap-4 mb-6">
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-[#00F0FF] to-[#8B5CF6] flex items-center justify-center text-xl font-bold text-white">
                {selectedUser.firstName[0]}{selectedUser.lastName[0]}
              </div>
              <div>
                <h4 className="text-lg font-medium text-white">{selectedUser.fullName}</h4>
                <p className="text-sm text-[#A1A1AA]">{selectedUser.email}</p>
                <div className="flex items-center gap-2 mt-2">
                  {getRoleBadge(selectedUser.role)}
                  {getStatusBadge(selectedUser.status)}
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-[#1A1A24] rounded-lg p-3">
                  <p className="text-xs text-[#71717A]">Department</p>
                  <p className="text-sm text-white">{selectedUser.department}</p>
                </div>
                <div className="bg-[#1A1A24] rounded-lg p-3">
                  <p className="text-xs text-[#71717A]">Total Logins</p>
                  <p className="text-sm text-white">{selectedUser.loginCount}</p>
                </div>
              </div>

              <div className="bg-[#1A1A24] rounded-lg p-3">
                <p className="text-xs text-[#71717A]">Last Login</p>
                <p className="text-sm text-white">{formatRelativeTime(selectedUser.lastLogin)}</p>
              </div>

              <div className="bg-[#1A1A24] rounded-lg p-3">
                <p className="text-xs text-[#71717A] mb-2">Permissions</p>
                <div className="flex flex-wrap gap-2">
                  {selectedUser.permissions.map((perm) => (
                    <span
                      key={perm}
                      className="px-2 py-1 rounded-full text-xs bg-[#00F0FF]/10 text-[#00F0FF] border border-[#00F0FF]/20"
                    >
                      {perm}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <Button fullWidth variant="secondary" leftIcon={<Edit2 className="w-4 h-4" />}>
                Edit User
              </Button>
              <Button
                fullWidth
                variant="danger"
                leftIcon={<Trash2 className="w-4 h-4" />}
                onClick={() => {
                  handleDeleteUser(selectedUser.id);
                  setShowUserModal(false);
                }}
              >
                Delete
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Custom Scrollbar Styles */}
      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: rgba(255, 255, 255, 0.05);
          border-radius: 3px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(255, 255, 255, 0.1);
          border-radius: 3px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(255, 255, 255, 0.2);
        }
      `}</style>
    </div>
  );
};

export default AdministrationNexus;
