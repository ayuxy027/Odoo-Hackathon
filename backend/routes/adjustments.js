const express = require('express');
const { db } = require('../db/sqlite');
const { verifyToken } = require('../middleware/auth');

const router = express.Router();

// All adjustment routes require authentication
router.use(verifyToken);

// Helper function to get document type ID by name
function getDocumentTypeIdByName(name) {
  const result = db.prepare('SELECT id FROM document_types WHERE name = ?').get(name);
  return result ? result.id : null;
}

// Helper function to get status ID by name
function getStatusIdByName(name) {
  const result = db.prepare('SELECT id FROM statuses WHERE name = ?').get(name);
  return result ? result.id : null;
}

// Get all stock adjustments
router.get('/adjustments', (req, res) => {
  try {
    const adjustments = db.prepare(`
      SELECT 
        sa.id,
        sa.document_number as ref,
        p.name as product,
        p.sku,
        w.name as location,
        sa.old_quantity as oldQty,
        sa.new_quantity as newQty,
        (sa.new_quantity - sa.old_quantity) as difference,
        sa.reason,
        s.name as status,
        sa.created_at as date
      FROM stock_documents sa
      JOIN document_types dt ON sa.document_type_id = dt.id
      JOIN statuses s ON sa.status_id = s.id
      JOIN stock_document_items sai ON sa.id = sai.document_id
      JOIN products p ON sai.product_id = p.id
      JOIN warehouses w ON sa.source_warehouse_id = w.id
      WHERE dt.name = 'adjustment'
      ORDER BY sa.created_at DESC
    `).all();
    
    res.json(adjustments);
  } catch (error) {
    console.error('Error fetching adjustments:', error);
    res.status(500).json({ error: 'Failed to fetch adjustments' });
  }
});

// Get a single stock adjustment
router.get('/adjustments/:id', (req, res) => {
  try {
    const adjustment = db.prepare(`
      SELECT 
        sd.id,
        sd.document_number as ref,
        p.name as product,
        p.sku,
        w.name as location,
        sd.old_quantity as oldQty,
        sd.new_quantity as newQty,
        (sd.new_quantity - sd.old_quantity) as difference,
        sd.reason,
        sd.remarks,
        sd.created_at as date,
        s.name as status,
        u.first_name || ' ' || u.last_name as createdBy,
        sd.validated_at,
        valUser.first_name || ' ' || valUser.last_name as validatedBy
      FROM stock_documents sd
      JOIN document_types dt ON sd.document_type_id = dt.id
      JOIN statuses s ON sd.status_id = s.id
      JOIN stock_document_items sdi ON sd.id = sdi.document_id
      JOIN products p ON sdi.product_id = p.id
      JOIN warehouses w ON sd.source_warehouse_id = w.id
      JOIN users u ON sd.user_id = u.id
      LEFT JOIN users valUser ON sd.validated_by = valUser.id
      WHERE dt.name = 'adjustment' AND sd.id = ?
    `).get(parseInt(req.params.id));
    
    if (!adjustment) {
      return res.status(404).json({ error: 'Adjustment not found' });
    }
    
    res.json(adjustment);
  } catch (error) {
    console.error('Error fetching adjustment:', error);
    res.status(500).json({ error: 'Failed to fetch adjustment' });
  }
});

