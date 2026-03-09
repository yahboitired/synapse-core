# SYNAPSE CORE Backend

**"Where Intelligence Meets Automation"**

A fully functional agentic backend for scientific research laboratory management. Built with Express.js, Socket.IO, and autonomous AI agents.

## Features

- **6 Autonomous Agents** working together to manage laboratory operations
- **Real-time WebSocket Communication** for live updates
- **RESTful API** for all CRUD operations
- **Agent Orchestration** with conflict resolution and health monitoring
- **Comprehensive Analytics** and reporting
- **Mock Data** for 22+ experiments, 27+ devices, 10+ workflows, 12+ users

## Architecture

```
SYNAPSE CORE Backend
├── Agents (6 autonomous agents)
│   ├── experimentAgent.js    - Manages experiment lifecycle
│   ├── deviceAgent.js        - Manages hardware devices
│   ├── workflowAgent.js      - Orchestrates workflows
│   ├── dataAgent.js          - Manages data flow
│   ├── notificationAgent.js  - Handles alerts
│   └── schedulerAgent.js     - Manages scheduling
├── Routes (REST API)
│   ├── experiments.js        - Experiment CRUD
│   ├── devices.js            - Device management
│   ├── workflows.js          - Workflow management
│   ├── users.js              - User management
│   └── analytics.js          - Analytics data
├── Data (JSON files)
│   ├── experiments.json      - 22 experiments
│   ├── devices.json          - 27 devices
│   ├── workflows.json        - 10 workflows
│   ├── users.json            - 12 users
│   └── analytics.json        - Analytics data
├── orchestrator.js           - Agent orchestrator
└── server.js                 - Express + Socket.IO server
```

## Quick Start

### Prerequisites

- Node.js >= 16.0.0
- npm or yarn

### Installation

```bash
# Install dependencies
npm install

# Start the server
npm start

# Or start in development mode with auto-reload
npm run dev
```

### Environment Variables

Create a `.env` file in the root directory:

```env
PORT=3001
HOST=0.0.0.0
CLIENT_URL=http://localhost:3000
```

## API Documentation

### Base URL

```
http://localhost:3001/api
```

### Endpoints

#### Health & Status

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/health` | Health check |
| GET | `/api/status` | API status and agent info |

#### Experiments

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/experiments` | List all experiments |
| GET | `/api/experiments/:id` | Get single experiment |
| POST | `/api/experiments` | Create new experiment |
| PUT | `/api/experiments/:id` | Update experiment |
| DELETE | `/api/experiments/:id` | Delete experiment |
| POST | `/api/experiments/:id/start` | Start experiment |
| POST | `/api/experiments/:id/stop` | Stop experiment |
| POST | `/api/experiments/:id/pause` | Pause experiment |
| GET | `/api/experiments/:id/progress` | Get experiment progress |
| GET | `/api/experiments/:id/logs` | Get experiment logs |
| GET | `/api/experiments/:id/results` | Get experiment results |
| GET | `/api/experiments/stats` | Get experiment statistics |

#### Devices

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/devices` | List all devices |
| GET | `/api/devices/:id` | Get single device |
| POST | `/api/devices` | Register new device |
| PUT | `/api/devices/:id` | Update device |
| DELETE | `/api/devices/:id` | Deregister device |
| PUT | `/api/devices/:id/status` | Update device status |
| GET | `/api/devices/:id/metrics` | Get device metrics |
| PUT | `/api/devices/:id/metrics` | Update device metrics |
| GET | `/api/devices/:id/history` | Get device history |
| POST | `/api/devices/:id/operate` | Simulate device operation |
| POST | `/api/devices/:id/maintenance` | Schedule maintenance |
| GET | `/api/devices/stats` | Get device statistics |

#### Workflows

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/workflows` | List all workflows |
| GET | `/api/workflows/:id` | Get single workflow |
| POST | `/api/workflows` | Create new workflow |
| PUT | `/api/workflows/:id` | Update workflow |
| DELETE | `/api/workflows/:id` | Delete workflow |
| POST | `/api/workflows/:id/execute` | Execute workflow |
| GET | `/api/workflows/:id/status` | Get workflow status |
| POST | `/api/workflows/:id/pause` | Pause workflow |
| POST | `/api/workflows/:id/resume` | Resume workflow |
| GET | `/api/workflows/:id/steps` | Get workflow steps |
| POST | `/api/workflows/:id/steps/:stepId/retry` | Retry failed step |
| GET | `/api/workflows/:id/report` | Generate workflow report |
| GET | `/api/workflows/stats` | Get workflow statistics |

