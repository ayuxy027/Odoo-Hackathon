# StockMaster - Inventory Management System

## Product Overview
StockMaster is a modern, full-stack inventory management system designed for small to medium businesses. Built with React 19 + TypeScript and Express + SQLite, it provides real-time stock tracking, product management, and inventory analytics with a clean, intuitive interface.

## Technical Stack

### Frontend
- **Framework:** React 19 with TypeScript
- **Build Tool:** Vite 7.2.4
- **Styling:** Tailwind CSS v4.1.17
- **Routing:** React Router DOM v7.0.2
- **Type Checking:** TypeScript 5.9.3

### Backend
- **Runtime:** Node.js
- **Framework:** Express.js v4.21.2
- **Database:** SQLite3 with better-sqlite3 v11.8.1
- **Dev Tools:** Nodemon for hot-reloading

### Development
- **Ports:** Frontend :5173, Backend :4000
- **Launch:** Single `./dev.sh` script
- **Auto-install:** Dependencies installed on first run

## Core Features

### 1. Product Management

**Description:** Complete CRUD system for inventory products with search and filtering capabilities.

**Functionality:**
- Create products with SKU, name, description, category, price, and cost
- Edit existing product information
- Delete products with confirmation
- Search products by name, SKU, or category
- Filter products by category
- Pagination for large product lists
- View detailed product information

**Data Model:**
```typescript
interface Product {
  id: string;
  sku: string;              // Unique product code
  name: string;
  description: string | null;
  category: string;
  price: number;
  cost: number;
  supplier: string | null;
  reorderLevel: number;     // Minimum stock alert level
  createdAt: string;
  updatedAt: string;
}
```

**API Endpoints:**
- `POST /api/products` - Create product
- `GET /api/products` - List all products (with pagination)
- `GET /api/products/:id` - Get single product
- `PUT /api/products/:id` - Update product
- `DELETE /api/products/:id` - Delete product
- `GET /api/products/search?q=<query>` - Search products

### 2. Inventory Tracking

**Description:** Real-time stock level management with transaction history and automatic alerts.

**Functionality:**
- View current stock levels for all products
- Record stock-in operations (purchases, returns)
- Record stock-out operations (sales, damages)
- Stock adjustments for corrections
- Transaction history with filters
- Low stock alerts when inventory falls below reorder level
- Stock valuation calculations

**Data Model:**
```typescript
interface Stock {
  productId: string;
  quantity: number;
  location: string;
  lastUpdated: string;
}

interface StockTransaction {
  id: string;
  productId: string;
  type: 'IN' | 'OUT' | 'ADJUSTMENT';
  quantity: number;
  previousQuantity: number;
  newQuantity: number;
  reason: string;
  reference: string | null;
  performedBy: string;
  timestamp: string;
}
```

**API Endpoints:**
- `GET /api/stock` - Get all stock levels
- `GET /api/stock/:productId` - Get stock for specific product
- `POST /api/stock/transaction` - Record stock movement
- `GET /api/stock/transactions/:productId` - Transaction history
- `GET /api/stock/low-stock` - Products below reorder level

### 3. Dashboard & Analytics

**Description:** Real-time metrics and insights for inventory management decisions.

**Functionality:**
- Total products count
- Total inventory value calculation
- Low stock alerts count
- Out of stock products count
- Recent transaction feed (last 10 activities)
- Top products by value
- Category-wise distribution

**Data Model:**
```typescript
interface DashboardMetrics {
  totalProducts: number;
  totalStockValue: number;
  lowStockCount: number;
  outOfStockCount: number;
  recentTransactions: StockTransaction[];
  topProducts: Array<{
    product: Product;
    stockLevel: number;
    value: number;
  }>;
}
```

**API Endpoints:**
- `GET /api/dashboard/metrics` - Get all statistics
- `GET /api/dashboard/recent-activity` - Last 10 transactions

### 4. Category Management

**Description:** Organize products into categories for better inventory organization.

**Functionality:**
- Create product categories
- Edit/delete categories
- View product count per category
- Category-based filtering

**Data Model:**
```typescript
interface Category {
  id: string;
  name: string;
  description: string | null;
  productCount: number;
  createdAt: string;
}
```

**API Endpoints:**
- `POST /api/categories` - Create category
- `GET /api/categories` - List all categories
- `PUT /api/categories/:id` - Update category
- `DELETE /api/categories/:id` - Delete category

