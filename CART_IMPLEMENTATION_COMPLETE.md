# 🛒 Cart API Integration - Complete Setup Guide

**Date**: October 19, 2025  
**Status**: ✅ IMPLEMENTED  
**Files Created**: 
- `src/services/cartService.js` - Complete cart service with all API functions
- `src/hooks/useCart.js` - React hook for cart management
- `src/examples/CartExamples.jsx` - Example components and patterns

---

## 📦 What's Been Implemented

### ✅ Core Files Created

1. **`cartService.js`** - Complete cart API service
   - All cart operations (add, get, update, remove, clear)
   - Guest cart support with session management
   - Cart transfer functionality
   - Validation and utility functions
   - Comprehensive error handling

2. **`useCart.js`** - React hooks
   - `useCart()` - Main cart hook with all operations
   - `useCartTransfer()` - Cart transfer hook for login

3. **`CartExamples.jsx`** - Ready-to-use examples
   - Product card with add to cart
   - Full cart page implementation
   - Cart icon with badge
   - Login handler with cart transfer
   - Quick add button
   - Cart mini preview

4. **`apiEndpoints.js`** - Updated with new cart API structure

---

## 🚀 Quick Start

### 1. Import and Use in Your Components

```javascript
// Import the hook
import { useCart } from '../hooks/useCart';

// Use in component
function YourComponent() {
  const { cart, loading, totals, addToCart, updateQuantity, removeItem } = useCart();
  
  // Use cart operations
  const handleAddToCart = async () => {
    const success = await addToCart(productId, size, sku, quantity);
    if (success) {
      alert('Added to cart!');
    }
  };
  
  return (
    <div>
      <p>Cart: {totals.totalItems} items</p>
      <button onClick={handleAddToCart}>Add to Cart</button>
    </div>
  );
}
```

### 2. Add Cart Transfer to Login/Signup

```javascript
import { transferGuestCart } from '../services/cartService';

// After successful login
async function handleLogin(email, password) {
  // ... your login code ...
  
  if (loginSuccess) {
    // Store token
    localStorage.setItem('token', token);
    
    // Transfer guest cart
    await transferGuestCart();
    
    // Redirect
    window.location.href = '/';
  }
}
```

### 3. Display Cart Count in Header

```javascript
import { useCart } from '../hooks/useCart';

function Header() {
  const { itemCount } = useCart();
  
  return (
    <header>
      <a href="/cart">
        🛒 Cart ({itemCount})
      </a>
    </header>
  );
}
```

---

## 📋 Available Functions

### From `cartService.js`

```javascript
import * as cartService from '../services/cartService';

// Main operations
await cartService.addToCart(itemId, size, sku, quantity);
await cartService.getCart();
await cartService.updateCartItem(itemId, size, quantity);
await cartService.removeFromCart(itemId, size);
await cartService.clearCart();
await cartService.transferGuestCart();

// Utilities
const totals = cartService.calculateCartTotals(cartItems);
const validation = cartService.validateCartItem(product, size, quantity);
const count = cartService.getCartItemCount(cartItems);
const inCart = cartService.isItemInCart(cartItems, itemId, size);
const sessionId = cartService.getOrCreateSessionId();
```

### From `useCart` Hook

```javascript
import { useCart } from '../hooks/useCart';

const {
  cart,              // Array of cart items
  loading,           // Loading state
  error,            // Error message
  totals,           // { totalItems, subtotal, totalSavings, total }
  itemCount,        // Total item count
  addToCart,        // Function to add item
  updateQuantity,   // Function to update quantity
  removeItem,       // Function to remove item
  clearCart,        // Function to clear cart
  refreshCart,      // Function to refresh cart
  isInCart,         // Function to check if item in cart
  findItem          // Function to find cart item
} = useCart();
```

---

## 🔧 Configuration

### Environment Variables

Make sure your `.env` file has the correct API URL:

```env
# Development
VITE_API_URL=http://localhost:8001/api

# Production
VITE_API_URL=https://api.yoraa.in.net/api
```

### Current Configuration

The cart service automatically detects the environment and uses:
- **Development**: `http://localhost:8001/api/cart`
- **Production**: `https://api.yoraa.in.net/api/cart`

---

## 📝 Common Use Cases

### Use Case 1: Add Product to Cart

