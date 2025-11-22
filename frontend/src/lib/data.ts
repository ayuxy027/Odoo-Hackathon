// Mock data for dashboard page
export const recentActivity = [
  { id: 1, type: "Receipt", ref: "RCP-2024-001", status: "done" as const, date: "2024-01-15", items: 12 },
  { id: 2, type: "Delivery", ref: "DEL-2024-045", status: "ready" as const, date: "2024-01-15", items: 8 },
  { id: 3, type: "Receipt", ref: "RCP-2024-002", status: "waiting" as const, date: "2024-01-14", items: 25 },
  { id: 4, type: "Delivery", ref: "DEL-2024-046", status: "done" as const, date: "2024-01-14", items: 5 },
];

export const lowStockItems = [
  { name: "Steel Rods 6mm", current: 15, minimum: 50, unit: "pcs" },
  { name: "Cement Bags", current: 8, minimum: 20, unit: "bags" },
  { name: "Paint White 5L", current: 3, minimum: 10, unit: "cans" },
];

// Mock data for products page
export const products = [
  { id: 1, name: "Steel Rods 6mm", sku: "STL-6MM-001", category: "Raw Materials", stock: 150, unit: "pcs", status: "ready" as const },
  { id: 2, name: "Cement Bags 50kg", sku: "CMT-50KG-001", category: "Building Materials", stock: 8, unit: "bags", status: "low" as const },
  { id: 3, name: "Paint White 5L", sku: "PNT-WHT-5L", category: "Finishing", stock: 3, unit: "cans", status: "low" as const },
  { id: 4, name: "Wooden Planks 2x4", sku: "WOD-2X4-001", category: "Raw Materials", stock: 0, unit: "pcs", status: "out" as const },
  { id: 5, name: "Nails 3 inch", sku: "NLS-3IN-001", category: "Hardware", stock: 5000, unit: "pcs", status: "ready" as const },
];

// Mock data for receipts page
export const receipts = [
  { id: 1, ref: "RCP-2024-001", supplier: "Steel Suppliers Inc.", date: "2024-01-15", items: 12, status: "done" as const },
  { id: 2, ref: "RCP-2024-002", supplier: "Building Materials Co.", date: "2024-01-14", items: 25, status: "waiting" as const },
  { id: 3, ref: "RCP-2024-003", supplier: "Hardware Wholesale", date: "2024-01-13", items: 8, status: "ready" as const },
  { id: 4, ref: "RCP-2024-004", supplier: "Paint Supplies Ltd.", date: "2024-01-12", items: 15, status: "draft" as const },
  { id: 5, ref: "RCP-2024-005", supplier: "Cement Depot", date: "2024-01-11", items: 30, status: "done" as const },
];

// Mock data for deliveries page
export const deliveries = [
  { id: 1, ref: "DEL-2024-045", customer: "Construction Site A", date: "2024-01-15", items: 8, status: "ready" as const },
  { id: 2, ref: "DEL-2024-046", customer: "Retail Store B", date: "2024-01-14", items: 5, status: "done" as const },
  { id: 3, ref: "DEL-2024-047", customer: "Warehouse C", date: "2024-01-13", items: 12, status: "waiting" as const },
  { id: 4, ref: "DEL-2024-048", customer: "Project Site D", date: "2024-01-12", items: 20, status: "draft" as const },
  { id: 5, ref: "DEL-2024-049", customer: "Client E", date: "2024-01-11", items: 3, status: "done" as const },
];

// Sidebar navigation items (only the data, not styling)
export const mainItems = [
  { title: "Dashboard", url: "/dashboard", icon: "LayoutDashboard" },
  { title: "Products", url: "/products", icon: "Package" },
  { title: "Receipts", url: "/receipts", icon: "ClipboardList" },
  { title: "Deliveries", url: "/deliveries", icon: "Truck" },
];

export const settingsItems = [
  { title: "Settings", url: "/settings", icon: "Settings" },
];

