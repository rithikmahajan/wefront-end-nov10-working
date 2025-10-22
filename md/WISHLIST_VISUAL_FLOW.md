# 🔄 Wishlist Flow - Visual Guide

## Complete User Journey

### 1️⃣ Adding Item to Wishlist

```
┌─────────────────────────┐
│  User Browsing          │
│  Products Page          │
└───────────┬─────────────┘
            │
            │ Sees product they like
            ▼
┌─────────────────────────┐
│  Clicks Heart Icon ❤️   │
│  (ProductCard/Card)     │
└───────────┬─────────────┘
            │
            │ onClick triggered
            ▼
┌─────────────────────────┐
│  handleAddToWishlist()  │
│  setIsAddingToWishlist  │
│  (true)                 │
└───────────┬─────────────┘
            │
            │ API call starts
            ▼
┌─────────────────────────────────────┐
│  wishlistAPI.add({ itemId })        │
│  POST /api/wishlist/add             │
│  Authorization: Bearer <token>      │
└───────────┬─────────────────────────┘
            │
    ┌───────┴────────┐
    │                │
    ▼                ▼
┌────────┐      ┌─────────┐
│SUCCESS │      │  ERROR  │
│  200   │      │ 401/409 │
└───┬────┘      └────┬────┘
    │                │
    │                │ Handle errors
    │                ▼
    │           ┌─────────────────┐
    │           │ Show Error Msg  │
    │           │ - Login needed  │
    │           │ - Already added │
    │           └─────────────────┘
    │
    ▼
┌─────────────────────────────────────┐
│  Backend Response:                  │
│  {                                  │
│    "data": {                        │
│      "_id": "wishlist_id",          │
│      "user": "user_id",             │
│      "itemId": "product_id",        │
│      "createdAt": "..."             │
│    }                                │
│  }                                  │
└───────────┬─────────────────────────┘
            │
            │ Create full wishlist item
            ▼
┌─────────────────────────────────────┐
│  const fullWishlistItem = {         │
│    _id: wishlistItem._id,           │
│    itemId: {                        │
│      _id: product._id,              │
│      itemName: product.name,        │
│      images: product.images,        │
│      sizes: [...],                  │
│      salePrice: product.price       │
│    },                               │
│    createdAt: "..."                 │
│  }                                  │
└───────────┬─────────────────────────┘
            │
            │ Update Redux
            ▼
┌─────────────────────────────────────┐
│  dispatch(addToWishlist(            │
│    fullWishlistItem                 │
│  ))                                 │
│                                     │
│  Redux State Updated:               │
│  wishlist.items = [                 │
│    ...existingItems,                │
│    fullWishlistItem                 │
│  ]                                  │
│  wishlist.count++                   │
└───────────┬─────────────────────────┘
            │
            │ Notify listeners
            ▼
┌─────────────────────────────────────┐
│  window.dispatchEvent(              │
│    new CustomEvent(                 │
│      'wishlistUpdated'              │
│    )                                │
│  )                                  │
└───────────┬─────────────────────────┘
            │
            │ Show feedback
            ▼
┌─────────────────────────────────────┐
│  Heart Icon Fills ❤️                │
│  alert('Added to wishlist!')        │
│  setIsAddingToWishlist(false)       │
└─────────────────────────────────────┘
```

### 2️⃣ Viewing Wishlist Page

