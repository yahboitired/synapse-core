/**
 * SYNAPSE CORE - Scheduler Agent
 * Manages scheduling: schedule experiments, allocate resources, resolve conflicts
 * Handles calendar management and resource optimization
 */

const EventEmitter = require('events');
const fs = require('fs').promises;
const path = require('path');
const { v4: uuidv4 } = require('uuid');

class SchedulerAgent extends EventEmitter {
  constructor(options = {}) {
    super();
    this.name = 'SchedulerAgent';
    this.status = 'idle';
    this.dataPath = options.dataPath || path.join(__dirname, '../data');
    this.updateInterval = options.updateInterval || 10000;
    this.intervalId = null;
    this.scheduledTasks = new Map();
    this.resourceCalendar = new Map();
    this.conflictRules = [];
    
    // Bind methods
    this.initialize = this.initialize.bind(this);
    this.start = this.start.bind(this);
    this.stop = this.stop.bind(this);
    this.processSchedule = this.processSchedule.bind(this);
    this.scheduleExperiment = this.scheduleExperiment.bind(this);
    this.allocateResources = this.allocateResources.bind(this);
    this.checkConflicts = this.checkConflicts.bind(this);
    this.resolveConflict = this.resolveConflict.bind(this);
    this.getAvailableSlots = this.getAvailableSlots.bind(this);
    this.optimizeSchedule = this.optimizeSchedule.bind(this);
    this.logAction = this.logAction.bind(this);
  }

  async initialize() {
    this.logAction('info', 'Initializing Scheduler Agent...');
    
    // Initialize conflict rules
    this.conflictRules = [
      {
        id: 'rule-001',
        name: 'Device Unavailable',
        check: (task, existing) => existing.resourceId === task.resourceId && 
          this.timeRangesOverlap(existing.startTime, existing.endTime, task.startTime, task.endTime)
      },
      {
        id: 'rule-002',
        name: 'User Double Booking',
        check: (task, existing) => existing.userId === task.userId && 
          this.timeRangesOverlap(existing.startTime, existing.endTime, task.startTime, task.endTime)
      },
      {
        id: 'rule-003',
        name: 'Maintenance Window',
        check: (task, existing) => existing.type === 'maintenance' && 
          this.timeRangesOverlap(existing.startTime, existing.endTime, task.startTime, task.endTime)
      }
    ];
    
    this.status = 'ready';
    this.emit('initialized', { agent: this.name, status: this.status });
    this.logAction('info', 'Scheduler Agent initialized successfully');
    return this;
  }

  start() {
    if (this.intervalId) {
      this.logAction('warn', 'Scheduler Agent already running');
      return;
    }
    
    this.status = 'running';
    this.logAction('info', 'Scheduler Agent started');
    this.emit('started', { agent: this.name, timestamp: new Date().toISOString() });
    
    // Start the main processing loop
    this.intervalId = setInterval(() => {
      this.processSchedule();
    }, this.updateInterval);
    
    // Process immediately on start
    this.processSchedule();
  }

  stop() {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
    this.status = 'stopped';
    this.logAction('info', 'Scheduler Agent stopped');
    this.emit('stopped', { agent: this.name, timestamp: new Date().toISOString() });
  }

  async processSchedule() {
    const now = new Date();
    
    // Check for tasks that should start
    for (const [taskId, task] of this.scheduledTasks) {
      if (task.status === 'scheduled') {
        const startTime = new Date(task.startTime);
        
        // If it's time to start
        if (now >= startTime) {
          task.status = 'starting';
          this.emit('taskStarting', { taskId, type: task.type, name: task.name });
          
          // Simulate task start delay
          setTimeout(() => {
            task.status = 'active';
            this.emit('taskStarted', { taskId, type: task.type, name: task.name });
          }, 1000);
        }
      }
      
      // Check for completed tasks
      if (task.status === 'active') {
        const endTime = new Date(task.endTime);
        if (now >= endTime) {
          task.status = 'completed';
          this.emit('taskCompleted', { taskId, type: task.type, name: task.name });
          
          // Release resources
          this.releaseResources(task);
        }
      }
      
      // Check for upcoming tasks (notify 15 minutes before)
      if (task.status === 'scheduled') {
        const startTime = new Date(task.startTime);
        const timeUntilStart = startTime - now;
        
        if (timeUntilStart > 0 && timeUntilStart <= 15 * 60 * 1000 && !task.notified) {
          task.notified = true;
          this.emit('taskReminder', { 
            taskId, 
            type: task.type, 
            name: task.name,
            startsIn: Math.round(timeUntilStart / 60000) // minutes
          });
        }
      }
    }
    
    // Clean up old completed tasks (keep last 100)
    const completedTasks = Array.from(this.scheduledTasks.entries())
      .filter(([, t]) => t.status === 'completed')
      .sort((a, b) => new Date(b[1].completedAt) - new Date(a[1].completedAt));
    
    if (completedTasks.length > 100) {
      for (const [taskId] of completedTasks.slice(100)) {
        this.scheduledTasks.delete(taskId);
      }
    }
  }

