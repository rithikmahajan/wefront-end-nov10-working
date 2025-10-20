# 🔄 Cart API Fix - Before & After Comparison

**Date:** October 20, 2025

---

## 📍 ProductDetail.jsx

### ❌ BEFORE (Broken)
```javascript
const handleAddToCart = async () => {
  if (!selectedSize) {
    alert('Please select a size');
    return;
  }

  try {
    const addData = {
      itemId: product._id,
      sizeId: selectedSize._id || selectedSize.size, // ❌ sizeId doesn't exist!
      quantity: 1,
      size: selectedSize.size,
      sku: selectedSize.sku,
    };
    
    const response = await cartAPI.add(addData);
    alert('✅ Product added to cart!');
  } catch (err) {
    console.error('❌ Error adding to cart:', err);
    alert('Failed to add to cart');
  }
};
```

### ✅ AFTER (Fixed)
```javascript
const handleAddToCart = async () => {
  if (!selectedSize) {
    alert('Please select a size');
    return;
  }

  try {
    // Get or create guest session ID
    let sessionId = localStorage.getItem('cart_session_id');
    const authToken = localStorage.getItem('authToken');
    
    if (!authToken && !sessionId) {
      sessionId = `guest_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      localStorage.setItem('cart_session_id', sessionId);
    }
    
    // ✅ FIX: Use size and sku instead of sizeId
    const addData = {
      itemId: product._id,
      size: selectedSize.size,    // ✅ Size string ("M", "L", "XL")
      sku: selectedSize.sku,      // ✅ SKU code
      quantity: 1
    };
    
    // Add sessionId for guest users
    if (!authToken && sessionId) {
      addData.sessionId = sessionId;
    }
    
    const response = await cartAPI.add(addData);
    alert('✅ Product added to cart!');
  } catch (err) {
    console.error('❌ Error adding to cart:', err);
    const errorMsg = err.response?.data?.message || 'Please try again';
    alert(`Failed to add to cart: ${errorMsg}`);
  }
};
```

**Key Changes:**
1. ❌ Removed: `sizeId: selectedSize._id`
2. ✅ Added: `size: selectedSize.size`
3. ✅ Added: `sku: selectedSize.sku`
4. ✅ Added: Guest session ID generation and handling
5. ✅ Improved: Error messages

---

## 📍 Card.jsx

### ❌ BEFORE (Broken)
```javascript
const handleAddToCart = async (e) => {
  e.stopPropagation();
  
  if (!product || !product._id) return;
  if (!product.sizes || product.sizes.length === 0) {
    alert('⚠️ Please select a size from product details page');
    return;
  }

  try {
    setIsAddingToCart(true);
    const defaultSize = product.sizes[0];
    
    await cartAPI.add({
      itemId: product._id,
      sizeId: defaultSize._id || defaultSize.size, // ❌ sizeId doesn't exist!
      quantity: 1,
      size: defaultSize.size,
      sku: defaultSize.sku,
    });
    
    alert('✅ Added to cart!');
  } catch (err) {
    console.error('❌ Error:', err);
    alert('Failed to add to cart');
  } finally {
    setIsAddingToCart(false);
  }
};
```

### ✅ AFTER (Fixed)
```javascript
const handleAddToCart = async (e) => {
  e.stopPropagation();
  
  if (!product || !product._id) return;
  if (!product.sizes || product.sizes.length === 0) {
    alert('⚠️ Please select a size from product details page');
    navigate(`/products/${product._id}`);
    return;
  }

  try {
    setIsAddingToCart(true);
    
    // Get or create guest session ID
    let sessionId = localStorage.getItem('cart_session_id');
    const authToken = localStorage.getItem('authToken');
    
    if (!authToken && !sessionId) {
      sessionId = `guest_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      localStorage.setItem('cart_session_id', sessionId);
    }
    
    const defaultSize = product.sizes[0];
    
    // ✅ FIX: Use size and sku instead of sizeId
    const addData = {
      itemId: product._id,
      size: defaultSize.size,    // ✅ Size string
      sku: defaultSize.sku,      // ✅ SKU code
      quantity: 1
    };
    
    // Add sessionId for guest users
    if (!authToken && sessionId) {
      addData.sessionId = sessionId;
    }
    
    await cartAPI.add(addData);
    alert('✅ Added to cart!');
  } catch (err) {
    console.error('❌ Error:', err);
    if (err.response?.status === 400) {
      const errorMsg = err.response?.data?.message || 'Invalid size or insufficient stock';
      alert(`⚠️ ${errorMsg}`);
    } else {
      alert('Failed to add to cart. Please try again.');
    }
  } finally {
    setIsAddingToCart(false);
  }
};
```

**Key Changes:**
1. ❌ Removed: `sizeId: defaultSize._id || defaultSize.size`
2. ✅ Added: `size: defaultSize.size`
3. ✅ Added: `sku: defaultSize.sku`
4. ✅ Added: Guest session ID generation and handling
5. ✅ Improved: Error handling with specific messages

---

## 📍 Cart.jsx - fetchCart()

### ❌ BEFORE (Partial support)
```javascript
const fetchCart = async () => {
  try {
    setLoading(true);
    
    const response = await cartAPI.get();
    
    // Extract cart items...
    const transformedItems = cartItems.map(item => {
      const productData = item.itemId || item.item || item.product || item;
      
      // ❌ Extract sizeId - doesn't exist!
      const sizeId = item.sizeId?._id || item.sizeId || item.size?._id || item.size;
      
      return {
        id: item._id || item.id,
        cartItemId: item._id || item.id,
        itemId: productData._id || productData.id,
        sizeId: sizeId, // ❌ Wrong field!
        name: productData.productName || productData.name || 'Product',
        size: typeof item.size === 'string' ? item.size : (item.size?.size || 'N/A'),
        // ...
      };
    });
    
    setItems(transformedItems);
  } catch (err) {
    console.error('❌ Error:', err);
  }
};
```

### ✅ AFTER (Full support)
```javascript
const fetchCart = async () => {
  try {
    setLoading(true);
    
    // Check if user is authenticated or guest
    const authToken = localStorage.getItem('authToken');
    const sessionId = localStorage.getItem('cart_session_id');
    
    let response;
    if (authToken) {
      // Authenticated user - use /cart/user
      response = await cartAPI.get();
    } else if (sessionId) {
      // Guest user - use /cart/guest with sessionId
      response = await cartAPI.get(sessionId);
    } else {
      // No auth and no session - empty cart
      setItems([]);
      setLoading(false);
      return;
    }
    
    // Extract cart items...
    const transformedItems = cartItems.map(item => {
      const productData = item.itemId || item.item || item.product || item;
      
      // ✅ FIX: Extract size and sku (not sizeId)
      const sizeString = typeof item.size === 'string' ? item.size : (item.size?.size || 'N/A');
      const skuCode = item.sku || productData.sku || '';
      
      return {
        id: item._id || item.id,
        cartItemId: item._id || item.id,
        itemId: productData._id || productData.id,
        size: sizeString, // ✅ Size string for display and API calls
        sku: skuCode,     // ✅ SKU code for API calls
        name: productData.productName || productData.name || 'Product',
        // ...
      };
    });
    
    setItems(transformedItems);
  } catch (err) {
    console.error('❌ Error:', err);
  }
};
```

**Key Changes:**
1. ✅ Added: Auth token check for user vs guest
2. ✅ Added: Different endpoints for user vs guest (`/cart/user` vs `/cart/guest`)
3. ❌ Removed: `sizeId` extraction
4. ✅ Added: `size` and `sku` extraction
5. ✅ Added: Empty cart handling for non-authenticated non-guest

---

## 📍 Cart.jsx - updateQuantity()

### ❌ BEFORE
```javascript
const updateQuantity = async (cartItemId, change) => {
  const item = items.find(i => i.cartItemId === cartItemId);
  const newQuantity = Math.max(1, item.quantity + change);
  
  try {
    const response = await cartAPI.update({
      itemId: item.itemId,
      sizeId: item.sizeId, // ❌ sizeId doesn't exist!
      quantity: newQuantity
    });
  } catch (err) {
    console.error('❌ Error:', err);
  }
};
```

### ✅ AFTER
```javascript
const updateQuantity = async (cartItemId, change) => {
  const item = items.find(i => i.cartItemId === cartItemId);
  const newQuantity = Math.max(1, item.quantity + change);
  
  try {
    // Get session ID for guest users
    const authToken = localStorage.getItem('authToken');
    const sessionId = localStorage.getItem('cart_session_id');
    
    // ✅ FIX: Use size and sku instead of sizeId
    const updateData = {
      itemId: item.itemId,
      size: item.size,     // ✅ Size string
      sku: item.sku,       // ✅ SKU code
      quantity: newQuantity
    };
    
    // Add sessionId for guest users
    if (!authToken && sessionId) {
      updateData.sessionId = sessionId;
    }
    
    const response = await cartAPI.update(updateData);
  } catch (err) {
    console.error('❌ Error:', err);
  }
};
```

**Key Changes:**
1. ❌ Removed: `sizeId: item.sizeId`
2. ✅ Added: `size: item.size`
3. ✅ Added: `sku: item.sku`
4. ✅ Added: Guest session ID handling

---

## 📍 Cart.jsx - removeItem()

### ❌ BEFORE
```javascript
const removeItem = async (cartItemId) => {
  const item = items.find(i => i.cartItemId === cartItemId);
  
  try {
    const response = await cartAPI.remove({
      itemId: item.itemId,
      sizeId: item.sizeId  // ❌ sizeId doesn't exist!
    });
  } catch (err) {
    console.error('❌ Error:', err);
  }
};
```

### ✅ AFTER
```javascript
const removeItem = async (cartItemId) => {
  const item = items.find(i => i.cartItemId === cartItemId);
  
  try {
    // Get session ID for guest users
    const authToken = localStorage.getItem('authToken');
    const sessionId = localStorage.getItem('cart_session_id');
    
    // ✅ FIX: Use size and sku instead of sizeId
    const removeData = {
      itemId: item.itemId,
      size: item.size,     // ✅ Size string
      sku: item.sku        // ✅ SKU code
    };
    
    // Add sessionId for guest users
    if (!authToken && sessionId) {
      removeData.sessionId = sessionId;
    }
    
    const response = await cartAPI.remove(removeData);
  } catch (err) {
    console.error('❌ Error:', err);
  }
};
```

**Key Changes:**
1. ❌ Removed: `sizeId: item.sizeId`
2. ✅ Added: `size: item.size`
3. ✅ Added: `sku: item.sku`
4. ✅ Added: Guest session ID handling

---

## 📍 apiEndpoints.js

### ❌ BEFORE
```javascript
export const cartAPI = {
  get: (sessionId = null) => {
    const url = sessionId ? `/cart/user?sessionId=${sessionId}` : '/cart/user';
    return api.get(url);
  },
  
  add: (data) => api.post('/cart/add', data),
  // Documentation unclear about sizeId vs size+sku
};
```

### ✅ AFTER
```javascript
export const cartAPI = {
  /**
   * Get user's cart
   * For authenticated users: use /cart/user
   * For guest users: use /cart/guest?sessionId=xxx
   */
  get: (sessionId = null) => {
    if (sessionId) {
      // Guest user - use /cart/guest endpoint
      return api.get(`/cart/guest?sessionId=${sessionId}`);
    }
    // Authenticated user - use /cart/user endpoint
    return api.get('/cart/user');
  },
  
  /**
   * Add item to cart
   * ✅ FIXED: Use size and sku (NOT sizeId)
   * @param {string} data.itemId - Product ID (required)
   * @param {string} data.size - Size string like "M", "L", "XL" (required)
   * @param {string} data.sku - SKU code (required)
   * @param {number} data.quantity - Quantity (required)
   * @param {string} data.sessionId - Guest session (optional)
   */
  add: (data) => api.post('/cart/add', data),
  
  // Similar updates for update() and remove()
};
```

**Key Changes:**
1. ✅ Fixed: Guest cart uses `/cart/guest` endpoint (not `/cart/user`)
2. ✅ Added: Clear documentation about size + sku (NOT sizeId)
3. ✅ Added: JSDoc comments explaining required fields

---

## 📍 auth.js

### ❌ BEFORE
```javascript
export const handleLoginResponse = (response) => {
  if (response.data?.data?.token) {
    setAuthToken(response.data.data.token);
  }
  if (response.data?.data?.user) {
    setUserData(response.data.data.user);
  }
  // No cart transfer!
};
```

### ✅ AFTER
```javascript
export const handleLoginResponse = async (response) => {
  // Store auth token and user data
  if (response.data?.data?.token) {
    setAuthToken(response.data.data.token);
  }
  if (response.data?.data?.user) {
    setUserData(response.data.data.user);
  }
  
  // ✅ NEW: Transfer guest cart to user account
  const guestSessionId = localStorage.getItem('cart_session_id');
  if (guestSessionId) {
    try {
      const { cartAPI } = await import('../services/apiEndpoints');
      await cartAPI.transfer({ sessionId: guestSessionId });
      localStorage.removeItem('cart_session_id');
      console.log('✅ Guest cart transferred successfully');
    } catch (err) {
      console.error('❌ Error transferring cart:', err);
      // Don't block login if cart transfer fails
    }
  }
};
```

**Key Changes:**
1. ✅ Made: Function async
2. ✅ Added: Cart transfer logic on login
3. ✅ Added: Guest session check
4. ✅ Added: Session cleanup after transfer
5. ✅ Added: Error handling (non-blocking)

---

## 🎯 Summary of Changes

### Fields Changed
| Old Field | New Fields | Reason |
|-----------|------------|--------|
| `sizeId` ❌ | `size` + `sku` ✅ | sizeId doesn't exist in backend schema |

### Endpoints Updated
| Operation | Old Endpoint | New Endpoint |
|-----------|-------------|--------------|
| Guest Cart | `/cart/user?sessionId=xxx` ❌ | `/cart/guest?sessionId=xxx` ✅ |
| User Cart | `/cart/user` ✅ | `/cart/user` ✅ (no change) |

### Features Added
- ✅ Guest session ID generation
- ✅ Guest cart support in all operations
- ✅ Automatic cart transfer on login
- ✅ Improved error messages
- ✅ Better validation

---

**Result:** Cart now works correctly for both guest and authenticated users! 🎉
