# 🔑 Razorpay Environment Setup Guide

## 📋 Overview

The payment system now automatically uses:
- **TEST key** (`rzp_test_...`) in **development** mode
- **LIVE key** (`rzp_live_...`) in **production** mode

---

## ⚙️ Configuration

### 1. Development Environment (`.env.development`)

```bash
# Development Environment
VITE_API_URL=http://localhost:8001/api
VITE_ENV=development

# Razorpay Configuration (TEST MODE)
VITE_RAZORPAY_KEY=rzp_test_YOUR_TEST_KEY_HERE

# Firebase Configuration
VITE_FIREBASE_API_KEY=AIzaSyDrzngj26Irpf7vLI8MaA_70VVaT56XmS8
VITE_FIREBASE_AUTH_DOMAIN=yoraa-android-ios.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=yoraa-android-ios
VITE_FIREBASE_STORAGE_BUCKET=yoraa-android-ios.firebasestorage.app
VITE_FIREBASE_MESSAGING_SENDER_ID=133733122921
VITE_FIREBASE_APP_ID=1:133733122921:web:2d177abff9fb94ef35b3f8
VITE_FIREBASE_MEASUREMENT_ID=G-HXS9N6W9D4
```

### 2. Production Environment (`.env.production`)

```bash
# Production Environment
VITE_API_URL=https://api.yoraa.in.net/api
VITE_ENV=production

# Razorpay Configuration (LIVE MODE)
VITE_RAZORPAY_KEY=rzp_live_VRU7ggfYLI7DWV

# Firebase Configuration
VITE_FIREBASE_API_KEY=AIzaSyDrzngj26Irpf7vLI8MaA_70VVaT56XmS8
VITE_FIREBASE_AUTH_DOMAIN=yoraa-android-ios.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=yoraa-android-ios
VITE_FIREBASE_STORAGE_BUCKET=yoraa-android-ios.firebasestorage.app
VITE_FIREBASE_MESSAGING_SENDER_ID=133733122921
VITE_FIREBASE_APP_ID=1:133733122921:web:2d177abff9fb94ef35b3f8
VITE_FIREBASE_MEASUREMENT_ID=G-HXS9N6W9D4
```

---

## 🔐 Getting Your Razorpay Keys

### Test Mode Keys (Development)

