/**
 * SYNAPSE CORE - Data Agent
 * Manages data flow: process streams, store datasets, generate visualizations
 * Handles data transformations and caching
 */

const EventEmitter = require('events');
const fs = require('fs').promises;
const path = require('path');
const { v4: uuidv4 } = require('uuid');

class DataAgent extends EventEmitter {
  constructor(options = {}) {
    super();
    this.name = 'DataAgent';
    this.status = 'idle';
    this.dataPath = options.dataPath || path.join(__dirname, '../data');
    this.cacheDir = options.cacheDir || path.join(__dirname, '../cache');
    this.updateInterval = options.updateInterval || 6000;
    this.intervalId = null;
    this.dataStreams = new Map();
    this.datasets = new Map();
    this.cache = new Map();
    this.maxCacheSize = 1000;
    
    // Bind methods
    this.initialize = this.initialize.bind(this);
    this.start = this.start.bind(this);
    this.stop = this.stop.bind(this);
    this.processDataStreams = this.processDataStreams.bind(this);
    this.createDataStream = this.createDataStream.bind(this);
    this.processStreamData = this.processStreamData.bind(this);
    this.storeDataset = this.storeDataset.bind(this);
    this.retrieveDataset = this.retrieveDataset.bind(this);
    this.transformData = this.transformData.bind(this);
    this.generateVisualization = this.generateVisualization.bind(this);
    this.cacheData = this.cacheData.bind(this);
    this.getCachedData = this.getCachedData.bind(this);
    this.logAction = this.logAction.bind(this);
  }

  async initialize() {
    this.logAction('info', 'Initializing Data Agent...');
    
    // Ensure cache directory exists
    try {
      await fs.mkdir(this.cacheDir, { recursive: true });
    } catch (error) {
      this.logAction('warn', `Cache directory creation failed: ${error.message}`);
    }
    
    this.status = 'ready';
    this.emit('initialized', { agent: this.name, status: this.status });
    this.logAction('info', 'Data Agent initialized successfully');
    return this;
  }

  start() {
    if (this.intervalId) {
      this.logAction('warn', 'Data Agent already running');
      return;
    }
    
    this.status = 'running';
    this.logAction('info', 'Data Agent started');
    this.emit('started', { agent: this.name, timestamp: new Date().toISOString() });
    
    // Start the main processing loop
    this.intervalId = setInterval(() => {
      this.processDataStreams();
    }, this.updateInterval);
    
    // Process immediately on start
    this.processDataStreams();
  }

  stop() {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
    this.status = 'stopped';
    this.logAction('info', 'Data Agent stopped');
    this.emit('stopped', { agent: this.name, timestamp: new Date().toISOString() });
  }

  async processDataStreams() {
    // Process active data streams
    for (const [streamId, stream] of this.dataStreams) {
      if (stream.status === 'active') {
        // Generate new data points based on stream configuration
        const newData = this.generateStreamData(stream);
        
        if (newData.length > 0) {
          stream.data.push(...newData);
          stream.lastUpdate = new Date().toISOString();
          
          // Keep only last 1000 data points per stream
          if (stream.data.length > 1000) {
            stream.data = stream.data.slice(-1000);
          }
          
          // Emit data update
          this.emit('streamData', {
            streamId,
            dataPoints: newData.length,
            totalPoints: stream.data.length
          });
          
          // Process and transform data
          const processedData = await this.processStreamData(streamId, newData);
          
          // Cache processed data
          this.cacheData(`stream:${streamId}:processed`, processedData);
        }
      }
    }
    
    // Clean up old cache entries
    this.cleanupCache();
  }

  generateStreamData(stream) {
    const dataPoints = [];
    const numPoints = Math.floor(Math.random() * 5) + 1; // 1-5 points per cycle
    
    for (let i = 0; i < numPoints; i++) {
      const dataPoint = {
        timestamp: new Date().toISOString(),
        source: stream.source
      };
      
      // Generate values based on stream type
      stream.metrics.forEach(metric => {
        switch (metric.type) {
          case 'temperature':
            dataPoint[metric.name] = metric.baseValue + (Math.random() - 0.5) * metric.variance;
            break;
          case 'pressure':
            dataPoint[metric.name] = metric.baseValue + (Math.random() - 0.5) * metric.variance;
            break;
          case 'count':
            dataPoint[metric.name] = Math.floor(Math.random() * metric.maxValue);
            break;
          case 'percentage':
            dataPoint[metric.name] = Math.random() * 100;
            break;
          case 'signal':
            dataPoint[metric.name] = Math.random() * metric.maxValue;
            break;
          default:
            dataPoint[metric.name] = Math.random() * 100;
        }
      });
      
      dataPoints.push(dataPoint);
    }
    
    return dataPoints;
  }