// Mock data for internal transfers page
export const internalTransfers = [
  { id: 1, ref: "TRF-2024-001", source: "Warehouse A", destination: "Warehouse B", items: 15, status: "done" as const, date: "2024-01-15" },
  { id: 2, ref: "TRF-2024-002", source: "Main Storage", destination: "Retail Store", items: 8, status: "ready" as const, date: "2024-01-14" },
  { id: 3, ref: "TRF-2024-003", source: "Warehouse B", destination: "Warehouse A", items: 12, status: "waiting" as const, date: "2024-01-13" },
  { id: 4, ref: "TRF-2024-004", source: "Main Storage", destination: "Distribution Center", items: 25, status: "draft" as const, date: "2024-01-12" },
  { id: 5, ref: "TRF-2024-005", source: "Retail Store", destination: "Warehouse A", items: 5, status: "done" as const, date: "2024-01-11" },
];

// Mock data for stock adjustments page
export const stockAdjustments = [
  { id: 1, ref: "ADJ-2024-001", product: "Steel Rods 6mm", sku: "STL-6MM-001", location: "Warehouse A", oldQty: 150, newQty: 145, difference: -5, reason: "Damage during handling", status: "done" as const, date: "2024-01-15" },
  { id: 2, ref: "ADJ-2024-002", product: "Cement Bags 50kg", sku: "CMT-50KG-001", location: "Main Storage", oldQty: 8, newQty: 10, difference: 2, reason: "Found additional stock", status: "ready" as const, date: "2024-01-14" },
  { id: 3, ref: "ADJ-2024-003", product: "Paint White 5L", sku: "PNT-WHT-5L", location: "Warehouse B", oldQty: 3, newQty: 0, difference: -3, reason: "Expired items", status: "done" as const, date: "2024-01-13" },
  { id: 4, ref: "ADJ-2024-004", product: "Nails 3 inch", sku: "NLS-3IN-001", location: "Retail Store", oldQty: 5000, newQty: 5100, difference: 100, reason: "Inventory count correction", status: "waiting" as const, date: "2024-01-12" },
  { id: 5, ref: "ADJ-2024-005", product: "Wooden Planks 2x4", sku: "WOD-2X4-001", location: "Main Storage", oldQty: 0, newQty: 50, difference: 50, reason: "Return from customer", status: "draft" as const, date: "2024-01-11" },
];

// Mock data for move history page
export const moveHistory = [
  { id: 1, type: "Receipt", ref: "RCP-2024-001", product: "Steel Rods 6mm", quantity: 50, source: "External", destination: "Warehouse A", timestamp: "2024-01-15 10:30:00", user: "John Doe", status: "done" as const },
  { id: 2, type: "Delivery", ref: "DEL-2024-045", product: "Cement Bags 50kg", quantity: 20, source: "Main Storage", destination: "External", timestamp: "2024-01-15 14:20:00", user: "Jane Smith", status: "ready" as const },
  { id: 3, type: "Internal Transfer", ref: "TRF-2024-001", product: "Paint White 5L", quantity: 15, source: "Warehouse A", destination: "Warehouse B", timestamp: "2024-01-15 09:15:00", user: "Bob Johnson", status: "done" as const },
  { id: 4, type: "Stock Adjustment", ref: "ADJ-2024-001", product: "Nails 3 inch", quantity: -5, source: "Warehouse A", destination: "Warehouse A", timestamp: "2024-01-14 16:45:00", user: "Alice Brown", status: "done" as const },
  { id: 5, type: "Receipt", ref: "RCP-2024-002", product: "Wooden Planks 2x4", quantity: 100, source: "External", destination: "Main Storage", timestamp: "2024-01-14 11:00:00", user: "John Doe", status: "waiting" as const },
  { id: 6, type: "Internal Transfer", ref: "TRF-2024-002", product: "Steel Rods 6mm", quantity: 8, source: "Main Storage", destination: "Retail Store", timestamp: "2024-01-14 08:30:00", user: "Jane Smith", status: "ready" as const },
  { id: 7, type: "Delivery", ref: "DEL-2024-046", product: "Paint White 5L", quantity: 5, source: "Warehouse B", destination: "External", timestamp: "2024-01-13 15:20:00", user: "Bob Johnson", status: "done" as const },
  { id: 8, type: "Stock Adjustment", ref: "ADJ-2024-002", product: "Cement Bags 50kg", quantity: 2, source: "Main Storage", destination: "Main Storage", timestamp: "2024-01-13 10:15:00", user: "Alice Brown", status: "ready" as const },
];

// Status badge data (only labels, not styling)
export const statusLabels = {
  draft: "Draft",
  waiting: "Waiting",
  ready: "Ready",
  done: "Done",
  canceled: "Canceled",
  low: "Low Stock",
  out: "Out of Stock",
};

