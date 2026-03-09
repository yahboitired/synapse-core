/**
 * SYNAPSE CORE - Agent Orchestrator
 * Central coordinator that manages agent lifecycle, routes messages between agents,
 * handles agent conflicts, monitors agent health, and provides agent status API
 */

const EventEmitter = require('events');
const path = require('path');

// Import all agents
const ExperimentAgent = require('./agents/experimentAgent');
const DeviceAgent = require('./agents/deviceAgent');
const WorkflowAgent = require('./agents/workflowAgent');
const DataAgent = require('./agents/dataAgent');
const NotificationAgent = require('./agents/notificationAgent');
const SchedulerAgent = require('./agents/schedulerAgent');

class AgentOrchestrator extends EventEmitter {
  constructor(options = {}) {
    super();
    this.name = 'AgentOrchestrator';
    this.status = 'idle';
    this.agents = new Map();
    this.messageQueue = [];
    this.agentHealth = new Map();
    this.conflictLog = [];
    this.maxLogSize = 1000;
    this.healthCheckInterval = options.healthCheckInterval || 10000;
    this.healthCheckId = null;
    
    // Bind methods
    this.initialize = this.initialize.bind(this);
    this.start = this.start.bind(this);
    this.stop = this.stop.bind(this);
    this.registerAgent = this.registerAgent.bind(this);
    this.unregisterAgent = this.unregisterAgent.bind(this);
    this.routeMessage = this.routeMessage.bind(this);
    this.broadcastToAgents = this.broadcastToAgents.bind(this);
    this.checkAgentHealth = this.checkAgentHealth.bind(this);
    this.handleAgentConflict = this.handleAgentConflict.bind(this);
    this.getAgentStatus = this.getAgentStatus.bind(this);
    this.getAllAgentStatus = this.getAllAgentStatus.bind(this);
    this.logAction = this.logAction.bind(this);
  }

  async initialize() {
    this.logAction('info', 'Initializing Agent Orchestrator...');
    
    // Initialize all agents
    const dataPath = path.join(__dirname, 'data');
    
    // Create and initialize experiment agent
    const experimentAgent = new ExperimentAgent({ dataPath: path.join(dataPath, 'experiments.json') });
    await experimentAgent.initialize();
    this.registerAgent('experiment', experimentAgent);
    
    // Create and initialize device agent
    const deviceAgent = new DeviceAgent({ dataPath: path.join(dataPath, 'devices.json') });
    await deviceAgent.initialize();
    this.registerAgent('device', deviceAgent);
    
    // Create and initialize workflow agent
    const workflowAgent = new WorkflowAgent({ dataPath: path.join(dataPath, 'workflows.json') });
    await workflowAgent.initialize();
    this.registerAgent('workflow', workflowAgent);
    
    // Create and initialize data agent
    const dataAgent = new DataAgent({ dataPath });
    await dataAgent.initialize();
    this.registerAgent('data', dataAgent);
    
    // Create and initialize notification agent
    const notificationAgent = new NotificationAgent();
    await notificationAgent.initialize();
    this.registerAgent('notification', notificationAgent);
    
    // Create and initialize scheduler agent
    const schedulerAgent = new SchedulerAgent({ dataPath });
    await schedulerAgent.initialize();
    this.registerAgent('scheduler', schedulerAgent);
    
    // Setup inter-agent communication
    this.setupAgentCommunication();
    
    this.status = 'ready';
    this.emit('initialized', { orchestrator: this.name, agents: Array.from(this.agents.keys()) });
    this.logAction('info', `Agent Orchestrator initialized with ${this.agents.size} agents`);
    
    return this;
  }

  start() {
    if (this.healthCheckId) {
      this.logAction('warn', 'Agent Orchestrator already running');
      return;
    }
    
    this.status = 'running';
    this.logAction('info', 'Agent Orchestrator started');
    
    // Start all agents
    for (const [name, agent] of this.agents) {
      if (typeof agent.start === 'function') {
        agent.start();
        this.logAction('info', `Started agent: ${name}`);
      }
    }
    
    // Start health monitoring
    this.healthCheckId = setInterval(() => {
      this.checkAgentHealth();
    }, this.healthCheckInterval);
    
    this.emit('started', { 
      orchestrator: this.name, 
      timestamp: new Date().toISOString(),
      agents: Array.from(this.agents.keys())
    });
  }

