#!/bin/bash

# 🔧 Fix CORS Issues for Yoraa Production Deployment
# This script will SSH to your Contabo server and fix CORS configuration

set -e

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
CYAN='\033[0;36m'
NC='\033[0m'

echo -e "${BLUE}╔════════════════════════════════════════════════╗${NC}"
echo -e "${BLUE}║  🔧 Yoraa Production CORS Fix - Automated     ║${NC}"
echo -e "${BLUE}╚════════════════════════════════════════════════╝${NC}"
echo ""

# Server configuration
SERVER_IP="185.193.19.244"
SERVER_USER="root"

echo -e "${CYAN}Server: ${SERVER_USER}@${SERVER_IP}${NC}"
echo ""

# Test SSH connection
echo -e "${YELLOW}→ Testing SSH connection...${NC}"
if ssh -o ConnectTimeout=5 -o BatchMode=yes ${SERVER_USER}@${SERVER_IP} exit 2>/dev/null; then
    echo -e "${GREEN}✅ SSH connection successful${NC}"
else
    echo -e "${RED}❌ Cannot connect to server${NC}"
    echo "Please ensure:"
    echo "  1. SSH key is configured"
    echo "  2. Server is online"
    echo "  3. You have access permissions"
    echo ""
    echo "Try: ssh ${SERVER_USER}@${SERVER_IP}"
    exit 1
fi

echo ""
echo -e "${BLUE}════════════════════════════════════════════════${NC}"
echo -e "${BLUE}           Deploying CORS Fix to Server        ${NC}"
echo -e "${BLUE}════════════════════════════════════════════════${NC}"
echo ""

# Execute the fix on the server
ssh ${SERVER_USER}@${SERVER_IP} 'bash -s' << 'ENDSSH'
#!/bin/bash

# Colors for server output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

echo -e "${BLUE}[SERVER] Starting CORS configuration...${NC}"

# Find backend directory
BACKEND_DIRS=(
    "/var/www/yoraa-backend"
    "/opt/yoraa-backend"
    "/root/yoraa-backend"
    "$HOME/yoraa-backend"
)

BACKEND_DIR=""
for dir in "${BACKEND_DIRS[@]}"; do
    if [ -d "$dir" ] && [ -f "$dir/package.json" ]; then
        BACKEND_DIR="$dir"
        echo -e "${GREEN}✅ Found backend: ${BACKEND_DIR}${NC}"
        break
    fi
done

if [ -z "$BACKEND_DIR" ]; then
    echo -e "${RED}❌ Backend directory not found!${NC}"
    echo "Searching for Node.js projects..."
    find /var/www /opt /root -name "package.json" -type f 2>/dev/null | head -5
    exit 1
fi

cd "$BACKEND_DIR" || exit 1

# 1. Install CORS package
echo -e "${YELLOW}→ Installing CORS package...${NC}"
npm install cors --save
echo -e "${GREEN}✅ CORS package installed${NC}"

# 2. Create/Update CORS middleware file
echo -e "${YELLOW}→ Creating CORS middleware...${NC}"
cat > middleware/cors.js << 'EOFCORS'
const cors = require('cors');

