# 🎯 First-Time User Terms Flow - Quick Reference

## ✅ Implementation Status: COMPLETE

---

## 🔍 How to Test

### Test First-Time User Flow

1. **Create a new account** or use test account
2. **Login** with email/password, Google, or Apple
3. **Verify** user is redirected to `/accept-tnc`
4. **Check** checkbox and click "Accept & Continue"
5. **Confirm** user is redirected to home page
6. **Logout and login again**
7. **Verify** user skips terms page (goes directly to home)

### Test Existing User Flow

1. **Login** with an existing account (one that has `isProfile: true`)
2. **Verify** user goes directly to home page
3. **Confirm** terms page is never shown

---

## 🔑 Key Points

### Detection Logic
```javascript
const isFirstTimeUser = result.user && !result.user.isProfile;
```

### Backend Field
```javascript
{
  "isProfile": false  // First-time user
  "isProfile": true   // Existing user
}
```

### Route
```
/accept-tnc → AcceptTermsAndConditions component
```

### Files Changed
- ✅ `src/pages/Auth/Login.jsx`
- ✅ `src/pages/Auth/LoginPhone.jsx`
- ✅ `src/pages/Auth/AcceptTermsAndConditions.jsx`

---

## 🚀 What Happens

### For First-Time Users (`isProfile: false`)

```
Login → Check isProfile → Redirect to /accept-tnc
  ↓
Accept Terms → Update isProfile = true
  ↓
Navigate to original destination
```

### For Existing Users (`isProfile: true`)

```
Login → Check isProfile → Navigate to original destination
```

---

## 📋 Backend Requirements

### User Schema Must Have:
```javascript
{
  isProfile: Boolean  // Default: false for new users
}
```

### API Endpoint Must Support:
```javascript
PATCH /user/:id
Body: { isProfile: true }
```

---

## 🐛 Debugging

### User sees terms on every login?
- Check if backend API is updating `isProfile` to `true`
- Check if `setUserData()` is updating localStorage

### Terms page not showing for new users?
- Check if backend returns `isProfile: false` for new users
- Check console logs for "First-time user detected" message

### Checkout flow broken?
- Verify navigation state is passed correctly
- Check that `checkoutData` is preserved in state

---

## 📊 Flow Coverage

✅ Email/Password Login  
✅ Google OAuth Login  
✅ Apple OAuth Login  
✅ Phone OTP Login (with Google/Apple fallback)  
✅ Checkout Flow Preservation  
✅ Return Path Navigation  
✅ Error Handling  

---

## 📝 Notes

- **First-time detection** is backend-driven (uses `isProfile` field)
- **Cannot be bypassed** - backend stores the acceptance
- **Works with all login methods** (email, Google, Apple)
- **Preserves navigation context** (checkout, return paths)
- **Production ready** with proper error handling

---

**Last Updated:** October 21, 2025  
**Status:** ✅ Complete  
**Documentation:** FIRST_TIME_USER_TERMS_IMPLEMENTATION.md
