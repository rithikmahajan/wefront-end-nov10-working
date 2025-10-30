# ✅ Backend CORS Deployment Checklist

## 📋 Document Overview

**Purpose**: Pre-deployment verification checklist for CORS configuration.

**Audience**: Backend developers, DevOps engineers, Release managers.

**When to Use**: Before deploying CORS changes to production.

---

## 🎯 Pre-Deployment Checklist

### Phase 1: Code Review & Validation

#### ✅ 1.1 CORS Package Installation
- [ ] `cors` package installed (`npm install cors --save`)
- [ ] Package appears in `package.json` dependencies
- [ ] Package version is recent (2.8.5 or newer)
- [ ] No conflicting CORS packages installed

**Verification:**
```bash
npm list cors
cat package.json | grep cors
```

---

#### ✅ 1.2 CORS Configuration

- [ ] CORS middleware imported at top of server file
- [ ] `allowedOrigins` includes production domains:
  - [ ] `https://yoraa.in`
  - [ ] `https://www.yoraa.in`
- [ ] Development origins included (optional):
  - [ ] `http://localhost:5173`
  - [ ] `http://localhost:3000`
- [ ] `credentials: true` is set
- [ ] `methods` includes all needed HTTP methods
- [ ] `allowedHeaders` includes required headers:
  - [ ] `Content-Type`
  - [ ] `Authorization`
  - [ ] `X-Requested-With`
  - [ ] `Accept`
  - [ ] `Origin`
- [ ] `maxAge` is set (recommended: 86400 for 24 hours)
- [ ] `optionsSuccessStatus` is set to 204

**Verification:**
```bash
grep -A 20 "corsOptions" server.js
```

---

#### ✅ 1.3 Middleware Placement

- [ ] CORS middleware placed AFTER body parsers
- [ ] CORS middleware placed BEFORE route definitions
- [ ] CORS middleware placed BEFORE authentication middleware
- [ ] `app.options('*', cors())` handler present
- [ ] No duplicate CORS configurations

**Correct Order:**
```javascript
// 1. Imports
const express = require('express');
const cors = require('cors');

// 2. App initialization
const app = express();

// 3. Body parsers
app.use(express.json());

// 4. CORS (BEFORE routes!)
app.use(cors(corsOptions));
app.options('*', cors(corsOptions));

// 5. Routes
app.get('/api/...', handler);
```

---

#### ✅ 1.4 Route-Specific Checks

- [ ] Public endpoints don't require auth for OPTIONS
- [ ] Authentication middleware skips OPTIONS requests
- [ ] Error handlers preserve CORS headers
- [ ] 404 handler preserves CORS headers
- [ ] All API routes return CORS headers

**Verification:**
```javascript
// Auth middleware should skip OPTIONS
app.use((req, res, next) => {
  if (req.method === 'OPTIONS') {
    return next();
  }
  authMiddleware(req, res, next);
});
```

---

### Phase 2: Local Testing

#### ✅ 2.1 Server Startup

- [ ] Server starts without errors
- [ ] No CORS-related warnings in console
- [ ] Server listens on correct port
- [ ] Health check endpoint responds

**Verification:**
```bash
npm start
# or
node server.js

# Check logs for errors
```

---

#### ✅ 2.2 OPTIONS Request Testing

- [ ] OPTIONS returns 204 or 200
- [ ] OPTIONS returns CORS headers
- [ ] OPTIONS doesn't require authentication
- [ ] OPTIONS response includes all allowed methods
- [ ] OPTIONS response includes all allowed headers

**Verification:**
```bash
curl -I -X OPTIONS http://localhost:8080/api/categories \
  -H "Origin: https://yoraa.in" \
  -H "Access-Control-Request-Method: GET"
```

**Expected Response:**
```http
HTTP/1.1 204 No Content
access-control-allow-origin: https://yoraa.in
access-control-allow-methods: GET, POST, PUT, DELETE, PATCH, OPTIONS
access-control-allow-headers: Content-Type, Authorization, X-Requested-With
access-control-allow-credentials: true
access-control-max-age: 86400
```

---

#### ✅ 2.3 GET Request Testing

- [ ] GET returns 200 (or appropriate status)
- [ ] GET returns CORS headers
- [ ] GET returns expected data
- [ ] CORS headers match requested origin

