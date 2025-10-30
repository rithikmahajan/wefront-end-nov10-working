# 🔧 BACKEND TEAM - CRITICAL CORS & SECURITY FIXES REQUIRED

**Date**: October 23, 2025  
**Frontend URL**: https://yoraa.in  
**Backend URL**: https://api.yoraa.in.net  
**Priority**: 🔴 CRITICAL - Blocking Production Launch

---

## 📋 Executive Summary

The frontend at **https://yoraa.in** is successfully deployed and ready to go live. However, the backend at **https://api.yoraa.in.net** is **blocking all requests** due to missing CORS configuration. This is preventing:

- ❌ User authentication (Google Sign-In, Phone Auth)
- ❌ Product browsing (categories, products)
- ❌ Cart operations (add, remove, update)
- ❌ Wishlist operations
- ❌ Order placement
- ❌ All API functionality

**Required Action**: Configure backend CORS to allow requests from `https://yoraa.in`

---

## 🚨 Current Issues

### Issue #1: Missing CORS Headers (CRITICAL)

**Error in Browser Console:**
```
Access to XMLHttpRequest at 'https://api.yoraa.in.net/api/auth/login/firebase' 
from origin 'https://yoraa.in' has been blocked by CORS policy: 
No 'Access-Control-Allow-Origin' header is present on the requested resource.
```

**Test Results:**
```bash
# Preflight OPTIONS request
curl -I -X OPTIONS https://api.yoraa.in.net/api/categories \
  -H "Origin: https://yoraa.in" \
  -H "Access-Control-Request-Method: GET"

Response:
✅ access-control-allow-credentials: true
✅ access-control-allow-headers: Content-Type,Authorization,...
✅ access-control-allow-methods: GET,POST,PUT,PATCH,DELETE,OPTIONS
✅ vary: Origin
❌ access-control-allow-origin: MISSING ❌
```

**Root Cause:**
- Backend CORS middleware is installed and configured
- Backend responds with `vary: Origin` (conditional CORS)
- Backend does NOT include `https://yoraa.in` in allowed origins list
- This causes browser to block all requests

---

## ✅ REQUIRED FIXES

### Fix #1: Add CORS Origin Configuration (CRITICAL)

**Backend Framework**: Express.js (Node.js)

**Current Code** (Assumed - needs verification):
```javascript
const corsOptions = {
  origin: function (origin, callback) {
    const allowedOrigins = [
      'http://localhost:5173',
      'http://localhost:3000',
      // ❌ https://yoraa.in is MISSING
    ];
    
    if (!origin) return callback(null, true);
    
    if (allowedOrigins.indexOf(origin) !== -1) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
};

app.use(cors(corsOptions));
```

**Required Update** (ADD THESE ORIGINS):
```javascript
const corsOptions = {
  origin: function (origin, callback) {
    const allowedOrigins = [
      'https://yoraa.in',              // ✅ ADD THIS - Production frontend
      'https://www.yoraa.in',          // ✅ ADD THIS - www subdomain
      'http://localhost:5173',         // ✅ Keep - Development
      'http://localhost:3000',         // ✅ Keep - Development
    ];
    
    // Allow requests with no origin (mobile apps, Postman, server-to-server)
    if (!origin) return callback(null, true);
    
    if (allowedOrigins.indexOf(origin) !== -1) {
      callback(null, true);
    } else {
      console.warn(`⚠️ CORS blocked origin: ${origin}`);
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: [
    'Content-Type',
    'Authorization',
    'X-Requested-With',
    'Accept',
    'Origin',
    'User-Agent',
    'x-admin-token'  // If used for admin operations
  ],
  exposedHeaders: ['Content-Range', 'X-Content-Range', 'X-Total-Count'],
  maxAge: 86400, // 24 hours
  optionsSuccessStatus: 204
};

// Apply CORS middleware globally (before routes)
app.use(cors(corsOptions));

// Handle preflight OPTIONS requests explicitly
app.options('*', cors(corsOptions));
```

