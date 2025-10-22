# Address Email Field, Edit Functionality & Amount Fix

## 🎯 Changes Summary

### 1. ✅ Email Field Added to Saved Addresses
The email field is now displayed for all saved addresses in the UI.

**Location:** `/src/pages/Address.jsx` (Lines ~828-832)

```jsx
{address.email && (
  <p className="text-sm text-gray-600 mt-1">
    Email: {address.email}
  </p>
)}
```

### 2. ✅ Edit Button Added to Saved Addresses
Each saved address card now has an "Edit" button that populates the form with existing data.

**Location:** `/src/pages/Address.jsx` (Lines ~839-848)

```jsx
<button
  type="button"
  onClick={(e) => {
    e.stopPropagation();
    handleEditAddress(address);
  }}
  className="text-xs text-green-600 hover:text-green-800 underline"
>
  Edit
</button>
```

### 3. ✅ Edit Address Handler
The `handleEditAddress` function sets the form to edit mode.

**Location:** `/src/pages/Address.jsx` (Lines ~232-253)

```jsx
const handleEditAddress = (address) => {
  console.log('✏️ Editing address:', address);
  setEditingAddress(address);
  setShowAddNewAddress(true);
  
  setFormData(prev => ({
    ...prev,
    email: address.email || '',
    firstName: address.firstName || '',
    lastName: address.lastName || '',
    phone: address.phone || address.phoneNumber || '',
    address: address.address || '',
    apartment: address.apartment || '',
    city: address.city || '',
    state: address.state || '',
    pin: address.pin || address.pinCode || '',
    country: address.country || 'India',
    deliveryType: prev.deliveryType,
    saveToProfile: false
  }));
};
```

### 4. ✅ Save/Update Address Logic
The `handleSaveNewAddress` function now handles both creating new addresses and updating existing ones.

**Location:** `/src/pages/Address.jsx` (Lines ~323-370)

```jsx
const handleSaveNewAddress = async () => {
  // ... validation ...
  
  let savedAddress;
  if (editingAddress) {
    // UPDATE existing address
    const addressId = editingAddress._id || editingAddress.id;
    savedAddress = await updateAddress(addressId, addressData);
    alert('Address updated successfully!');
  } else {
    // CREATE new address
    savedAddress = await createAddress(addressData);
    alert('Address saved successfully!');
  }
  
  // Refresh address list
  const updatedAddresses = await getAllAddresses();
  setSavedAddresses(updatedAddresses);
  setEditingAddress(null);
  
  // ... rest of logic ...
};
```

### 5. ✅ Form Title & Button Text Update
The form now shows "Edit Address" or "Update Address" when editing.

**Location:** `/src/pages/Address.jsx` (Lines ~880-890, ~918-925)

```jsx
// Form title
<h3 className="font-medium text-black">
  {editingAddress 
    ? 'Edit Address' 
    : (savedAddresses.length === 0 ? 'Add Your First Address' : 'Add New Address')
  }
</h3>

// Button text
{editingAddress ? 'Update Address' : 'Save Address'}
```

### 6. ✅ Cancel Button Clears Edit Mode

**Location:** `/src/pages/Address.jsx` (Lines ~887-895)

```jsx
<button
  type="button"
  onClick={() => {
    setShowAddNewAddress(false);
    setEditingAddress(null); // Clear edit mode
    if (savedAddresses.length > 0) {
      handleSelectSavedAddress(savedAddresses[0]._id || savedAddresses[0].id);
    }
  }}
>
  Cancel
</button>
```

### 7. 🔧 Amount Calculation Debugging
Added enhanced logging to track the amount issue where it was showing 1 instead of actual price.

**Location:** `/src/pages/Address.jsx`

#### A. Cart Data Logging (Lines ~18-24)
```jsx
useEffect(() => {
  if (location.state?.cartItems && location.state?.subtotal !== undefined) {
    setCartItems(location.state.cartItems);
    setSubtotal(location.state.subtotal);
    
    console.log('💰 Cart data received - Subtotal:', location.state.subtotal, 'Cart Items:', location.state.cartItems);
    // ...
  }
}, [location.state, navigate]);
```

#### B. Subtotal Recalculation (Lines ~53-65)
```jsx
// Recalculate subtotal from cart items if it becomes invalid
useEffect(() => {
  if (cartItems && cartItems.length > 0 && subtotal === 0) {
    const calculatedSubtotal = cartItems.reduce((sum, item) => {
      const price = parseFloat(item.price || item.finalPrice || 0);
      const quantity = parseInt(item.quantity || 1);
      return sum + (price * quantity);
    }, 0);
    
    console.log('🔄 Recalculated subtotal:', calculatedSubtotal);
    setSubtotal(calculatedSubtotal);
  }
}, [cartItems, subtotal]);
```

