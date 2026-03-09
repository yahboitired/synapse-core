/**
 * SYNAPSE CORE - Workflow Agent
 * Orchestrates autonomous workflows: execute steps, handle dependencies, retry failures
 * Generates workflow reports and manages step sequencing
 */

const EventEmitter = require('events');
const fs = require('fs').promises;
const path = require('path');
const { v4: uuidv4 } = require('uuid');

class WorkflowAgent extends EventEmitter {
  constructor(options = {}) {
    super();
    this.name = 'WorkflowAgent';
    this.status = 'idle';
    this.dataPath = options.dataPath || path.join(__dirname, '../data/workflows.json');
    this.updateInterval = options.updateInterval || 4000;
    this.intervalId = null;
    this.workflows = [];
    this.activeWorkflows = new Map();
    this.retryAttempts = new Map();
    this.maxRetries = 3;
    
    // Bind methods
    this.initialize = this.initialize.bind(this);
    this.start = this.start.bind(this);
    this.stop = this.stop.bind(this);
    this.loadWorkflows = this.loadWorkflows.bind(this);
    this.saveWorkflows = this.saveWorkflows.bind(this);
    this.processWorkflows = this.processWorkflows.bind(this);
    this.createWorkflow = this.createWorkflow.bind(this);
    this.executeWorkflow = this.executeWorkflow.bind(this);
    this.executeStep = this.executeStep.bind(this);
    this.retryStep = this.retryStep.bind(this);
    this.completeWorkflow = this.completeWorkflow.bind(this);
    this.failWorkflow = this.failWorkflow.bind(this);
    this.generateReport = this.generateReport.bind(this);
    this.logAction = this.logAction.bind(this);
  }

  async initialize() {
    this.logAction('info', 'Initializing Workflow Agent...');
    await this.loadWorkflows();
    this.status = 'ready';
    this.emit('initialized', { agent: this.name, status: this.status });
    this.logAction('info', 'Workflow Agent initialized successfully');
    return this;
  }

  start() {
    if (this.intervalId) {
      this.logAction('warn', 'Workflow Agent already running');
      return;
    }
    
    this.status = 'running';
    this.logAction('info', 'Workflow Agent started');
    this.emit('started', { agent: this.name, timestamp: new Date().toISOString() });
    
    // Start the main processing loop
    this.intervalId = setInterval(() => {
      this.processWorkflows();
    }, this.updateInterval);
    
    // Process immediately on start
    this.processWorkflows();
  }

  stop() {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
    this.status = 'stopped';
    this.logAction('info', 'Workflow Agent stopped');
    this.emit('stopped', { agent: this.name, timestamp: new Date().toISOString() });
  }

  async loadWorkflows() {
    try {
      const data = await fs.readFile(this.dataPath, 'utf8');
      const parsed = JSON.parse(data);
      this.workflows = parsed.workflows || [];
      this.logAction('info', `Loaded ${this.workflows.length} workflows`);
    } catch (error) {
      this.logAction('error', `Failed to load workflows: ${error.message}`);
      this.workflows = [];
    }
  }

  async saveWorkflows() {
    try {
      await fs.writeFile(this.dataPath, JSON.stringify({ workflows: this.workflows }, null, 2));
      this.emit('dataUpdated', { type: 'workflows', count: this.workflows.length });
    } catch (error) {
      this.logAction('error', `Failed to save workflows: ${error.message}`);
    }
  }

