const express = require('express');
const { db } = require('../db/sqlite');
const { verifyToken } = require('../middleware/auth');

const router = express.Router();

// All category routes require authentication
router.use(verifyToken);

// Get all categories
router.get('/categories', (req, res) => {
  try {
    const categories = db.prepare(`
      SELECT 
        id,
        name,
        description,
        created_at as createdAt
      FROM categories
      ORDER BY name
    `).all();
    
    res.json(categories);
  } catch (error) {
    console.error('Error fetching categories:', error);
    res.status(500).json({ error: 'Failed to fetch categories' });
  }
});

// Get a single category
router.get('/categories/:id', (req, res) => {
  try {
    const category = db.prepare(`
      SELECT 
        id,
        name,
        description,
        created_at as createdAt
      FROM categories
      WHERE id = ?
    `).get(parseInt(req.params.id));
    
    if (!category) {
      return res.status(404).json({ error: 'Category not found' });
    }
    
    res.json(category);
  } catch (error) {
    console.error('Error fetching category:', error);
    res.status(500).json({ error: 'Failed to fetch category' });
  }
});

// Create a new category
router.post('/categories', (req, res) => {
  const { name, description } = req.body;

  if (!name) {
    return res.status(400).json({ error: 'Name is required' });
  }

  try {
    const insertStmt = db.prepare(`
      INSERT INTO categories (name, description)
      VALUES (?, ?)
    `);
    
    const result = insertStmt.run(name, description || null);
    
    const newCategory = db.prepare(`
      SELECT 
        id,
        name,
        description,
        created_at as createdAt
      FROM categories
      WHERE id = ?
    `).get(result.lastInsertRowid);
    
    res.status(201).json(newCategory);
  } catch (error) {
    if (error.message.includes('UNIQUE constraint failed')) {
      return res.status(400).json({ error: 'Category name already exists' });
    }
    
    console.error('Error creating category:', error);
    res.status(500).json({ error: 'Failed to create category' });
  }
});

// Update a category
router.put('/categories/:id', (req, res) => {
  const { name, description } = req.body;
  const categoryId = parseInt(req.params.id);

  if (!name) {
    return res.status(400).json({ error: 'Name is required' });
  }

  try {
    const updateStmt = db.prepare(`
      UPDATE categories 
      SET name = ?, description = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `);
    
    const result = updateStmt.run(name, description || null, categoryId);
    
    if (result.changes === 0) {
      return res.status(404).json({ error: 'Category not found' });
    }
    
    const updatedCategory = db.prepare(`
      SELECT 
        id,
        name,
        description,
        created_at as createdAt
      FROM categories
      WHERE id = ?
    `).get(categoryId);
    
    res.json(updatedCategory);
  } catch (error) {
    if (error.message.includes('UNIQUE constraint failed')) {
      return res.status(400).json({ error: 'Category name already exists' });
    }
    
    console.error('Error updating category:', error);
    res.status(500).json({ error: 'Failed to update category' });
  }
});

// Delete a category
router.delete('/categories/:id', (req, res) => {
  const categoryId = parseInt(req.params.id);

  // Check if category is used by any products
  const productCount = db.prepare('SELECT COUNT(*) as count FROM products WHERE category_id = ?').get(categoryId).count;
  if (productCount > 0) {
    return res.status(400).json({ error: 'Cannot delete category that is used by products' });
  }

  try {
    const deleteStmt = db.prepare('DELETE FROM categories WHERE id = ?');
    const result = deleteStmt.run(categoryId);
    
    if (result.changes === 0) {
      return res.status(404).json({ error: 'Category not found' });
    }
    
    res.json({ message: 'Category deleted successfully' });
  } catch (error) {
    console.error('Error deleting category:', error);
    res.status(500).json({ error: 'Failed to delete category' });
  }
});

module.exports = router;