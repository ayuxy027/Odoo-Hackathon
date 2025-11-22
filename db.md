# Inventory Management System - Database Documentation

## Overview
This document describes the database schema for the Inventory Management System, a comprehensive solution for managing stock levels, product information, and inventory movements across multiple warehouses.

## Database Engine
- **Engine**: SQLite 3
- **Driver**: `better-sqlite3`
- **File Location**: `backend/data.sqlite`

## Core Entity Relationships

```
Users → Stock Documents (creator)
Products ↔ Stock (inventory per warehouse)
Products → Stock Document Items
Warehouses ↔ Stock (stock levels)
Warehouses → Stock Documents (source/destination for transfers)
Document Types → Stock Documents
Statuses → Stock Documents
Stock Documents ↔ Stock Transactions
Categories → Products
```

## Table Details

### 1. Users Table
Stores user information for the system.

```sql
CREATE TABLE users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  role TEXT DEFAULT 'warehouse_staff' CHECK(role IN ('inventory_manager', 'warehouse_staff')),
  is_active BOOLEAN DEFAULT 1,
  otp_secret TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
```

**Indexes:**
- `idx_users_email` ON `users(email)`

### 2. Categories Table
Product categories for organizing inventory.

```sql
CREATE TABLE categories (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT UNIQUE NOT NULL,
  description TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
```

**Indexes:**
- `idx_categories_name` ON `categories(name)`

### 3. Products Table
Product master data including SKUs, pricing, and supplier information.

```sql
CREATE TABLE products (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  sku TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  description TEXT,
  category_id INTEGER,
  uom TEXT DEFAULT 'units', -- unit of measure
  price REAL NOT NULL DEFAULT 0,
  cost REAL NOT NULL DEFAULT 0,
  supplier TEXT,
  reorder_level INTEGER NOT NULL DEFAULT 10,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL
);
```

**Indexes:**
- `idx_products_sku` ON `products(sku)`
- `idx_products_category` ON `products(category_id)`
- `idx_products_name` ON `products(name)`

### 4. Warehouses Table
Warehouse and storage location information.

```sql
CREATE TABLE warehouses (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  location TEXT,
  is_active BOOLEAN DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
```

**Indexes:**
- `idx_warehouses_name` ON `warehouses(name)`

### 5. Stock Table
Current inventory levels for each product at each warehouse.

```sql
CREATE TABLE stock (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  product_id INTEGER NOT NULL,
  warehouse_id INTEGER NOT NULL,
  quantity INTEGER NOT NULL DEFAULT 0,
  reserved_quantity INTEGER NOT NULL DEFAULT 0, -- for pending orders
  last_updated TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
  FOREIGN KEY (warehouse_id) REFERENCES warehouses(id) ON DELETE CASCADE,
  UNIQUE(product_id, warehouse_id)
);
```

**Indexes:**
- `idx_stock_product` ON `stock(product_id)`
- `idx_stock_warehouse` ON `stock(warehouse_id)`
- `idx_stock_quantity` ON `stock(quantity)`

### 6. Document Types Table
Defines different types of inventory documents.

```sql
CREATE TABLE document_types (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT UNIQUE NOT NULL,  -- 'receipt', 'delivery', 'transfer', 'adjustment'
  description TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
```

### 7. Statuses Table
Document lifecycle statuses.

```sql
CREATE TABLE statuses (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT UNIQUE NOT NULL,  -- 'draft', 'waiting', 'ready', 'done', 'canceled'
  description TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
```

### 8. Stock Documents Table
Main table for inventory documents (receipts, deliveries, transfers, adjustments).

```sql
CREATE TABLE stock_documents (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  document_type_id INTEGER NOT NULL,
  status_id INTEGER NOT NULL,
  document_number TEXT UNIQUE NOT NULL, -- e.g., "REC-001", "DEL-001"
  reference TEXT, -- external reference like PO number, SO number
  supplier TEXT, -- for receipts
  customer TEXT, -- for deliveries
  source_warehouse_id INTEGER, -- for transfers
  destination_warehouse_id INTEGER, -- for transfers
  user_id INTEGER NOT NULL, -- who created this document
  remarks TEXT,
  old_quantity INTEGER,  -- For adjustments to track previous quantity
  new_quantity INTEGER,  -- For adjustments to track new quantity
  reason TEXT,          -- For adjustments to specify reason
  validated_at TEXT, -- timestamp when validated
  validated_by INTEGER, -- user who validated
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (document_type_id) REFERENCES document_types(id),
  FOREIGN KEY (status_id) REFERENCES statuses(id),
  FOREIGN KEY (source_warehouse_id) REFERENCES warehouses(id),
  FOREIGN KEY (destination_warehouse_id) REFERENCES warehouses(id),
  FOREIGN KEY (user_id) REFERENCES users(id),
  FOREIGN KEY (validated_by) REFERENCES users(id)
);
```

**Indexes:**
- `idx_stock_documents_type` ON `stock_documents(document_type_id)`
- `idx_stock_documents_status` ON `stock_documents(status_id)`
- `idx_stock_documents_number` ON `stock_documents(document_number)`
- `idx_stock_documents_date` ON `stock_documents(created_at)`

### 9. Stock Document Items Table
Line items for inventory documents.

```sql
CREATE TABLE stock_document_items (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  document_id INTEGER NOT NULL,
  product_id INTEGER NOT NULL,
  quantity REAL NOT NULL,
  unit_price REAL,
  subtotal REAL,
  FOREIGN KEY (document_id) REFERENCES stock_documents(id) ON DELETE CASCADE,
  FOREIGN KEY (product_id) REFERENCES products(id)
);
```

