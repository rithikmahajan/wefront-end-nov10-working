# 🛒 Backend Issue: Guest Cart Endpoint Missing (404 Error)

## 📋 Issue Summary

**Priority**: HIGH  
**Status**: NEEDS BACKEND FIX  
**Issue Date**: October 29, 2025  
**Reported By**: Frontend Team

---

## 🔴 Problem Description

When **guest users** (not logged in) try to view their cart, the frontend receives a **404 Not Found** error because the backend endpoint `/api/cart/guest` does not exist.

### Current Behavior:
1. ✅ Guest user can **ADD items to cart** successfully (POST works)
2. ❌ Guest user **CANNOT VIEW cart** - GET endpoint returns 404
3. ❌ Cart page shows **"Your cart is empty"** even after adding items

---

## 🔍 Error Details

### Console Error:
```
📤 API Request: GET /cart/guest?sessionId=guest_1761677701519_sh4hf457e
⚠️ No token found
❌ GET http://localhost:8001/api/cart/guest?sessionId=guest_1761677701519_sh4hf457e 404 (Not Found)
⚠️ Guest cart endpoint not available - showing empty cart
```

### Frontend API Call:
```javascript
// Location: src/services/apiEndpoints.js
// Current implementation (line ~378)

export const cartAPI = {
  // ✅ This works for adding items (POST)
  add: (data) => api.post('/cart', data),
  
  // ❌ This endpoint doesn't exist on backend (GET)
  get: (sessionId) => api.get(`/cart/guest?sessionId=${sessionId}`),
  
  update: (itemId, data) => api.put(`/cart/${itemId}`, data),
  remove: (itemId) => api.delete(`/cart/${itemId}`),
};
```

### Cart Component Call:
```javascript
// Location: src/pages/Cart.jsx (line ~50)

const fetchCart = async (sessionId) => {
  try {
    const authToken = localStorage.getItem('authToken');
    
    if (!authToken && sessionId) {
      // 🔴 This call fails with 404
      const response = await cartAPI.get(sessionId);
      return response.data?.data || response.data || [];
    }
    
    // Authenticated users work fine
    const response = await cartAPI.getAll();
    return response.data?.data || response.data || [];
  } catch (error) {
    console.error('❌ Error fetching cart:', error);
    throw error;
  }
};
```

---

## ✅ Required Backend Fix

### 1. **Create GET Endpoint for Guest Cart**

**Endpoint**: `GET /api/cart/guest`  
**Query Parameter**: `sessionId` (string)  
**Authentication**: None required (guest users)

#### Expected Request:
```http
GET /api/cart/guest?sessionId=guest_1761677701519_sh4hf457e
```

#### Expected Response (200 OK):
```json
{
  "success": true,
  "data": [
    {
      "_id": "cart_item_id_123",
      "itemId": {
        "_id": "product_id_456",
        "itemName": "Faded Sand Vintage Jeans",
        "images": [
          {
            "url": "https://example.com/image.jpg",
            "altText": "Product image"
          }
        ],
        "salePrice": 7000,
        "regularPrice": 9000
      },
      "size": "M",
      "sku": "SKU12345",
      "quantity": 1,
      "sessionId": "guest_1761677701519_sh4hf457e",
      "createdAt": "2025-10-29T10:30:00.000Z"
    }
  ]
}
```

#### Expected Response (Empty Cart - 200 OK):
```json
{
  "success": true,
  "data": []
}
```

#### Error Response (400 Bad Request):
```json
{
  "success": false,
  "message": "sessionId is required"
}
```

---

### 2. **Backend Implementation Requirements**

#### Database Schema:
The guest cart items should be stored with the following structure:

```javascript
{
  itemId: ObjectId (reference to Product),
  size: String,
  sku: String,
  quantity: Number,
  sessionId: String, // Guest session identifier
  createdAt: Date,
  expiresAt: Date // Optional: Auto-delete after 7-30 days
}
```

#### Implementation Notes:
1. **Session ID**: The frontend generates a unique session ID for each guest user
   - Format: `guest_[timestamp]_[random_string]`
   - Example: `guest_1761677701519_sh4hf457e`
   - Stored in: `localStorage.getItem('cart_session_id')`

2. **Cart Persistence**: Guest cart items should be:
   - Stored in the database (same as authenticated users)
   - Associated with the `sessionId` instead of `userId`
   - Optionally expired after a certain period (7-30 days recommended)

3. **Population**: The response should populate the `itemId` field with full product details including:
   - Product name (`itemName`)
   - Images array
   - Prices (`salePrice`, `regularPrice`)
   - Available sizes
   - Stock information

---

## 🔄 Current Working Endpoints

These endpoints work correctly and can be used as reference:

### ✅ Add to Cart (POST) - Works for both authenticated and guest users
```http
POST /api/cart
Content-Type: application/json

{
  "itemId": "product_id_123",
  "size": "M",
  "sku": "SKU12345",
  "quantity": 1,
  "sessionId": "guest_1761677701519_sh4hf457e" // Only for guest users
}
```

