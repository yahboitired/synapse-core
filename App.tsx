/**
 * SYNAPSE CORE - Main Application Component
 * Scientific Research Laboratory Management Platform
 * 
 * This is the root application component that manages:
 * - Global state (active section, sidebar state, mobile menu)
 * - WebSocket connection for real-time updates
 * - Global notifications system
 * - Layout structure with Header, Navigation, and Main Content
 */

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { io, Socket } from 'socket.io-client';
import { 
  Wifi, 
  WifiOff, 
  AlertCircle, 
  X,
  CheckCircle,
  Info,
  AlertTriangle
} from 'lucide-react';

// Shared Components
import { 
  Header, 
  Navigation, 
  MobileBottomNav,
  classNames,
  APP_NAME,
  APP_VERSION 
} from './shared';

// Section Components
import AdministrationNexus from './sections/AdministrationNexus';
import ResearchNexus from './sections/ResearchNexus';
import SimulationCore from './sections/SimulationCore';
import CloudLabOrchestrator from './sections/CloudLabOrchestrator';
import HardwareSynapse from './sections/HardwareSynapse';
import AutonomousOrchestrator from './sections/AutonomousOrchestrator';

// ============================================================================
// TYPES
// ============================================================================

type AppSection = 
  | 'admin' 
  | 'research' 
  | 'simulation' 
  | 'cloudlab' 
  | 'hardware' 
  | 'autonomous';

interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  timestamp: Date;
  autoClose?: boolean;
  duration?: number;
}

interface WebSocketStatus {
  connected: boolean;
  reconnecting: boolean;
  lastPing?: Date;
}

// ============================================================================
// NAVIGATION CONFIGURATION
// ============================================================================

interface NavConfig {
  id: AppSection;
  label: string;
  description: string;
}

const NAV_CONFIG: NavConfig[] = [
  { id: 'admin', label: 'Administration', description: 'User & System Management' },
  { id: 'research', label: 'Research', description: 'Experiments & Protocols' },
  { id: 'simulation', label: 'Simulation', description: 'Digital Twin & Modeling' },
  { id: 'cloudlab', label: 'Cloud Lab', description: 'Remote Lab Orchestration' },
  { id: 'hardware', label: 'Hardware', description: 'Device & Sensor Control' },
  { id: 'autonomous', label: 'Autonomous', description: 'AI-Driven Automation' },
];

// ============================================================================
// NOTIFICATION COMPONENT
// ============================================================================

interface NotificationItemProps {
  notification: Notification;
  onClose: (id: string) => void;
}

