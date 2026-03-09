/**
 * SYNAPSE CORE - Device Agent
 * Manages hardware devices: monitor status, track metrics, simulate operations
 * Handles device registration/deregistration and health monitoring
 */

const EventEmitter = require('events');
const fs = require('fs').promises;
const path = require('path');
const { v4: uuidv4 } = require('uuid');

class DeviceAgent extends EventEmitter {
  constructor(options = {}) {
    super();
    this.name = 'DeviceAgent';
    this.status = 'idle';
    this.dataPath = options.dataPath || path.join(__dirname, '../data/devices.json');
    this.updateInterval = options.updateInterval || 3000;
    this.intervalId = null;
    this.devices = [];
    
    // Bind methods
    this.initialize = this.initialize.bind(this);
    this.start = this.start.bind(this);
    this.stop = this.stop.bind(this);
    this.loadDevices = this.loadDevices.bind(this);
    this.saveDevices = this.saveDevices.bind(this);
    this.processDevices = this.processDevices.bind(this);
    this.registerDevice = this.registerDevice.bind(this);
    this.deregisterDevice = this.deregisterDevice.bind(this);
    this.updateDeviceStatus = this.updateDeviceStatus.bind(this);
    this.updateDeviceMetrics = this.updateDeviceMetrics.bind(this);
    this.simulateDeviceOperation = this.simulateDeviceOperation.bind(this);
    this.checkDeviceHealth = this.checkDeviceHealth.bind(this);
    this.logAction = this.logAction.bind(this);
  }

  async initialize() {
    this.logAction('info', 'Initializing Device Agent...');
    await this.loadDevices();
    this.status = 'ready';
    this.emit('initialized', { agent: this.name, status: this.status });
    this.logAction('info', 'Device Agent initialized successfully');
    return this;
  }

  start() {
    if (this.intervalId) {
      this.logAction('warn', 'Device Agent already running');
      return;
    }
    
    this.status = 'running';
    this.logAction('info', 'Device Agent started');
    this.emit('started', { agent: this.name, timestamp: new Date().toISOString() });
    
    // Start the main processing loop
    this.intervalId = setInterval(() => {
      this.processDevices();
    }, this.updateInterval);
    
    // Process immediately on start
    this.processDevices();
  }

  stop() {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
    this.status = 'stopped';
    this.logAction('info', 'Device Agent stopped');
    this.emit('stopped', { agent: this.name, timestamp: new Date().toISOString() });
  }

  async loadDevices() {
    try {
      const data = await fs.readFile(this.dataPath, 'utf8');
      const parsed = JSON.parse(data);
      this.devices = parsed.devices || [];
      this.logAction('info', `Loaded ${this.devices.length} devices`);
    } catch (error) {
      this.logAction('error', `Failed to load devices: ${error.message}`);
      this.devices = [];
    }
  }

  async saveDevices() {
    try {
      await fs.writeFile(this.dataPath, JSON.stringify({ devices: this.devices }, null, 2));
      this.emit('dataUpdated', { type: 'devices', count: this.devices.length });
    } catch (error) {
      this.logAction('error', `Failed to save devices: ${error.message}`);
    }
  }

  async processDevices() {
    let hasUpdates = false;
    
    for (const device of this.devices) {
      // Update metrics for all devices
      const updatedMetrics = this.simulateDeviceMetrics(device);
      
      if (JSON.stringify(updatedMetrics) !== JSON.stringify(device.metrics)) {
        device.metrics = updatedMetrics;
        hasUpdates = true;
      }
      
      // Check device health
      const healthStatus = this.checkDeviceHealth(device);
      if (healthStatus !== device.health) {
        device.health = healthStatus;
        hasUpdates = true;
        
        if (healthStatus === 'critical') {
          this.emit('deviceAlert', {
            deviceId: device.id,
            severity: 'critical',
            message: `Device ${device.name} health is critical`
          });
        }
      }
      
      // Simulate status changes for online devices
      if (device.status === 'online' && Math.random() < 0.001) {
        device.status = 'busy';
        device.currentExperiment = `exp-${Math.floor(Math.random() * 1000)}`;
        this.emit('deviceStatusChanged', {
          deviceId: device.id,
          oldStatus: 'online',
          newStatus: 'busy',
          experimentId: device.currentExperiment
        });
        hasUpdates = true;
      } else if (device.status === 'busy' && Math.random() < 0.002) {
        device.status = 'online';
        device.currentExperiment = null;
        this.emit('deviceStatusChanged', {
          deviceId: device.id,
          oldStatus: 'busy',
          newStatus: 'online'
        });
        hasUpdates = true;
      }
      
      // Update uptime
      if (device.status !== 'offline') {
        device.metrics.uptime = (device.metrics.uptime || 0) + (this.updateInterval / 1000);
      }
    }
    
    if (hasUpdates) {
      await this.saveDevices();
    }
  }