## Database Schema

### Products Table
```sql
CREATE TABLE products (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  sku TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  description TEXT,
  category_id INTEGER,
  price REAL NOT NULL DEFAULT 0,
  cost REAL NOT NULL DEFAULT 0,
  supplier TEXT,
  reorder_level INTEGER NOT NULL DEFAULT 10,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (category_id) REFERENCES categories(id)
);
CREATE INDEX idx_products_sku ON products(sku);
CREATE INDEX idx_products_name ON products(name);
```

### Stock Table
```sql
CREATE TABLE stock (
  product_id INTEGER PRIMARY KEY,
  quantity INTEGER NOT NULL DEFAULT 0,
  location TEXT DEFAULT 'Main Warehouse',
  last_updated TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
);
```

### Stock Transactions Table
```sql
CREATE TABLE stock_transactions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  product_id INTEGER NOT NULL,
  type TEXT NOT NULL CHECK(type IN ('IN', 'OUT', 'ADJUSTMENT')),
  quantity INTEGER NOT NULL,
  previous_quantity INTEGER NOT NULL,
  new_quantity INTEGER NOT NULL,
  reason TEXT NOT NULL,
  reference TEXT,
  performed_by TEXT NOT NULL DEFAULT 'system',
  timestamp TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
);
CREATE INDEX idx_transactions_product ON stock_transactions(product_id);
CREATE INDEX idx_transactions_timestamp ON stock_transactions(timestamp DESC);
```

### Categories Table
```sql
CREATE TABLE categories (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT UNIQUE NOT NULL,
  description TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
```

## User Experience

### Key Workflows

**1. Adding a New Product**
1. Navigate to Products page
2. Click "Add Product" button
3. Fill form: SKU, name, category, price, cost, initial stock
4. Submit → Product created with initial stock transaction

**2. Recording Stock Movement**
1. Click "Adjust Stock" on any product
2. Select transaction type (IN/OUT/ADJUSTMENT)
3. Enter quantity and reason
4. Submit → Stock updated, transaction logged, alerts triggered if needed

**3. Dashboard Overview**
1. Land on dashboard
2. View key metrics at top
3. See recent transactions
4. Check low stock alerts
5. Click any metric for detailed view

### UI Components

**Design System:**
- **Colors:** Stone palette (900 for primary, 500 for secondary, 50 for backgrounds)
- **Typography:** Sans-serif, tracking-tight for headings
- **Spacing:** Consistent 4/8/16/24px scale
- **Shadows:** Subtle elevation for cards
- **Transitions:** Smooth 200-300ms animations

**Key Components:**
- Product cards with quick actions
- Data tables with sorting and pagination
- Modal forms for add/edit operations
- Toast notifications for feedback
- Status badges (In Stock, Low Stock, Out of Stock)
- Metric cards for dashboard

## Implementation Status

### Current State (Template)
- ✅ Application shell with routing
- ✅ Counter demo (reference implementation)
- ✅ Health monitoring system
- ✅ API architecture setup

### Phase 1 (Next Sprint)
- [ ] Database schema setup (products, stock, categories, transactions)
- [ ] Product CRUD API endpoints
- [ ] Product management UI (list, add, edit, delete)
- [ ] Category management system

### Phase 2
- [ ] Stock tracking API endpoints
- [ ] Stock transaction recording UI
- [ ] Transaction history view
- [ ] Low stock alerts

### Phase 3
- [ ] Dashboard metrics implementation
- [ ] Dashboard UI with charts
- [ ] Search and filter functionality
- [ ] Mobile responsive optimization

## Development Guidelines

### Code Patterns

**Backend Structure (Follow Counter Example):**
```javascript
// 1. Create route file: backend/routes/products.js
const express = require('express')
const { getProducts, createProduct } = require('../db/productsDb')
const router = express.Router()

router.get('/products', (req, res) => {
  const products = getProducts()
  res.json({ products })
})

// 2. Register in backend/app.js
app.use('/api', productRoutes)

// 3. Database functions in backend/db/productsDb.js
const db = require('./sqlite').db
const getStmt = db.prepare('SELECT * FROM products')
function getProducts() {
  return getStmt.all()
}
```