**File Location**: 
- Likely: `server.js`, `app.js`, or `index.js`
- Or: `middleware/cors.js` or `config/cors.js`

**Deployment Steps:**
1. Update the CORS configuration file
2. Test locally if possible
3. Deploy to server
4. Restart backend service:
   ```bash
   pm2 restart all
   # OR
   sudo systemctl restart yoraa-backend
   ```

---

### Fix #2: Environment Variable Method (Alternative)

If your backend uses environment variables for configuration:

**Update `.env.production` or `.env`:**
```bash
# Add these lines
ALLOWED_ORIGINS=https://yoraa.in,https://www.yoraa.in,http://localhost:5173,http://localhost:3000
CORS_ENABLED=true
CORS_CREDENTIALS=true
```

**Update code to use environment variable:**
```javascript
const corsOptions = {
  origin: function (origin, callback) {
    const allowedOrigins = process.env.ALLOWED_ORIGINS
      ? process.env.ALLOWED_ORIGINS.split(',')
      : ['http://localhost:5173'];
    
    if (!origin) return callback(null, true);
    
    if (allowedOrigins.indexOf(origin) !== -1) {
      callback(null, true);
    } else {
      console.warn(`⚠️ CORS blocked origin: ${origin}`);
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'Accept', 'Origin'],
};

app.use(cors(corsOptions));
app.options('*', cors(corsOptions));
```

---

### Fix #3: Nginx Configuration (If Using Nginx as Reverse Proxy)

If Nginx is used as a reverse proxy in front of Node.js backend:

**Edit Nginx config** (`/etc/nginx/sites-available/yoraa-api`):

```nginx
server {
    listen 443 ssl http2;
    server_name api.yoraa.in.net;

    # SSL configuration
    ssl_certificate /path/to/cert.pem;
    ssl_certificate_key /path/to/key.pem;

    location / {
        # Proxy to Node.js backend
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
        
        # ✅ ADD CORS HEADERS
        add_header 'Access-Control-Allow-Origin' $http_origin always;
        add_header 'Access-Control-Allow-Methods' 'GET, POST, PUT, DELETE, PATCH, OPTIONS' always;
        add_header 'Access-Control-Allow-Headers' 'Content-Type, Authorization, X-Requested-With, Accept, Origin' always;
        add_header 'Access-Control-Allow-Credentials' 'true' always;
        add_header 'Access-Control-Max-Age' '86400' always;

        # ✅ Handle preflight OPTIONS requests
        if ($request_method = 'OPTIONS') {
            add_header 'Access-Control-Allow-Origin' $http_origin always;
            add_header 'Access-Control-Allow-Methods' 'GET, POST, PUT, DELETE, PATCH, OPTIONS' always;
            add_header 'Access-Control-Allow-Headers' 'Content-Type, Authorization, X-Requested-With, Accept, Origin' always;
            add_header 'Access-Control-Allow-Credentials' 'true' always;
            add_header 'Access-Control-Max-Age' '86400' always;
            add_header 'Content-Type' 'text/plain; charset=utf-8';
            add_header 'Content-Length' 0;
            return 204;
        }
    }
}
```

**Validate and restart Nginx:**
```bash
sudo nginx -t
sudo systemctl restart nginx
sudo systemctl status nginx
```

---

## 🧪 VERIFICATION & TESTING

### Test #1: Preflight Request (OPTIONS)
```bash
curl -I -X OPTIONS https://api.yoraa.in.net/api/categories \
  -H "Origin: https://yoraa.in" \
  -H "Access-Control-Request-Method: GET" \
  -H "Access-Control-Request-Headers: Content-Type"
```

**Expected Response:**
```
HTTP/2 204
access-control-allow-origin: https://yoraa.in  ✅
access-control-allow-methods: GET, POST, PUT, DELETE, PATCH, OPTIONS  ✅
access-control-allow-credentials: true  ✅
access-control-allow-headers: Content-Type, Authorization, ...  ✅
```

