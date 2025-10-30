# 🏗️ Yoraa Infrastructure Overview

## 🌐 Domain Architecture

### Production Domains

| Domain | Purpose | Technology | Users |
|--------|---------|------------|-------|
| **yoraa.in** | User Website | React + Vite | End customers (shopping) |
| **www.yoraa.in** | User Website (www) | React + Vite | End customers (shopping) |
| **yoraa.in.net** | Admin Panel | React + Vite | Administrators |
| **www.yoraa.in.net** | Admin Panel (www) | React + Vite | Administrators |
| **api.yoraa.in.net** | Backend API | Node.js + Express | Both user & admin |

---

## 🔄 Request Flow

### User Website Flow (yoraa.in)
```
User Browser (yoraa.in)
    ↓
    → Login with Firebase/Google
    ↓
    → API Request to api.yoraa.in.net/api/...
    ↓
    → Backend verifies CORS origin: yoraa.in ✅
    ↓
    ← Response with data
```

### Admin Panel Flow (yoraa.in.net)
```
Admin Browser (yoraa.in.net)
    ↓
    → Admin login
    ↓
    → API Request to api.yoraa.in.net/api/admin/...
    ↓
    → Backend verifies CORS origin: yoraa.in.net ✅
    ↓
    ← Response with admin data
```

---

## 🔧 CORS Configuration Required

### Backend (api.yoraa.in.net) Must Allow:

```javascript
const allowedOrigins = [
  'https://yoraa.in',           // ✅ User website
  'https://www.yoraa.in',       // ✅ User website (www)
  'https://yoraa.in.net',       // ✅ Admin panel
  'https://www.yoraa.in.net',   // ✅ Admin panel (www)
  'https://api.yoraa.in.net',   // ✅ API itself (for internal calls)
  'http://localhost:5173',      // 🔧 Development (Vite)
  'http://localhost:3000'       // 🔧 Development (React)
];
```

---

## 🔥 Firebase Configuration

### Authorized Domains (Firebase Console)
Add these domains in Firebase Console → Authentication → Settings → Authorized domains:

- ✅ `yoraa.in` (user website)
- ✅ `www.yoraa.in` (user website www)
- ✅ `yoraa.in.net` (admin panel)
- ✅ `www.yoraa.in.net` (admin panel www)
- ✅ `api.yoraa.in.net` (backend API)

### OAuth Redirect URIs
Add these in Google Cloud Console → APIs & Services → Credentials:

- ✅ `https://yoraa.in/__/auth/handler`
- ✅ `https://www.yoraa.in/__/auth/handler`
- ✅ `https://yoraa.in.net/__/auth/handler`
- ✅ `https://www.yoraa.in.net/__/auth/handler`

---

## 📦 Deployment Structure

### On Contabo Server (185.193.19.244)

```
/var/www/
├── yoraa-backend/              # Backend API (Node.js)
│   ├── .env.production         # Environment variables
│   ├── index.js               # Main server file
│   └── package.json
│
├── yoraa-user/                 # User website (optional if hosted elsewhere)
│   └── dist/                  # Built React app
│
└── yoraa-admin/               # Admin panel (optional if hosted elsewhere)
    └── dist/                  # Built React app
```

### Environment Variables (.env.production)

```env
NODE_ENV=production
PORT=8080

# Frontend URLs
FRONTEND_URL=https://yoraa.in
ADMIN_URL=https://yoraa.in.net

# CORS Origins
ALLOWED_ORIGINS=https://yoraa.in,https://www.yoraa.in,https://yoraa.in.net,https://www.yoraa.in.net,https://api.yoraa.in.net

# Firebase
FIREBASE_PROJECT_ID=yoraa-android-ios
FIREBASE_API_KEY=AIzaSyDrzngj26Irpf7vLI8MaA_70VVaT56XmS8

# Database, etc.
# ... other variables
```

---

## 🚀 API Endpoints

### User Website Endpoints (yoraa.in → api.yoraa.in.net)

```
GET  /api/categories              # Get product categories
GET  /api/products                # Get products
GET  /api/products/:id            # Get product details
POST /api/auth/login/firebase     # Login with Firebase
GET  /api/cart                    # Get user cart
POST /api/cart                    # Add to cart
GET  /api/wishlist                # Get wishlist
POST /api/orders                  # Place order
```