  stop() {
    if (this.healthCheckId) {
      clearInterval(this.healthCheckId);
      this.healthCheckId = null;
    }
    
    // Stop all agents
    for (const [name, agent] of this.agents) {
      if (typeof agent.stop === 'function') {
        agent.stop();
        this.logAction('info', `Stopped agent: ${name}`);
      }
    }
    
    this.status = 'stopped';
    this.logAction('info', 'Agent Orchestrator stopped');
    this.emit('stopped', { orchestrator: this.name, timestamp: new Date().toISOString() });
  }

  registerAgent(name, agent) {
    if (this.agents.has(name)) {
      this.logAction('warn', `Agent ${name} already registered, replacing`);
    }
    
    this.agents.set(name, agent);
    this.agentHealth.set(name, {
      status: 'registered',
      lastHeartbeat: Date.now(),
      startTime: Date.now(),
      restarts: 0
    });
    
    // Listen to agent events
    agent.on('log', (log) => {
      this.emit('agentLog', { agent: name, ...log });
    });
    
    agent.on('error', (error) => {
      this.logAction('error', `Agent ${name} error: ${error.message}`);
      this.emit('agentError', { agent: name, error });
      
      // Update health status
      const health = this.agentHealth.get(name);
      if (health) {
        health.status = 'error';
        health.lastError = error.message;
        health.errorTime = Date.now();
      }
    });
    
    this.logAction('info', `Registered agent: ${name}`);
    this.emit('agentRegistered', { agent: name });
  }

  unregisterAgent(name) {
    const agent = this.agents.get(name);
    if (!agent) {
      this.logAction('warn', `Agent ${name} not found for unregistration`);
      return false;
    }
    
    // Stop agent if running
    if (typeof agent.stop === 'function') {
      agent.stop();
    }
    
    // Remove all listeners
    agent.removeAllListeners();
    
    this.agents.delete(name);
    this.agentHealth.delete(name);
    
    this.logAction('info', `Unregistered agent: ${name}`);
    this.emit('agentUnregistered', { agent: name });
    
    return true;
  }

  setupAgentCommunication() {
    const experimentAgent = this.agents.get('experiment');
    const deviceAgent = this.agents.get('device');
    const workflowAgent = this.agents.get('workflow');
    const dataAgent = this.agents.get('data');
    const notificationAgent = this.agents.get('notification');
    const schedulerAgent = this.agents.get('scheduler');
    
    // Experiment Agent -> Device Agent
    experimentAgent.on('experimentStarted', (data) => {
      this.routeMessage('experiment', 'device', {
        type: 'experimentStarted',
        experimentId: data.experimentId,
        deviceIds: data.deviceIds
      });
    });
    
    experimentAgent.on('experimentCompleted', (data) => {
      this.routeMessage('experiment', 'notification', {
        type: 'experimentCompleted',
        experimentId: data.experimentId,
        title: 'Experiment Completed',
        message: `Experiment "${data.name}" has completed successfully`,
        severity: 'low'
      });
    });
    
    experimentAgent.on('experimentFailed', (data) => {
      this.routeMessage('experiment', 'notification', {
        type: 'experimentFailed',
        experimentId: data.experimentId,
        title: 'Experiment Failed',
        message: `Experiment "${data.name}" failed: ${data.reason}`,
        severity: 'critical'
      });
    });
    
    // Device Agent -> Notification Agent
    deviceAgent.on('deviceAlert', (data) => {
      this.routeMessage('device', 'notification', {
        type: 'deviceAlert',
        deviceId: data.deviceId,
        title: `Device Alert: ${data.severity.toUpperCase()}`,
        message: data.message,
        severity: data.severity
      });
    });
    
    deviceAgent.on('deviceStatusChanged', (data) => {
      this.routeMessage('device', 'data', {
        type: 'deviceStatusChanged',
        deviceId: data.deviceId,
        oldStatus: data.oldStatus,
        newStatus: data.newStatus
      });
    });
    
    // Workflow Agent -> Experiment Agent
    workflowAgent.on('workflowStarted', (data) => {
      this.routeMessage('workflow', 'experiment', {
        type: 'workflowStarted',
        workflowId: data.workflowId,
        experimentId: data.experimentId
      });
    });
    
    workflowAgent.on('workflowCompleted', (data) => {
      this.routeMessage('workflow', 'notification', {
        type: 'workflowCompleted',
        workflowId: data.workflowId,
        title: 'Workflow Completed',
        message: `Workflow "${data.name}" completed in ${data.executionTime}s`,
        severity: 'low'
      });
    });
    
    workflowAgent.on('workflowFailed', (data) => {
      this.routeMessage('workflow', 'notification', {
        type: 'workflowFailed',
        workflowId: data.workflowId,
        title: 'Workflow Failed',
        message: `Workflow "${data.name}" failed: ${data.reason}`,
        severity: 'high'
      });
    });
    
    // Scheduler Agent -> Experiment Agent
    schedulerAgent.on('experimentScheduled', (data) => {
      this.routeMessage('scheduler', 'experiment', {
        type: 'experimentScheduled',
        taskId: data.taskId,
        experimentId: data.experimentId,
        startTime: data.startTime
      });
    });
    
    schedulerAgent.on('taskStarting', (data) => {
      this.routeMessage('scheduler', 'experiment', {
        type: 'taskStarting',
        taskId: data.taskId
      });
    });
    
    // Data Agent -> Notification Agent
    dataAgent.on('streamData', (data) => {
      // Only notify on significant data events
      if (data.dataPoints > 100) {
        this.routeMessage('data', 'notification', {
          type: 'dataStreamUpdate',
          streamId: data.streamId,
          title: 'Data Stream Update',
          message: `Stream processed ${data.dataPoints} new data points`,
          severity: 'low'
        });
      }
    });
    
    this.logAction('info', 'Agent communication routes established');
  }

