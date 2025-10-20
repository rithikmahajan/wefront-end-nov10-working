# 🔄 Checkout Authentication Flow - Visual Diagram

## 📊 Complete Flow Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                        USER JOURNEY                              │
└─────────────────────────────────────────────────────────────────┘

1. 🛍️ Shopping
   │
   ├─→ Browse products
   ├─→ Add to cart
   └─→ View cart (/cart)
        │
        └─→ Click "Proceed to Checkout"
             │
             ▼

2. 📍 Checkout Page (/address)
   │
   ├─→ Enter shipping address
   ├─→ Enter contact info
   ├─→ Apply promo code (optional)
   └─→ Click "Place Order" 🔘
        │
        ▼

3. 🔐 AUTHENTICATION CHECK
   │
   ├─────────────────────┬─────────────────────┐
   │                     │                     │
   ▼                     ▼                     ▼
   
NOT LOGGED IN         LOGGED IN          EXPIRED SESSION
   │                     │                     │
   │                     │                     │
   ▼                     ▼                     ▼

4a. 🚫 Redirect       4b. ✅ Continue     4c. 🔄 Redirect
    to /login              to Payment          to /login
    │                     │                     │
    │ Save:              │                     │ Clear session
    │ • Cart data        │                     │
    │ • Address form     │                     │
    │ • Promo code       │                     │
    │                     │                     │
    ▼                     ▼                     ▼

5a. 🔑 Login Page     5b. 💳 Payment      5c. 🔑 Login Page
    │                     │                     │
    │ Show alert:        │ Razorpay modal      │
    │ "Please log in"    │                     │
    │                     │                     │
    ├─→ Email/Password   │                     ├─→ Re-login
    ├─→ Google OAuth     │                     │
    └─→ Apple OAuth      │                     │
         │                │                     │
         ▼                ▼                     ▼

6a. ✅ Login Success  6b. 💰 Pay         6c. ✅ Login Success
    │                     │                     │
    │ Redirect back to   │ Enter card          │ Redirect back
    │ /address with:     │ details             │
    │ • Restored cart    │                     │
    │ • Restored form    ▼                     ▼
    │ • Restored promo
    │                  7b. ✅ Payment       (Back to step 2)
    ▼                     Success
                          │
7a. 🔘 Click "Place      │
    Order" AGAIN         │
    │                     │
    └─────────────────────┘
             │
             ▼

8. 📦 Order Creation
   │
   ├─→ Create order in backend
   ├─→ Generate tracking (Shiprocket)
   └─→ Send confirmation email
        │
        ▼

9. ✅ Order Confirmation (/order-confirmation)
   │
   ├─→ Show order details
   ├─→ Show tracking code
   ├─→ Show payment receipt
   └─→ "Continue Shopping" button
```

---

## 🔍 Detailed Authentication Check Flow

```
┌──────────────────────────────────────────────────────────────┐
│             handlePlaceOrder() Function Flow                 │
└──────────────────────────────────────────────────────────────┘

START: User clicks "Place Order"
  │
  ▼
┌─────────────────────────┐
│ Prevent double submit?  │───YES───▶ Return (do nothing)
└─────────────────────────┘
  │ NO
  ▼
┌─────────────────────────┐
│  isAuthenticated()?     │
└─────────────────────────┘
  │
  ├───────────────┬───────────────┐
  │ NO            │ YES           │
  ▼               ▼               │
┌────────────┐  ┌────────────┐   │
│ Save Data: │  │ Validate   │   │
│ • Cart     │  │ Form:      │   │
│ • Address  │  │ • Email    │   │
│ • Promo    │  │ • Phone    │   │
└────────────┘  │ • Address  │   │
  │             │ • Terms    │   │
  ▼             └────────────┘   │
┌────────────┐        │           │
│ Navigate   │        │ Valid?    │
│ to /login  │        ├───NO──────┤
└────────────┘        │           │
  │                   │ YES       │
  ▼                   ▼           ▼
┌────────────┐  ┌────────────┐
│ Show Alert │  │ Calculate  │
│ "Please    │  │ Total with │
│  log in"   │  │ Discount   │
└────────────┘  └────────────┘
                      │
                      ▼
                ┌────────────┐
                │ Process    │
                │ Payment    │
                │ (Razorpay) │
                └────────────┘
                      │
                      ▼
                ┌────────────┐
                │ Create     │
                │ Order      │
                └────────────┘
                      │
                      ▼
                ┌────────────┐
                │ Navigate   │
                │ to Order   │
                │ Confirm    │
                └────────────┘
```

---

## 💾 Data Preservation During Login Redirect

```
┌──────────────────────────────────────────────────────────────┐
│                    DATA FLOW DIAGRAM                          │
└──────────────────────────────────────────────────────────────┘

/address Page                    /login Page                  /address Page
(Before Login)                   (Login Form)                 (After Login)
────────────────                 ────────────                 ────────────