  createDataStream(config) {
    const streamId = `stream-${uuidv4().split('-')[0]}`;
    
    const stream = {
      id: streamId,
      name: config.name,
      description: config.description || '',
      source: config.source,
      sourceType: config.sourceType || 'device',
      sourceId: config.sourceId,
      status: 'active',
      createdAt: new Date().toISOString(),
      lastUpdate: null,
      metrics: config.metrics || [{ name: 'value', type: 'signal', maxValue: 100 }],
      data: [],
      metadata: config.metadata || {}
    };
    
    this.dataStreams.set(streamId, stream);
    
    this.logAction('info', `Created data stream: ${streamId}`);
    this.emit('streamCreated', { streamId, name: stream.name, source: stream.source });
    
    return stream;
  }

  async processStreamData(streamId, rawData) {
    const stream = this.dataStreams.get(streamId);
    if (!stream) {
      throw new Error(`Stream not found: ${streamId}`);
    }
    
    // Apply processing pipeline
    const processedData = rawData.map(point => {
      const processed = { ...point };
      
      // Add computed fields
      processed._processed = true;
      processed._processTime = new Date().toISOString();
      
      // Apply smoothing if configured
      if (stream.smoothing) {
        // Simple moving average would go here
        processed._smoothed = true;
      }
      
      // Add quality flags
      processed._quality = this.assessDataQuality(point);
      
      return processed;
    });
    
    this.emit('dataProcessed', {
      streamId,
      inputCount: rawData.length,
      outputCount: processedData.length
    });
    
    return processedData;
  }

  assessDataQuality(dataPoint) {
    // Simple quality assessment
    let quality = 'good';
    
    // Check for missing values
    if (Object.values(dataPoint).some(v => v === null || v === undefined)) {
      quality = 'poor';
    }
    
    // Check for outliers (values > 3 standard deviations)
    const values = Object.entries(dataPoint)
      .filter(([key]) => !key.startsWith('_') && typeof dataPoint[key] === 'number')
      .map(([, value]) => value);
    
    const mean = values.reduce((a, b) => a + b, 0) / values.length;
    const std = Math.sqrt(values.reduce((sq, n) => sq + Math.pow(n - mean, 2), 0) / values.length);
    
    if (values.some(v => Math.abs(v - mean) > 3 * std)) {
      quality = quality === 'poor' ? 'poor' : 'fair';
    }
    
    return quality;
  }

  async storeDataset(datasetData) {
    const datasetId = `dataset-${uuidv4().split('-')[0]}`;
    
    const dataset = {
      id: datasetId,
      name: datasetData.name,
      description: datasetData.description || '',
      type: datasetData.type || 'generic',
      source: datasetData.source,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      size: JSON.stringify(datasetData.data).length,
      rowCount: Array.isArray(datasetData.data) ? datasetData.data.length : 1,
      schema: this.inferSchema(datasetData.data),
      metadata: datasetData.metadata || {},
      tags: datasetData.tags || [],
      data: datasetData.data
    };
    
    this.datasets.set(datasetId, dataset);
    
    // Persist to file
    const filePath = path.join(this.dataPath, `dataset_${datasetId}.json`);
    try {
      await fs.writeFile(filePath, JSON.stringify(dataset, null, 2));
    } catch (error) {
      this.logAction('error', `Failed to persist dataset: ${error.message}`);
    }
    
    this.logAction('info', `Stored dataset: ${datasetId} (${dataset.rowCount} rows)`);
    this.emit('datasetStored', { datasetId, name: dataset.name, rowCount: dataset.rowCount });
    
    return dataset;
  }

