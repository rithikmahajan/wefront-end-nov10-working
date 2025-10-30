# 🎯 Firebase SSO + Contabo Backend - Production Setup Summary

## 📊 Current Status

✅ **Frontend**: Deployed at https://yoraa.in  
✅ **Backend**: Deployed at https://api.yoraa.in.net (Contabo - 185.193.19.244)  
✅ **Firebase**: Configured with production credentials  
❌ **CORS**: NOT CONFIGURED (causing all API failures)

---

## 🚨 Critical Issue

**Your backend is blocking all requests from your production frontend due to missing CORS configuration.**

### Errors You're Seeing:
```
❌ Access to XMLHttpRequest at 'https://api.yoraa.in.net/api/categories' 
   from origin 'https://yoraa.in' has been blocked by CORS policy

❌ Access to XMLHttpRequest at 'https://api.yoraa.in.net/api/auth/login/firebase' 
   from origin 'https://yoraa.in' has been blocked by CORS policy
```

### Impact:
- ❌ Cannot fetch categories
- ❌ Cannot login with Firebase/Google
- ❌ Cannot access cart
- ❌ Cannot access wishlist
- ❌ Site is non-functional for users

---

## ✅ The Solution

You need to configure CORS on your **Contabo backend** to allow requests from `https://yoraa.in`.

### Quick Fix (5 minutes)

1. **SSH into Contabo**:
   ```bash
   ssh root@185.193.19.244
   ```

2. **Navigate to backend directory**:
   ```bash
   cd /path/to/your/backend
   # Find it with: find ~ -name "package.json" -type f
   ```

3. **Install CORS package**:
   ```bash
   npm install cors
   ```

4. **Add CORS to your server file** (server.js/app.js/index.js):
   ```javascript
   const cors = require('cors');
   
   app.use(cors({
     origin: ['https://yoraa.in', 'https://www.yoraa.in'],
     credentials: true,
     methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
     allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With']
   }));
   ```

5. **Restart backend**:
   ```bash
   pm2 restart all
   # or: sudo systemctl restart yoraa-backend
   ```

6. **Test**:
   ```bash
   curl -I https://api.yoraa.in.net/api/categories \
     -H "Origin: https://yoraa.in"
   ```

---

## 📋 Complete Checklist

### Backend (Contabo Server)
- [ ] SSH access to server (185.193.19.244)
- [ ] CORS package installed (`npm install cors`)
- [ ] CORS middleware configured in server code
- [ ] Backend restarted after changes
- [ ] CORS headers verified with curl
- [ ] Backend logs checked for errors

### Firebase Configuration
- [x] Firebase project created (yoraa-android-ios)
- [x] Web API key configured
- [ ] **Authorized domains added in Firebase Console**:
  - [ ] `yoraa.in`
  - [ ] `www.yoraa.in`
  - [ ] `api.yoraa.in.net`
- [ ] **OAuth redirect URIs added**:
  - [ ] `https://yoraa.in/__/auth/handler`
  - [ ] `https://www.yoraa.in/__/auth/handler`
- [ ] Google Sign-In enabled
- [ ] Firebase SDK initialized in frontend

### Frontend
- [x] Firebase config added
- [x] Authentication service configured
- [x] API calls pointing to production backend
- [ ] Test login flow after CORS fix
- [ ] Test cart/wishlist after CORS fix

---

## 🔥 Firebase Console - Critical Steps

### Step 1: Add Authorized Domains

