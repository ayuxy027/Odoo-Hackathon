const express = require('express');
const { db } = require('../db/sqlite');
const { verifyToken } = require('../middleware/auth');

const router = express.Router();

// All transfer routes require authentication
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

// Get all internal transfers
router.get('/transfers', (req, res) => {
  try {
    const transfers = db.prepare(`
      SELECT 
        sd.id,
        sd.document_number as ref,
        src_w.name as source,
        dest_w.name as destination,
        COUNT(sdi.id) as items,
        s.name as status,
        sd.created_at as date
      FROM stock_documents sd
      JOIN document_types dt ON sd.document_type_id = dt.id
      JOIN statuses s ON sd.status_id = s.id
      LEFT JOIN warehouses src_w ON sd.source_warehouse_id = src_w.id
      LEFT JOIN warehouses dest_w ON sd.destination_warehouse_id = dest_w.id
      LEFT JOIN stock_document_items sdi ON sd.id = sdi.document_id
      WHERE dt.name = 'transfer'
      GROUP BY sd.id
      ORDER BY sd.created_at DESC
    `).all();
    
    res.json(transfers);
  } catch (error) {
    console.error('Error fetching transfers:', error);
    res.status(500).json({ error: 'Failed to fetch transfers' });
  }
});

// Get a single internal transfer
router.get('/transfers/:id', (req, res) => {
  try {
    const transfer = db.prepare(`
      SELECT 
        sd.id,
        sd.document_number as ref,
        src_w.name as source,
        dest_w.name as destination,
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
      LEFT JOIN warehouses src_w ON sd.source_warehouse_id = src_w.id
      LEFT JOIN warehouses dest_w ON sd.destination_warehouse_id = dest_w.id
      LEFT JOIN users valUser ON sd.validated_by = valUser.id
      WHERE dt.name = 'transfer' AND sd.id = ?
    `).get(parseInt(req.params.id));
    
    if (!transfer) {
      return res.status(404).json({ error: 'Transfer not found' });
    }
    
    // Get transfer items
    const items = db.prepare(`
      SELECT 
        sdi.id,
        p.name as productName,
        p.sku,
        sdi.quantity
      FROM stock_document_items sdi
      JOIN products p ON sdi.product_id = p.id
      WHERE sdi.document_id = ?
    `).all(parseInt(req.params.id));
    
    res.json({ ...transfer, items });
  } catch (error) {
    console.error('Error fetching transfer:', error);
    res.status(500).json({ error: 'Failed to fetch transfer' });
  }
});