  retrieveDataset(datasetId, options = {}) {
    const dataset = this.datasets.get(datasetId);
    if (!dataset) {
      throw new Error(`Dataset not found: ${datasetId}`);
    }
    
    let data = dataset.data;
    
    // Apply filters
    if (options.filter) {
      data = data.filter(row => {
        return Object.entries(options.filter).every(([key, value]) => row[key] === value);
      });
    }
    
    // Apply limit
    if (options.limit) {
      data = data.slice(0, options.limit);
    }
    
    // Apply offset
    if (options.offset) {
      data = data.slice(options.offset);
    }
    
    // Select specific fields
    if (options.fields) {
      data = data.map(row => {
        const selected = {};
        options.fields.forEach(field => {
          selected[field] = row[field];
        });
        return selected;
      });
    }
    
    return {
      ...dataset,
      data
    };
  }

  inferSchema(data) {
    if (!Array.isArray(data) || data.length === 0) {
      return {};
    }
    
    const sample = data[0];
    const schema = {};
    
    Object.entries(sample).forEach(([key, value]) => {
      schema[key] = {
        type: typeof value,
        nullable: data.some(row => row[key] === null || row[key] === undefined)
      };
    });
    
    return schema;
  }

  transformData(data, transformation) {
    switch (transformation.type) {
      case 'normalize':
        return this.normalizeData(data, transformation.field);
      case 'aggregate':
        return this.aggregateData(data, transformation.groupBy, transformation.aggregations);
      case 'filter':
        return data.filter(row => transformation.condition(row));
      case 'map':
        return data.map(row => transformation.mapper(row));
      case 'sort':
        return [...data].sort((a, b) => {
          const aVal = a[transformation.field];
          const bVal = b[transformation.field];
          return transformation.order === 'desc' ? bVal - aVal : aVal - bVal;
        });
      case 'smooth':
        return this.smoothData(data, transformation.field, transformation.window);
      default:
        throw new Error(`Unknown transformation type: ${transformation.type}`);
    }
  }

  normalizeData(data, field) {
    const values = data.map(row => row[field]);
    const min = Math.min(...values);
    const max = Math.max(...values);
    const range = max - min;
    
    return data.map(row => ({
      ...row,
      [`${field}_normalized`]: range === 0 ? 0 : (row[field] - min) / range
    }));
  }

  aggregateData(data, groupBy, aggregations) {
    const groups = {};
    
    data.forEach(row => {
      const key = row[groupBy];
      if (!groups[key]) {
        groups[key] = [];
      }
      groups[key].push(row);
    });
    
    return Object.entries(groups).map(([key, group]) => {
      const result = { [groupBy]: key };
      
      aggregations.forEach(agg => {
        const values = group.map(row => row[agg.field]);
        
        switch (agg.operation) {
          case 'sum':
            result[`${agg.field}_sum`] = values.reduce((a, b) => a + b, 0);
            break;
          case 'avg':
            result[`${agg.field}_avg`] = values.reduce((a, b) => a + b, 0) / values.length;
            break;
          case 'min':
            result[`${agg.field}_min`] = Math.min(...values);
            break;
          case 'max':
            result[`${agg.field}_max`] = Math.max(...values);
            break;
          case 'count':
            result[`${agg.field}_count`] = values.length;
            break;
        }
      });
      
      return result;
    });
  }

  smoothData(data, field, window = 5) {
    return data.map((row, index) => {
      const start = Math.max(0, index - Math.floor(window / 2));
      const end = Math.min(data.length, index + Math.ceil(window / 2));
      const windowData = data.slice(start, end);
      const avg = windowData.reduce((sum, r) => sum + r[field], 0) / windowData.length;
      
      return {
        ...row,
        [`${field}_smoothed`]: avg
      };
    });
  }

  generateVisualization(datasetId, config) {
    const dataset = this.datasets.get(datasetId);
    if (!dataset) {
      throw new Error(`Dataset not found: ${datasetId}`);
    }
    
    const vizId = `viz-${uuidv4().split('-')[0]}`;
    
    const visualization = {
      id: vizId,
      datasetId,
      type: config.type || 'line',
      title: config.title || `${dataset.name} Visualization`,
      createdAt: new Date().toISOString(),
      config: {
        xAxis: config.xAxis,
        yAxis: config.yAxis,
        colorBy: config.colorBy,
        aggregation: config.aggregation
      },
      data: this.prepareVizData(dataset.data, config)
    };
    
    this.logAction('info', `Generated visualization: ${vizId} (${config.type})`);
    this.emit('visualizationCreated', { vizId, type: config.type, datasetId });
    
    return visualization;
  }