  async processWorkflows() {
    let hasUpdates = false;
    
    for (const workflow of this.workflows) {
      if (workflow.status === 'running') {
        // Find pending steps whose dependencies are met
        const pendingSteps = workflow.steps.filter(step => 
          step.status === 'pending' && this.areDependenciesMet(step, workflow.steps)
        );
        
        // Start pending steps
        for (const step of pendingSteps) {
          if (Math.random() < 0.3) { // 30% chance to start a step per cycle
            await this.executeStep(workflow.id, step.id);
            hasUpdates = true;
          }
        }
        
        // Update progress for running steps
        const runningSteps = workflow.steps.filter(step => step.status === 'running');
        for (const step of runningSteps) {
          // Simulate step progress
          const elapsed = Date.now() - new Date(step.startedAt).getTime();
          const expectedDuration = step.duration * 1000;
          const progress = Math.min((elapsed / expectedDuration) * 100, 99);
          
          // Simulate step completion
          if (progress >= 99 || Math.random() < 0.1) {
            const success = Math.random() > 0.05; // 95% success rate
            if (success) {
              step.status = 'completed';
              step.completedAt = new Date().toISOString();
              this.emit('stepCompleted', {
                workflowId: workflow.id,
                stepId: step.id,
                stepName: step.name
              });
            } else {
              step.status = 'failed';
              step.error = 'Step execution failed';
              this.emit('stepFailed', {
                workflowId: workflow.id,
                stepId: step.id,
                stepName: step.name,
                error: step.error
              });
              
              // Attempt retry
              const retryKey = `${workflow.id}-${step.id}`;
              const attempts = this.retryAttempts.get(retryKey) || 0;
              if (attempts < this.maxRetries) {
                await this.retryStep(workflow.id, step.id);
                this.retryAttempts.set(retryKey, attempts + 1);
              }
            }
            hasUpdates = true;
          }
        }
        
        // Calculate overall workflow progress
        const completedSteps = workflow.steps.filter(s => s.status === 'completed').length;
        const totalSteps = workflow.steps.length;
        workflow.progress = Math.round((completedSteps / totalSteps) * 100);
        
        // Check if workflow is complete
        const allCompleted = workflow.steps.every(s => s.status === 'completed');
        const anyFailed = workflow.steps.some(s => s.status === 'failed');
        
        if (allCompleted) {
          await this.completeWorkflow(workflow.id);
          hasUpdates = true;
        } else if (anyFailed && !this.canRetryFailedSteps(workflow)) {
          await this.failWorkflow(workflow.id, 'One or more steps failed');
          hasUpdates = true;
        }
        
        if (hasUpdates) {
          this.emit('workflowProgress', {
            workflowId: workflow.id,
            progress: workflow.progress,
            completedSteps,
            totalSteps
          });
        }
      }
    }
    
    if (hasUpdates) {
      await this.saveWorkflows();
    }
  }

  areDependenciesMet(step, allSteps) {
    if (!step.dependencies || step.dependencies.length === 0) {
      return true;
    }
    
    return step.dependencies.every(depId => {
      const depStep = allSteps.find(s => s.id === depId);
      return depStep && depStep.status === 'completed';
    });
  }

  canRetryFailedSteps(workflow) {
    const failedSteps = workflow.steps.filter(s => s.status === 'failed');
    return failedSteps.some(step => {
      const retryKey = `${workflow.id}-${step.id}`;
      const attempts = this.retryAttempts.get(retryKey) || 0;
      return attempts < this.maxRetries;
    });
  }

  async createWorkflow(workflowData) {
    const newWorkflow = {
      id: `wf-${uuidv4().split('-')[0]}`,
      name: workflowData.name,
      description: workflowData.description || '',
      status: 'pending',
      priority: workflowData.priority || 'medium',
      createdAt: new Date().toISOString(),
      startedAt: null,
      completedAt: null,
      progress: 0,
      experimentId: workflowData.experimentId || null,
      steps: (workflowData.steps || []).map((step, index) => ({
        id: `step-${uuidv4().split('-')[0]}`,
        name: step.name,
        description: step.description || '',
        status: 'pending',
        order: index + 1,
        duration: step.duration || 3600,
        dependencies: step.dependencies || [],
        startedAt: null,
        completedAt: null,
        deviceId: step.deviceId || null,
        parameters: step.parameters || {},
        error: null
      })),
      logs: [{
        timestamp: new Date().toISOString(),
        level: 'info',
        message: 'Workflow created'
      }]
    };
    
    this.workflows.push(newWorkflow);
    await this.saveWorkflows();
    
    this.logAction('info', `Created workflow: ${newWorkflow.id}`);
    this.emit('workflowCreated', { workflowId: newWorkflow.id, name: newWorkflow.name });
    
    return newWorkflow;
  }

  async executeWorkflow(workflowId) {
    const workflow = this.workflows.find(w => w.id === workflowId);
    if (!workflow) {
      throw new Error(`Workflow not found: ${workflowId}`);
    }
    
    if (workflow.status === 'running') {
      throw new Error(`Workflow already running: ${workflowId}`);
    }
    
    workflow.status = 'running';
    workflow.startedAt = new Date().toISOString();
    workflow.logs.push({
      timestamp: new Date().toISOString(),
      level: 'info',
      message: 'Workflow execution started'
    });
    
    this.activeWorkflows.set(workflowId, {
      startTime: Date.now(),
      stepsExecuted: 0
    });
    
    await this.saveWorkflows();
    
    this.logAction('info', `Started workflow execution: ${workflowId}`);
    this.emit('workflowStarted', { workflowId, name: workflow.name });
    
    return workflow;
  }

