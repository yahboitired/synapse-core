/**
 * SYNAPSE CORE - Notification Agent
 * Handles alerts and notifications: send notifications, manage preferences
 * Simulates email/push notifications and alert escalation
 */

const EventEmitter = require('events');
const { v4: uuidv4 } = require('uuid');

class NotificationAgent extends EventEmitter {
  constructor(options = {}) {
    super();
    this.name = 'NotificationAgent';
    this.status = 'idle';
    this.updateInterval = options.updateInterval || 5000;
    this.intervalId = null;
    this.notifications = [];
    this.userPreferences = new Map();
    this.alertRules = [];
    this.escalationLevels = {
      low: { next: 'medium', delay: 300000 },      // 5 minutes
      medium: { next: 'high', delay: 600000 },     // 10 minutes
      high: { next: 'critical', delay: 900000 },   // 15 minutes
      critical: { next: null, delay: 0 }
    };
    this.pendingEscalations = new Map();
    
    // Bind methods
    this.initialize = this.initialize.bind(this);
    this.start = this.start.bind(this);
    this.stop = this.stop.bind(this);
    this.processNotifications = this.processNotifications.bind(this);
    this.sendNotification = this.sendNotification.bind(this);
    this.createAlert = this.createAlert.bind(this);
    this.escalateAlert = this.escalateAlert.bind(this);
    this.resolveAlert = this.resolveAlert.bind(this);
    this.setUserPreferences = this.setUserPreferences.bind(this);
    this.simulateEmail = this.simulateEmail.bind(this);
    this.simulatePush = this.simulatePush.bind(this);
    this.logAction = this.logAction.bind(this);
  }

  async initialize() {
    this.logAction('info', 'Initializing Notification Agent...');
    
    // Load default alert rules
    this.alertRules = [
      {
        id: 'rule-001',
        name: 'Device Offline Alert',
        condition: { type: 'device', status: 'offline' },
        severity: 'high',
        channels: ['email', 'push'],
        recipients: ['lab_manager', 'device_owner']
      },
      {
        id: 'rule-002',
        name: 'Experiment Failed Alert',
        condition: { type: 'experiment', status: 'failed' },
        severity: 'critical',
        channels: ['email', 'push'],
        recipients: ['researcher', 'pi']
      },
      {
        id: 'rule-003',
        name: 'Workflow Step Failed',
        condition: { type: 'workflow', status: 'failed' },
        severity: 'medium',
        channels: ['push'],
        recipients: ['researcher']
      },
      {
        id: 'rule-004',
        name: 'Device Maintenance Due',
        condition: { type: 'device', maintenance: 'overdue' },
        severity: 'medium',
        channels: ['email'],
        recipients: ['lab_manager']
      },
      {
        id: 'rule-005',
        name: 'Experiment Completed',
        condition: { type: 'experiment', status: 'completed' },
        severity: 'low',
        channels: ['push'],
        recipients: ['researcher']
      }
    ];
    
    this.status = 'ready';
    this.emit('initialized', { agent: this.name, status: this.status });
    this.logAction('info', 'Notification Agent initialized successfully');
    return this;
  }

  start() {
    if (this.intervalId) {
      this.logAction('warn', 'Notification Agent already running');
      return;
    }
    
    this.status = 'running';
    this.logAction('info', 'Notification Agent started');
    this.emit('started', { agent: this.name, timestamp: new Date().toISOString() });
    
    // Start the main processing loop
    this.intervalId = setInterval(() => {
      this.processNotifications();
    }, this.updateInterval);
    
    // Process immediately on start
    this.processNotifications();
  }

  stop() {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
    this.status = 'stopped';
    this.logAction('info', 'Notification Agent stopped');
    this.emit('stopped', { agent: this.name, timestamp: new Date().toISOString() });
  }

  async processNotifications() {
    // Process pending escalations
    const now = Date.now();
    for (const [alertId, escalation] of this.pendingEscalations) {
      if (now >= escalation.nextEscalationTime) {
        await this.escalateAlert(alertId);
        this.pendingEscalations.delete(alertId);
      }
    }
    
    // Clean up old notifications (keep last 1000)
    if (this.notifications.length > 1000) {
      this.notifications = this.notifications.slice(-1000);
    }
  }