  routeMessage(fromAgent, toAgent, message) {
    const targetAgent = this.agents.get(toAgent);
    if (!targetAgent) {
      this.logAction('error', `Target agent not found: ${toAgent}`);
      return false;
    }
    
    // Add metadata to message
    const enrichedMessage = {
      ...message,
      _from: fromAgent,
      _to: toAgent,
      _timestamp: new Date().toISOString()
    };
    
    // Queue message
    this.messageQueue.push(enrichedMessage);
    
    // Process message based on type
    this.processRoutedMessage(toAgent, enrichedMessage);
    
    this.emit('messageRouted', {
      from: fromAgent,
      to: toAgent,
      type: message.type
    });
    
    return true;
  }

  processRoutedMessage(agentName, message) {
    const agent = this.agents.get(agentName);
    if (!agent) return;
    
    switch (message.type) {
      case 'experimentStarted':
        if (agentName === 'device' && message.deviceIds) {
          message.deviceIds.forEach(deviceId => {
            agent.updateDeviceStatus(deviceId, 'busy', { experimentId: message.experimentId })
              .catch(err => this.logAction('error', `Failed to update device status: ${err.message}`));
          });
        }
        break;
        
      case 'experimentCompleted':
      case 'experimentFailed':
        if (agentName === 'notification') {
          agent.sendNotification({
            type: 'experiment',
            severity: message.severity,
            title: message.title,
            message: message.message,
            source: 'experiment_agent',
            sourceId: message.experimentId,
            recipients: ['all']
          });
        }
        break;
        
      case 'deviceAlert':
        if (agentName === 'notification') {
          agent.createAlert({
            type: 'device',
            severity: message.severity,
            title: message.title,
            message: message.message,
            source: 'device_agent',
            sourceId: message.deviceId,
            recipients: ['lab_manager']
          });
        }
        break;
        
      case 'workflowCompleted':
      case 'workflowFailed':
        if (agentName === 'notification') {
          agent.sendNotification({
            type: 'workflow',
            severity: message.severity,
            title: message.title,
            message: message.message,
            source: 'workflow_agent',
            sourceId: message.workflowId,
            recipients: ['researcher']
          });
        }
        break;
        
      case 'experimentScheduled':
        if (agentName === 'experiment') {
          // Could trigger experiment preparation
          this.logAction('info', `Experiment ${message.experimentId} scheduled for ${message.startTime}`);
        }
        break;
        
      case 'taskStarting':
        if (agentName === 'experiment') {
          // Could auto-start experiment
          this.logAction('info', `Auto-starting experiment for task ${message.taskId}`);
        }
        break;
        
      default:
        // Emit message for external handling
        this.emit('unhandledMessage', { agent: agentName, message });
    }
  }

  broadcastToAgents(message, excludeAgent = null) {
    for (const [name, agent] of this.agents) {
      if (name !== excludeAgent && typeof agent.emit === 'function') {
        agent.emit('broadcast', message);
      }
    }
    
    this.emit('broadcast', { message, exclude: excludeAgent });
  }

