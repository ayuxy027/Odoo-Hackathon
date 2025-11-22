const express = require('express');
const { db } = require('../db/sqlite');
const { verifyToken } = require('../middleware/auth');

const router = express.Router();

// All move history routes require authentication
router.use(verifyToken);

// Get move history with optional filters
router.get('/move-history', (req, res) => {
  try {
    // Extract query parameters
    const { type, startDate, endDate, product } = req.query;
    
    let whereClause = '';
    const params = [];
    
    // Build WHERE clause based on filters
    if (type) {
      whereClause += ' AND dt.name = ?';
      params.push(type.toLowerCase().replace(/\s+/g, '_'));
    }
    
    if (startDate) {
      whereClause += ' AND st.timestamp >= ?';
      params.push(startDate);
    }
    
    if (endDate) {
      whereClause += ' AND st.timestamp <= ?';
      params.push(endDate);
    }
    
    if (product) {
      whereClause += ' AND p.name LIKE ?';
      params.push(`%${product}%`);
    }
    
    const query = `
      SELECT 
        st.id,
        CASE 
          WHEN dt.name = 'receipt' THEN 'Receipt'
          WHEN dt.name = 'delivery' THEN 'Delivery'
          WHEN dt.name = 'transfer' THEN 'Internal Transfer'
          WHEN dt.name = 'adjustment' THEN 'Stock Adjustment'
          ELSE dt.name
        END as type,
        COALESCE(sd.document_number, 'N/A') as ref,
        p.name as product,
        st.quantity,
        COALESCE(src_w.name, 'External') as source,
        COALESCE(dest_w.name, 'External') as destination,
        st.timestamp,
        COALESCE(u.first_name || ' ' || u.last_name, 'System') as user,
        s.name as status
      FROM stock_transactions st
      LEFT JOIN stock_documents sd ON st.document_id = sd.id
      LEFT JOIN document_types dt ON sd.document_type_id = dt.id
      JOIN products p ON st.product_id = p.id
      LEFT JOIN warehouses src_w ON st.source_warehouse_id = src_w.id
      LEFT JOIN warehouses dest_w ON st.destination_warehouse_id = dest_w.id
      LEFT JOIN users u ON st.user_id = u.id
      LEFT JOIN statuses s ON sd.status_id = s.id
      WHERE 1=1 ${whereClause}
      ORDER BY st.timestamp DESC
      LIMIT 100
    `;
    
    const moveHistory = db.prepare(query).all(...params);
    
    res.json(moveHistory);
  } catch (error) {
    console.error('Error fetching move history:', error);
    res.status(500).json({ error: 'Failed to fetch move history' });
  }
});

// Get move history for a specific product
router.get('/move-history/product/:productId', (req, res) => {
  try {
    const productId = parseInt(req.params.productId);
    
    const moveHistory = db.prepare(`
      SELECT 
        st.id,
        CASE 
          WHEN dt.name = 'receipt' THEN 'Receipt'
          WHEN dt.name = 'delivery' THEN 'Delivery'
          WHEN dt.name = 'transfer' THEN 'Internal Transfer'
          WHEN dt.name = 'adjustment' THEN 'Stock Adjustment'
          ELSE dt.name
        END as type,
        COALESCE(sd.document_number, 'N/A') as ref,
        p.name as product,
        st.quantity,
        COALESCE(src_w.name, 'External') as source,
        COALESCE(dest_w.name, 'External') as destination,
        st.timestamp,
        COALESCE(u.first_name || ' ' || u.last_name, 'System') as user,
        s.name as status
      FROM stock_transactions st
      LEFT JOIN stock_documents sd ON st.document_id = sd.id
      LEFT JOIN document_types dt ON sd.document_type_id = dt.id
      JOIN products p ON st.product_id = p.id
      LEFT JOIN warehouses src_w ON st.source_warehouse_id = src_w.id
      LEFT JOIN warehouses dest_w ON st.destination_warehouse_id = dest_w.id
      LEFT JOIN users u ON st.user_id = u.id
      LEFT JOIN statuses s ON sd.status_id = s.id
      WHERE st.product_id = ?
      ORDER BY st.timestamp DESC
    `).all(productId);
    
    res.json(moveHistory);
  } catch (error) {
    console.error('Error fetching product move history:', error);
    res.status(500).json({ error: 'Failed to fetch product move history' });
  }
});

// Get move history summary
router.get('/move-history/summary', (req, res) => {
  try {
    // Get summary of all transactions grouped by type and date
    const summary = db.prepare(`
      SELECT 
        CASE 
          WHEN dt.name = 'receipt' THEN 'Receipt'
          WHEN dt.name = 'delivery' THEN 'Delivery' 
          WHEN dt.name = 'transfer' THEN 'Internal Transfer'
          WHEN dt.name = 'adjustment' THEN 'Stock Adjustment'
          ELSE dt.name
        END as type,
        DATE(st.timestamp) as date,
        COUNT(*) as count,
        SUM(CASE WHEN st.quantity > 0 THEN st.quantity ELSE 0 END) as total_in,
        SUM(CASE WHEN st.quantity < 0 THEN ABS(st.quantity) ELSE 0 END) as total_out
      FROM stock_transactions st
      LEFT JOIN stock_documents sd ON st.document_id = sd.id
      LEFT JOIN document_types dt ON sd.document_type_id = dt.id
      GROUP BY type, DATE(st.timestamp)
      ORDER BY st.timestamp DESC
    `).all();
    
    res.json(summary);
  } catch (error) {
    console.error('Error fetching move history summary:', error);
    res.status(500).json({ error: 'Failed to fetch move history summary' });
  }
});

module.exports = router;