### Test #2: Actual GET Request
```bash
curl -i https://api.yoraa.in.net/api/categories \
  -H "Origin: https://yoraa.in"
```

**Expected Response:**
```
HTTP/2 200
access-control-allow-origin: https://yoraa.in  ✅
content-type: application/json
...
{categories data}
```

### Test #3: POST Request (Firebase Auth)
```bash
curl -i -X POST https://api.yoraa.in.net/api/auth/login/firebase \
  -H "Origin: https://yoraa.in" \
  -H "Content-Type: application/json" \
  -d '{"firebaseToken":"test","firebaseUid":"test"}'
```

**Expected Response:**
```
HTTP/2 200 or 400/401
access-control-allow-origin: https://yoraa.in  ✅
access-control-allow-credentials: true  ✅
```

### Test #4: Browser Console Test

After deploying fix, test from browser:

1. Go to https://yoraa.in
2. Open DevTools Console (F12)
3. Run:
```javascript
fetch('https://api.yoraa.in.net/api/categories', {
  headers: { 'Origin': 'https://yoraa.in' }
})
.then(r => r.json())
.then(d => console.log('✅ CORS FIXED!', d))
.catch(e => console.error('❌ CORS still broken:', e));
```

**Expected Output:**
```
✅ CORS FIXED! {success: true, data: [...]}
```

---

## 📊 ADDITIONAL RECOMMENDATIONS

### Recommendation #1: Security Headers

Add these security headers to your backend responses:

```javascript
app.use((req, res, next) => {
  // Security headers
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('X-XSS-Protection', '1; mode=block');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  
  // CORS headers (if not using cors middleware)
  const origin = req.headers.origin;
  const allowedOrigins = [
    'https://yoraa.in',
    'https://www.yoraa.in',
    'http://localhost:5173',
    'http://localhost:3000'
  ];
  
  if (allowedOrigins.includes(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Access-Control-Allow-Credentials', 'true');
  }
  
  next();
});
```

### Recommendation #2: Rate Limiting

Protect your API endpoints with rate limiting:

```javascript
const rateLimit = require('express-rate-limit');

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again later.',
  standardHeaders: true,
  legacyHeaders: false,
});

// Apply to all API routes
app.use('/api/', apiLimiter);

// Stricter limit for authentication
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5, // 5 login attempts per 15 minutes
  message: 'Too many login attempts, please try again later.',
});

app.use('/api/auth/login', authLimiter);
app.use('/api/auth/signup', authLimiter);
```

### Recommendation #3: Request Logging

Add comprehensive logging for debugging:

```javascript
const morgan = require('morgan');

// Development logging
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// Production logging
if (process.env.NODE_ENV === 'production') {
  app.use(morgan('combined', {
    skip: (req) => req.url === '/health' // Skip health check logs
  }));
}

// CORS debugging middleware
app.use((req, res, next) => {
  const origin = req.headers.origin;
  if (origin) {
    console.log(`📡 CORS request from: ${origin} to ${req.method} ${req.path}`);
  }
  next();
});
```

### Recommendation #4: Health Check Endpoint

Add a health check endpoint for monitoring:

```javascript
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: process.env.NODE_ENV
  });
});

// Detailed health check for internal monitoring
app.get('/api/health/detailed', async (req, res) => {
  try {
    // Check database connection
    const dbStatus = await checkDatabaseConnection();
    
    // Check external services
    const servicesStatus = await checkExternalServices();
    
    res.status(200).json({
      status: 'healthy',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      database: dbStatus,
      services: servicesStatus
    });
  } catch (error) {
    res.status(503).json({
      status: 'unhealthy',
      error: error.message
    });
  }
});
```

---

## 📝 DEPLOYMENT CHECKLIST