```
┌─────────────────────────┐
│  User Navigates to      │
│  /wishlist              │
└───────────┬─────────────┘
            │
            ▼
┌─────────────────────────┐
│  Wishlist Component     │
│  Mounts                 │
└───────────┬─────────────┘
            │
            │ useEffect triggered
            ▼
┌─────────────────────────────────────┐
│  fetchWishlist() called             │
│  setLoading(true)                   │
└───────────┬─────────────────────────┘
            │
            │ API call
            ▼
┌─────────────────────────────────────┐
│  wishlistAPI.get()                  │
│  GET /api/wishlist                  │
│  Authorization: Bearer <token>      │
└───────────┬─────────────────────────┘
            │
            ▼
┌─────────────────────────────────────┐
│  Backend Response:                  │
│  {                                  │
│    "data": [                        │
│      {                              │
│        "_id": "wishlist_id",        │
│        "itemId": {   ← POPULATED!   │
│          "_id": "product_id",       │
│          "itemName": "Shoes",       │
│          "images": ["url1"],        │
│          "sizes": [{                │
│            "size": "M",             │
│            "salePrice": 799         │
│          }]                         │
│        },                           │
│        "createdAt": "..."           │
│      }                              │
│    ]                                │
│  }                                  │
└───────────┬─────────────────────────┘
            │
            │ Parse response
            ▼
┌─────────────────────────────────────┐
│  Extract items array:               │
│  - Check response.data.data         │
│  - Check response.data.items        │
│  - Check response.data.wishlist     │
│  - Check Array.isArray(data)        │
│                                     │
│  ✅ Found: response.data.data = []  │
└───────────┬─────────────────────────┘
            │
            │ IF EMPTY ARRAY:
            │ ⚠️ BACKEND NOT SAVING!
            │
            │ IF HAS ITEMS:
            ▼
┌─────────────────────────────────────┐
│  Normalize items:                   │
│  items.map(item => {                │
│    if (item.itemId) return item;    │
│    return { _id, itemId: item }     │
│  })                                 │
└───────────┬─────────────────────────┘
            │
            │ Update state
            ▼
┌─────────────────────────────────────┐
│  setLocalWishlistItems(items)       │
│  dispatch(setWishlistItems(items))  │
│  setLoading(false)                  │
└───────────┬─────────────────────────┘
            │
            │ Render
            ▼
┌─────────────────────────────────────┐
│  Map over wishlistItems:            │
│  wishlistItems.map(item => (        │
│    <Card                            │
│      key={item._id}                 │
│      item={item}                    │
│      onRemove={...}                 │
│      onMoveToCart={...}             │
│    />                               │
│  ))                                 │
└───────────┬─────────────────────────┘
            │
            │ Card component
            ▼
┌─────────────────────────────────────┐
│  Card({ item }) {                   │
│    // Extract product data          │
│    const product = item.itemId || item;│
│                                     │
│    // Get display data              │
│    const imageUrl =                 │
│      product.images?.[0];           │
│    const productName =              │
│      product.itemName;              │
│    const price =                    │
│      product.sizes[0].salePrice;    │
│                                     │
│    return (                         │
│      <div>                          │
│        <img src={imageUrl} />       │
│        <h1>{productName}</h1>       │
│        <p>₹{price}</p>              │
│      </div>                         │
│    )                                │
│  }                                  │
└─────────────────────────────────────┘
```

### 3️⃣ Auto-Refresh on Update

```
┌─────────────────────────────────────┐
│  Wishlist Page is Open              │
│  (User viewing /wishlist)           │
└───────────┬─────────────────────────┘
            │
            │ Event listener active
            │
     Meanwhile...
            │
┌───────────┴─────────────────────────┐
│  User Opens Another Tab             │
│  Browsing Products                  │
└───────────┬─────────────────────────┘
            │
            │ Clicks heart on product
            ▼
┌─────────────────────────────────────┐
│  ProductCard.handleAddToWishlist()  │
│  - API call successful              │
│  - Updates Redux                    │
│  - Dispatches event:                │
│                                     │
│    window.dispatchEvent(            │
│      new CustomEvent(               │
│        'wishlistUpdated'            │
│      )                              │
│    )                                │
└───────────┬─────────────────────────┘
            │
            │ Event bubbles globally
            ▼
┌─────────────────────────────────────┐
│  Back in Wishlist Tab:              │
│                                     │
│  useEffect(() => {                  │
│    const handleWishlistUpdate = () => { │
│      console.log('🔔 Update!')     │
│      fetchWishlist();               │
│    };                               │
│                                     │
│    window.addEventListener(         │
│      'wishlistUpdated',             │
│      handleWishlistUpdate           │
│    );                               │
│                                     │
│    return () => {                   │
│      window.removeEventListener(...)│
│    };                               │
│  }, [fetchWishlist]);               │
└───────────┬─────────────────────────┘
            │
            │ Listener fires
            ▼
┌─────────────────────────────────────┐
│  fetchWishlist() called             │
│  (same flow as initial load)        │
└───────────┬─────────────────────────┘
            │
            ▼
┌─────────────────────────────────────┐
│  GET /api/wishlist                  │
│  - Returns updated list             │
│  - Includes newly added item        │
└───────────┬─────────────────────────┘
            │
            ▼
┌─────────────────────────────────────┐
│  UI Updates Automatically           │
│  New Item Appears! ✨               │
└─────────────────────────────────────┘
```

### 4️⃣ Removing Item

```
┌─────────────────────────────────────┐
│  User on Wishlist Page              │
│  Sees item they want to remove      │
└───────────┬─────────────────────────┘
            │
            │ Clicks red heart
            ▼
┌─────────────────────────────────────┐
│  Card.handleRemove()                │
│  setIsRemoving(true)                │
└───────────┬─────────────────────────┘
            │
            │ API call
            ▼
┌─────────────────────────────────────┐
│  wishlistAPI.remove(item._id)       │
│  DELETE /api/wishlist/remove/:id    │
└───────────┬─────────────────────────┘
            │
            ▼
┌─────────────────────────────────────┐
│  Backend Deletes from Database      │
│  Returns success                    │
└───────────┬─────────────────────────┘
            │
            │ Update local state
            ▼
┌─────────────────────────────────────┐
│  setLocalWishlistItems(prev =>      │
│    prev.filter(i => i._id !== id)   │
│  )                                  │
└───────────┬─────────────────────────┘
            │
            │ Update Redux
            ▼
┌─────────────────────────────────────┐
│  dispatch(removeFromWishlist(id))   │
│                                     │
│  Redux State:                       │
│  wishlist.items = items.filter(...) │
│  wishlist.count--                   │
└───────────┬─────────────────────────┘
            │
            │ UI updates
            ▼
┌─────────────────────────────────────┐
│  Item Card Disappears               │
│  Count Updates in Header            │
│  setIsRemoving(false)               │
└─────────────────────────────────────┘
```

