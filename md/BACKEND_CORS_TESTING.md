# 🧪 Backend CORS Testing & Validation Guide

## 📋 Document Overview

**Purpose**: Comprehensive testing procedures to verify CORS configuration is working correctly.

**Audience**: Backend developers, QA engineers, DevOps team.

**Prerequisites**: CORS configuration must be deployed before running these tests.

---

## 🎯 Testing Objectives

This guide covers testing for:
- ✅ Preflight OPTIONS requests
- ✅ GET requests with CORS
- ✅ POST requests with CORS
- ✅ PUT/PATCH/DELETE requests with CORS
- ✅ Origin whitelist validation (security)
- ✅ Credentials handling
- ✅ Error scenarios

---

## 🛠️ Testing Tools

### Required Tools

```bash
# Install curl (usually pre-installed)
curl --version

# Install httpie (optional, prettier output)
pip install httpie
# or
brew install httpie

# Install jq for JSON parsing (optional)
brew install jq
# or
apt-get install jq
```

---

## 📝 Test Suite 1: Preflight OPTIONS Requests

### Test 1.1: Basic OPTIONS Request

**Purpose**: Verify server responds to preflight requests.

```bash
curl -i -X OPTIONS https://api.yoraa.in.net/api/categories \
  -H "Origin: https://yoraa.in" \
  -H "Access-Control-Request-Method: GET"
```

**Expected Response:**
```http
HTTP/2 204
access-control-allow-origin: https://yoraa.in
access-control-allow-methods: GET, POST, PUT, DELETE, PATCH, OPTIONS
access-control-allow-credentials: true
access-control-max-age: 86400
content-length: 0
```

**✅ Pass Criteria:**
- Status code is 204 or 200
- `access-control-allow-origin` header is present
- Origin matches `https://yoraa.in`
- `access-control-allow-credentials: true` is present

**❌ Fail Indicators:**
- Status code is 404, 405, or 500
- Missing `access-control-allow-origin` header
- CORS headers not present

---

### Test 1.2: OPTIONS with Multiple Headers

**Purpose**: Verify complex preflight requests work.

```bash
curl -i -X OPTIONS https://api.yoraa.in.net/api/auth/login/firebase \
  -H "Origin: https://yoraa.in" \
  -H "Access-Control-Request-Method: POST" \
  -H "Access-Control-Request-Headers: Content-Type, Authorization, X-Requested-With"
```

**Expected Response:**
```http
HTTP/2 204
access-control-allow-origin: https://yoraa.in
access-control-allow-methods: GET, POST, PUT, DELETE, PATCH, OPTIONS
access-control-allow-headers: Content-Type, Authorization, X-Requested-With, Accept, Origin
access-control-allow-credentials: true
```

**✅ Pass Criteria:**
- All requested headers are allowed
- All requested methods are allowed

---

### Test 1.3: OPTIONS from www Subdomain

**Purpose**: Verify www subdomain is allowed.

```bash
curl -i -X OPTIONS https://api.yoraa.in.net/api/categories \
  -H "Origin: https://www.yoraa.in" \
  -H "Access-Control-Request-Method: GET"
```

**Expected Response:**
```http
HTTP/2 204
access-control-allow-origin: https://www.yoraa.in
```

**✅ Pass Criteria:**
- Origin reflects `https://www.yoraa.in`

---

## 📝 Test Suite 2: Actual Requests with CORS

### Test 2.1: GET Request - Categories

**Purpose**: Verify GET requests include CORS headers.

```bash
curl -i https://api.yoraa.in.net/api/categories \
  -H "Origin: https://yoraa.in" \
  -H "Accept: application/json"
```

**Expected Response:**
```http
HTTP/2 200
access-control-allow-origin: https://yoraa.in
access-control-allow-credentials: true
content-type: application/json

[{"id":1,"name":"Electronics","slug":"electronics",...}]
```

**✅ Pass Criteria:**
- Status code is 200
- CORS headers present
- Valid JSON response

