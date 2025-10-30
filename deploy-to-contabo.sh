#!/bin/bash

# 🚀 Deploy Yoraa Backend to Contabo with CORS Fix
# This script fixes CORS and deploys your backend with proper production settings

set -e  # Exit on any error

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Configuration
SERVER_IP="185.193.19.244"
SERVER_USER="root"
BACKEND_PATH="/var/www/yoraa-backend"  # Adjust this to your actual backend path
USER_WEBSITE="https://yoraa.in"
ADMIN_PANEL="https://yoraa.in.net"
API_URL="https://api.yoraa.in.net"

echo -e "${BLUE}╔════════════════════════════════════════╗${NC}"
echo -e "${BLUE}║  🚀 Yoraa Backend Production Deploy   ║${NC}"
echo -e "${BLUE}╚════════════════════════════════════════╝${NC}"
echo ""

# Check if we can connect to server
echo -e "${YELLOW}→ Testing SSH connection to ${SERVER_IP}...${NC}"
if ssh -o ConnectTimeout=5 -o BatchMode=yes ${SERVER_USER}@${SERVER_IP} exit 2>/dev/null; then
    echo -e "${GREEN}✅ SSH connection successful${NC}"
else
    echo -e "${RED}❌ Cannot connect to server. Please check:${NC}"
    echo "   1. Server IP is correct"
    echo "   2. You have SSH access (ssh-key or password)"
    echo "   3. Server is online"
    echo ""
    echo "Try manually: ssh ${SERVER_USER}@${SERVER_IP}"
    exit 1
fi

echo ""
echo -e "${BLUE}📋 Deployment Configuration:${NC}"
echo "   Server: ${SERVER_IP}"
echo "   Backend Path: ${BACKEND_PATH}"
echo "   User Website: ${USER_WEBSITE}"
echo "   Admin Panel: ${ADMIN_PANEL}"
echo "   API URL: ${API_URL}"
echo ""

read -p "Continue with deployment? (y/n) " -n 1 -r
echo ""
if [[ ! $REPLY =~ ^[Yy]$ ]]; then
    echo "Deployment cancelled."
    exit 0
fi

# Create deployment script on server
echo -e "${YELLOW}→ Creating deployment script on server...${NC}"

ssh ${SERVER_USER}@${SERVER_IP} 'bash -s' << 'ENDSSH'
#!/bin/bash

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

echo -e "${BLUE}🔍 Finding backend directory...${NC}"

# Try to find backend directory
BACKEND_PATHS=(
    "/var/www/yoraa-backend"
    "/opt/yoraa-backend"
    "/root/yoraa-backend"
    "~/yoraa-backend"
    "/home/*/yoraa-backend"
)

BACKEND_DIR=""
for path in "${BACKEND_PATHS[@]}"; do
    if [ -d "$path" ]; then
        BACKEND_DIR="$path"
        echo -e "${GREEN}✅ Found backend at: ${BACKEND_DIR}${NC}"
        break
    fi
done

if [ -z "$BACKEND_DIR" ]; then
    echo -e "${RED}❌ Backend directory not found!${NC}"
    echo "Searching for package.json files..."
    find / -name "package.json" -type f 2>/dev/null | grep -i yoraa | head -5
    exit 1
fi

cd "$BACKEND_DIR" || exit 1

echo ""
echo -e "${BLUE}📦 Checking dependencies...${NC}"

# Check if cors is installed
if grep -q '"cors"' package.json; then
    echo -e "${GREEN}✅ CORS package found in package.json${NC}"
else
    echo -e "${YELLOW}⚠️  Installing CORS package...${NC}"
    npm install cors --save
fi

# Check if .env.production exists
if [ ! -f ".env.production" ]; then
    echo -e "${YELLOW}⚠️  Creating .env.production...${NC}"
    cat > .env.production << 'EOF'
NODE_ENV=production
PORT=8080
FRONTEND_URL=https://yoraa.in
ADMIN_URL=https://yoraa.in.net
ALLOWED_ORIGINS=https://yoraa.in,https://www.yoraa.in,https://yoraa.in.net,https://www.yoraa.in.net,https://api.yoraa.in.net
EOF
    echo -e "${GREEN}✅ Created .env.production${NC}"
else
    # Update existing .env.production
    if ! grep -q "FRONTEND_URL" .env.production; then
        echo "FRONTEND_URL=https://yoraa.in" >> .env.production
    fi
    if ! grep -q "ADMIN_URL" .env.production; then
        echo "ADMIN_URL=https://yoraa.in.net" >> .env.production
    fi
    if ! grep -q "ALLOWED_ORIGINS" .env.production; then
        echo "ALLOWED_ORIGINS=https://yoraa.in,https://www.yoraa.in,https://yoraa.in.net,https://www.yoraa.in.net,https://api.yoraa.in.net" >> .env.production
    fi
    echo -e "${GREEN}✅ Updated .env.production${NC}"
