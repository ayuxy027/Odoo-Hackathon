const express = require('express');
const { db } = require('../db/sqlite');
const { verifyToken } = require('../middleware/auth');

const router = express.Router();

// All receipt routes require authentication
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

// Get all receipts
router.get('/receipts', (req, res) => {
  try {
    const receipts = db.prepare(`
      SELECT 
        sd.id,
        sd.document_number as ref,
        sd.supplier,
        sd.created_at as date,
        COUNT(sdi.id) as items,
        s.name as status
      FROM stock_documents sd
      JOIN document_types dt ON sd.document_type_id = dt.id
      JOIN statuses s ON sd.status_id = s.id
      LEFT JOIN stock_document_items sdi ON sd.id = sdi.document_id
      WHERE dt.name = 'receipt'
      GROUP BY sd.id
      ORDER BY sd.created_at DESC
    `).all();
    
    res.json(receipts);
  } catch (error) {
    console.error('Error fetching receipts:', error);
    res.status(500).json({ error: 'Failed to fetch receipts' });
  }
});

// Get a single receipt
router.get('/receipts/:id', (req, res) => {
  try {
    const receipt = db.prepare(`
      SELECT 
        sd.id,
        sd.document_number as ref,
        sd.supplier,
        sd.remarks,
        sd.created_at as date,
        s.name as status,
        u.first_name || ' ' || u.last_name as createdBy,
        sd.validated_at,
        valUser.first_name || ' ' || valUser.last_name as validatedBy
      FROM stock_documents sd
      JOIN document_types dt ON sd.document_type_id = dt.id
      JOIN statuses s ON sd.status_id = s.id
      JOIN users u ON sd.user_id = u.id
      LEFT JOIN users valUser ON sd.validated_by = valUser.id
      WHERE dt.name = 'receipt' AND sd.id = ?
    `).get(parseInt(req.params.id));
    
    if (!receipt) {
      return res.status(404).json({ error: 'Receipt not found' });
    }
    
    // Get receipt items
    const items = db.prepare(`
      SELECT 
        sdi.id,
        p.name as productName,
        p.sku,
        sdi.quantity,
        sdi.unit_price,
        sdi.subtotal
      FROM stock_document_items sdi
      JOIN products p ON sdi.product_id = p.id
      WHERE sdi.document_id = ?
    `).all(parseInt(req.params.id));
    
    res.json({ ...receipt, items });
  } catch (error) {
    console.error('Error fetching receipt:', error);
    res.status(500).json({ error: 'Failed to fetch receipt' });
  }
});

// Create a new receipt
router.post('/receipts', (req, res) => {
  const { supplier, items, remarks } = req.body;

  if (!items || !Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: 'Items are required and must be a non-empty array' });
  }

  try {
    // Start a transaction
    db.prepare('BEGIN TRANSACTION').run();
    
    // Get document type and default status
    const receiptTypeId = getDocumentTypeIdByName('receipt');
    const draftStatusId = getStatusIdByName('draft');
    
    if (!receiptTypeId || !draftStatusId) {
      throw new Error('Document type or status not found');
    }
    
    // Generate document number
    const now = new Date();
    const docNumber = `RCP-${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}-${Math.floor(1000 + Math.random() * 9000)}`;
    
    // Create receipt document
    const insertReceiptStmt = db.prepare(`
      INSERT INTO stock_documents 
      (document_type_id, status_id, document_number, supplier, remarks, user_id)
      VALUES (?, ?, ?, ?, ?, ?)
    `);
    
    // Get the first user ID as default (for non-authenticated testing)
    const defaultUser = db.prepare('SELECT id FROM users LIMIT 1').get();
    const userId = defaultUser ? defaultUser.id : 1; // Fallback to 1 if no users exist

    const receiptResult = insertReceiptStmt.run(
      receiptTypeId,
      draftStatusId, // Start as draft
      docNumber,
      supplier || null,
      remarks || null,
      userId
    );
    
    const receiptId = receiptResult.lastInsertRowid;
    
    // Add items to the receipt
    const insertItemStmt = db.prepare(`
      INSERT INTO stock_document_items 
      (document_id, product_id, quantity, unit_price, subtotal)
      VALUES (?, ?, ?, ?, ?)
    `);
    
    for (const item of items) {
      if (!item.productId || !item.quantity) {
        throw new Error('Each item must have productId and quantity');
      }
      
      // Get product info for calculation
      const product = db.prepare('SELECT price FROM products WHERE id = ?').get(item.productId);
      if (!product) {
        throw new Error(`Product with ID ${item.productId} not found`);
      }
      
      const unitPrice = item.unitPrice || product.price;
      const subtotal = unitPrice * item.quantity;
      
      insertItemStmt.run(
        receiptId,
        item.productId,
        item.quantity,
        unitPrice,
        subtotal
      );
    }
    
    // Commit transaction
    db.prepare('COMMIT').run();
    
    // Return the created receipt
    const newReceipt = db.prepare(`
      SELECT 
        sd.id,
        sd.document_number as ref,
        sd.supplier,
        sd.created_at as date,
        COUNT(sdi.id) as items,
        s.name as status
      FROM stock_documents sd
      JOIN document_types dt ON sd.document_type_id = dt.id
      JOIN statuses s ON sd.status_id = s.id
      LEFT JOIN stock_document_items sdi ON sd.id = sdi.document_id
      WHERE dt.name = 'receipt' AND sd.id = ?
      GROUP BY sd.id
    `).get(receiptId);
    
    res.status(201).json(newReceipt);
  } catch (error) {
    // Rollback transaction on error
    db.prepare('ROLLBACK').run();
    
    console.error('Error creating receipt:', error);
    res.status(500).json({ error: 'Failed to create receipt: ' + error.message });
  }
});

