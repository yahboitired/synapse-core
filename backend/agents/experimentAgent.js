/**
 * SYNAPSE CORE - Experiment Agent
 * Manages experiment lifecycle: create, start, pause, stop experiments
 * Tracks experiment progress and generates mock experiment data
 */

const EventEmitter = require('events');
const fs = require('fs').promises;
const path = require('path');
const { v4: uuidv4 } = require('uuid');

class ExperimentAgent extends EventEmitter {
  constructor(options = {}) {
    super();
    this.name = 'ExperimentAgent';
    this.status = 'idle';
    this.dataPath = options.dataPath || path.join(__dirname, '../data/experiments.json');
    this.updateInterval = options.updateInterval || 5000;
    this.intervalId = null;
    this.experiments = [];
    this.runningExperiments = new Map();
    
    // Bind methods
    this.initialize = this.initialize.bind(this);
    this.start = this.start.bind(this);
    this.stop = this.stop.bind(this);
    this.loadExperiments = this.loadExperiments.bind(this);
    this.saveExperiments = this.saveExperiments.bind(this);
    this.processExperiments = this.processExperiments.bind(this);
    this.createExperiment = this.createExperiment.bind(this);
    this.startExperiment = this.startExperiment.bind(this);
    this.pauseExperiment = this.pauseExperiment.bind(this);
    this.stopExperiment = this.stopExperiment.bind(this);
    this.updateExperimentProgress = this.updateExperimentProgress.bind(this);
    this.generateMockData = this.generateMockData.bind(this);
    this.logAction = this.logAction.bind(this);
  }

  async initialize() {
    this.logAction('info', 'Initializing Experiment Agent...');
    await this.loadExperiments();
    this.status = 'ready';
    this.emit('initialized', { agent: this.name, status: this.status });
    this.logAction('info', 'Experiment Agent initialized successfully');
    return this;
  }

  start() {
    if (this.intervalId) {
      this.logAction('warn', 'Experiment Agent already running');
      return;
    }
    
    this.status = 'running';
    this.logAction('info', 'Experiment Agent started');
    this.emit('started', { agent: this.name, timestamp: new Date().toISOString() });
    
    // Start the main processing loop
    this.intervalId = setInterval(() => {
      this.processExperiments();
    }, this.updateInterval);
    
    // Process immediately on start
    this.processExperiments();
  }

  stop() {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
    this.status = 'stopped';
    this.logAction('info', 'Experiment Agent stopped');
    this.emit('stopped', { agent: this.name, timestamp: new Date().toISOString() });
  }

  async loadExperiments() {
    try {
      const data = await fs.readFile(this.dataPath, 'utf8');
      const parsed = JSON.parse(data);
      this.experiments = parsed.experiments || [];
      this.logAction('info', `Loaded ${this.experiments.length} experiments`);
    } catch (error) {
      this.logAction('error', `Failed to load experiments: ${error.message}`);
      this.experiments = [];
    }
  }

  async saveExperiments() {
    try {
      await fs.writeFile(this.dataPath, JSON.stringify({ experiments: this.experiments }, null, 2));
      this.emit('dataUpdated', { type: 'experiments', count: this.experiments.length });
    } catch (error) {
      this.logAction('error', `Failed to save experiments: ${error.message}`);
    }
  }

  async processExperiments() {
    let hasUpdates = false;
    
    for (const experiment of this.experiments) {
      if (experiment.status === 'running') {
        // Update progress for running experiments
        const progressIncrement = Math.random() * 2; // 0-2% progress per cycle
        const newProgress = Math.min(experiment.progress + progressIncrement, 99);
        
        if (newProgress !== experiment.progress) {
          experiment.progress = Math.round(newProgress * 10) / 10;
          
          // Generate mock data points
          experiment.results.dataPoints += Math.floor(Math.random() * 50);
          
          // Add periodic logs
          if (Math.random() < 0.1) {
            experiment.logs.push({
              timestamp: new Date().toISOString(),
              level: 'info',
              message: `Progress update: ${experiment.progress}% complete`
            });
          }
          
          this.emit('experimentProgress', {
            experimentId: experiment.id,
            progress: experiment.progress,
            dataPoints: experiment.results.dataPoints
          });
          
          hasUpdates = true;
        }
        
        // Simulate completion (rare chance)
        if (experiment.progress >= 99 && Math.random() < 0.05) {
          await this.completeExperiment(experiment.id);
          hasUpdates = true;
        }
        
        // Simulate random failures (very rare)
        if (Math.random() < 0.001) {
          await this.failExperiment(experiment.id, 'Unexpected error during execution');
          hasUpdates = true;
        }
      }
    }
    
    if (hasUpdates) {
      await this.saveExperiments();
    }
  }