  async executeStep(workflowId, stepId) {
    const workflow = this.workflows.find(w => w.id === workflowId);
    if (!workflow) {
      throw new Error(`Workflow not found: ${workflowId}`);
    }
    
    const step = workflow.steps.find(s => s.id === stepId);
    if (!step) {
      throw new Error(`Step not found: ${stepId}`);
    }
    
    step.status = 'running';
    step.startedAt = new Date().toISOString();
    
    workflow.logs.push({
      timestamp: new Date().toISOString(),
      level: 'info',
      message: `Step '${step.name}' started`
    });
    
    this.emit('stepStarted', {
      workflowId,
      stepId,
      stepName: step.name,
      deviceId: step.deviceId
    });
    
    return step;
  }

  async retryStep(workflowId, stepId) {
    const workflow = this.workflows.find(w => w.id === workflowId);
    if (!workflow) return;
    
    const step = workflow.steps.find(s => s.id === stepId);
    if (!step) return;
    
    const retryKey = `${workflowId}-${stepId}`;
    const attempts = (this.retryAttempts.get(retryKey) || 0) + 1;
    this.retryAttempts.set(retryKey, attempts);
    
    step.status = 'pending';
    step.error = null;
    
    workflow.logs.push({
      timestamp: new Date().toISOString(),
      level: 'warning',
      message: `Retrying step '${step.name}' (attempt ${attempts}/${this.maxRetries})`
    });
    
    this.logAction('info', `Retrying step ${stepId} in workflow ${workflowId} (attempt ${attempts})`);
    this.emit('stepRetry', {
      workflowId,
      stepId,
      stepName: step.name,
      attempt: attempts
    });
    
    return step;
  }

  async completeWorkflow(workflowId) {
    const workflow = this.workflows.find(w => w.id === workflowId);
    if (!workflow) return;
    
    workflow.status = 'completed';
    workflow.completedAt = new Date().toISOString();
    workflow.progress = 100;
    
    const executionTime = workflow.startedAt 
      ? (new Date(workflow.completedAt).getTime() - new Date(workflow.startedAt).getTime()) / 1000
      : 0;
    
    workflow.logs.push({
      timestamp: new Date().toISOString(),
      level: 'info',
      message: `Workflow completed in ${Math.round(executionTime)}s`
    });
    
    this.activeWorkflows.delete(workflowId);
    
    this.logAction('info', `Completed workflow: ${workflowId}`);
    this.emit('workflowCompleted', {
      workflowId,
      name: workflow.name,
      executionTime,
      stepsCompleted: workflow.steps.length
    });
  }

  async failWorkflow(workflowId, reason) {
    const workflow = this.workflows.find(w => w.id === workflowId);
    if (!workflow) return;
    
    workflow.status = 'failed';
    workflow.completedAt = new Date().toISOString();
    
    workflow.logs.push({
      timestamp: new Date().toISOString(),
      level: 'error',
      message: `Workflow failed: ${reason}`
    });
    
    this.activeWorkflows.delete(workflowId);
    
    this.logAction('error', `Failed workflow: ${workflowId} - ${reason}`);
    this.emit('workflowFailed', {
      workflowId,
      name: workflow.name,
      reason
    });
  }

  async pauseWorkflow(workflowId) {
    const workflow = this.workflows.find(w => w.id === workflowId);
    if (!workflow) {
      throw new Error(`Workflow not found: ${workflowId}`);
    }
    
    if (workflow.status !== 'running') {
      throw new Error(`Cannot pause workflow with status: ${workflow.status}`);
    }
    
    workflow.status = 'paused';
    workflow.logs.push({
      timestamp: new Date().toISOString(),
      level: 'warning',
      message: 'Workflow paused'
    });
    
    await this.saveWorkflows();
    
    this.logAction('info', `Paused workflow: ${workflowId}`);
    this.emit('workflowPaused', { workflowId, name: workflow.name });
    
    return workflow;
  }

  async resumeWorkflow(workflowId) {
    const workflow = this.workflows.find(w => w.id === workflowId);
    if (!workflow) {
      throw new Error(`Workflow not found: ${workflowId}`);
    }
    
    if (workflow.status !== 'paused') {
      throw new Error(`Cannot resume workflow with status: ${workflow.status}`);
    }
    
    workflow.status = 'running';
    workflow.logs.push({
      timestamp: new Date().toISOString(),
      level: 'info',
      message: 'Workflow resumed'
    });
    
    await this.saveWorkflows();
    
    this.logAction('info', `Resumed workflow: ${workflowId}`);
    this.emit('workflowResumed', { workflowId, name: workflow.name });
    
    return workflow;
  }