  async scheduleExperiment(scheduleData) {
    const taskId = `task-${uuidv4().split('-')[0]}`;
    
    // Calculate duration in milliseconds
    const durationMs = (scheduleData.durationHours || 1) * 60 * 60 * 1000;
    const startTime = new Date(scheduleData.startTime);
    const endTime = new Date(startTime.getTime() + durationMs);
    
    const task = {
      id: taskId,
      type: 'experiment',
      name: scheduleData.name,
      description: scheduleData.description || '',
      experimentId: scheduleData.experimentId,
      userId: scheduleData.userId,
      resourceIds: scheduleData.resourceIds || [],
      startTime: startTime.toISOString(),
      endTime: endTime.toISOString(),
      duration: durationMs,
      priority: scheduleData.priority || 'medium',
      status: 'scheduled',
      createdAt: new Date().toISOString(),
      notified: false,
      metadata: scheduleData.metadata || {}
    };
    
    // Check for conflicts
    const conflicts = this.checkConflicts(task);
    
    if (conflicts.length > 0) {
      // Try to resolve conflicts
      const resolution = await this.resolveConflict(task, conflicts);
      
      if (resolution.resolved) {
        task.startTime = resolution.newStartTime;
        task.endTime = resolution.newEndTime;
        task.conflictsResolved = conflicts.map(c => c.id);
      } else {
        throw new Error(`Scheduling conflict: ${conflicts.map(c => c.name).join(', ')}`);
      }
    }
    
    // Allocate resources
    const allocation = await this.allocateResources(task);
    if (!allocation.success) {
      throw new Error(`Resource allocation failed: ${allocation.reason}`);
    }
    
    this.scheduledTasks.set(taskId, task);
    
    // Update resource calendar
    for (const resourceId of task.resourceIds) {
      if (!this.resourceCalendar.has(resourceId)) {
        this.resourceCalendar.set(resourceId, []);
      }
      this.resourceCalendar.get(resourceId).push(task);
    }
    
    this.logAction('info', `Scheduled experiment: ${taskId} at ${task.startTime}`);
    this.emit('experimentScheduled', {
      taskId,
      experimentId: task.experimentId,
      startTime: task.startTime,
      endTime: task.endTime,
      resources: task.resourceIds
    });
    
    return task;
  }

  async allocateResources(task) {
    const allocation = {
      success: true,
      allocated: [],
      failed: [],
      reason: null
    };
    
    for (const resourceId of task.resourceIds) {
      // Check if resource is available
      const calendar = this.resourceCalendar.get(resourceId) || [];
      const isAvailable = !calendar.some(existing => 
        this.timeRangesOverlap(
          existing.startTime, existing.endTime,
          task.startTime, task.endTime
        ) && existing.status !== 'completed'
      );
      
      if (isAvailable) {
        allocation.allocated.push(resourceId);
      } else {
        allocation.failed.push(resourceId);
      }
    }
    
    if (allocation.failed.length > 0) {
      allocation.success = false;
      allocation.reason = `Resources unavailable: ${allocation.failed.join(', ')}`;
    }
    
    return allocation;
  }

