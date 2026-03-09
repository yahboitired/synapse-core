/**
 * SYNAPSE CORE - Navigation Component
 * Scientific Research Laboratory Management Platform
 */

import React, { useState } from 'react';
import {
  LayoutDashboard,
  FlaskConical,
  Cpu,
  Workflow,
  TestTube,
  BarChart3,
  Settings,
  ChevronLeft,
  ChevronRight,
  Menu,
  X,
  LogOut,
} from 'lucide-react';
import { classNames } from './utils';
import { APP_NAME, APP_TAGLINE } from './constants';

// ============================================================================
// TYPES
// ============================================================================

export type NavSection = 
  | 'dashboard' 
  | 'experiments' 
  | 'devices' 
  | 'workflows' 
  | 'samples' 
  | 'analytics' 
  | 'settings';

export interface NavigationProps {
  /** Currently active section */
  activeSection: NavSection;
  /** Callback when section changes */
  onSectionChange: (section: NavSection) => void;
  /** User info for display */
  user?: {
    name: string;
    role: string;
    avatar?: string;
  };
  /** Notification counts per section */
  notificationCounts?: Partial<Record<NavSection, number>>;
  /** Whether sidebar is collapsible */
  collapsible?: boolean;
  /** Initial collapsed state */
  defaultCollapsed?: boolean;
  /** Callback when collapse state changes */
  onCollapsedChange?: (collapsed: boolean) => void;
  /** Logout callback */
  onLogout?: () => void;
}

// ============================================================================
// NAVIGATION ITEMS CONFIGURATION
// ============================================================================

interface NavItemConfig {
  id: NavSection;
  label: string;
  icon: React.ElementType;
  href: string;
}

const NAV_ITEMS: NavItemConfig[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, href: '/dashboard' },
  { id: 'experiments', label: 'Experiments', icon: FlaskConical, href: '/experiments' },
  { id: 'devices', label: 'Devices', icon: Cpu, href: '/devices' },
  { id: 'workflows', label: 'Workflows', icon: Workflow, href: '/workflows' },
  { id: 'samples', label: 'Samples', icon: TestTube, href: '/samples' },
  { id: 'analytics', label: 'Analytics', icon: BarChart3, href: '/analytics' },
  { id: 'settings', label: 'Settings', icon: Settings, href: '/settings' },
];

// ============================================================================
// COMPONENT
// ============================================================================