**Frontend Structure (Follow Counter Hook Pattern):**
```typescript
// 1. API client: frontend/src/api/products.ts
export async function fetchProducts() {
  const res = await fetch('http://localhost:4000/api/products')
  return res.json()
}

// 2. Custom hook: frontend/src/hooks/useProducts.ts
export function useProducts() {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  
  useEffect(() => {
    fetchProducts().then(data => {
      setProducts(data.products)
      setLoading(false)
    })
  }, [])
  
  return { products, loading }
}

// 3. Page component: frontend/src/pages/Products.tsx
import { useProducts } from '../hooks/useProducts'
export default function ProductsPage() {
  const { products, loading } = useProducts()
  return <div>{/* UI here */}</div>
}

// 4. Add route in frontend/src/App.tsx
<Route path="/products" element={<ProductsPage />} />
```

### Validation Rules

**Product Validation:**
- SKU: Required, unique, alphanumeric, max 50 chars
- Name: Required, min 2 chars, max 200 chars
- Price: Required, must be >= 0
- Reorder Level: Integer >= 0

**Stock Transaction Validation:**
- Quantity: Required, cannot be 0
- Type: Must be 'IN', 'OUT', or 'ADJUSTMENT'
- For 'OUT': new quantity cannot be negative

### Error Handling

**Standard Error Response:**
```typescript
{
  error: "User-friendly message",
  code: "PRODUCT_NOT_FOUND",
  timestamp: "2025-11-22T10:30:00Z"
}
```

**Common HTTP Status Codes:**
- 200: Success
- 201: Created
- 400: Bad Request (validation error)
- 404: Not Found
- 409: Conflict (duplicate SKU)
- 500: Internal Server Error

## Performance Targets

- API response: < 100ms for simple queries
- Page load: < 2 seconds
- Search: Debounced 300ms
- Pagination: 50 items per page

## Future Enhancements

### Phase 4 (Post-Hackathon)
- User authentication and roles
- Barcode scanning integration
- Export reports (CSV/PDF)
- Multi-location warehouse support
- Purchase order management
- Email notifications for low stock
- Mobile app (React Native)

## Success Metrics

### Hackathon Demo Goals
- All Phase 1-2 features functional
- Clean, professional UI
- 3-5 sample products with transactions
- Working search and filters
- Responsive mobile layout
- < 2 second load time

### Key Demo Scenarios
1. Add new product
2. Record stock transactions
3. View dashboard with live metrics
4. Search and filter products
5. Show low stock alerts

## AI Development Context

**For AI Assistants (Cursor/Claude/Copilot):**

When implementing features, follow this flow:
1. Backend: Create database schema → Add route handlers → Test endpoints
2. Frontend: Create API client → Build custom hook → Create page component → Add route
3. Maintain existing patterns from counter demo
4. Use TypeScript interfaces for all data structures
5. Keep UI consistent with stone color palette and Tailwind classes

**Project Structure Reference:**
- Routes: `backend/routes/*.js`
- Database: `backend/db/*.js`
- API Clients: `frontend/src/api/*.ts`
- Hooks: `frontend/src/hooks/*.ts`
- Pages: `frontend/src/pages/*.tsx`

## Quick Start

```bash
chmod +x ./dev.sh
./dev.sh
# Frontend: http://localhost:5173
# Backend: http://localhost:4000
```

---

**Document Version:** 1.0.0  
**Last Updated:** November 22, 2025  
**Status:** Development Ready

#### 1. **Product Management**
**User Stories:**
- As a user, I want to add new products with details (name, SKU, description, category, price)
- As a user, I want to edit existing product information
- As a user, I want to delete products from the inventory
- As a user, I want to view a paginated list of all products
- As a user, I want to search products by name, SKU, or category

**Technical Requirements:**
```typescript
// Product Interface
interface Product {
  id: string;                    // UUID or auto-increment
  sku: string;                   // Unique product code
  name: string;                  // Product name
  description: string | null;    // Optional description
  category: string;              // Product category
  price: number;                 // Decimal price
  cost: number;                  // Cost price
  supplier: string | null;       // Supplier name
  reorderLevel: number;          // Minimum stock alert level
  createdAt: string;            // ISO timestamp
  updatedAt: string;            // ISO timestamp
}
```

**API Endpoints:**
- `POST /api/products` - Create new product
- `GET /api/products` - List all products (with pagination & filters)
- `GET /api/products/:id` - Get single product details
- `PUT /api/products/:id` - Update product
- `DELETE /api/products/:id` - Delete product
- `GET /api/products/search?q=<query>` - Search products