### ✅ Get Cart for Authenticated Users (GET) - Works
```http
GET /api/cart
Authorization: Bearer [token]
```

### ✅ Update Cart Item (PUT) - Works
```http
PUT /api/cart/:itemId
Content-Type: application/json

{
  "quantity": 2
}
```

### ✅ Remove Cart Item (DELETE) - Works
```http
DELETE /api/cart/:itemId
```

---

## 🧪 Testing Requirements

After implementing the fix, please test:

### Test Case 1: Guest User - Empty Cart
```bash
curl -X GET "http://localhost:8001/api/cart/guest?sessionId=guest_test_123"
# Expected: { "success": true, "data": [] }
```

### Test Case 2: Guest User - Add Item
```bash
# Step 1: Add item
curl -X POST "http://localhost:8001/api/cart" \
  -H "Content-Type: application/json" \
  -d '{
    "itemId": "valid_product_id",
    "size": "M",
    "sku": "SKU123",
    "quantity": 1,
    "sessionId": "guest_test_123"
  }'

# Step 2: Fetch cart
curl -X GET "http://localhost:8001/api/cart/guest?sessionId=guest_test_123"
# Expected: Array with the added item
```

### Test Case 3: Multiple Items in Cart
```bash
# Add multiple items with the same sessionId
# Then fetch cart - should return all items
```

### Test Case 4: Invalid Session ID
```bash
curl -X GET "http://localhost:8001/api/cart/guest"
# Expected: 400 Bad Request with error message
```

---

## 📝 Backend Code Reference (Suggested Implementation)

### Controller Example:
```javascript
// controllers/cartController.js

exports.getGuestCart = async (req, res) => {
  try {
    const { sessionId } = req.query;
    
    if (!sessionId) {
      return res.status(400).json({
        success: false,
        message: 'sessionId is required'
      });
    }
    
    // Find all cart items for this guest session
    const cartItems = await Cart.find({ sessionId })
      .populate({
        path: 'itemId',
        select: 'itemName images salePrice regularPrice sizes stock'
      })
      .sort({ createdAt: -1 });
    
    return res.status(200).json({
      success: true,
      data: cartItems
    });
  } catch (error) {
    console.error('Error fetching guest cart:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch cart'
    });
  }
};
```

### Route Example:
```javascript
// routes/cartRoutes.js

const express = require('express');
const router = express.Router();
const cartController = require('../controllers/cartController');

// Guest cart endpoint (no authentication required)
router.get('/guest', cartController.getGuestCart);

// Other cart routes (with authentication)
router.get('/', authenticate, cartController.getCart);
router.post('/', cartController.addToCart); // Works for both
router.put('/:itemId', cartController.updateCartItem);
router.delete('/:itemId', cartController.removeCartItem);

module.exports = router;
```

---

## 🎯 Expected Outcome

After implementing this fix:

1. ✅ Guest users can add items to cart (already works)
2. ✅ Guest users can view their cart items (NEW - will work after fix)
3. ✅ Cart page displays added items for guest users
4. ✅ No more 404 errors in console
5. ✅ Seamless shopping experience for non-logged-in users

---

## 📊 Impact

### Current Impact:
- **User Experience**: CRITICAL - Guest users cannot see their cart
- **Business Impact**: HIGH - Lost sales from users who don't want to register
- **Conversion Rate**: Negatively impacted

### After Fix:
- **User Experience**: EXCELLENT - Full cart functionality for all users
- **Business Impact**: Improved conversion rates
- **Guest Checkout**: Enabled (foundation for future feature)

---

## 🔗 Related Files

### Frontend Files:
- `src/pages/Cart.jsx` - Cart page component
- `src/services/apiEndpoints.js` - API endpoint definitions
- `src/components/Card.jsx` - Product card with add to cart

### Backend Files (Need Updates):
- `controllers/cartController.js` - Add `getGuestCart` method
- `routes/cartRoutes.js` - Add GET `/guest` route
- `models/Cart.js` - Ensure schema supports `sessionId` field

---

## ✅ Acceptance Criteria

- [ ] GET `/api/cart/guest?sessionId=XXX` returns 200 (not 404)
- [ ] Response includes all cart items for that session ID
- [ ] Items are properly populated with product details
- [ ] Empty cart returns `{ success: true, data: [] }`
- [ ] Missing sessionId returns 400 error
- [ ] Frontend cart page displays items correctly
- [ ] No more 404 errors in browser console

---

## 📞 Contact

**Frontend Developer**: Rithik Mahajan  
**Issue Location**: Cart functionality for guest users  
**Frontend Ready**: Yes - waiting for backend endpoint  
**Deployment**: Can deploy immediately after backend fix

---

## 🚀 Next Steps

1. Backend team implements GET `/api/cart/guest` endpoint
2. Backend team tests the endpoint with provided test cases
3. Backend team deploys to development environment
4. Frontend team verifies the fix
5. Deploy to production

---

**Note**: The frontend code is already prepared to handle this endpoint. Once the backend endpoint is created, the issue will be automatically resolved without any frontend changes needed.