export const Navigation: React.FC<NavigationProps> = ({
  activeSection,
  onSectionChange,
  user,
  notificationCounts = {},
  collapsible = true,
  defaultCollapsed = false,
  onCollapsedChange,
  onLogout,
}) => {
  const [isCollapsed, setIsCollapsed] = useState(defaultCollapsed);
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  const handleToggleCollapse = () => {
    const newState = !isCollapsed;
    setIsCollapsed(newState);
    onCollapsedChange?.(newState);
  };

  const handleNavClick = (section: NavSection) => {
    onSectionChange(section);
    setIsMobileOpen(false);
  };

  return (
    <>
      {/* Mobile Menu Button */}
      <button
        onClick={() => setIsMobileOpen(!isMobileOpen)}
        className="lg:hidden fixed top-4 left-4 z-50 p-2 rounded-lg bg-[#12121A] border border-white/10 text-white hover:bg-white/5 transition-colors"
        aria-label="Toggle menu"
      >
        {isMobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
      </button>

      {/* Mobile Overlay */}
      {isMobileOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-black/50 z-40 backdrop-blur-sm"
          onClick={() => setIsMobileOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={classNames(
          'fixed lg:static inset-y-0 left-0 z-40',
          'bg-[#12121A]/95 backdrop-blur-xl',
          'border-r border-white/10',
          'flex flex-col',
          'transition-all duration-300 ease-[cubic-bezier(0.4,0,0.2,1)]',
          // Mobile styles
          isMobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0',
          // Collapsed state
          isCollapsed ? 'w-20' : 'w-64'
        )}
      >
        {/* Logo Section */}
        <div className={classNames(
          'flex items-center gap-3 p-4 border-b border-white/10',
          isCollapsed && 'justify-center'
        )}>
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#00F0FF] to-[#8B5CF6] flex items-center justify-center flex-shrink-0">
            <span className="text-[#0A0A0F] font-bold text-lg">S</span>
          </div>
          {!isCollapsed && (
            <div className="overflow-hidden">
              <h1 className="font-bold text-white text-lg leading-tight whitespace-nowrap">
                {APP_NAME}
              </h1>
              <p className="text-xs text-[#71717A] whitespace-nowrap">
                {APP_TAGLINE}
              </p>
            </div>
          )}
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 overflow-y-auto py-4 px-3">
          <ul className="space-y-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeSection === item.id;
              const notificationCount = notificationCounts[item.id];

              return (
                <li key={item.id}>
                  <button
                    onClick={() => handleNavClick(item.id)}
                    className={classNames(
                      'w-full flex items-center gap-3 px-3 py-2.5 rounded-lg',
                      'transition-all duration-200',
                      'group relative',
                      isActive
                        ? 'bg-gradient-to-r from-[#00F0FF]/20 to-[#8B5CF6]/20 text-white'
                        : 'text-[#A1A1AA] hover:bg-white/5 hover:text-white',
                      isCollapsed && 'justify-center'
                    )}
                  >
                    {/* Icon */}
                    <Icon className={classNames(
                      'w-5 h-5 flex-shrink-0 transition-colors',
                      isActive && 'text-[#00F0FF]'
                    )} />

                    {/* Label */}
                    {!isCollapsed && (
                      <span className="font-medium whitespace-nowrap">{item.label}</span>
                    )}

                    {/* Active Indicator */}
                    {isActive && (
                      <div className={classNames(
                        'absolute right-2 w-1.5 h-1.5 rounded-full bg-[#00F0FF]',
                        isCollapsed && 'right-auto'
                      )} />
                    )}

                    {/* Notification Badge */}
                    {notificationCount && notificationCount > 0 && !isCollapsed && (
                      <span className={classNames(
                        'ml-auto min-w-[1.25rem] h-5 px-1.5',
                        'flex items-center justify-center',
                        'text-xs font-semibold rounded-full',
                        'bg-[#EF4444] text-white'
                      )}>
                        {notificationCount > 99 ? '99+' : notificationCount}
                      </span>
                    )}

                    {/* Collapsed notification dot */}
                    {notificationCount && notificationCount > 0 && isCollapsed && (
                      <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 bg-[#EF4444] rounded-full border-2 border-[#12121A]" />
                    )}

                    {/* Tooltip for collapsed state */}
                    {isCollapsed && (
                      <div className="absolute left-full ml-2 px-2 py-1 bg-[#1A1A24] border border-white/10 rounded text-sm text-white whitespace-nowrap opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-50">
                        {item.label}
                      </div>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* User Section */}
        {user && (
          <div className={classNames(
            'p-4 border-t border-white/10',
            isCollapsed && 'flex justify-center'
          )}>
            <div className={classNames(
              'flex items-center gap-3',
              isCollapsed && 'flex-col'
            )}>
              {/* Avatar */}
              <div className={classNames(
                'rounded-full bg-gradient-to-br from-[#00F0FF] to-[#8B5CF6] flex items-center justify-center text-[#0A0A0F] font-semibold flex-shrink-0',
                isCollapsed ? 'w-10 h-10 text-sm' : 'w-10 h-10'
              )}>
                {user.avatar ? (
                  <img
                    src={user.avatar}
                    alt={user.name}
                    className="w-full h-full rounded-full object-cover"
                  />
                ) : (
                  user.name.charAt(0).toUpperCase()
                )}
              </div>

              {/* User Info */}
              {!isCollapsed && (
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-white truncate">{user.name}</p>
                  <p className="text-xs text-[#71717A] truncate">{user.role}</p>
                </div>
              )}

              {/* Logout Button */}
              {onLogout && (
                <button
                  onClick={onLogout}
                  className={classNames(
                    'p-2 rounded-lg text-[#71717A] hover:text-[#EF4444] hover:bg-[#EF4444]/10 transition-colors',
                    isCollapsed && 'mt-2'
                  )}
                  title="Logout"
                >
                  <LogOut className="w-5 h-5" />
                </button>
              )}
            </div>
          </div>
        )}

        {/* Collapse Toggle */}
        {collapsible && (
          <button
            onClick={handleToggleCollapse}
            className={classNames(
              'hidden lg:flex items-center justify-center',
              'p-2 mx-4 mb-4 rounded-lg',
              'text-[#71717A] hover:text-white hover:bg-white/5',
              'transition-colors',
              isCollapsed && 'mx-auto'
            )}
            title={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {isCollapsed ? (
              <ChevronRight className="w-5 h-5" />
            ) : (
              <div className="flex items-center gap-2">
                <ChevronLeft className="w-5 h-5" />
                <span className="text-sm">Collapse</span>
              </div>
            )}
          </button>
        )}
      </aside>
    </>
  );
};

// ============================================================================
// MOBILE BOTTOM NAVIGATION
// ============================================================================

export interface MobileBottomNavProps {
  /** Currently active section */
  activeSection: NavSection;
  /** Callback when section changes */
  onSectionChange: (section: NavSection) => void;
  /** Notification counts per section */
  notificationCounts?: Partial<Record<NavSection, number>>;
}

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  activeSection,
  onSectionChange,
  notificationCounts = {},
}) => {
  // Show only first 5 items on mobile
  const mobileItems = NAV_ITEMS.slice(0, 5);

  return (
    <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-50 bg-[#12121A]/95 backdrop-blur-xl border-t border-white/10 safe-area-pb">
      <ul className="flex items-center justify-around">
        {mobileItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeSection === item.id;
          const notificationCount = notificationCounts[item.id];

          return (
            <li key={item.id} className="flex-1">
              <button
                onClick={() => onSectionChange(item.id)}
                className={classNames(
                  'w-full flex flex-col items-center py-2 px-1',
                  'transition-colors duration-200',
                  isActive
                    ? 'text-[#00F0FF]'
                    : 'text-[#71717A] hover:text-[#A1A1AA]'
                )}
              >
                <div className="relative">
                  <Icon className="w-5 h-5" />
                  {notificationCount && notificationCount > 0 && (
                    <span className="absolute -top-1 -right-1 w-4 h-4 flex items-center justify-center text-[10px] font-semibold rounded-full bg-[#EF4444] text-white">
                      {notificationCount > 9 ? '9+' : notificationCount}
                    </span>
                  )}
                </div>
                <span className="text-[10px] mt-0.5">{item.label}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
};

// ============================================================================
// BREADCRUMB NAVIGATION
// ============================================================================

export interface BreadcrumbItem {
  label: string;
  href?: string;
  onClick?: () => void;
}

export interface BreadcrumbProps {
  items: BreadcrumbItem[];
  className?: string;
}

export const Breadcrumb: React.FC<BreadcrumbProps> = ({ items, className }) => {
  return (
    <nav className={classNames('flex items-center gap-2 text-sm', className)}>
      {items.map((item, index) => {
        const isLast = index === items.length - 1;

        return (
          <React.Fragment key={index}>
            {index > 0 && (
              <span className="text-[#71717A]">/</span>
            )}
            {isLast ? (
              <span className="text-white font-medium">{item.label}</span>
            ) : item.href ? (
              <a
                href={item.href}
                className="text-[#A1A1AA] hover:text-[#00F0FF] transition-colors"
              >
                {item.label}
              </a>
            ) : item.onClick ? (
              <button
                onClick={item.onClick}
                className="text-[#A1A1AA] hover:text-[#00F0FF] transition-colors"
              >
                {item.label}
              </button>
            ) : (
              <span className="text-[#A1A1AA]">{item.label}</span>
            )}
          </React.Fragment>
        );
      })}
    </nav>
  );
};

export default Navigation;
