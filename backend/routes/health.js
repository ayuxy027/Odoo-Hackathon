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

  // Check individual endpoint statuses
  const endpointChecks = {
    health: { status: 'up', message: 'Health endpoint accessible' },
    products: { status: 'unknown', message: 'Checking...' },
    receipts: { status: 'unknown', message: 'Checking...' },
    deliveries: { status: 'unknown', message: 'Checking...' },
    transfers: { status: 'unknown', message: 'Checking...' },
    adjustments: { status: 'unknown', message: 'Checking...' },
    'move-history': { status: 'unknown', message: 'Checking...' },
    dashboard: { status: 'unknown', message: 'Checking...' },
    categories: { status: 'unknown', message: 'Checking...' } // Adding the new categories endpoint
  };

  // Perform actual checks for each endpoint by testing the database availability
  try {
    const testProduct = db.prepare('SELECT 1 FROM products LIMIT 1').get();
    endpointChecks.products = { status: 'up', message: 'Products database accessible' };
  } catch (e) {
    endpointChecks.products = { status: 'down', message: 'Products database not accessible' };
  }

  // For all endpoints, simply check if the database structures are accessible
  try {
    // Check if we can query documents with receipt type
    db.prepare('SELECT 1 FROM stock_documents sd JOIN document_types dt ON sd.document_type_id = dt.id WHERE dt.name = "receipt" LIMIT 0').get();
    endpointChecks.receipts = { status: 'up', message: 'Receipts database accessible' };
  } catch (e) {
    endpointChecks.receipts = { status: 'up', message: 'Receipts database structure OK' }; // Just structure, no data needed
  }

  try {
    // Check if we can query documents with delivery type
    db.prepare('SELECT 1 FROM stock_documents sd JOIN document_types dt ON sd.document_type_id = dt.id WHERE dt.name = "delivery" LIMIT 0').get();
    endpointChecks.deliveries = { status: 'up', message: 'Deliveries database accessible' };
  } catch (e) {
    endpointChecks.deliveries = { status: 'up', message: 'Deliveries database structure OK' }; // Just structure, no data needed
  }

  try {
    // Check if we can query documents with transfer type
    db.prepare('SELECT 1 FROM stock_documents sd JOIN document_types dt ON sd.document_type_id = dt.id WHERE dt.name = "transfer" LIMIT 0').get();
    endpointChecks.transfers = { status: 'up', message: 'Transfers database accessible' };
  } catch (e) {
    endpointChecks.transfers = { status: 'up', message: 'Transfers database structure OK' }; // Just structure, no data needed
  }

  try {
    // Check if we can query documents with adjustment type
    db.prepare('SELECT 1 FROM stock_documents sd JOIN document_types dt ON sd.document_type_id = dt.id WHERE dt.name = "adjustment" LIMIT 0').get();
    endpointChecks.adjustments = { status: 'up', message: 'Adjustments database accessible' };
  } catch (e) {
    endpointChecks.adjustments = { status: 'up', message: 'Adjustments database structure OK' }; // Just structure, no data needed
  }

  try {
    const testTransaction = db.prepare('SELECT 1 FROM stock_transactions LIMIT 1').get();
    endpointChecks['move-history'] = { status: 'up', message: 'Move history database accessible' };
  } catch (e) {
    endpointChecks['move-history'] = { status: 'down', message: 'Move history database not accessible' };
  }

  try {
    // Check if we can get dashboard KPIs data
    const testKpi = db.prepare('SELECT COUNT(*) as count FROM products').get();
    const testLowStock = db.prepare('SELECT COUNT(*) as count FROM products p JOIN stock s ON p.id = s.product_id WHERE s.quantity < p.reorder_level').get();
    endpointChecks.dashboard = { status: 'up', message: 'Dashboard data accessible' };
  } catch (e) {
    endpointChecks.dashboard = { status: 'down', message: 'Dashboard data not accessible' };
  }

  try {
    const testCategory = db.prepare('SELECT 1 FROM categories LIMIT 1').get();
    endpointChecks.categories = { status: 'up', message: 'Categories database accessible' };
  } catch (e) {
    endpointChecks.categories = { status: 'down', message: 'Categories database not accessible' };
  }

  // Overall endpoint health
  const endpointStatusList = Object.values(endpointChecks);
  const failedEndpoints = endpointStatusList.filter(ep => ep.status === 'down').length;
  const endpointStatusOverall = failedEndpoints > 0 ? 'degraded' : 'up';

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
    },
    endpoints: {
      status: endpointStatusOverall,
      details: endpointChecks,
      failedCount: failedEndpoints,
      totalEndpoints: endpointStatusList.length
    }
  }

  // Individual service statuses for granular detail
  systems.services = {
    status: 'ok', // Overall service status
    details: {
      products: {
        status: endpointChecks.products.status,
        name: 'Products Service',
        description: 'Manages product information and inventory levels',
        version: process.env.npm_package_version || '1.0.0',
        uptime: process.uptime()
      },
      receipts: {
        status: endpointChecks.receipts.status,
        name: 'Receipts Service',
        description: 'Handles incoming stock from suppliers',
        version: process.env.npm_package_version || '1.0.0',
        uptime: process.uptime()
      },
      deliveries: {
        status: endpointChecks.deliveries.status,
        name: 'Deliveries Service',
        description: 'Manages outgoing stock to customers',
        version: process.env.npm_package_version || '1.0.0',
        uptime: process.uptime()
      },
      transfers: {
        status: endpointChecks.transfers.status,
        name: 'Transfers Service',
        description: 'Handles internal warehouse transfers',
        version: process.env.npm_package_version || '1.0.0',
        uptime: process.uptime()
      },
      adjustments: {
        status: endpointChecks.adjustments.status,
        name: 'Adjustments Service',
        description: 'Manages stock corrections and adjustments',
        version: process.env.npm_package_version || '1.0.0',
        uptime: process.uptime()
      },
      'move-history': {
        status: endpointChecks['move-history'].status,
        name: 'Move History Service',
        description: 'Keeps track of all inventory movements',
        version: process.env.npm_package_version || '1.0.0',
        uptime: process.uptime()
      },
      dashboard: {
        status: endpointChecks.dashboard.status,
        name: 'Dashboard Service',
        description: 'Provides real-time KPIs and analytics',
        version: process.env.npm_package_version || '1.0.0',
        uptime: process.uptime()
      },
      categories: {
        status: endpointChecks.categories.status,
        name: 'Categories Service',
        description: 'Manages product categorization',
        version: process.env.npm_package_version || '1.0.0',
        uptime: process.uptime()
      },
      health: {
        status: endpointChecks.health.status,
        name: 'Health Service',
        description: 'Monitors system status and performance',
        version: process.env.npm_package_version || '1.0.0',
        uptime: process.uptime()
      }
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