### Admin Panel Endpoints (yoraa.in.net → api.yoraa.in.net)

```
POST /api/admin/login             # Admin login
GET  /api/admin/products          # Manage products
POST /api/admin/products          # Create product
PUT  /api/admin/products/:id      # Update product
GET  /api/admin/orders            # View all orders
GET  /api/admin/users             # Manage users
```

---

## 🧪 Testing

### Test User Website CORS
```bash
curl -I -X OPTIONS https://api.yoraa.in.net/api/categories \
  -H "Origin: https://yoraa.in" \
  -H "Access-Control-Request-Method: GET"
```

**Expected:**
```
access-control-allow-origin: https://yoraa.in
access-control-allow-credentials: true
```

### Test Admin Panel CORS
```bash
curl -I -X OPTIONS https://api.yoraa.in.net/api/admin/products \
  -H "Origin: https://yoraa.in.net" \
  -H "Access-Control-Request-Method: GET"
```

**Expected:**
```
access-control-allow-origin: https://yoraa.in.net
access-control-allow-credentials: true
```

---

## ✅ Deployment Checklist

### Backend (api.yoraa.in.net)
- [ ] CORS configured for both yoraa.in AND yoraa.in.net
- [ ] .env.production has FRONTEND_URL and ADMIN_URL
- [ ] .env.production has all 5 origins in ALLOWED_ORIGINS
- [ ] Backend running with NODE_ENV=production
- [ ] PM2 or systemd service configured
- [ ] SSL certificate installed
- [ ] Firewall allows HTTPS (port 443)

### User Website (yoraa.in)
- [ ] Built with production environment
- [ ] API URL points to https://api.yoraa.in.net
- [ ] Firebase config correct
- [ ] withCredentials: true in axios
- [ ] Deployed to hosting
- [ ] SSL certificate active

### Admin Panel (yoraa.in.net)
- [ ] Built with production environment
- [ ] API URL points to https://api.yoraa.in.net
- [ ] Admin authentication configured
- [ ] withCredentials: true in axios
- [ ] Deployed to hosting
- [ ] SSL certificate active

### Firebase
- [ ] yoraa.in added to authorized domains
- [ ] yoraa.in.net added to authorized domains
- [ ] OAuth redirect URIs configured
- [ ] Google Sign-In enabled
- [ ] API keys secured

---

## 🆘 Common Issues

### Issue: User website works but admin panel has CORS errors
**Cause:** Backend only allows yoraa.in, not yoraa.in.net
**Fix:** Add yoraa.in.net to ALLOWED_ORIGINS

### Issue: Login works on localhost but not production
**Cause:** Production domains not in Firebase authorized domains
**Fix:** Add domains in Firebase Console

### Issue: API returns 200 but frontend shows CORS error
**Cause:** withCredentials mismatch
**Fix:** Ensure withCredentials: true in frontend and credentials: true in backend

---

## 📞 Quick Reference

```bash
# SSH into server
ssh root@185.193.19.244

# Check backend status
pm2 list
pm2 logs yoraa-backend

# Restart backend
pm2 restart yoraa-backend

# Test user website CORS
curl -I https://api.yoraa.in.net/api/categories -H "Origin: https://yoraa.in"

# Test admin panel CORS
curl -I https://api.yoraa.in.net/api/admin/products -H "Origin: https://yoraa.in.net"

# View environment
cd /var/www/yoraa-backend
cat .env.production
```

---

## 🎯 Summary

**Two Frontends → One Backend**

```
┌─────────────────┐
│   yoraa.in      │  User Website
│  (Customers)    │
└────────┬────────┘
         │
         │  CORS ✅
         ↓
┌─────────────────────┐
│ api.yoraa.in.net    │  Backend API
│    (Node.js)        │
└─────────────────────┘
         ↑
         │  CORS ✅
         │
┌────────┴────────┐
│ yoraa.in.net    │  Admin Panel
│    (Admins)     │
└─────────────────┘
```

**Key Point:** Backend must allow requests from BOTH domains!

---

**Last Updated:** October 23, 2025