// Create a new internal transfer
router.post('/transfers', (req, res) => {
  const { source, destination, items, remarks } = req.body;

  if (!source || !destination) {
    return res.status(400).json({ error: 'Source and destination warehouses are required' });
  }
  
  if (!items || !Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: 'Items are required and must be a non-empty array' });
  }

  try {
    // Start a transaction
    db.prepare('BEGIN TRANSACTION').run();
    
    // Verify warehouses exist (case-insensitive search)
    const sourceWarehouse = db.prepare('SELECT id, name FROM warehouses WHERE LOWER(name) = LOWER(?)').get(source);
    const destWarehouse = db.prepare('SELECT id, name FROM warehouses WHERE LOWER(name) = LOWER(?)').get(destination);
    
    if (!sourceWarehouse || !destWarehouse) {
      db.prepare('ROLLBACK').run();
      const allWarehouses = db.prepare('SELECT DISTINCT name FROM warehouses ORDER BY name').all();
      const availableWarehouses = [...new Set(allWarehouses.map(w => w.name))];
      return res.status(400).json({ 
        error: 'Source or destination warehouse does not exist',
        availableWarehouses: availableWarehouses
      });
    }
    
    if (sourceWarehouse.id === destWarehouse.id) {
      throw new Error('Source and destination warehouses cannot be the same');
    }
    
    // Get document type and default status
    const transferTypeId = getDocumentTypeIdByName('transfer');
    const draftStatusId = getStatusIdByName('draft');
    
    if (!transferTypeId || !draftStatusId) {
      throw new Error('Document type or status not found');
    }
    
    // Generate document number
    const now = new Date();
    const docNumber = `TRF-${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}-${Math.floor(1000 + Math.random() * 9000)}`;
    
    // Create transfer document
    const insertTransferStmt = db.prepare(`
      INSERT INTO stock_documents 
      (document_type_id, status_id, document_number, source_warehouse_id, destination_warehouse_id, remarks, user_id)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);
    
    // Get the first user ID as default (for non-authenticated testing)
    const defaultUser = db.prepare('SELECT id FROM users LIMIT 1').get();
    const userId = defaultUser ? defaultUser.id : 1; // Fallback to 1 if no users exist

    const transferResult = insertTransferStmt.run(
      transferTypeId,
      draftStatusId, // Start as draft
      docNumber,
      sourceWarehouse.id,
      destWarehouse.id,
      remarks || null,
      userId
    );
    
    const transferId = transferResult.lastInsertRowid;
    
    // Add items to the transfer
    const insertItemStmt = db.prepare(`
      INSERT INTO stock_document_items 
      (document_id, product_id, quantity)
      VALUES (?, ?, ?)
    `);
    
    for (const item of items) {
      if (!item.productId || !item.quantity || item.quantity <= 0) {
        throw new Error('Each item must have a valid productId and positive quantity');
      }
      
      // Verify the product exists
      const product = db.prepare('SELECT name FROM products WHERE id = ?').get(item.productId);
      if (!product) {
        throw new Error(`Product with ID ${item.productId} not found`);
      }
      
      // Verify enough stock exists at source warehouse
      const stockInfo = db.prepare(`
        SELECT quantity 
        FROM stock 
        WHERE product_id = ? AND warehouse_id = ?
      `).get(item.productId, sourceWarehouse.id);
      
      if (!stockInfo || stockInfo.quantity < item.quantity) {
        throw new Error(`Not enough stock for product ${product.name} at ${source}. Available: ${stockInfo?.quantity || 0}, Requested: ${item.quantity}`);
      }
      
      insertItemStmt.run(
        transferId,
        item.productId,
        item.quantity
      );
    }
    
    // Commit transaction
    db.prepare('COMMIT').run();
    
    // Return the created transfer
    const newTransfer = db.prepare(`
      SELECT 
        sd.id,
        sd.document_number as ref,
        src_w.name as source,
        dest_w.name as destination,
        COUNT(sdi.id) as items,
        s.name as status,
        sd.created_at as date
      FROM stock_documents sd
      JOIN document_types dt ON sd.document_type_id = dt.id
      JOIN statuses s ON sd.status_id = s.id
      LEFT JOIN warehouses src_w ON sd.source_warehouse_id = src_w.id
      LEFT JOIN warehouses dest_w ON sd.destination_warehouse_id = dest_w.id
      LEFT JOIN stock_document_items sdi ON sd.id = sdi.document_id
      WHERE dt.name = 'transfer' AND sd.id = ?
      GROUP BY sd.id
    `).get(transferId);
    
    res.status(201).json(newTransfer);
  } catch (error) {
    // Rollback transaction on error
    db.prepare('ROLLBACK').run();
    
    console.error('Error creating transfer:', error);
    res.status(500).json({ error: 'Failed to create transfer: ' + error.message });
  }
});

// Update a transfer
router.put('/transfers/:id', (req, res) => {
  const { source, destination, items, remarks, status } = req.body;
  const transferId = parseInt(req.params.id);

  try {
    // Check if transfer exists
    const existingTransfer = db.prepare(`
      SELECT id, status_id FROM stock_documents 
      WHERE id = ? AND document_type_id = (SELECT id FROM document_types WHERE name = 'transfer')
    `).get(transferId);
    
    if (!existingTransfer) {
      return res.status(404).json({ error: 'Transfer not found' });
    }
    
    // Check if transfer is already processed (status = done)
    const statusInfo = db.prepare('SELECT name FROM statuses WHERE id = ?').get(existingTransfer.status_id);
    if (statusInfo && statusInfo.name === 'done') {
      return res.status(400).json({ error: 'Cannot update a processed transfer' });
    }
    
    // Update transfer details
    if (source || destination) {
      let sourceId, destId;
      
      if (source) {
        const sourceWarehouse = db.prepare('SELECT id FROM warehouses WHERE name = ?').get(source);
        if (!sourceWarehouse) {
          return res.status(400).json({ error: 'Source warehouse does not exist' });
        }
        sourceId = sourceWarehouse.id;
      }
      
      if (destination) {
        const destWarehouse = db.prepare('SELECT id FROM warehouses WHERE name = ?').get(destination);
        if (!destWarehouse) {
          return res.status(400).json({ error: 'Destination warehouse does not exist' });
        }
        destId = destWarehouse.id;
      }
      
      if (sourceId && destId && sourceId === destId) {
        return res.status(400).json({ error: 'Source and destination warehouses cannot be the same' });
      }
      
      const updateTransferStmt = db.prepare(`
        UPDATE stock_documents 
        SET source_warehouse_id = COALESCE(?, source_warehouse_id), 
            destination_warehouse_id = COALESCE(?, destination_warehouse_id),
            remarks = COALESCE(?, remarks),
            updated_at = CURRENT_TIMESTAMP
        WHERE id = ?
      `);
      
      updateTransferStmt.run(
        sourceId,
        destId,
        remarks || null,
        transferId
      );
    } else if (remarks) {
      // Only update remarks if source/destination not changing
      db.prepare(`
        UPDATE stock_documents 
        SET remarks = ?, updated_at = CURRENT_TIMESTAMP
        WHERE id = ?
      `).run(remarks, transferId);
    }
    
    // Update items if provided
    if (items && Array.isArray(items)) {
      // Delete existing items
      db.prepare('DELETE FROM stock_document_items WHERE document_id = ?').run(transferId);
      
      // Add new items
      const insertItemStmt = db.prepare(`
        INSERT INTO stock_document_items 
        (document_id, product_id, quantity)
        VALUES (?, ?, ?)
      `);
      
      for (const item of items) {
        if (!item.productId || !item.quantity || item.quantity <= 0) {
          return res.status(400).json({ error: 'Each item must have a valid productId and positive quantity' });
        }
        
        // Verify the product exists
        const product = db.prepare('SELECT name FROM products WHERE id = ?').get(item.productId);
        if (!product) {
          return res.status(400).json({ error: `Product with ID ${item.productId} not found` });
        }
        
        // Get the updated source warehouse
        const sourceWarehouseId = db.prepare('SELECT source_warehouse_id FROM stock_documents WHERE id = ?').get(transferId).source_warehouse_id;
        
        // Verify enough stock exists at source warehouse
        const stockInfo = db.prepare(`
          SELECT quantity 
          FROM stock 
          WHERE product_id = ? AND warehouse_id = ?
        `).get(item.productId, sourceWarehouseId);
        
        if (!stockInfo || stockInfo.quantity < item.quantity) {
          return res.status(400).json({ error: `Not enough stock for product ${product.name}. Available: ${stockInfo?.quantity || 0}, Requested: ${item.quantity}` });
        }
        
        insertItemStmt.run(
          transferId,
          item.productId,
          item.quantity
        );
      }
    }
    
    // Update status if provided
    if (status) {
      const statusId = getStatusIdByName(status);
      if (!statusId) {
        return res.status(400).json({ error: 'Invalid status' });
      }
      
      db.prepare('UPDATE stock_documents SET status_id = ? WHERE id = ?').run(statusId, transferId);
    }
    
    // Return updated transfer
    const updatedTransfer = db.prepare(`
      SELECT 
        sd.id,
        sd.document_number as ref,
        src_w.name as source,
        dest_w.name as destination,
        COUNT(sdi.id) as items,
        s.name as status,
        sd.created_at as date
      FROM stock_documents sd
      JOIN document_types dt ON sd.document_type_id = dt.id
      JOIN statuses s ON sd.status_id = s.id
      LEFT JOIN warehouses src_w ON sd.source_warehouse_id = src_w.id
      LEFT JOIN warehouses dest_w ON sd.destination_warehouse_id = dest_w.id
      LEFT JOIN stock_document_items sdi ON sd.id = sdi.document_id
      WHERE dt.name = 'transfer' AND sd.id = ?
      GROUP BY sd.id
    `).get(transferId);
    
    res.json(updatedTransfer);
  } catch (error) {
    console.error('Error updating transfer:', error);
    res.status(500).json({ error: 'Failed to update transfer' });
  }
});

// Validate/Process a transfer (change status to done and update stock)
router.post('/transfers/:id/validate', (req, res) => {
  const transferId = parseInt(req.params.id);

  try {
    // Start a transaction
    db.prepare('BEGIN TRANSACTION').run();
    
    // Get the transfer and its details
    const transfer = db.prepare(`
      SELECT 
        sd.id,
        sd.status_id,
        sd.source_warehouse_id,
        sd.destination_warehouse_id,
        dt.name as document_type,
        s.name as status
      FROM stock_documents sd
      JOIN document_types dt ON sd.document_type_id = dt.id
      JOIN statuses s ON sd.status_id = s.id
      WHERE sd.id = ? AND dt.name = 'transfer'
    `).get(transferId);
    
    if (!transfer) {
      return res.status(404).json({ error: 'Transfer not found' });
    }
    
    // Check if already processed or canceled
    if (transfer.status === 'done' || transfer.status === 'canceled') {
      return res.status(400).json({ error: 'Transfer already processed or canceled' });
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
    `).all(transferId);
    
    // Update stock for each item (reduce from source, increase at destination)
    for (const item of items) {
      // Get current stock levels
      const sourceCurrentStockResult = db.prepare(`
        SELECT quantity FROM stock WHERE product_id = ? AND warehouse_id = ?
      `).get(item.product_id, transfer.source_warehouse_id);

      const destCurrentStockResult = db.prepare(`
        SELECT quantity FROM stock WHERE product_id = ? AND warehouse_id = ?
      `).get(item.product_id, transfer.destination_warehouse_id);

      const sourceCurrentStock = sourceCurrentStockResult ? sourceCurrentStockResult.quantity : 0;
      const destCurrentStock = destCurrentStockResult ? destCurrentStockResult.quantity : 0;

      // Calculate new stock levels
      const newSourceQuantity = Math.max(0, sourceCurrentStock - item.quantity);
      const newDestQuantity = destCurrentStock + item.quantity;

      // Reduce stock at source
      db.prepare(`
        INSERT OR REPLACE INTO stock (product_id, warehouse_id, quantity, last_updated)
        VALUES (?, ?, ?, CURRENT_TIMESTAMP)
      `).run(item.product_id, transfer.source_warehouse_id, newSourceQuantity);

      // Increase stock at destination
      db.prepare(`
        INSERT OR REPLACE INTO stock (product_id, warehouse_id, quantity, last_updated)
        VALUES (?, ?, ?, CURRENT_TIMESTAMP)
      `).run(item.product_id, transfer.destination_warehouse_id, newDestQuantity);

      // Create transaction record for source (outgoing)
      db.prepare(`
        INSERT INTO stock_transactions
        (product_id, document_id, transaction_type, quantity, source_warehouse_id,
         destination_warehouse_id, previous_quantity, new_quantity, reason, reference, user_id)
        VALUES (?, ?, 'TRANSFER', ?, ?, ?,
          ?, ?, 'Transfer out', 'TRF-' || ?, 1)
      `).run(
        item.product_id,
        transferId,
        -item.quantity, // Negative for outgoing
        transfer.source_warehouse_id,
        transfer.destination_warehouse_id,
        sourceCurrentStock, // previous quantity
        newSourceQuantity, // new quantity
        transferId
      );

      // Create transaction record for destination (incoming)
      db.prepare(`
        INSERT INTO stock_transactions
        (product_id, document_id, transaction_type, quantity, source_warehouse_id,
         destination_warehouse_id, previous_quantity, new_quantity, reason, reference, user_id)
        VALUES (?, ?, 'TRANSFER', ?, ?, ?,
          ?, ?, 'Transfer in', 'TRF-' || ?, 1)
      `).run(
        item.product_id,
        transferId,
        item.quantity, // Positive for incoming
        transfer.source_warehouse_id,
        transfer.destination_warehouse_id,
        destCurrentStock, // previous quantity
        newDestQuantity, // new quantity
        transferId
      );
    }
    
    // Update transfer status to done
    db.prepare(`
      UPDATE stock_documents 
      SET status_id = ?, validated_at = CURRENT_TIMESTAMP, validated_by = 1
      WHERE id = ?
    `).run(doneStatusId, transferId);
    
    // Commit transaction
    db.prepare('COMMIT').run();
    
    // Return updated transfer
    const updatedTransfer = db.prepare(`
      SELECT 
        sd.id,
        sd.document_number as ref,
        src_w.name as source,
        dest_w.name as destination,
        COUNT(sdi.id) as items,
        s.name as status,
        sd.created_at as date
      FROM stock_documents sd
      JOIN document_types dt ON sd.document_type_id = dt.id
      JOIN statuses s ON sd.status_id = s.id
      LEFT JOIN warehouses src_w ON sd.source_warehouse_id = src_w.id
      LEFT JOIN warehouses dest_w ON sd.destination_warehouse_id = dest_w.id
      LEFT JOIN stock_document_items sdi ON sd.id = sdi.document_id
      WHERE dt.name = 'transfer' AND sd.id = ?
      GROUP BY sd.id
    `).get(transferId);
    
    res.json(updatedTransfer);
  } catch (error) {
    // Rollback transaction on error
    db.prepare('ROLLBACK').run();
    
    console.error('Error validating transfer:', error);
    res.status(500).json({ error: 'Failed to validate transfer' });
  }
});

