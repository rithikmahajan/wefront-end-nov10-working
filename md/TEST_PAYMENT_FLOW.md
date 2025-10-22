# 🧪 Test Payment Flow - Step by Step Guide

**Use this guide to verify the payment flow is working correctly**

---

## 🎯 Prerequisites

1. ✅ Backend is running on `http://localhost:8001`
2. ✅ Frontend is running on `http://localhost:5173`
3. ✅ User is logged in (has auth token)
4. ✅ Cart has at least one item

---

## 📝 Test Steps

### Step 1: Add Items to Cart
1. Navigate to product page
2. Select size
3. Click "Add to Bag"
4. Verify item appears in cart

**Expected Console Output**:
```
✅ Item added to cart
```

**Verify**: Cart icon shows item count

---

### Step 2: Go to Checkout
1. Click cart icon
2. Click "Checkout" button
3. Verify redirect to `/address`

**Expected Console Output**:
```
✅ Cart data loaded
```

**Verify**: 
- Cart items displayed on left side
- Subtotal shown correctly

---

### Step 3: Fill Address Form
1. Enter all required fields:
   - Email
   - Phone
   - First Name
   - Last Name
   - Address
   - City
   - State
   - PIN Code
   - Country
2. Check "I agree to terms" checkbox

**Verify**: All fields have values

---

### Step 4: Place Order (CRITICAL)
1. Click "Place Order" button
2. **Open browser console** (F12 → Console tab)
3. **Open network tab** (F12 → Network tab)

**Watch for these console messages**:

```
🚀 Starting payment process...
📋 Order data: { amount: 1499, cartItemCount: 2, hasAddress: true }
📝 Step 1: Creating order in backend...
✅ Validation passed - creating order via backend API
📤 POST /api/payment/create-order
✅ Razorpay order created: { ... }
✅ Order created: { razorpay_order_id: "order_...", amount_paise: 149900, mongodb_id: "68f..." }
💳 Step 2: Opening Razorpay payment dialog...
🔑 Razorpay Configuration: { environment: "development", keyType: "TEST", ... }
```

**Expected Network Calls**:
```
POST http://localhost:8001/api/payment/create-order
Status: 200 OK
Response: {
  "success": true,
  "orderId": "order_NaXYZ123abc",
  "amount": 1499,
  "amount_paise": 149900,
  "order": {
    "_id": "68f015d74ff24e193cc402a8",
    "razorpay_order_id": "order_NaXYZ123abc",
    "payment_status": "Pending",
    ...
  }
}
```

**⚠️ IF YOU DON'T SEE THIS**:
- Check if backend is running
- Check if auth token exists in localStorage
- Check browser console for errors

---

### Step 5: Complete Payment
1. Razorpay modal should open
2. **For testing, use Razorpay test cards**:
   - Card: `4111 1111 1111 1111`
   - CVV: `123`
   - Expiry: Any future date
   - Name: Any name
3. Click "Pay" button

**Expected Console Output**:
```
✅ Payment completed by user
🔐 Step 3: Verifying payment with backend...
📤 POST /api/payment/verify-payment
✅ Backend response received: { ... }
✅ Payment verified successfully!
   MongoDB Order ID: 68f015d74ff24e193cc402a8
   Order Number: YRA123456
   Payment Status: Paid
   Shipping Status: PENDING
```

**Expected Network Calls**:
```
POST http://localhost:8001/api/payment/verify-payment
Request: {
  "razorpay_order_id": "order_NaXYZ123abc",
  "razorpay_payment_id": "pay_OxYZ456def",
  "razorpay_signature": "abc123xyz..."
}
Response: {
  "success": true,
  "message": "Payment verified successfully!",
  "orderId": "68f015d74ff24e193cc402a8",
  "order": {
    "_id": "68f015d74ff24e193cc402a8",
    "order_number": "YRA123456",
    "payment_status": "Paid",
    "order_status": "Confirmed",
    "shipping_status": "PENDING",
    "razorpay_payment_id": "pay_OxYZ456def",
    ...
  }
}
```

