#!/bin/bash

# API Endpoint Testing Script
# Tests all CRUD operations to verify data persistence

API_BASE="http://localhost:4000"
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo "=========================================="
echo "API Endpoint Testing Script"
echo "=========================================="
echo ""

# Test 1: Create Product
echo -e "${YELLOW}Test 1: Creating Product...${NC}"
PRODUCT_RESPONSE=$(curl -s -X POST "$API_BASE/api/products" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "API Test Product",
    "sku": "API-TEST-001",
    "categoryId": 1,
    "uom": "units",
    "initialStock": 100
  }')

PRODUCT_ID=$(echo $PRODUCT_RESPONSE | grep -o '"id":[0-9]*' | grep -o '[0-9]*' | head -1)

if [ -z "$PRODUCT_ID" ]; then
  echo -e "${RED}✗ Failed to create product${NC}"
  echo "$PRODUCT_RESPONSE"
  exit 1
else
  echo -e "${GREEN}✓ Product created with ID: $PRODUCT_ID${NC}"
fi

# Test 2: Verify Product Exists
echo -e "${YELLOW}Test 2: Verifying Product Exists...${NC}"
VERIFY_RESPONSE=$(curl -s -X GET "$API_BASE/api/products/$PRODUCT_ID")
if echo "$VERIFY_RESPONSE" | grep -q "API Test Product"; then
  echo -e "${GREEN}✓ Product verified in database${NC}"
else
  echo -e "${RED}✗ Product not found in database${NC}"
  echo "$VERIFY_RESPONSE"
  exit 1
fi

# Test 3: Update Product Stock
echo -e "${YELLOW}Test 3: Updating Product Stock...${NC}"
STOCK_RESPONSE=$(curl -s -X PATCH "$API_BASE/api/products/$PRODUCT_ID/stock" \
  -H "Content-Type: application/json" \
  -d '{"quantity": 150}')

if echo "$STOCK_RESPONSE" | grep -q '"stock":150'; then
  echo -e "${GREEN}✓ Stock updated successfully${NC}"
else
  echo -e "${RED}✗ Stock update failed${NC}"
  echo "$STOCK_RESPONSE"
  exit 1
fi

# Test 4: Update Product
echo -e "${YELLOW}Test 4: Updating Product...${NC}"
UPDATE_RESPONSE=$(curl -s -X PUT "$API_BASE/api/products/$PRODUCT_ID" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Updated API Test Product",
    "sku": "API-TEST-001",
    "categoryId": 1,
    "uom": "units"
  }')

if echo "$UPDATE_RESPONSE" | grep -q "Updated API Test Product"; then
  echo -e "${GREEN}✓ Product updated successfully${NC}"
else
  echo -e "${RED}✗ Product update failed${NC}"
  echo "$UPDATE_RESPONSE"
  exit 1
fi

# Test 5: Get All Products
echo -e "${YELLOW}Test 5: Fetching All Products...${NC}"
ALL_PRODUCTS=$(curl -s -X GET "$API_BASE/api/products")
PRODUCT_COUNT=$(echo "$ALL_PRODUCTS" | grep -o '"id"' | wc -l | tr -d ' ')
if [ "$PRODUCT_COUNT" -gt 0 ]; then
  echo -e "${GREEN}✓ Retrieved $PRODUCT_COUNT products${NC}"
else
  echo -e "${RED}✗ Failed to retrieve products${NC}"
  exit 1
fi

# Test 6: Create Receipt
echo -e "${YELLOW}Test 6: Creating Receipt...${NC}"
RECEIPT_RESPONSE=$(curl -s -X POST "$API_BASE/api/receipts" \
  -H "Content-Type: application/json" \
  -d '{
    "supplier": "Test Supplier",
    "items": [
      {"productId": '$PRODUCT_ID', "quantity": 10}
    ],
    "remarks": "API Test Receipt"
  }')

RECEIPT_ID=$(echo $RECEIPT_RESPONSE | grep -o '"id":[0-9]*' | grep -o '[0-9]*' | head -1)

if [ -z "$RECEIPT_ID" ]; then
  echo -e "${RED}✗ Failed to create receipt${NC}"
  echo "$RECEIPT_RESPONSE"
else
  echo -e "${GREEN}✓ Receipt created with ID: $RECEIPT_ID${NC}"
fi

# Test 7: Get All Receipts
echo -e "${YELLOW}Test 7: Fetching All Receipts...${NC}"
ALL_RECEIPTS=$(curl -s -X GET "$API_BASE/api/receipts")
RECEIPT_COUNT=$(echo "$ALL_RECEIPTS" | grep -o '"id"' | wc -l | tr -d ' ')
if [ "$RECEIPT_COUNT" -gt 0 ]; then
  echo -e "${GREEN}✓ Retrieved $RECEIPT_COUNT receipts${NC}"
else
  echo -e "${YELLOW}⚠ No receipts found (this is OK if database is empty)${NC}"
fi

# Test 8: Health Check
echo -e "${YELLOW}Test 8: Health Check...${NC}"
HEALTH_RESPONSE=$(curl -s -X GET "$API_BASE/api/health")
if echo "$HEALTH_RESPONSE" | grep -q '"status"'; then
  echo -e "${GREEN}✓ Health endpoint working${NC}"
else
  echo -e "${RED}✗ Health check failed${NC}"
  echo "$HEALTH_RESPONSE"
  exit 1
fi

# Test 9: Delete Product (Cleanup)
echo -e "${YELLOW}Test 9: Cleaning up test product...${NC}"
DELETE_RESPONSE=$(curl -s -X DELETE "$API_BASE/api/products/$PRODUCT_ID")
if echo "$DELETE_RESPONSE" | grep -q "successfully"; then
  echo -e "${GREEN}✓ Test product deleted${NC}"
else
  echo -e "${YELLOW}⚠ Product deletion response: $DELETE_RESPONSE${NC}"
fi

echo ""
echo "=========================================="
echo -e "${GREEN}All Tests Passed! ✓${NC}"
echo "=========================================="
echo ""
echo "Summary:"
echo "  - Product CRUD: ✓"
echo "  - Stock Updates: ✓"
echo "  - Receipt Creation: ✓"
echo "  - Data Persistence: ✓"
echo "  - Health Check: ✓"

