/**
 * SYNAPSE CORE - Experiments API Routes
 * CRUD operations for experiments with agent integration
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

// GET /api/experiments - List all experiments
router.get('/', withOrchestrator, (req, res) => {
  try {
    const experimentAgent = req.orchestrator.getAgent('experiment');
    
    const filters = {
      status: req.query.status,
      type: req.query.type,
      priority: req.query.priority,
      researcher: req.query.researcher
    };
    
    // Remove undefined filters
    Object.keys(filters).forEach(key => {
      if (filters[key] === undefined) delete filters[key];
    });
    
    const experiments = experimentAgent.getAllExperiments(filters);
    
    res.json({
      success: true,
      count: experiments.length,
      data: experiments
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// GET /api/experiments/stats - Get experiment statistics
router.get('/stats', withOrchestrator, (req, res) => {
  try {
    const experimentAgent = req.orchestrator.getAgent('experiment');
    const stats = experimentAgent.getStats();
    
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

// GET /api/experiments/:id - Get single experiment
router.get('/:id', withOrchestrator, (req, res) => {
  try {
    const experimentAgent = req.orchestrator.getAgent('experiment');
    const experiment = experimentAgent.getExperiment(req.params.id);
    
    if (!experiment) {
      return res.status(404).json({
        success: false,
        error: `Experiment not found: ${req.params.id}`
      });
    }
    
    res.json({
      success: true,
      data: experiment
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// POST /api/experiments - Create new experiment
router.post('/', withOrchestrator, async (req, res) => {
  try {
    const experimentAgent = req.orchestrator.getAgent('experiment');
    
    const experimentData = {
      name: req.body.name,
      description: req.body.description,
      type: req.body.type,
      priority: req.body.priority,
      researcher: req.body.researcher,
      deviceIds: req.body.deviceIds,
      workflowId: req.body.workflowId,
      parameters: req.body.parameters
    };
    
    // Validate required fields
    if (!experimentData.name) {
      return res.status(400).json({
        success: false,
        error: 'Experiment name is required'
      });
    }
    
    const newExperiment = await experimentAgent.createExperiment(experimentData);
    
    // Notify via WebSocket
    const io = req.app.locals.io;
    if (io) {
      io.emit('experiment:created', newExperiment);
    }
    
    res.status(201).json({
      success: true,
      message: 'Experiment created successfully',
      data: newExperiment
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// PUT /api/experiments/:id - Update experiment
router.put('/:id', withOrchestrator, async (req, res) => {
  try {
    const experimentAgent = req.orchestrator.getAgent('experiment');
    const experiment = experimentAgent.getExperiment(req.params.id);
    
    if (!experiment) {
      return res.status(404).json({
        success: false,
        error: `Experiment not found: ${req.params.id}`
      });
    }
    
    // Update allowed fields
    const allowedUpdates = ['name', 'description', 'priority', 'parameters'];
    allowedUpdates.forEach(field => {
      if (req.body[field] !== undefined) {
        experiment[field] = req.body[field];
      }
    });
    
    // Save changes
    await experimentAgent.saveExperiments();
    
    // Notify via WebSocket
    const io = req.app.locals.io;
    if (io) {
      io.emit('experiment:updated', experiment);
    }
    
    res.json({
      success: true,
      message: 'Experiment updated successfully',
      data: experiment
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// DELETE /api/experiments/:id - Delete experiment
router.delete('/:id', withOrchestrator, async (req, res) => {
  try {
    const experimentAgent = req.orchestrator.getAgent('experiment');
    
    const result = await experimentAgent.deleteExperiment(req.params.id);
    
    // Notify via WebSocket
    const io = req.app.locals.io;
    if (io) {
      io.emit('experiment:deleted', { experimentId: req.params.id });
    }
    
    res.json({
      success: true,
      message: 'Experiment deleted successfully',
      data: result
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// POST /api/experiments/:id/start - Start experiment
router.post('/:id/start', withOrchestrator, async (req, res) => {
  try {
    const experimentAgent = req.orchestrator.getAgent('experiment');
    
    const experiment = await experimentAgent.startExperiment(req.params.id);
    
    // Notify via WebSocket
    const io = req.app.locals.io;
    if (io) {
      io.emit('experiment:started', experiment);
    }
    
    res.json({
      success: true,
      message: 'Experiment started successfully',
      data: experiment
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// POST /api/experiments/:id/stop - Stop experiment
router.post('/:id/stop', withOrchestrator, async (req, res) => {
  try {
    const experimentAgent = req.orchestrator.getAgent('experiment');
    
    const experiment = await experimentAgent.stopExperiment(req.params.id);
    
    // Notify via WebSocket
    const io = req.app.locals.io;
    if (io) {
      io.emit('experiment:stopped', experiment);
    }
    
    res.json({
      success: true,
      message: 'Experiment stopped successfully',
      data: experiment
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// POST /api/experiments/:id/pause - Pause experiment
router.post('/:id/pause', withOrchestrator, async (req, res) => {
  try {
    const experimentAgent = req.orchestrator.getAgent('experiment');
    
    const experiment = await experimentAgent.pauseExperiment(req.params.id);
    
    // Notify via WebSocket
    const io = req.app.locals.io;
    if (io) {
      io.emit('experiment:paused', experiment);
    }
    
    res.json({
      success: true,
      message: 'Experiment paused successfully',
      data: experiment
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// GET /api/experiments/:id/progress - Get experiment progress
router.get('/:id/progress', withOrchestrator, (req, res) => {
  try {
    const experimentAgent = req.orchestrator.getAgent('experiment');
    const experiment = experimentAgent.getExperiment(req.params.id);
    
    if (!experiment) {
      return res.status(404).json({
        success: false,
        error: `Experiment not found: ${req.params.id}`
      });
    }
    
    res.json({
      success: true,
      data: {
        experimentId: experiment.id,
        progress: experiment.progress,
        status: experiment.status,
        dataPoints: experiment.results.dataPoints
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// GET /api/experiments/:id/logs - Get experiment logs
router.get('/:id/logs', withOrchestrator, (req, res) => {
  try {
    const experimentAgent = req.orchestrator.getAgent('experiment');
    const experiment = experimentAgent.getExperiment(req.params.id);
    
    if (!experiment) {
      return res.status(404).json({
        success: false,
        error: `Experiment not found: ${req.params.id}`
      });
    }
    
    const limit = parseInt(req.query.limit) || 100;
    const logs = experiment.logs.slice(-limit);
    
    res.json({
      success: true,
      count: logs.length,
      data: logs
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// GET /api/experiments/:id/results - Get experiment results
router.get('/:id/results', withOrchestrator, (req, res) => {
  try {
    const experimentAgent = req.orchestrator.getAgent('experiment');
    const experiment = experimentAgent.getExperiment(req.params.id);
    
    if (!experiment) {
      return res.status(404).json({
        success: false,
        error: `Experiment not found: ${req.params.id}`
      });
    }
    
    res.json({
      success: true,
      data: experiment.results
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

module.exports = router;
