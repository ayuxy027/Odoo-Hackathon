const express = require('express');
const { db } = require('../db/sqlite');
const { verifyToken } = require('../middleware/auth');

const router = express.Router();

// All delivery routes require authentication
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

// Get all deliveries
router.get('/deliveries', (req, res) => {
  try {
    const deliveries = db.prepare(`
      SELECT 
        sd.id,
        sd.document_number as ref,
        sd.customer,
        sd.created_at as date,
        COUNT(sdi.id) as items,
        s.name as status
      FROM stock_documents sd
      JOIN document_types dt ON sd.document_type_id = dt.id
      JOIN statuses s ON sd.status_id = s.id
      LEFT JOIN stock_document_items sdi ON sd.id = sdi.document_id
      WHERE dt.name = 'delivery'
      GROUP BY sd.id
      ORDER BY sd.created_at DESC
    `).all();
    
    res.json(deliveries);
  } catch (error) {
    console.error('Error fetching deliveries:', error);
    res.status(500).json({ error: 'Failed to fetch deliveries' });
  }
});

// Get a single delivery
router.get('/deliveries/:id', (req, res) => {
  try {
    const delivery = db.prepare(`
      SELECT 
        sd.id,
        sd.document_number as ref,
        sd.customer,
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
      WHERE dt.name = 'delivery' AND sd.id = ?
    `).get(parseInt(req.params.id));
    
    if (!delivery) {
      return res.status(404).json({ error: 'Delivery not found' });
    }
    
    // Get delivery items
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
    
    res.json({ ...delivery, items });
  } catch (error) {
    console.error('Error fetching delivery:', error);
    res.status(500).json({ error: 'Failed to fetch delivery' });
  }
});

// Create a new delivery
router.post('/deliveries', (req, res) => {
  const { customer, items, remarks } = req.body;

  if (!items || !Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: 'Items are required and must be a non-empty array' });
  }

  try {
    // Start a transaction
    db.prepare('BEGIN TRANSACTION').run();
    
    // Get document type and default status
    const deliveryTypeId = getDocumentTypeIdByName('delivery');
    const draftStatusId = getStatusIdByName('draft');
    
    if (!deliveryTypeId || !draftStatusId) {
      throw new Error('Document type or status not found');
    }
    
    // Generate document number
    const now = new Date();
    const docNumber = `DEL-${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}-${Math.floor(1000 + Math.random() * 9000)}`;
    
    // Create delivery document
    const insertDeliveryStmt = db.prepare(`
      INSERT INTO stock_documents 
      (document_type_id, status_id, document_number, customer, remarks, user_id)
      VALUES (?, ?, ?, ?, ?, ?)
    `);
    
    // Get the first user ID as default (for non-authenticated testing)
    const defaultUser = db.prepare('SELECT id FROM users LIMIT 1').get();
    const userId = defaultUser ? defaultUser.id : 1; // Fallback to 1 if no users exist

    const deliveryResult = insertDeliveryStmt.run(
      deliveryTypeId,
      draftStatusId, // Start as draft
      docNumber,
      customer || null,
      remarks || null,
      userId
    );
    
    const deliveryId = deliveryResult.lastInsertRowid;
    
    // Add items to the delivery
    const insertItemStmt = db.prepare(`
      INSERT INTO stock_document_items 
      (document_id, product_id, quantity, unit_price, subtotal)
      VALUES (?, ?, ?, ?, ?)
    `);
    
    for (const item of items) {
      if (!item.productId || !item.quantity) {
        throw new Error('Each item must have productId and quantity');
      }
      
      // Verify enough stock exists
      const product = db.prepare('SELECT name FROM products WHERE id = ?').get(item.productId);
      if (!product) {
        throw new Error(`Product with ID ${item.productId} not found`);
      }
      
      const stockInfo = db.prepare(`
        SELECT quantity 
        FROM stock 
        WHERE product_id = ? AND warehouse_id = 1
      `).get(item.productId);
      
      if (!stockInfo || stockInfo.quantity < item.quantity) {
        throw new Error(`Not enough stock for product ${product.name}. Available: ${stockInfo?.quantity || 0}, Requested: ${item.quantity}`);
      }
      
      const unitPrice = item.unitPrice || 0; // Default to 0 for deliveries
      const subtotal = unitPrice * item.quantity;
      
      insertItemStmt.run(
        deliveryId,
        item.productId,
        item.quantity,
        unitPrice,
        subtotal
      );
    }
    
    // Commit transaction
    db.prepare('COMMIT').run();
    
    // Return the created delivery
    const newDelivery = db.prepare(`
      SELECT 
        sd.id,
        sd.document_number as ref,
        sd.customer,
        sd.created_at as date,
        COUNT(sdi.id) as items,
        s.name as status
      FROM stock_documents sd
      JOIN document_types dt ON sd.document_type_id = dt.id
      JOIN statuses s ON sd.status_id = s.id
      LEFT JOIN stock_document_items sdi ON sd.id = sdi.document_id
      WHERE dt.name = 'delivery' AND sd.id = ?
      GROUP BY sd.id
    `).get(deliveryId);
    
    res.status(201).json(newDelivery);
  } catch (error) {
    // Rollback transaction on error
    db.prepare('ROLLBACK').run();
    
    console.error('Error creating delivery:', error);
    res.status(500).json({ error: 'Failed to create delivery: ' + error.message });
  }
});