  prepareVizData(data, config) {
    // Prepare data for visualization based on type
    switch (config.type) {
      case 'line':
      case 'scatter':
        return data.map(row => ({
          x: row[config.xAxis],
          y: row[config.yAxis],
          ...(config.colorBy && { color: row[config.colorBy] })
        }));
      
      case 'bar':
        const aggregated = this.aggregateData(data, config.xAxis, [
          { field: config.yAxis, operation: config.aggregation || 'sum' }
        ]);
        return aggregated.map(row => ({
          x: row[config.xAxis],
          y: row[`${config.yAxis}_${config.aggregation || 'sum'}`]
        }));
      
      case 'histogram':
        const values = data.map(row => row[config.field]);
        const bins = this.createHistogramBins(values, config.bins || 10);
        return bins;
      
      default:
        return data;
    }
  }

  createHistogramBins(values, numBins) {
    const min = Math.min(...values);
    const max = Math.max(...values);
    const binWidth = (max - min) / numBins;
    
    const bins = Array.from({ length: numBins }, (_, i) => ({
      binStart: min + i * binWidth,
      binEnd: min + (i + 1) * binWidth,
      count: 0
    }));
    
    values.forEach(value => {
      const binIndex = Math.min(Math.floor((value - min) / binWidth), numBins - 1);
      bins[binIndex].count++;
    });
    
    return bins;
  }

  cacheData(key, data, ttl = 3600000) {
    // Limit cache size
    if (this.cache.size >= this.maxCacheSize) {
      const oldestKey = this.cache.keys().next().value;
      this.cache.delete(oldestKey);
    }
    
    this.cache.set(key, {
      data,
      timestamp: Date.now(),
      ttl
    });
  }

  getCachedData(key) {
    const entry = this.cache.get(key);
    if (!entry) return null;
    
    // Check if expired
    if (Date.now() - entry.timestamp > entry.ttl) {
      this.cache.delete(key);
      return null;
    }
    
    return entry.data;
  }

  cleanupCache() {
    const now = Date.now();
    for (const [key, entry] of this.cache) {
      if (now - entry.timestamp > entry.ttl) {
        this.cache.delete(key);
      }
    }
  }

  getDataStream(streamId) {
    return this.dataStreams.get(streamId);
  }

  getAllDataStreams(filters = {}) {
    let streams = Array.from(this.dataStreams.values());
    
    if (filters.status) {
      streams = streams.filter(s => s.status === filters.status);
    }
    if (filters.sourceType) {
      streams = streams.filter(s => s.sourceType === filters.sourceType);
    }
    if (filters.sourceId) {
      streams = streams.filter(s => s.sourceId === filters.sourceId);
    }
    
    return streams;
  }

  async deleteDataStream(streamId) {
    if (!this.dataStreams.has(streamId)) {
      throw new Error(`Data stream not found: ${streamId}`);
    }
    
    this.dataStreams.delete(streamId);
    this.cache.delete(`stream:${streamId}:processed`);
    
    this.logAction('info', `Deleted data stream: ${streamId}`);
    this.emit('streamDeleted', { streamId });
    
    return { success: true, streamId };
  }

  getStats() {
    return {
      activeStreams: Array.from(this.dataStreams.values()).filter(s => s.status === 'active').length,
      totalStreams: this.dataStreams.size,
      datasets: this.datasets.size,
      cacheSize: this.cache.size,
      totalDataPoints: Array.from(this.dataStreams.values()).reduce((sum, s) => sum + s.data.length, 0)
    };
  }

  logAction(level, message) {
    const timestamp = new Date().toISOString();
    console.log(`[${timestamp}] [${this.name}] [${level.toUpperCase()}] ${message}`);
    this.emit('log', { timestamp, level, message, agent: this.name });
  }
}

module.exports = DataAgent;