// Create a new stock adjustment
router.post('/adjustments', (req, res) => {
  const { productId, location, oldQty, newQty, reason, remarks } = req.body;

  if (!productId || !location || oldQty === undefined || newQty === undefined || !reason) {
    return res.status(400).json({ error: 'Product ID, location, old quantity, new quantity, and reason are required' });
  }

  try {
    // Start a transaction
    db.prepare('BEGIN TRANSACTION').run();

    // Verify product exists
    const product = db.prepare('SELECT id, name, sku FROM products WHERE id = ?').get(productId);
    if (!product) {
      throw new Error(`Product with ID ${productId} not found`);
    }

    // Verify warehouse exists
    const warehouse = db.prepare('SELECT id FROM warehouses WHERE name = ?').get(location);
    if (!warehouse) {
      throw new Error(`Warehouse with name ${location} not found`);
    }

    // Get document type and default status
    const adjustmentTypeId = getDocumentTypeIdByName('adjustment');
    const draftStatusId = getStatusIdByName('draft');

    if (!adjustmentTypeId || !draftStatusId) {
      throw new Error('Document type or status not found');
    }

    // Generate document number
    const now = new Date();
    const docNumber = `ADJ-${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}-${Math.floor(1000 + Math.random() * 9000)}`;

    // Create adjustment document
    const insertAdjustmentStmt = db.prepare(`
      INSERT INTO stock_documents
      (document_type_id, status_id, document_number, source_warehouse_id, old_quantity, new_quantity, reason, remarks, user_id)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    // Get the first user ID as default (for non-authenticated testing)
    const defaultUser = db.prepare('SELECT id FROM users LIMIT 1').get();
    const userId = defaultUser ? defaultUser.id : 1; // Fallback to 1 if no users exist

    const adjustmentResult = insertAdjustmentStmt.run(
      adjustmentTypeId,
      draftStatusId, // Start as draft
      docNumber,
      warehouse.id, // Using source_warehouse_id to store the location
      oldQty,
      newQty,
      reason,
      remarks || null,
      userId
    );

    const adjustmentId = adjustmentResult.lastInsertRowid;

    // Add the single product item to the adjustment
    const insertItemStmt = db.prepare(`
      INSERT INTO stock_document_items
      (document_id, product_id, quantity)
      VALUES (?, ?, ?)
    `);

    insertItemStmt.run(
      adjustmentId,
      productId,
      newQty
    );

    // Commit transaction
    db.prepare('COMMIT').run();

    // Return the created adjustment
    const newAdjustment = db.prepare(`
      SELECT
        sd.id,
        sd.document_number as ref,
        p.name as product,
        p.sku,
        w.name as location,
        sd.old_quantity as oldQty,
        sd.new_quantity as newQty,
        (sd.new_quantity - sd.old_quantity) as difference,
        sd.reason,
        s.name as status,
        sd.created_at as date
      FROM stock_documents sd
      JOIN document_types dt ON sd.document_type_id = dt.id
      JOIN statuses s ON sd.status_id = s.id
      JOIN stock_document_items sdi ON sd.id = sdi.document_id
      JOIN products p ON sdi.product_id = p.id
      JOIN warehouses w ON sd.source_warehouse_id = w.id
      WHERE dt.name = 'adjustment' AND sd.id = ?
    `).get(adjustmentId);

    res.status(201).json(newAdjustment);
  } catch (error) {
    // Rollback transaction on error
    db.prepare('ROLLBACK').run();

    console.error('Error creating adjustment:', error);
    res.status(500).json({ error: 'Failed to create adjustment: ' + error.message });
  }
});

// Update a stock adjustment
router.put('/adjustments/:id', (req, res) => {
  const { productId, location, oldQty, newQty, reason, remarks, status } = req.body;
  const adjustmentId = parseInt(req.params.id);

  try {
    // Check if adjustment exists
    const existingAdjustment = db.prepare(`
      SELECT id, status_id FROM stock_documents 
      WHERE id = ? AND document_type_id = (SELECT id FROM document_types WHERE name = 'adjustment')
    `).get(adjustmentId);
    
    if (!existingAdjustment) {
      return res.status(404).json({ error: 'Adjustment not found' });
    }
    
    // Check if adjustment is already processed (status = done)
    const statusInfo = db.prepare('SELECT name FROM statuses WHERE id = ?').get(existingAdjustment.status_id);
    if (statusInfo && statusInfo.name === 'done') {
      return res.status(400).json({ error: 'Cannot update a processed adjustment' });
    }
    
    // Update adjustment details
    let warehouseId;
    if (location) {
      const warehouse = db.prepare('SELECT id FROM warehouses WHERE name = ?').get(location);
      if (!warehouse) {
        return res.status(400).json({ error: `Warehouse with name ${location} not found` });
      }
      warehouseId = warehouse.id;
    }
    
    const updateAdjustmentStmt = db.prepare(`
      UPDATE stock_documents 
      SET source_warehouse_id = COALESCE(?, source_warehouse_id),
          reason = COALESCE(?, reason),
          remarks = COALESCE(?, remarks),
          old_quantity = COALESCE(?, old_quantity),
          new_quantity = COALESCE(?, new_quantity),
          updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `);
    
    updateAdjustmentStmt.run(
      warehouseId || null,
      reason || null,
      remarks || null,
      oldQty !== undefined ? oldQty : null,
      newQty !== undefined ? newQty : null,
      adjustmentId
    );
    
    // Update the product if provided
    if (productId) {
      // Verify product exists
      const product = db.prepare('SELECT id FROM products WHERE id = ?').get(productId);
      if (!product) {
        return res.status(400).json({ error: `Product with ID ${productId} not found` });
      }
      
      // Update the document item
      db.prepare(`
        UPDATE stock_document_items
        SET product_id = ?
        WHERE document_id = ?
      `).run(productId, adjustmentId);
    }
    
    // Update status if provided
    if (status) {
      const statusId = getStatusIdByName(status);
      if (!statusId) {
        return res.status(400).json({ error: 'Invalid status' });
      }
      
      db.prepare('UPDATE stock_documents SET status_id = ? WHERE id = ?').run(statusId, adjustmentId);
    }
    
    // Return updated adjustment
    const updatedAdjustment = db.prepare(`
      SELECT 
        sd.id,
        sd.document_number as ref,
        p.name as product,
        p.sku,
        w.name as location,
        sd.old_quantity as oldQty,
        sd.new_quantity as newQty,
        (sd.new_quantity - sd.old_quantity) as difference,
        sd.reason,
        s.name as status,
        sd.created_at as date
      FROM stock_documents sd
      JOIN document_types dt ON sd.document_type_id = dt.id
      JOIN statuses s ON sd.status_id = s.id
      JOIN stock_document_items sdi ON sd.id = sdi.document_id
      JOIN products p ON sdi.product_id = p.id
      JOIN warehouses w ON sd.source_warehouse_id = w.id
      WHERE dt.name = 'adjustment' AND sd.id = ?
    `).get(adjustmentId);
    
    res.json(updatedAdjustment);
  } catch (error) {
    console.error('Error updating adjustment:', error);
    res.status(500).json({ error: 'Failed to update adjustment' });
  }
});

// Validate/Process a stock adjustment (change status to done)
router.post('/adjustments/:id/validate', (req, res) => {
  const adjustmentId = parseInt(req.params.id);

  try {
    // Check if already in a transaction (better-sqlite3 doesn't support nested transactions)
    // Use a transaction wrapper that handles this safely
    const transaction = db.transaction(() => {
      // Get the adjustment details
      const adjustment = db.prepare(`
        SELECT
          sd.id,
          sd.status_id,
          sd.source_warehouse_id as warehouse_id,
          sd.old_quantity,
          sd.new_quantity,
          sdi.product_id,
          dt.name as document_type,
          s.name as status
        FROM stock_documents sd
        JOIN document_types dt ON sd.document_type_id = dt.id
        JOIN statuses s ON sd.status_id = s.id
        JOIN stock_document_items sdi ON sd.id = sdi.document_id
        WHERE dt.name = 'adjustment' AND sd.id = ?
      `).get(adjustmentId);

      if (!adjustment) {
        throw new Error('Adjustment not found');
      }

      // Check if already processed or canceled
      if (adjustment.status === 'done' || adjustment.status === 'canceled') {
        throw new Error('Adjustment already processed or canceled');
      }

      // Get done status ID
      const doneStatusId = getStatusIdByName('done');
      if (!doneStatusId) {
        throw new Error('Done status not found');
      }

      // Get the current stock value before the adjustment
      const currentStockResult = db.prepare(`
        SELECT quantity FROM stock WHERE product_id = ? AND warehouse_id = ?
      `).get(adjustment.product_id, adjustment.warehouse_id);

      const currentStock = currentStockResult ? currentStockResult.quantity : 0;

      // Update stock to the new quantity
      db.prepare(`
        INSERT OR REPLACE INTO stock (product_id, warehouse_id, quantity, last_updated)
        VALUES (?, ?, ?, CURRENT_TIMESTAMP)
      `).run(adjustment.product_id, adjustment.warehouse_id, adjustment.new_quantity);

      // Create transaction record
      db.prepare(`
        INSERT INTO stock_transactions
        (product_id, document_id, transaction_type, quantity, source_warehouse_id,
         destination_warehouse_id, previous_quantity, new_quantity, reason, reference, user_id)
        VALUES (?, ?, 'ADJUSTMENT', ?, ?, ?,
          ?, ?, ?, 'ADJ-' || ?, 1)
      `).run(
        adjustment.product_id,
        adjustmentId,
        adjustment.new_quantity - currentStock, // The actual difference from current stock
        adjustment.warehouse_id,
        adjustment.warehouse_id, // Same warehouse for adjustments
        currentStock, // Previous quantity
        adjustment.new_quantity, // New quantity
        'Stock adjustment: ' + (adjustment.new_quantity > currentStock ? 'Increase' : 'Decrease'), // Reason
        adjustmentId
      );

      // Update adjustment status to done
      db.prepare(`
        UPDATE stock_documents
        SET status_id = ?, validated_at = CURRENT_TIMESTAMP, validated_by = 1
        WHERE id = ?
      `).run(doneStatusId, adjustmentId);

      return adjustmentId;
    });

    // Execute the transaction
    transaction();

    // Return updated adjustment
    const updatedAdjustment = db.prepare(`
      SELECT
        sd.id,
        sd.document_number as ref,
        p.name as product,
        p.sku,
        w.name as location,
        sd.old_quantity as oldQty,
        sd.new_quantity as newQty,
        (sd.new_quantity - sd.old_quantity) as difference,
        sd.reason,
        s.name as status,
        sd.created_at as date
      FROM stock_documents sd
      JOIN document_types dt ON sd.document_type_id = dt.id
      JOIN statuses s ON sd.status_id = s.id
      JOIN stock_document_items sdi ON sd.id = sdi.document_id
      JOIN products p ON sdi.product_id = p.id
      JOIN warehouses w ON sd.source_warehouse_id = w.id
      WHERE dt.name = 'adjustment' AND sd.id = ?
    `).get(adjustmentId);

    res.json(updatedAdjustment);
  } catch (error) {
    console.error('Error validating adjustment:', error);
    if (error.message === 'Adjustment not found') {
      return res.status(404).json({ error: error.message });
    }
    if (error.message === 'Adjustment already processed or canceled') {
      return res.status(400).json({ error: error.message });
    }
    res.status(500).json({ error: 'Failed to validate adjustment: ' + error.message });
  }
});

// Delete a stock adjustment
router.delete('/adjustments/:id', (req, res) => {
  const adjustmentId = parseInt(req.params.id);

  try {
    // Check if adjustment exists
    const adjustment = db.prepare(`
      SELECT id, status_id 
      FROM stock_documents 
      WHERE id = ? AND document_type_id = (SELECT id FROM document_types WHERE name = 'adjustment')
    `).get(adjustmentId);
    
    if (!adjustment) {
      return res.status(404).json({ error: 'Adjustment not found' });
    }
    
    // Check if adjustment is already processed (status = done)
    const status = db.prepare('SELECT name FROM statuses WHERE id = ?').get(adjustment.status_id);
    if (status && status.name === 'done') {
      return res.status(400).json({ error: 'Cannot delete a processed adjustment' });
    }
    
    // Delete associated items first
    db.prepare('DELETE FROM stock_document_items WHERE document_id = ?').run(adjustmentId);
    
    // Delete the adjustment
    const result = db.prepare('DELETE FROM stock_documents WHERE id = ?').run(adjustmentId);
    
    if (result.changes === 0) {
      return res.status(404).json({ error: 'Adjustment not found' });
    }
    
    res.json({ message: 'Adjustment deleted successfully' });
  } catch (error) {
    console.error('Error deleting adjustment:', error);
    res.status(500).json({ error: 'Failed to delete adjustment' });
  }
});

module.exports = router;