// Update a delivery
router.put('/deliveries/:id', (req, res) => {
  const { customer, items, remarks, status } = req.body;
  const deliveryId = parseInt(req.params.id);

  try {
    // Check if delivery exists
    const existingDelivery = db.prepare(`
      SELECT id FROM stock_documents 
      WHERE id = ? AND document_type_id = (SELECT id FROM document_types WHERE name = 'delivery')
    `).get(deliveryId);
    
    if (!existingDelivery) {
      return res.status(404).json({ error: 'Delivery not found' });
    }
    
    // Update delivery details
    if (customer !== undefined || remarks !== undefined) {
      const updateDeliveryStmt = db.prepare(`
        UPDATE stock_documents 
        SET customer = COALESCE(?, customer), 
            remarks = COALESCE(?, remarks), 
            updated_at = CURRENT_TIMESTAMP
        WHERE id = ?
      `);
      
      updateDeliveryStmt.run(
        customer || null,
        remarks || null,
        deliveryId
      );
    }
    
    // Update items if provided
    if (items && Array.isArray(items)) {
      // Delete existing items
      db.prepare('DELETE FROM stock_document_items WHERE document_id = ?').run(deliveryId);
      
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
        
        // Verify enough stock exists
        const product = db.prepare('SELECT name FROM products WHERE id = ?').get(item.productId);
        if (!product) {
          return res.status(400).json({ error: `Product with ID ${item.productId} not found` });
        }
        
        const stockInfo = db.prepare(`
          SELECT quantity 
          FROM stock 
          WHERE product_id = ? AND warehouse_id = 1
        `).get(item.productId);
        
        if (!stockInfo || stockInfo.quantity < item.quantity) {
          return res.status(400).json({ error: `Not enough stock for product ${product.name}. Available: ${stockInfo?.quantity || 0}, Requested: ${item.quantity}` });
        }
        
        const unitPrice = item.unitPrice || 0; // Default to 0 for deliveries
        const subtotal = unitPrice * item.quantity;
        
        insertItemStmt.run(
          deliveryId,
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
      
      db.prepare('UPDATE stock_documents SET status_id = ? WHERE id = ?').run(statusId, deliveryId);
    }
    
    // Return updated delivery
    const updatedDelivery = db.prepare(`
      SELECT 
        sd.id,
        sd.document_number as ref,
        sd.customer,
        sd.created_at as date,
        COUNT(sdi.id) as items,
        s.name as status
      FROM stock_documents sd
      JOIN document_types dt ON sd.document_type_id = dt.id
      JOIN statuses s ON sd.status_id = s.id
      LEFT JOIN stock_document_items sdi ON sd.id = sdi.document_id
      WHERE dt.name = 'delivery' AND sd.id = ?
      GROUP BY sd.id
    `).get(deliveryId);
    
    res.json(updatedDelivery);
  } catch (error) {
    console.error('Error updating delivery:', error);
    res.status(500).json({ error: 'Failed to update delivery' });
  }
});

// Validate/Process a delivery (change status to done and update stock)
router.post('/deliveries/:id/validate', (req, res) => {
  const deliveryId = parseInt(req.params.id);

  try {
    // Start a transaction
    db.prepare('BEGIN TRANSACTION').run();
    
    // Get the delivery and its items
    const delivery = db.prepare(`
      SELECT 
        sd.id,
        sd.status_id,
        dt.name as document_type,
        s.name as status
      FROM stock_documents sd
      JOIN document_types dt ON sd.document_type_id = dt.id
      JOIN statuses s ON sd.status_id = s.id
      WHERE sd.id = ? AND dt.name = 'delivery'
    `).get(deliveryId);
    
    if (!delivery) {
      return res.status(404).json({ error: 'Delivery not found' });
    }
    
    // Check if already processed or canceled
    if (delivery.status === 'done' || delivery.status === 'canceled') {
      return res.status(400).json({ error: 'Delivery already processed or canceled' });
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
    `).all(deliveryId);
    
    // Update stock for each item (reduce stock)
    for (const item of items) {
      // First, get the current stock level
      const currentStockResult = db.prepare(`
        SELECT quantity FROM stock WHERE product_id = ? AND warehouse_id = 1
      `).get(item.product_id);

      const currentStock = currentStockResult ? currentStockResult.quantity : 0;
      const newQuantity = Math.max(0, currentStock - item.quantity);

      // Update the stock
      db.prepare(`
        INSERT OR REPLACE INTO stock (product_id, warehouse_id, quantity, last_updated)
        VALUES (?, 1, ?, CURRENT_TIMESTAMP)
      `).run(item.product_id, newQuantity);

      // Create transaction record
      db.prepare(`
        INSERT INTO stock_transactions
        (product_id, document_id, transaction_type, quantity, source_warehouse_id,
         destination_warehouse_id, previous_quantity, new_quantity, reason, reference, user_id)
        VALUES (?, ?, 'DELIVERY', ?, 1, NULL,
          ?, ?, 'Delivery out', 'DEL-' || ?, 1)
      `).run(
        item.product_id,
        deliveryId,
        -item.quantity, // Negative for deliveries
        currentStock,   // previous quantity
        newQuantity,    // new quantity
        deliveryId
      );
    }
    
    // Update delivery status to done
    db.prepare(`
      UPDATE stock_documents 
      SET status_id = ?, validated_at = CURRENT_TIMESTAMP, validated_by = 1
      WHERE id = ?
    `).run(doneStatusId, deliveryId);
    
    // Commit transaction
    db.prepare('COMMIT').run();
    
    // Return updated delivery
    const updatedDelivery = db.prepare(`
      SELECT 
        sd.id,
        sd.document_number as ref,
        sd.customer,
        sd.created_at as date,
        COUNT(sdi.id) as items,
        s.name as status
      FROM stock_documents sd
      JOIN document_types dt ON sd.document_type_id = dt.id
      JOIN statuses s ON sd.status_id = s.id
      LEFT JOIN stock_document_items sdi ON sd.id = sdi.document_id
      WHERE dt.name = 'delivery' AND sd.id = ?
      GROUP BY sd.id
    `).get(deliveryId);
    
    res.json(updatedDelivery);
  } catch (error) {
    // Rollback transaction on error
    db.prepare('ROLLBACK').run();
    
    console.error('Error validating delivery:', error);
    res.status(500).json({ error: 'Failed to validate delivery' });
  }
});

// Delete a delivery
router.delete('/deliveries/:id', (req, res) => {
  const deliveryId = parseInt(req.params.id);

  try {
    // Check if delivery exists
    const delivery = db.prepare(`
      SELECT id, status_id 
      FROM stock_documents 
      WHERE id = ? AND document_type_id = (SELECT id FROM document_types WHERE name = 'delivery')
    `).get(deliveryId);
    
    if (!delivery) {
      return res.status(404).json({ error: 'Delivery not found' });
    }
    
    // Check if delivery is already processed (status = done)
    const status = db.prepare('SELECT name FROM statuses WHERE id = ?').get(delivery.status_id);
    if (status && status.name === 'done') {
      return res.status(400).json({ error: 'Cannot delete a processed delivery' });
    }
    
    // Delete associated items first
    db.prepare('DELETE FROM stock_document_items WHERE document_id = ?').run(deliveryId);
    
    // Delete the delivery
    const result = db.prepare('DELETE FROM stock_documents WHERE id = ?').run(deliveryId);
    
    if (result.changes === 0) {
      return res.status(404).json({ error: 'Delivery not found' });
    }
    
    res.json({ message: 'Delivery deleted successfully' });
  } catch (error) {
    console.error('Error deleting delivery:', error);
    res.status(500).json({ error: 'Failed to delete delivery' });
  }
});

module.exports = router;