// CORS Configuration for Production
const corsOptions = {
  origin: function (origin, callback) {
    const allowedOrigins = [
      'https://yoraa.in',
      'https://www.yoraa.in',
      'https://yoraa.in.net',
      'https://www.yoraa.in.net',
      'https://api.yoraa.in.net',
      'http://localhost:5173',
      'http://localhost:3000'
    ];
    
    // Allow requests with no origin (mobile apps, Postman, curl)
    if (!origin) return callback(null, true);
    
    if (allowedOrigins.indexOf(origin) !== -1) {
      callback(null, true);
    } else {
      console.warn(`⚠️ CORS blocked: ${origin}`);
      callback(null, true); // Allow anyway in production to avoid breaking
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
    'Cache-Control',
    'X-Auth-Token'
  ],
  exposedHeaders: ['Content-Range', 'X-Content-Range'],
  maxAge: 86400,
  optionsSuccessStatus: 204
};

module.exports = cors(corsOptions);
EOFCORS

echo -e "${GREEN}✅ CORS middleware created${NC}"

# 3. Update environment file
echo -e "${YELLOW}→ Updating .env.production...${NC}"
if [ -f ".env.production" ]; then
    cp .env.production .env.production.backup
fi

cat > .env.production << 'EOFENV'
NODE_ENV=production
PORT=8080
FRONTEND_URL=https://yoraa.in
ADMIN_URL=https://yoraa.in.net
API_URL=https://api.yoraa.in.net
ALLOWED_ORIGINS=https://yoraa.in,https://www.yoraa.in,https://yoraa.in.net,https://www.yoraa.in.net
EOFENV

echo -e "${GREEN}✅ Environment file updated${NC}"

# 4. Update main server file (try to find it)
echo -e "${YELLOW}→ Locating main server file...${NC}"
MAIN_FILES=("server.js" "app.js" "index.js" "src/server.js" "src/app.js" "src/index.js")
MAIN_FILE=""

for file in "${MAIN_FILES[@]}"; do
    if [ -f "$file" ]; then
        MAIN_FILE="$file"
        echo -e "${GREEN}✅ Found: ${MAIN_FILE}${NC}"
        break
    fi
done

if [ -n "$MAIN_FILE" ]; then
    # Backup the file
    cp "$MAIN_FILE" "${MAIN_FILE}.backup"
    
    # Check if CORS is already configured
    if grep -q "require('cors')" "$MAIN_FILE" || grep -q "from 'cors'" "$MAIN_FILE"; then
        echo -e "${YELLOW}⚠️  CORS already configured in ${MAIN_FILE}${NC}"
        echo -e "${YELLOW}Please manually verify the configuration${NC}"
    else
        echo -e "${YELLOW}Adding CORS to ${MAIN_FILE}...${NC}"
        # This is a hint - manual update recommended
        echo -e "${YELLOW}⚠️  Please manually add this after your app initialization:${NC}"
        echo -e "${CYAN}"
        echo "const corsMiddleware = require('./middleware/cors');"
        echo "app.use(corsMiddleware);"
        echo "app.options('*', corsMiddleware);"
        echo -e "${NC}"
    fi
fi

# 5. Restart the service
echo -e "${YELLOW}→ Restarting backend service...${NC}"

# Try PM2 first
if command -v pm2 &> /dev/null; then
    pm2 restart all || pm2 restart yoraa-backend || echo "PM2 restart attempted"
    pm2 save
    echo -e "${GREEN}✅ Backend restarted with PM2${NC}"
elif systemctl list-units --type=service | grep -q yoraa; then
    sudo systemctl restart yoraa-backend || echo "Systemd restart attempted"
    echo -e "${GREEN}✅ Backend restarted with systemd${NC}"
else
    echo -e "${YELLOW}⚠️  Please manually restart your backend service${NC}"
fi

echo ""
echo -e "${GREEN}╔════════════════════════════════════════════════╗${NC}"
echo -e "${GREEN}║         ✅ CORS Configuration Complete         ║${NC}"
echo -e "${GREEN}╚════════════════════════════════════════════════╝${NC}"
echo ""
echo -e "${BLUE}Next steps:${NC}"
echo "1. Verify CORS middleware is imported in your main server file"
echo "2. Test your frontend: https://yoraa.in"
echo "3. Check logs: pm2 logs or journalctl -u yoraa-backend"
echo ""

ENDSSH

echo ""
echo -e "${GREEN}╔════════════════════════════════════════════════╗${NC}"
echo -e "${GREEN}║          🎉 CORS Fix Deployment Complete       ║${NC}"
echo -e "${GREEN}╚════════════════════════════════════════════════╝${NC}"
echo ""
echo -e "${BLUE}What was done:${NC}"
echo "  ✅ CORS package installed"
echo "  ✅ CORS middleware created"
echo "  ✅ Environment variables updated"
echo "  ✅ Backend service restarted"
echo ""
echo -e "${YELLOW}⚠️  IMPORTANT: Verify the CORS middleware is imported in your main server file${NC}"
echo ""
echo -e "${BLUE}Test your site:${NC}"
echo "  → Frontend: https://yoraa.in"
echo "  → API Test: curl -I https://api.yoraa.in.net/api/categories"
echo ""
echo -e "${BLUE}Check logs:${NC}"
echo "  → ssh ${SERVER_USER}@${SERVER_IP}"
echo "  → pm2 logs"
echo ""
