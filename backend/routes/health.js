const express = require('express')
const { db } = require('../db/sqlite')

const router = express.Router()

router.get('/health', (req, res) => {
  let dbStatus = 'down'
  let dbError = null

  try {
    // Test database connection and basic query
    const result = db.prepare('SELECT 1 as test').get()
    if (result && result.test === 1) {
      dbStatus = 'up'
    }
  } catch (error) {
    console.error('Health check DB error:', error)
    dbError = error.message
    dbStatus = 'down'
  }

  // Check database schema integrity
  let schemaStatus = 'unknown'
  let schemaError = null
  try {
    // Check if critical tables exist
    const tables = [
      'products',
      'warehouses',
      'stock',
      'stock_documents',
      'stock_document_items',
      'stock_transactions',
      'users',
      'categories',
      'document_types',
      'statuses'
    ]

    let missingTables = []
    for (const table of tables) {
      try {
        db.prepare(`SELECT 1 FROM ${table} LIMIT 0`).get()
      } catch (e) {
        missingTables.push(table)
      }
    }

    if (missingTables.length === 0) {
      schemaStatus = 'up'
    } else {
      schemaError = `Missing tables: ${missingTables.join(', ')}`
      schemaStatus = 'degraded'
    }
  } catch (error) {
    schemaError = error.message
    schemaStatus = 'down'
  }

  // Check application specific metrics
  let appStatus = 'up'
  let appError = null
  let productCount = 0
  let warehouseCount = 0
  let userCount = 0

  try {
    // Check if there are essential records
    productCount = db.prepare('SELECT COUNT(*) as count FROM products').get().count
    warehouseCount = db.prepare('SELECT COUNT(*) as count FROM warehouses').get().count
    userCount = db.prepare('SELECT COUNT(*) as count FROM users').get().count

    // Basic sanity checks
    if (productCount < 1) {
      appError = 'No products found - system may not be fully initialized'
      appStatus = 'degraded'
    }

    if (warehouseCount < 1) {
      appError = 'No warehouses found - system may not be fully initialized'
      appStatus = 'degraded'
    }

    if (userCount < 1) {
      appError = 'No users found - system may not be fully initialized'
      appStatus = 'degraded'
    }
  } catch (error) {
    appError = error.message
    appStatus = 'down'
  }

  // Check if specific API endpoints are available based on the query parameters
  const endpoint = req.query.endpoint || null
  let endpointStatus = null
  if (endpoint) {
    try {
      // For specific endpoint checks, we'll just verify the route exists conceptually
      const validEndpoints = [
        'products', 'receipts', 'deliveries', 'transfers', 'adjustments',
        'move-history', 'dashboard'
      ]

      if (validEndpoints.includes(endpoint)) {
        endpointStatus = { status: 'up', available: true }
      } else {
        endpointStatus = { status: 'down', available: false, error: 'Unknown endpoint' }
      }
    } catch (error) {
      endpointStatus = { status: 'down', error: error.message }
    }
  }

  const systems = {
    api: {
      status: 'up',
      version: process.env.npm_package_version || '1.0.0',
      environment: process.env.NODE_ENV || 'development'
    },
    database: {
      status: dbStatus,
      driver: 'better-sqlite3',
      file: 'backend/data.sqlite',
      connection: dbStatus === 'up',
      schema: schemaStatus,
      error: dbError,
    },
    application: {
      status: appStatus,
      initialized: productCount > 0 && warehouseCount > 0 && userCount > 0,
      error: appError,
    }
  }

  // Add endpoint-specific status if requested
  if (endpointStatus) {
    systems.endpoint = {
      name: endpoint,
      ...endpointStatus
    }
  }

  // Overall status based on critical components
  const overallStatus = dbStatus === 'up' && schemaStatus === 'up' && appStatus === 'up' ? 'ok' : 'degraded'

  res.json({
    status: overallStatus,
    systems,
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    memory: {
      rss: process.memoryUsage().rss,
      heapTotal: process.memoryUsage().heapTotal,
      heapUsed: process.memoryUsage().heapUsed,
    },
    process: {
      pid: process.pid,
      platform: process.platform,
      version: process.version,
    }
  })
})

module.exports = router