**Verification:**
```bash
curl -i http://localhost:8080/api/categories \
  -H "Origin: https://yoraa.in"
```

---

#### ✅ 2.4 POST Request Testing

- [ ] POST returns appropriate status
- [ ] POST returns CORS headers
- [ ] POST handles errors with CORS headers
- [ ] POST preflight (OPTIONS) works

**Verification:**
```bash
curl -i -X POST http://localhost:8080/api/auth/login/firebase \
  -H "Origin: https://yoraa.in" \
  -H "Content-Type: application/json" \
  -d '{"idToken":"test"}'
```

---

#### ✅ 2.5 Other Methods Testing

- [ ] PUT returns CORS headers
- [ ] PATCH returns CORS headers
- [ ] DELETE returns CORS headers

**Verification:**
```bash
# Test each method
curl -i -X PUT http://localhost:8080/api/cart/item/123 \
  -H "Origin: https://yoraa.in" \
  -H "Content-Type: application/json" \
  -d '{"quantity":2}'
```

---

#### ✅ 2.6 Origin Validation Testing

- [ ] Production origin allowed (`https://yoraa.in`)
- [ ] WWW subdomain allowed (`https://www.yoraa.in`)
- [ ] Unknown origins blocked (no CORS header)
- [ ] HTTP origins blocked in production config
- [ ] localhost origins allowed (in dev config only)

**Verification:**
```bash
# Test allowed origin
curl -I http://localhost:8080/api/categories -H "Origin: https://yoraa.in"
# Should show: access-control-allow-origin: https://yoraa.in

# Test blocked origin
curl -I http://localhost:8080/api/categories -H "Origin: https://malicious-site.com"
# Should NOT show: access-control-allow-origin header
```

---

#### ✅ 2.7 Credentials Testing

- [ ] `Access-Control-Allow-Credentials: true` header present
- [ ] Cookies can be sent/received (if used)
- [ ] Authorization headers work

**Verification:**
```bash
curl -i http://localhost:8080/api/cart \
  -H "Origin: https://yoraa.in" \
  -H "Authorization: Bearer test-token"

# Should include:
# access-control-allow-credentials: true
```

---

### Phase 3: Staging/Production Deployment

#### ✅ 3.1 Pre-Deployment

- [ ] Code reviewed by peer
- [ ] All local tests passed
- [ ] Git branch up to date
- [ ] package.json updated
- [ ] Environment variables configured
- [ ] Deployment plan documented
- [ ] Rollback plan prepared

---

#### ✅ 3.2 Deployment Steps

- [ ] SSH into production server
- [ ] Backup current configuration
- [ ] Pull latest code (or upload files)
- [ ] Run `npm install` (install new dependencies)
- [ ] Verify CORS configuration in deployed code
- [ ] Restart application server
- [ ] Verify server started successfully
- [ ] Check for startup errors in logs

**Commands:**
```bash
# Backup
cp server.js server.js.backup.$(date +%Y%m%d_%H%M%S)

# Deploy
git pull origin main  # or your deployment method
npm install
pm2 restart yoraa-backend

# Verify
pm2 status
pm2 logs yoraa-backend --lines 50
```

---

#### ✅ 3.3 Post-Deployment Verification

- [ ] Server is running (pm2 status)
- [ ] No errors in logs
- [ ] Health check endpoint responds
- [ ] Production API is accessible

**Commands:**
```bash
pm2 status
pm2 logs yoraa-backend --lines 20 --err
curl https://api.yoraa.in.net/health
```

---

#### ✅ 3.4 Production CORS Testing

- [ ] OPTIONS request test passes
- [ ] GET request test passes
- [ ] POST request test passes
- [ ] Production origin allowed
- [ ] WWW subdomain allowed
- [ ] Malicious origins blocked
- [ ] Credentials working

**Commands:**
```bash
# Test OPTIONS
curl -I -X OPTIONS https://api.yoraa.in.net/api/categories \
  -H "Origin: https://yoraa.in" \
  -H "Access-Control-Request-Method: GET"

# Test GET
curl -I https://api.yoraa.in.net/api/categories \
  -H "Origin: https://yoraa.in"

# Test POST
curl -I -X POST https://api.yoraa.in.net/api/auth/login/firebase \
  -H "Origin: https://yoraa.in" \
  -H "Content-Type: application/json" \
  -d '{"idToken":"test"}'
```

