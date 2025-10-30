# 🔧 Backend CORS Setup Guide - Yoraa API

## 📋 Document Overview

**Purpose**: Configure CORS (Cross-Origin Resource Sharing) on the Yoraa backend API to allow requests from the production frontend.

**Audience**: Backend developers working on the Yoraa API deployed on Contabo server.

**Priority**: 🔴 CRITICAL - The frontend is currently non-functional due to missing CORS headers.

---

## 🎯 Objective

Enable the backend API at `https://api.yoraa.in.net` to accept requests from:
- ✅ `https://yoraa.in` (Production frontend)
- ✅ `https://www.yoraa.in` (Production frontend with www)
- ✅ `http://localhost:5173` (Development - Vite)
- ✅ `http://localhost:3000` (Development - React)

---

## 🚨 Current Problem

### Symptoms
The production frontend at `https://yoraa.in` is experiencing CORS errors when making API requests:

```
Access to XMLHttpRequest at 'https://api.yoraa.in.net/api/categories' 
from origin 'https://yoraa.in' has been blocked by CORS policy: 
No 'Access-Control-Allow-Origin' header is present on the requested resource.
```

### Impact
- ❌ Users cannot login (Firebase authentication fails)
- ❌ Product categories don't load
- ❌ Cart functionality is broken
- ❌ Wishlist functionality is broken
- ❌ All API endpoints are inaccessible from production

### Root Cause
The backend API is not sending required CORS headers in responses, causing browsers to block all cross-origin requests.

---

## 🛠️ Solution: Express.js Implementation

### Step 1: Install CORS Package

```bash
cd /path/to/yoraa-backend
npm install cors --save
```

**Expected output:**
```
+ cors@2.8.5
added 2 packages from 2 contributors
```

### Step 2: Import CORS Module

At the top of your main server file (`server.js`, `app.js`, or `index.js`):

```javascript
const express = require('express');
const cors = require('cors');

const app = express();
```

### Step 3: Configure CORS Options

Add this configuration **before your route definitions**:

```javascript
// CORS Configuration
const corsOptions = {
  // Allowed origins - whitelist of domains that can access the API
  origin: function (origin, callback) {
    const allowedOrigins = [
      'https://yoraa.in',           // Production
      'https://www.yoraa.in',       // Production with www
      'http://localhost:5173',      // Development (Vite)
      'http://localhost:3000',      // Development (React)
      'http://localhost:8080'       // Local testing
    ];
    
    // Allow requests with no origin (mobile apps, Postman, curl, etc.)
    if (!origin) {
      return callback(null, true);
    }
    
    if (allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      console.warn(`❌ CORS blocked request from origin: ${origin}`);
      callback(new Error('Not allowed by CORS'));
    }
  },
  
  // Allow credentials (cookies, authorization headers, etc.)
  credentials: true,
  
  // Allowed HTTP methods
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  
  // Allowed request headers
  allowedHeaders: [
    'Content-Type',
    'Authorization',
    'X-Requested-With',
    'Accept',
    'Origin',
    'Access-Control-Request-Method',
    'Access-Control-Request-Headers'
  ],
  
  // Exposed response headers (headers that frontend can access)
  exposedHeaders: [
    'Content-Range',
    'X-Content-Range',
    'X-Total-Count'
  ],
  
  // Preflight cache duration in seconds (24 hours)
  maxAge: 86400,
  
  // Success status for preflight OPTIONS requests
  optionsSuccessStatus: 204
};

// Apply CORS middleware globally to all routes
app.use(cors(corsOptions));

// Explicitly handle preflight OPTIONS requests
app.options('*', cors(corsOptions));
```

### Step 4: Optional - Add CORS Logging

For debugging purposes, add request logging:

```javascript
// CORS request logger (optional, for debugging)
app.use((req, res, next) => {
  const origin = req.headers.origin;
  if (origin) {
    console.log(`📡 CORS request from: ${origin} → ${req.method} ${req.path}`);
  }
  next();
});
```

### Step 5: Complete Example

Here's a complete example of how your server file should look:

```javascript
const express = require('express');
const cors = require('cors');

const app = express();

// ============================================
// CORS CONFIGURATION (Must be before routes)
// ============================================

const corsOptions = {
  origin: function (origin, callback) {
    const allowedOrigins = [
      'https://yoraa.in',
      'https://www.yoraa.in',
      'http://localhost:5173',
      'http://localhost:3000'
    ];
    
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      console.warn(`❌ CORS blocked: ${origin}`);
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'Accept', 'Origin'],
  exposedHeaders: ['Content-Range', 'X-Content-Range'],
  maxAge: 86400,
  optionsSuccessStatus: 204
};

app.use(cors(corsOptions));
app.options('*', cors(corsOptions));

// ============================================
// OTHER MIDDLEWARE
// ============================================

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ============================================
// ROUTES (After CORS configuration)
// ============================================

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Authentication routes
app.post('/api/auth/login/firebase', async (req, res) => {
  // Your authentication logic
});

// Categories routes
app.get('/api/categories', async (req, res) => {
  // Your categories logic
});

// Cart routes
app.get('/api/cart', authMiddleware, async (req, res) => {
  // Your cart logic
});

// Wishlist routes
app.get('/api/wishlist', authMiddleware, async (req, res) => {
  // Your wishlist logic
});

// ============================================
// START SERVER
// ============================================

const PORT = process.env.PORT || 8080;
app.listen(PORT, () => {
  console.log(`✅ Server running on port ${PORT}`);
  console.log(`🌐 Allowing CORS from: https://yoraa.in`);
});
```

---

## 🔄 Deployment Steps

### 1. Update Code

```bash
# SSH into Contabo server
ssh root@185.193.19.244

# Navigate to backend directory
cd /path/to/yoraa-backend

# Pull latest changes (if using Git)
git pull origin main

# Or manually update the server file with CORS config
nano server.js
```

### 2. Install Dependencies

```bash
npm install cors --save
```

### 3. Restart Application

```bash
# If using PM2
pm2 restart yoraa-backend
# or restart all apps
pm2 restart all

# If using systemd
sudo systemctl restart yoraa-backend

# If using Docker
docker-compose restart

# Verify it's running
pm2 status
```

---

## ✅ Verification & Testing

### Test 1: Preflight Request (OPTIONS)

```bash
curl -I -X OPTIONS https://api.yoraa.in.net/api/categories \
  -H "Origin: https://yoraa.in" \
  -H "Access-Control-Request-Method: GET" \
  -H "Access-Control-Request-Headers: Content-Type"
```

**Expected Response:**
```http
HTTP/2 204
access-control-allow-origin: https://yoraa.in
access-control-allow-methods: GET, POST, PUT, DELETE, PATCH, OPTIONS
access-control-allow-headers: Content-Type, Authorization, X-Requested-With, Accept, Origin
access-control-allow-credentials: true
access-control-max-age: 86400
```

### Test 2: Actual GET Request

```bash
curl -i https://api.yoraa.in.net/api/categories \
  -H "Origin: https://yoraa.in" \
  -H "Content-Type: application/json"
```

**Expected Response:**
```http
HTTP/2 200
access-control-allow-origin: https://yoraa.in
access-control-allow-credentials: true
content-type: application/json

[{"id":1,"name":"Electronics",...}]
```

### Test 3: POST Request (Auth Endpoint)

```bash
curl -i -X POST https://api.yoraa.in.net/api/auth/login/firebase \
  -H "Origin: https://yoraa.in" \
  -H "Content-Type: application/json" \
  -d '{"idToken":"test-token"}'
```

**Expected Response:**
```http
HTTP/2 401 (or 400)
access-control-allow-origin: https://yoraa.in
access-control-allow-credentials: true
```

*(401/400 is expected with invalid token, but CORS headers should be present)*

### Test 4: Browser Console Test

1. Open https://yoraa.in
2. Open browser DevTools (F12)
3. Go to Console tab
4. Run:
```javascript
fetch('https://api.yoraa.in.net/api/categories')
  .then(r => r.json())
  .then(d => console.log('✅ Success:', d))
  .catch(e => console.error('❌ Error:', e));
```

**Expected**: Data should be logged without CORS errors.

---

## 🐛 Troubleshooting

### Issue 1: CORS Headers Not Appearing

**Symptoms**: curl tests don't show `access-control-*` headers.

**Possible Causes**:
- CORS middleware not installed
- CORS configuration added after routes
- Server not restarted

**Solutions**:
```bash
# Verify cors package is installed
npm list cors

# Check server.js has cors() before routes
grep -n "cors" server.js

# Restart the application
pm2 restart all