  async sendNotification(notification) {
    const newNotification = {
      id: `notif-${uuidv4().split('-')[0]}`,
      type: notification.type || 'info',
      severity: notification.severity || 'low',
      title: notification.title,
      message: notification.message,
      source: notification.source || 'system',
      sourceId: notification.sourceId,
      recipients: notification.recipients || [],
      channels: notification.channels || ['push'],
      status: 'pending',
      createdAt: new Date().toISOString(),
      sentAt: null,
      readAt: null,
      read: false,
      metadata: notification.metadata || {}
    };
    
    this.notifications.push(newNotification);
    
    // Send through appropriate channels
    for (const channel of newNotification.channels) {
      try {
        switch (channel) {
          case 'email':
            await this.simulateEmail(newNotification);
            break;
          case 'push':
            await this.simulatePush(newNotification);
            break;
          case 'sms':
            await this.simulateSMS(newNotification);
            break;
          case 'webhook':
            await this.simulateWebhook(newNotification);
            break;
        }
      } catch (error) {
        this.logAction('error', `Failed to send ${channel} notification: ${error.message}`);
      }
    }
    
    newNotification.status = 'sent';
    newNotification.sentAt = new Date().toISOString();
    
    // Setup escalation for critical/high alerts
    if (newNotification.severity === 'high' || newNotification.severity === 'critical') {
      this.pendingEscalations.set(newNotification.id, {
        alertId: newNotification.id,
        currentLevel: newNotification.severity,
        nextEscalationTime: now + this.escalationLevels[newNotification.severity].delay,
        escalationCount: 0
      });
    }
    
    this.logAction('info', `Sent notification: ${newNotification.id} (${newNotification.severity})`);
    this.emit('notificationSent', {
      notificationId: newNotification.id,
      type: newNotification.type,
      severity: newNotification.severity,
      recipients: newNotification.recipients.length
    });
    
    return newNotification;
  }

  async createAlert(alertData) {
    const alert = {
      id: `alert-${uuidv4().split('-')[0]}`,
      type: alertData.type,
      severity: alertData.severity || 'medium',
      title: alertData.title,
      message: alertData.message,
      source: alertData.source,
      sourceId: alertData.sourceId,
      status: 'active',
      createdAt: new Date().toISOString(),
      acknowledgedAt: null,
      acknowledgedBy: null,
      resolvedAt: null,
      escalationLevel: alertData.severity || 'medium',
      metadata: alertData.metadata || {}
    };
    
    this.notifications.push(alert);
    
    // Send immediate notification
    await this.sendNotification({
      type: 'alert',
      severity: alert.severity,
      title: alert.title,
      message: alert.message,
      source: alert.source,
      sourceId: alert.sourceId,
      recipients: alertData.recipients || ['all'],
      channels: this.getChannelsForSeverity(alert.severity)
    });
    
    this.logAction('info', `Created alert: ${alert.id} (${alert.severity})`);
    this.emit('alertCreated', {
      alertId: alert.id,
      type: alert.type,
      severity: alert.severity,
      source: alert.source
    });
    
    return alert;
  }

  async escalateAlert(alertId) {
    const alert = this.notifications.find(n => n.id === alertId && n.type === 'alert');
    if (!alert || alert.status !== 'active') return;
    
    const escalationConfig = this.escalationLevels[alert.escalationLevel];
    if (!escalationConfig || !escalationConfig.next) return;
    
    const newLevel = escalationConfig.next;
    alert.escalationLevel = newLevel;
    
    // Send escalation notification
    await this.sendNotification({
      type: 'escalation',
      severity: newLevel,
      title: `ESCALATED: ${alert.title}`,
      message: `Alert has been escalated to ${newLevel.toUpperCase()} level: ${alert.message}`,
      source: 'notification_agent',
      sourceId: alertId,
      recipients: this.getEscalationRecipients(newLevel),
      channels: this.getChannelsForSeverity(newLevel)
    });
    
    this.logAction('warn', `Escalated alert ${alertId} to ${newLevel}`);
    this.emit('alertEscalated', {
      alertId,
      newLevel,
      previousLevel: escalationConfig
    });
    
    // Schedule next escalation if applicable
    if (this.escalationLevels[newLevel].next) {
      this.pendingEscalations.set(alertId, {
        alertId,
        currentLevel: newLevel,
        nextEscalationTime: Date.now() + this.escalationLevels[newLevel].delay,
        escalationCount: (this.pendingEscalations.get(alertId)?.escalationCount || 0) + 1
      });
    }
  }