**⚠️ IF PAYMENT FAILS**:
- Check Razorpay key is correct (test mode)
- Check backend payment verification endpoint
- Look for signature mismatch errors

---

### Step 6: Cart Cleared
After successful payment verification:

**Expected Console Output**:
```
🗑️ Step 4: Clearing cart after successful payment...
✅ Backend cart cleared
✅ Payment process completed successfully!
```

**Expected Network Calls**:
```
DELETE http://localhost:8001/api/cart/clear
Status: 200 OK
```

---

### Step 7: Order Confirmation
1. Should redirect to `/order-confirmation`
2. Should show order details

**Verify Page Shows**:
- ✅ Order number (e.g., "YRA123456")
- ✅ Order ID
- ✅ Total amount paid
- ✅ Shipping status
- ✅ Payment ID

---

## ✅ Success Criteria

| Check | Expected Result | Pass/Fail |
|-------|----------------|-----------|
| Order created in database | MongoDB has order document | ⬜ |
| `payment_status` is "Paid" | Order.payment_status === "Paid" | ⬜ |
| `razorpay_payment_id` populated | Not null/empty | ⬜ |
| `razorpay_order_id` populated | Not null/empty | ⬜ |
| Cart cleared | Cart is empty after payment | ⬜ |
| Stock deducted | Inventory reduced | ⬜ |
| User sees order confirmation | Redirected to confirmation page | ⬜ |
| All console logs present | No errors in console | ⬜ |

---

## 🚨 Common Errors & Solutions

### Error: "Failed to create payment order"

**Console Shows**:
```
❌ Failed to create Razorpay order
❌ Error status: 404
```

**Cause**: Backend endpoint not found

**Fix**: 
1. Check backend is running
2. Verify endpoint exists: `POST /api/payment/create-order`
3. Check API base URL in `.env`

---

### Error: "Cart is empty"

**Console Shows**:
```
❌ Error: Cart is empty
```

**Cause**: No items in cart when checking out

**Fix**:
1. Go back to products page
2. Add items to cart
3. Try checkout again

---

### Error: "Authentication required"

**Console Shows**:
```
❌ Error status: 401
❌ Error: Authentication required
```

**Cause**: No auth token or invalid token

**Fix**:
1. Check localStorage for `authToken` or `token`
2. If missing, log in again
3. Try checkout again

---

### Error: "Payment verification failed"

**Console Shows**:
```
❌ Payment verification failed
❌ Error: Invalid signature
```

**Cause**: Razorpay signature mismatch

**Fix**:
1. Check backend Razorpay secret key
2. Ensure test/live keys match
3. Contact backend team

---

### Error: Razorpay modal doesn't open

**Console Shows**:
```
❌ Failed to load Razorpay SDK
```

**Cause**: Razorpay script not loaded

**Fix**:
1. Check internet connection
2. Disable ad blockers
3. Check browser console for script errors

---

## 🔍 Backend Verification

### Check Backend Logs

After successful payment, backend should log:

```
[2025-10-22 14:30:00] POST /api/payment/create-order 200 145ms
[2025-10-22 14:30:00] 🛒 CREATE ORDER REQUEST:
[2025-10-22 14:30:00]    User: 68dae3fd47054fe75c651493
[2025-10-22 14:30:00]    Cart Items: 2
[2025-10-22 14:30:00]    Total Amount: ₹1499
[2025-10-22 14:30:01] ✅ Razorpay order created: order_NaXYZ123abc
[2025-10-22 14:30:01] 📦 Order created in database: 68f015d74ff24e193cc402a8

[2025-10-22 14:30:35] POST /api/payment/verify-payment 200 423ms
[2025-10-22 14:30:35] 🔐 Payment verification started
[2025-10-22 14:30:35]    Order ID: order_NaXYZ123abc
[2025-10-22 14:30:35]    Payment ID: pay_OxYZ456def
[2025-10-22 14:30:36] ✅ Payment signature verified
[2025-10-22 14:30:36] ✅ Order status updated to Paid
[2025-10-22 14:30:36] ✅ Stock deducted for 2 items
[2025-10-22 14:30:36] 🚀 Initiating automatic Shiprocket order creation...
```

