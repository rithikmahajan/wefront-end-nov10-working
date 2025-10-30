#!/bin/bash

# Firebase Production Setup Verification Script
# Usage: bash verify-firebase-setup.sh

echo ""
echo "🔍 Firebase Production Configuration Verification"
echo "============================================================"
echo ""

# Colors for output
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check if .env.production exists
if [ ! -f ".env.production" ]; then
    echo -e "${RED}❌ .env.production file not found!${NC}"
    exit 1
fi

echo "📋 Checking Environment Variables..."
echo ""

# Source the production env file
export $(cat .env.production | grep -v '^#' | xargs)

# Check required variables
check_var() {
    local var_name=$1
    local var_value=${!var_name}
    
    if [ -z "$var_value" ]; then
        echo -e "${RED}❌ $var_name is missing${NC}"
        return 1
    else
        # Mask sensitive values
        if [[ $var_name == *"KEY"* ]] || [[ $var_name == *"SECRET"* ]]; then
            echo -e "${GREEN}✅ $var_name${NC} = ${var_value:0:20}..."
        else
            echo -e "${GREEN}✅ $var_name${NC} = $var_value"
        fi
        return 0
    fi
}

# Check all required Firebase variables
all_good=true

check_var "VITE_FIREBASE_API_KEY" || all_good=false
check_var "VITE_FIREBASE_AUTH_DOMAIN" || all_good=false
check_var "VITE_FIREBASE_PROJECT_ID" || all_good=false
check_var "VITE_FIREBASE_STORAGE_BUCKET" || all_good=false
check_var "VITE_FIREBASE_MESSAGING_SENDER_ID" || all_good=false
check_var "VITE_FIREBASE_APP_ID" || all_good=false
check_var "VITE_API_URL" || all_good=false

echo ""
echo "============================================================"
echo ""
echo "🔥 Firebase Configuration Validation:"
echo ""

# Validate Project ID
if [ "$VITE_FIREBASE_PROJECT_ID" = "yoraa-android-ios" ]; then
    echo -e "${GREEN}✅ Project ID matches: yoraa-android-ios${NC}"
else
    echo -e "${RED}❌ Project ID mismatch${NC}"
    all_good=false
fi

# Validate Auth Domain
if [[ "$VITE_FIREBASE_AUTH_DOMAIN" == *".firebaseapp.com" ]]; then
    echo -e "${GREEN}✅ Auth Domain format correct${NC}"
else
    echo -e "${RED}❌ Auth Domain format incorrect${NC}"
    all_good=false
fi

# Validate API URL for production
if [[ "$VITE_API_URL" == https://* ]]; then
    echo -e "${GREEN}✅ API URL uses HTTPS: $VITE_API_URL${NC}"
else
    echo -e "${YELLOW}⚠️  API URL should use HTTPS for production: $VITE_API_URL${NC}"
fi

if [[ "$VITE_API_URL" == *"localhost"* ]]; then
    echo -e "${RED}❌ API URL still points to localhost!${NC}"
    all_good=false
fi

echo ""
echo "============================================================"
echo ""
echo "📝 Required Actions for Production Deployment:"
echo ""

echo "1. 🌐 Firebase Console - Add Authorized Domains:"
echo "   → Open: https://console.firebase.google.com/project/yoraa-android-ios/authentication/settings"
echo "   → Click 'Authorized domains' section"
echo "   → Add your production domain(s):"
echo "     • yoraa.in.net"
echo "     • www.yoraa.in.net"
echo "     • api.yoraa.in.net (if frontend calls from here)"
echo ""

echo "2. 🔐 Configure Google Sign-In:"
echo "   → Go to: Authentication > Sign-in method > Google"
echo "   → Verify OAuth redirect URIs include:"
echo "     • https://yoraa-android-ios.firebaseapp.com/__/auth/handler"
echo "     • https://yoraa.in.net/__/auth/handler"
echo ""

echo "3. 🍎 Configure Apple Sign-In:"
echo "   → Firebase: Authentication > Sign-in method > Apple"
echo "   → Apple Dev Console: https://developer.apple.com/account/resources/identifiers/list"
echo "   → Add Return URLs in Service ID settings"
echo ""

echo "4. 📱 Configure Phone Authentication:"
echo "   → Enable Phone provider in Firebase Console"
echo "   → Configure reCAPTCHA for your domain"
echo "   → Test with your phone number"
echo ""

echo "5. 🔒 Backend on Contabo - CORS Configuration:"
echo "   → Ensure CORS allows: https://yoraa.in.net"
echo "   → Test with:"
echo "     curl -H 'Origin: https://yoraa.in.net' \\"
echo "          -H 'Access-Control-Request-Method: POST' \\"
echo "          -H 'Access-Control-Request-Headers: Content-Type, Authorization' \\"
echo "          -X OPTIONS $VITE_API_URL/auth/verify"
echo ""

echo "6. 🧪 Test Endpoints:"
echo "   Test these backend endpoints:"
echo "   → POST $VITE_API_URL/auth/google"
echo "   → POST $VITE_API_URL/auth/apple"
echo "   → POST $VITE_API_URL/auth/phone/send-otp"
echo "   → POST $VITE_API_URL/auth/phone/verify"
echo ""

echo "============================================================"
echo ""

if [ "$all_good" = true ]; then
    echo -e "${GREEN}🎉 Configuration check passed!${NC}"
    echo -e "${YELLOW}⚠️  Remember to complete the manual steps above in Firebase Console${NC}"
    echo ""
    exit 0
else
    echo -e "${RED}❌ Configuration check failed. Please fix the issues above.${NC}"
    echo ""
    exit 1
fi