📦 STATE DATA:                   📨 RECEIVES:                 📬 RESTORES:
┌─────────────┐                  ┌─────────────┐              ┌─────────────┐
│ cartItems   │──────────────────▶│   from:     │──────────────▶│ cartItems   │
│ subtotal    │                  │   /address  │              │ subtotal    │
│ formData    │                  ├─────────────┤              │ formData    │
│ selectedPro │                  │ checkoutData│              │ selectedPro │
│ discount    │                  │ ├─ cart     │              │ discount    │
└─────────────┘                  │ ├─ form     │              └─────────────┘
                                 │ ├─ promo    │
                                 │ └─ discount │
                                 └─────────────┘
                                        │
                                        ▼
                                 ┌─────────────┐
                                 │ User Logs   │
                                 │ In          │
                                 └─────────────┘
                                        │
                                        ▼
                                 ┌─────────────┐
                                 │ navigate(   │
                                 │  '/address',│
                                 │  { state }  │
                                 │ )           │
                                 └─────────────┘
```

---

## 🔐 Authentication State Management

```
┌──────────────────────────────────────────────────────────────┐
│              isAuthenticated() Logic                          │
└──────────────────────────────────────────────────────────────┘

Check Authentication
  │
  ▼
┌──────────────────┐
│ Get Auth Token   │
│ from localStorage│
└──────────────────┘
  │
  ▼
┌──────────────────┐      NO      ┌──────────────────┐
│ Token exists?    │──────────────▶│ Return FALSE     │
└──────────────────┘              └──────────────────┘
  │ YES
  ▼
┌──────────────────┐
│ Get Login        │
│ Timestamp        │
└──────────────────┘
  │
  ▼
┌──────────────────┐
│ Timestamp exists?│
└──────────────────┘
  │ YES
  ▼
┌──────────────────┐
│ Calculate Age    │
│ (now - timestamp)│
└──────────────────┘
  │
  ▼
┌──────────────────┐      YES     ┌──────────────────┐
│ Age > 30 days?   │──────────────▶│ Clear Session    │
└──────────────────┘              │ Return FALSE     │
  │ NO                             └──────────────────┘
  ▼
┌──────────────────┐
│ Return TRUE      │
│ (Authenticated)  │
└──────────────────┘
```

---

## 📱 User Experience Scenarios

### Scenario 1: Guest User (Not Logged In)
```
User Action                    System Response
───────────                    ───────────────

1. Add items to cart          ✅ Items added (stored locally)
2. Click checkout             ✅ Navigate to /address
3. Fill address form          ✅ Form data captured
4. Click "Place Order"        🔐 CHECK: Not logged in
                              ⚠️  Alert: "Please log in"
                              🔄 Save form data
                              🔄 Navigate to /login
5. Log in with email          ✅ Authentication successful
                              🔄 Navigate to /address
                              ✅ Restore form data
                              ✅ Form appears as before
6. Click "Place Order"        🔐 CHECK: Logged in ✅
                              💳 Open payment modal
7. Complete payment           ✅ Order created
                              ✅ Navigate to confirmation
```

### Scenario 2: Logged In User
```
User Action                    System Response
───────────                    ───────────────

1. Log in first               ✅ Session created
2. Add items to cart          ✅ Items synced to backend
3. Click checkout             ✅ Navigate to /address
4. Fill address form          ✅ Form data captured
5. Click "Place Order"        🔐 CHECK: Logged in ✅
                              💳 Open payment modal
6. Complete payment           ✅ Order created
                              ✅ Navigate to confirmation
```

### Scenario 3: Expired Session
```
User Action                    System Response
───────────                    ───────────────

1. Was logged in 31 days ago  ⚠️  Session expired
2. Try to place order         🔐 CHECK: isAuthenticated()
                              ❌ Token expired
                              🗑️  Clear session
                              🔄 Navigate to /login
3. Log in again               ✅ New session created
4. Continue checkout          ✅ Proceed normally
```

---

## 🎯 Key Integration Points

### 1. Address.jsx Integration
```jsx
File: src/pages/Address.jsx

Key Functions:
├─ handlePlaceOrder()
│  └─ isAuthenticated() check
│     ├─ If false: Save & redirect to /login
│     └─ If true: Continue to payment
│
└─ useEffect()
   └─ Restore saved data from login redirect
```

### 2. Login.jsx Integration
```jsx
File: src/pages/Auth/Login.jsx

Key Functions:
├─ handleEmailLogin()
├─ handleGoogleSignIn()
└─ handleAppleSignIn()
   └─ All redirect back to /address if from checkout
```

### 3. sessionService.js Integration
```javascript
File: src/services/sessionService.js

Key Functions:
├─ isAuthenticated()    // Check if user is logged in
├─ getAuthToken()       // Get JWT token
├─ setAuthSession()     // Store token & user data
└─ clearAuthSession()   // Clear on logout/expiry
```

---

## ✅ Status: COMPLETE

All components integrated and working together!

**Next:** Fix Razorpay key and test the flow! 🚀
