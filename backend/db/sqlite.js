const path = require('path')
const Database = require('better-sqlite3')

const dbPath = path.join(__dirname, '..', 'data.sqlite')
const db = new Database(dbPath)

// Enable foreign key constraints
db.exec('PRAGMA foreign_keys = ON')

// Create Users table
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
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
  )
`)
db.exec('CREATE INDEX IF NOT EXISTS idx_users_email ON users(email)')

// Create Categories table
db.exec(`
  CREATE TABLE IF NOT EXISTS categories (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT UNIQUE NOT NULL,
    description TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  )
`)
db.exec('CREATE INDEX IF NOT EXISTS idx_categories_name ON categories(name)')

// Create Products table
db.exec(`
  CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    sku TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    description TEXT,
    category_id INTEGER,
    uom TEXT DEFAULT 'units',
    price REAL NOT NULL DEFAULT 0,
    cost REAL NOT NULL DEFAULT 0,
    supplier TEXT,
    reorder_level INTEGER NOT NULL DEFAULT 10,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL
  )
`)
db.exec('CREATE INDEX IF NOT EXISTS idx_products_sku ON products(sku)')
db.exec('CREATE INDEX IF NOT EXISTS idx_products_category ON products(category_id)')
db.exec('CREATE INDEX IF NOT EXISTS idx_products_name ON products(name)')

// Create Warehouses table
db.exec(`
  CREATE TABLE IF NOT EXISTS warehouses (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    location TEXT,
    is_active BOOLEAN DEFAULT 1,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  )
`)
db.exec('CREATE INDEX IF NOT EXISTS idx_warehouses_name ON warehouses(name)')

// Create Stock table
db.exec(`
  CREATE TABLE IF NOT EXISTS stock (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    product_id INTEGER NOT NULL,
    warehouse_id INTEGER NOT NULL,
    quantity INTEGER NOT NULL DEFAULT 0,
    reserved_quantity INTEGER NOT NULL DEFAULT 0,
    last_updated TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
    FOREIGN KEY (warehouse_id) REFERENCES warehouses(id) ON DELETE CASCADE,
    UNIQUE(product_id, warehouse_id)
  )
`)
db.exec('CREATE INDEX IF NOT EXISTS idx_stock_product ON stock(product_id)')
db.exec('CREATE INDEX IF NOT EXISTS idx_stock_warehouse ON stock(warehouse_id)')
db.exec('CREATE INDEX IF NOT EXISTS idx_stock_quantity ON stock(quantity)')

// Create Document Types table
db.exec(`
  CREATE TABLE IF NOT EXISTS document_types (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT UNIQUE NOT NULL,
    description TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  )
`)

// Create Statuses table
db.exec(`
  CREATE TABLE IF NOT EXISTS statuses (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT UNIQUE NOT NULL,
    description TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  )
`)

// Create Stock Documents table
db.exec(`
  CREATE TABLE IF NOT EXISTS stock_documents (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    document_type_id INTEGER NOT NULL,
    status_id INTEGER NOT NULL,
    document_number TEXT UNIQUE NOT NULL,
    reference TEXT,
    supplier TEXT,
    customer TEXT,
    source_warehouse_id INTEGER,
    destination_warehouse_id INTEGER,
    user_id INTEGER NOT NULL,
    remarks TEXT,
    validated_at TEXT,
    validated_by INTEGER,
    old_quantity INTEGER,  -- For adjustments to track previous quantity
    new_quantity INTEGER,  -- For adjustments to track new quantity
    reason TEXT,          -- For adjustments to specify reason
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (document_type_id) REFERENCES document_types(id),
    FOREIGN KEY (status_id) REFERENCES statuses(id),
    FOREIGN KEY (source_warehouse_id) REFERENCES warehouses(id),
    FOREIGN KEY (destination_warehouse_id) REFERENCES warehouses(id),
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (validated_by) REFERENCES users(id)
  )
`)
db.exec('CREATE INDEX IF NOT EXISTS idx_stock_documents_type ON stock_documents(document_type_id)')
db.exec('CREATE INDEX IF NOT EXISTS idx_stock_documents_status ON stock_documents(status_id)')
db.exec('CREATE INDEX IF NOT EXISTS idx_stock_documents_number ON stock_documents(document_number)')
db.exec('CREATE INDEX IF NOT EXISTS idx_stock_documents_date ON stock_documents(created_at)')

// Create Stock Document Items table
db.exec(`
  CREATE TABLE IF NOT EXISTS stock_document_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    document_id INTEGER NOT NULL,
    product_id INTEGER NOT NULL,
    quantity REAL NOT NULL,
    unit_price REAL,
    subtotal REAL,
    FOREIGN KEY (document_id) REFERENCES stock_documents(id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(id)
  )
