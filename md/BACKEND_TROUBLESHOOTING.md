# 🔧 Backend CORS Troubleshooting Guide

## 📋 Document Overview

**Purpose**: Diagnose and fix common CORS-related issues on the Yoraa backend API.

**Audience**: Backend developers, DevOps engineers troubleshooting CORS problems.

**Prerequisites**: Basic understanding of CORS concepts.

---

## 🚨 Common CORS Error Messages

### Error 1: No 'Access-Control-Allow-Origin' header

**Full Error:**
```
Access to XMLHttpRequest at 'https://api.yoraa.in.net/api/categories' 
from origin 'https://yoraa.in' has been blocked by CORS policy: 
No 'Access-Control-Allow-Origin' header is present on the requested resource.
```

**Meaning**: The backend is not sending any CORS headers at all.

**Root Causes:**
1. CORS middleware not installed
2. CORS middleware not configured
3. CORS middleware placed after routes
4. Server not restarted after changes
5. Wrong server file being executed

**Solutions:**

#### Solution 1: Install CORS Package
```bash
ssh root@185.193.19.244
cd /path/to/yoraa-backend
npm install cors --save
pm2 restart all
```

#### Solution 2: Check CORS Configuration Placement
```bash
# View your server file
cat server.js | grep -n "cors\|app.use\|app.get"

# CORS should appear BEFORE route definitions
# Correct order:
# 1. const cors = require('cors')
# 2. app.use(cors(...))
# 3. app.get('/api/...')
```

#### Solution 3: Verify Server is Running
```bash
pm2 list
pm2 logs yoraa-backend --lines 50

# Look for "Server running" or similar message
```

#### Solution 4: Test Directly
```bash
curl -I https://api.yoraa.in.net/api/categories -H "Origin: https://yoraa.in"

# Should show access-control-allow-origin header
# If not present, CORS is not configured
```

---

### Error 2: Origin Not Allowed

**Full Error:**
```
Access to XMLHttpRequest at 'https://api.yoraa.in.net/api/categories' 
from origin 'https://yoraa.in' has been blocked by CORS policy: 
The 'Access-Control-Allow-Origin' header has a value 'https://other-domain.com' 
that is not equal to the supplied origin.
```

**Meaning**: CORS is working, but your origin is not in the allowed list.

**Root Causes:**
1. Origin not in `allowedOrigins` array
2. Typo in domain name
3. HTTP vs HTTPS mismatch
4. Missing www subdomain variant

**Solutions:**

#### Solution 1: Check Allowed Origins
```javascript
// In your server.js, verify this list:
const allowedOrigins = [
  'https://yoraa.in',        // ✅ Add this
  'https://www.yoraa.in',    // ✅ Add this
  // NOT 'http://yoraa.in'   // ❌ Wrong protocol
  // NOT 'https://yoraa.in/' // ❌ Trailing slash
];
```

#### Solution 2: Add Missing Origin
```javascript
// If www subdomain is missing, add it:
const corsOptions = {
  origin: function (origin, callback) {
    const allowedOrigins = [
      'https://yoraa.in',
      'https://www.yoraa.in',  // Add this line
      'http://localhost:5173'
    ];
    // ... rest of config
  }
};
```

#### Solution 3: Debug Origin Value
```javascript
// Add logging to see what origin is being sent
app.use((req, res, next) => {
  console.log('Received origin:', req.headers.origin);
  next();
});

// Then check logs:
// pm2 logs yoraa-backend
```

---

### Error 3: Credentials Not Allowed

**Full Error:**
```
Access to XMLHttpRequest at 'https://api.yoraa.in.net/api/cart' 
from origin 'https://yoraa.in' has been blocked by CORS policy: 
The value of the 'Access-Control-Allow-Credentials' header in the response 
is '' which must be 'true' when the request's credentials mode is 'include'.
```

**Meaning**: Frontend is sending credentials, but backend doesn't allow them.

