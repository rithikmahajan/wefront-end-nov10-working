# ⚡ Quick Setup - Razorpay Test/Live Keys

## 🎯 What Changed

Payment system now automatically uses:
- **Test key** in development (`npm run dev`)
- **Live key** in production (`npm run build`)

---

## 🔧 Quick Setup

### 1. Get Your Razorpay Test Key

1. Go to https://dashboard.razorpay.com/
2. Switch to **Test Mode** (toggle top-left)
3. **Settings** → **API Keys** → **Generate Test Key**
4. Copy the key (starts with `rzp_test_`)

### 2. Update `.env.development`

Open `/Users/rithikmahajan/Desktop/Yoraa-web-main/.env.development` and update:

```bash
# Replace this line:
VITE_RAZORPAY_KEY=rzp_test_YOUR_TEST_KEY_HERE

# With your actual test key:
VITE_RAZORPAY_KEY=rzp_test_ABC123XYZ789
```

### 3. Restart Dev Server

```bash
# Stop server (Ctrl+C or Cmd+C)
# Then restart:
npm run dev
```

### 4. Verify in Console

When you open the site, check browser console:

```
✅ Expected output:
🔑 Razorpay Configuration:
  environment: 'development'
  keyType: 'TEST'
  keyPrefix: 'rzp_test_...'
```

---

## 🧪 Test Payment

1. Add items to cart
2. Go to checkout
3. Click "Place Order"
4. Use **test card**: `4111 1111 1111 1111`
5. CVV: `123`, Expiry: `12/25`

**✅ Payment should succeed (no real money charged!)**

---

## 🚨 Important Notes

### For Development:
- ✅ Uses **TEST key** automatically
- ✅ No real money charged
- ✅ Test cards work
- ⚠️ **Backend must also be in TEST mode**

### For Production:
- ✅ Uses **LIVE key** automatically
- ⚠️ **Real money will be charged**
- ⚠️ Requires KYC verification
- ⚠️ Backend must be in LIVE mode

---

## 🔍 Backend Alignment

**CRITICAL:** Frontend and backend must use matching modes!

| Frontend | Backend | Result |
|----------|---------|--------|
| Test key | Test mode | ✅ Works |
| Live key | Live mode | ✅ Works |
| Test key | Live mode | ❌ Fails |
| Live key | Test mode | ❌ Fails |

**Ask backend team to confirm they're using TEST mode for development!**

---

## 📁 Files Modified

1. ✅ `.env.development` - Test key configuration
2. ✅ `.env.production` - Live key (already set)
3. ✅ `src/services/paymentService.js` - Auto key selection
4. ✅ `.env.example` - Template with instructions

---

## 🐛 Quick Troubleshooting

### "Payment Modal Shows Error"
→ Check console for key type (should be TEST)
→ Restart dev server after changing .env

### "500 Internal Server Error"
→ Backend might be in different mode
→ Ask backend team to use TEST mode

### "Key not found"
→ Make sure `.env.development` has `VITE_RAZORPAY_KEY`
→ Restart server after adding key

---

## ✅ Ready to Test?

```bash
# 1. Update .env.development with test key
# 2. Restart server
npm run dev

# 3. Check console shows "keyType: 'TEST'"
# 4. Try a test payment!
```

---

**Next Steps:** See `RAZORPAY_ENVIRONMENT_SETUP.md` for detailed guide
