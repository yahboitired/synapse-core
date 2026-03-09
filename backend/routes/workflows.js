/**
 * SYNAPSE CORE - Workflows API Routes
 * Workflow management with execution control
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

// GET /api/workflows - List all workflows
router.get('/', withOrchestrator, (req, res) => {
  try {
    const workflowAgent = req.orchestrator.getAgent('workflow');
    
    const filters = {
      status: req.query.status,
      priority: req.query.priority,
      experimentId: req.query.experimentId
    };
    
    // Remove undefined filters
    Object.keys(filters).forEach(key => {
      if (filters[key] === undefined) delete filters[key];
    });
    
    const workflows = workflowAgent.getAllWorkflows(filters);
    
    res.json({
      success: true,
      count: workflows.length,
      data: workflows
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// GET /api/workflows/stats - Get workflow statistics
router.get('/stats', withOrchestrator, (req, res) => {
  try {
    const workflowAgent = req.orchestrator.getAgent('workflow');
    const stats = workflowAgent.getStats();
    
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

// GET /api/workflows/:id - Get single workflow
router.get('/:id', withOrchestrator, (req, res) => {
  try {
    const workflowAgent = req.orchestrator.getAgent('workflow');
    const workflow = workflowAgent.getWorkflow(req.params.id);
    
    if (!workflow) {
      return res.status(404).json({
        success: false,
        error: `Workflow not found: ${req.params.id}`
      });
    }
    
    res.json({
      success: true,
      data: workflow
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// POST /api/workflows - Create new workflow
router.post('/', withOrchestrator, async (req, res) => {
  try {
    const workflowAgent = req.orchestrator.getAgent('workflow');
    
    const workflowData = {
      name: req.body.name,
      description: req.body.description,
      priority: req.body.priority,
      experimentId: req.body.experimentId,
      steps: req.body.steps
    };
    
    // Validate required fields
    if (!workflowData.name) {
      return res.status(400).json({
        success: false,
        error: 'Workflow name is required'
      });
    }
    
    if (!workflowData.steps || !Array.isArray(workflowData.steps) || workflowData.steps.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'Workflow steps are required'
      });
    }
    
    const newWorkflow = await workflowAgent.createWorkflow(workflowData);
    
    // Notify via WebSocket
    const io = req.app.locals.io;
    if (io) {
      io.emit('workflow:created', newWorkflow);
    }
    
    res.status(201).json({
      success: true,
      message: 'Workflow created successfully',
      data: newWorkflow
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// PUT /api/workflows/:id - Update workflow
router.put('/:id', withOrchestrator, async (req, res) => {
  try {
    const workflowAgent = req.orchestrator.getAgent('workflow');
    const workflow = workflowAgent.getWorkflow(req.params.id);
    
    if (!workflow) {
      return res.status(404).json({
        success: false,
        error: `Workflow not found: ${req.params.id}`
      });
    }
    
    // Update allowed fields
    const allowedUpdates = ['name', 'description', 'priority'];
    allowedUpdates.forEach(field => {
      if (req.body[field] !== undefined) {
        workflow[field] = req.body[field];
      }
    });
    
    // Save changes
    await workflowAgent.saveWorkflows();
    
    // Notify via WebSocket
    const io = req.app.locals.io;
    if (io) {
      io.emit('workflow:updated', workflow);
    }
    
    res.json({
      success: true,
      message: 'Workflow updated successfully',
      data: workflow
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// DELETE /api/workflows/:id - Delete workflow
router.delete('/:id', withOrchestrator, async (req, res) => {
  try {
    const workflowAgent = req.orchestrator.getAgent('workflow');
    
    const result = await workflowAgent.deleteWorkflow(req.params.id);
    
    // Notify via WebSocket
    const io = req.app.locals.io;
    if (io) {
      io.emit('workflow:deleted', { workflowId: req.params.id });
    }
    
    res.json({
      success: true,
      message: 'Workflow deleted successfully',
      data: result
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// POST /api/workflows/:id/execute - Execute workflow
router.post('/:id/execute', withOrchestrator, async (req, res) => {
  try {
    const workflowAgent = req.orchestrator.getAgent('workflow');
    
    const workflow = await workflowAgent.executeWorkflow(req.params.id);
    
    // Notify via WebSocket
    const io = req.app.locals.io;
    if (io) {
      io.emit('workflow:started', workflow);
    }
    
    res.json({
      success: true,
      message: 'Workflow execution started',
      data: workflow
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// GET /api/workflows/:id/status - Get workflow status
router.get('/:id/status', withOrchestrator, (req, res) => {
  try {
    const workflowAgent = req.orchestrator.getAgent('workflow');
    const workflow = workflowAgent.getWorkflow(req.params.id);
    
    if (!workflow) {
      return res.status(404).json({
        success: false,
        error: `Workflow not found: ${req.params.id}`
      });
    }
    
    const completedSteps = workflow.steps.filter(s => s.status === 'completed').length;
    const failedSteps = workflow.steps.filter(s => s.status === 'failed').length;
    const runningSteps = workflow.steps.filter(s => s.status === 'running').length;
    
    res.json({
      success: true,
      data: {
        workflowId: workflow.id,
        status: workflow.status,
        progress: workflow.progress,
        totalSteps: workflow.steps.length,
        completedSteps,
        failedSteps,
        runningSteps,
        pendingSteps: workflow.steps.length - completedSteps - failedSteps - runningSteps
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// POST /api/workflows/:id/pause - Pause workflow
router.post('/:id/pause', withOrchestrator, async (req, res) => {
  try {
    const workflowAgent = req.orchestrator.getAgent('workflow');
    
    const workflow = await workflowAgent.pauseWorkflow(req.params.id);
    
    // Notify via WebSocket
    const io = req.app.locals.io;
    if (io) {
      io.emit('workflow:paused', workflow);
    }
    
    res.json({
      success: true,
      message: 'Workflow paused successfully',
      data: workflow
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// POST /api/workflows/:id/resume - Resume workflow
router.post('/:id/resume', withOrchestrator, async (req, res) => {
  try {
    const workflowAgent = req.orchestrator.getAgent('workflow');
    
    const workflow = await workflowAgent.resumeWorkflow(req.params.id);
    
    // Notify via WebSocket
    const io = req.app.locals.io;
    if (io) {
      io.emit('workflow:resumed', workflow);
    }
    
    res.json({
      success: true,
      message: 'Workflow resumed successfully',
      data: workflow
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// GET /api/workflows/:id/steps - Get workflow steps
router.get('/:id/steps', withOrchestrator, (req, res) => {
  try {
    const workflowAgent = req.orchestrator.getAgent('workflow');
    const workflow = workflowAgent.getWorkflow(req.params.id);
    
    if (!workflow) {
      return res.status(404).json({
        success: false,
        error: `Workflow not found: ${req.params.id}`
      });
    }
    
    res.json({
      success: true,
      count: workflow.steps.length,
      data: workflow.steps
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// GET /api/workflows/:id/steps/:stepId - Get single step
router.get('/:id/steps/:stepId', withOrchestrator, (req, res) => {
  try {
    const workflowAgent = req.orchestrator.getAgent('workflow');
    const workflow = workflowAgent.getWorkflow(req.params.id);
    
    if (!workflow) {
      return res.status(404).json({
        success: false,
        error: `Workflow not found: ${req.params.id}`
      });
    }
    
    const step = workflow.steps.find(s => s.id === req.params.stepId);
    if (!step) {
      return res.status(404).json({
        success: false,
        error: `Step not found: ${req.params.stepId}`
      });
    }
    
    res.json({
      success: true,
      data: step
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// POST /api/workflows/:id/steps/:stepId/retry - Retry failed step
router.post('/:id/steps/:stepId/retry', withOrchestrator, async (req, res) => {
  try {
    const workflowAgent = req.orchestrator.getAgent('workflow');
    
    const step = await workflowAgent.retryStep(req.params.id, req.params.stepId);
    
    // Notify via WebSocket
    const io = req.app.locals.io;
    if (io) {
      io.emit('workflow:stepRetry', { workflowId: req.params.id, stepId: req.params.stepId });
    }
    
    res.json({
      success: true,
      message: 'Step retry initiated',
      data: step
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// GET /api/workflows/:id/report - Generate workflow report
router.get('/:id/report', withOrchestrator, (req, res) => {
  try {
    const workflowAgent = req.orchestrator.getAgent('workflow');
    
    const report = workflowAgent.generateReport(req.params.id);
    
    res.json({
      success: true,
      data: report
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// GET /api/workflows/:id/logs - Get workflow logs
router.get('/:id/logs', withOrchestrator, (req, res) => {
  try {
    const workflowAgent = req.orchestrator.getAgent('workflow');
    const workflow = workflowAgent.getWorkflow(req.params.id);
    
    if (!workflow) {
      return res.status(404).json({
        success: false,
        error: `Workflow not found: ${req.params.id}`
      });
    }
    
    const limit = parseInt(req.query.limit) || 100;
    const logs = workflow.logs.slice(-limit);
    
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

module.exports = router;
