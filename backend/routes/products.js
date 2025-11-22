const express = require('express');
const { db } = require('../db/sqlite');
const { verifyToken } = require('../middleware/auth');

const router = express.Router();

// All product routes require authentication
router.use(verifyToken);

// Get all products with stock information
router.get('/products', (req, res) => {
  try {
    const products = db.prepare(`
      SELECT 
        p.id,
        p.name,
        p.sku,
        c.name as category,
        p.uom as unit,
        p.reorder_level as reorderLevel,
        COALESCE(SUM(s.quantity), 0) as stock,
        CASE 
          WHEN COALESCE(SUM(s.quantity), 0) = 0 THEN 'out'
          WHEN COALESCE(SUM(s.quantity), 0) < p.reorder_level THEN 'low'
          ELSE 'ready'
        END as status
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      LEFT JOIN stock s ON p.id = s.product_id
      GROUP BY p.id, p.name, p.sku, c.name, p.uom, p.reorder_level
      ORDER BY p.name
    `).all();
    
    res.json(products);
  } catch (error) {
    console.error('Error fetching products:', error);
    res.status(500).json({ error: 'Failed to fetch products' });
  }
});

// Get a single product
router.get('/products/:id', (req, res) => {
  try {
    const product = db.prepare(`
      SELECT 
        p.id,
        p.name,
        p.sku,
        p.description,
        c.name as category,
        p.uom as unit,
        p.price,
        p.cost,
        p.supplier,
        p.reorder_level,
        COALESCE(SUM(s.quantity), 0) as stock
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      LEFT JOIN stock s ON p.id = s.product_id
      WHERE p.id = ?
      GROUP BY p.id, p.name, p.sku, p.description, c.name, p.uom, p.price, p.cost, p.supplier, p.reorder_level
    `).get(parseInt(req.params.id));
    
    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }
    
    res.json(product);
  } catch (error) {
    console.error('Error fetching product:', error);
    res.status(500).json({ error: 'Failed to fetch product' });
  }
});

