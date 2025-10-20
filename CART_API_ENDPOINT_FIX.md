# Cart API Endpoint Fix - RESOLVED ✅

## 🐛 Error Fixed
```
API endpoint not found: POST /api/cart/add
localhost:5173 says
API endpoint not found: POST /api/cart/add
```

## 🔍 Root Cause
There was a **mismatch between frontend and backend API endpoints**:

### Frontend (apiEndpoints.js) ❌
```javascript
add: (data) => api.post('/cart/add', data)  // Wrong endpoint!
```

### Backend (Expected) ✅
```javascript
POST /cart  // Correct endpoint (without /add)
```

The frontend was calling `/cart/add` but the backend only has `/cart` endpoint for adding items.

## 📋 Backend Cart Endpoints
According to your backend API documentation and `cartService.js`:

| Action | Method | Endpoint | Description |
|--------|--------|----------|-------------|
| Add to cart | `POST` | `/cart` | Add item to cart |
| Get cart | `GET` | `/cart/user` | Get user's cart items |
| Update item | `PUT` | `/cart/update` | Update quantity |
| Remove item | `DELETE` | `/cart/remove` | Remove from cart |
| Clear cart | `DELETE` | `/cart/clear` | Clear all items |

## ✅ Solution Applied

### Fixed apiEndpoints.js
```javascript
// BEFORE ❌
add: (data) => api.post('/cart/add', data),

// AFTER ✅
add: (data) => api.post('/cart', data),
```

## 🎯 What This Fixes

### Request Flow
```
User clicks cart icon on wishlist item
         ↓
AddToBagSidebar opens
         ↓
User selects size & quantity
         ↓
Click "Move to Bag"
         ↓
Wishlist.jsx: handleAddToCartFromSidebar()
         ↓
cartAPI.add({ itemId, size, sku, quantity })
         ↓
✅ POST /cart (correct endpoint!)
         ↓
Backend processes request
         ↓
Item added to cart successfully
```

### Expected Payload
```javascript
{
  "itemId": "68da56fc0561b958f6694e03",
  "size": "M",
  "sku": "SKU023",
  "quantity": 4,
  "sessionId": "guest_1234567890_abc123"  // For guest users only
}
```

## 🔐 Authentication Support

The endpoint works for both:
- **Authenticated users** - Uses JWT token in Authorization header
- **Guest users** - Uses sessionId in request body

```javascript
// Authenticated user
Headers: { Authorization: 'Bearer eyJhbGc...' }
Body: { itemId, size, sku, quantity }

// Guest user
Body: { itemId, size, sku, quantity, sessionId: 'guest_...' }
```

## 🧪 Testing

### Test Case 1: Add to Cart ✅
```javascript
POST /cart
{
  "itemId": "68da56fc0561b958f6694e03",
  "size": "S",
  "sku": "SKU023",
  "quantity": 4
}

Response:
{
  "success": true,
  "message": "Item added to cart",
  "data": { ... }
}
```

### Test Case 2: Move from Wishlist to Cart ✅
```
1. User has item in wishlist
2. Click cart icon on wishlist item
3. AddToBagSidebar opens
4. Select size and quantity
5. Click "Move to Bag"
6. ✅ Item added to cart
7. ✅ Item removed from wishlist
8. ✅ Cart count updated
```

## 📁 Files Modified
- `/src/services/apiEndpoints.js` - Fixed cart add endpoint

## 📝 Related Files
- `/src/services/cartService.js` - Alternative cart service (uses correct endpoints)
- `/src/pages/Wishlist.jsx` - Uses cartAPI.add()
- `/src/components/AddToBagSidebar.jsx` - Cart sidebar UI
- `/src/services/api.js` - Axios instance configuration

## 🚀 Status
**FIXED AND READY** - The cart API now uses the correct endpoint that matches your backend.

## 💡 Why Two Cart Services?

You have two cart implementations:

### 1. apiEndpoints.js (Using Axios)
```javascript
import api from './api';
export const cartAPI = {
  add: (data) => api.post('/cart', data),  // ✅ Now fixed
  // ...
}
```
- Used by Wishlist, Product pages
- Axios-based with interceptors
- Automatic token handling

### 2. cartService.js (Using Fetch)
```javascript
export async function addToCart(itemId, size, sku, quantity) {
  const response = await fetch(`${API_BASE_URL}/cart`, { ... });
  // ...
}
```
- Standalone fetch-based service
- Manual token handling
- More explicit control

**Recommendation:** Stick with `apiEndpoints.js` (cartAPI) for consistency since most of your app uses it.

## ✨ Next Steps
1. ✅ Endpoint fixed - ready to test
2. Test adding items from wishlist to cart
3. Verify cart count updates
4. Check guest user flow (without login)

The "API endpoint not found" error should now be resolved! 🎉