1. Go to [Razorpay Dashboard](https://dashboard.razorpay.com/)
2. Login to your account
3. Click on **Settings** → **API Keys**
4. Switch to **Test Mode** (toggle in top-left)
5. Click **Generate Test Key**
6. Copy the **Key ID** (starts with `rzp_test_`)
7. Paste it in `.env.development`:
   ```bash
   VITE_RAZORPAY_KEY=rzp_test_YOUR_KEY_HERE
   ```

### Live Mode Keys (Production)

1. Go to [Razorpay Dashboard](https://dashboard.razorpay.com/)
2. Complete KYC verification (required for live mode)
3. Switch to **Live Mode** (toggle in top-left)
4. Click on **Settings** → **API Keys**
5. Click **Generate Live Key**
6. Copy the **Key ID** (starts with `rzp_live_`)
7. Already set in `.env.production`:
   ```bash
   VITE_RAZORPAY_KEY=rzp_live_VRU7ggfYLI7DWV
   ```

---

## 🧪 Testing

### Development Testing (Test Mode)

**Important:** Backend must also be in TEST mode!

1. **Start development server:**
   ```bash
   npm run dev
   ```

2. **Environment check:**
   - Check console on page load:
   ```
   🔑 Razorpay Configuration:
     environment: 'development'
     keyType: 'TEST'
     keyPrefix: 'rzp_test_...'
   ```

3. **Test cards (Razorpay Test Mode):**
   - **Success:** `4111 1111 1111 1111`
   - **Failure:** `4111 1111 1111 1234`
   - **CVV:** Any 3 digits
   - **Expiry:** Any future date
   - **OTP:** `1234` (for UPI/netbanking in test mode)

4. **Expected behavior:**
   - Payment modal opens
   - Test cards work
   - No real money is charged
   - Orders appear in Razorpay Test Dashboard

### Production Testing (Live Mode)

**⚠️ WARNING:** Real money will be charged!

1. **Build for production:**
   ```bash
   npm run build
   npm run preview
   ```

2. **Environment check:**
   - Check console:
   ```
   🔑 Razorpay Configuration:
     environment: 'production'
     keyType: 'LIVE'
     keyPrefix: 'rzp_live_...'
   ```

3. **Use real payment methods:**
   - Real credit/debit cards
   - Real UPI accounts
   - Real netbanking

---

## 🐛 Troubleshooting

### Error: "Invalid API Key"

**Cause:** Wrong key for the environment

**Solution:**
1. Check your `.env.development` or `.env.production` file
2. Ensure key matches the mode (test/live)
3. Restart dev server: `npm run dev`

### Error: "Order not found" or "Invalid order_id"

**Cause:** Mismatch between frontend and backend modes

**Solution:**
1. Ensure backend is using the same mode (test/live)
2. Backend should create test orders in development
3. Backend should create live orders in production

### Error: "Payment failed - 500 Internal Server Error"

**Possible causes:**
1. **Live key with test order** - Use matching modes
2. **Razorpay server issues** - Check [Razorpay Status](https://status.razorpay.com/)
3. **Invalid configuration** - Verify key is correct

**Solution:**
```bash
# Clear cache and restart
rm -rf node_modules/.vite
npm run dev
```

### Environment variable not updating

**Solution:**
```bash
# Stop the server (Ctrl+C)
# Then restart
npm run dev
```

---

## 📊 Environment Detection

The code automatically detects the environment:

```javascript
// In paymentService.js
const razorpayKey = import.meta.env.VITE_RAZORPAY_KEY || 'rzp_live_VRU7ggfYLI7DWV';
const isTestMode = razorpayKey.startsWith('rzp_test_');

console.log('🔑 Razorpay Configuration:', {
  environment: import.meta.env.MODE,       // 'development' or 'production'
  keyType: isTestMode ? 'TEST' : 'LIVE',  // Detected from key prefix
  keyPrefix: razorpayKey.substring(0, 12) + '...'
});
```

---

## ✅ Checklist Before Going Live

- [ ] KYC completed on Razorpay
- [ ] Live API key generated
- [ ] `.env.production` has live key
- [ ] Backend is using live Razorpay secret
- [ ] Backend creates live orders (not test)
- [ ] Tested with small amount first
- [ ] Refund process tested
- [ ] Webhook configured (optional)
- [ ] SSL certificate installed (HTTPS)

---

## 🔄 How It Works

### Development Mode
```
User → Frontend (Test Key) → Backend (Test Mode) → Razorpay Test
                ↓
         Test Payment Modal
                ↓
         Test Cards Work
                ↓
    No Real Money Charged
```

### Production Mode
```
User → Frontend (Live Key) → Backend (Live Mode) → Razorpay Live
                ↓
         Live Payment Modal
                ↓
        Real Cards Work
                ↓
     Real Money Charged
```

---

## 📝 Key Points

1. **Never commit** `.env` files with real keys to Git
2. **Test thoroughly** in test mode before going live
3. **Match modes** - Frontend test key = Backend test secret
4. **Check console** - Verify correct key is being used
5. **Backend alignment** - Ensure backend uses matching mode

---

## 🚀 Quick Commands

```bash
# Development (Test Mode)
npm run dev

# Production Build
npm run build

# Production Preview (Local)
npm run preview

# Check environment
cat .env.development  # For dev
cat .env.production   # For prod
```

---

## 📞 Support

### Razorpay Issues
- Dashboard: https://dashboard.razorpay.com/
- Support: https://razorpay.com/support/
- Status: https://status.razorpay.com/

### Documentation
- Integration Guide: https://razorpay.com/docs/
- Test Cards: https://razorpay.com/docs/payments/payments/test-card-details/

---

**Last Updated:** October 21, 2025
**Status:** ✅ Environment-based key selection configured