  releaseResources(task) {
    for (const resourceId of task.resourceIds) {
      const calendar = this.resourceCalendar.get(resourceId);
      if (calendar) {
        const index = calendar.findIndex(t => t.id === task.id);
        if (index !== -1) {
          calendar.splice(index, 1);
        }
      }
    }
    
    this.emit('resourcesReleased', {
      taskId: task.id,
      resources: task.resourceIds
    });
  }

  checkConflicts(task) {
    const conflicts = [];
    
    for (const [, existingTask] of this.scheduledTasks) {
      if (existingTask.id === task.id || existingTask.status === 'completed') {
        continue;
      }
      
      for (const rule of this.conflictRules) {
        if (rule.check(task, existingTask)) {
          conflicts.push({
            id: existingTask.id,
            name: existingTask.name,
            type: existingTask.type,
            rule: rule.name,
            startTime: existingTask.startTime,
            endTime: existingTask.endTime
          });
          break;
        }
      }
    }
    
    return conflicts;
  }

  async resolveConflict(task, conflicts) {
    const resolution = {
      resolved: false,
      newStartTime: null,
      newEndTime: null,
      strategy: null
    };
    
    // Try different resolution strategies
    const strategies = ['findAlternativeSlot', 'splitTask', 'delayTask'];
    
    for (const strategy of strategies) {
      switch (strategy) {
        case 'findAlternativeSlot':
          const alternative = await this.findAlternativeSlot(task);
          if (alternative) {
            resolution.resolved = true;
            resolution.newStartTime = alternative.startTime;
            resolution.newEndTime = alternative.endTime;
            resolution.strategy = 'alternative_slot';
            return resolution;
          }
          break;
          
        case 'splitTask':
          if (task.resourceIds.length > 1) {
            // Try scheduling with different resource combinations
            const splitResult = await this.trySplitResources(task);
            if (splitResult) {
              resolution.resolved = true;
              resolution.newStartTime = task.startTime;
              resolution.newEndTime = task.endTime;
              resolution.strategy = 'split_resources';
              task.resourceIds = splitResult.resources;
              return resolution;
            }
          }
          break;
          
        case 'delayTask':
          // Try delaying by 1 hour
          const delayedStart = new Date(new Date(task.startTime).getTime() + 60 * 60 * 1000);
          const delayedTask = { ...task, startTime: delayedStart.toISOString() };
          const delayedConflicts = this.checkConflicts(delayedTask);
          
          if (delayedConflicts.length === 0) {
            resolution.resolved = true;
            resolution.newStartTime = delayedTask.startTime;
            resolution.newEndTime = new Date(delayedStart.getTime() + task.duration).toISOString();
            resolution.strategy = 'delay';
            return resolution;
          }
          break;
      }
    }
    
    return resolution;
  }

  async findAlternativeSlot(task) {
    // Search for alternative slots within the next 7 days
    const originalStart = new Date(task.startTime);
    const searchWindow = 7 * 24 * 60 * 60 * 1000; // 7 days
    
    for (let offset = 60 * 60 * 1000; offset <= searchWindow; offset += 30 * 60 * 1000) {
      const candidateStart = new Date(originalStart.getTime() + offset);
      const candidateEnd = new Date(candidateStart.getTime() + task.duration);
      
      const candidateTask = {
        ...task,
        startTime: candidateStart.toISOString(),
        endTime: candidateEnd.toISOString()
      };
      
      const conflicts = this.checkConflicts(candidateTask);
      if (conflicts.length === 0) {
        return { startTime: candidateStart.toISOString(), endTime: candidateEnd.toISOString() };
      }
    }
    
    return null;
  }

  async trySplitResources(task) {
    // Try to find a subset of resources that are available
    const availableResources = [];
    
    for (const resourceId of task.resourceIds) {
      const calendar = this.resourceCalendar.get(resourceId) || [];
      const isAvailable = !calendar.some(existing => 
        this.timeRangesOverlap(
          existing.startTime, existing.endTime,
          task.startTime, task.endTime
        ) && existing.status !== 'completed'
      );
      
      if (isAvailable) {
        availableResources.push(resourceId);
      }
    }
    
    if (availableResources.length >= Math.ceil(task.resourceIds.length / 2)) {
      return { resources: availableResources };
    }
    
    return null;
  }