---

### Test 2.2: POST Request - Firebase Authentication

**Purpose**: Verify POST requests work with CORS.

```bash
curl -i -X POST https://api.yoraa.in.net/api/auth/login/firebase \
  -H "Origin: https://yoraa.in" \
  -H "Content-Type: application/json" \
  -H "Accept: application/json" \
  -d '{
    "idToken": "test-token-for-cors-validation"
  }'
```

**Expected Response:**
```http
HTTP/2 400 or 401
access-control-allow-origin: https://yoraa.in
access-control-allow-credentials: true
content-type: application/json

{"error":"Invalid token"} or similar
```

**✅ Pass Criteria:**
- CORS headers present even on error responses
- Status code indicates auth validation (400/401)
- Error response is valid JSON

**Note**: 400/401 is expected with invalid token. We're testing CORS, not authentication.

---

### Test 2.3: GET Request - Cart (Authenticated)

**Purpose**: Verify authenticated endpoints return CORS headers.

```bash
curl -i https://api.yoraa.in.net/api/cart \
  -H "Origin: https://yoraa.in" \
  -H "Authorization: Bearer YOUR_TEST_TOKEN_HERE" \
  -H "Accept: application/json"
```

**Expected Response (without valid token):**
```http
HTTP/2 401
access-control-allow-origin: https://yoraa.in
access-control-allow-credentials: true

{"error":"Unauthorized"}
```

**✅ Pass Criteria:**
- CORS headers present even on 401
- Credentials requirement is enforced

---

### Test 2.4: PUT Request - Update Cart

**Purpose**: Verify PUT requests include CORS headers.

```bash
curl -i -X PUT https://api.yoraa.in.net/api/cart/item/123 \
  -H "Origin: https://yoraa.in" \
  -H "Content-Type: application/json" \
  -H "Accept: application/json" \
  -d '{
    "quantity": 2
  }'
```

**Expected Response:**
```http
HTTP/2 401 or 200
access-control-allow-origin: https://yoraa.in
access-control-allow-credentials: true
```

**✅ Pass Criteria:**
- CORS headers present

---

### Test 2.5: DELETE Request

**Purpose**: Verify DELETE requests include CORS headers.

```bash
curl -i -X DELETE https://api.yoraa.in.net/api/cart/item/123 \
  -H "Origin: https://yoraa.in" \
  -H "Accept: application/json"
```

**Expected Response:**
```http
HTTP/2 401 or 200
access-control-allow-origin: https://yoraa.in
access-control-allow-credentials: true
```

**✅ Pass Criteria:**
- CORS headers present

---

## 📝 Test Suite 3: Origin Validation (Security)

### Test 3.1: Blocked Origin

**Purpose**: Verify unauthorized origins are blocked.

```bash
curl -i https://api.yoraa.in.net/api/categories \
  -H "Origin: https://malicious-site.com" \
  -H "Accept: application/json"
```

**Expected Response:**
```http
HTTP/2 200
content-type: application/json

[{"id":1,...}]
```

**✅ Pass Criteria:**
- **NO** `access-control-allow-origin` header for malicious origin
- Data is returned (API works) but CORS blocks browser access
- Browser will block the response, but curl will show it

**❌ Fail Indicators:**
- `access-control-allow-origin: https://malicious-site.com` present
- `access-control-allow-origin: *` present

---

### Test 3.2: No Origin Header

**Purpose**: Verify requests without Origin header work (non-browser requests).

```bash
curl -i https://api.yoraa.in.net/api/categories \
  -H "Accept: application/json"
```

**Expected Response:**
```http
HTTP/2 200
content-type: application/json

[{"id":1,...}]
```

**✅ Pass Criteria:**
- Request succeeds
- CORS headers may or may not be present (both acceptable)

---

### Test 3.3: HTTP Origin (Should be Blocked in Production)

**Purpose**: Verify HTTP origins are blocked in production.

