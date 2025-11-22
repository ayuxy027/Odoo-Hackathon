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

