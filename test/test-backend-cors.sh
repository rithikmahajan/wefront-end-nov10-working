#!/bin/bash

# 🔍 Test Backend CORS Configuration
# This script tests if your backend allows requests from yoraa.in

echo "================================================"
echo "🔍 Testing Backend CORS for yoraa.in"
echo "================================================"
echo ""

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

BACKEND_URL="https://api.yoraa.in.net"
FRONTEND_URL="https://yoraa.in"

echo "🎯 Testing: $BACKEND_URL"
echo "🌐 From Origin: $FRONTEND_URL"
echo ""
echo "================================================"
echo ""

# Test 1: Preflight OPTIONS Request
echo "📋 Test 1: Preflight OPTIONS Request"
echo "-------------------------------------------"
RESPONSE=$(curl -s -I -X OPTIONS "$BACKEND_URL/api/categories" \
  -H "Origin: $FRONTEND_URL" \
  -H "Access-Control-Request-Method: GET" \
  -H "Access-Control-Request-Headers: Content-Type")

echo "$RESPONSE"
echo ""

if echo "$RESPONSE" | grep -q "Access-Control-Allow-Origin"; then
    ALLOW_ORIGIN=$(echo "$RESPONSE" | grep "Access-Control-Allow-Origin" | head -1)
    echo -e "${GREEN}✅ CORS Header Found:${NC}"
    echo "   $ALLOW_ORIGIN"
    
    if echo "$ALLOW_ORIGIN" | grep -q "$FRONTEND_URL"; then
        echo -e "${GREEN}✅ Correct origin allowed!${NC}"
    else
        echo -e "${RED}❌ Wrong origin! Should be: $FRONTEND_URL${NC}"
    fi
else
    echo -e "${RED}❌ No Access-Control-Allow-Origin header found!${NC}"
    echo -e "${YELLOW}⚠️  Backend CORS is NOT configured properly!${NC}"
fi

echo ""
echo "================================================"
echo ""

# Test 2: Actual GET Request
echo "📋 Test 2: Actual GET Request"
echo "-------------------------------------------"
RESPONSE=$(curl -s -i "$BACKEND_URL/api/categories" \
  -H "Origin: $FRONTEND_URL")

echo "$RESPONSE" | head -20
echo ""

if echo "$RESPONSE" | grep -q "Access-Control-Allow-Origin"; then
    echo -e "${GREEN}✅ CORS headers present in actual response!${NC}"
else
    echo -e "${RED}❌ No CORS headers in actual response!${NC}"
fi

echo ""
echo "================================================"
echo ""

# Test 3: Firebase Auth Endpoint
echo "📋 Test 3: Firebase Auth Endpoint"
echo "-------------------------------------------"
RESPONSE=$(curl -s -I -X OPTIONS "$BACKEND_URL/api/auth/login/firebase" \
  -H "Origin: $FRONTEND_URL" \
  -H "Access-Control-Request-Method: POST" \
  -H "Access-Control-Request-Headers: Content-Type,Authorization")

echo "$RESPONSE" | head -15
echo ""

if echo "$RESPONSE" | grep -q "Access-Control-Allow-Origin"; then
    echo -e "${GREEN}✅ Auth endpoint has CORS headers!${NC}"
else
    echo -e "${RED}❌ Auth endpoint missing CORS headers!${NC}"
fi

echo ""
echo "================================================"
echo ""

# Summary
echo "📊 Summary"
echo "================================================"
echo ""

if echo "$RESPONSE" | grep -q "Access-Control-Allow-Origin.*$FRONTEND_URL"; then
    echo -e "${GREEN}✅ Backend CORS is CONFIGURED CORRECTLY!${NC}"
    echo ""
    echo "Your frontend at $FRONTEND_URL can now access the backend!"
    echo ""
    echo "Next steps:"
    echo "1. Clear your browser cache (Ctrl+Shift+R / Cmd+Shift+R)"
    echo "2. Go to https://yoraa.in"
    echo "3. Try signing in"
    echo "4. Check console - should have no CORS errors!"
else
    echo -e "${RED}❌ Backend CORS is NOT configured!${NC}"
    echo ""
    echo -e "${YELLOW}⚠️  ACTION REQUIRED:${NC}"
    echo "You need to configure CORS on your backend server."
    echo ""
    echo "Follow these steps:"
    echo "1. Read: FIX_PRODUCTION_CORS_NOW.md"
    echo "2. SSH to your backend server: ssh root@185.193.19.244"
    echo "3. Add CORS configuration to allow: $FRONTEND_URL"
    echo "4. Restart your backend service"
    echo "5. Run this script again to verify"
fi

echo ""
echo "================================================"