  async createExperiment(experimentData) {
    const newExperiment = {
      id: `exp-${uuidv4().split('-')[0]}`,
      name: experimentData.name,
      description: experimentData.description || '',
      type: experimentData.type || 'general',
      status: 'pending',
      priority: experimentData.priority || 'medium',
      createdAt: new Date().toISOString(),
      startedAt: null,
      completedAt: null,
      progress: 0,
      researcher: experimentData.researcher,
      deviceIds: experimentData.deviceIds || [],
      workflowId: experimentData.workflowId || null,
      parameters: experimentData.parameters || {},
      results: {
        successRate: null,
        dataPoints: 0
      },
      logs: [{
        timestamp: new Date().toISOString(),
        level: 'info',
        message: 'Experiment created'
      }]
    };
    
    this.experiments.push(newExperiment);
    await this.saveExperiments();
    
    this.logAction('info', `Created experiment: ${newExperiment.id}`);
    this.emit('experimentCreated', { experimentId: newExperiment.id, name: newExperiment.name });
    
    return newExperiment;
  }

  async startExperiment(experimentId) {
    const experiment = this.experiments.find(e => e.id === experimentId);
    if (!experiment) {
      throw new Error(`Experiment not found: ${experimentId}`);
    }
    
    if (experiment.status === 'running') {
      throw new Error(`Experiment already running: ${experimentId}`);
    }
    
    experiment.status = 'running';
    experiment.startedAt = new Date().toISOString();
    experiment.logs.push({
      timestamp: new Date().toISOString(),
      level: 'info',
      message: 'Experiment started'
    });
    
    await this.saveExperiments();
    
    this.logAction('info', `Started experiment: ${experimentId}`);
    this.emit('experimentStarted', { experimentId, name: experiment.name });
    
    return experiment;
  }

  async pauseExperiment(experimentId) {
    const experiment = this.experiments.find(e => e.id === experimentId);
    if (!experiment) {
      throw new Error(`Experiment not found: ${experimentId}`);
    }
    
    if (experiment.status !== 'running') {
      throw new Error(`Cannot pause experiment with status: ${experiment.status}`);
    }
    
    experiment.status = 'paused';
    experiment.logs.push({
      timestamp: new Date().toISOString(),
      level: 'warning',
      message: 'Experiment paused by user'
    });
    
    await this.saveExperiments();
    
    this.logAction('info', `Paused experiment: ${experimentId}`);
    this.emit('experimentPaused', { experimentId, name: experiment.name });
    
    return experiment;
  }

  async stopExperiment(experimentId) {
    const experiment = this.experiments.find(e => e.id === experimentId);
    if (!experiment) {
      throw new Error(`Experiment not found: ${experimentId}`);
    }
    
    if (experiment.status !== 'running' && experiment.status !== 'paused') {
      throw new Error(`Cannot stop experiment with status: ${experiment.status}`);
    }
    
    experiment.status = 'completed';
    experiment.completedAt = new Date().toISOString();
    experiment.progress = 100;
    experiment.results.successRate = Math.round((Math.random() * 20 + 80) * 10) / 10; // 80-100%
    experiment.logs.push({
      timestamp: new Date().toISOString(),
      level: 'info',
      message: 'Experiment stopped by user'
    });
    
    await this.saveExperiments();
    
    this.logAction('info', `Stopped experiment: ${experimentId}`);
    this.emit('experimentStopped', { experimentId, name: experiment.name });
    
    return experiment;
  }

  async completeExperiment(experimentId) {
    const experiment = this.experiments.find(e => e.id === experimentId);
    if (!experiment) return;
    
    experiment.status = 'completed';
    experiment.completedAt = new Date().toISOString();
    experiment.progress = 100;
    experiment.results.successRate = Math.round((Math.random() * 15 + 85) * 10) / 10; // 85-100%
    experiment.logs.push({
      timestamp: new Date().toISOString(),
      level: 'info',
      message: 'Experiment completed successfully'
    });
    
    this.logAction('info', `Completed experiment: ${experimentId}`);
    this.emit('experimentCompleted', { experimentId, name: experiment.name });
  }

