/**
 * SYNAPSE CORE - Devices API Routes
 * Device management with real-time status and metrics
 */

const express = require('express');
const router = express.Router();

// Middleware to inject orchestrator
const withOrchestrator = (req, res, next) => {
  if (!req.app.locals.orchestrator) {
    return res.status(503).json({ error: 'Orchestrator not initialized' });
  }
  req.orchestrator = req.app.locals.orchestrator;
  next();
};

// GET /api/devices - List all devices
router.get('/', withOrchestrator, (req, res) => {
  try {
    const deviceAgent = req.orchestrator.getAgent('device');
    
    const filters = {
      status: req.query.status,
      type: req.query.type,
      health: req.query.health,
      location: req.query.location
    };
    
    // Remove undefined filters
    Object.keys(filters).forEach(key => {
      if (filters[key] === undefined) delete filters[key];
    });
    
    const devices = deviceAgent.getAllDevices(filters);
    
    res.json({
      success: true,
      count: devices.length,
      data: devices
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// GET /api/devices/stats - Get device statistics
router.get('/stats', withOrchestrator, (req, res) => {
  try {
    const deviceAgent = req.orchestrator.getAgent('device');
    const stats = deviceAgent.getStats();
    
    res.json({
      success: true,
      data: stats
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// GET /api/devices/types - Get device types
router.get('/types', withOrchestrator, (req, res) => {
  try {
    const deviceAgent = req.orchestrator.getAgent('device');
    const devices = deviceAgent.getAllDevices();
    
    const types = [...new Set(devices.map(d => d.type))];
    
    res.json({
      success: true,
      data: types
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// GET /api/devices/:id - Get single device
router.get('/:id', withOrchestrator, (req, res) => {
  try {
    const deviceAgent = req.orchestrator.getAgent('device');
    const device = deviceAgent.getDevice(req.params.id);
    
    if (!device) {
      return res.status(404).json({
        success: false,
        error: `Device not found: ${req.params.id}`
      });
    }
    
    res.json({
      success: true,
      data: device
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// POST /api/devices - Register new device
router.post('/', withOrchestrator, async (req, res) => {
  try {
    const deviceAgent = req.orchestrator.getAgent('device');
    
    const deviceData = {
      name: req.body.name,
      type: req.body.type,
      manufacturer: req.body.manufacturer,
      model: req.body.model,
      location: req.body.location,
      capabilities: req.body.capabilities,
      initialMetrics: req.body.initialMetrics,
      defaultTemp: req.body.defaultTemp
    };
    
    // Validate required fields
    if (!deviceData.name || !deviceData.type) {
      return res.status(400).json({
        success: false,
        error: 'Device name and type are required'
      });
    }
    
    const newDevice = await deviceAgent.registerDevice(deviceData);
    
    // Notify via WebSocket
    const io = req.app.locals.io;
    if (io) {
      io.emit('device:registered', newDevice);
    }
    
    res.status(201).json({
      success: true,
      message: 'Device registered successfully',
      data: newDevice
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// PUT /api/devices/:id - Update device
router.put('/:id', withOrchestrator, async (req, res) => {
  try {
    const deviceAgent = req.orchestrator.getAgent('device');
    const device = deviceAgent.getDevice(req.params.id);
    
    if (!device) {
      return res.status(404).json({
        success: false,
        error: `Device not found: ${req.params.id}`
      });
    }
    
    // Update allowed fields
    const allowedUpdates = ['name', 'location', 'capabilities'];
    allowedUpdates.forEach(field => {
      if (req.body[field] !== undefined) {
        device[field] = req.body[field];
      }
    });
    
    // Save changes
    await deviceAgent.saveDevices();
    
    // Notify via WebSocket
    const io = req.app.locals.io;
    if (io) {
      io.emit('device:updated', device);
    }
    
    res.json({
      success: true,
      message: 'Device updated successfully',
      data: device
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// DELETE /api/devices/:id - Deregister device
router.delete('/:id', withOrchestrator, async (req, res) => {
  try {
    const deviceAgent = req.orchestrator.getAgent('device');
    
    const result = await deviceAgent.deregisterDevice(req.params.id);
    
    // Notify via WebSocket
    const io = req.app.locals.io;
    if (io) {
      io.emit('device:deregistered', { deviceId: req.params.id });
    }
    
    res.json({
      success: true,
      message: 'Device deregistered successfully',
      data: result
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// PUT /api/devices/:id/status - Update device status
router.put('/:id/status', withOrchestrator, async (req, res) => {
  try {
    const deviceAgent = req.orchestrator.getAgent('device');
    
    const { status, experimentId } = req.body;
    
    if (!status) {
      return res.status(400).json({
        success: false,
        error: 'Status is required'
      });
    }
    
    const device = await deviceAgent.updateDeviceStatus(
      req.params.id,
      status,
      { experimentId }
    );
    
    // Notify via WebSocket
    const io = req.app.locals.io;
    if (io) {
      io.emit('device:statusChanged', device);
    }
    
    res.json({
      success: true,
      message: 'Device status updated successfully',
      data: device
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// GET /api/devices/:id/metrics - Get device metrics
router.get('/:id/metrics', withOrchestrator, (req, res) => {
  try {
    const deviceAgent = req.orchestrator.getAgent('device');
    
    const metrics = deviceAgent.getDeviceMetrics(req.params.id);
    
    res.json({
      success: true,
      data: metrics
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// PUT /api/devices/:id/metrics - Update device metrics
router.put('/:id/metrics', withOrchestrator, async (req, res) => {
  try {
    const deviceAgent = req.orchestrator.getAgent('device');
    
    const device = await deviceAgent.updateDeviceMetrics(req.params.id, req.body);
    
    // Notify via WebSocket
    const io = req.app.locals.io;
    if (io) {
      io.emit('device:metricsUpdated', { deviceId: req.params.id, metrics: device.metrics });
    }
    
    res.json({
      success: true,
      message: 'Device metrics updated successfully',
      data: device
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// GET /api/devices/:id/history - Get device history
router.get('/:id/history', withOrchestrator, (req, res) => {
  try {
    const deviceAgent = req.orchestrator.getAgent('device');
    
    const hours = parseInt(req.query.hours) || 24;
    const history = deviceAgent.getDeviceHistory(req.params.id, hours);
    
    res.json({
      success: true,
      data: history
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// POST /api/devices/:id/operate - Simulate device operation
router.post('/:id/operate', withOrchestrator, async (req, res) => {
  try {
    const deviceAgent = req.orchestrator.getAgent('device');
    
    const { operation, parameters } = req.body;
    
    if (!operation) {
      return res.status(400).json({
        success: false,
        error: 'Operation is required'
      });
    }
    
    const results = await deviceAgent.simulateDeviceOperation(
      req.params.id,
      operation,
      parameters
    );
    
    res.json({
      success: true,
      message: `Operation '${operation}' completed`,
      data: results
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// POST /api/devices/:id/maintenance - Schedule maintenance
router.post('/:id/maintenance', withOrchestrator, async (req, res) => {
  try {
    const deviceAgent = req.orchestrator.getAgent('device');
    
    const { maintenanceDate } = req.body;
    
    if (!maintenanceDate) {
      return res.status(400).json({
        success: false,
        error: 'Maintenance date is required'
      });
    }
    
    const device = await deviceAgent.scheduleMaintenance(req.params.id, maintenanceDate);
    
    res.json({
      success: true,
      message: 'Maintenance scheduled successfully',
      data: device
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// GET /api/devices/:id/alerts - Get device alerts
router.get('/:id/alerts', withOrchestrator, (req, res) => {
  try {
    const deviceAgent = req.orchestrator.getAgent('device');
    const device = deviceAgent.getDevice(req.params.id);
    
    if (!device) {
      return res.status(404).json({
        success: false,
        error: `Device not found: ${req.params.id}`
      });
    }
    
    res.json({
      success: true,
      data: device.alerts || []
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

module.exports = router;