  getAvailableSlots(resourceId, startDate, endDate, durationMinutes = 60) {
    const slots = [];
    const calendar = this.resourceCalendar.get(resourceId) || [];
    const activeTasks = calendar.filter(t => t.status !== 'completed');
    
    // Start from beginning of startDate
    let currentSlot = new Date(startDate);
    currentSlot.setHours(8, 0, 0, 0); // Start at 8 AM
    
    const endLimit = new Date(endDate);
    endLimit.setHours(18, 0, 0, 0); // End at 6 PM
    
    while (currentSlot < endLimit) {
      const slotEnd = new Date(currentSlot.getTime() + durationMinutes * 60 * 1000);
      
      // Check if slot conflicts with any scheduled task
      const hasConflict = activeTasks.some(task => 
        this.timeRangesOverlap(
          task.startTime, task.endTime,
          currentSlot.toISOString(), slotEnd.toISOString()
        )
      );
      
      if (!hasConflict) {
        slots.push({
          startTime: currentSlot.toISOString(),
          endTime: slotEnd.toISOString()
        });
      }
      
      // Move to next slot (30-minute increments)
      currentSlot = new Date(currentSlot.getTime() + 30 * 60 * 1000);
    }
    
    return slots;
  }

  timeRangesOverlap(start1, end1, start2, end2) {
    const s1 = new Date(start1).getTime();
    const e1 = new Date(end1).getTime();
    const s2 = new Date(start2).getTime();
    const e2 = new Date(end2).getTime();
    
    return s1 < e2 && s2 < e1;
  }

  async optimizeSchedule() {
    this.logAction('info', 'Running schedule optimization...');
    
    const optimizations = [];
    
    // Find gaps in schedule that could be filled
    for (const [resourceId, calendar] of this.resourceCalendar) {
      const sortedTasks = calendar
        .filter(t => t.status !== 'completed')
        .sort((a, b) => new Date(a.startTime) - new Date(b.startTime));
      
      for (let i = 0; i < sortedTasks.length - 1; i++) {
        const currentEnd = new Date(sortedTasks[i].endTime);
        const nextStart = new Date(sortedTasks[i + 1].startTime);
        const gap = nextStart - currentEnd;
        
        // If gap is significant (> 30 minutes)
        if (gap > 30 * 60 * 1000) {
          optimizations.push({
            resourceId,
            gapStart: sortedTasks[i].endTime,
            gapEnd: sortedTasks[i + 1].startTime,
            duration: gap
          });
        }
      }
    }
    
    // Find tasks that could be parallelized
    const parallelizationOpps = [];
    for (const [, task] of this.scheduledTasks) {
      if (task.status === 'scheduled' && task.resourceIds.length > 1) {
        // Check if resources could be used independently
        parallelizationOpps.push({
          taskId: task.id,
          potentialSavings: 'TBD'
        });
      }
    }
    
    this.emit('scheduleOptimized', {
      gapsFound: optimizations.length,
      parallelizationOpportunities: parallelizationOpps.length,
      optimizations
    });
    
    return {
      gaps: optimizations,
      parallelization: parallelizationOpps
    };
  }

  async rescheduleTask(taskId, newStartTime) {
    const task = this.scheduledTasks.get(taskId);
    if (!task) {
      throw new Error(`Task not found: ${taskId}`);
    }
    
    if (task.status === 'active' || task.status === 'completed') {
      throw new Error(`Cannot reschedule ${task.status} task`);
    }
    
    const oldStartTime = task.startTime;
    const oldEndTime = task.endTime;
    
    // Update times
    const newStart = new Date(newStartTime);
    const newEnd = new Date(newStart.getTime() + task.duration);
    
    task.startTime = newStart.toISOString();
    task.endTime = newEnd.toISOString();
    task.notified = false;
    
    // Check for new conflicts
    const conflicts = this.checkConflicts(task);
    if (conflicts.length > 0) {
      // Revert changes
      task.startTime = oldStartTime;
      task.endTime = oldEndTime;
      throw new Error(`New time has conflicts: ${conflicts.map(c => c.name).join(', ')}`);
    }
    
    this.logAction('info', `Rescheduled task ${taskId} to ${task.startTime}`);
    this.emit('taskRescheduled', {
      taskId,
      oldStartTime,
      newStartTime: task.startTime,
      newEndTime: task.endTime
    });
    
    return task;
  }