1. Go to [Firebase Console](https://console.firebase.google.com/project/yoraa-android-ios/authentication/settings)
2. Click **Authentication** → **Settings** → **Authorized domains**
3. Click **Add domain**
4. Add these domains:
   - `yoraa.in`
   - `www.yoraa.in`
   - `api.yoraa.in.net`

### Step 2: Configure OAuth Redirect URIs

1. Go to **Authentication** → **Sign-in method**
2. Click on **Google** provider
3. In **Authorized redirect URIs**, add:
   - `https://yoraa.in/__/auth/handler`
   - `https://www.yoraa.in/__/auth/handler`
4. Click **Save**

### Step 3: Get OAuth Client ID

1. Go to **Authentication** → **Sign-in method** → **Google**
2. Note the **Web client ID** (you'll need this if not already configured)

---

## 🧪 Testing Guide

### Test 1: CORS Headers (From Terminal)
```bash
curl -I -X OPTIONS https://api.yoraa.in.net/api/categories \
  -H "Origin: https://yoraa.in" \
  -H "Access-Control-Request-Method: GET"
```

**Expected output**:
```
HTTP/2 204
access-control-allow-origin: https://yoraa.in
access-control-allow-methods: GET, POST, PUT, DELETE, PATCH, OPTIONS
access-control-allow-credentials: true
```

### Test 2: Categories API
```bash
curl https://api.yoraa.in.net/api/categories \
  -H "Origin: https://yoraa.in"
```

**Should return**: JSON with categories data

### Test 3: Browser Test

1. Open https://yoraa.in
2. Open Developer Console (F12)
3. Click on **Sign in with Google**
4. **Expected**: Login popup opens, no CORS errors
5. After login, check cart/wishlist load

### Test 4: Use Test Page

Open the test page we created:
```bash
# From your local machine, open:
./test-production-cors.html
# Click "Run All Tests"
```

---

## 📁 Files Created for You

| File | Purpose |
|------|---------|
| `PRODUCTION_CORS_FIX.md` | Complete CORS fix guide with all scenarios |
| `CORS_QUICK_FIX.md` | Quick reference card (this file) |
| `configure-backend-cors.sh` | Auto-configuration script for Contabo |
| `test-production-cors.html` | Browser-based testing tool |
| `FIREBASE_PRODUCTION_SETUP.md` | Firebase Console setup guide |
| `FIREBASE_PRODUCTION_CHECKLIST.md` | Complete checklist |
| `verify-firebase-setup.sh` | Verification script |

---

## 🎬 Step-by-Step Execution Plan

### Phase 1: Fix CORS on Backend (30 min)

```bash
# 1. SSH into server
ssh root@185.193.19.244

# 2. Find backend directory
find ~ -name "package.json" -type f | grep -i yoraa

# 3. Navigate there
cd /path/to/backend

# 4. Install CORS
npm install cors

# 5. Edit server file
nano server.js  # or app.js or index.js

# 6. Add CORS config (see PRODUCTION_CORS_FIX.md)

# 7. Save and restart
pm2 restart all

# 8. Test
curl -I https://api.yoraa.in.net/api/categories -H "Origin: https://yoraa.in"
```

### Phase 2: Configure Firebase Console (10 min)

1. Go to https://console.firebase.google.com/project/yoraa-android-ios
2. Add authorized domains (yoraa.in, www.yoraa.in)
3. Configure OAuth redirect URIs
4. Verify Google Sign-In is enabled

### Phase 3: Test Everything (15 min)

1. Clear browser cache
2. Go to https://yoraa.in
3. Test login with Google
4. Test categories loading
5. Test cart/wishlist (after login)
6. Check console for errors

---

## 🔍 Debugging Commands

### On Contabo Server:

```bash
# Check if backend is running
pm2 list
ps aux | grep node

# View backend logs
pm2 logs
pm2 logs --lines 100

# Check which port backend is running on
sudo lsof -i :8080
sudo netstat -tlnp | grep LISTEN

# Test backend locally on server
curl http://localhost:8080/api/categories

# Check Nginx config (if using)
sudo nginx -t
sudo cat /etc/nginx/sites-available/yoraa-api
```

### From Your Local Machine:

```bash
# Test API is reachable
curl https://api.yoraa.in.net/api/categories

# Test CORS headers
curl -I https://api.yoraa.in.net/api/categories \
  -H "Origin: https://yoraa.in"

# Test Firebase auth endpoint
curl -X POST https://api.yoraa.in.net/api/auth/login/firebase \
  -H "Content-Type: application/json" \
  -H "Origin: https://yoraa.in" \
  -d '{"idToken":"test"}'
```

---

## 🆘 Common Issues & Solutions

### Issue: "CORS error still appears after fix"
**Solution**: 
- Clear browser cache completely
- Hard refresh: Ctrl+Shift+R (Cmd+Shift+R on Mac)
- Try incognito/private browsing mode
- Verify backend actually restarted: `pm2 status`

### Issue: "Firebase login popup closes immediately"
**Solution**: 
- Add `yoraa.in` to Firebase Authorized Domains
- Add OAuth redirect URI: `https://yoraa.in/__/auth/handler`
- Check Cross-Origin-Opener-Policy headers

### Issue: "Backend returns 401 for cart/wishlist"
**Solution**: 
- This is EXPECTED before login
- Login first, then test again
- Verify auth token is being sent

### Issue: "Cannot find backend directory on Contabo"
**Solution**: 
```bash
# Search for it
find / -name "package.json" 2>/dev/null | grep -i yoraa
# or
locate yoraa | grep -i backend
```

---

## 📊 Expected Timeline

| Phase | Time | Status |
|-------|------|--------|
| SSH into Contabo | 2 min | ⏳ Pending |
| Configure CORS | 10 min | ⏳ Pending |
| Restart Backend | 2 min | ⏳ Pending |
| Configure Firebase | 10 min | ⏳ Pending |
| Test & Verify | 10 min | ⏳ Pending |
| **Total** | **~35 min** | |

---

## ✅ Success Criteria

Your setup is complete when:

- ✅ No CORS errors in browser console
- ✅ Categories load on homepage
- ✅ Google Sign-In opens popup
- ✅ Login completes successfully
- ✅ Cart and wishlist load after login
- ✅ All API calls return 200/401 (not CORS errors)

---

## 📞 Quick Reference

```bash
# Your Infrastructure
Frontend:     https://yoraa.in
Backend API:  https://api.yoraa.in.net
Server IP:    185.193.19.244
Server SSH:   ssh root@185.193.19.244

# Firebase Project
Project ID:   yoraa-android-ios
Project #:    133733122921
API Key:      AIzaSyDrzngj26Irpf7vLI8MaA_70VVaT56XmS8
```

---

## 🎉 Next Steps

1. **RIGHT NOW**: SSH into Contabo and fix CORS (use CORS_QUICK_FIX.md)
2. **THEN**: Configure Firebase Console authorized domains
3. **FINALLY**: Test the complete login flow

**The CORS fix is critical - nothing will work until this is done!**

---

Need help? Check these documents:
- 🚨 **CORS_QUICK_FIX.md** - Start here!
- 📖 **PRODUCTION_CORS_FIX.md** - Detailed guide
- 🔥 **FIREBASE_PRODUCTION_SETUP.md** - Firebase setup
- 🧪 **test-production-cors.html** - Testing tool