```javascript
import { useCart } from '../hooks/useCart';
import * as cartService from '../services/cartService';

function ProductDetail({ product }) {
  const { addToCart } = useCart();
  const [selectedSize, setSelectedSize] = useState('');
  
  const handleAddToCart = async () => {
    // Validate first
    const validation = cartService.validateCartItem(product, selectedSize, 1);
    if (!validation.valid) {
      alert(validation.error);
      return;
    }
    
    // Add to cart
    const success = await addToCart(
      product._id,
      selectedSize,
      validation.sizeData.sku,
      1
    );
    
    if (success) {
      alert('✅ Added to cart!');
    }
  };
  
  return (
    <div>
      <select value={selectedSize} onChange={(e) => setSelectedSize(e.target.value)}>
        <option value="">Select Size</option>
        {product.sizes.map(size => (
          <option key={size.sku} value={size.size}>
            {size.size} - ₹{size.salePrice}
          </option>
        ))}
      </select>
      <button onClick={handleAddToCart}>Add to Cart</button>
    </div>
  );
}
```

### Use Case 2: Display Cart Page

```javascript
import { useCart } from '../hooks/useCart';

function CartPage() {
  const { cart, totals, updateQuantity, removeItem } = useCart();
  
  if (!cart || cart.length === 0) {
    return <div>Your cart is empty</div>;
  }
  
  return (
    <div>
      <h1>Cart ({totals.totalItems} items)</h1>
      {cart.map(cartItem => {
        const item = cartItem.item;
        const sizeData = item.sizes.find(s => s.size === cartItem.size);
        const price = sizeData?.salePrice || sizeData?.regularPrice;
        
        return (
          <div key={cartItem._id}>
            <img src={item.images[0]} alt={item.itemName} />
            <h3>{item.itemName}</h3>
            <p>Size: {cartItem.size}</p>
            <p>Price: ₹{price}</p>
            
            {/* Quantity controls */}
            <button onClick={() => updateQuantity(item._id, cartItem.size, cartItem.quantity - 1)}>
              -
            </button>
            <span>{cartItem.quantity}</span>
            <button onClick={() => updateQuantity(item._id, cartItem.size, cartItem.quantity + 1)}>
              +
            </button>
            
            {/* Remove button */}
            <button onClick={() => removeItem(item._id, cartItem.size)}>
              Remove
            </button>
          </div>
        );
      })}
      
      <div>
        <p>Subtotal: ₹{totals.subtotal}</p>
        {totals.totalSavings > 0 && <p>Savings: ₹{totals.totalSavings}</p>}
        <p>Total: ₹{totals.total}</p>
        <button onClick={() => window.location.href = '/checkout'}>
          Checkout
        </button>
      </div>
    </div>
  );
}
```

### Use Case 3: Cart Icon in Header

```javascript
import { useCart } from '../hooks/useCart';

function Header() {
  const { itemCount, loading } = useCart();
  
  return (
    <header>
      <nav>
        <a href="/cart" style={{ position: 'relative' }}>
          🛒 Cart
          {itemCount > 0 && (
            <span style={{
              position: 'absolute',
              top: -5,
              right: -5,
              background: 'red',
              color: 'white',
              borderRadius: '50%',
              padding: '2px 6px',
              fontSize: '12px'
            }}>
              {itemCount}
            </span>
          )}
        </a>
      </nav>
    </header>
  );
}
```

### Use Case 4: Handle Login with Cart Transfer

```javascript
import { transferGuestCart } from '../services/cartService';

async function handleLogin(credentials) {
  try {
    // 1. Login
    const response = await fetch('http://localhost:8001/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(credentials)
    });
    
    const data = await response.json();
    
    if (!data.success) {
      throw new Error(data.message);
    }
    
    // 2. Store token
    localStorage.setItem('token', data.data.token);
    
    // 3. Transfer guest cart
    try {
      await transferGuestCart();
      console.log('✅ Cart transferred');
    } catch (err) {
      console.error('Cart transfer failed:', err);
      // Don't block login
    }
    
    // 4. Redirect
    window.location.href = '/';
    
  } catch (error) {
    alert(error.message);
  }
}
```

---

## 🧪 Testing

### Test Cart API

```javascript
import { testCartAPI } from '../services/cartService';

// Test if cart API is working
testCartAPI()
  .then(data => console.log('✅ Cart API is working:', data))
  .catch(err => console.error('❌ Cart API failed:', err));
```

### Test in Browser Console

Open browser console and run:

```javascript
// Import service
import * as cart from './src/services/cartService.js';

// Test adding to cart
await cart.addToCart('PRODUCT_ID', 'M', 'SKU-M', 1);

// Get cart
await cart.getCart();

// Update quantity
await cart.updateCartItem('PRODUCT_ID', 'M', 2);

// Remove item
await cart.removeFromCart('PRODUCT_ID', 'M');

// Clear cart
await cart.clearCart();
```

---

## 📊 API Response Structure

All responses follow this format:

```json
{
  "data": { /* response data */ },
  "message": "Success message",
  "success": true,
  "statusCode": 200
}
```

### Example Cart Response

```json
{
  "data": [
    {
      "_id": "cart_item_id",
      "user": "user_id",
      "item": {
        "_id": "product_id",
        "itemName": "Product Name",
        "itemCategory": "Category",
        "images": ["url"],
        "sizes": [
          {
            "size": "M",
            "sku": "SKU-M",
            "regularPrice": 999,
            "salePrice": 799,
            "stock": 10
          }
        ]
      },
      "size": "M",
      "sku": "SKU-M",
      "quantity": 2
    }
  ],
  "message": "Cart retrieved successfully",
  "success": true,
  "statusCode": 200
}
```

---

## ⚠️ Important Notes

### 1. Always Transfer Cart After Login

```javascript
// ✅ CORRECT
async function handleLogin() {
  // Login logic...
  localStorage.setItem('token', token);
  await transferGuestCart(); // Always call this
  window.location.href = '/';
}
```

### 2. Validate Before Adding to Cart

```javascript
// ✅ CORRECT
import { validateCartItem } from '../services/cartService';

const validation = validateCartItem(product, selectedSize, quantity);
if (!validation.valid) {
  alert(validation.error);
  return;
}
await addToCart(product._id, selectedSize, validation.sizeData.sku, quantity);
```

### 3. Handle Errors Gracefully

```javascript
// ✅ CORRECT
try {
  await addToCart(id, size, sku, qty);
  showSuccessMessage('Added to cart!');
} catch (error) {
  showErrorMessage(error.message);
}
```

### 4. Keep Cart Updated

```javascript
// ✅ CORRECT - useCart hook auto-refreshes
const { cart, addToCart } = useCart();

// After any cart operation, cart will auto-refresh
await addToCart(id, size, sku, qty);
// cart is now updated automatically
```

---

## 🎯 Next Steps

### 1. Update Your Existing Components

Find components that handle cart operations and replace them with the new service:

```javascript
// OLD (if you had something like this)
// const handleAddToCart = () => { /* old logic */ };

// NEW
import { useCart } from '../hooks/useCart';
const { addToCart } = useCart();
```

### 2. Add Cart Transfer to Auth Components

Find your login/signup components and add cart transfer:

```javascript
import { transferGuestCart } from '../services/cartService';

// Add after successful login
await transferGuestCart();
```

### 3. Update Header/Navigation

Add cart count display:

```javascript
import { useCart } from '../hooks/useCart';

function Header() {
  const { itemCount } = useCart();
  return <div>Cart ({itemCount})</div>;
}
```

### 4. Check Example Components

See `src/examples/CartExamples.jsx` for complete, copy-paste-ready implementations.

---

## 🐛 Troubleshooting

### Problem: "Authentication or sessionId required"
**Solution**: Make sure you're either logged in OR session ID is being generated for guest users. The service handles this automatically.

### Problem: Cart not updating after operations
**Solution**: Use the `useCart` hook which automatically refreshes cart after operations.

### Problem: Guest cart not transferring after login
**Solution**: Make sure to call `transferGuestCart()` after successful login.

### Problem: "Item not found" error
**Solution**: Verify the product ID, size, and SKU are correct. Use `validateCartItem()` before adding.

---

## 📞 Support

If you encounter issues:
1. Check browser console for errors
2. Verify backend is running on port 8001
3. Check API responses in Network tab
4. Review example components in `CartExamples.jsx`
5. Test with curl commands (see full documentation)

---

## ✅ Checklist

- [x] Created `cartService.js` with all API functions
- [x] Created `useCart.js` hook for React
- [x] Created `CartExamples.jsx` with usage examples
- [x] Updated `apiEndpoints.js` with new structure
- [ ] Update existing components to use new cart service
- [ ] Add cart transfer to login/signup flows
- [ ] Update header to show cart count
- [ ] Test cart operations (add, update, remove, clear)
- [ ] Test guest cart and cart transfer
- [ ] Test with real products from backend

---

**Status**: ✅ Backend API integration complete!  
**Next**: Update your components to use the new cart service.

**Happy Coding! 🚀**
