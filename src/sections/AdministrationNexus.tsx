import { useState } from 'react';
import { Plus, Search, Filter, Edit2, Trash2, Settings, X } from 'lucide-react';
import { useAppStore } from '@/store';
import { StatCard } from '@/components/StatCard';
import { StatusDot } from '@/components/StatusDot';
import { Badge } from '@/components/Badge';
import { Modal } from '@/components/Modal';
import { ProgressBar } from '@/components/ProgressBar';
import { cn } from '@/utils/cn';
import { formatRelativeTime } from '@/utils/date';
import type { User } from '@/types';

export function AdministrationNexus() {
  const [showAddUserModal, setShowAddUserModal] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('all');

  const {
    users,
    systemStats,
    alerts,
    activities,
    addUser,
    updateUser,
    deleteUser,
    dismissAlert,
    addActivity,
  } = useAppStore();

  const [newUser, setNewUser] = useState({
    name: '',
    email: '',
    role: 'Researcher' as User['role'],
  });

  const filteredUsers = users.filter((user) => {
    const matchesSearch =
      user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRole = roleFilter === 'all' || user.role === roleFilter;
    return matchesSearch && matchesRole;
  });

  const handleAddUser = () => {
    if (newUser.name && newUser.email) {
      addUser({
        ...newUser,
        status: 'active',
        lastActive: new Date().toISOString(),
        avatar: newUser.name.split(' ').map((n) => n[0]).join('').toUpperCase(),
      });
      setNewUser({ name: '', email: '', role: 'Researcher' });
      setShowAddUserModal(false);
    }
  };

  const handleDeleteUser = (id: string) => {
    if (confirm('Are you sure you want to delete this user?')) {
      deleteUser(id);
    }
  };

  const getRoleBadgeVariant = (role: User['role']) => {
    switch (role) {
      case 'Admin':
        return 'gold';
      case 'Technician':
        return 'gold';
      default:
        return 'silver';
    }
  };

  return (
    <div className="space-y-8 fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-serif font-semibold text-charcoal-700 gold-accent pb-2">
            Administration Nexus
          </h2>
          <p className="text-charcoal-400 mt-3">
            User management, permissions, and system monitoring
          </p>
        </div>
        <div className="flex gap-3">
          <button className="btn-secondary-premium flex items-center gap-2">
            <Settings className="w-4 h-4" />
            Settings
          </button>
          <button
            onClick={() => setShowAddUserModal(true)}
            className="btn-premium flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            Add User
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-6">
        <StatCard
          title="CPU Usage"
          value={`${Math.round(systemStats.cpu)}%`}
          trend="2.4%"
          trendUp={false}
          icon="⚡"
        />
        <StatCard
          title="Memory"
          value={`${Math.round(systemStats.memory)}%`}
          trend="1.2%"
          trendUp={true}
          icon="💾"
        />
        <StatCard
          title="Active Users"
          value={systemStats.users.toString()}
          trend="3 new"
          trendUp={true}
          icon="👥"
        />
        <StatCard
          title="System Status"
          value="Healthy"
          trend="99.9% uptime"
          trendUp={true}
          icon="✓"
        />
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-3 gap-8">
        {/* User Management */}
        <div className="col-span-2">
          <div className="premium-card p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-serif font-semibold text-charcoal-700">
                User Management
              </h3>
              <div className="flex items-center gap-3">
                {/* Search */}
                <div className="relative">
                  <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-charcoal-400" />
                  <input
                    type="text"
                    placeholder="Search users..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="input-premium pl-10 w-48"
                  />
                </div>
                {/* Filter */}
                <select
                  value={roleFilter}
                  onChange={(e) => setRoleFilter(e.target.value)}
                  className="input-premium w-32"
                >
                  <option value="all">All Roles</option>
                  <option value="Admin">Admin</option>
                  <option value="Researcher">Researcher</option>
                  <option value="Technician">Technician</option>
                  <option value="Viewer">Viewer</option>
                </select>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full elegant-table">
                <thead>
                  <tr className="text-left text-sm">
                    <th className="pb-4 font-medium">User</th>
                    <th className="pb-4 font-medium">Role</th>
                    <th className="pb-4 font-medium">Status</th>
                    <th className="pb-4 font-medium">Last Active</th>
                    <th className="pb-4 font-medium text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="text-sm">
                  {filteredUsers.map((user) => (
                    <tr key={user.id} className="transition-colors">
                      <td className="py-4">
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-gold-light to-gold-dark flex items-center justify-center text-sm font-medium text-white">
                            {user.avatar}
                          </div>
                          <div>
                            <p className="text-charcoal-700 font-medium">{user.name}</p>
                            <p className="text-charcoal-400 text-xs">{user.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-4">
                        <Badge variant={getRoleBadgeVariant(user.role)}>{user.role}</Badge>
                      </td>
                      <td className="py-4">
                        <div className="flex items-center gap-2">
                          <StatusDot status={user.status} />
                          <span className="capitalize text-charcoal-600">{user.status}</span>
                        </div>
                      </td>
                      <td className="py-4 text-charcoal-400">
                        {formatRelativeTime(user.lastActive)}
                      </td>
                      <td className="py-4">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => setEditingUser(user)}
                            className="p-2 hover:bg-cream-100 rounded-lg transition-colors text-charcoal-400"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteUser(user.id)}
                            className="p-2 hover:bg-red-50 text-red-400 rounded-lg transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Alerts */}
          <div className="premium-card p-6">
            <h3 className="text-lg font-serif font-semibold text-charcoal-700 mb-4">
              System Alerts
            </h3>
            <div className="space-y-4">
              {alerts.length === 0 ? (
                <p className="text-sm text-charcoal-400 text-center py-4">No alerts</p>
              ) : (
                alerts.map((alert) => (
                  <div
                    key={alert.id}
                    className={cn(
                      'flex items-start gap-3 p-4 rounded-xl border',
                      alert.severity === 'warning' && 'bg-amber-50 border-amber-200',
                      alert.severity === 'success' && 'bg-green-50 border-green-200',
                      alert.severity === 'error' && 'bg-red-50 border-red-200',
                      alert.severity === 'info' && 'bg-blue-50 border-blue-200'
                    )}
                  >
                    <span
                      className={cn(
                        'text-lg',
                        alert.severity === 'warning' && 'text-amber-500',
                        alert.severity === 'success' && 'text-green-500',
                        alert.severity === 'error' && 'text-red-500',
                        alert.severity === 'info' && 'text-blue-500'
                      )}
                    >
                      {alert.severity === 'warning' && '⚠️'}
                      {alert.severity === 'success' && '✓'}
                      {alert.severity === 'error' && '✕'}
                      {alert.severity === 'info' && 'ℹ️'}
                    </span>
                    <div className="flex-1">
                      <p
                        className={cn(
                          'text-sm font-medium',
                          alert.severity === 'warning' && 'text-amber-800',
                          alert.severity === 'success' && 'text-green-800',
                          alert.severity === 'error' && 'text-red-800',
                          alert.severity === 'info' && 'text-blue-800'
                        )}
                      >
                        {alert.title}
                      </p>
                      <p
                        className={cn(
                          'text-xs mt-1',
                          alert.severity === 'warning' && 'text-amber-600',
                          alert.severity === 'success' && 'text-green-600',
                          alert.severity === 'error' && 'text-red-600',
                          alert.severity === 'info' && 'text-blue-600'
                        )}
                      >
                        {alert.message}
                      </p>
                    </div>
                    <button
                      onClick={() => dismissAlert(alert.id)}
                      className="p-1 hover:bg-black/5 rounded transition-colors"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Recent Activity */}
          <div className="premium-card p-6">
            <h3 className="text-lg font-serif font-semibold text-charcoal-700 mb-4">
              Recent Activity
            </h3>
            <div className="space-y-4">
              {activities.slice(0, 5).map((activity) => (
                <div
                  key={activity.id}
                  className="flex items-center justify-between py-3 border-b border-cream-200 last:border-0"
                >
                  <div>
                    <p className="text-sm text-charcoal-700 font-medium">{activity.action}</p>
                    <p className="text-xs text-charcoal-400">{activity.user}</p>
                  </div>
                  <span className="text-xs text-charcoal-400">
                    {formatRelativeTime(activity.timestamp)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Add User Modal */}
      <Modal
        isOpen={showAddUserModal}
        onClose={() => setShowAddUserModal(false)}
        title="Add New User"
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-charcoal-600 mb-2">
              Full Name
            </label>
            <input
              type="text"
              value={newUser.name}
              onChange={(e) => setNewUser({ ...newUser, name: e.target.value })}
              className="input-premium w-full"
              placeholder="Enter full name"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-charcoal-600 mb-2">
              Email
            </label>
            <input
              type="email"
              value={newUser.email}
              onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
              className="input-premium w-full"
              placeholder="Enter email address"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-charcoal-600 mb-2">
              Role
            </label>
            <select
              value={newUser.role}
              onChange={(e) => setNewUser({ ...newUser, role: e.target.value as User['role'] })}
              className="input-premium w-full"
            >
              <option value="Admin">Admin</option>
              <option value="Researcher">Researcher</option>
              <option value="Technician">Technician</option>
              <option value="Viewer">Viewer</option>
            </select>
          </div>
          <div className="flex gap-3 pt-4">
            <button
              onClick={() => setShowAddUserModal(false)}
              className="btn-secondary-premium flex-1"
            >
              Cancel
            </button>
            <button onClick={handleAddUser} className="btn-premium flex-1">
              Add User
            </button>
          </div>
        </div>
      </Modal>

      {/* Edit User Modal */}
      <Modal
        isOpen={!!editingUser}
        onClose={() => setEditingUser(null)}
        title="Edit User"
      >
        {editingUser && (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-charcoal-600 mb-2">
                Full Name
              </label>
              <input
                type="text"
                value={editingUser.name}
                onChange={(e) =>
                  setEditingUser({ ...editingUser, name: e.target.value })
                }
                className="input-premium w-full"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-charcoal-600 mb-2">
                Email
              </label>
              <input
                type="email"
                value={editingUser.email}
                onChange={(e) =>
                  setEditingUser({ ...editingUser, email: e.target.value })
                }
                className="input-premium w-full"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-charcoal-600 mb-2">
                Role
              </label>
              <select
                value={editingUser.role}
                onChange={(e) =>
                  setEditingUser({
                    ...editingUser,
                    role: e.target.value as User['role'],
                  })
                }
                className="input-premium w-full"
              >
                <option value="Admin">Admin</option>
                <option value="Researcher">Researcher</option>
                <option value="Technician">Technician</option>
                <option value="Viewer">Viewer</option>
              </select>
            </div>
            <div className="flex gap-3 pt-4">
              <button
                onClick={() => setEditingUser(null)}
                className="btn-secondary-premium flex-1"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  updateUser(editingUser.id, editingUser);
                  setEditingUser(null);
                }}
                className="btn-premium flex-1"
              >
                Save Changes
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}