const NotificationItem: React.FC<NotificationItemProps> = ({ notification, onClose }) => {
  const iconConfig = {
    info: { icon: Info, color: 'text-[#00F0FF]', bg: 'bg-[#00F0FF]/10', border: 'border-[#00F0FF]/30' },
    success: { icon: CheckCircle, color: 'text-[#10B981]', bg: 'bg-[#10B981]/10', border: 'border-[#10B981]/30' },
    warning: { icon: AlertTriangle, color: 'text-[#F59E0B]', bg: 'bg-[#F59E0B]/10', border: 'border-[#F59E0B]/30' },
    error: { icon: AlertCircle, color: 'text-[#EF4444]', bg: 'bg-[#EF4444]/10', border: 'border-[#EF4444]/30' },
  };

  const config = iconConfig[notification.type];
  const Icon = config.icon;

  useEffect(() => {
    if (notification.autoClose !== false) {
      const duration = notification.duration || 5000;
      const timer = setTimeout(() => {
        onClose(notification.id);
      }, duration);
      return () => clearTimeout(timer);
    }
  }, [notification, onClose]);

  return (
    <div className={classNames(
      'flex items-start gap-3 p-4 rounded-xl border backdrop-blur-xl',
      'shadow-lg animate-slide-in-right',
      config.bg,
      config.border,
      'bg-[#1A1A24]/95'
    )}>
      <div className={classNames('flex-shrink-0 mt-0.5', config.color)}>
        <Icon className="w-5 h-5" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="font-medium text-white">{notification.title}</p>
        <p className="text-sm text-[#A1A1AA] mt-0.5">{notification.message}</p>
      </div>
      <button
        onClick={() => onClose(notification.id)}
        className="flex-shrink-0 text-[#71717A] hover:text-white transition-colors"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
};

// ============================================================================
// WEBSOCKET STATUS INDICATOR
// ============================================================================

interface WebSocketIndicatorProps {
  status: WebSocketStatus;
}

const WebSocketIndicator: React.FC<WebSocketIndicatorProps> = ({ status }) => {
  if (status.connected) {
    return (
      <div className="flex items-center gap-2 text-[#10B981]" title="WebSocket Connected">
        <Wifi className="w-4 h-4" />
        <span className="text-xs hidden sm:inline">Live</span>
      </div>
    );
  }

  if (status.reconnecting) {
    return (
      <div className="flex items-center gap-2 text-[#F59E0B] animate-pulse" title="Reconnecting...">
        <WifiOff className="w-4 h-4" />
        <span className="text-xs hidden sm:inline">Reconnecting...</span>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2 text-[#71717A]" title="Disconnected">
      <WifiOff className="w-4 h-4" />
      <span className="text-xs hidden sm:inline">Offline</span>
    </div>
  );
};

// ============================================================================
// FOOTER COMPONENT
// ============================================================================

interface FooterProps {
  wsStatus: WebSocketStatus;
  activeSection: AppSection;
}

const Footer: React.FC<FooterProps> = ({ wsStatus, activeSection }) => {
  const section = NAV_CONFIG.find(n => n.id === activeSection);

  return (
    <footer className="bg-[#12121A] border-t border-white/10 px-4 py-2">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <span className="text-xs text-[#71717A]">
            {APP_NAME} v{APP_VERSION}
          </span>
          <span className="text-xs text-[#71717A] hidden sm:inline">
            {section?.label} Module
          </span>
        </div>
        <WebSocketIndicator status={wsStatus} />
      </div>
    </footer>
  );
};

// ============================================================================
// MAIN APP COMPONENT
// ============================================================================

const App: React.FC = () => {
  // State
  const [activeSection, setActiveSection] = useState<AppSection>('admin');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [wsStatus, setWsStatus] = useState<WebSocketStatus>({
    connected: false,
    reconnecting: false,
  });

  // Refs
  const socketRef = useRef<Socket | null>(null);

  // ============================================================================
  // WEBSOCKET CONNECTION
  // ============================================================================

  const connectWebSocket = useCallback(() => {
    const WS_URL = import.meta.env.VITE_WS_URL || 'ws://localhost:3001';
    
    setWsStatus(prev => ({ ...prev, reconnecting: true }));

    const socket = io(WS_URL, {
      transports: ['websocket'],
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
    });

    socket.on('connect', () => {
      console.log('[WebSocket] Connected');
      setWsStatus({ connected: true, reconnecting: false, lastPing: new Date() });
      
      addNotification({
        title: 'Connected',
        message: 'Real-time updates enabled',
        type: 'success',
        autoClose: true,
        duration: 3000,
      });
    });

    socket.on('disconnect', (reason) => {
      console.log('[WebSocket] Disconnected:', reason);
      setWsStatus({ connected: false, reconnecting: false });
    });

    socket.on('connect_error', (error) => {
      console.error('[WebSocket] Connection error:', error);
      setWsStatus({ connected: false, reconnecting: true });
    });

    socket.on('reconnecting', (attempt) => {
      console.log('[WebSocket] Reconnecting... attempt', attempt);
      setWsStatus({ connected: false, reconnecting: true });
    });

    socket.on('reconnect_failed', () => {
      console.error('[WebSocket] Reconnection failed');
      setWsStatus({ connected: false, reconnecting: false });
      
      addNotification({
        title: 'Connection Lost',
        message: 'Real-time updates unavailable. Retrying...',
        type: 'warning',
        autoClose: false,
      });
    });

    // Handle incoming events
    socket.on('notification', (data) => {
      addNotification({
        title: data.title,
        message: data.message,
        type: data.type || 'info',
        autoClose: data.autoClose ?? true,
      });
    });

    socket.on('device_alert', (data) => {
      addNotification({
        title: `Device Alert: ${data.deviceName}`,
        message: data.message,
        type: data.severity === 'critical' ? 'error' : 'warning',
        autoClose: false,
      });
    });

    socket.on('experiment_update', (data) => {
      addNotification({
        title: 'Experiment Update',
        message: `${data.experimentName}: ${data.status}`,
        type: 'info',
        autoClose: true,
        duration: 4000,
      });
    });

    socketRef.current = socket;

    return () => {
      socket.disconnect();
    };
  }, []);

  useEffect(() => {
    const cleanup = connectWebSocket();
    return cleanup;
  }, [connectWebSocket]);

  // ============================================================================
  // NOTIFICATION SYSTEM
  // ============================================================================

  const addNotification = useCallback((notification: Omit<Notification, 'id' | 'timestamp'>) => {
    const id = `notif_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const newNotification: Notification = {
      ...notification,
      id,
      timestamp: new Date(),
    };
    
    setNotifications(prev => [...prev, newNotification]);
  }, []);

  const removeNotification = useCallback((id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  }, []);

  // ============================================================================
  // HEADER NOTIFICATIONS (mock data for demo)
  // ============================================================================

  const headerNotifications = [
    {
      id: '1',
      title: 'Experiment Completed',
      message: 'PCR Analysis #2847 finished successfully',
      type: 'success' as const,
      isRead: false,
      timestamp: new Date(Date.now() - 1000 * 60 * 5), // 5 minutes ago
    },
    {
      id: '2',
      title: 'Device Alert',
      message: 'Centrifuge C-12 requires maintenance',
      type: 'warning' as const,
      isRead: false,
      timestamp: new Date(Date.now() - 1000 * 60 * 30), // 30 minutes ago
    },
    {
      id: '3',
      title: 'System Update',
      message: 'SYNAPSE CORE v1.0.1 is available',
      type: 'info' as const,
      isRead: true,
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2), // 2 hours ago
    },
  ];

  // ============================================================================
  // USER PROFILE (mock data for demo)
  // ============================================================================

  const userProfile = {
    id: 'user_001',
    name: 'Dr. Sarah Chen',
    email: 's.chen@synapse.lab',
    role: 'Principal Researcher',
    department: 'Molecular Biology',
  };

  // ============================================================================
  // RENDER ACTIVE SECTION
  // ============================================================================

  const renderActiveSection = () => {
    switch (activeSection) {
      case 'admin':
        return <AdministrationNexus />;
      case 'research':
        return <ResearchNexus />;
      case 'simulation':
        return <SimulationCore />;
      case 'cloudlab':
        return <CloudLabOrchestrator />;
      case 'hardware':
        return <HardwareSynapse />;
      case 'autonomous':
        return <AutonomousOrchestrator />;
      default:
        return <AdministrationNexus />;
    }
  };

  // ============================================================================
  // RENDER
  // ============================================================================

  return (
    <div className="h-screen flex flex-col bg-[#0A0A0F] overflow-hidden">
      {/* Header */}
      <Header
        user={userProfile}
        notifications={headerNotifications}
        onSearchChange={(query) => console.log('Search:', query)}
        onNotificationClick={(notif) => console.log('Notification clicked:', notif)}
        onMarkAllRead={() => console.log('Mark all read')}
        onProfileClick={() => console.log('Profile clicked')}
        onSettingsClick={() => console.log('Settings clicked')}
        onLogout={() => console.log('Logout')}
      />

      {/* Main Layout */}
      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar Navigation */}
        <Navigation
          activeSection={activeSection as any}
          onSectionChange={(section) => setActiveSection(section as AppSection)}
          user={userProfile}
          collapsible={true}
          defaultCollapsed={sidebarCollapsed}
          onCollapsedChange={setSidebarCollapsed}
          onLogout={() => console.log('Logout')}
        />

        {/* Main Content Area */}
        <main className="flex-1 overflow-auto bg-[#0A0A0F]">
          {/* Section Header */}
          <div className="sticky top-0 z-20 bg-[#0A0A0F]/95 backdrop-blur-xl border-b border-white/10 px-6 py-4">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-bold text-white">
                  {NAV_CONFIG.find(n => n.id === activeSection)?.label}
                </h1>
                <p className="text-sm text-[#71717A] mt-0.5">
                  {NAV_CONFIG.find(n => n.id === activeSection)?.description}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <span className="px-3 py-1 rounded-full bg-[#00F0FF]/10 text-[#00F0FF] text-xs font-medium border border-[#00F0FF]/30">
                  {activeSection.toUpperCase()}
                </span>
              </div>
            </div>
          </div>

          {/* Section Content */}
          <div className="p-6">
            {renderActiveSection()}
          </div>
        </main>
      </div>

      {/* Footer */}
      <Footer wsStatus={wsStatus} activeSection={activeSection} />

      {/* Mobile Bottom Navigation */}
      <MobileBottomNav
        activeSection={activeSection as any}
        onSectionChange={(section) => setActiveSection(section as AppSection)}
      />

      {/* Global Notification Container */}
      <div className="fixed top-20 right-4 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none">
        {notifications.map((notification) => (
          <div key={notification.id} className="pointer-events-auto">
            <NotificationItem
              notification={notification}
              onClose={removeNotification}
            />
          </div>
        ))}
      </div>
    </div>
  );
};

// ============================================================================
// ANIMATION STYLES (injected for notification slide-in)
// ============================================================================

const styleSheet = document.createElement('style');
styleSheet.textContent = `
  @keyframes slide-in-right {
    from {
      transform: translateX(100%);
      opacity: 0;
    }
    to {
      transform: translateX(0);
      opacity: 1;
    }
  }
  
  .animate-slide-in-right {
    animation: slide-in-right 0.3s ease-out forwards;
  }
`;
document.head.appendChild(styleSheet);

export default App;