#### 2. **Inventory Tracking**
**User Stories:**
- As a user, I want to view current stock levels for all products
- As a user, I want to add stock (stock-in operation)
- As a user, I want to remove stock (stock-out operation)
- As a user, I want to adjust stock for corrections
- As a user, I want to see stock movement history
- As a user, I want to receive alerts when stock falls below reorder level

**Technical Requirements:**
```typescript
// Stock Interface
interface Stock {
  productId: string;
  quantity: number;              // Current quantity
  location: string;              // Warehouse/shelf location
  lastUpdated: string;
}

// Stock Transaction Interface
interface StockTransaction {
  id: string;
  productId: string;
  type: 'IN' | 'OUT' | 'ADJUSTMENT';
  quantity: number;              // Positive or negative
  previousQuantity: number;
  newQuantity: number;
  reason: string;                // "Purchase", "Sale", "Damaged", etc.
  reference: string | null;      // PO number, invoice, etc.
  performedBy: string;           // User identifier
  timestamp: string;
}
```

**API Endpoints:**
- `GET /api/stock` - Get all stock levels
- `GET /api/stock/:productId` - Get stock for specific product
- `POST /api/stock/transaction` - Record stock movement
- `GET /api/stock/transactions/:productId` - Get transaction history
- `GET /api/stock/low-stock` - Get products below reorder level

#### 3. **Dashboard & Analytics**
**User Stories:**
- As a user, I want to see total inventory value at a glance
- As a user, I want to see the number of unique products
- As a user, I want to see products running low on stock
- As a user, I want to see recent stock movements
- As a user, I want to see top-selling products

**Technical Requirements:**
```typescript
// Dashboard Metrics Interface
interface DashboardMetrics {
  totalProducts: number;
  totalStockValue: number;        // Sum of (quantity × price)
  lowStockCount: number;          // Products below reorder level
  outOfStockCount: number;        // Products with 0 quantity
  recentTransactions: StockTransaction[];
  topProducts: Array<{
    product: Product;
    stockLevel: number;
    value: number;
  }>;
}
```

**API Endpoints:**
- `GET /api/dashboard/metrics` - Get all dashboard statistics
- `GET /api/dashboard/recent-activity` - Last 10 transactions

#### 4. **Categories Management**
**User Stories:**
- As a user, I want to create product categories
- As a user, I want to view all categories
- As a user, I want to edit/delete categories
- As a user, I want to see product count per category

**Technical Requirements:**
```typescript
// Category Interface
interface Category {
  id: string;
  name: string;
  description: string | null;
  productCount: number;
  createdAt: string;
}
```

**API Endpoints:**
- `POST /api/categories` - Create category
- `GET /api/categories` - List all categories
- `PUT /api/categories/:id` - Update category
- `DELETE /api/categories/:id` - Delete category

---

## 📊 Database Schema

### **SQLite Tables**

#### **products**
```sql
CREATE TABLE products (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  sku TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  description TEXT,
  category_id INTEGER,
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

#### **stock**
```sql
CREATE TABLE stock (
  product_id INTEGER PRIMARY KEY,
  quantity INTEGER NOT NULL DEFAULT 0,
  location TEXT DEFAULT 'Main Warehouse',
  last_updated TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
);

CREATE INDEX idx_stock_quantity ON stock(quantity);
```

#### **stock_transactions**
```sql
CREATE TABLE stock_transactions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  product_id INTEGER NOT NULL,
  type TEXT NOT NULL CHECK(type IN ('IN', 'OUT', 'ADJUSTMENT')),
  quantity INTEGER NOT NULL,
  previous_quantity INTEGER NOT NULL,
  new_quantity INTEGER NOT NULL,
  reason TEXT NOT NULL,
  reference TEXT,
  performed_by TEXT NOT NULL DEFAULT 'system',
  timestamp TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
);