  checkAgentHealth() {
    const now = Date.now();
    
    for (const [name, agent] of this.agents) {
      const health = this.agentHealth.get(name);
      if (!health) continue;
      
      // Update heartbeat
      health.lastHeartbeat = now;
      
      // Check if agent is responsive
      if (typeof agent.getStats === 'function') {
        try {
          const stats = agent.getStats();
          health.status = 'healthy';
          health.stats = stats;
        } catch (error) {
          health.status = 'unresponsive';
          health.lastError = error.message;
          this.logAction('warn', `Agent ${name} appears unresponsive`);
        }
      }
      
      this.agentHealth.set(name, health);
    }
    
    this.emit('healthCheck', { timestamp: new Date().toISOString() });
  }

  handleAgentConflict(agent1, agent2, conflict) {
    const conflictRecord = {
      id: `conflict-${Date.now()}`,
      timestamp: new Date().toISOString(),
      agent1,
      agent2,
      conflict,
      resolution: null
    };
    
    this.conflictLog.push(conflictRecord);
    
    // Keep log size manageable
    if (this.conflictLog.length > this.maxLogSize) {
      this.conflictLog = this.conflictLog.slice(-this.maxLogSize);
    }
    
    // Attempt resolution
    const resolution = this.resolveConflict(agent1, agent2, conflict);
    conflictRecord.resolution = resolution;
    
    this.logAction('warn', `Agent conflict detected between ${agent1} and ${agent2}: ${conflict.type}`);
    this.emit('agentConflict', conflictRecord);
    
    return conflictRecord;
  }

  resolveConflict(agent1, agent2, conflict) {
    // Simple conflict resolution strategy
    // In a real system, this would be more sophisticated
    
    switch (conflict.type) {
      case 'resource_contention':
        // Priority-based resolution
        const priority1 = this.getAgentPriority(agent1);
        const priority2 = this.getAgentPriority(agent2);
        return priority1 >= priority2 ? agent1 : agent2;
        
      case 'data_race':
        // Timestamp-based resolution
        return conflict.timestamp1 < conflict.timestamp2 ? agent1 : agent2;
        
      default:
        // Default: first agent wins
        return agent1;
    }
  }

  getAgentPriority(agentName) {
    const priorities = {
      notification: 10,
      experiment: 9,
      workflow: 8,
      device: 7,
      scheduler: 6,
      data: 5
    };
    return priorities[agentName] || 1;
  }

  getAgent(agentName) {
    return this.agents.get(agentName);
  }

  getAgentStatus(agentName) {
    const agent = this.agents.get(agentName);
    const health = this.agentHealth.get(agentName);
    
    if (!agent) {
      return { error: `Agent not found: ${agentName}` };
    }
    
    return {
      name: agentName,
      status: agent.status || 'unknown',
      health: health || {},
      stats: typeof agent.getStats === 'function' ? agent.getStats() : null
    };
  }

  getAllAgentStatus() {
    const statuses = {};
    
    for (const [name] of this.agents) {
      statuses[name] = this.getAgentStatus(name);
    }
    
    return {
      orchestrator: {
        name: this.name,
        status: this.status,
        uptime: process.uptime(),
        agentsRegistered: this.agents.size
      },
      agents: statuses
    };
  }

  getMessageQueue() {
    return this.messageQueue;
  }

  clearMessageQueue() {
    this.messageQueue = [];
    return { cleared: true };
  }

  getConflictLog() {
    return this.conflictLog;
  }

  restartAgent(agentName) {
    const agent = this.agents.get(agentName);
    if (!agent) {
      throw new Error(`Agent not found: ${agentName}`);
    }
    
    // Stop agent
    if (typeof agent.stop === 'function') {
      agent.stop();
    }
    
    // Update health
    const health = this.agentHealth.get(agentName);
    if (health) {
      health.restarts++;
      health.lastRestart = Date.now();
    }
    
    // Restart agent
    if (typeof agent.start === 'function') {
      agent.start();
    }
    
    this.logAction('info', `Restarted agent: ${agentName}`);
    this.emit('agentRestarted', { agent: agentName });
    
    return this.getAgentStatus(agentName);
  }

  logAction(level, message) {
    const timestamp = new Date().toISOString();
    console.log(`[${timestamp}] [${this.name}] [${level.toUpperCase()}] ${message}`);
    this.emit('log', { timestamp, level, message, source: this.name });
  }
}

module.exports = AgentOrchestrator;
