# StockMaster - Complete Database Schema

This document outlines the complete database schema for the StockMaster inventory management system, based on the original requirements and enhanced PRD.

## Core Tables

### 1. Users Table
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
CREATE INDEX idx_users_email ON users(email);
```

### 2. Categories Table
```sql
CREATE TABLE categories (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT UNIQUE NOT NULL,
  description TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX idx_categories_name ON categories(name);
```

### 3. Products Table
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
CREATE INDEX idx_products_sku ON products(sku);
CREATE INDEX idx_products_category ON products(category_id);
CREATE INDEX idx_products_name ON products(name);
```

### 4. Warehouses Table
```sql
CREATE TABLE warehouses (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  location TEXT,
  is_active BOOLEAN DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX idx_warehouses_name ON warehouses(name);
```

### 5. Stock Table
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
CREATE INDEX idx_stock_product ON stock(product_id);
CREATE INDEX idx_stock_warehouse ON stock(warehouse_id);
CREATE INDEX idx_stock_quantity ON stock(quantity);
```

### 6. Document Types Table
```sql
CREATE TABLE document_types (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT UNIQUE NOT NULL,  -- 'receipt', 'delivery', 'transfer', 'adjustment'
  description TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
```

### 7. Statuses Table
```sql
CREATE TABLE statuses (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT UNIQUE NOT NULL,  -- 'draft', 'waiting', 'ready', 'done', 'canceled'
  description TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
```

### 8. Stock Documents Table (Receipts, Delivery Orders, Transfers, Adjustments)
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
CREATE INDEX idx_stock_documents_type ON stock_documents(document_type_id);
CREATE INDEX idx_stock_documents_status ON stock_documents(status_id);
CREATE INDEX idx_stock_documents_number ON stock_documents(document_number);
CREATE INDEX idx_stock_documents_date ON stock_documents(created_at);
```

### 9. Stock Document Items Table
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
CREATE INDEX idx_document_items_doc ON stock_document_items(document_id);
CREATE INDEX idx_document_items_product ON stock_document_items(product_id);
```

### 10. Stock Transactions/Ledger Table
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
CREATE INDEX idx_transactions_product ON stock_transactions(product_id);
CREATE INDEX idx_transactions_document ON stock_transactions(document_id);
CREATE INDEX idx_transactions_timestamp ON stock_transactions(timestamp DESC);
CREATE INDEX idx_transactions_type ON stock_transactions(transaction_type);
```

### 11. Low Stock Alerts Table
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
CREATE INDEX idx_alerts_product ON low_stock_alerts(product_id);
CREATE INDEX idx_alerts_resolved ON low_stock_alerts(is_resolved);
```

### 12. System Settings Table
```sql
CREATE TABLE system_settings (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  setting_key TEXT UNIQUE NOT NULL,
  setting_value TEXT NOT NULL,
  description TEXT,
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
```

## Initial Data Setup

### Insert Document Types
```sql
INSERT INTO document_types (name, description) VALUES 
('receipt', 'Incoming goods from supplier'),
('delivery', 'Outgoing goods to customer'),
('transfer', 'Internal transfer between warehouses'),
('adjustment', 'Stock adjustment for inventory correction');
```

### Insert Statuses
```sql
INSERT INTO statuses (name, description) VALUES 
('draft', 'Document is being prepared'),
('waiting', 'Document is waiting for approval/validation'),
('ready', 'Document is ready for processing'),
('done', 'Document has been processed'),
('canceled', 'Document has been canceled');
```

## Relationships

1. **Users** → **Stock Documents** (user creates documents)
2. **Users** → **Stock Transactions** (user performs transactions)
3. **Products** → **Stock** (inventory per warehouse)
4. **Products** → **Stock Documents Items** (items in documents)
5. **Products** → **Stock Transactions** (movement history)
6. **Warehouses** → **Stock** (inventory stored at warehouses)
7. **Warehouses** → **Stock Documents** (source/destination for transfers)
8. **Categories** → **Products** (products grouped by category)
9. **Document Types** → **Stock Documents** (type of document)
10. **Statuses** → **Stock Documents** (current status of document)
11. **Stock Documents** → **Stock Document Items** (line items in documents)
12. **Stock Documents** → **Stock Transactions** (movement records from documents)

## Key Features Covered

✅ **Product Management**: Complete product tracking with SKUs, categories, pricing
✅ **Receipts**: Incoming stock from suppliers with document tracking
✅ **Delivery Orders**: Outgoing stock to customers with document tracking  
✅ **Internal Transfers**: Movement between warehouses with source/destination tracking
✅ **Stock Adjustments**: Manual corrections with reason tracking
✅ **Multi-Warehouse**: Support for multiple storage locations
✅ **Document Management**: Full lifecycle (Draft → Waiting → Ready → Done → Canceled)
✅ **Stock Ledger**: Complete transaction history with user tracking
✅ **Low Stock Alerts**: Automatic alerts when stock falls below reorder level
✅ **User Management**: Role-based access (inventory managers, warehouse staff)
✅ **Audit Trail**: Complete tracking of all movements with timestamps and users