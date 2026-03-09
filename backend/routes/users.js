/**
 * SYNAPSE CORE - Users API Routes
 * User management for the laboratory platform
 */

const express = require('express');
const router = express.Router();
const fs = require('fs').promises;
const path = require('path');
const { v4: uuidv4 } = require('uuid');

const USERS_FILE = path.join(__dirname, '../data/users.json');

// Helper to load users
async function loadUsers() {
  try {
    const data = await fs.readFile(USERS_FILE, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    return { users: [] };
  }
}

// Helper to save users
async function saveUsers(usersData) {
  await fs.writeFile(USERS_FILE, JSON.stringify(usersData, null, 2));
}

// GET /api/users - List all users
router.get('/', async (req, res) => {
  try {
    const data = await loadUsers();
    let users = data.users;
    
    // Apply filters
    if (req.query.role) {
      users = users.filter(u => u.role === req.query.role);
    }
    if (req.query.department) {
      users = users.filter(u => u.department === req.query.department);
    }
    if (req.query.status) {
      users = users.filter(u => u.status === req.query.status);
    }
    
    // Remove sensitive data
    users = users.map(u => ({
      id: u.id,
      name: u.name,
      email: u.email,
      role: u.role,
      department: u.department,
      avatar: u.avatar,
      status: u.status,
      createdAt: u.createdAt,
      lastLogin: u.lastLogin,
      stats: u.stats
    }));
    
    res.json({
      success: true,
      count: users.length,
      data: users
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// GET /api/users/roles - Get all user roles
router.get('/roles', async (req, res) => {
  try {
    const data = await loadUsers();
    const roles = [...new Set(data.users.map(u => u.role))];
    
    res.json({
      success: true,
      data: roles
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// GET /api/users/departments - Get all departments
router.get('/departments', async (req, res) => {
  try {
    const data = await loadUsers();
    const departments = [...new Set(data.users.map(u => u.department))];
    
    res.json({
      success: true,
      data: departments
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// GET /api/users/stats - Get user statistics
router.get('/stats', async (req, res) => {
  try {
    const data = await loadUsers();
    
    const stats = {
      total: data.users.length,
      byRole: {},
      byDepartment: {},
      byStatus: {},
      activeToday: 0,
      totalExperiments: 0,
      totalPublications: 0
    };
    
    const today = new Date().toDateString();
    
    data.users.forEach(user => {
      stats.byRole[user.role] = (stats.byRole[user.role] || 0) + 1;
      stats.byDepartment[user.department] = (stats.byDepartment[user.department] || 0) + 1;
      stats.byStatus[user.status] = (stats.byStatus[user.status] || 0) + 1;
      
      if (user.lastLogin && new Date(user.lastLogin).toDateString() === today) {
        stats.activeToday++;
      }
      
      if (user.stats) {
        stats.totalExperiments += user.stats.experimentsCreated || 0;
        stats.totalPublications += user.stats.publications || 0;
      }
    });
    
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

// GET /api/users/:id - Get single user
router.get('/:id', async (req, res) => {
  try {
    const data = await loadUsers();
    const user = data.users.find(u => u.id === req.params.id);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        error: `User not found: ${req.params.id}`
      });
    }
    
    // Remove sensitive data
    const safeUser = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      department: user.department,
      avatar: user.avatar,
      status: user.status,
      createdAt: user.createdAt,
      lastLogin: user.lastLogin,
      permissions: user.permissions,
      preferences: user.preferences,
      stats: user.stats
    };
    
    res.json({
      success: true,
      data: safeUser
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// POST /api/users - Create new user
router.post('/', async (req, res) => {
  try {
    const data = await loadUsers();
    
    const userData = {
      name: req.body.name,
      email: req.body.email,
      role: req.body.role || 'research_scientist',
      department: req.body.department,
      avatar: req.body.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${req.body.name}`,
      status: 'active',
      createdAt: new Date().toISOString(),
      lastLogin: null,
      permissions: req.body.permissions || ['read', 'write'],
      preferences: {
        notifications: {
          email: true,
          push: true,
          experimentComplete: true,
          deviceAlerts: true
        },
        theme: 'light',
        language: 'en',
        ...req.body.preferences
      },
      stats: {
        experimentsCreated: 0,
        experimentsCompleted: 0,
        publications: 0,
        citations: 0
      }
    };
    
    // Validate required fields
    if (!userData.name || !userData.email) {
      return res.status(400).json({
        success: false,
        error: 'Name and email are required'
      });
    }
    
    // Check for duplicate email
    if (data.users.some(u => u.email === userData.email)) {
      return res.status(409).json({
        success: false,
        error: 'User with this email already exists'
      });
    }
    
    const newUser = {
      id: `user-${uuidv4().split('-')[0]}`,
      ...userData
    };
    
    data.users.push(newUser);
    await saveUsers(data);
    
    // Notify via WebSocket
    const io = req.app.locals.io;
    if (io) {
      io.emit('user:created', { id: newUser.id, name: newUser.name });
    }
    
    res.status(201).json({
      success: true,
      message: 'User created successfully',
      data: {
        id: newUser.id,
        name: newUser.name,
        email: newUser.email,
        role: newUser.role,
        department: newUser.department,
        avatar: newUser.avatar,
        status: newUser.status,
        createdAt: newUser.createdAt
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// PUT /api/users/:id - Update user
router.put('/:id', async (req, res) => {
  try {
    const data = await loadUsers();
    const userIndex = data.users.findIndex(u => u.id === req.params.id);
    
    if (userIndex === -1) {
      return res.status(404).json({
        success: false,
        error: `User not found: ${req.params.id}`
      });
    }
    
    const user = data.users[userIndex];
    
    // Update allowed fields
    const allowedUpdates = ['name', 'email', 'role', 'department', 'avatar', 'status', 'preferences'];
    allowedUpdates.forEach(field => {
      if (req.body[field] !== undefined) {
        user[field] = req.body[field];
      }
    });
    
    // Merge preferences if provided
    if (req.body.preferences) {
      user.preferences = { ...user.preferences, ...req.body.preferences };
    }
    
    await saveUsers(data);
    
    // Notify via WebSocket
    const io = req.app.locals.io;
    if (io) {
      io.emit('user:updated', { id: user.id, name: user.name });
    }
    
    res.json({
      success: true,
      message: 'User updated successfully',
      data: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        department: user.department,
        avatar: user.avatar,
        status: user.status
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// DELETE /api/users/:id - Delete user
router.delete('/:id', async (req, res) => {
  try {
    const data = await loadUsers();
    const userIndex = data.users.findIndex(u => u.id === req.params.id);
    
    if (userIndex === -1) {
      return res.status(404).json({
        success: false,
        error: `User not found: ${req.params.id}`
      });
    }
    
    data.users.splice(userIndex, 1);
    await saveUsers(data);
    
    // Notify via WebSocket
    const io = req.app.locals.io;
    if (io) {
      io.emit('user:deleted', { userId: req.params.id });
    }
    
    res.json({
      success: true,
      message: 'User deleted successfully',
      data: { userId: req.params.id }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// POST /api/users/:id/login - Record user login
router.post('/:id/login', async (req, res) => {
  try {
    const data = await loadUsers();
    const user = data.users.find(u => u.id === req.params.id);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        error: `User not found: ${req.params.id}`
      });
    }
    
    user.lastLogin = new Date().toISOString();
    await saveUsers(data);
    
    res.json({
      success: true,
      message: 'Login recorded',
      data: {
        id: user.id,
        name: user.name,
        lastLogin: user.lastLogin
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// GET /api/users/:id/preferences - Get user preferences
router.get('/:id/preferences', async (req, res) => {
  try {
    const data = await loadUsers();
    const user = data.users.find(u => u.id === req.params.id);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        error: `User not found: ${req.params.id}`
      });
    }
    
    res.json({
      success: true,
      data: user.preferences || {}
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// PUT /api/users/:id/preferences - Update user preferences
router.put('/:id/preferences', async (req, res) => {
  try {
    const data = await loadUsers();
    const user = data.users.find(u => u.id === req.params.id);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        error: `User not found: ${req.params.id}`
      });
    }
    
    user.preferences = { ...user.preferences, ...req.body };
    await saveUsers(data);
    
    res.json({
      success: true,
      message: 'Preferences updated successfully',
      data: user.preferences
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// GET /api/users/:id/stats - Get user statistics
router.get('/:id/stats', async (req, res) => {
  try {
    const data = await loadUsers();
    const user = data.users.find(u => u.id === req.params.id);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        error: `User not found: ${req.params.id}`
      });
    }
    
    res.json({
      success: true,
      data: user.stats || {}
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// PUT /api/users/:id/stats - Update user statistics
router.put('/:id/stats', async (req, res) => {
  try {
    const data = await loadUsers();
    const user = data.users.find(u => u.id === req.params.id);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        error: `User not found: ${req.params.id}`
      });
    }
    
    user.stats = { ...user.stats, ...req.body };
    await saveUsers(data);
    
    res.json({
      success: true,
      message: 'Statistics updated successfully',
      data: user.stats
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

module.exports = router;
