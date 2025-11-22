Inventory Management System (IMS) — Detailed Requirements

A modular, scalable, and real-time Inventory Management System designed to replace manual registers, Excel sheets, and fragmented workflows with a unified digital interface.

1. Purpose of the System

Digitize all stock-related operations.

Provide real-time visibility of product quantities, movements, and discrepancies.

Support warehouse staff and inventory managers through guided workflows.

Maintain error-free stock levels with complete traceability.

2. Target Users

Inventory Managers
Responsible for receiving goods, issuing deliveries, approving adjustments, and monitoring overall stock.

Warehouse Staff
Perform internal transfers, picking, shelving, cycle counting, etc.

3. Authentication Requirements

User Registration + Login.

OTP-based Password Reset.

Successful login redirects to Inventory Dashboard.

Secure session management.

User roles (optional future scope).

4. Dashboard Requirements

The landing page must provide a real-time snapshot of operations with:

4.1 Key Metrics (KPIs)

Total Products in Stock

Low Stock Items

Out of Stock Items

Pending Receipts

Pending Deliveries

Scheduled Internal Transfers

4.2 Filter Options

Users should filter by:

Document Type:

Receipts

Delivery

Internal Transfers

Adjustments

Status:

Draft

Waiting

Ready

Done

Canceled

Warehouse / Location

Product Category

5. Main Navigation

Products

Operations

Receipts (Incoming)

Delivery Orders (Outgoing)

Inventory Adjustments

Move History

Dashboard

Settings

Warehouse Management

Profile Menu

My Profile

Logout

6. Core Functional Requirements
6.1 Product Management
Capabilities

Create a product.

Update product details.

View stock availability per warehouse/location.

Maintain product categories.

Configure reordering rules.

Product Fields

Product Name

SKU / Product Code

Category

Unit of Measure

Initial Stock (optional)

Description (optional future)

6.2 Receipts (Incoming Stock)

Used when receiving goods from vendors or purchase orders.

Workflow

Create a new Receipt.

Add Supplier Details.

Select Products.

Enter Received Quantities.

Validate → System updates stock.

System Behavior

Increase stock at selected location.

Log movement in stock ledger.

Support draft → validate → done lifecycle.

Example (from brief)

Receive 50 units of “Steel Rods” → Stock +50.

6.3 Delivery Orders (Outgoing Stock)

Used when shipping items to customers or production.

Workflow

Pick Items.

Pack Items.

Validate Delivery.

System Behavior

Reduce stock automatically.

Log movement with timestamp + user.

Backorders (optional future).

Example

Sales order for 10 chairs → Stock –10.

6.4 Internal Transfers

Move stock between:

Warehouses

Racks

Zones

Production areas

Workflow

Select Source Location.

Select Destination Location.

Add Products + Quantities.

Validate Transfer.

System Behavior

Total stock stays constant.

Only location mapping changes.

Movement logged in history.

Example

Main Warehouse → Production Rack.

6.5 Stock Adjustments

Correct mismatches between system stock and physical count.

Workflow

Select Product.

Select Location.

Enter Actual Count.

System auto-calculates difference.

Log adjustment.

System Behavior

Update quantity (increase or decrease).

Record reason, user, timestamp.

Example

Counted 3 kg damaged → Stock –3.

6.6 Move History (Ledger)

The system must store a chronological log of:

Receipts

Deliveries

Internal Transfers

Adjustments

Each record must include:

Document Type

Product

Quantity

Source / Destination

Timestamp

User

Status

7. Additional Functional Features

Low Stock Alerts (threshold-based)

Multi-Warehouse Support

SKU-Level Search

Dynamic Smart Filters

Category-based grouping

Bulk operations (future scope)

8. Data Structure Requirements
Products Table

id

name

sku

category_id

uom

created_at

updated_at

Stock Ledger Table

id

product_id

quantity

type (receipt, delivery, transfer, adjustment)

source_location

destination_location

timestamp

user_id

Warehouse/Location Table

id

warehouse_name

location_name

Receipts / Delivery Document Table

id

document_number

status

created_by

timestamps

items (child rows)

You can turn this into Prisma/Supabase schema later.

9. System Workflow Summary (Based on Example)
Step 1 — Receive Goods

Receive 100 kg Steel → +100

Step 2 — Internal Transfer

Main Store → Production Rack

Quantity unchanged, only location updated.

Step 3 — Deliver Goods

Deliver 20 kg → –20

Step 4 — Adjustments

Damaged 3 kg → –3

Everything gets logged in ledger.

10. Non-Functional Requirements
Performance

Real-time updates.

Fast search/filtering.

Security

Role-based permissions (future).

OTP-based recovery.

Scalability

Multi-warehouse capability.

Usability

Touch-friendly UI for warehouse workers.

Minimal clicks for core operations.

Reliability

Every stock movement must be idempotent and traceable.

11. Future Extensions (Optional)

Purchase Order Integration

Sales Order Integration

Barcode/QR Code Support

Batch & Expiry Tracking

Multi-language Support

Offline Mode

Vendor & Customer Management