### Pre-Deployment
- [ ] Update CORS configuration to include `https://yoraa.in`
- [ ] Update CORS configuration to include `https://www.yoraa.in`
- [ ] Test CORS configuration locally if possible
- [ ] Ensure all required headers are included
- [ ] Verify credentials are enabled (`credentials: true`)
- [ ] Commit changes to version control

### Deployment
- [ ] Deploy updated code to server
- [ ] Restart backend service (PM2/systemd)
- [ ] Check service status (running without errors)
- [ ] Check logs for startup errors
- [ ] Verify Nginx config if applicable

### Post-Deployment Verification
- [ ] Run curl test for preflight OPTIONS request
- [ ] Run curl test for actual GET request
- [ ] Run curl test for POST request
- [ ] Test from browser console (fetch test)
- [ ] Test Google Sign-In from https://yoraa.in
- [ ] Test Phone Auth from https://yoraa.in
- [ ] Test category loading on homepage
- [ ] Test add to cart functionality
- [ ] Test wishlist functionality
- [ ] Monitor logs for CORS errors

---

## 🆘 TROUBLESHOOTING

### Issue: Still getting CORS errors after update

**Possible Causes:**
1. Backend service not restarted
2. Multiple CORS middlewares conflicting
3. Nginx overriding CORS headers
4. CDN/Cloudflare caching old responses

**Solutions:**
```bash
# 1. Restart all services
pm2 restart all
sudo systemctl restart nginx

# 2. Clear Cloudflare cache (if using)
# Go to Cloudflare dashboard → Caching → Purge Cache

# 3. Check for duplicate CORS middleware
# Search for: app.use(cors) in your codebase

# 4. Test directly (bypass cache)
curl -H "Cache-Control: no-cache" -I https://api.yoraa.in.net/api/categories
```

### Issue: OPTIONS requests return 404

**Cause:** No route handler for OPTIONS requests

**Solution:**
```javascript
// Add before your routes
app.options('*', cors(corsOptions));
```

### Issue: Credentials not working

**Cause:** Either frontend or backend missing credentials config

**Solution:**
```javascript
// Backend: Ensure credentials: true
const corsOptions = {
  credentials: true, // ✅
  // ...
};

// Frontend already has:
// withCredentials: true in axios config ✅
```

---

## 📞 CONTACT & SUPPORT

### Backend Server Details
- **Host**: 185.193.19.244
- **SSH Access**: `ssh root@185.193.19.244`
- **Backend URL**: https://api.yoraa.in.net
- **Backend Port**: Likely 3000, 8000, or 8001

### Testing Scripts Available
Frontend repository includes:
- `test-backend-cors.sh` - Automated CORS testing
- `DEPLOYMENT_STATUS.md` - Current deployment status
- `FIX_PRODUCTION_CORS_NOW.md` - Detailed CORS fix guide

### Questions or Issues?
If you need clarification or run into issues:
1. Check backend logs: `pm2 logs` or `sudo journalctl -u yoraa-backend -f`
2. Check Nginx logs: `sudo tail -f /var/log/nginx/error.log`
3. Run test script: `./test-backend-cors.sh` (from frontend repo)
4. Provide logs and error messages for further assistance

---

## ⏱️ TIME ESTIMATE

- **Reading this document**: 10 minutes
- **Making changes**: 5 minutes
- **Testing**: 5 minutes
- **Deployment**: 5 minutes
- **Total**: ~25 minutes

---

## 🎯 SUCCESS CRITERIA

After implementing these fixes, you should see:

✅ **curl test passes** - CORS headers present
✅ **Browser test passes** - fetch() succeeds
✅ **https://yoraa.in loads** - No console errors
✅ **Google Sign-In works** - Users can authenticate
✅ **Phone Auth works** - Users can authenticate
✅ **Categories load** - Homepage displays products
✅ **Cart works** - Add/remove items
✅ **Wishlist works** - Add/remove items
✅ **Full site functionality** - Production ready! 🎉

---

**Document Version**: 1.0  
**Last Updated**: October 23, 2025  
**Status**: ⏳ Awaiting Backend Implementation
