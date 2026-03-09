/**
 * SYNAPSE CORE - Main Server
 * Express.js server with Socket.IO for real-time communication
 * "Where Intelligence Meets Automation"
 */

const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const morgan = require('morgan');
const helmet = require('helmet');
const compression = require('compression');
const rateLimit = require('express-rate-limit');
const path = require('path');

// Import routes
const experimentsRoutes = require('./routes/experiments');
const devicesRoutes = require('./routes/devices');
const workflowsRoutes = require('./routes/workflows');
const usersRoutes = require('./routes/users');
const analyticsRoutes = require('./routes/analytics');

// Import orchestrator
const AgentOrchestrator = require('./orchestrator');

// Create Express app
const app = express();
const server = http.createServer(app);

// Create Socket.IO server
const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_URL || "*",
    methods: ["GET", "POST"],
    credentials: true
  },
  transports: ['websocket', 'polling']
});

// Store io instance for routes
app.locals.io = io;

// Security middleware
app.use(helmet({
  contentSecurityPolicy: false,
  crossOriginEmbedderPolicy: false
}));

// CORS configuration
app.use(cors({
  origin: process.env.CLIENT_URL || "*",
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 1000, // limit each IP to 1000 requests per windowMs
  message: 'Too many requests from this IP, please try again later'
});
app.use(limiter);

// Compression
app.use(compression());

// Request logging
app.use(morgan('[:date[iso]] :method :url :status :response-time ms - :res[content-length]'));

// Body parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Static files
app.use('/static', express.static(path.join(__dirname, 'public')));

// Request timestamp middleware
app.use((req, res, next) => {
  req.timestamp = new Date().toISOString();
  next();
});

// ============================================
// Initialize Agent Orchestrator
// ============================================
let orchestrator = null;

async function initializeOrchestrator() {
  console.log('[SYNAPSE CORE] Initializing Agent Orchestrator...');
  
  orchestrator = new AgentOrchestrator();
  
  // Store orchestrator in app locals for routes
  app.locals.orchestrator = orchestrator;
  
  // Initialize all agents
  await orchestrator.initialize();
  
  // Setup orchestrator event handlers for WebSocket broadcasting
  setupOrchestratorWebSocketHandlers();
  
  // Start all agents
  orchestrator.start();
  
  console.log('[SYNAPSE CORE] Agent Orchestrator initialized and running');
  
  return orchestrator;
}

function setupOrchestratorWebSocketHandlers() {
  // Listen to orchestrator events and broadcast to WebSocket clients
  orchestrator.on('agentLog', (log) => {
    io.emit('agent:log', log);
  });
  
  orchestrator.on('agentError', (data) => {
    io.emit('agent:error', data);
  });
  
  orchestrator.on('messageRouted', (data) => {
    io.emit('orchestrator:messageRouted', data);
  });
  
  orchestrator.on('agentConflict', (data) => {
    io.emit('orchestrator:conflict', data);
  });
  
  // Get individual agents and listen to their events
  const experimentAgent = orchestrator.getAgent('experiment');
  const deviceAgent = orchestrator.getAgent('device');
  const workflowAgent = orchestrator.getAgent('workflow');
  const dataAgent = orchestrator.getAgent('data');
  const notificationAgent = orchestrator.getAgent('notification');
  const schedulerAgent = orchestrator.getAgent('scheduler');
  
  // Experiment Agent events
  experimentAgent.on('experimentCreated', (data) => {
    io.emit('experiment:created', data);
  });
  
  experimentAgent.on('experimentStarted', (data) => {
    io.emit('experiment:started', data);
  });
  
  experimentAgent.on('experimentPaused', (data) => {
    io.emit('experiment:paused', data);
  });
  
  experimentAgent.on('experimentStopped', (data) => {
    io.emit('experiment:stopped', data);
  });
  
  experimentAgent.on('experimentCompleted', (data) => {
    io.emit('experiment:completed', data);
  });
  
  experimentAgent.on('experimentFailed', (data) => {
    io.emit('experiment:failed', data);
  });
  
  experimentAgent.on('experimentProgress', (data) => {
    io.emit('experiment:progress', data);
  });
  
  // Device Agent events
  deviceAgent.on('deviceRegistered', (data) => {
    io.emit('device:registered', data);
  });
  
  deviceAgent.on('deviceDeregistered', (data) => {
    io.emit('device:deregistered', data);
  });
  
  deviceAgent.on('deviceStatusChanged', (data) => {
    io.emit('device:statusChanged', data);
  });
  
  deviceAgent.on('deviceMetricsUpdated', (data) => {
    io.emit('device:metricsUpdated', data);
  });
  
  deviceAgent.on('deviceAlert', (data) => {
    io.emit('device:alert', data);
  });
  
  deviceAgent.on('deviceOperationStarted', (data) => {
    io.emit('device:operationStarted', data);
  });
  
  deviceAgent.on('deviceOperationCompleted', (data) => {
    io.emit('device:operationCompleted', data);
  });
  
  // Workflow Agent events
  workflowAgent.on('workflowCreated', (data) => {
    io.emit('workflow:created', data);
  });
  
  workflowAgent.on('workflowStarted', (data) => {
    io.emit('workflow:started', data);
  });
  
  workflowAgent.on('workflowPaused', (data) => {
    io.emit('workflow:paused', data);
  });
  
  workflowAgent.on('workflowResumed', (data) => {
    io.emit('workflow:resumed', data);
  });
  
  workflowAgent.on('workflowCompleted', (data) => {
    io.emit('workflow:completed', data);
  });
  
  workflowAgent.on('workflowFailed', (data) => {
    io.emit('workflow:failed', data);
  });
  
  workflowAgent.on('workflowProgress', (data) => {
    io.emit('workflow:progress', data);
  });
  
  workflowAgent.on('stepStarted', (data) => {
    io.emit('workflow:stepStarted', data);
  });
  
  workflowAgent.on('stepCompleted', (data) => {
    io.emit('workflow:stepCompleted', data);
  });
  
  workflowAgent.on('stepFailed', (data) => {
    io.emit('workflow:stepFailed', data);
  });
  
  workflowAgent.on('stepRetry', (data) => {
    io.emit('workflow:stepRetry', data);
  });
  
  // Data Agent events
  dataAgent.on('streamCreated', (data) => {
    io.emit('data:streamCreated', data);
  });
  
  dataAgent.on('streamData', (data) => {
    io.emit('data:streamData', data);
  });
  
  dataAgent.on('dataProcessed', (data) => {
    io.emit('data:processed', data);
  });
  
  dataAgent.on('datasetStored', (data) => {
    io.emit('data:datasetStored', data);
  });
  
  dataAgent.on('visualizationCreated', (data) => {
    io.emit('data:visualizationCreated', data);
  });
  
  // Notification Agent events
  notificationAgent.on('notificationSent', (data) => {
    io.emit('notification:sent', data);
  });
  
  notificationAgent.on('alertCreated', (data) => {
    io.emit('notification:alertCreated', data);
  });
  
  notificationAgent.on('alertEscalated', (data) => {
    io.emit('notification:alertEscalated', data);
  });
  
  notificationAgent.on('alertResolved', (data) => {
    io.emit('notification:alertResolved', data);
  });
  
  notificationAgent.on('alertAcknowledged', (data) => {
    io.emit('notification:alertAcknowledged', data);
  });
  
  // Scheduler Agent events
  schedulerAgent.on('experimentScheduled', (data) => {
    io.emit('scheduler:experimentScheduled', data);
  });
  
  schedulerAgent.on('taskStarting', (data) => {
    io.emit('scheduler:taskStarting', data);
  });
  
  schedulerAgent.on('taskStarted', (data) => {
    io.emit('scheduler:taskStarted', data);
  });
  
  schedulerAgent.on('taskCompleted', (data) => {
    io.emit('scheduler:taskCompleted', data);
  });
  
  schedulerAgent.on('taskCancelled', (data) => {
    io.emit('scheduler:taskCancelled', data);
  });
  
  schedulerAgent.on('taskRescheduled', (data) => {
    io.emit('scheduler:taskRescheduled', data);
  });
  
  schedulerAgent.on('taskReminder', (data) => {
    io.emit('scheduler:taskReminder', data);
  });
}

// ============================================
// API Routes
// ============================================

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    service: 'SYNAPSE CORE API',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

// API status endpoint
app.get('/api/status', (req, res) => {
  const status = {
    service: 'SYNAPSE CORE',
    tagline: 'Where Intelligence Meets Automation',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
    agents: orchestrator ? orchestrator.getAllAgentStatus() : { status: 'initializing' }
  };
  
  res.json(status);
});

// Mount API routes
app.use('/api/experiments', experimentsRoutes);
app.use('/api/devices', devicesRoutes);
app.use('/api/workflows', workflowsRoutes);
app.use('/api/users', usersRoutes);
app.use('/api/analytics', analyticsRoutes);

// Agent orchestrator routes
app.get('/api/agents', (req, res) => {
  if (!orchestrator) {
    return res.status(503).json({ error: 'Orchestrator not initialized' });
  }
  
  res.json({
    success: true,
    data: orchestrator.getAllAgentStatus()
  });
});

app.get('/api/agents/:name', (req, res) => {
  if (!orchestrator) {
    return res.status(503).json({ error: 'Orchestrator not initialized' });
  }
  
  const status = orchestrator.getAgentStatus(req.params.name);
  
  if (status.error) {
    return res.status(404).json({
      success: false,
      error: status.error
    });
  }
  
  res.json({
    success: true,
    data: status
  });
});

app.post('/api/agents/:name/restart', (req, res) => {
  if (!orchestrator) {
    return res.status(503).json({ error: 'Orchestrator not initialized' });
  }
  
  try {
    const status = orchestrator.restartAgent(req.params.name);
    res.json({
      success: true,
      message: `Agent ${req.params.name} restarted`,
      data: status
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// ============================================
// WebSocket Handling
// ============================================

io.on('connection', (socket) => {
  console.log(`[WebSocket] Client connected: ${socket.id}`);
  
  // Send welcome message
  socket.emit('connected', {
    message: 'Connected to SYNAPSE CORE',
    socketId: socket.id,
    timestamp: new Date().toISOString()
  });
  
  // Handle subscription to specific events
  socket.on('subscribe', (channel) => {
    socket.join(channel);
    console.log(`[WebSocket] Client ${socket.id} subscribed to: ${channel}`);
    socket.emit('subscribed', { channel });
  });
  
  socket.on('unsubscribe', (channel) => {
    socket.leave(channel);
    console.log(`[WebSocket] Client ${socket.id} unsubscribed from: ${channel}`);
    socket.emit('unsubscribed', { channel });
  });
  
  // Handle client ping
  socket.on('ping', () => {
    socket.emit('pong', { timestamp: new Date().toISOString() });
  });
  
  // Handle request for current state
  socket.on('getState', async (callback) => {
    if (orchestrator) {
      const state = {
        agents: orchestrator.getAllAgentStatus(),
        timestamp: new Date().toISOString()
      };
      callback(state);
    } else {
      callback({ error: 'Orchestrator not ready' });
    }
  });
  
  // Handle disconnection
  socket.on('disconnect', (reason) => {
    console.log(`[WebSocket] Client disconnected: ${socket.id} (${reason})`);
  });
});

// ============================================
// Error Handling
// ============================================

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: 'Endpoint not found',
    path: req.path,
    method: req.method
  });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error('[ERROR]', err);
  
  res.status(err.status || 500).json({
    success: false,
    error: err.message || 'Internal server error',
    timestamp: new Date().toISOString()
  });
});

// ============================================
// Server Startup
// ============================================

const PORT = process.env.PORT || 3001;
const HOST = process.env.HOST || '0.0.0.0';

async function startServer() {
  try {
    // Initialize orchestrator first
    await initializeOrchestrator();
    
    // Start HTTP server
    server.listen(PORT, HOST, () => {
      console.log('');
      console.log('╔══════════════════════════════════════════════════════════════╗');
      console.log('║                                                              ║');
      console.log('║           SYNAPSE CORE - Laboratory Management               ║');
      console.log('║               "Where Intelligence Meets Automation"           ║');
      console.log('║                                                              ║');
      console.log('╚══════════════════════════════════════════════════════════════╝');
      console.log('');
      console.log(`[SYNAPSE CORE] Server running on http://${HOST}:${PORT}`);
      console.log(`[SYNAPSE CORE] API Documentation: http://${HOST}:${PORT}/api/status`);
      console.log(`[SYNAPSE CORE] WebSocket endpoint: ws://${HOST}:${PORT}`);
      console.log('');
      console.log('[SYNAPSE CORE] Available endpoints:');
      console.log('  - GET  /health                    - Health check');
      console.log('  - GET  /api/status                - API status');
      console.log('  - GET  /api/agents                - Agent status');
      console.log('  - GET  /api/experiments           - Experiments CRUD');
      console.log('  - GET  /api/devices               - Devices CRUD');
      console.log('  - GET  /api/workflows             - Workflows CRUD');
      console.log('  - GET  /api/users                 - Users CRUD');
      console.log('  - GET  /api/analytics             - Analytics data');
      console.log('');
    });
  } catch (error) {
    console.error('[SYNAPSE CORE] Failed to start server:', error);
    process.exit(1);
  }
}

// Handle graceful shutdown
process.on('SIGTERM', async () => {
  console.log('[SYNAPSE CORE] SIGTERM received, shutting down gracefully...');
  
  if (orchestrator) {
    orchestrator.stop();
  }
  
  server.close(() => {
    console.log('[SYNAPSE CORE] Server closed');
    process.exit(0);
  });
});

process.on('SIGINT', async () => {
  console.log('[SYNAPSE CORE] SIGINT received, shutting down gracefully...');
  
  if (orchestrator) {
    orchestrator.stop();
  }
  
  server.close(() => {
    console.log('[SYNAPSE CORE] Server closed');
    process.exit(0);
  });
});

// Handle uncaught errors
process.on('uncaughtException', (error) => {
  console.error('[SYNAPSE CORE] Uncaught Exception:', error);
  process.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('[SYNAPSE CORE] Unhandled Rejection at:', promise, 'reason:', reason);
});

// Start the server
startServer();

module.exports = { app, server, io };
