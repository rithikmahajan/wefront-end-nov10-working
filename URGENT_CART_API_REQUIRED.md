# 🚨 URGENT: Cart API Endpoints Required

## Status: ❌ BLOCKING ISSUE

**Date:** October 19, 2025  
**Priority:** HIGH  
**Impact:** Cart functionality is completely non-functional

---

## Problem

The frontend is calling cart API endpoints that **DO NOT EXIST** on the backend:

```
POST /api/cart/add    → 404 (Not Found)
GET  /api/cart        → 404 (Not Found)
PUT  /api/cart/update → 404 (Not Found)
DELETE /api/cart/remove → 404 (Not Found)
```

## Backend Response Logs

```
OPTIONS /api/cart/add 204 3.570 ms - 0
POST /api/cart/add 404 116.799 ms - 101
POST /api/cart/add 404 2.619 ms - 101
GET /api/cart 404 0.941 ms - 96
```

**Note:** Wishlist endpoints work fine (`/api/wishlist`), but cart endpoints are missing.

---

## Required API Endpoints

### 1. Get User's Cart
```
GET /api/cart
Authorization: Bearer <token>

Response:
{
  "success": true,
  "data": {
    "items": [
      {
        "_id": "cart_item_id",
        "itemId": {
          "_id": "product_id",
          "productName": "Product Name",
          "sellingPrice": 1999,
          "price": 2499,
          "images": [{ "url": "image_url" }],
          "shortDescription": "Description",
          "colors": ["Black"],
          "sizes": [{ "size": "M", "stock": 10 }]
        },
        "quantity": 1,
        "size": "M",
        "color": "Black",
        "createdAt": "2025-10-19T00:00:00.000Z"
      }
    ],
    "totalItems": 1,
    "totalPrice": 1999
  }
}
```

### 2. Add Item to Cart
```
POST /api/cart/add
Authorization: Bearer <token>
Content-Type: application/json

Request Body:
{
  "itemId": "68d5f9bacf3b7eeaf92aea98",
  "quantity": 1,
  "size": "M",
  "color": "Black" (optional)
}

Response:
{
  "success": true,
  "message": "Item added to cart",
  "data": {
    "_id": "cart_item_id",
    "itemId": "product_id",
    "quantity": 1,
    "size": "M",
    "color": "Black"
  }
}
```

### 3. Update Cart Item Quantity
```
PUT /api/cart/update/:itemId
Authorization: Bearer <token>
Content-Type: application/json

Request Body:
{
  "quantity": 2
}

Response:
{
  "success": true,
  "message": "Cart updated",
  "data": {
    "_id": "cart_item_id",
    "quantity": 2
  }
}
```

### 4. Remove Item from Cart
```
DELETE /api/cart/remove/:itemId
Authorization: Bearer <token>

Response:
{
  "success": true,
  "message": "Item removed from cart"
}
```

### 5. Clear Cart (Optional)
```
DELETE /api/cart/clear
Authorization: Bearer <token>

Response:
{
  "success": true,
  "message": "Cart cleared"
}
```

---

## Database Schema Suggestion

```javascript
const cartSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  items: [{
    itemId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Item', // or 'Product'
      required: true
    },
    quantity: {
      type: Number,
      required: true,
      min: 1,
      default: 1
    },
    size: {
      type: String,
      required: true
    },
    color: String,
    addedAt: {
      type: Date,
      default: Date.now
    }
  }],
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Create index for faster lookups
cartSchema.index({ userId: 1 });
cartSchema.index({ 'items.itemId': 1 });
```

---

## Business Logic Requirements

### Add to Cart
1. Check if user is authenticated
2. Validate product exists and is in stock
3. Check if size is available
4. If item already exists in cart (same product + size), increment quantity
5. If new item, add to cart
6. Return updated cart

### Update Quantity
1. Check if user is authenticated
2. Validate cart item belongs to user
3. Check stock availability
4. Update quantity
5. If quantity = 0, remove item
6. Return updated cart

### Remove Item
1. Check if user is authenticated
2. Validate cart item belongs to user
3. Remove item from cart
4. Return success message

### Get Cart
1. Check if user is authenticated
2. Populate product details (name, price, images, etc.)
3. Calculate total items and total price
4. Return cart data

---

## Error Handling

### Common Errors
```javascript
// Item not found
{
  "success": false,
  "message": "Product not found",
  "statusCode": 404
}

// Out of stock
{
  "success": false,
  "message": "Product is out of stock",
  "statusCode": 400
}

// Insufficient stock
{
  "success": false,
  "message": "Only 5 items available in stock",
  "statusCode": 400
}

// Invalid size
{
  "success": false,
  "message": "Selected size not available",
  "statusCode": 400
}

// Unauthorized
{
  "success": false,
  "message": "Authentication required",
  "statusCode": 401
}
```

---

## Testing Endpoints

### Test with curl:

```bash
# Get token
TOKEN="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiI2NzEzZWVhYzRlYmI3MmU5NTY5Yzc0OGQiLCJpYXQiOjE3Mjk0MDMwNTMsImV4cCI6MTczMjAyMzA1M30.lQ7sGl5cUXL1QqY6TdwYBJf-rrG-kcdgGMM5EJEhT9A"

# Add to cart
curl -X POST http://localhost:8001/api/cart/add \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"itemId":"68d5f9bacf3b7eeaf92aea98","quantity":1,"size":"M"}'

# Get cart
curl -X GET http://localhost:8001/api/cart \
  -H "Authorization: Bearer $TOKEN"

# Update quantity
curl -X PUT http://localhost:8001/api/cart/update/CART_ITEM_ID \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"quantity":2}'

# Remove item
curl -X DELETE http://localhost:8001/api/cart/remove/CART_ITEM_ID \
  -H "Authorization: Bearer $TOKEN"
```

---

## Frontend Implementation (Already Done)

The frontend is **ready and waiting** for these endpoints:

✅ `src/pages/ProductDetail.jsx` - Add to Cart & Buy Now  
✅ `src/pages/Cart.jsx` - Display cart, update quantity, remove items  
✅ `src/services/apiEndpoints.js` - API client configured  

**Frontend just needs the backend endpoints to exist!**

---

## Similar Working Endpoints (Reference)

The **Wishlist API** works perfectly and can be used as a reference:

```bash
GET  /api/wishlist     → ✅ Works (200 OK)
POST /api/wishlist/add → ✅ Works
DELETE /api/wishlist/remove/:id → ✅ Works
```

**Please implement Cart API with the same pattern as Wishlist!**

---

## Checklist for Backend Team

- [ ] Create Cart model/schema
- [ ] Implement `POST /api/cart/add`
- [ ] Implement `GET /api/cart`
- [ ] Implement `PUT /api/cart/update/:itemId`
- [ ] Implement `DELETE /api/cart/remove/:itemId`
- [ ] Add authentication middleware
- [ ] Add stock validation
- [ ] Add error handling
- [ ] Test all endpoints
- [ ] Deploy to backend server

---

## Current Workaround

**NONE** - The cart is completely non-functional until these endpoints are implemented.

## ETA Required

Please provide an estimated time for implementation so we can plan accordingly.

---

**Contact:** Frontend Team  
**File:** `URGENT_CART_API_REQUIRED.md`  
**Status:** Waiting for Backend Implementation