  async resolveAlert(alertId, resolvedBy, resolution) {
    const alert = this.notifications.find(n => n.id === alertId && n.type === 'alert');
    if (!alert) {
      throw new Error(`Alert not found: ${alertId}`);
    }
    
    alert.status = 'resolved';
    alert.resolvedAt = new Date().toISOString();
    alert.resolvedBy = resolvedBy;
    alert.resolution = resolution;
    
    // Remove from pending escalations
    this.pendingEscalations.delete(alertId);
    
    // Send resolution notification
    await this.sendNotification({
      type: 'resolution',
      severity: 'low',
      title: `RESOLVED: ${alert.title}`,
      message: `Alert has been resolved by ${resolvedBy}: ${resolution}`,
      source: 'notification_agent',
      sourceId: alertId,
      recipients: alert.recipients || ['all'],
      channels: ['push']
    });
    
    this.logAction('info', `Resolved alert: ${alertId} by ${resolvedBy}`);
    this.emit('alertResolved', {
      alertId,
      resolvedBy,
      resolution
    });
    
    return alert;
  }

  async acknowledgeAlert(alertId, userId) {
    const alert = this.notifications.find(n => n.id === alertId && n.type === 'alert');
    if (!alert) {
      throw new Error(`Alert not found: ${alertId}`);
    }
    
    alert.acknowledgedAt = new Date().toISOString();
    alert.acknowledgedBy = userId;
    
    // Cancel escalation if acknowledged quickly enough
    if (this.pendingEscalations.has(alertId)) {
      this.pendingEscalations.delete(alertId);
      this.logAction('info', `Escalation cancelled for acknowledged alert: ${alertId}`);
    }
    
    this.logAction('info', `Alert ${alertId} acknowledged by ${userId}`);
    this.emit('alertAcknowledged', {
      alertId,
      acknowledgedBy: userId
    });
    
    return alert;
  }

  setUserPreferences(userId, preferences) {
    const currentPrefs = this.userPreferences.get(userId) || {};
    const newPrefs = {
      ...currentPrefs,
      ...preferences,
      updatedAt: new Date().toISOString()
    };
    
    this.userPreferences.set(userId, newPrefs);
    
    this.logAction('info', `Updated notification preferences for user: ${userId}`);
    this.emit('preferencesUpdated', { userId, preferences: newPrefs });
    
    return newPrefs;
  }

  getUserPreferences(userId) {
    return this.userPreferences.get(userId) || {
      email: true,
      push: true,
      sms: false,
      experimentComplete: true,
      deviceAlerts: true,
      workflowUpdates: true,
      systemNotifications: true,
      quietHours: { enabled: false, start: '22:00', end: '08:00' }
    };
  }

  getChannelsForSeverity(severity) {
    const channelsBySeverity = {
      critical: ['email', 'push', 'sms'],
      high: ['email', 'push'],
      medium: ['push'],
      low: ['push']
    };
    return channelsBySeverity[severity] || ['push'];
  }

  getEscalationRecipients(level) {
    const recipientsByLevel = {
      critical: ['lab_director', 'it_admin', 'lab_manager'],
      high: ['pi', 'lab_manager'],
      medium: ['researcher', 'lab_manager']
    };
    return recipientsByLevel[level] || ['researcher'];
  }

  async simulateEmail(notification) {
    // Simulate email sending delay
    await new Promise(resolve => setTimeout(resolve, 100));
    
    this.logAction('info', `[EMAIL] To: ${notification.recipients.join(', ')} | Subject: ${notification.title}`);
    
    // In a real implementation, this would call an email service
    this.emit('emailSent', {
      notificationId: notification.id,
      recipients: notification.recipients,
      subject: notification.title
    });
    
    return { success: true, channel: 'email' };
  }