  async cancelTask(taskId, reason) {
    const task = this.scheduledTasks.get(taskId);
    if (!task) {
      throw new Error(`Task not found: ${taskId}`);
    }
    
    if (task.status === 'completed') {
      throw new Error(`Cannot cancel completed task`);
    }
    
    task.status = 'cancelled';
    task.cancelledAt = new Date().toISOString();
    task.cancellationReason = reason;
    
    // Release resources
    this.releaseResources(task);
    
    this.logAction('info', `Cancelled task ${taskId}: ${reason}`);
    this.emit('taskCancelled', { taskId, reason });
    
    return task;
  }

  getTask(taskId) {
    return this.scheduledTasks.get(taskId);
  }

  getAllTasks(filters = {}) {
    let results = Array.from(this.scheduledTasks.values());
    
    if (filters.status) {
      results = results.filter(t => t.status === filters.status);
    }
    if (filters.type) {
      results = results.filter(t => t.type === filters.type);
    }
    if (filters.userId) {
      results = results.filter(t => t.userId === filters.userId);
    }
    if (filters.resourceId) {
      results = results.filter(t => t.resourceIds.includes(filters.resourceId));
    }
    if (filters.date) {
      const filterDate = new Date(filters.date).toDateString();
      results = results.filter(t => new Date(t.startTime).toDateString() === filterDate);
    }
    
    // Sort by start time
    results.sort((a, b) => new Date(a.startTime) - new Date(b.startTime));
    
    return results;
  }

  getCalendarView(startDate, endDate, resourceIds = null) {
    const events = [];
    const resources = resourceIds || Array.from(this.resourceCalendar.keys());
    
    for (const resourceId of resources) {
      const calendar = this.resourceCalendar.get(resourceId) || [];
      
      for (const task of calendar) {
        const taskStart = new Date(task.startTime);
        const taskEnd = new Date(task.endTime);
        const rangeStart = new Date(startDate);
        const rangeEnd = new Date(endDate);
        
        // Include if task overlaps with range
        if (taskStart < rangeEnd && taskEnd > rangeStart) {
          events.push({
            taskId: task.id,
            resourceId,
            title: task.name,
            startTime: task.startTime,
            endTime: task.endTime,
            status: task.status,
            type: task.type
          });
        }
      }
    }
    
    // Sort by start time
    events.sort((a, b) => new Date(a.startTime) - new Date(b.startTime));
    
    return events;
  }

  getStats() {
    const stats = {
      totalTasks: this.scheduledTasks.size,
      byStatus: {},
      byType: {},
      upcomingTasks: 0,
      resourceUtilization: {}
    };
    
    const now = new Date();
    const next24h = new Date(now.getTime() + 24 * 60 * 60 * 1000);
    
    for (const [, task] of this.scheduledTasks) {
      stats.byStatus[task.status] = (stats.byStatus[task.status] || 0) + 1;
      stats.byType[task.type] = (stats.byType[task.type] || 0) + 1;
      
      if (task.status === 'scheduled' && new Date(task.startTime) <= next24h) {
        stats.upcomingTasks++;
      }
    }
    
    // Calculate resource utilization
    for (const [resourceId, calendar] of this.resourceCalendar) {
      const activeTime = calendar
        .filter(t => t.status !== 'completed')
        .reduce((sum, t) => sum + t.duration, 0);
      
      // Calculate utilization over next 7 days
      const weekMs = 7 * 24 * 60 * 60 * 1000;
      stats.resourceUtilization[resourceId] = Math.min(100, Math.round((activeTime / weekMs) * 100));
    }
    
    return stats;
  }

  logAction(level, message) {
    const timestamp = new Date().toISOString();
    console.log(`[${timestamp}] [${this.name}] [${level.toUpperCase()}] ${message}`);
    this.emit('log', { timestamp, level, message, agent: this.name });
  }
}

module.exports = SchedulerAgent;