# Check logs for errors
pm2 logs yoraa-backend --lines 50
```

### Issue 2: "Not Allowed by CORS" Error

**Symptoms**: Requests from production are still blocked.

**Possible Causes**:
- Origin not in allowedOrigins array
- Typo in domain name (http vs https)

**Solutions**:
```javascript
// Add logging to see what origin is being received
console.log('Received origin:', req.headers.origin);

// Temporarily allow all origins for testing (DO NOT USE IN PRODUCTION)
// origin: true
```

### Issue 3: Preflight Requests Failing

**Symptoms**: OPTIONS requests return 404 or 401.

**Possible Causes**:
- `app.options('*', cors())` missing
- Authentication middleware running on OPTIONS requests

**Solutions**:
```javascript
// Make sure OPTIONS handler is present
app.options('*', cors(corsOptions));

// Ensure auth middleware doesn't run on OPTIONS
app.use((req, res, next) => {
  if (req.method === 'OPTIONS') {
    return next();
  }
  // Your auth logic here
  authMiddleware(req, res, next);
});
```

### Issue 4: Credentials Not Working

**Symptoms**: Cookies/auth headers not being sent.

**Solutions**:
- Ensure `credentials: true` in CORS config
- Frontend must use `credentials: 'include'` in fetch
- Cannot use `origin: '*'` when credentials are enabled

---

## 📊 Monitoring & Logging

### Add Request Monitoring

```javascript
app.use((req, res, next) => {
  const start = Date.now();
  res.on('finish', () => {
    const duration = Date.now() - start;
    console.log(`${req.method} ${req.path} - ${res.statusCode} - ${duration}ms - Origin: ${req.headers.origin || 'none'}`);
  });
  next();
});
```

### Check PM2 Logs

```bash
# View live logs
pm2 logs yoraa-backend

# View last 100 lines
pm2 logs yoraa-backend --lines 100

# View only error logs
pm2 logs yoraa-backend --err
```

---

## 🔒 Security Considerations

### ✅ Do's
- ✅ Use specific origins (whitelist)
- ✅ Enable credentials only if needed
- ✅ Set appropriate maxAge for preflight caching
- ✅ Log blocked CORS requests for monitoring
- ✅ Validate all input data regardless of origin

### ❌ Don'ts
- ❌ Never use `origin: '*'` with `credentials: true`
- ❌ Don't allow all origins in production
- ❌ Don't expose sensitive headers
- ❌ Don't rely on CORS for security (use proper auth)
- ❌ Don't skip input validation

---

## 📚 Additional Resources

### CORS Documentation
- [MDN CORS Guide](https://developer.mozilla.org/en-US/docs/Web/HTTP/CORS)
- [Express CORS Middleware](https://expressjs.com/en/resources/middleware/cors.html)
- [CORS npm Package](https://www.npmjs.com/package/cors)

### Related Documents
- `BACKEND_NGINX_CORS_CONFIG.md` - Nginx reverse proxy configuration
- `BACKEND_CORS_TESTING.md` - Comprehensive testing guide
- `BACKEND_TROUBLESHOOTING.md` - Detailed troubleshooting steps
- `BACKEND_DEPLOYMENT_CHECKLIST.md` - Pre-deployment verification

---

## 📞 Support Information

### Server Details
- **Server IP**: 185.193.19.244
- **Backend URL**: https://api.yoraa.in.net
- **Frontend URL**: https://yoraa.in

### Contact
If you encounter issues implementing this configuration, please:
1. Check PM2 logs: `pm2 logs yoraa-backend`
2. Test with curl commands provided above
3. Share error logs and curl output

---

## ✅ Implementation Checklist

- [ ] `npm install cors` completed successfully
- [ ] CORS configuration added to server file
- [ ] CORS middleware placed BEFORE route definitions
- [ ] `app.options('*', cors())` handler added
- [ ] Allowed origins include production domains
- [ ] `credentials: true` is set
- [ ] Application restarted (PM2/systemd)
- [ ] Preflight OPTIONS test passes
- [ ] GET request test passes
- [ ] POST request test passes
- [ ] Browser console test passes (no CORS errors)
- [ ] Production frontend can login successfully
- [ ] Production frontend can fetch data

---

**Last Updated**: October 23, 2025  
**Version**: 1.0  
**Document Owner**: Backend Team