// Create a new product
router.post('/products', (req, res) => {
  const { name, sku, description, categoryId, uom, price, cost, supplier, reorderLevel, initialStock } = req.body;

  if (!name || !sku) {
    return res.status(400).json({ error: 'Name and SKU are required' });
  }

  try {
    // Start a transaction
    db.prepare('BEGIN TRANSACTION').run();
    
    // Insert product
    const insertProductStmt = db.prepare(`
      INSERT INTO products (name, sku, description, category_id, uom, price, cost, supplier, reorder_level)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    
    const result = insertProductStmt.run(
      name,
      sku,
      description || null,
      categoryId || null,
      uom || 'units',
      price || 0,
      cost || 0,
      supplier || null,
      reorderLevel || 10
    );
    
    const productId = result.lastInsertRowid;
    
    // Initialize stock for the new product in warehouse 1 (Main Storage)
    // Use initialStock if provided, otherwise default to 0
    const stockQuantity = initialStock !== undefined ? Number(initialStock) : 0;
    const insertStockStmt = db.prepare(`
      INSERT INTO stock (product_id, warehouse_id, quantity)
      VALUES (?, 1, ?)
    `);
    insertStockStmt.run(productId, stockQuantity);
    
    // Commit transaction
    db.prepare('COMMIT').run();
    
    const newProduct = db.prepare(`
      SELECT 
        p.id,
        p.name,
        p.sku,
        c.name as category,
        p.uom as unit,
        COALESCE(s.quantity, 0) as stock,
        CASE 
          WHEN COALESCE(s.quantity, 0) = 0 THEN 'out'
          WHEN COALESCE(s.quantity, 0) < p.reorder_level THEN 'low'
          ELSE 'ready'
        END as status
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      LEFT JOIN stock s ON p.id = s.product_id AND s.warehouse_id = 1
      WHERE p.id = ?
    `).get(productId);
    
    res.status(201).json(newProduct);
  } catch (error) {
    // Rollback transaction on error
    db.prepare('ROLLBACK').run();
    
    if (error.message.includes('UNIQUE constraint failed')) {
      return res.status(400).json({ error: 'SKU already exists' });
    }
    
    console.error('Error creating product:', error);
    res.status(500).json({ error: 'Failed to create product' });
  }
});

// Update a product
router.put('/products/:id', (req, res) => {
  const { name, sku, description, categoryId, uom, price, cost, supplier, reorderLevel } = req.body;
  const productId = parseInt(req.params.id);

  if (!name || !sku) {
    return res.status(400).json({ error: 'Name and SKU are required' });
  }

  try {
    const updateStmt = db.prepare(`
      UPDATE products 
      SET name = ?, sku = ?, description = ?, category_id = ?, uom = ?, 
          price = ?, cost = ?, supplier = ?, reorder_level = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `);
    
    const result = updateStmt.run(
      name,
      sku,
      description || null,
      categoryId || null,
      uom || 'units',
      price || 0,
      cost || 0,
      supplier || null,
      reorderLevel || 10,
      productId
    );
    
    if (result.changes === 0) {
      return res.status(404).json({ error: 'Product not found' });
    }
    
    const updatedProduct = db.prepare(`
      SELECT 
        p.id,
        p.name,
        p.sku,
        c.name as category,
        p.uom as unit,
        COALESCE(SUM(s.quantity), 0) as stock,
        CASE 
          WHEN COALESCE(SUM(s.quantity), 0) = 0 THEN 'out'
          WHEN COALESCE(SUM(s.quantity), 0) < p.reorder_level THEN 'low'
          ELSE 'ready'
        END as status
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      LEFT JOIN stock s ON p.id = s.product_id
      WHERE p.id = ?
      GROUP BY p.id, p.name, p.sku, c.name, p.uom, p.reorder_level
    `).get(productId);
    
    res.json(updatedProduct);
  } catch (error) {
    if (error.message.includes('UNIQUE constraint failed')) {
      return res.status(400).json({ error: 'SKU already exists' });
    }
    
    console.error('Error updating product:', error);
    res.status(500).json({ error: 'Failed to update product' });
  }
});

// Update product status (adjusts stock to match desired status)
router.patch('/products/:id/status', (req, res) => {
  const { status } = req.body;
  const productId = parseInt(req.params.id);

  if (!status || !['ready', 'low', 'out'].includes(status)) {
    return res.status(400).json({ error: 'Valid status (ready, low, out) is required' });
  }

  try {
    // Get current product info
    const product = db.prepare(`
      SELECT p.id, p.reorder_level, COALESCE(SUM(s.quantity), 0) as current_stock
      FROM products p
      LEFT JOIN stock s ON p.id = s.product_id
      WHERE p.id = ?
      GROUP BY p.id, p.reorder_level
    `).get(productId);

    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }

    const warehouse = 1; // Default to warehouse 1
    let targetStock = 0;

    // Calculate target stock based on desired status
    if (status === 'out') {
      targetStock = 0;
    } else if (status === 'low') {
      targetStock = Math.max(1, product.reorder_level - 1);
    } else if (status === 'ready') {
      targetStock = Math.max(product.reorder_level + 1, product.current_stock || product.reorder_level + 1);
    }

    // Update stock
    const existingStock = db.prepare(`
      SELECT id FROM stock 
      WHERE product_id = ? AND warehouse_id = ?
    `).get(productId, warehouse);

    if (existingStock) {
      db.prepare(`
        UPDATE stock 
        SET quantity = ?, last_updated = CURRENT_TIMESTAMP
        WHERE product_id = ? AND warehouse_id = ?
      `).run(targetStock, productId, warehouse);
    } else {
      db.prepare(`
        INSERT INTO stock (product_id, warehouse_id, quantity)
        VALUES (?, ?, ?)
      `).run(productId, warehouse, targetStock);
    }

    // Return updated product
    const updatedProduct = db.prepare(`
      SELECT 
        p.id,
        p.name,
        p.sku,
        c.name as category,
        p.uom as unit,
        COALESCE(SUM(s.quantity), 0) as stock,
        CASE 
          WHEN COALESCE(SUM(s.quantity), 0) = 0 THEN 'out'
          WHEN COALESCE(SUM(s.quantity), 0) < p.reorder_level THEN 'low'
          ELSE 'ready'
        END as status
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      LEFT JOIN stock s ON p.id = s.product_id
      WHERE p.id = ?
      GROUP BY p.id, p.name, p.sku, c.name, p.uom, p.reorder_level
    `).get(productId);

    res.json(updatedProduct);
  } catch (error) {
    console.error('Error updating status:', error);
    res.status(500).json({ error: 'Failed to update status' });
  }
});

// Update product stock
router.patch('/products/:id/stock', (req, res) => {
  const { quantity, warehouseId } = req.body;
  const productId = parseInt(req.params.id);

  if (quantity === undefined || quantity < 0) {
    return res.status(400).json({ error: 'Valid quantity is required' });
  }

  try {
    const warehouse = warehouseId || 1; // Default to warehouse 1
    
    // Check if stock record exists
    const existingStock = db.prepare(`
      SELECT id, quantity FROM stock 
      WHERE product_id = ? AND warehouse_id = ?
    `).get(productId, warehouse);

    if (existingStock) {
      // Update existing stock
      db.prepare(`
        UPDATE stock 
        SET quantity = ?, last_updated = CURRENT_TIMESTAMP
        WHERE product_id = ? AND warehouse_id = ?
      `).run(quantity, productId, warehouse);
    } else {
      // Create new stock record
      db.prepare(`
        INSERT INTO stock (product_id, warehouse_id, quantity)
        VALUES (?, ?, ?)
      `).run(productId, warehouse, quantity);
    }

    // Return updated product with new stock
    const updatedProduct = db.prepare(`
      SELECT 
        p.id,
        p.name,
        p.sku,
        c.name as category,
        p.uom as unit,
        COALESCE(SUM(s.quantity), 0) as stock,
        CASE 
          WHEN COALESCE(SUM(s.quantity), 0) = 0 THEN 'out'
          WHEN COALESCE(SUM(s.quantity), 0) < p.reorder_level THEN 'low'
          ELSE 'ready'
        END as status
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      LEFT JOIN stock s ON p.id = s.product_id
      WHERE p.id = ?
      GROUP BY p.id, p.name, p.sku, c.name, p.uom, p.reorder_level
    `).get(productId);

    res.json(updatedProduct);
  } catch (error) {
    console.error('Error updating stock:', error);
    res.status(500).json({ error: 'Failed to update stock' });
  }
});

// Delete a product
router.delete('/products/:id', (req, res) => {
  const productId = parseInt(req.params.id);

  try {
    // Start a transaction
    db.prepare('BEGIN TRANSACTION').run();
    
    // Delete stock records first (due to foreign key constraints)
    db.prepare('DELETE FROM stock WHERE product_id = ?').run(productId);
    
    // Delete document items associated with this product
    db.prepare(`
      DELETE FROM stock_document_items 
      WHERE product_id = ?
    `).run(productId);
    
    // Delete transactions associated with this product
    db.prepare('DELETE FROM stock_transactions WHERE product_id = ?').run(productId);
    
    // Delete the product itself
    const deleteProductStmt = db.prepare('DELETE FROM products WHERE id = ?');
    const result = deleteProductStmt.run(productId);
    
    if (result.changes === 0) {
      // Rollback transaction if product not found
      db.prepare('ROLLBACK').run();
      return res.status(404).json({ error: 'Product not found' });
    }
    
    // Commit transaction
    db.prepare('COMMIT').run();
    
    res.json({ message: 'Product deleted successfully' });
  } catch (error) {
    // Rollback transaction on error
    db.prepare('ROLLBACK').run();
    
    console.error('Error deleting product:', error);
    res.status(500).json({ error: 'Failed to delete product' });
  }
});

module.exports = router;