**Indexes:**
- `idx_document_items_doc` ON `stock_document_items(document_id)`
- `idx_document_items_product` ON `stock_document_items(product_id)`

### 10. Stock Transactions/Ledger Table
Complete audit trail of all inventory movements.

```sql
CREATE TABLE stock_transactions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  product_id INTEGER NOT NULL,
  document_id INTEGER, -- reference to the document that caused this movement
  transaction_type TEXT NOT NULL CHECK(transaction_type IN ('RECEIPT', 'DELIVERY', 'TRANSFER', 'ADJUSTMENT', 'INTERNAL')),
  quantity INTEGER NOT NULL,
  source_warehouse_id INTEGER, -- for transfers OUT, receipts (usually supplier)
  destination_warehouse_id INTEGER, -- for transfers IN, deliveries (usually customer)
  previous_quantity INTEGER NOT NULL,
  new_quantity INTEGER NOT NULL,
  reason TEXT NOT NULL, -- reason for adjustment or notes
  reference TEXT, -- external reference
  user_id INTEGER NOT NULL, -- who performed the transaction
  timestamp TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
  FOREIGN KEY (document_id) REFERENCES stock_documents(id) ON DELETE SET NULL,
  FOREIGN KEY (source_warehouse_id) REFERENCES warehouses(id),
  FOREIGN KEY (destination_warehouse_id) REFERENCES warehouses(id),
  FOREIGN KEY (user_id) REFERENCES users(id)
);
```

**Indexes:**
- `idx_transactions_product` ON `stock_transactions(product_id)`
- `idx_transactions_document` ON `stock_transactions(document_id)`
- `idx_transactions_timestamp` ON `stock_transactions(timestamp DESC)`
- `idx_transactions_type` ON `stock_transactions(transaction_type)`

### 11. Low Stock Alerts Table
Automatic alerts generated when stock falls below reorder levels.

```sql
CREATE TABLE low_stock_alerts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  product_id INTEGER NOT NULL,
  warehouse_id INTEGER NOT NULL,
  current_stock INTEGER NOT NULL,
  reorder_level INTEGER NOT NULL,
  alert_date TEXT NOT NULL DEFAULT (datetime('now')),
  is_resolved BOOLEAN DEFAULT 0,
  resolved_at TEXT,
  resolved_by INTEGER,
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
  FOREIGN KEY (warehouse_id) REFERENCES warehouses(id) ON DELETE CASCADE,
  FOREIGN KEY (resolved_by) REFERENCES users(id)
);
```

**Indexes:**
- `idx_alerts_product` ON `low_stock_alerts(product_id)`
- `idx_alerts_resolved` ON `low_stock_alerts(is_resolved)`

### 12. System Settings Table
Configuration settings for the application.

```sql
CREATE TABLE system_settings (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  setting_key TEXT UNIQUE NOT NULL,
  setting_value TEXT NOT NULL,
  description TEXT,
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
```

## Default Data

### Document Types
```sql
INSERT INTO document_types (name, description) VALUES
('receipt', 'Incoming goods from supplier'),
('delivery', 'Outgoing goods to customer'),
('transfer', 'Internal transfer between warehouses'),
('adjustment', 'Stock adjustment for inventory correction');
```

### Statuses
```sql
INSERT INTO statuses (name, description) VALUES
('draft', 'Document is being prepared'),
('waiting', 'Document is waiting for approval/validation'),
('ready', 'Document is ready for processing'),
('done', 'Document has been processed'),
('canceled', 'Document has been canceled');
```

### Default Warehouses
```sql
INSERT INTO warehouses (name, location) VALUES
('Main Storage', 'Main warehouse location'),
('Warehouse A', 'Secondary warehouse location'),
('Warehouse B', 'Tertiary warehouse location'),
('Retail Store', 'Store location'),
('Distribution Center', 'Distribution facility');
```

### Default Categories
```sql
INSERT INTO categories (name, description) VALUES
('Raw Materials', 'Basic materials used in production'),
('Building Materials', 'Construction materials'),
('Finishing', 'Finishing materials like paint'),
('Hardware', 'Hardware items and tools');
```

### Default User
```sql
INSERT INTO users (email, password_hash, first_name, last_name, role) 
VALUES ('admin@example.com', '$2b$10$example_hash_for_testing', 'Admin', 'User', 'inventory_manager');
```

## Foreign Key Constraints

This database uses foreign key constraints to maintain referential integrity:

- **Cascade Delete**: When a product is deleted, related stock records and transaction records are deleted
- **Set Null**: When a category is deleted, its association with products is set to NULL
- **Restrict**: Prevents deletion of entities that are referenced by other tables

## Indexes

All critical lookup columns are indexed for optimal performance:

- Primary lookup fields (IDs) are indexed automatically via PRIMARY KEY
- Foreign key columns are indexed for JOIN operations
- Frequently queried text fields (email, SKU, names) are indexed
- Timestamp columns are indexed for date-based queries

## Transaction Handling

The system uses database transactions for all operations that affect stock levels:

- Receipt validation: increases stock and creates transaction record
- Delivery validation: decreases stock and creates transaction record
- Transfer validation: decreases stock at source and increases stock at destination
- Adjustment validation: sets stock to new level and creates transaction record

## Security Considerations

- Password hashes are stored (not plain text passwords)
- Foreign key constraints prevent invalid data relationships
- Unique constraints prevent duplicate records where inappropriate
- Default values prevent NULL values in critical fields

## Performance Notes

- Database uses SQLite's built-in date/time functions for timestamp management
- Pragma settings enable foreign key constraints
- Indexes are optimized for the most common query patterns
- Stock table is optimized for product and warehouse lookups