  async simulatePush(notification) {
    // Simulate push notification delay
    await new Promise(resolve => setTimeout(resolve, 50));
    
    this.logAction('info', `[PUSH] To: ${notification.recipients.join(', ')} | ${notification.title}`);
    
    // In a real implementation, this would call a push notification service
    this.emit('pushSent', {
      notificationId: notification.id,
      recipients: notification.recipients,
      title: notification.title
    });
    
    return { success: true, channel: 'push' };
  }

  async simulateSMS(notification) {
    // Simulate SMS sending delay
    await new Promise(resolve => setTimeout(resolve, 200));
    
    this.logAction('info', `[SMS] To: ${notification.recipients.join(', ')} | ${notification.title}`);
    
    this.emit('smsSent', {
      notificationId: notification.id,
      recipients: notification.recipients
    });
    
    return { success: true, channel: 'sms' };
  }

  async simulateWebhook(notification) {
    // Simulate webhook call delay
    await new Promise(resolve => setTimeout(resolve, 150));
    
    this.logAction('info', `[WEBHOOK] URL: ${notification.metadata?.webhookUrl || 'default'} | ${notification.title}`);
    
    this.emit('webhookCalled', {
      notificationId: notification.id,
      url: notification.metadata?.webhookUrl
    });
    
    return { success: true, channel: 'webhook' };
  }

  getNotification(notificationId) {
    return this.notifications.find(n => n.id === notificationId);
  }

  getAllNotifications(filters = {}) {
    let results = [...this.notifications];
    
    if (filters.type) {
      results = results.filter(n => n.type === filters.type);
    }
    if (filters.severity) {
      results = results.filter(n => n.severity === filters.severity);
    }
    if (filters.status) {
      results = results.filter(n => n.status === filters.status);
    }
    if (filters.unread) {
      results = results.filter(n => !n.read);
    }
    if (filters.source) {
      results = results.filter(n => n.source === filters.source);
    }
    if (filters.userId) {
      results = results.filter(n => n.recipients.includes(filters.userId));
    }
    
    // Sort by created date, newest first
    results.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    
    return results;
  }

  async markAsRead(notificationId, userId) {
    const notification = this.notifications.find(n => n.id === notificationId);
    if (!notification) {
      throw new Error(`Notification not found: ${notificationId}`);
    }
    
    notification.read = true;
    notification.readAt = new Date().toISOString();
    notification.readBy = userId;
    
    this.emit('notificationRead', { notificationId, readBy: userId });
    
    return notification;
  }

  async markAllAsRead(userId) {
    const userNotifications = this.notifications.filter(n => 
      n.recipients.includes(userId) && !n.read
    );
    
    for (const notification of userNotifications) {
      notification.read = true;
      notification.readAt = new Date().toISOString();
      notification.readBy = userId;
    }
    
    this.emit('allNotificationsRead', { userId, count: userNotifications.length });
    
    return { count: userNotifications.length };
  }

  getUnreadCount(userId) {
    return this.notifications.filter(n => 
      n.recipients.includes(userId) && !n.read
    ).length;
  }

  getStats() {
    const stats = {
      total: this.notifications.length,
      byType: {},
      bySeverity: {},
      byStatus: {},
      unread: 0,
      pendingEscalations: this.pendingEscalations.size
    };
    
    this.notifications.forEach(n => {
      stats.byType[n.type] = (stats.byType[n.type] || 0) + 1;
      stats.bySeverity[n.severity] = (stats.bySeverity[n.severity] || 0) + 1;
      stats.byStatus[n.status] = (stats.byStatus[n.status] || 0) + 1;
      if (!n.read) stats.unread++;
    });
    
    return stats;
  }

  logAction(level, message) {
    const timestamp = new Date().toISOString();
    console.log(`[${timestamp}] [${this.name}] [${level.toUpperCase()}] ${message}`);
    this.emit('log', { timestamp, level, message, agent: this.name });
  }
}

module.exports = NotificationAgent;