#### Users

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/users` | List all users |
| GET | `/api/users/:id` | Get single user |
| POST | `/api/users` | Create new user |
| PUT | `/api/users/:id` | Update user |
| DELETE | `/api/users/:id` | Delete user |
| POST | `/api/users/:id/login` | Record user login |
| GET | `/api/users/:id/preferences` | Get user preferences |
| PUT | `/api/users/:id/preferences` | Update user preferences |
| GET | `/api/users/:id/stats` | Get user statistics |
| GET | `/api/users/stats` | Get all user statistics |

#### Analytics

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/analytics/overview` | Dashboard overview |
| GET | `/api/analytics/experiments` | Experiment statistics |
| GET | `/api/analytics/experiments/trend` | Experiment trend data |
| GET | `/api/analytics/devices` | Device utilization |
| GET | `/api/analytics/devices/trend` | Device uptime trend |
| GET | `/api/analytics/workflows` | Workflow metrics |
| GET | `/api/analytics/workflows/performance` | Workflow performance |
| GET | `/api/analytics/users` | User statistics |
| GET | `/api/analytics/system` | System health |
| GET | `/api/analytics/dashboard` | Full dashboard data |
| GET | `/api/analytics/reports/:type` | Generate specific report |
| POST | `/api/analytics/refresh` | Refresh analytics data |

#### Agents

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/agents` | Get all agent status |
| GET | `/api/agents/:name` | Get specific agent status |
| POST | `/api/agents/:name/restart` | Restart agent |

## WebSocket Events

### Connection

```javascript
const socket = io('ws://localhost:3001');