CREATE INDEX idx_transactions_product ON stock_transactions(product_id);
CREATE INDEX idx_transactions_timestamp ON stock_transactions(timestamp DESC);
CREATE INDEX idx_transactions_type ON stock_transactions(type);
```

#### **categories**
```sql
CREATE TABLE categories (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT UNIQUE NOT NULL,
  description TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX idx_categories_name ON categories(name);
```

---

## 🎨 UI/UX Requirements

### **Design System**

#### **Color Palette**
- **Primary**: Stone 900 (`#1c1917`) - Headers, CTAs
- **Secondary**: Stone 500-600 - Body text
- **Background**: White with Stone 50 accents
- **Success**: Green 500 - Positive indicators
- **Warning**: Amber 500 - Low stock alerts
- **Error**: Red 500 - Error states
- **Info**: Blue 500 - Info messages

#### **Typography**
- **Headings**: Bold, tracking-tight
- **Body**: Base size (16px), relaxed line-height
- **Code/Monospace**: For SKU, IDs, technical info

#### **Components Needed**

1. **Product Card**
   - Product image placeholder
   - Name, SKU, Category
   - Current stock level with color coding
   - Price and cost information
   - Quick action buttons (Edit, Delete, Adjust Stock)

2. **Data Table**
   - Sortable columns
   - Pagination controls
   - Search/filter bar
   - Row selection
   - Bulk actions

3. **Forms**
   - Add/Edit Product form
   - Stock adjustment modal
   - Category management form
   - Validation with error messages
   - Loading states on submit

4. **Dashboard Widgets**
   - Metric cards (total products, value, low stock count)
   - Recent activity feed
   - Stock level charts
   - Quick action tiles

5. **Modal Dialogs**
   - Confirmation dialogs (delete actions)
   - Stock transaction form
   - Product quick view

6. **Status Indicators**
   - Stock level badges (In Stock, Low Stock, Out of Stock)
   - Transaction type badges (IN/OUT/ADJUSTMENT)
   - Loading spinners
   - Success/Error toasts

---

## 🔄 User Workflows

### **1. Adding a New Product**
1. Navigate to Products page
2. Click "Add Product" button
3. Fill in product form:
   - SKU (auto-generated or manual)
   - Product name (required)
   - Category (dropdown)
   - Description (optional)
   - Price and cost
   - Initial stock quantity
   - Reorder level
4. Click "Save Product"
5. System validates and saves to database
6. User redirected to product list with success message
7. Initial stock transaction recorded

### **2. Recording Stock Movement**
1. Navigate to product details or inventory page
2. Click "Adjust Stock" on a product
3. Modal opens with current stock displayed
4. Select transaction type (Stock In / Stock Out / Adjustment)
5. Enter quantity and reason
6. Add optional reference (PO#, Invoice#)
7. Click "Submit"
8. System updates stock level
9. Transaction logged in history
10. If stock below reorder level, alert displayed

### **3. Viewing Dashboard**
1. User lands on dashboard (home page)
2. Sees key metrics at top:
   - Total products
   - Total inventory value
   - Low stock alerts count
   - Out of stock count
3. Scrolls to see:
   - Recent transactions (last 10)
   - Low stock products list
   - Category breakdown
4. Click on any metric to navigate to detailed view

### **4. Searching Products**
1. Use search bar in header or products page
2. Enter search term (name, SKU, or category)
3. Results filter in real-time
4. Click on product to view details
5. Option to edit or adjust stock from details page

---

## 🔐 Data Validation Rules

### **Product Validation**
- `sku`: Required, unique, alphanumeric with hyphens, max 50 chars
- `name`: Required, min 2 chars, max 200 chars
- `price`: Required, must be >= 0
- `cost`: Required, must be >= 0
- `reorder_level`: Required, integer >= 0
- `category_id`: Must reference existing category

### **Stock Transaction Validation**
- `product_id`: Must reference existing product
- `quantity`: Required, integer, cannot be 0
- `type`: Must be 'IN', 'OUT', or 'ADJUSTMENT'
- `reason`: Required, min 3 chars, max 200 chars
- For 'OUT' type: new quantity cannot be negative

### **Category Validation**
- `name`: Required, unique, min 2 chars, max 100 chars

---

## 🚨 Error Handling

### **Backend Error Responses**
```typescript
interface ErrorResponse {
  error: string;              // User-friendly message
  code: string;               // Error code (e.g., "PRODUCT_NOT_FOUND")
  details?: any;              // Optional validation details
  timestamp: string;
}
```

### **Common Error Scenarios**
- **404 Not Found**: Product/Category doesn't exist
- **409 Conflict**: Duplicate SKU, category name
- **400 Bad Request**: Validation errors
- **500 Internal Server Error**: Database failures
- **503 Service Unavailable**: Database connection lost

### **Frontend Error Display**
- Toast notifications for success/error
- Inline form validation errors
- Error boundary for React component failures
- Network error recovery with retry buttons
- Loading states prevent multiple submissions

---

## 🧪 Testing Requirements

### **Backend Tests**
1. **Unit Tests** (for database functions)
   - Test CRUD operations on products
   - Test stock transaction logic
   - Test calculation functions (total value, etc.)

2. **Integration Tests** (for API endpoints)
   - Test all REST endpoints
   - Test request validation
   - Test error responses
   - Test transaction atomicity

### **Frontend Tests**
1. **Component Tests**
   - Test form submissions
   - Test data display
   - Test user interactions
   - Test loading/error states

2. **E2E Tests** (Optional for hackathon)
   - Complete user workflows
   - Cross-page navigation
   - Form submissions with API

### **Manual Testing Checklist**
- [ ] Add product with all fields
- [ ] Add product with minimum required fields
- [ ] Edit product details
- [ ] Delete product (with/without stock)
- [ ] Record stock IN transaction
- [ ] Record stock OUT transaction
- [ ] Stock adjustment
- [ ] Search products
- [ ] Filter by category
- [ ] View dashboard metrics
- [ ] Pagination works correctly
- [ ] Low stock alerts display
- [ ] Mobile responsive layout
- [ ] Browser back/forward navigation

---

## 📈 Performance Targets

### **Backend Performance**
- API response time: < 100ms for simple queries
- API response time: < 500ms for complex aggregations
- Database queries: Use indexes for all lookups
- Handle 100 concurrent requests (sufficient for hackathon demo)

### **Frontend Performance**
- Initial page load: < 2 seconds
- Route transitions: < 100ms
- Form submissions: Optimistic UI updates
- List pagination: Load 50 items per page
- Search: Debounce input (300ms delay)

### **Database Optimization**
- Use prepared statements (better-sqlite3 default)
- Create indexes on foreign keys and search columns
- Use transactions for multi-step operations
- Avoid N+1 queries (join when needed)

---

## 🔮 Future Enhancements (Post-Hackathon)

### **Phase 3: Advanced Features**
1. **User Authentication**
   - Multi-user support
   - Role-based access (Admin, Manager, Viewer)
   - Audit trail with user tracking

2. **Reporting**
   - Stock valuation reports
   - Transaction history exports (CSV/PDF)
   - Low stock notifications
   - Sales trend analysis

3. **Barcode Integration**
   - Barcode scanning for products
   - Quick stock lookup via scanner
   - Label printing

4. **Multi-Location Support**
   - Multiple warehouses
   - Inter-warehouse transfers
   - Location-based stock levels

5. **Purchase Orders**
   - Create POs for suppliers
   - Track PO status
   - Auto-update stock on PO receipt

6. **Mobile App**
   - React Native mobile version
   - Stock counting on mobile
   - Quick product lookup

7. **Notifications**
   - Email alerts for low stock
   - WebSocket real-time updates
   - Daily stock summary emails

8. **Data Migration**
   - PostgreSQL/MySQL upgrade path
   - Import from CSV/Excel
   - Backup and restore functionality

---

## 🛠️ Development Guidelines

### **Code Standards**

#### **TypeScript**
- Use strict mode
- Define interfaces for all data structures
- Avoid `any` type - use `unknown` or proper types
- Use optional chaining and nullish coalescing

#### **React**
- Use functional components with hooks
- Keep components small and focused
- Extract reusable logic into custom hooks
- Use proper TypeScript types for props
- Implement proper error boundaries

#### **API Design**
- Follow REST conventions
- Use proper HTTP methods (GET, POST, PUT, DELETE)
- Return consistent JSON structure
- Include appropriate status codes
- Use plural nouns for endpoints (/products, not /product)

#### **Database**
- Use parameterized queries (SQL injection prevention)
- Use transactions for multi-table operations
- Add indexes for performance
- Use foreign keys for referential integrity
- Handle constraint violations gracefully

### **File Naming Conventions**
- Components: PascalCase (e.g., `ProductCard.tsx`)
- Hooks: camelCase with 'use' prefix (e.g., `useProducts.ts`)
- API modules: camelCase (e.g., `productApi.ts`)
- Routes: camelCase (e.g., `products.js`)
- Database modules: camelCase (e.g., `productQueries.js`)

### **Git Workflow**
- Main branch: `master` (current)
- Feature branches: `feature/product-management`, `feature/stock-tracking`
- Commit messages: Conventional commits format
  - `feat: add product creation form`
  - `fix: resolve stock calculation bug`
  - `docs: update PRD with new requirements`
  - `refactor: extract product validation logic`

---

## 📦 Deployment Strategy

### **Development Environment**
- Use `./dev.sh` for local development
- Frontend: `http://localhost:5173`
- Backend: `http://localhost:4000`
- SQLite database: `backend/data.sqlite`

### **Production Deployment Options**

#### **Option 1: Simple VPS (DigitalOcean, Linode)**
1. Build frontend: `npm run build` in frontend/
2. Serve static files with Express or Nginx
3. Run backend with PM2 for process management
4. Use SQLite file on disk (suitable for small scale)
5. Set up reverse proxy (Nginx)
6. Configure SSL with Let's Encrypt

#### **Option 2: Vercel + Heroku**
- Frontend: Deploy to Vercel
- Backend: Deploy to Heroku with SQLite
- Note: SQLite file won't persist on Heroku (ephemeral filesystem)
- Consider migration to PostgreSQL for Heroku

#### **Option 3: Docker Deployment**
- Create Dockerfile for frontend and backend
- Use Docker Compose for local testing
- Deploy to any cloud provider (AWS, GCP, Azure)
- Mount volume for SQLite persistence

### **Environment Variables**
```env
# Backend
PORT=4000
NODE_ENV=production
DATABASE_PATH=./data.sqlite
CORS_ORIGIN=https://yourdomain.com

# Frontend (Vite)
VITE_API_BASE_URL=https://api.yourdomain.com
```

---

## 🎯 Success Metrics

### **Hackathon Demo Criteria**
1. **Functionality**: All Phase 2 core features working
2. **UI/UX**: Clean, professional interface
3. **Performance**: No lag, smooth interactions
4. **Error Handling**: Graceful error messages
5. **Code Quality**: Well-organized, readable code
6. **Documentation**: Clear README and this PRD

### **Key Demo Scenarios**
1. Show dashboard with metrics
2. Add 3-5 sample products
3. Perform stock transactions
4. Search and filter products
5. Show low stock alerts
6. Display transaction history
7. Responsive design on mobile

---

## 📚 API Context for AI Development

### **Existing Template Endpoints (Reference)**

#### **Health Check**
```
GET /api/health
Response: {
  status: "ok",
  systems: {
    api: { status: "up" },
    database: { status: "up" }
  }
}
```

#### **Counter Demo (Template)**
```
GET /api/counter
Response: { value: 0 }

POST /api/counter/increment
Response: { value: 1 }

POST /api/counter/decrement
Response: { value: -1 }

POST /api/counter/reset
Response: { value: 0 }
```

### **Required New Endpoints for StockMaster**

Follow the same pattern as counter endpoints:
- Create route files in `backend/routes/`
- Import and use in `backend/app.js`
- Create corresponding database functions in `backend/db/`
- Create API client functions in `frontend/src/api/`
- Create custom hooks in `frontend/src/hooks/`
- Create page components in `frontend/src/pages/`

---

## 🤖 AI Development Instructions

### **Context for AI Assistant (Cursor/Claude/Copilot)**

When building StockMaster features, follow this project structure:

1. **Backend First Approach**
   - Create database schema in `backend/db/sqlite.js`
   - Add route handlers in `backend/routes/`
   - Register routes in `backend/app.js`
   - Test endpoints with curl or Postman

2. **Frontend Integration**
   - Create API client functions in `frontend/src/api/`
   - Build custom hooks in `frontend/src/hooks/`
   - Create page components in `frontend/src/pages/`
   - Add routes to `frontend/src/App.tsx`
   - Style with Tailwind CSS classes (follow existing patterns)

3. **Maintain Consistency**
   - Use same error handling pattern as counter example
   - Follow same loading/saving state management
   - Keep same visual design language
   - Maintain responsive grid layouts

4. **Database Patterns**
   - Use prepared statements (like counter example)
   - Initialize tables on startup
   - Use transactions for complex operations
   - Add indexes for performance

5. **React Patterns**
   - Use functional components with hooks
   - Implement loading and error states
   - Use TypeScript interfaces for type safety
   - Follow existing component structure

---

## 📋 Implementation Checklist

### **Phase 1: Setup** ✅
- [x] Project structure initialized
- [x] Frontend and backend configured
- [x] Development script working
- [x] Counter demo functional
- [x] Health check working

### **Phase 2: Core Features** 🚧

#### **Database Schema**
- [ ] Create products table
- [ ] Create stock table
- [ ] Create stock_transactions table
- [ ] Create categories table
- [ ] Add indexes
- [ ] Add foreign key constraints

#### **Backend - Products**
- [ ] POST /api/products (create)
- [ ] GET /api/products (list with pagination)
- [ ] GET /api/products/:id (get single)
- [ ] PUT /api/products/:id (update)
- [ ] DELETE /api/products/:id (delete)
- [ ] GET /api/products/search (search)

#### **Backend - Stock**
- [ ] GET /api/stock (all stock levels)
- [ ] GET /api/stock/:productId (single product stock)
- [ ] POST /api/stock/transaction (record movement)
- [ ] GET /api/stock/transactions/:productId (history)
- [ ] GET /api/stock/low-stock (alerts)

#### **Backend - Categories**
- [ ] POST /api/categories (create)
- [ ] GET /api/categories (list)
- [ ] PUT /api/categories/:id (update)
- [ ] DELETE /api/categories/:id (delete)

#### **Backend - Dashboard**
- [ ] GET /api/dashboard/metrics (statistics)
- [ ] GET /api/dashboard/recent-activity (transactions)

#### **Frontend - Products**
- [ ] Product list page with table
- [ ] Add product form/modal
- [ ] Edit product form/modal
- [ ] Delete confirmation dialog
- [ ] Product details page
- [ ] Search and filter UI
- [ ] Pagination controls

#### **Frontend - Stock**
- [ ] Stock levels display
- [ ] Stock transaction form/modal
- [ ] Transaction history view
- [ ] Low stock alerts widget

#### **Frontend - Categories**
- [ ] Category management page
- [ ] Add/Edit category form
- [ ] Category filter dropdown

#### **Frontend - Dashboard**
- [ ] Metric cards
- [ ] Recent activity feed
- [ ] Low stock products list
- [ ] Category breakdown widget
- [ ] Replace counter demo with real dashboard

#### **Polish & Testing**
- [ ] Error handling all endpoints
- [ ] Loading states all actions
- [ ] Form validation
- [ ] Mobile responsive layouts
- [ ] Success/Error toast notifications
- [ ] Sample data seeding
- [ ] Manual testing all workflows
- [ ] Update README with new features

---

## 📞 Support & Resources

### **Project Resources**
- **Repository**: https://github.com/ayuxy027/Odoo-Hackathon
- **Branch**: master
- **Local Path**: `d:\Hackathon\Odoo\Odoo-Hackathon`

### **Technology Documentation**
- React 19: https://react.dev
- TypeScript: https://www.typescriptlang.org
- Vite: https://vite.dev
- Tailwind CSS: https://tailwindcss.com
- Express.js: https://expressjs.com
- better-sqlite3: https://github.com/WiseLibs/better-sqlite3

### **Development Tips**
- Use Chrome DevTools for debugging
- Check browser console for frontend errors
- Check terminal for backend errors
- Use VSCode's TypeScript IntelliSense
- Test API endpoints with Postman or curl
- Use SQLite DB Browser to inspect database

---

## 🏁 Conclusion

This PRD provides a comprehensive blueprint for building StockMaster, a full-stack inventory management system. The project leverages a modern, performant tech stack with React 19, TypeScript, Vite, Express, and SQLite, optimized for rapid hackathon development while maintaining production-ready code quality.

The existing template provides a solid foundation with routing, state management, API integration, and database persistence already configured. Building StockMaster involves extending this architecture with product management, inventory tracking, and analytics features.

Follow the implementation checklist, maintain the established code patterns, and leverage the detailed API specifications to ensure consistent, maintainable code. The modular structure allows for parallel development of frontend and backend features.

**Key Priorities:**
1. Complete Phase 2 core features (Products, Stock, Dashboard)
2. Ensure responsive, professional UI
3. Implement robust error handling
4. Create sample data for demo
5. Test all user workflows

Good luck with your hackathon! 🚀

---

**Document Version History**
- v1.0.0 (Nov 22, 2025) - Initial PRD creation based on StockMaster requirements and existing template analysis