**⚠️ If these logs are MISSING**:
- Frontend is NOT calling the endpoints
- Check browser network tab
- Verify API endpoints in `apiEndpoints.js`

---

## 📊 Database Verification

### Check MongoDB Orders Collection

```javascript
// Query
db.orders.findOne({ razorpay_payment_id: "pay_OxYZ456def" })

// Expected Result
{
  "_id": ObjectId("68f015d74ff24e193cc402a8"),
  "razorpay_order_id": "order_NaXYZ123abc",
  "razorpay_payment_id": "pay_OxYZ456def",
  "razorpay_signature": "abc123xyz...",
  "payment_status": "Paid",
  "order_status": "Confirmed",
  "shipping_status": "PENDING",
  "total_price": 1499,
  "items": [
    {
      "itemId": "670ae4e3c86d46dcb7f13e6a",
      "name": "Product Name",
      "size": "M",
      "quantity": 1,
      "price": 1499
    }
  ],
  "address": {
    "firstName": "John",
    "lastName": "Doe",
    "phone": "+919876543210",
    "address": "123 Main St",
    "city": "Mumbai",
    "state": "Maharashtra",
    "pin": "400001",
    "country": "India"
  },
  "createdAt": ISODate("2025-10-22T14:30:00.000Z"),
  "updatedAt": ISODate("2025-10-22T14:30:36.000Z")
}
```

**Key Fields to Verify**:
- ✅ `payment_status` = "Paid"
- ✅ `razorpay_payment_id` is populated
- ✅ `razorpay_signature` is populated
- ✅ `items` array has products
- ✅ `address` object has delivery details
- ✅ `createdAt` timestamp exists

---

## 🎓 Understanding the Flow

### Timeline of Events

```
T+0s   User clicks "Place Order"
T+1s   POST /api/payment/create-order → Order created (status: Pending)
T+2s   Razorpay dialog opens
T+10s  User enters card details
T+15s  User clicks Pay
T+20s  Razorpay processes payment
T+21s  POST /api/payment/verify-payment → Order updated (status: Paid)
T+22s  DELETE /api/cart/clear → Cart cleared
T+23s  Redirect to /order-confirmation
T+24s  Background: Shiprocket order creation starts
```

### Data Flow

```
Frontend (Cart) 
  ↓ [orderData]
processPayment()
  ↓ [POST /api/payment/create-order]
Backend (Create Order)
  ↓ [Razorpay Order ID]
Razorpay (Payment Gateway)
  ↓ [Payment Success + Signature]
verifyPayment()
  ↓ [POST /api/payment/verify-payment]
Backend (Update Order + Create Shipment)
  ↓ [Order Details]
Frontend (Order Confirmation)
```

---

## 📸 Screenshots to Take

For documentation/debugging, capture:

1. **Browser Console** - All log messages during payment
2. **Network Tab** - Both API calls (create-order, verify-payment)
3. **Razorpay Modal** - Payment screen
4. **Order Confirmation** - Final success page
5. **Backend Logs** - Server console output
6. **Database** - MongoDB order document

---

## ✅ Final Checklist

Before marking as "working":

- [ ] Browser console shows complete flow (all steps)
- [ ] Network tab shows 200 status for both endpoints
- [ ] Backend logs show "CREATE ORDER REQUEST"
- [ ] Backend logs show "Payment verification started"
- [ ] MongoDB has order with `payment_status: "Paid"`
- [ ] Cart is cleared after payment
- [ ] User sees order confirmation page
- [ ] No errors in browser console
- [ ] No errors in backend logs

---

**Document Version**: 1.0  
**Last Updated**: October 22, 2025  
**Purpose**: Verify payment flow end-to-end