### 5️⃣ Moving to Cart

```
┌─────────────────────────────────────┐
│  User on Wishlist Page              │
│  Wants to purchase item             │
└───────────┬─────────────────────────┘
            │
            │ Clicks cart icon
            ▼
┌─────────────────────────────────────┐
│  Card.handleMoveToCart()            │
│  setIsMoving(true)                  │
└───────────┬─────────────────────────┘
            │
            │ API call
            ▼
┌─────────────────────────────────────┐
│  wishlistAPI.moveToCart({           │
│    itemId: item._id,                │
│    size: "M",  // selected size     │
│    quantity: 1                      │
│  })                                 │
│  POST /api/wishlist/move-to-cart    │
└───────────┬─────────────────────────┘
            │
            ▼
┌─────────────────────────────────────┐
│  Backend:                           │
│  1. Removes from wishlist           │
│  2. Adds to cart                    │
│  3. Returns success                 │
└───────────┬─────────────────────────┘
            │
            │ Update local state
            ▼
┌─────────────────────────────────────┐
│  Remove from wishlist:              │
│  setLocalWishlistItems(prev =>      │
│    prev.filter(...)                 │
│  )                                  │
│  dispatch(removeFromWishlist(id))   │
└───────────┬─────────────────────────┘
            │
            │ Update cart
            ▼
┌─────────────────────────────────────┐
│  dispatch(addToCart(item))          │
│                                     │
│  Redux State:                       │
│  cart.items = [...items, newItem]   │
│  cart.count++                       │
└───────────┬─────────────────────────┘
            │
            │ UI updates
            ▼
┌─────────────────────────────────────┐
│  Item Disappears from Wishlist      │
│  Cart Badge Count Increases         │
│  alert('Item moved to cart!')       │
│  setIsMoving(false)                 │
└─────────────────────────────────────┘
```

## 🎨 Redux State Structure

### Before Fix (Wrong ❌)
```javascript
wishlist: {
  items: [
    { id: "1", name: "Shoes", price: 799, image: "url" },
    { id: "2", name: "Shirt", price: 499, image: "url" }
  ]
}
```

### After Fix (Correct ✅)
```javascript
wishlist: {
  items: [
    {
      _id: "wishlist_item_1",
      itemId: {
        _id: "product_1",
        itemName: "Nike Shoes",
        images: ["url1", "url2"],
        sizes: [
          { size: "M", sku: "SKU-M", regularPrice: 999, salePrice: 799, stock: 15 }
        ],
        itemCategory: "Shoes",
        itemSubcategory: "Sports"
      },
      createdAt: "2025-10-19T10:30:00.000Z"
    },
    {
      _id: "wishlist_item_2",
      itemId: {
        _id: "product_2",
        itemName: "Cotton Shirt",
        images: ["url1"],
        sizes: [
          { size: "L", sku: "SKU-L", regularPrice: 599, salePrice: 499, stock: 20 }
        ]
      },
      createdAt: "2025-10-19T10:31:00.000Z"
    }
  ],
  count: 2,
  isLoading: false,
  error: null,
  lastUpdated: "2025-10-19T10:31:00.000Z"
}
```

## 🐛 Troubleshooting Flow

```
Items Not Showing?
    │
    ├─> Check Console Logs
    │   ├─> "✅ Parsed wishlist items: []"
    │   │   └─> BACKEND NOT SAVING
    │   │       └─> Use test-wishlist-quick.html
    │   │           └─> Share with backend team
    │   │
    │   ├─> "✅ Number of items: X"
    │   │   └─> Items returned but not displaying
    │   │       └─> Check "🎨 Rendering wishlist item" logs
    │   │           └─> Verify imageUrl, productName, price
    │   │
    │   └─> Network Error
    │       └─> Check API_URL in services/api.js
    │           └─> Verify token in localStorage
    │
    ├─> Check Network Tab
    │   ├─> GET /wishlist returns 401
    │   │   └─> Login expired
    │   │       └─> Login again
    │   │
    │   ├─> GET /wishlist returns 500
    │   │   └─> Backend error
    │   │       └─> Check backend logs
    │   │
    │   └─> GET /wishlist returns empty data
    │       └─> Backend not saving items
    │           └─> See URGENT_WISHLIST_BACKEND_FIX.md
    │
    └─> Check Redux State
        └─> Open Redux DevTools
            ├─> wishlist.items = []
            │   └─> Redux not updated
            │       └─> Check if setWishlistItems dispatched
            │
            └─> wishlist.items has data but UI empty
                └─> Card component issue
                    └─> Check console for render logs
```

---

**Created**: October 19, 2025  
**Visual Guide**: Complete wishlist flow from user action to database and back  
**Use This**: To understand the complete system architecture and data flow
