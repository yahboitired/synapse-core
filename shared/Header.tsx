/**
 * SYNAPSE CORE - Header Component
 * Scientific Research Laboratory Management Platform
 */

import React, { useState, useRef, useEffect } from 'react';
import {
  Search,
  Bell,
  ChevronDown,
  User,
  Settings,
  LogOut,
  Check,
  X,
  Moon,
  Sun,
  HelpCircle,
} from 'lucide-react';
import { classNames } from './utils';
import { formatRelativeTime } from './utils';
import { APP_NAME } from './constants';

// ============================================================================
// TYPES
// ============================================================================

export interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  isRead: boolean;
  timestamp: Date;
  link?: string;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: string;
  avatar?: string;
  department?: string;
}

export interface HeaderProps {
  /** User profile info */
  user: UserProfile;
  /** Notifications list */
  notifications?: Notification[];
  /** Search query value */
  searchQuery?: string;
  /** Search placeholder */
  searchPlaceholder?: string;
  /** Callback when search query changes */
  onSearchChange?: (query: string) => void;
  /** Callback when search is submitted */
  onSearchSubmit?: (query: string) => void;
  /** Callback when notification is clicked */
  onNotificationClick?: (notification: Notification) => void;
  /** Callback when all notifications are marked as read */
  onMarkAllRead?: () => void;
  /** Callback when user clicks profile */
  onProfileClick?: () => void;
  /** Callback when user clicks settings */
  onSettingsClick?: () => void;
  /** Callback when user logs out */
  onLogout?: () => void;
  /** Callback when theme is toggled */
  onThemeToggle?: () => void;
  /** Current theme */
  theme?: 'dark' | 'light';
  /** Additional CSS classes */
  className?: string;
}

// ============================================================================
// NOTIFICATION TYPE CONFIG
// ============================================================================

const notificationTypeConfig = {
  info: {
    icon: 'ℹ️',
    bgColor: 'bg-[#00F0FF]/10',
    borderColor: 'border-[#00F0FF]/30',
    iconColor: 'text-[#00F0FF]',
  },
  success: {
    icon: '✓',
    bgColor: 'bg-[#10B981]/10',
    borderColor: 'border-[#10B981]/30',
    iconColor: 'text-[#10B981]',
  },
  warning: {
    icon: '⚠',
    bgColor: 'bg-[#F59E0B]/10',
    borderColor: 'border-[#F59E0B]/30',
    iconColor: 'text-[#F59E0B]',
  },
  error: {
    icon: '✕',
    bgColor: 'bg-[#EF4444]/10',
    borderColor: 'border-[#EF4444]/30',
    iconColor: 'text-[#EF4444]',
  },
};

// ============================================================================
// COMPONENT
// ============================================================================