  simulateDeviceMetrics(device) {
    const metrics = { ...device.metrics };
    
    // Simulate temperature fluctuations
    if (metrics.temperature !== undefined && metrics.targetTemperature !== undefined) {
      const fluctuation = (Math.random() - 0.5) * 0.5;
      metrics.temperature = Math.round((metrics.targetTemperature + fluctuation) * 10) / 10;
    }
    
    // Simulate utilization changes
    if (metrics.utilization !== undefined) {
      const change = (Math.random() - 0.5) * 5;
      metrics.utilization = Math.min(Math.max(Math.round(metrics.utilization + change), 0), 100);
    }
    
    // Simulate RPM for centrifuges/stirrers
    if (metrics.rpm !== undefined && device.status === 'busy') {
      const targetRpm = 300 + Math.random() * 700;
      metrics.rpm = Math.round(targetRpm);
    } else if (metrics.rpm !== undefined) {
      metrics.rpm = 0;
    }
    
    // Simulate pressure for HPLC
    if (metrics.pressure !== undefined) {
      const pressureChange = (Math.random() - 0.5) * 10;
      metrics.pressure = Math.round(Math.max(0, metrics.pressure + pressureChange));
    }
    
    // Simulate flow rate
    if (metrics.flowRate !== undefined) {
      metrics.flowRate = Math.round((0.8 + Math.random() * 0.4) * 10) / 10;
    }
    
    // Simulate vacuum for mass spec/EM
    if (metrics.vacuum !== undefined) {
      metrics.vacuum = metrics.vacuum * (0.9999 + Math.random() * 0.0002);
    }
    
    // Simulate CO2 for incubators
    if (metrics.co2 !== undefined) {
      metrics.co2 = Math.round((5.0 + (Math.random() - 0.5) * 0.2) * 10) / 10;
    }
    
    // Simulate humidity
    if (metrics.humidity !== undefined) {
      metrics.humidity = Math.round(Math.min(100, Math.max(0, metrics.humidity + (Math.random() - 0.5) * 2)));
    }
    
    // Simulate samples analyzed/read counts
    if (metrics.samplesAnalyzed !== undefined && device.status === 'busy') {
      metrics.samplesAnalyzed += Math.floor(Math.random() * 3);
    }
    
    if (metrics.readsGenerated !== undefined && device.status === 'busy') {
      metrics.readsGenerated += Math.floor(Math.random() * 1000000);
    }
    
    if (metrics.platesProcessed !== undefined && device.status === 'busy') {
      if (Math.random() < 0.01) {
        metrics.platesProcessed += 1;
      }
    }
    
    if (metrics.readsCompleted !== undefined && device.status === 'busy') {
      metrics.readsCompleted += Math.floor(Math.random() * 10);
    }
    
    return metrics;
  }

  checkDeviceHealth(device) {
    const alerts = device.alerts || [];
    
    // Check for critical conditions
    if (device.status === 'offline') {
      return 'critical';
    }
    
    if (alerts.some(a => a.includes('Calibration overdue') || a.includes('maintenance'))) {
      return 'critical';
    }
    
    // Check for warning conditions
    if (alerts.length > 0) {
      return 'warning';
    }
    
    if (device.metrics.temperature && device.metrics.targetTemperature) {
      const tempDiff = Math.abs(device.metrics.temperature - device.metrics.targetTemperature);
      if (tempDiff > 2) {
        return 'warning';
      }
    }
    
    // Check next maintenance
    if (device.nextMaintenance) {
      const nextMaint = new Date(device.nextMaintenance);
      const now = new Date();
      const daysUntil = (nextMaint - now) / (1000 * 60 * 60 * 24);
      if (daysUntil < 7) {
        return 'warning';
      }
    }
    
    return 'good';
  }