  generateReport(workflowId) {
    const workflow = this.workflows.find(w => w.id === workflowId);
    if (!workflow) {
      throw new Error(`Workflow not found: ${workflowId}`);
    }
    
    const completedSteps = workflow.steps.filter(s => s.status === 'completed');
    const failedSteps = workflow.steps.filter(s => s.status === 'failed');
    
    const executionTime = workflow.startedAt && workflow.completedAt
      ? (new Date(workflow.completedAt).getTime() - new Date(workflow.startedAt).getTime()) / 1000
      : null;
    
    const stepExecutionTimes = completedSteps.map(step => ({
      stepId: step.id,
      name: step.name,
      duration: step.completedAt && step.startedAt
        ? (new Date(step.completedAt).getTime() - new Date(step.startedAt).getTime()) / 1000
        : null
    }));
    
    const report = {
      workflowId: workflow.id,
      name: workflow.name,
      description: workflow.description,
      status: workflow.status,
      createdAt: workflow.createdAt,
      startedAt: workflow.startedAt,
      completedAt: workflow.completedAt,
      executionTime,
      summary: {
        totalSteps: workflow.steps.length,
        completedSteps: completedSteps.length,
        failedSteps: failedSteps.length,
        pendingSteps: workflow.steps.filter(s => s.status === 'pending').length,
        successRate: workflow.steps.length > 0 
          ? Math.round((completedSteps.length / workflow.steps.length) * 100) 
          : 0
      },
      stepExecutionTimes,
      failedStepsDetails: failedSteps.map(s => ({
        stepId: s.id,
        name: s.name,
        error: s.error
      })),
      logs: workflow.logs,
      generatedAt: new Date().toISOString()
    };
    
    return report;
  }

  getWorkflow(workflowId) {
    return this.workflows.find(w => w.id === workflowId);
  }

  getAllWorkflows(filters = {}) {
    let results = [...this.workflows];
    
    if (filters.status) {
      results = results.filter(w => w.status === filters.status);
    }
    if (filters.priority) {
      results = results.filter(w => w.priority === filters.priority);
    }
    if (filters.experimentId) {
      results = results.filter(w => w.experimentId === filters.experimentId);
    }
    
    return results;
  }

  async deleteWorkflow(workflowId) {
    const index = this.workflows.findIndex(w => w.id === workflowId);
    if (index === -1) {
      throw new Error(`Workflow not found: ${workflowId}`);
    }
    
    const workflow = this.workflows[index];
    if (workflow.status === 'running') {
      throw new Error(`Cannot delete running workflow: ${workflowId}`);
    }
    
    this.workflows.splice(index, 1);
    await this.saveWorkflows();
    
    this.logAction('info', `Deleted workflow: ${workflowId}`);
    this.emit('workflowDeleted', { workflowId });
    
    return { success: true, workflowId };
  }

  getStats() {
    const stats = {
      total: this.workflows.length,
      byStatus: {},
      byPriority: {},
      runningCount: 0,
      averageCompletionTime: 0,
      successRate: 0
    };
    
    let totalCompletionTime = 0;
    let completedCount = 0;
    
    this.workflows.forEach(workflow => {
      stats.byStatus[workflow.status] = (stats.byStatus[workflow.status] || 0) + 1;
      stats.byPriority[workflow.priority] = (stats.byPriority[workflow.priority] || 0) + 1;
      
      if (workflow.status === 'running') {
        stats.runningCount++;
      }
      
      if (workflow.status === 'completed' && workflow.startedAt && workflow.completedAt) {
        const duration = (new Date(workflow.completedAt).getTime() - new Date(workflow.startedAt).getTime()) / 1000;
        totalCompletionTime += duration;
        completedCount++;
      }
    });
    
    if (completedCount > 0) {
      stats.averageCompletionTime = Math.round(totalCompletionTime / completedCount);
    }
    
    const completedWorkflows = this.workflows.filter(w => w.status === 'completed').length;
    const totalFinished = completedWorkflows + this.workflows.filter(w => w.status === 'failed').length;
    stats.successRate = totalFinished > 0 
      ? Math.round((completedWorkflows / totalFinished) * 100) 
      : 0;
    
    return stats;
  }

  logAction(level, message) {
    const timestamp = new Date().toISOString();
    console.log(`[${timestamp}] [${this.name}] [${level.toUpperCase()}] ${message}`);
    this.emit('log', { timestamp, level, message, agent: this.name });
  }
}

module.exports = WorkflowAgent;
