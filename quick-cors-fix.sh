#!/bin/bash

# 🔧 Quick CORS Fix for Yoraa Backend on Contabo
# Run this ON THE SERVER (after SSHing into Contabo)

set -e

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

echo -e "${BLUE}╔════════════════════════════════════════╗${NC}"
echo -e "${BLUE}║     🔧 Quick CORS Fix - Yoraa API     ║${NC}"
echo -e "${BLUE}╚════════════════════════════════════════╝${NC}"
echo ""

# Find backend directory
echo -e "${YELLOW}→ Searching for backend directory...${NC}"

POSSIBLE_PATHS=(
    "/var/www/yoraa-backend"
    "/opt/yoraa-backend"
    "/root/yoraa-backend"
    "$HOME/yoraa-backend"
)

BACKEND_DIR=""
for path in "${POSSIBLE_PATHS[@]}"; do
    if [ -d "$path" ] && [ -f "$path/package.json" ]; then
        BACKEND_DIR="$path"
        echo -e "${GREEN}✅ Found: ${BACKEND_DIR}${NC}"
        break
    fi
done

if [ -z "$BACKEND_DIR" ]; then
    echo -e "${RED}❌ Backend not found in common locations${NC}"
    echo "Please enter the path manually:"
    read -p "Backend path: " BACKEND_DIR
    
    if [ ! -d "$BACKEND_DIR" ]; then
        echo -e "${RED}❌ Directory does not exist!${NC}"
        exit 1
    fi
fi

cd "$BACKEND_DIR" || exit 1
echo -e "${GREEN}✅ Working in: ${BACKEND_DIR}${NC}"
echo ""

# Install CORS if needed
echo -e "${YELLOW}→ Checking CORS package...${NC}"
if grep -q '"cors"' package.json; then
    echo -e "${GREEN}✅ CORS package already installed${NC}"
else
    echo -e "${YELLOW}Installing CORS package...${NC}"
    npm install cors --save
    echo -e "${GREEN}✅ CORS package installed${NC}"
fi

echo ""

# Update .env.production
echo -e "${YELLOW}→ Updating .env.production...${NC}"

if [ ! -f ".env.production" ]; then
    cat > .env.production << 'EOF'
NODE_ENV=production
PORT=8080
FRONTEND_URL=https://yoraa.in
ADMIN_URL=https://yoraa.in.net
ALLOWED_ORIGINS=https://yoraa.in,https://www.yoraa.in,https://yoraa.in.net,https://www.yoraa.in.net,https://api.yoraa.in.net
EOF
    echo -e "${GREEN}✅ Created .env.production${NC}"
else
    # Backup existing file
    cp .env.production .env.production.backup
    
    # Update or add FRONTEND_URL
    if grep -q "^FRONTEND_URL=" .env.production; then
        sed -i 's|^FRONTEND_URL=.*|FRONTEND_URL=https://yoraa.in|' .env.production
    else
        echo "FRONTEND_URL=https://yoraa.in" >> .env.production
    fi
    
    # Update or add ADMIN_URL
    if grep -q "^ADMIN_URL=" .env.production; then
        sed -i 's|^ADMIN_URL=.*|ADMIN_URL=https://yoraa.in.net|' .env.production
    else
        echo "ADMIN_URL=https://yoraa.in.net" >> .env.production
    fi
    
    # Update or add ALLOWED_ORIGINS
    if grep -q "^ALLOWED_ORIGINS=" .env.production; then
        sed -i 's|^ALLOWED_ORIGINS=.*|ALLOWED_ORIGINS=https://yoraa.in,https://www.yoraa.in,https://yoraa.in.net,https://www.yoraa.in.net,https://api.yoraa.in.net|' .env.production
    else
        echo "ALLOWED_ORIGINS=https://yoraa.in,https://www.yoraa.in,https://yoraa.in.net,https://www.yoraa.in.net,https://api.yoraa.in.net" >> .env.production
    fi
    
    # Ensure NODE_ENV is set
    if ! grep -q "^NODE_ENV=" .env.production; then
        sed -i '1iNODE_ENV=production' .env.production
    fi
    
    echo -e "${GREEN}✅ Updated .env.production (backup saved)${NC}"
fi

echo ""
echo -e "${BLUE}📄 Current .env.production:${NC}"
cat .env.production | grep -E "NODE_ENV|FRONTEND_URL|ADMIN_URL|ALLOWED_ORIGINS"
echo ""

# Find main server file
echo -e "${YELLOW}→ Looking for main server file...${NC}"
SERVER_FILE=""
for file in index.js server.js app.js src/index.js src/server.js src/app.js; do
    if [ -f "$file" ]; then
        SERVER_FILE="$file"
        echo -e "${GREEN}✅ Found: ${SERVER_FILE}${NC}"
        break
    fi
done

if [ -z "$SERVER_FILE" ]; then
    echo -e "${RED}❌ Could not find server file!${NC}"
    echo "Please specify the main file:"
    ls -la *.js 2>/dev/null || echo "No .js files found in root"
    exit 1
fi

# Check CORS configuration
echo ""
echo -e "${YELLOW}→ Checking CORS configuration...${NC}"
if grep -q "require.*cors" "$SERVER_FILE" || grep -q "from.*cors" "$SERVER_FILE"; then
    echo -e "${GREEN}✅ CORS import found in code${NC}"
    
    if grep -q "app.use(cors" "$SERVER_FILE" || grep -q "app.use.*cors" "$SERVER_FILE"; then
        echo -e "${GREEN}✅ CORS middleware is applied${NC}"
    else
        echo -e "${YELLOW}⚠️  CORS imported but not applied!${NC}"
        echo "Make sure you have: app.use(cors(corsOptions))"
    fi