  async registerDevice(deviceData) {
    const newDevice = {
      id: `dev-${uuidv4().split('-')[0]}`,
      name: deviceData.name,
      type: deviceData.type,
      manufacturer: deviceData.manufacturer || 'Unknown',
      model: deviceData.model || 'Unknown',
      status: 'online',
      location: deviceData.location || 'Unassigned',
      lastMaintenance: new Date().toISOString(),
      nextMaintenance: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString(),
      metrics: {
        temperature: deviceData.defaultTemp || 22.0,
        utilization: 0,
        uptime: 0,
        ...deviceData.initialMetrics
      },
      capabilities: deviceData.capabilities || [],
      currentExperiment: null,
      health: 'good',
      alerts: []
    };
    
    this.devices.push(newDevice);
    await this.saveDevices();
    
    this.logAction('info', `Registered device: ${newDevice.id} - ${newDevice.name}`);
    this.emit('deviceRegistered', { deviceId: newDevice.id, name: newDevice.name });
    
    return newDevice;
  }

  async deregisterDevice(deviceId) {
    const index = this.devices.findIndex(d => d.id === deviceId);
    if (index === -1) {
      throw new Error(`Device not found: ${deviceId}`);
    }
    
    const device = this.devices[index];
    if (device.status === 'busy') {
      throw new Error(`Cannot deregister busy device: ${deviceId}`);
    }
    
    this.devices.splice(index, 1);
    await this.saveDevices();
    
    this.logAction('info', `Deregistered device: ${deviceId}`);
    this.emit('deviceDeregistered', { deviceId });
    
    return { success: true, deviceId };
  }

  async updateDeviceStatus(deviceId, newStatus, options = {}) {
    const device = this.devices.find(d => d.id === deviceId);
    if (!device) {
      throw new Error(`Device not found: ${deviceId}`);
    }
    
    const oldStatus = device.status;
    device.status = newStatus;
    
    if (options.experimentId !== undefined) {
      device.currentExperiment = options.experimentId;
    }
    
    await this.saveDevices();
    
    this.logAction('info', `Device ${deviceId} status: ${oldStatus} -> ${newStatus}`);
    this.emit('deviceStatusChanged', {
      deviceId,
      oldStatus,
      newStatus,
      experimentId: device.currentExperiment
    });
    
    return device;
  }

  async updateDeviceMetrics(deviceId, metrics) {
    const device = this.devices.find(d => d.id === deviceId);
    if (!device) {
      throw new Error(`Device not found: ${deviceId}`);
    }
    
    device.metrics = { ...device.metrics, ...metrics };
    await this.saveDevices();
    
    this.emit('deviceMetricsUpdated', { deviceId, metrics: device.metrics });
    return device;
  }

  async simulateDeviceOperation(deviceId, operation, parameters = {}) {
    const device = this.devices.find(d => d.id === deviceId);
    if (!device) {
      throw new Error(`Device not found: ${deviceId}`);
    }
    
    if (device.status === 'offline') {
      throw new Error(`Device is offline: ${deviceId}`);
    }
    
    this.logAction('info', `Simulating operation '${operation}' on device ${deviceId}`);
    
    // Simulate operation duration
    const duration = parameters.duration || 1000;
    
    // Emit operation started
    this.emit('deviceOperationStarted', {
      deviceId,
      operation,
      parameters,
      timestamp: new Date().toISOString()
    });
    
    // Simulate async operation
    await new Promise(resolve => setTimeout(resolve, duration));
    
    // Generate mock results
    const results = {
      success: Math.random() > 0.05, // 95% success rate
      operation,
      duration,
      timestamp: new Date().toISOString(),
      data: this.generateOperationData(operation, device.type)
    };
    
    // Emit operation completed
    this.emit('deviceOperationCompleted', {
      deviceId,
      operation,
      results
    });
    
    return results;
  }

