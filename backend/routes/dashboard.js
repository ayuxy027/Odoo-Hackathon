const express = require('express');
const { db } = require('../db/sqlite');
const { verifyToken } = require('../middleware/auth');

const router = express.Router();

// All dashboard routes require authentication
router.use(verifyToken);

// Get dashboard KPIs
router.get('/dashboard/kpis', (req, res) => {
  try {
    // Total products
    const totalProducts = db.prepare(`
      SELECT COUNT(*) as count 
      FROM products
    `).get().count;
    
    // Low stock items (stock < reorder_level and greater than 0)
    const lowStockItems = db.prepare(`
      SELECT COUNT(*) as count 
      FROM products p
      JOIN stock s ON p.id = s.product_id
      WHERE s.quantity < p.reorder_level AND s.quantity > 0
    `).get().count;
    
    // Out of stock items
    const outOfStockItems = db.prepare(`
      SELECT COUNT(*) as count 
      FROM stock 
      WHERE quantity = 0
    `).get().count;
    
    // Pending receipts (status: waiting or ready)
    const pendingReceipts = db.prepare(`
      SELECT COUNT(*) as count 
      FROM stock_documents sd
      JOIN document_types dt ON sd.document_type_id = dt.id
      JOIN statuses s ON sd.status_id = s.id
      WHERE dt.name = 'receipt' AND s.name IN ('waiting', 'ready')
    `).get().count;
    
    // Pending deliveries (status: waiting or ready)
    const pendingDeliveries = db.prepare(`
      SELECT COUNT(*) as count 
      FROM stock_documents sd
      JOIN document_types dt ON sd.document_type_id = dt.id
      JOIN statuses s ON sd.status_id = s.id
      WHERE dt.name = 'delivery' AND s.name IN ('waiting', 'ready')
    `).get().count;
    
    // Scheduled internal transfers (status: waiting or ready)
    const scheduledTransfers = db.prepare(`
      SELECT COUNT(*) as count 
      FROM stock_documents sd
      JOIN document_types dt ON sd.document_type_id = dt.id
      JOIN statuses s ON sd.status_id = s.id
      WHERE dt.name = 'transfer' AND s.name IN ('waiting', 'ready')
    `).get().count;
    
    res.json({
      totalProducts,
      lowStockItems,
      outOfStockItems,
      pendingReceipts,
      pendingDeliveries,
      scheduledTransfers
    });
  } catch (error) {
    console.error('Error fetching dashboard KPIs:', error);
    res.status(500).json({ error: 'Failed to fetch dashboard KPIs' });
  }
});

// Get recent activity (latest stock movements)
router.get('/dashboard/recent-activity', (req, res) => {
  try {
    const recentActivity = db.prepare(`
      SELECT 
        sd.id,
        CASE 
          WHEN dt.name = 'receipt' THEN 'Receipt'
          WHEN dt.name = 'delivery' THEN 'Delivery'
          WHEN dt.name = 'transfer' THEN 'Internal Transfer'
          WHEN dt.name = 'adjustment' THEN 'Stock Adjustment'
          ELSE dt.name
        END as type,
        sd.document_number as ref,
        COUNT(sdi.id) as items,
        s.name as status,
        sd.created_at as date
      FROM stock_documents sd
      JOIN document_types dt ON sd.document_type_id = dt.id
      JOIN statuses s ON sd.status_id = s.id
      LEFT JOIN stock_document_items sdi ON sd.id = sdi.document_id
      WHERE dt.name IN ('receipt', 'delivery', 'transfer', 'adjustment')
      GROUP BY sd.id
      ORDER BY sd.created_at DESC
      LIMIT 10
    `).all();
    
    res.json(recentActivity);
  } catch (error) {
    console.error('Error fetching recent activity:', error);
    res.status(500).json({ error: 'Failed to fetch recent activity' });
  }
});

// Get low stock items
router.get('/dashboard/low-stock-items', (req, res) => {
  try {
    const lowStockItems = db.prepare(`
      SELECT 
        p.id,
        p.name,
        s.quantity as current,
        p.reorder_level as minimum,
        p.uom as unit
      FROM products p
      JOIN stock s ON p.id = s.product_id
      WHERE s.quantity < p.reorder_level AND s.quantity > 0
      ORDER BY s.quantity ASC
    `).all();
    
    res.json(lowStockItems);
  } catch (error) {
    console.error('Error fetching low stock items:', error);
    res.status(500).json({ error: 'Failed to fetch low stock items' });
  }
});

module.exports = router;