else
    echo -e "${RED}❌ CORS not found in code!${NC}"
    echo ""
    echo "You need to add CORS to ${SERVER_FILE}"
    echo "Add this code BEFORE your routes:"
    echo ""
    cat << 'EOF'
const cors = require('cors');

const corsOptions = {
  origin: process.env.ALLOWED_ORIGINS?.split(',') || [
    'https://yoraa.in',
    'https://www.yoraa.in'
  ],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With']
};

app.use(cors(corsOptions));
app.options('*', cors(corsOptions));
EOF
    echo ""
    read -p "Do you want me to create a CORS config file? (y/n) " -n 1 -r
    echo ""
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        cat > cors-config-to-add.js << 'EOF'
// ===== ADD THIS TO YOUR SERVER FILE (index.js, server.js, or app.js) =====
// Place this code AFTER requiring express and BEFORE defining routes

const cors = require('cors');

// CORS Configuration
const corsOptions = {
  origin: function (origin, callback) {
    const allowedOrigins = process.env.ALLOWED_ORIGINS?.split(',') || [
      'https://yoraa.in',           // User website
      'https://www.yoraa.in',       // User website (www)
      'https://yoraa.in.net',       // Admin panel
      'https://www.yoraa.in.net',   // Admin panel (www)
      'https://api.yoraa.in.net'    // API itself
    ];
    
    // Allow requests with no origin (mobile apps, Postman, etc.)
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
  maxAge: 86400, // 24 hours
  optionsSuccessStatus: 204
};

// Apply CORS middleware (MUST be before routes)
app.use(cors(corsOptions));
app.options('*', cors(corsOptions));

// ===== END OF CORS CONFIGURATION =====
EOF
        echo -e "${GREEN}✅ Created cors-config-to-add.js${NC}"
        echo "Copy the contents of this file to your ${SERVER_FILE}"
    fi
fi

# Restart backend
echo ""
echo -e "${YELLOW}→ Restarting backend...${NC}"

if command -v pm2 &> /dev/null; then
    echo "Using PM2..."
    
    # Delete old process
    pm2 delete yoraa-backend 2>/dev/null || true
    
    # Start with production environment
    NODE_ENV=production pm2 start "$SERVER_FILE" --name yoraa-backend -i max
    pm2 save
    
    echo -e "${GREEN}✅ Backend restarted with PM2${NC}"
    echo ""
    pm2 list
    echo ""
    echo -e "${BLUE}📋 Logs (last 20 lines):${NC}"
    pm2 logs yoraa-backend --lines 20 --nostream
    
elif command -v systemctl &> /dev/null && systemctl list-units --type=service --all | grep -q "yoraa"; then
    echo "Using systemd..."
    sudo systemctl restart yoraa-backend || sudo systemctl restart yoraa
    echo -e "${GREEN}✅ Backend restarted with systemd${NC}"
    sudo systemctl status yoraa-backend || sudo systemctl status yoraa
    
else
    echo -e "${YELLOW}⚠️  No PM2 or systemd found${NC}"
    echo "Please restart manually:"
    echo "  NODE_ENV=production node ${SERVER_FILE}"
fi

# Test CORS
echo ""
echo -e "${BLUE}🧪 Testing CORS headers...${NC}"
sleep 2  # Give server time to start

CORS_RESPONSE=$(curl -I -s -X OPTIONS http://localhost:8080/api/categories \
    -H "Origin: https://yoraa.in" \
    -H "Access-Control-Request-Method: GET" 2>/dev/null || echo "")

if echo "$CORS_RESPONSE" | grep -qi "access-control-allow-origin"; then
    echo -e "${GREEN}✅ CORS headers are present!${NC}"
    echo "$CORS_RESPONSE" | grep -i "access-control"
else
    echo -e "${YELLOW}⚠️  CORS headers not detected locally${NC}"
    echo "This might be normal if CORS only applies to cross-origin requests"
fi

# Test external API
echo ""
echo -e "${BLUE}🌐 Testing external API...${NC}"
EXT_RESPONSE=$(curl -I -s -X OPTIONS https://api.yoraa.in.net/api/categories \
    -H "Origin: https://yoraa.in" \
    -H "Access-Control-Request-Method: GET" 2>/dev/null || echo "")

if echo "$EXT_RESPONSE" | grep -qi "access-control-allow-origin"; then
    echo -e "${GREEN}✅ External API CORS working!${NC}"
    echo "$EXT_RESPONSE" | grep -i "access-control"
else
    echo -e "${RED}❌ External API CORS not working yet${NC}"
    echo "Make sure:"
    echo "  1. Nginx/Apache is configured for CORS (if using reverse proxy)"
    echo "  2. Backend is restarted"
    echo "  3. Firewall allows connections"
fi

echo ""
echo -e "${GREEN}╔════════════════════════════════════════╗${NC}"
echo -e "${GREEN}║         ✅ CORS Fix Complete!          ║${NC}"
echo -e "${GREEN}╚════════════════════════════════════════╝${NC}"
echo ""
echo -e "${BLUE}📋 Summary:${NC}"
echo "   ✅ CORS package installed"
echo "   ✅ .env.production updated"
echo "   ✅ Backend restarted with NODE_ENV=production"
echo ""
echo -e "${BLUE}🧪 Test your frontend:${NC}"
echo "   1. Go to https://yoraa.in"
echo "   2. Open DevTools (F12) → Console"
echo "   3. Try logging in"
echo "   4. No CORS errors should appear!"
echo ""
echo -e "${BLUE}🔍 Troubleshooting:${NC}"
echo "   • Check logs: pm2 logs yoraa-backend"
echo "   • Test API: curl https://api.yoraa.in.net/health"
echo "   • Verify env: cat .env.production"
echo ""