// Update a receipt
router.put('/receipts/:id', (req, res) => {
  const { supplier, items, remarks, status } = req.body;
  const receiptId = parseInt(req.params.id);

  try {
    // Check if receipt exists
    const existingReceipt = db.prepare(`
      SELECT id FROM stock_documents 
      WHERE id = ? AND document_type_id = (SELECT id FROM document_types WHERE name = 'receipt')
    `).get(receiptId);
    
    if (!existingReceipt) {
      return res.status(404).json({ error: 'Receipt not found' });
    }
    
    // Update receipt details
    if (supplier !== undefined || remarks !== undefined) {
      const updateReceiptStmt = db.prepare(`
        UPDATE stock_documents 
        SET supplier = COALESCE(?, supplier), 
            remarks = COALESCE(?, remarks), 
            updated_at = CURRENT_TIMESTAMP
        WHERE id = ?
      `);
      
      updateReceiptStmt.run(
        supplier || null,
        remarks || null,
        receiptId
      );
    }
    
    // Update items if provided
    if (items && Array.isArray(items)) {
      // Delete existing items
      db.prepare('DELETE FROM stock_document_items WHERE document_id = ?').run(receiptId);
      
      // Add new items
      const insertItemStmt = db.prepare(`
        INSERT INTO stock_document_items 
        (document_id, product_id, quantity, unit_price, subtotal)
        VALUES (?, ?, ?, ?, ?)
      `);
      
      for (const item of items) {
        if (!item.productId || !item.quantity) {
          return res.status(400).json({ error: 'Each item must have productId and quantity' });
        }
        
        // Get product info for calculation
        const product = db.prepare('SELECT price FROM products WHERE id = ?').get(item.productId);
        if (!product) {
          return res.status(400).json({ error: `Product with ID ${item.productId} not found` });
        }
        
        const unitPrice = item.unitPrice || product.price;
        const subtotal = unitPrice * item.quantity;
        
        insertItemStmt.run(
          receiptId,
          item.productId,
          item.quantity,
          unitPrice,
          subtotal
        );
      }
    }
    
    // Update status if provided
    if (status) {
      const statusId = getStatusIdByName(status);
      if (!statusId) {
        return res.status(400).json({ error: 'Invalid status' });
      }
      
      db.prepare('UPDATE stock_documents SET status_id = ? WHERE id = ?').run(statusId, receiptId);
    }
    
    // Return updated receipt
    const updatedReceipt = db.prepare(`
      SELECT 
        sd.id,
        sd.document_number as ref,
        sd.supplier,
        sd.created_at as date,
        COUNT(sdi.id) as items,
        s.name as status
      FROM stock_documents sd
      JOIN document_types dt ON sd.document_type_id = dt.id
      JOIN statuses s ON sd.status_id = s.id
      LEFT JOIN stock_document_items sdi ON sd.id = sdi.document_id
      WHERE dt.name = 'receipt' AND sd.id = ?
      GROUP BY sd.id
    `).get(receiptId);
    
    res.json(updatedReceipt);
  } catch (error) {
    console.error('Error updating receipt:', error);
    res.status(500).json({ error: 'Failed to update receipt' });
  }
});