  generateOperationData(operation, deviceType) {
    const dataGenerators = {
      'measure': () => ({ value: Math.random() * 100, unit: 'AU' }),
      'scan': () => ({ spectrum: Array.from({ length: 1000 }, () => Math.random() * 1000) }),
      'read': () => ({ reads: Math.floor(Math.random() * 1000000) }),
      'capture': () => ({ image: `img_${Date.now()}.tif`, resolution: '2048x2048' }),
      'analyze': () => ({ peaks: Math.floor(Math.random() * 50), quality: Math.random() }),
      'mix': () => ({ rpm: 300 + Math.floor(Math.random() * 700), duration: 60 }),
      'heat': () => ({ temperature: 37 + Math.random() * 63, rampRate: 2.5 }),
      'cool': () => ({ temperature: 4 - Math.random() * 10, rampRate: 3.0 })
    };
    
    const generator = dataGenerators[operation] || dataGenerators['measure'];
    return generator();
  }

  getDevice(deviceId) {
    return this.devices.find(d => d.id === deviceId);
  }

  getAllDevices(filters = {}) {
    let results = [...this.devices];
    
    if (filters.status) {
      results = results.filter(d => d.status === filters.status);
    }
    if (filters.type) {
      results = results.filter(d => d.type === filters.type);
    }
    if (filters.health) {
      results = results.filter(d => d.health === filters.health);
    }
    if (filters.location) {
      results = results.filter(d => d.location.includes(filters.location));
    }
    
    return results;
  }

  getDeviceMetrics(deviceId) {
    const device = this.devices.find(d => d.id === deviceId);
    if (!device) {
      throw new Error(`Device not found: ${deviceId}`);
    }
    return device.metrics;
  }

  getDeviceHistory(deviceId, hours = 24) {
    // In a real system, this would query historical data
    // For now, generate mock historical data
    const dataPoints = Math.min(hours * 12, 288); // 5-minute intervals
    return Array.from({ length: dataPoints }, (_, i) => ({
      timestamp: new Date(Date.now() - (dataPoints - i) * 5 * 60 * 1000).toISOString(),
      temperature: 37 + (Math.random() - 0.5) * 2,
      utilization: Math.random() * 100
    }));
  }

  async scheduleMaintenance(deviceId, maintenanceDate) {
    const device = this.devices.find(d => d.id === deviceId);
    if (!device) {
      throw new Error(`Device not found: ${deviceId}`);
    }
    
    device.nextMaintenance = maintenanceDate;
    await this.saveDevices();
    
    this.logAction('info', `Scheduled maintenance for device ${deviceId} on ${maintenanceDate}`);
    this.emit('maintenanceScheduled', { deviceId, maintenanceDate });
    
    return device;
  }

  getStats() {
    const stats = {
      total: this.devices.length,
      byStatus: {},
      byType: {},
      byHealth: {},
      averageUtilization: 0,
      totalUptime: 0
    };
    
    let totalUtil = 0;
    
    this.devices.forEach(device => {
      stats.byStatus[device.status] = (stats.byStatus[device.status] || 0) + 1;
      stats.byType[device.type] = (stats.byType[device.type] || 0) + 1;
      stats.byHealth[device.health] = (stats.byHealth[device.health] || 0) + 1;
      totalUtil += device.metrics.utilization || 0;
      stats.totalUptime += device.metrics.uptime || 0;
    });
    
    stats.averageUtilization = this.devices.length > 0 
      ? Math.round((totalUtil / this.devices.length) * 10) / 10 
      : 0;
    
    return stats;
  }

  logAction(level, message) {
    const timestamp = new Date().toISOString();
    console.log(`[${timestamp}] [${this.name}] [${level.toUpperCase()}] ${message}`);
    this.emit('log', { timestamp, level, message, agent: this.name });
  }
}

module.exports = DeviceAgent;