**Root Causes:**
1. `credentials: true` not set in CORS config
2. Using `origin: '*'` (wildcards don't work with credentials)
3. CORS configuration not applied

**Solutions:**

#### Solution 1: Enable Credentials
```javascript
const corsOptions = {
  origin: ['https://yoraa.in', 'https://www.yoraa.in'],
  credentials: true,  // ✅ Add this line
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With']
};

app.use(cors(corsOptions));
```

#### Solution 2: Remove Wildcard Origin
```javascript
// ❌ WRONG - wildcards don't work with credentials
const corsOptions = {
  origin: '*',
  credentials: true  // This will fail!
};

// ✅ CORRECT - use specific origins
const corsOptions = {
  origin: ['https://yoraa.in', 'https://www.yoraa.in'],
  credentials: true  // This works!
};
```

#### Solution 3: Verify in Response
```bash
curl -I https://api.yoraa.in.net/api/cart -H "Origin: https://yoraa.in"

# Should show:
# access-control-allow-credentials: true
```

---

### Error 4: Preflight Request Failed

**Full Error:**
```
Access to XMLHttpRequest at 'https://api.yoraa.in.net/api/auth/login/firebase' 
from origin 'https://yoraa.in' has been blocked by CORS policy: 
Response to preflight request doesn't pass access control check: 
No 'Access-Control-Allow-Origin' header is present on the requested resource.
```

**Meaning**: OPTIONS preflight request is failing.

**Root Causes:**
1. OPTIONS method not handled
2. OPTIONS returns 404/405
3. Authentication middleware blocking OPTIONS
4. Missing `app.options()` handler

**Solutions:**

#### Solution 1: Add OPTIONS Handler
```javascript
// Add this AFTER cors middleware
app.options('*', cors(corsOptions));

// Or for specific routes
app.options('/api/*', cors(corsOptions));
```

#### Solution 2: Don't Authenticate OPTIONS
```javascript
// ❌ WRONG - applying auth to OPTIONS
app.use(authMiddleware);  // This blocks OPTIONS!

// ✅ CORRECT - skip auth for OPTIONS
app.use((req, res, next) => {
  if (req.method === 'OPTIONS') {
    return next();  // Skip auth for OPTIONS
  }
  authMiddleware(req, res, next);
});
```

#### Solution 3: Test OPTIONS Manually
```bash
curl -I -X OPTIONS https://api.yoraa.in.net/api/auth/login/firebase \
  -H "Origin: https://yoraa.in" \
  -H "Access-Control-Request-Method: POST" \
  -H "Access-Control-Request-Headers: Content-Type"

# Should return 204 or 200 with CORS headers
# NOT 404 or 405
```

---

### Error 5: Method Not Allowed

**Full Error:**
```
Access to XMLHttpRequest at 'https://api.yoraa.in.net/api/cart' 
from origin 'https://yoraa.in' has been blocked by CORS policy: 
Method PUT is not allowed by Access-Control-Allow-Methods in preflight response.
```

**Meaning**: The HTTP method (PUT/PATCH/DELETE) is not in allowed methods.

**Root Causes:**
1. `methods` array incomplete
2. Typo in method name
3. Method not supported by backend

**Solutions:**

#### Solution 1: Add Missing Methods
```javascript
const corsOptions = {
  origin: ['https://yoraa.in', 'https://www.yoraa.in'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],  // ✅ Add all needed
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With']
};
```

#### Solution 2: Verify Allowed Methods
```bash
curl -I -X OPTIONS https://api.yoraa.in.net/api/cart \
  -H "Origin: https://yoraa.in" \
  -H "Access-Control-Request-Method: PUT"

# Check response:
# access-control-allow-methods: GET, POST, PUT, DELETE, PATCH, OPTIONS
```

---

### Error 6: Header Not Allowed

**Full Error:**
```
Access to XMLHttpRequest at 'https://api.yoraa.in.net/api/cart' 
from origin 'https://yoraa.in' has been blocked by CORS policy: 
Request header field authorization is not allowed by Access-Control-Allow-Headers 
in preflight response.
```

**Meaning**: Frontend is sending a header that backend doesn't allow.

**Root Causes:**
1. `allowedHeaders` array incomplete
2. Case sensitivity mismatch
3. Custom headers not included

**Solutions:**

#### Solution 1: Add Missing Headers
```javascript
const corsOptions = {
  origin: ['https://yoraa.in', 'https://www.yoraa.in'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: [
    'Content-Type',
    'Authorization',       // ✅ For auth tokens
    'X-Requested-With',    // ✅ Common header
    'Accept',              // ✅ Common header
    'Origin',              // ✅ CORS header
    'X-Auth-Token'         // ✅ Any custom headers
  ]
};
```

#### Solution 2: Check Case Sensitivity
```javascript
// Headers are case-insensitive in HTTP
// But list them as they appear in requests
allowedHeaders: [
  'Content-Type',    // Not 'content-type'
  'Authorization',   // Not 'authorization'
  'X-Requested-With' // Not 'x-requested-with'
]
```

---

## 🔍 Diagnostic Checklist

### Step 1: Is CORS Installed?

```bash
ssh root@185.193.19.244
cd /path/to/yoraa-backend
npm list cors

# Expected output:
# yoraa-backend@1.0.0 /path/to/yoraa-backend
# └── cors@2.8.5
```

**If not installed:**
```bash
npm install cors --save
```

---

### Step 2: Is CORS Configured in Code?

```bash
grep -n "require.*cors" server.js
grep -n "app.use.*cors" server.js

# Should show line numbers where cors is imported and used
```

**If not configured:**
See `BACKEND_CORS_SETUP_GUIDE.md` for configuration.

---

### Step 3: Is CORS Before Routes?

```bash
cat server.js | grep -n "cors\|app.get\|app.post" | head -20

# Output should show:
# Line 5: const cors = require('cors')
# Line 15: app.use(cors(...))
# Line 25: app.get('/api/...')
#
# CORS must come BEFORE routes!
```

---

### Step 4: Is Server Restarted?

```bash
pm2 list

# Check uptime - if very long, might be old code
# Restart:
pm2 restart yoraa-backend
```

---

### Step 5: Is Server Actually Listening?

```bash
# Check if port is open
sudo lsof -i :8080

# Or
sudo netstat -tlnp | grep 8080

# Should show node process
```

---

### Step 6: Test from Server Itself

```bash
# Test locally on server
curl -I http://localhost:8080/api/categories

# Should return 200 with data
```

---

### Step 7: Test CORS from Outside

```bash
# From your local machine
curl -I https://api.yoraa.in.net/api/categories \
  -H "Origin: https://yoraa.in"

# Should show access-control-allow-origin header
```

---

## 🛠️ Advanced Troubleshooting

### Issue: CORS Works Sometimes, Not Always

**Symptoms**: 
- Works in development, fails in production
- Works for some endpoints, not others
- Works for some users, not others

**Possible Causes:**
1. **Multiple server instances**: Different instances have different configs
2. **Caching**: Browser or CDN caching old responses
3. **Load balancer**: Not all backend servers configured the same
4. **Conditional logic**: CORS only applied to certain routes

**Solutions:**

#### Check All Server Instances
```bash
pm2 list  # Shows all running instances

# Restart all to ensure same config
pm2 restart all
```

#### Clear All Caches
```bash
# Browser: Ctrl+Shift+Delete (clear all)
# CDN: Purge cache if using CloudFlare/etc
# Nginx: 
sudo rm -rf /var/cache/nginx/*
sudo systemctl reload nginx
```

#### Verify Consistent Config
```bash
# Check all server files
find . -name "server.js" -o -name "app.js" | while read file; do
  echo "=== $file ==="
  grep -A 5 "cors" "$file"
done
```

---

### Issue: Nginx Interfering with CORS

**Symptoms**:
- CORS headers appear doubled
- CORS headers conflict
- Some requests work, others don't

**Diagnosis:**
```bash
# Check if Nginx is modifying headers
curl -I https://api.yoraa.in.net/api/categories -H "Origin: https://yoraa.in" -v

# Look for duplicate headers:
# access-control-allow-origin: https://yoraa.in
# access-control-allow-origin: *
```

**Solutions:**

#### Option 1: CORS in Nginx Only
Remove CORS from Node.js, handle in Nginx only.
See `BACKEND_NGINX_CORS_CONFIG.md`

#### Option 2: CORS in Node.js Only
Remove CORS headers from Nginx config:
```bash
sudo nano /etc/nginx/sites-available/yoraa-api

# Remove any add_header 'Access-Control-*' lines
sudo nginx -t
sudo systemctl reload nginx
```

#### Option 3: Check Which is Active
```bash
# Temporarily stop Nginx
sudo systemctl stop nginx

# Test backend directly
curl -I http://localhost:8080/api/categories -H "Origin: https://yoraa.in"

# If CORS headers appear, Node.js is handling it
# If not, Nginx was handling it

# Restart Nginx
sudo systemctl start nginx
```

---

### Issue: CORS Works in Postman, Not Browser

**Explanation**: This is normal! Postman doesn't enforce CORS.

**Why**: CORS is a browser security feature. Postman, curl, and mobile apps bypass it.

**Solution**: This means your API works, but CORS headers are missing.
- Test with browser console (see `BACKEND_CORS_TESTING.md`)
- Verify CORS headers are present in response

---

### Issue: CORS Error Only on Login

**Symptoms**:
- Other API calls work fine
- Login endpoint specifically fails
- Error mentions "preflight" or "OPTIONS"

**Causes**:
1. Login endpoint has auth middleware that blocks OPTIONS
2. Login endpoint uses POST (requires preflight)
3. Login endpoint doesn't return CORS headers on error

**Solutions:**

#### Check Auth Middleware
```javascript
// ❌ WRONG
app.post('/api/auth/login/firebase', authMiddleware, (req, res) => {
  // This blocks OPTIONS if authMiddleware doesn't skip it
});

// ✅ CORRECT
app.post('/api/auth/login/firebase', (req, res) => {
  // No auth needed for login endpoint!
  // Authenticate the user, not the endpoint
});
```

#### Ensure Error Responses Include CORS
```javascript
// Make sure errors also include CORS headers
app.post('/api/auth/login/firebase', async (req, res) => {
  try {
    // Your login logic
  } catch (error) {
    // CORS headers are automatically added if using cors() middleware
    res.status(401).json({ error: 'Invalid credentials' });
  }
});
```

---

## 📋 Quick Diagnostic Commands

Copy these to quickly diagnose issues:

```bash
# 1. Check if cors package is installed
npm list cors

# 2. Check CORS in code
grep -n "cors" server.js

# 3. Check if server is running
pm2 status

# 4. Check server logs
pm2 logs yoraa-backend --lines 50

# 5. Test OPTIONS request
curl -I -X OPTIONS https://api.yoraa.in.net/api/categories \
  -H "Origin: https://yoraa.in"

# 6. Test GET request  
curl -I https://api.yoraa.in.net/api/categories \
  -H "Origin: https://yoraa.in"

# 7. Test POST request
curl -I -X POST https://api.yoraa.in.net/api/auth/login/firebase \
  -H "Origin: https://yoraa.in" \
  -H "Content-Type: application/json" \
  -d '{"idToken":"test"}'

# 8. Check Nginx status (if using)
sudo systemctl status nginx

# 9. Check Nginx logs (if using)
sudo tail -n 50 /var/log/nginx/error.log

# 10. Test backend directly (on server)
curl -I http://localhost:8080/api/categories
```

---

## 🚑 Emergency Fixes

### Quick Fix 1: Minimal CORS Config

If nothing works, try this minimal configuration:

```javascript
const cors = require('cors');

// Simplest possible CORS - allow everything (temporary!)
app.use(cors({
  origin: true,  // Reflect any origin
  credentials: true
}));

app.options('*', cors());
```

**⚠️ WARNING**: This is NOT secure! Only use for testing.

---

### Quick Fix 2: Restart Everything

```bash
# On Contabo server
pm2 restart all
sudo systemctl reload nginx  # if using Nginx

# Wait 30 seconds, then test
curl -I https://api.yoraa.in.net/api/categories -H "Origin: https://yoraa.in"
```

---

### Quick Fix 3: Enable CORS Logging

```javascript
// Add this to see exactly what's happening
app.use((req, res, next) => {
  console.log('=== CORS Debug ===');
  console.log('Method:', req.method);
  console.log('Path:', req.path);
  console.log('Origin:', req.headers.origin);
  console.log('==================');
  next();
});

app.use(cors(corsOptions));

// Then check logs:
// pm2 logs yoraa-backend
```

---

## 📞 When to Ask for Help

Contact DevOps or senior developers if:

1. ✅ You've followed this guide
2. ✅ CORS package is installed
3. ✅ Configuration looks correct
4. ✅ Server has been restarted
5. ✅ curl shows CORS headers are present
6. ❌ Browser still shows CORS errors

Provide this information:
- Screenshots of browser console errors
- Output of diagnostic commands above
- Current CORS configuration code
- PM2 logs: `pm2 logs yoraa-backend --lines 100 > logs.txt`

---

## 📚 Related Documentation

- `BACKEND_CORS_SETUP_GUIDE.md` - Initial CORS setup
- `BACKEND_NGINX_CORS_CONFIG.md` - Nginx-specific configuration
- `BACKEND_CORS_TESTING.md` - Testing procedures
- `BACKEND_DEPLOYMENT_CHECKLIST.md` - Pre-deployment checks

---

**Last Updated**: October 23, 2025  
**Version**: 1.0  
**Document Owner**: Backend Team
