# Database Schema

This document outlines the complete SQLite database schema for the Inventory Management System built for the Odoo x SPIT Hackathon 2025.

---

## Core Tables

### Users Table
| Column | Type | Description |
|--------|------|-------------|
| id | INTEGER | Primary key, unique identifier |
| email | TEXT | User's email address (unique) |
| password_hash | TEXT | Hashed password for authentication |
| first_name | TEXT | User's first name |
| last_name | TEXT | User's last name |
| role | TEXT | User role ('inventory_manager', 'warehouse_staff') |
| is_active | BOOLEAN | Account status flag |
| otp_secret | TEXT | OTP secret for password recovery |
| created_at | TEXT | Creation timestamp |
| updated_at | TEXT | Last updated timestamp |

### Categories Table
| Column | Type | Description |
|--------|------|-------------|
| id | INTEGER | Primary key, unique identifier |
| name | TEXT | Category name (unique) |
| description | TEXT | Category description |
| created_at | TEXT | Creation timestamp |

### Products Table
| Column | Type | Description |
|--------|------|-------------|
| id | INTEGER | Primary key, unique identifier |
| sku | TEXT | Stock Keeping Unit (unique) |
| name | TEXT | Product name |
| description | TEXT | Product description |
| category_id | INTEGER | Foreign key to categories table |
| uom | TEXT | Unit of measure (default: 'units') |
| price | REAL | Selling price |
| cost | REAL | Cost price |
| supplier | TEXT | Supplier name |
| reorder_level | INTEGER | Reorder threshold (default: 10) |
| created_at | TEXT | Creation timestamp |
| updated_at | TEXT | Last updated timestamp |

### Warehouses Table
| Column | Type | Description |
|--------|------|-------------|
| id | INTEGER | Primary key, unique identifier |
| name | TEXT | Warehouse name |
| location | TEXT | Location details |
| is_active | BOOLEAN | Active status flag |
| created_at | TEXT | Creation timestamp |

### Stock Table
| Column | Type | Description |
|--------|------|-------------|
| id | INTEGER | Primary key, unique identifier |
| product_id | INTEGER | Foreign key to products table |
| warehouse_id | INTEGER | Foreign key to warehouses table |
| quantity | INTEGER | Current stock quantity (default: 0) |
| reserved_quantity | INTEGER | Reserved for pending orders (default: 0) |
| last_updated | TEXT | Last update timestamp |

### Document Types Table
| Column | Type | Description |
|--------|------|-------------|
| id | INTEGER | Primary key, unique identifier |
| name | TEXT | Document type ('receipt', 'delivery', 'transfer', 'adjustment') |
| description | TEXT | Description of the document type |
| created_at | TEXT | Creation timestamp |

### Statuses Table
| Column | Type | Description |
|--------|------|-------------|
| id | INTEGER | Primary key, unique identifier |
| name | TEXT | Status value ('draft', 'waiting', 'ready', 'done', 'canceled') |
| description | TEXT | Description of the status |
| created_at | TEXT | Creation timestamp |

### Stock Documents Table
| Column | Type | Description |
|--------|------|-------------|
| id | INTEGER | Primary key, unique identifier |
| document_type_id | INTEGER | Foreign key to document_types table |
| status_id | INTEGER | Foreign key to statuses table |
| document_number | TEXT | Unique document number (e.g., "REC-001", "DEL-001") |
| reference | TEXT | External reference (PO number, SO number) |
| supplier | TEXT | Supplier name (for receipts) |
| customer | TEXT | Customer name (for deliveries) |
| source_warehouse_id | INTEGER | Source warehouse (for transfers) |
| destination_warehouse_id | INTEGER | Destination warehouse (for transfers) |
| user_id | INTEGER | User who created the document |
| remarks | TEXT | Additional remarks |
| validated_at | TEXT | Timestamp when validated |
| validated_by | INTEGER | User who validated |
| created_at | TEXT | Creation timestamp |
| updated_at | TEXT | Last updated timestamp |

### Stock Document Items Table
| Column | Type | Description |
|--------|------|-------------|
| id | INTEGER | Primary key, unique identifier |
| document_id | INTEGER | Foreign key to stock_documents table |
| product_id | INTEGER | Foreign key to products table |
| quantity | REAL | Item quantity |
| unit_price | REAL | Unit price |
| subtotal | REAL | Subtotal (quantity * unit_price) |

### Stock Transactions Table
| Column | Type | Description |
|--------|------|-------------|
| id | INTEGER | Primary key, unique identifier |
| product_id | INTEGER | Foreign key to products table |
| document_id | INTEGER | Foreign key to stock_documents table |
| transaction_type | TEXT | Type of transaction ('RECEIPT', 'DELIVERY', 'TRANSFER', 'ADJUSTMENT') |
| quantity | INTEGER | Transaction quantity |
| source_warehouse_id | INTEGER | Source warehouse ID |
| destination_warehouse_id | INTEGER | Destination warehouse ID |
| previous_quantity | INTEGER | Previous quantity before transaction |
| new_quantity | INTEGER | New quantity after transaction |
| reason | TEXT | Reason for adjustment or notes |
| reference | TEXT | External reference |
| user_id | INTEGER | User who performed transaction |
| timestamp | TEXT | Transaction timestamp |

### Low Stock Alerts Table
| Column | Type | Description |
|--------|------|-------------|
| id | INTEGER | Primary key, unique identifier |
| product_id | INTEGER | Foreign key to products table |
| warehouse_id | INTEGER | Foreign key to warehouses table |
| current_stock | INTEGER | Current stock level |
| reorder_level | INTEGER | Reorder threshold |
| alert_date | TEXT | Alert creation timestamp |
| is_resolved | BOOLEAN | Resolution status flag |
| resolved_at | TEXT | Resolution timestamp |
| resolved_by | INTEGER | User who resolved |