`)
db.exec('CREATE INDEX IF NOT EXISTS idx_document_items_doc ON stock_document_items(document_id)')
db.exec('CREATE INDEX IF NOT EXISTS idx_document_items_product ON stock_document_items(product_id)')

// Create Stock Transactions/Ledger table
db.exec(`
  CREATE TABLE IF NOT EXISTS stock_transactions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    product_id INTEGER NOT NULL,
    document_id INTEGER,
    transaction_type TEXT NOT NULL CHECK(transaction_type IN ('RECEIPT', 'DELIVERY', 'TRANSFER', 'ADJUSTMENT', 'INTERNAL')),
    quantity INTEGER NOT NULL,
    source_warehouse_id INTEGER,
    destination_warehouse_id INTEGER,
    previous_quantity INTEGER NOT NULL,
    new_quantity INTEGER NOT NULL,
    reason TEXT NOT NULL,
    reference TEXT,
    user_id INTEGER NOT NULL,
    timestamp TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
    FOREIGN KEY (document_id) REFERENCES stock_documents(id) ON DELETE SET NULL,
    FOREIGN KEY (source_warehouse_id) REFERENCES warehouses(id),
    FOREIGN KEY (destination_warehouse_id) REFERENCES warehouses(id),
    FOREIGN KEY (user_id) REFERENCES users(id)
  )
`)
db.exec('CREATE INDEX IF NOT EXISTS idx_transactions_product ON stock_transactions(product_id)')
db.exec('CREATE INDEX IF NOT EXISTS idx_transactions_document ON stock_transactions(document_id)')
db.exec('CREATE INDEX IF NOT EXISTS idx_transactions_timestamp ON stock_transactions(timestamp DESC)')
db.exec('CREATE INDEX IF NOT EXISTS idx_transactions_type ON stock_transactions(transaction_type)')

// Create Low Stock Alerts table
db.exec(`
  CREATE TABLE IF NOT EXISTS low_stock_alerts (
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
  )
`)
db.exec('CREATE INDEX IF NOT EXISTS idx_alerts_product ON low_stock_alerts(product_id)')
db.exec('CREATE INDEX IF NOT EXISTS idx_alerts_resolved ON low_stock_alerts(is_resolved)')

// Create System Settings table
db.exec(`
  CREATE TABLE IF NOT EXISTS system_settings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    setting_key TEXT UNIQUE NOT NULL,
    setting_value TEXT NOT NULL,
    description TEXT,
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  )
`)

// Insert Document Types if not exist
db.exec(`
  INSERT OR IGNORE INTO document_types (name, description) VALUES
  ('receipt', 'Incoming goods from supplier'),
  ('delivery', 'Outgoing goods to customer'),
  ('transfer', 'Internal transfer between warehouses'),
  ('adjustment', 'Stock adjustment for inventory correction')
`)

// Insert Statuses if not exist
db.exec(`
  INSERT OR IGNORE INTO statuses (name, description) VALUES
  ('draft', 'Document is being prepared'),
  ('waiting', 'Document is waiting for approval/validation'),
  ('ready', 'Document is ready for processing'),
  ('done', 'Document has been processed'),
  ('canceled', 'Document has been canceled')
`)

// Initialize default warehouses
db.exec(`
  INSERT OR IGNORE INTO warehouses (name, location) VALUES
  ('Main Storage', 'Main warehouse location'),
  ('Warehouse A', 'Secondary warehouse location'),
  ('Warehouse B', 'Tertiary warehouse location'),
  ('Retail Store', 'Store location'),
  ('Distribution Center', 'Distribution facility')
`)

// Initialize default categories
db.exec(`
  INSERT OR IGNORE INTO categories (name, description) VALUES
  ('Raw Materials', 'Basic materials used in production'),
  ('Building Materials', 'Construction materials'),
  ('Finishing', 'Finishing materials like paint'),
  ('Hardware', 'Hardware items and tools')
`)

// Initialize default products
db.exec(`
  INSERT OR IGNORE INTO products (sku, name, category_id, uom, price, cost, supplier, reorder_level) VALUES
  ('STL-6MM-001', 'Steel Rods 6mm', 1, 'pcs', 10.00, 8.00, 'Steel Suppliers Inc.', 50),
  ('CMT-50KG-001', 'Cement Bags 50kg', 2, 'bags', 15.00, 12.00, 'Building Materials Co.', 20),
  ('PNT-WHT-5L', 'Paint White 5L', 3, 'cans', 35.00, 28.00, 'Paint Supplies Ltd.', 10),
  ('WOD-2X4-001', 'Wooden Planks 2x4', 1, 'pcs', 25.00, 20.00, 'Lumber Yard', 100),
  ('NLS-3IN-001', 'Nails 3 inch', 4, 'pcs', 0.10, 0.08, 'Hardware Wholesale', 5000)
`)

// Initialize stock for products
db.exec(`
  INSERT OR IGNORE INTO stock (product_id, warehouse_id, quantity) VALUES
  (1, 1, 150), -- Steel Rods in Main Storage
  (2, 1, 8),    -- Cement Bags in Main Storage
  (3, 1, 3),    -- Paint White in Main Storage
  (4, 1, 0),    -- Wooden Planks in Main Storage
  (5, 1, 5000)  -- Nails in Main Storage
`)

// Initialize default user for the system
db.exec(`
  INSERT OR IGNORE INTO users (email, password_hash, first_name, last_name, role)
  VALUES ('admin@example.com', '$2b$10$example_hash_for_testing', 'Admin', 'User', 'inventory_manager')
`)

module.exports = {
  db,
}