```bash
curl -i https://api.yoraa.in.net/api/categories \
  -H "Origin: http://yoraa.in" \
  -H "Accept: application/json"
```

**Expected Response:**
```http
HTTP/2 200
content-type: application/json

[data...]
```

**✅ Pass Criteria:**
- **NO** `access-control-allow-origin: http://yoraa.in` header
- Only HTTPS origins should be allowed

---

## 📝 Test Suite 4: Browser-Based Tests

### Test 4.1: Browser Console Test

**Steps:**
1. Open https://yoraa.in
2. Open browser DevTools (F12)
3. Go to Console tab
4. Run this code:

```javascript
// Test 1: GET request
fetch('https://api.yoraa.in.net/api/categories')
  .then(response => response.json())
  .then(data => {
    console.log('✅ GET Success:', data);
  })
  .catch(error => {
    console.error('❌ GET Failed:', error);
  });

// Test 2: POST request
fetch('https://api.yoraa.in.net/api/auth/login/firebase', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    idToken: 'test-token'
  })
})
  .then(response => {
    console.log('✅ POST response received (status may be 401):', response.status);
    return response.json();
  })
  .then(data => {
    console.log('Response data:', data);
  })
  .catch(error => {
    if (error.message.includes('CORS')) {
      console.error('❌ CORS Error:', error);
    } else {
      console.log('✅ No CORS error (request reached server)');
    }
  });

// Test 3: OPTIONS request (preflight)
fetch('https://api.yoraa.in.net/api/categories', {
  method: 'OPTIONS',
  headers: {
    'Access-Control-Request-Method': 'GET',
    'Access-Control-Request-Headers': 'Content-Type'
  }
})
  .then(response => {
    console.log('✅ OPTIONS request succeeded:', response.status);
  })
  .catch(error => {
    console.error('❌ OPTIONS failed:', error);
  });
```

**✅ Pass Criteria:**
- No CORS errors in console
- Requests complete (even if auth fails with 401)
- Console shows "✅ GET Success" and "✅ POST response received"

**❌ Fail Indicators:**
```
Access to fetch at 'https://api.yoraa.in.net/api/categories' from origin 'https://yoraa.in' 
has been blocked by CORS policy: No 'Access-Control-Allow-Origin' header is present
```

---

### Test 4.2: Network Tab Inspection

**Steps:**
1. Open https://yoraa.in
2. Open DevTools (F12)
3. Go to Network tab
4. Filter by XHR/Fetch
5. Trigger an API call (login, load products, etc.)
6. Click on the request
7. Go to Headers tab

**✅ Pass Criteria:**

**Response Headers should include:**
```
access-control-allow-origin: https://yoraa.in
access-control-allow-credentials: true
access-control-allow-methods: GET, POST, PUT, DELETE, PATCH, OPTIONS
```

**Request Headers should include:**
```
origin: https://yoraa.in
```

---

### Test 4.3: Test with Different Browsers

Run the same tests on:
- ✅ Chrome/Edge (Chromium-based)
- ✅ Firefox
- ✅ Safari

**Why**: Different browsers have slightly different CORS implementations.

---

## 📝 Test Suite 5: Error Scenarios

### Test 5.1: Malformed Request

**Purpose**: Verify CORS works even with bad requests.

```bash
curl -i -X POST https://api.yoraa.in.net/api/auth/login/firebase \
  -H "Origin: https://yoraa.in" \
  -H "Content-Type: application/json" \
  -d 'invalid-json'
```

**Expected Response:**
```http
HTTP/2 400
access-control-allow-origin: https://yoraa.in
```

**✅ Pass Criteria:**
- CORS headers present even on 400 error

---

### Test 5.2: Non-Existent Endpoint

**Purpose**: Verify CORS works on 404 responses.

```bash
curl -i https://api.yoraa.in.net/api/nonexistent \
  -H "Origin: https://yoraa.in"
```

**Expected Response:**
```http
HTTP/2 404
access-control-allow-origin: https://yoraa.in
```

**✅ Pass Criteria:**
- CORS headers present even on 404