---

#### ✅ 3.5 Browser Testing

- [ ] Open production frontend (https://yoraa.in)
- [ ] Open browser DevTools (F12)
- [ ] Check Console for CORS errors
- [ ] No CORS errors appear
- [ ] API calls complete successfully
- [ ] Login works
- [ ] Data loads (categories, cart, wishlist)

**Browser Console Test:**
```javascript
// Run in browser console at https://yoraa.in
fetch('https://api.yoraa.in.net/api/categories')
  .then(r => r.json())
  .then(d => console.log('✅ Success:', d))
  .catch(e => console.error('❌ Error:', e));
```

---

#### ✅ 3.6 Network Tab Verification

- [ ] Open Network tab in DevTools
- [ ] Filter by XHR/Fetch
- [ ] Click on an API request
- [ ] Verify Response Headers include:
  - [ ] `access-control-allow-origin: https://yoraa.in`
  - [ ] `access-control-allow-credentials: true`
- [ ] Verify Request Headers include:
  - [ ] `origin: https://yoraa.in`

---

### Phase 4: Integration Testing

#### ✅ 4.1 Authentication Flow

- [ ] Google Sign-In button works
- [ ] Login popup opens
- [ ] Login completes without CORS errors
- [ ] User data loads after login
- [ ] Session persists after page reload
- [ ] Logout works

---

#### ✅ 4.2 API Endpoints

- [ ] Categories endpoint works
- [ ] Products endpoint works
- [ ] Cart endpoint works (authenticated)
- [ ] Wishlist endpoint works (authenticated)
- [ ] User profile endpoint works (authenticated)
- [ ] Address management works (authenticated)
- [ ] Order creation works (authenticated)

---

#### ✅ 4.3 Error Handling

- [ ] 400 errors include CORS headers
- [ ] 401 errors include CORS headers
- [ ] 404 errors include CORS headers
- [ ] 500 errors include CORS headers
- [ ] Error messages display correctly in frontend

---

#### ✅ 4.4 Cross-Browser Testing

Test in multiple browsers:
- [ ] Chrome (latest)
- [ ] Firefox (latest)
- [ ] Safari (latest)
- [ ] Edge (latest)
- [ ] Mobile Chrome (iOS)
- [ ] Mobile Safari (iOS)

---

### Phase 5: Monitoring & Validation

#### ✅ 5.1 Logging Setup

- [ ] CORS requests are logged
- [ ] Blocked origins are logged
- [ ] Error rates are monitored
- [ ] Response times are monitored

**Log Configuration:**
```javascript
app.use((req, res, next) => {
  const origin = req.headers.origin;
  if (origin) {
    console.log(`📡 CORS: ${origin} → ${req.method} ${req.path}`);
  }
  next();
});
```

---

#### ✅ 5.2 Metrics & Alerts

- [ ] Set up alert for high CORS error rate
- [ ] Monitor API response times
- [ ] Track successful CORS requests
- [ ] Monitor preflight request volume

---

#### ✅ 5.3 Documentation

- [ ] CORS configuration documented
- [ ] Allowed origins documented
- [ ] Troubleshooting guide accessible
- [ ] Team notified of changes

---

### Phase 6: Security Validation

#### ✅ 6.1 Security Checks

- [ ] Only specific origins allowed (no wildcards)
- [ ] HTTP origins blocked in production
- [ ] Credentials only enabled when needed
- [ ] No sensitive data in CORS headers
- [ ] Rate limiting in place
- [ ] Input validation not bypassed

---

#### ✅ 6.2 Origin Whitelist Review

- [ ] All allowed origins are legitimate
- [ ] No test/dev origins in production config
- [ ] No wildcard patterns used
- [ ] Origins are HTTPS (not HTTP)
- [ ] Subdomains are intentional

---

#### ✅ 6.3 Penetration Testing (Optional)

- [ ] Test with various malicious origins
- [ ] Test header injection attempts
- [ ] Test for CORS misconfiguration vulnerabilities
- [ ] Verify credentials can't be stolen

---

## 🚨 Go/No-Go Decision Criteria

### ✅ GO - Safe to Deploy

**All of these must be TRUE:**
- ✅ All Phase 1 (Code Review) items checked
- ✅ All Phase 2 (Local Testing) items passed
- ✅ CORS package installed and configured
- ✅ Origin whitelist includes production domains
- ✅ Credentials enabled if needed
- ✅ Backup plan ready
- ✅ Team notified

### ❌ NO-GO - Do NOT Deploy

**Any of these is TRUE:**
- ❌ Local tests failing
- ❌ CORS configuration incomplete
- ❌ Origin wildcard (`*`) used with credentials
- ❌ No backup plan
- ❌ Peer review not completed

---

## 📊 Post-Deployment Monitoring (First 24 Hours)

### Hour 1: Critical Monitoring

- [ ] Check error logs every 15 minutes
- [ ] Monitor CORS error rate
- [ ] Verify API response times normal
- [ ] Check user login success rate

### Hours 2-4: Active Monitoring

- [ ] Check error logs hourly
- [ ] Monitor API performance
- [ ] Verify no CORS-related support tickets

### Hours 5-24: Passive Monitoring

- [ ] Review logs every 4 hours
- [ ] Check metrics dashboard
- [ ] Confirm no unusual patterns

---

## 🔄 Rollback Procedure

### If Issues Arise:

1. **Identify the Problem**
   ```bash
   pm2 logs yoraa-backend --lines 100
   curl -I https://api.yoraa.in.net/api/categories -H "Origin: https://yoraa.in"
   ```

2. **Restore Backup**
   ```bash
   cp server.js.backup.[timestamp] server.js
   pm2 restart yoraa-backend
   ```

3. **Verify Rollback**
   ```bash
   curl -I https://api.yoraa.in.net/api/categories -H "Origin: https://yoraa.in"
   ```

4. **Notify Team**
   - Inform team of rollback
   - Document issue
   - Schedule postmortem

---

## 📝 Sign-Off Sheet

### Deployment Information

| Item | Value |
|------|-------|
| **Deployment Date** | _________________ |
| **Deployed By** | _________________ |
| **Version/Commit** | _________________ |
| **Environment** | Production |
| **Backend URL** | https://api.yoraa.in.net |
| **Frontend URL** | https://yoraa.in |

### Checklist Completion

- [ ] Phase 1: Code Review (100% complete)
- [ ] Phase 2: Local Testing (100% complete)
- [ ] Phase 3: Production Deployment (100% complete)
- [ ] Phase 4: Integration Testing (100% complete)
- [ ] Phase 5: Monitoring Setup (100% complete)
- [ ] Phase 6: Security Validation (100% complete)

### Approvals

| Role | Name | Signature | Date |
|------|------|-----------|------|
| **Developer** | __________ | __________ | _____ |
| **Reviewer** | __________ | __________ | _____ |
| **DevOps** | __________ | __________ | _____ |
| **QA** | __________ | __________ | _____ |

---

## 📚 Related Documentation

- `BACKEND_CORS_SETUP_GUIDE.md` - Setup instructions
- `BACKEND_NGINX_CORS_CONFIG.md` - Nginx configuration
- `BACKEND_CORS_TESTING.md` - Testing procedures
- `BACKEND_TROUBLESHOOTING.md` - Troubleshooting guide

---

## 🆘 Emergency Contacts

| Role | Contact |
|------|---------|
| **Backend Lead** | _________________ |
| **DevOps Lead** | _________________ |
| **On-Call Engineer** | _________________ |

---

## 📈 Success Metrics

After deployment, track these metrics:

| Metric | Target | Actual |
|--------|--------|--------|
| CORS Error Rate | < 0.1% | _____ |
| API Response Time | < 200ms | _____ |
| Login Success Rate | > 99% | _____ |
| API Availability | > 99.9% | _____ |

---

**Last Updated**: October 23, 2025  
**Version**: 1.0  
**Document Owner**: Backend Team

---

## ✅ Final Verification

**Before marking deployment as COMPLETE:**

```bash
# Run this final verification script
./test-cors.sh

# All tests should pass:
# ✅ Preflight OPTIONS - Categories
# ✅ GET Request - Categories
# ✅ POST Request - Auth
# ✅ WWW Subdomain
# ✅ Blocked Origin (Security)
# ✅ Credentials Support
#
# 🎉 All tests passed!
```

**If all tests pass, deployment is SUCCESSFUL!** ✅