#### C. Payment Amount Logging (Lines ~490-497)
```jsx
const finalAmount = subtotal - discount;

console.log('💰 Payment calculation:', {
  subtotal,
  discount,
  finalAmount,
  cartItemsCount: cartItems?.length
});
```

---

## 📋 Features Now Working

### ✅ Email Display
- Email field visible in all saved address cards
- Shows "Email: user@example.com" format
- Only displays if email exists in address data

### ✅ Edit Functionality
- Green "Edit" button on each address card
- Clicking Edit:
  1. Opens the address form
  2. Populates all fields with existing data
  3. Changes form title to "Edit Address"
  4. Changes save button to "Update Address"
- Clicking Update:
  1. Calls `updateAddress` API with addressId
  2. Shows "Address updated successfully!" alert
  3. Refreshes the address list
  4. Closes the form and selects the updated address

### 🔧 Amount Debugging
- **Console logs** to track where amount becomes 1:
  - `💰 Cart data received` - Shows incoming subtotal from Cart page
  - `🔄 Recalculated subtotal` - Shows recalculated value if subtotal was 0
  - `💰 Payment calculation` - Shows subtotal, discount, and final amount before API call

---

## 🧪 Testing Guide

### Test Email Display
1. Save an address with an email field
2. Go back to saved addresses view
3. ✅ Verify email is displayed below phone number

### Test Edit Functionality
1. Click "Edit" button on any saved address
2. ✅ Verify form opens with all existing data
3. ✅ Verify form title shows "Edit Address"
4. Change any field (e.g., apartment number)
5. Click "Update Address"
6. ✅ Verify "Address updated successfully!" alert
7. ✅ Verify address card reflects the changes
8. ✅ Verify form closes automatically

### Test Cancel During Edit
1. Click "Edit" on an address
2. Make some changes
3. Click "Cancel" button
4. ✅ Verify form closes without saving
5. ✅ Verify original address is selected

### Debug Amount Issue
1. Add items to cart (note the subtotal amount)
2. Go to checkout/address page
3. Open browser console (F12)
4. Look for these logs:
   ```
   💰 Cart data received - Subtotal: 1499 Cart Items: [...]
   ```
5. Fill in address details
6. Click "Place Order"
7. Check console for:
   ```
   💰 Payment calculation: {subtotal: 1499, discount: 0, finalAmount: 1499, ...}
   ```
8. If amount is still 1 in the error, check:
   - Is subtotal 1499 in console?
   - Is finalAmount 1499 in console?
   - Where does it become 1? (in paymentService.js or backend?)

---

## 🐛 Known Issues

### Amount = 1 Error
**Status:** Debugging in progress

**Error:**
```
POST http://localhost:8001/api/payment/create-order 500 (Internal Server Error)
{amount: 1, currency: 'INR', items: [...], ...}
```

**Investigation Steps:**
1. ✅ Added logging to track subtotal value through the flow
2. ✅ Added recalculation logic if subtotal becomes 0
3. ⏳ Need to check where `amount: 1` is coming from:
   - Is it in the frontend before sending to backend?
   - Is it in paymentService.js transformation?
   - Is it in the backend processing?

**Next Steps:**
1. Check console logs after implementing these changes
2. Trace the exact point where amount becomes 1
3. If amount is correct in Address.jsx but wrong in API call, check paymentService.js
4. If amount is wrong in API request to backend, check backend endpoint

---

## 📦 API Endpoints Used

### Address Management
- `GET /api/addresses` - Get all saved addresses
- `POST /api/addresses` - Create new address
- `PUT /api/addresses/:id` - Update existing address ✨ NEW
- `DELETE /api/addresses/:id` - Delete address
- `POST /api/addresses/:id/set-default` - Set default address

### Payment
- `POST /api/payment/create-order` - Create Razorpay order
  - Expected payload: `{amount, currency, items, addressId, deliveryAddress, orderNotes}`
  - **Issue:** Amount is 1 instead of actual total

---

## 🔍 Debugging Tips

If email doesn't show:
- Check if backend is returning email field in address data
- Look at browser console: "✅ Saved addresses fetched: [...]"
- Verify email exists in the address object

If Edit button doesn't work:
- Check browser console for errors
- Verify `updateAddress` is imported from addressService
- Check if backend PUT endpoint exists

If Amount is still 1:
- Check console logs for subtotal value
- Verify Cart page is passing correct subtotal
- Check paymentService.js payload construction
- Verify backend expects amount in rupees (not paise)

---

## ✨ What's New

1. **Email field visible** in saved addresses
2. **Edit button** on each address card  
3. **Full edit flow** with API integration
4. **Enhanced debugging** for amount calculation issue
5. **Automatic subtotal recalculation** as fallback