  async failExperiment(experimentId, reason) {
    const experiment = this.experiments.find(e => e.id === experimentId);
    if (!experiment) return;
    
    experiment.status = 'failed';
    experiment.completedAt = new Date().toISOString();
    experiment.results.successRate = 0;
    experiment.results.error = reason;
    experiment.logs.push({
      timestamp: new Date().toISOString(),
      level: 'error',
      message: `Experiment failed: ${reason}`
    });
    
    this.logAction('error', `Failed experiment: ${experimentId} - ${reason}`);
    this.emit('experimentFailed', { experimentId, name: experiment.name, reason });
  }

  async updateExperimentProgress(experimentId, progress) {
    const experiment = this.experiments.find(e => e.id === experimentId);
    if (!experiment) {
      throw new Error(`Experiment not found: ${experimentId}`);
    }
    
    experiment.progress = Math.min(Math.max(progress, 0), 100);
    await this.saveExperiments();
    
    this.emit('experimentProgress', { experimentId, progress: experiment.progress });
    return experiment;
  }

  generateMockData(experimentType) {
    const dataTypes = {
      genetic: ['sequence_reads', 'mutation_rates', 'expression_levels'],
      structural: ['diffraction_patterns', 'electron_density', 'refinement_stats'],
      screening: ['hit_rates', 'ic50_values', 'z_scores'],
      analytical: ['spectra', 'chromatograms', 'peak_areas'],
      cellular: ['viability', 'proliferation', 'morphology'],
      synthesis: ['yield', 'purity', 'characterization'],
      sequencing: ['read_counts', 'quality_scores', 'coverage'],
      biochemical: ['kinetic_params', 'binding_affinity', 'enzyme_activity'],
      imaging: ['image_stacks', 'intensity_maps', 'segmentation'],
      default: ['measurements', 'time_series', 'statistics']
    };
    
    const types = dataTypes[experimentType] || dataTypes.default;
    const mockData = {};
    
    types.forEach(type => {
      mockData[type] = Array.from({ length: 100 }, () => ({
        timestamp: new Date().toISOString(),
        value: Math.random() * 100
      }));
    });
    
    return mockData;
  }

  getExperiment(experimentId) {
    return this.experiments.find(e => e.id === experimentId);
  }

  getAllExperiments(filters = {}) {
    let results = [...this.experiments];
    
    if (filters.status) {
      results = results.filter(e => e.status === filters.status);
    }
    if (filters.type) {
      results = results.filter(e => e.type === filters.type);
    }
    if (filters.priority) {
      results = results.filter(e => e.priority === filters.priority);
    }
    if (filters.researcher) {
      results = results.filter(e => e.researcher === filters.researcher);
    }
    
    return results;
  }

  async deleteExperiment(experimentId) {
    const index = this.experiments.findIndex(e => e.id === experimentId);
    if (index === -1) {
      throw new Error(`Experiment not found: ${experimentId}`);
    }
    
    const experiment = this.experiments[index];
    if (experiment.status === 'running') {
      throw new Error(`Cannot delete running experiment: ${experimentId}`);
    }
    
    this.experiments.splice(index, 1);
    await this.saveExperiments();
    
    this.logAction('info', `Deleted experiment: ${experimentId}`);
    this.emit('experimentDeleted', { experimentId });
    
    return { success: true, experimentId };
  }

  getStats() {
    const stats = {
      total: this.experiments.length,
      byStatus: {},
      byType: {},
      runningCount: 0
    };
    
    this.experiments.forEach(exp => {
      stats.byStatus[exp.status] = (stats.byStatus[exp.status] || 0) + 1;
      stats.byType[exp.type] = (stats.byType[exp.type] || 0) + 1;
      if (exp.status === 'running') stats.runningCount++;
    });
    
    return stats;
  }

  logAction(level, message) {
    const timestamp = new Date().toISOString();
    console.log(`[${timestamp}] [${this.name}] [${level.toUpperCase()}] ${message}`);
    this.emit('log', { timestamp, level, message, agent: this.name });
  }
}

module.exports = ExperimentAgent;