---

### Test 5.3: Server Error

**Purpose**: Verify CORS works on 500 responses.

(You'll need to trigger a server error - skip if not possible)

**✅ Pass Criteria:**
- CORS headers should be present even on 5xx errors

---

## 📝 Test Suite 6: Performance & Load Testing

### Test 6.1: CORS Overhead Test

**Purpose**: Measure if CORS adds significant overhead.

```bash
# Without Origin header (baseline)
time curl -s -o /dev/null -w "%{http_code}\n" https://api.yoraa.in.net/api/categories

# With Origin header (CORS enabled)
time curl -s -o /dev/null -w "%{http_code}\n" \
  -H "Origin: https://yoraa.in" \
  https://api.yoraa.in.net/api/categories
```

**✅ Pass Criteria:**
- Time difference should be negligible (< 10ms)

---

### Test 6.2: Multiple Rapid Requests

**Purpose**: Verify CORS doesn't break under load.

```bash
# Run 100 requests
for i in {1..100}; do
  curl -s -o /dev/null -w "%{http_code}\n" \
    -H "Origin: https://yoraa.in" \
    https://api.yoraa.in.net/api/categories &
done
wait

echo "All requests completed"
```

**✅ Pass Criteria:**
- All requests return 200
- No CORS-related errors

---

## 📝 Test Suite 7: Automated Test Script

### Complete Test Script

Create a file `test-cors.sh`:

```bash
#!/bin/bash

# CORS Test Script for Yoraa Backend
# Usage: ./test-cors.sh

API_BASE="https://api.yoraa.in.net"
ORIGIN="https://yoraa.in"

echo "🧪 Starting CORS Tests for Yoraa Backend API"
echo "=============================================="
echo ""

# Colors
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

PASS_COUNT=0
FAIL_COUNT=0

# Test function
test_cors() {
    local test_name=$1
    local curl_cmd=$2
    local expected_header=$3
    
    echo "Testing: $test_name"
    
    response=$(eval "$curl_cmd" 2>&1)
    
    if echo "$response" | grep -qi "$expected_header"; then
        echo -e "${GREEN}✅ PASS${NC}"
        ((PASS_COUNT++))
    else
        echo -e "${RED}❌ FAIL${NC}"
        echo "Expected to find: $expected_header"
        echo "Response:"
        echo "$response" | head -20
        ((FAIL_COUNT++))
    fi
    echo ""
}

# Test 1: Preflight OPTIONS
test_cors "Preflight OPTIONS - Categories" \
    "curl -s -I -X OPTIONS $API_BASE/api/categories -H 'Origin: $ORIGIN' -H 'Access-Control-Request-Method: GET'" \
    "access-control-allow-origin"

# Test 2: GET with CORS
test_cors "GET Request - Categories" \
    "curl -s -I $API_BASE/api/categories -H 'Origin: $ORIGIN'" \
    "access-control-allow-origin: $ORIGIN"

# Test 3: POST with CORS
test_cors "POST Request - Auth" \
    "curl -s -I -X POST $API_BASE/api/auth/login/firebase -H 'Origin: $ORIGIN' -H 'Content-Type: application/json' -d '{\"idToken\":\"test\"}'" \
    "access-control-allow-origin"

# Test 4: WWW subdomain
test_cors "WWW Subdomain" \
    "curl -s -I $API_BASE/api/categories -H 'Origin: https://www.yoraa.in'" \
    "access-control-allow-origin: https://www.yoraa.in"

# Test 5: Blocked origin (security test)
echo "Testing: Blocked Origin (Security)"
response=$(curl -s -I $API_BASE/api/categories -H "Origin: https://malicious-site.com")
if echo "$response" | grep -qi "access-control-allow-origin: https://malicious-site.com"; then
    echo -e "${RED}❌ FAIL - Malicious origin was allowed!${NC}"
    ((FAIL_COUNT++))
else
    echo -e "${GREEN}✅ PASS - Malicious origin correctly blocked${NC}"
    ((PASS_COUNT++))
fi
echo ""

# Test 6: Credentials header
test_cors "Credentials Support" \
    "curl -s -I $API_BASE/api/categories -H 'Origin: $ORIGIN'" \
    "access-control-allow-credentials: true"

# Summary
echo "=============================================="
echo "Test Summary"
echo "=============================================="
echo -e "Total Tests: $((PASS_COUNT + FAIL_COUNT))"
echo -e "${GREEN}Passed: $PASS_COUNT${NC}"
echo -e "${RED}Failed: $FAIL_COUNT${NC}"
echo ""

if [ $FAIL_COUNT -eq 0 ]; then
    echo -e "${GREEN}🎉 All tests passed!${NC}"
    exit 0
else
    echo -e "${RED}❌ Some tests failed. Please review CORS configuration.${NC}"
    exit 1
fi
```

Make it executable and run:

```bash
chmod +x test-cors.sh
./test-cors.sh
```

---

## 📊 Test Results Documentation

### Creating a Test Report

After running tests, document results:

```markdown
# CORS Test Results

**Date**: 2025-10-23
**Tester**: [Your Name]
**Environment**: Production (api.yoraa.in.net)

## Test Results Summary

| Test Suite | Passed | Failed | Total |
|------------|--------|--------|-------|
| Preflight OPTIONS | 3/3 | 0 | 3 |
| Actual Requests | 5/5 | 0 | 5 |
| Origin Validation | 3/3 | 0 | 3 |
| Browser Tests | 3/3 | 0 | 3 |
| Error Scenarios | 3/3 | 0 | 3 |
| **Total** | **17/17** | **0** | **17** |

## Detailed Results

### ✅ Passing Tests
- All preflight OPTIONS requests return correct CORS headers
- All HTTP methods (GET, POST, PUT, DELETE) work with CORS
- Origin whitelist correctly allows yoraa.in and www.yoraa.in
- Malicious origins are correctly blocked
- Browser-based tests show no CORS errors

### ❌ Failed Tests
None

## Recommendations
- CORS configuration is working correctly
- Ready for production use
- No action required

**Signed off by**: [Your Name]
```

---

## 🔍 Troubleshooting Test Failures

### If Preflight Tests Fail

1. Check if OPTIONS method is allowed:
```bash
curl -I -X OPTIONS https://api.yoraa.in.net/api/categories
# Should return 204 or 200, not 404/405
```

2. Verify CORS middleware is installed:
```bash
npm list cors  # On server
```

3. Check if CORS is before routes in code

### If Origin Validation Fails

1. Check allowed origins list
2. Verify exact match (https vs http, with/without www)
3. Check for typos in domain names

### If Browser Tests Fail but curl Works

1. Clear browser cache completely
2. Try incognito/private mode
3. Check browser console for specific error messages
4. Verify frontend is using correct origin

---

## 📋 Testing Checklist

Before marking CORS as "Done":

- [ ] All preflight OPTIONS tests pass
- [ ] GET requests include CORS headers
- [ ] POST requests include CORS headers
- [ ] PUT/PATCH/DELETE requests include CORS headers
- [ ] Production origin (yoraa.in) is allowed
- [ ] WWW subdomain (www.yoraa.in) is allowed
- [ ] Malicious origins are blocked
- [ ] No origin header still works (Postman, mobile apps)
- [ ] HTTP origins are blocked in production
- [ ] Browser console shows no CORS errors
- [ ] Network tab shows CORS headers
- [ ] Authentication endpoints work with CORS
- [ ] Error responses (400, 401, 404, 500) include CORS headers
- [ ] Credentials: true is set
- [ ] Automated test script passes all tests
- [ ] Tests pass in Chrome, Firefox, and Safari
- [ ] Production frontend can login successfully
- [ ] Production frontend can fetch all data

---

**Last Updated**: October 23, 2025  
**Version**: 1.0  
**Document Owner**: QA Team
