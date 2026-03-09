/**
 * SYNAPSE CORE - Analytics API Routes
 * Dashboard analytics and reporting
 */

const express = require('express');
const router = express.Router();
const fs = require('fs').promises;
const path = require('path');

const ANALYTICS_FILE = path.join(__dirname, '../data/analytics.json');

// Helper to load analytics data
async function loadAnalytics() {
  try {
    const data = await fs.readFile(ANALYTICS_FILE, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    return {
      overview: {},
      experimentStats: {},
      deviceStats: {},
      workflowStats: {},
      userStats: {},
      systemHealth: {},
      notifications: {}
    };
  }
}

// Middleware to inject orchestrator
const withOrchestrator = (req, res, next) => {
  if (!req.app.locals.orchestrator) {
    return res.status(503).json({ error: 'Orchestrator not initialized' });
  }
  req.orchestrator = req.app.locals.orchestrator;
  next();
};

// GET /api/analytics/overview - Dashboard overview
router.get('/overview', withOrchestrator, async (req, res) => {
  try {
    const analytics = await loadAnalytics();
    const orchestrator = req.orchestrator;
    
    // Get real-time stats from agents
    const experimentAgent = orchestrator.getAgent('experiment');
    const deviceAgent = orchestrator.getAgent('device');
    const workflowAgent = orchestrator.getAgent('workflow');
    const dataAgent = orchestrator.getAgent('data');
    
    const experimentStats = experimentAgent.getStats();
    const deviceStats = deviceAgent.getStats();
    const workflowStats = workflowAgent.getStats();
    const dataStats = dataAgent.getStats();
    
    const overview = {
      ...analytics.overview,
      totalExperiments: experimentStats.total,
      activeExperiments: experimentStats.runningCount,
      completedExperiments: experimentStats.byStatus.completed || 0,
      failedExperiments: experimentStats.byStatus.failed || 0,
      totalDevices: deviceStats.total,
      onlineDevices: deviceStats.byStatus.online || 0,
      busyDevices: deviceStats.byStatus.busy || 0,
      offlineDevices: deviceStats.byStatus.offline || 0,
      totalWorkflows: workflowStats.total,
      runningWorkflows: workflowStats.runningCount,
      completedWorkflows: workflowStats.byStatus.completed || 0,
      failedWorkflows: workflowStats.byStatus.failed || 0,
      dataStreams: dataStats.activeStreams,
      totalDataPoints: dataStats.totalDataPoints,
      timestamp: new Date().toISOString()
    };
    
    res.json({
      success: true,
      data: overview
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// GET /api/analytics/experiments - Experiment statistics
router.get('/experiments', withOrchestrator, (req, res) => {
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

// GET /api/analytics/experiments/trend - Experiment trend data
router.get('/experiments/trend', async (req, res) => {
  try {
    const analytics = await loadAnalytics();
    const days = parseInt(req.query.days) || 30;
    
    // Get trend data and filter by days
    const trend = analytics.experimentStats.trend || [];
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - days);
    
    const filteredTrend = trend.filter(d => new Date(d.date) >= cutoffDate);
    
    res.json({
      success: true,
      data: filteredTrend
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// GET /api/analytics/devices - Device utilization
router.get('/devices', withOrchestrator, (req, res) => {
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

// GET /api/analytics/devices/trend - Device uptime trend
router.get('/devices/trend', async (req, res) => {
  try {
    const analytics = await loadAnalytics();
    const days = parseInt(req.query.days) || 7;
    
    const trend = analytics.deviceStats.uptimeTrend || [];
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - days);
    
    const filteredTrend = trend.filter(d => new Date(d.date) >= cutoffDate);
    
    res.json({
      success: true,
      data: filteredTrend
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// GET /api/analytics/workflows - Workflow metrics
router.get('/workflows', withOrchestrator, (req, res) => {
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

// GET /api/analytics/workflows/performance - Workflow performance
router.get('/workflows/performance', async (req, res) => {
  try {
    const analytics = await loadAnalytics();
    
    res.json({
      success: true,
      data: analytics.workflowStats.performance || []
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// GET /api/analytics/users - User statistics
router.get('/users', async (req, res) => {
  try {
    const analytics = await loadAnalytics();
    
    res.json({
      success: true,
      data: analytics.userStats
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// GET /api/analytics/system - System health
router.get('/system', withOrchestrator, async (req, res) => {
  try {
    const analytics = await loadAnalytics();
    const orchestrator = req.orchestrator;
    
    // Get agent status
    const agentStatus = orchestrator.getAllAgentStatus();
    
    const systemHealth = {
      ...analytics.systemHealth,
      agents: agentStatus,
      server: {
        uptime: process.uptime(),
        memory: process.memoryUsage(),
        nodeVersion: process.version,
        platform: process.platform
      },
      timestamp: new Date().toISOString()
    };
    
    res.json({
      success: true,
      data: systemHealth
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// GET /api/analytics/notifications - Notification statistics
router.get('/notifications', async (req, res) => {
  try {
    const analytics = await loadAnalytics();
    
    res.json({
      success: true,
      data: analytics.notifications
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// GET /api/analytics/dashboard - Full dashboard data
router.get('/dashboard', withOrchestrator, async (req, res) => {
  try {
    const analytics = await loadAnalytics();
    const orchestrator = req.orchestrator;
    
    // Get real-time stats from all agents
    const experimentAgent = orchestrator.getAgent('experiment');
    const deviceAgent = orchestrator.getAgent('device');
    const workflowAgent = orchestrator.getAgent('workflow');
    const dataAgent = orchestrator.getAgent('data');
    const notificationAgent = orchestrator.getAgent('notification');
    const schedulerAgent = orchestrator.getAgent('scheduler');
    
    const dashboard = {
      overview: {
        experiments: experimentAgent.getStats(),
        devices: deviceAgent.getStats(),
        workflows: workflowAgent.getStats(),
        data: dataAgent.getStats(),
        notifications: notificationAgent.getStats(),
        scheduler: schedulerAgent.getStats()
      },
      recentActivity: {
        experiments: experimentAgent.getAllExperiments().slice(-5).reverse(),
        workflows: workflowAgent.getAllWorkflows().slice(-5).reverse()
      },
      alerts: notificationAgent.getAllNotifications({ unread: true }).slice(-10),
      systemHealth: analytics.systemHealth,
      timestamp: new Date().toISOString()
    };
    
    res.json({
      success: true,
      data: dashboard
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// GET /api/analytics/reports/:type - Generate specific report
router.get('/reports/:type', withOrchestrator, async (req, res) => {
  try {
    const { type } = req.params;
    const orchestrator = req.orchestrator;
    
    let report;
    
    switch (type) {
      case 'experiments':
        const experimentAgent = orchestrator.getAgent('experiment');
        report = {
          type: 'experiments',
          generatedAt: new Date().toISOString(),
          summary: experimentAgent.getStats(),
          experiments: experimentAgent.getAllExperiments()
        };
        break;
        
      case 'devices':
        const deviceAgent = orchestrator.getAgent('device');
        report = {
          type: 'devices',
          generatedAt: new Date().toISOString(),
          summary: deviceAgent.getStats(),
          devices: deviceAgent.getAllDevices()
        };
        break;
        
      case 'workflows':
        const workflowAgent = orchestrator.getAgent('workflow');
        report = {
          type: 'workflows',
          generatedAt: new Date().toISOString(),
          summary: workflowAgent.getStats(),
          workflows: workflowAgent.getAllWorkflows()
        };
        break;
        
      case 'system':
        report = {
          type: 'system',
          generatedAt: new Date().toISOString(),
          agents: orchestrator.getAllAgentStatus(),
          server: {
            uptime: process.uptime(),
            memory: process.memoryUsage(),
            cpu: process.cpuUsage()
          }
        };
        break;
        
      default:
        return res.status(400).json({
          success: false,
          error: `Unknown report type: ${type}`
        });
    }
    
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

// POST /api/analytics/refresh - Refresh analytics data
router.post('/refresh', withOrchestrator, async (req, res) => {
  try {
    const orchestrator = req.orchestrator;
    
    // Trigger data refresh from all agents
    const experimentAgent = orchestrator.getAgent('experiment');
    const deviceAgent = orchestrator.getAgent('device');
    const workflowAgent = orchestrator.getAgent('workflow');
    
    // Save current state
    await experimentAgent.saveExperiments();
    await deviceAgent.saveDevices();
    await workflowAgent.saveWorkflows();
    
    res.json({
      success: true,
      message: 'Analytics data refreshed',
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

module.exports = router;
