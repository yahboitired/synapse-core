import { useState } from 'react';
import { Bell, Search, X, Check } from 'lucide-react';
import { useAppStore } from '@/store';
import { cn } from '@/utils/cn';
import { formatRelativeTime } from '@/utils/date';
import type { Alert } from '@/types';

export function Header() {
  const [showNotifications, setShowNotifications] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const { alerts, dismissAlert, dismissAllAlerts, searchQuery, setSearchQuery } = useAppStore();

  const unreadCount = alerts.filter((a) => !a.read).length;

  const getSeverityColor = (severity: Alert['severity']) => {
    switch (severity) {
      case 'error':
        return 'bg-red-50 border-red-200 text-red-700';
      case 'warning':
        return 'bg-amber-50 border-amber-200 text-amber-700';
      case 'success':
        return 'bg-green-50 border-green-200 text-green-700';
      default:
        return 'bg-blue-50 border-blue-200 text-blue-700';
    }
  };

  return (
    <header className="h-20 border-b border-cream-300 flex items-center justify-between px-8 bg-white/60 backdrop-blur-xl fixed top-0 left-0 right-0 z-50">
      <div className="flex items-center gap-5">
        <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-gold-light to-gold-dark flex items-center justify-center shadow-lg shadow-gold/20">
          <span className="text-2xl text-white font-serif">◈</span>
        </div>
        <div>
          <h1 className="text-2xl font-serif font-semibold text-charcoal-700 tracking-tight">
            SYNAPSE CORE
          </h1>
          <p className="text-xs text-charcoal-400 tracking-widest uppercase">
            Where Intelligence Meets Automation
          </p>
        </div>
      </div>

      <div className="flex items-center gap-5">
        {/* Search */}
        <div className="relative">
          {showSearch ? (
            <div className="flex items-center gap-2">
              <input
                type="text"
                placeholder="Search..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="input-premium w-64"
                autoFocus
              />
              <button
                onClick={() => {
                  setShowSearch(false);
                  setSearchQuery('');
                }}
                className="p-2 hover:bg-cream-100 rounded-lg transition-colors"
              >
                <X className="w-5 h-5 text-charcoal-400" />
              </button>
            </div>
          ) : (
            <button
              onClick={() => setShowSearch(true)}
              className="p-2.5 hover:bg-cream-100 rounded-full transition-colors text-charcoal-400"
            >
              <Search className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Connection Status */}
        <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-cream-100 border border-cream-300">
          <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
          <span className="text-sm text-charcoal-500">Connected</span>
        </div>

        {/* Notifications */}
        <div className="relative">
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="p-2.5 hover:bg-cream-100 rounded-full transition-colors text-charcoal-400 relative"
          >
            <Bell className="w-5 h-5" />
            {unreadCount > 0 && (
              <span className="absolute top-1 right-1 w-5 h-5 bg-gold text-white text-xs rounded-full flex items-center justify-center font-medium">
                {unreadCount}
              </span>
            )}
          </button>

          {showNotifications && (
            <div className="absolute right-0 top-full mt-3 w-96 premium-card p-4 z-50">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-serif font-semibold text-charcoal-700">Notifications</h3>
                {alerts.length > 0 && (
                  <button
                    onClick={dismissAllAlerts}
                    className="text-xs text-gold hover:text-gold-dark transition-colors"
                  >
                    Clear all
                  </button>
                )}
              </div>
              <div className="space-y-3 max-h-80 overflow-auto">
                {alerts.length === 0 ? (
                  <p className="text-sm text-charcoal-400 text-center py-4">No notifications</p>
                ) : (
                  alerts.map((alert) => (
                    <div
                      key={alert.id}
                      className={cn(
                        'p-3 rounded-xl border flex items-start gap-3',
                        getSeverityColor(alert.severity)
                      )}
                    >
                      <div className="flex-1">
                        <p className="text-sm font-medium">{alert.title}</p>
                        <p className="text-xs opacity-80 mt-1">{alert.message}</p>
                        <p className="text-xs opacity-60 mt-2">
                          {formatRelativeTime(alert.timestamp)}
                        </p>
                      </div>
                      <button
                        onClick={() => dismissAlert(alert.id)}
                        className="p-1 hover:bg-black/5 rounded transition-colors"
                      >
                        <Check className="w-4 h-4" />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* User Avatar */}
        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-gold-light to-gold-dark flex items-center justify-center text-sm font-medium text-white cursor-pointer shadow-md hover:shadow-lg transition-shadow">
          SC
        </div>
      </div>
    </header>
  );
}