// Validate/Process a receipt (change status to done and update stock)
router.post('/receipts/:id/validate', (req, res) => {
  const receiptId = parseInt(req.params.id);

  try {
    // Start a transaction
    db.prepare('BEGIN TRANSACTION').run();
    
    // Get the receipt and its items
    const receipt = db.prepare(`
      SELECT 
        sd.id,
        sd.status_id,
        dt.name as document_type,
        s.name as status
      FROM stock_documents sd
      JOIN document_types dt ON sd.document_type_id = dt.id
      JOIN statuses s ON sd.status_id = s.id
      WHERE sd.id = ? AND dt.name = 'receipt'
    `).get(receiptId);
    
    if (!receipt) {
      return res.status(404).json({ error: 'Receipt not found' });
    }
    
    // Check if already processed or canceled
    if (receipt.status === 'done' || receipt.status === 'canceled') {
      return res.status(400).json({ error: 'Receipt already processed or canceled' });
    }
    
    // Get done status ID
    const doneStatusId = getStatusIdByName('done');
    if (!doneStatusId) {
      throw new Error('Done status not found');
    }
    
    // Get items to process
    const items = db.prepare(`
      SELECT product_id, quantity 
      FROM stock_document_items 
      WHERE document_id = ?
    `).all(receiptId);
    
    // Update stock for each item
    const updateStockStmt = db.prepare(`
      INSERT OR REPLACE INTO stock (product_id, warehouse_id, quantity, last_updated)
      VALUES (?, 1, 
        COALESCE((SELECT quantity FROM stock WHERE product_id = ? AND warehouse_id = 1), 0) + ?,
        CURRENT_TIMESTAMP)
    `);
    
    for (const item of items) {
      updateStockStmt.run(item.product_id, item.product_id, item.quantity);
      
      // Create transaction record
      db.prepare(`
        INSERT INTO stock_transactions 
        (product_id, document_id, transaction_type, quantity, source_warehouse_id, 
         destination_warehouse_id, previous_quantity, new_quantity, reason, reference, user_id)
        VALUES (?, ?, 'RECEIPT', ?, NULL, 1, 
          (SELECT COALESCE(quantity, 0) FROM stock WHERE product_id = ? AND warehouse_id = 1) - ?,
          (SELECT quantity FROM stock WHERE product_id = ? AND warehouse_id = 1),
          'Receipt ' || ?, 'RCP-' || ?, 1)
      `).run(
        item.product_id, 
        receiptId, 
        item.quantity, 
        item.product_id, 
        item.quantity, 
        item.product_id,
        receiptId,
        receiptId
      );
    }
    
    // Update receipt status to done
    db.prepare(`
      UPDATE stock_documents 
      SET status_id = ?, validated_at = CURRENT_TIMESTAMP, validated_by = 1
      WHERE id = ?
    `).run(doneStatusId, receiptId);
    
    // Commit transaction
    db.prepare('COMMIT').run();
    
    // Return updated receipt
    const updatedReceipt = db.prepare(`
      SELECT 
        sd.id,
        sd.document_number as ref,
        sd.supplier,
        sd.created_at as date,
        COUNT(sdi.id) as items,
        s.name as status
      FROM stock_documents sd
      JOIN document_types dt ON sd.document_type_id = dt.id
      JOIN statuses s ON sd.status_id = s.id
      LEFT JOIN stock_document_items sdi ON sd.id = sdi.document_id
      WHERE dt.name = 'receipt' AND sd.id = ?
      GROUP BY sd.id
    `).get(receiptId);
    
    res.json(updatedReceipt);
  } catch (error) {
    // Rollback transaction on error
    db.prepare('ROLLBACK').run();
    
    console.error('Error validating receipt:', error);
    res.status(500).json({ error: 'Failed to validate receipt' });
  }
});

// Delete a receipt
router.delete('/receipts/:id', (req, res) => {
  const receiptId = parseInt(req.params.id);

  try {
    // Check if receipt exists
    const receipt = db.prepare(`
      SELECT id, status_id 
      FROM stock_documents 
      WHERE id = ? AND document_type_id = (SELECT id FROM document_types WHERE name = 'receipt')
    `).get(receiptId);
    
    if (!receipt) {
      return res.status(404).json({ error: 'Receipt not found' });
    }
    
    // Check if receipt is already processed (status = done)
    const status = db.prepare('SELECT name FROM statuses WHERE id = ?').get(receipt.status_id);
    if (status && status.name === 'done') {
      return res.status(400).json({ error: 'Cannot delete a processed receipt' });
    }
    
    // Delete associated items first
    db.prepare('DELETE FROM stock_document_items WHERE document_id = ?').run(receiptId);
    
    // Delete the receipt
    const result = db.prepare('DELETE FROM stock_documents WHERE id = ?').run(receiptId);
    
    if (result.changes === 0) {
      return res.status(404).json({ error: 'Receipt not found' });
    }
    
    res.json({ message: 'Receipt deleted successfully' });
  } catch (error) {
    console.error('Error deleting receipt:', error);
    res.status(500).json({ error: 'Failed to delete receipt' });
  }
});

module.exports = router;