socket.on('connected', (data) => {
  console.log('Connected:', data);
});
```

### Subscribing to Channels

```javascript
socket.emit('subscribe', 'experiments');
socket.emit('subscribe', 'devices');
```

### Available Events

#### Experiment Events
- `experiment:created` - New experiment created
- `experiment:started` - Experiment started
- `experiment:paused` - Experiment paused
- `experiment:stopped` - Experiment stopped
- `experiment:completed` - Experiment completed
- `experiment:failed` - Experiment failed
- `experiment:progress` - Experiment progress update

#### Device Events
- `device:registered` - New device registered
- `device:deregistered` - Device deregistered
- `device:statusChanged` - Device status changed
- `device:metricsUpdated` - Device metrics updated
- `device:alert` - Device alert
- `device:operationStarted` - Device operation started
- `device:operationCompleted` - Device operation completed

#### Workflow Events
- `workflow:created` - New workflow created
- `workflow:started` - Workflow started
- `workflow:paused` - Workflow paused
- `workflow:resumed` - Workflow resumed
- `workflow:completed` - Workflow completed
- `workflow:failed` - Workflow failed
- `workflow:progress` - Workflow progress update
- `workflow:stepStarted` - Workflow step started
- `workflow:stepCompleted` - Workflow step completed
- `workflow:stepFailed` - Workflow step failed
- `workflow:stepRetry` - Workflow step retry

#### Data Events
- `data:streamCreated` - Data stream created
- `data:streamData` - New stream data
- `data:processed` - Data processed
- `data:datasetStored` - Dataset stored
- `data:visualizationCreated` - Visualization created

#### Notification Events
- `notification:sent` - Notification sent
- `notification:alertCreated` - Alert created
- `notification:alertEscalated` - Alert escalated
- `notification:alertResolved` - Alert resolved
- `notification:alertAcknowledged` - Alert acknowledged

#### Scheduler Events
- `scheduler:experimentScheduled` - Experiment scheduled
- `scheduler:taskStarting` - Task starting
- `scheduler:taskStarted` - Task started
- `scheduler:taskCompleted` - Task completed
- `scheduler:taskCancelled` - Task cancelled
- `scheduler:taskRescheduled` - Task rescheduled
- `scheduler:taskReminder` - Task reminder

## Agents

### Experiment Agent

Manages the complete experiment lifecycle:
- Create, start, pause, stop experiments
- Track experiment progress
- Generate mock experiment data
- States: pending, running, paused, completed, failed

### Device Agent

Manages hardware devices:
- Monitor device status (online, offline, busy)
- Track device metrics (temperature, utilization, etc.)
- Simulate device operations
- Device registration/deregistration

### Workflow Agent

Orchestrates autonomous workflows:
- Execute workflow steps sequentially
- Handle dependencies between steps
- Retry failed steps (up to 3 attempts)
- Generate workflow reports

### Data Agent

Manages data flow:
- Process incoming data streams
- Store and retrieve datasets
- Generate data visualizations
- Handle data transformations

### Notification Agent

Handles alerts and notifications:
- Send notifications for critical events
- Manage notification preferences
- Email/push simulation
- Alert escalation

### Scheduler Agent

Manages scheduling:
- Schedule experiments
- Resource allocation
- Conflict resolution
- Calendar management

## Data Model

### Experiment

```json
{
  "id": "exp-001",
  "name": "CRISPR Gene Editing",
  "description": "Testing CRISPR-Cas9 efficiency",
  "type": "genetic",
  "status": "running",
  "priority": "high",
  "createdAt": "2024-01-15T08:00:00Z",
  "startedAt": "2024-01-15T09:30:00Z",
  "completedAt": null,
  "progress": 67,
  "researcher": "user-001",
  "deviceIds": ["dev-001", "dev-002"],
  "workflowId": "wf-001",
  "parameters": {},
  "results": {},
  "logs": []
}
```

### Device

```json
{
  "id": "dev-001",
  "name": "ThermoMixer C",
  "type": "incubator",
  "manufacturer": "Eppendorf",
  "model": "ThermoMixer C",
  "status": "busy",
  "location": "Lab A - Bench 1",
  "metrics": {
    "temperature": 37.2,
    "utilization": 85,
    "uptime": 720
  },
  "capabilities": ["heating", "cooling", "mixing"],
  "health": "good"
}
```

### Workflow

```json
{
  "id": "wf-001",
  "name": "CRISPR Gene Editing Workflow",
  "description": "Complete workflow for CRISPR",
  "status": "running",
  "progress": 67,
  "steps": [
    {
      "id": "step-001",
      "name": "Cell Preparation",
      "status": "completed",
      "order": 1,
      "dependencies": []
    }
  ]
}
```

## Development

### Project Structure

```
backend/
├── agents/           # Autonomous agents
├── data/             # JSON data files
├── routes/           # API routes
├── utils/            # Utility functions
├── orchestrator.js   # Agent orchestrator
├── server.js         # Main server file
├── package.json      # Dependencies
└── README.md         # Documentation
```

### Adding a New Agent

1. Create a new file in `agents/` directory
2. Extend `EventEmitter` and implement required methods
3. Register the agent in `orchestrator.js`
4. Add WebSocket event handlers in `server.js`

### Adding a New Route

1. Create a new file in `routes/` directory
2. Implement Express router with required endpoints
3. Mount the route in `server.js`

## Testing

```bash
# Run tests
npm test
```

## License

MIT

## Support

For support, please contact the SYNAPSE CORE team.

---

**SYNAPSE CORE** - Where Intelligence Meets Automation