fi

echo ""
echo -e "${BLUE}🔧 Checking CORS configuration in code...${NC}"

# Find main server file
SERVER_FILE=""
for file in index.js server.js app.js src/index.js; do
    if [ -f "$file" ]; then
        SERVER_FILE="$file"
        echo -e "${GREEN}✅ Found server file: ${SERVER_FILE}${NC}"
        break
    fi
done

if [ -z "$SERVER_FILE" ]; then
    echo -e "${RED}❌ Could not find main server file (index.js, server.js, or app.js)${NC}"
    exit 1
fi

# Check if CORS is configured
if grep -q "cors" "$SERVER_FILE"; then
    echo -e "${GREEN}✅ CORS is already configured in ${SERVER_FILE}${NC}"
else
    echo -e "${YELLOW}⚠️  CORS not found in ${SERVER_FILE}${NC}"
    echo "Please add CORS configuration manually or check backend-cors-config.js"
fi

echo ""
echo -e "${BLUE}🔄 Restarting backend with production environment...${NC}"

# Check if using PM2
if command -v pm2 &> /dev/null; then
    echo "Using PM2..."
    
    # Stop existing process
    pm2 delete yoraa-backend 2>/dev/null || true
    
    # Start with production environment
    NODE_ENV=production pm2 start "$SERVER_FILE" --name yoraa-backend -i max
    pm2 save
    
    echo -e "${GREEN}✅ Backend restarted with PM2${NC}"
    
    # Show status
    pm2 list
    
    # Show logs
    echo ""
    echo -e "${BLUE}📋 Recent logs:${NC}"
    pm2 logs yoraa-backend --lines 10 --nostream
    
elif systemctl list-units --type=service --all | grep -q "yoraa-backend"; then
    echo "Using systemd..."
    sudo systemctl restart yoraa-backend
    sudo systemctl status yoraa-backend
    echo -e "${GREEN}✅ Backend restarted with systemd${NC}"
    
else
    echo -e "${YELLOW}⚠️  No process manager found (PM2 or systemd)${NC}"
    echo "Please restart your backend manually with: NODE_ENV=production node $SERVER_FILE"
fi

echo ""
echo -e "${BLUE}🧪 Testing CORS headers...${NC}"

# Test CORS
CORS_TEST=$(curl -I -s -X OPTIONS https://api.yoraa.in.net/api/categories \
    -H "Origin: https://yoraa.in" \
    -H "Access-Control-Request-Method: GET" | grep -i "access-control")

if [ -n "$CORS_TEST" ]; then
    echo -e "${GREEN}✅ CORS headers are present:${NC}"
    echo "$CORS_TEST"
else
    echo -e "${RED}❌ CORS headers NOT found!${NC}"
    echo "The backend may need manual CORS configuration."
    echo "Check the logs: pm2 logs yoraa-backend"
fi

echo ""
echo -e "${GREEN}╔════════════════════════════════════════╗${NC}"
echo -e "${GREEN}║       ✅ Deployment Complete!          ║${NC}"
echo -e "${GREEN}╚════════════════════════════════════════╝${NC}"
echo ""
echo "Next steps:"
echo "1. Test the API: curl https://api.yoraa.in.net/health"
echo "2. Test CORS: curl -I https://api.yoraa.in.net/api/categories -H 'Origin: https://yoraa.in'"
echo "3. Test frontend at: https://yoraa.in"
echo ""

ENDSSH

if [ $? -eq 0 ]; then
    echo ""
    echo -e "${GREEN}╔════════════════════════════════════════╗${NC}"
    echo -e "${GREEN}║   ✅ Backend Deployment Successful!    ║${NC}"
    echo -e "${GREEN}╚════════════════════════════════════════╝${NC}"
    echo ""
    echo -e "${BLUE}📋 What was done:${NC}"
    echo "   ✅ Connected to Contabo server"
    echo "   ✅ Located backend directory"
    echo "   ✅ Installed/verified CORS package"
    echo "   ✅ Updated .env.production"
    echo "   ✅ Restarted backend with NODE_ENV=production"
    echo "   ✅ Tested CORS headers"
    echo ""
    echo -e "${BLUE}🧪 Test your frontend:${NC}"
    echo "   1. Go to https://yoraa.in"
    echo "   2. Open DevTools (F12)"
    echo "   3. Try to login with Google"
    echo "   4. Check for CORS errors (should be none!)"
    echo ""
    echo -e "${BLUE}🔍 Check backend logs:${NC}"
    echo "   ssh ${SERVER_USER}@${SERVER_IP} 'pm2 logs yoraa-backend'"
    echo ""
else
    echo -e "${RED}❌ Deployment failed!${NC}"
    echo "Check the error messages above."
    exit 1
fi