// Delete a transfer
router.delete('/transfers/:id', (req, res) => {
  const transferId = parseInt(req.params.id);

  try {
    // Check if transfer exists
    const transfer = db.prepare(`
      SELECT id, status_id 
      FROM stock_documents 
      WHERE id = ? AND document_type_id = (SELECT id FROM document_types WHERE name = 'transfer')
    `).get(transferId);
    
    if (!transfer) {
      return res.status(404).json({ error: 'Transfer not found' });
    }
    
    // Check if transfer is already processed (status = done)
    const status = db.prepare('SELECT name FROM statuses WHERE id = ?').get(transfer.status_id);
    if (status && status.name === 'done') {
      return res.status(400).json({ error: 'Cannot delete a processed transfer' });
    }
    
    // Delete associated items first
    db.prepare('DELETE FROM stock_document_items WHERE document_id = ?').run(transferId);
    
    // Delete the transfer
    const result = db.prepare('DELETE FROM stock_documents WHERE id = ?').run(transferId);
    
    if (result.changes === 0) {
      return res.status(404).json({ error: 'Transfer not found' });
    }
    
    res.json({ message: 'Transfer deleted successfully' });
  } catch (error) {
    console.error('Error deleting transfer:', error);
    res.status(500).json({ error: 'Failed to delete transfer' });
  }
});

module.exports = router;