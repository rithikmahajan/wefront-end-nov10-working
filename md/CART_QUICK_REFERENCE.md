# Cart System - Quick Reference Guide

## 🚀 Quick Start

### Adding Items to Cart
```javascript
// Always include sizeId!
await cartAPI.add({
  itemId: product._id,           // Product ID
  sizeId: selectedSize._id,      // ⚠️ IMPORTANT: Size ID (not size string)
  quantity: 1,
  size: selectedSize.size,       // Optional: Display text
  sku: selectedSize.sku          // Optional: SKU code
});
```

### Updating Quantity
```javascript
await cartAPI.update({
  itemId: item.itemId,
  sizeId: item.sizeId,
  quantity: newQuantity
});
```

### Removing Items
```javascript
await cartAPI.remove({
  itemId: item.itemId,
  sizeId: item.sizeId
});
```

---

## ⚠️ Common Pitfalls

### ❌ DON'T DO THIS:
```javascript
// Wrong - sending size string instead of sizeId
cartAPI.add({
  itemId: product._id,
  size: "M",  // ❌ Backend won't save this!
  quantity: 1
})
```

### ✅ DO THIS:
```javascript
// Correct - sending size ObjectId
cartAPI.add({
  itemId: product._id,
  sizeId: selectedSize._id,  // ✅ Backend needs ObjectId
  size: "M",                  // Optional display text
  quantity: 1
})
```

---

## 🔍 Debugging

### Check Browser Console:
Look for these logs:
```
🛒 Fetching cart from backend...
📦 Cart items found: [...]
🔄 Transforming item: {...}
✅ Transformed cart items: [...]
```

### If cart is empty but items were added:
1. Check if `sizeId` is being sent (not just `size`)
2. Look for API errors in console
3. Verify backend response structure
4. Check transformed items have `itemId` and `sizeId`

---

## 📋 Data Structure

### Selected Size Object:
```javascript
{
  _id: "67f8a9b5...",      // This is sizeId! ⚠️
  size: "M",               // Display text
  sku: "YORAA-M-001",
  stock: 10,
  regularPrice: 2999,
  salePrice: 1999
}
```

### Cart Item (Transformed):
```javascript
{
  id: "cart_item_id",
  cartItemId: "cart_item_id",
  itemId: "product_id",      // For API calls
  sizeId: "size_object_id",  // For API calls
  name: "Product Name",
  size: "M",                 // Display text
  price: 1999,
  quantity: 2,
  image: "url",
  stock: 10
}
```

---

## ✅ Validation Checklist

Before calling cart APIs, ensure:
- [ ] `itemId` is present (product ObjectId)
- [ ] `sizeId` is present (size ObjectId, not string)
- [ ] `quantity` is a valid number > 0
- [ ] Stock is available (if applicable)
- [ ] User is authenticated (or sessionId for guests)

---

## 🎯 Error Handling Pattern

```javascript
try {
  // Store original state
  const original = [...items];
  
  // Optimistic update
  setItems(newItems);
  
  // API call
  await cartAPI.update(data);
  
  console.log('✅ Success');
} catch (err) {
  console.error('❌ Error:', err);
  
  // Rollback to original
  setItems(original);
  
  // Show user message
  alert(err.response?.data?.message || 'Operation failed');
}
```

---

## 📱 Component Integration

### In Product Detail:
```javascript
const handleAddToCart = async () => {
  await cartAPI.add({
    itemId: product._id,
    sizeId: selectedSize._id,  // ⚠️ Not selectedSize.size
    quantity: 1,
    size: selectedSize.size,
    sku: selectedSize.sku
  });
};
```

### In Cart Page:
```javascript
const updateQuantity = async (cartItemId, change) => {
  const item = items.find(i => i.cartItemId === cartItemId);
  
  await cartAPI.update({
    itemId: item.itemId,       // From transformed item
    sizeId: item.sizeId,       // From transformed item
    quantity: item.quantity + change
  });
};
```

---

## 🔧 Troubleshooting

### Problem: Items not showing in cart
**Solution**: Ensure `sizeId` (ObjectId) is sent, not `size` (string)

### Problem: Update/Remove not working
**Solution**: Verify `itemId` and `sizeId` are correctly extracted from cart items

### Problem: Stock validation not working
**Solution**: Check if stock lookup matches by both size string and sizeId

### Problem: Errors not user-friendly
**Solution**: Extract message from `err.response?.data?.message`

---

## 🎨 UI Best Practices

1. **Show item count**: `{totalItems} items in cart`
2. **Confirm deletions**: `window.confirm()` before removing
3. **Disable buttons**: While operations are in progress
4. **Show stock warnings**: "Only 3 left!" when stock < 5
5. **Optimistic updates**: Update UI immediately, API in background
6. **Rollback on error**: Revert state if API fails

---

## 🚦 Status Indicators

### Loading State:
```javascript
if (loading) {
  return <Spinner text="Loading cart..." />;
}
```

### Error State:
```javascript
if (error) {
  return <ErrorMessage error={error} retry={fetchCart} />;
}
```

### Empty State:
```javascript
if (items.length === 0) {
  return <EmptyCart />;
}
```

---

## 📊 Performance Tips

1. Use React.memo() for cart items
2. Optimize re-renders with proper keys
3. Use optimistic updates for better UX
4. Batch multiple updates if possible
5. Cache images with proper error handling

---

## 🔐 Security Notes

- Never trust client-side stock validation alone
- Backend must validate all quantities
- Use sessionId for guest carts
- Transfer guest cart on login
- Validate itemId and sizeId exist in database

---

## 📞 Need Help?

Check these files:
- `/src/pages/Cart.jsx` - Main cart implementation
- `/src/services/apiEndpoints.js` - API definitions
- `/ALL_CART_ISSUES_FIXED.md` - Detailed fix documentation

---

**Last Updated**: October 20, 2025  
**Version**: 2.0 - Production Ready