export const Header: React.FC<HeaderProps> = ({
  user,
  notifications = [],
  searchQuery = '',
  searchPlaceholder = 'Search experiments, devices, samples...',
  onSearchChange,
  onSearchSubmit,
  onNotificationClick,
  onMarkAllRead,
  onProfileClick,
  onSettingsClick,
  onLogout,
  onThemeToggle,
  theme = 'dark',
  className,
}) => {
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [localSearchQuery, setLocalSearchQuery] = useState(searchQuery);

  const notificationsRef = useRef<HTMLDivElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        notificationsRef.current &&
        !notificationsRef.current.contains(event.target as Node)
      ) {
        setIsNotificationsOpen(false);
      }
      if (
        userMenuRef.current &&
        !userMenuRef.current.contains(event.target as Node)
      ) {
        setIsUserMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setLocalSearchQuery(value);
    onSearchChange?.(value);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearchSubmit?.(localSearchQuery);
  };

  const handleNotificationClick = (notification: Notification) => {
    onNotificationClick?.(notification);
    setIsNotificationsOpen(false);
  };

  return (
    <header
      className={classNames(
        'sticky top-0 z-30',
        'bg-[#0A0A0F]/80 backdrop-blur-xl',
        'border-b border-white/10',
        className
      )}
    >
      <div className="flex items-center justify-between h-16 px-4 lg:px-6">
        {/* Left: Logo (mobile only) & Search */}
        <div className="flex items-center gap-4 flex-1">
          {/* Mobile Logo */}
          <div className="lg:hidden flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#00F0FF] to-[#8B5CF6] flex items-center justify-center">
              <span className="text-[#0A0A0F] font-bold">S</span>
            </div>
            <span className="font-semibold text-white">{APP_NAME}</span>
          </div>

          {/* Search Bar */}
          <form
            onSubmit={handleSearchSubmit}
            className={classNames(
              'hidden sm:flex items-center flex-1 max-w-md',
              'bg-[#1A1A24] rounded-lg border transition-all duration-200',
              isSearchFocused
                ? 'border-[#00F0FF] ring-2 ring-[#00F0FF]/20'
                : 'border-white/10 hover:border-white/20'
            )}
          >
            <Search className="w-5 h-5 text-[#71717A] ml-3" />
            <input
              type="text"
              value={localSearchQuery}
              onChange={handleSearchChange}
              onFocus={() => setIsSearchFocused(true)}
              onBlur={() => setIsSearchFocused(false)}
              placeholder={searchPlaceholder}
              className="flex-1 bg-transparent border-none px-3 py-2 text-sm text-white placeholder-[#71717A] focus:outline-none"
            />
            {localSearchQuery && (
              <button
                type="button"
                onClick={() => {
                  setLocalSearchQuery('');
                  onSearchChange?.('');
                }}
                className="p-1 mr-2 text-[#71717A] hover:text-white transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </form>
        </div>

        {/* Right: Actions */}
        <div className="flex items-center gap-2">
          {/* Mobile Search Button */}
          <button className="sm:hidden p-2 rounded-lg text-[#71717A] hover:text-white hover:bg-white/5 transition-colors">
            <Search className="w-5 h-5" />
          </button>

          {/* Theme Toggle */}
          {onThemeToggle && (
            <button
              onClick={onThemeToggle}
              className="hidden sm:flex p-2 rounded-lg text-[#71717A] hover:text-white hover:bg-white/5 transition-colors"
              title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              {theme === 'dark' ? (
                <Sun className="w-5 h-5" />
              ) : (
                <Moon className="w-5 h-5" />
              )}
            </button>
          )}

          {/* Help Button */}
          <button
            className="hidden sm:flex p-2 rounded-lg text-[#71717A] hover:text-white hover:bg-white/5 transition-colors"
            title="Help"
          >
            <HelpCircle className="w-5 h-5" />
          </button>

          {/* Notifications */}
          <div ref={notificationsRef} className="relative">
            <button
              onClick={() => setIsNotificationsOpen(!isNotificationsOpen)}
              className={classNames(
                'relative p-2 rounded-lg transition-colors',
                isNotificationsOpen
                  ? 'bg-white/10 text-white'
                  : 'text-[#71717A] hover:text-white hover:bg-white/5'
              )}
              title="Notifications"
            >
              <Bell className="w-5 h-5" />
              {unreadCount > 0 && (
                <span className="absolute top-1 right-1 w-4 h-4 flex items-center justify-center text-[10px] font-semibold rounded-full bg-[#EF4444] text-white animate-pulse">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </button>

            {/* Notifications Dropdown */}
            {isNotificationsOpen && (
              <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-[#1A1A24] border border-white/10 rounded-xl shadow-xl overflow-hidden z-50">
                {/* Header */}
                <div className="flex items-center justify-between px-4 py-3 border-b border-white/10">
                  <h3 className="font-semibold text-white">Notifications</h3>
                  {unreadCount > 0 && (
                    <button
                      onClick={onMarkAllRead}
                      className="text-xs text-[#00F0FF] hover:text-[#00F0FF]/80 transition-colors"
                    >
                      Mark all read
                    </button>
                  )}
                </div>

                {/* Notification List */}
                <div className="max-h-80 overflow-y-auto">
                  {notifications.length === 0 ? (
                    <div className="px-4 py-8 text-center">
                      <Bell className="w-10 h-10 text-[#71717A] mx-auto mb-3" />
                      <p className="text-[#A1A1AA] text-sm">No notifications</p>
                    </div>
                  ) : (
                    notifications.map((notification) => {
                      const config = notificationTypeConfig[notification.type];

                      return (
                        <button
                          key={notification.id}
                          onClick={() => handleNotificationClick(notification)}
                          className={classNames(
                            'w-full flex items-start gap-3 px-4 py-3 text-left',
                            'border-b border-white/5 last:border-b-0',
                            'hover:bg-white/5 transition-colors',
                            !notification.isRead && 'bg-white/[0.02]'
                          )}
                        >
                          {/* Icon */}
                          <div
                            className={classNames(
                              'flex-shrink-0 w-8 h-8 rounded-lg flex items-center justify-center',
                              config.bgColor,
                              config.borderColor
                            )}
                          >
                            <span className={config.iconColor}>{config.icon}</span>
                          </div>

                          {/* Content */}
                          <div className="flex-1 min-w-0">
                            <p className={classNames(
                              'text-sm truncate',
                              notification.isRead ? 'text-[#A1A1AA]' : 'text-white font-medium'
                            )}>
                              {notification.title}
                            </p>
                            <p className="text-xs text-[#71717A] mt-0.5 line-clamp-2">
                              {notification.message}
                            </p>
                            <p className="text-xs text-[#71717A] mt-1">
                              {formatRelativeTime(notification.timestamp)}
                            </p>
                          </div>

                          {/* Unread Indicator */}
                          {!notification.isRead && (
                            <span className="flex-shrink-0 w-2 h-2 rounded-full bg-[#00F0FF] mt-1" />
                          )}
                        </button>
                      );
                    })
                  )}
                </div>

                {/* Footer */}
                <div className="px-4 py-2 border-t border-white/10 bg-[#12121A]">
                  <button className="w-full text-center text-sm text-[#00F0FF] hover:text-[#00F0FF]/80 transition-colors">
                    View all notifications
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* User Menu */}
          <div ref={userMenuRef} className="relative">
            <button
              onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
              className={classNames(
                'flex items-center gap-2 p-1.5 pr-3 rounded-lg transition-colors',
                isUserMenuOpen
                  ? 'bg-white/10'
                  : 'hover:bg-white/5'
              )}
            >
              {/* Avatar */}
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#00F0FF] to-[#8B5CF6] flex items-center justify-center text-[#0A0A0F] font-semibold text-sm">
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

              {/* User Info (hidden on small screens) */}
              <div className="hidden md:block text-left">
                <p className="text-sm font-medium text-white">{user.name}</p>
                <p className="text-xs text-[#71717A]">{user.role}</p>
              </div>

              <ChevronDown className={classNames(
                'w-4 h-4 text-[#71717A] transition-transform',
                isUserMenuOpen && 'rotate-180'
              )} />
            </button>

            {/* User Menu Dropdown */}
            {isUserMenuOpen && (
              <div className="absolute right-0 mt-2 w-56 bg-[#1A1A24] border border-white/10 rounded-xl shadow-xl overflow-hidden z-50">
                {/* User Info */}
                <div className="px-4 py-3 border-b border-white/10">
                  <p className="font-medium text-white">{user.name}</p>
                  <p className="text-sm text-[#71717A]">{user.email}</p>
                  {user.department && (
                    <p className="text-xs text-[#71717A] mt-1">{user.department}</p>
                  )}
                </div>

                {/* Menu Items */}
                <div className="py-1">
                  {onProfileClick && (
                    <button
                      onClick={() => {
                        onProfileClick();
                        setIsUserMenuOpen(false);
                      }}
                      className="w-full flex items-center gap-3 px-4 py-2 text-sm text-[#A1A1AA] hover:bg-white/5 hover:text-white transition-colors text-left"
                    >
                      <User className="w-4 h-4" />
                      Profile
                    </button>
                  )}

                  {onSettingsClick && (
                    <button
                      onClick={() => {
                        onSettingsClick();
                        setIsUserMenuOpen(false);
                      }}
                      className="w-full flex items-center gap-3 px-4 py-2 text-sm text-[#A1A1AA] hover:bg-white/5 hover:text-white transition-colors text-left"
                    >
                      <Settings className="w-4 h-4" />
                      Settings
                    </button>
                  )}

                  <div className="border-t border-white/10 my-1" />

                  {onLogout && (
                    <button
                      onClick={() => {
                        onLogout();
                        setIsUserMenuOpen(false);
                      }}
                      className="w-full flex items-center gap-3 px-4 py-2 text-sm text-[#EF4444] hover:bg-[#EF4444]/10 transition-colors text-left"
                    >
                      <LogOut className="w-4 h-4" />
                      Logout
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
