#!/bin/bash

# 🔧 Backend CORS Configuration Script for Contabo
# This script helps you configure CORS on your Yoraa backend

echo "🚀 Yoraa Backend CORS Configuration"
echo "===================================="
echo ""

# Colors for output
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Configuration
PRODUCTION_DOMAIN="https://yoraa.in"
WWW_DOMAIN="https://www.yoraa.in"
API_DOMAIN="https://api.yoraa.in.net"

echo -e "${BLUE}📋 Configuration:${NC}"
echo "  Production Frontend: $PRODUCTION_DOMAIN"
echo "  WWW Frontend: $WWW_DOMAIN"
echo "  Backend API: $API_DOMAIN"
echo ""

# Check if running on server
if [ ! -f "/etc/hostname" ]; then
    echo -e "${YELLOW}⚠️  This script should be run on your Contabo server${NC}"
    echo "   SSH into your server first: ssh root@185.193.19.244"
    exit 1
fi

echo -e "${BLUE}🔍 Detecting backend setup...${NC}"

# Check for Node.js/Express backend
if command -v node &> /dev/null; then
    echo -e "${GREEN}✅ Node.js detected:${NC} $(node --version)"
    NODE_DETECTED=true
else
    NODE_DETECTED=false
fi

# Check for PM2
if command -v pm2 &> /dev/null; then
    echo -e "${GREEN}✅ PM2 detected:${NC} $(pm2 --version)"
    PM2_DETECTED=true
    echo ""
    echo "Running PM2 processes:"
    pm2 list
else
    PM2_DETECTED=false
fi

# Check for Nginx
if command -v nginx &> /dev/null; then
    echo -e "${GREEN}✅ Nginx detected:${NC} $(nginx -v 2>&1)"
    NGINX_DETECTED=true
else
    NGINX_DETECTED=false
fi

# Check for Apache
if command -v apache2 &> /dev/null || command -v httpd &> /dev/null; then
    echo -e "${GREEN}✅ Apache detected${NC}"
    APACHE_DETECTED=true
else
    APACHE_DETECTED=false
fi

echo ""
echo -e "${BLUE}📦 Select your backend setup:${NC}"
echo "  1) Express.js (Node.js)"
echo "  2) Nginx Reverse Proxy"
echo "  3) Apache Reverse Proxy"
echo "  4) Show manual configuration"
echo ""
read -p "Enter your choice (1-4): " choice

case $choice in
    1)
        echo ""
        echo -e "${GREEN}📝 Express.js CORS Configuration${NC}"
        echo "=================================="
        echo ""
        echo "Add this to your main server file (server.js, app.js, or index.js):"
        echo ""
        cat << 'EOF'
// Install cors package if not already installed:
// npm install cors

const cors = require('cors');

// CORS configuration for production
const corsOptions = {
  origin: [
    'https://yoraa.in',
    'https://www.yoraa.in',
    'http://localhost:5173',  // Development
    'http://localhost:3000'   // Development
  ],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: [
    'Content-Type',
    'Authorization',
    'X-Requested-With',
    'Accept',
    'Origin'
  ],
  exposedHeaders: ['Content-Range', 'X-Content-Range'],
  maxAge: 86400, // 24 hours
  optionsSuccessStatus: 204
};

// Apply CORS middleware BEFORE other routes
app.use(cors(corsOptions));

// Handle preflight requests explicitly
app.options('*', cors(corsOptions));

// Your routes go here...
EOF
        echo ""
        echo -e "${YELLOW}⚠️  IMPORTANT:${NC}"
        echo "  1. Install cors package: npm install cors"
        echo "  2. Add the code above BEFORE your routes"
        echo "  3. Restart your application"
        echo ""
        
        if [ "$PM2_DETECTED" = true ]; then
            echo -e "${BLUE}To restart with PM2:${NC}"
            echo "  pm2 restart all"
            echo "  # or specific app:"
            echo "  pm2 restart yoraa-backend"
        fi
        ;;
        
    2)
        echo ""
        echo -e "${GREEN}📝 Nginx CORS Configuration${NC}"
        echo "=============================="
        echo ""
        
        if [ "$NGINX_DETECTED" = true ]; then
            echo "Nginx configuration file location:"
            echo "  /etc/nginx/sites-available/yoraa-api"
            echo "  # or"
            echo "  /etc/nginx/conf.d/yoraa-api.conf"
            echo ""
        fi
        
        echo "Add this configuration to your server block:"
        echo ""
        cat << 'EOF'
server {
    listen 443 ssl http2;
    server_name api.yoraa.in.net;

    # SSL configuration (existing)
    # ssl_certificate ...
    # ssl_certificate_key ...

    # CORS Configuration
    location / {
        # Handle preflight requests
        if ($request_method = 'OPTIONS') {
            add_header 'Access-Control-Allow-Origin' 'https://yoraa.in' always;
            add_header 'Access-Control-Allow-Methods' 'GET, POST, PUT, DELETE, PATCH, OPTIONS' always;
            add_header 'Access-Control-Allow-Headers' 'Content-Type, Authorization, X-Requested-With, Accept, Origin' always;
            add_header 'Access-Control-Allow-Credentials' 'true' always;
            add_header 'Access-Control-Max-Age' '86400' always;
            add_header 'Content-Type' 'text/plain';
            add_header 'Content-Length' '0';
            return 204;
        }

        # Regular requests
        add_header 'Access-Control-Allow-Origin' 'https://yoraa.in' always;
        add_header 'Access-Control-Allow-Methods' 'GET, POST, PUT, DELETE, PATCH, OPTIONS' always;
        add_header 'Access-Control-Allow-Headers' 'Content-Type, Authorization, X-Requested-With, Accept, Origin' always;
        add_header 'Access-Control-Allow-Credentials' 'true' always;

        # Proxy to backend
        proxy_pass http://localhost:8080;  # Adjust port as needed
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
EOF
        echo ""
        echo -e "${YELLOW}⚠️  After updating:${NC}"
        echo "  sudo nginx -t              # Test configuration"
        echo "  sudo systemctl reload nginx # Apply changes"
        echo ""
        ;;
        
    3)
        echo ""
        echo -e "${GREEN}📝 Apache CORS Configuration${NC}"
        echo "=============================="
        echo ""
        echo "Add this to your VirtualHost configuration:"
        echo ""
        cat << 'EOF'
<VirtualHost *:443>
    ServerName api.yoraa.in.net

    # SSL configuration (existing)
    # SSLEngine on
    # SSLCertificateFile ...
    # SSLCertificateKeyFile ...

    # Enable headers module
    <IfModule mod_headers.c>
        # CORS Headers
        Header always set Access-Control-Allow-Origin "https://yoraa.in"
        Header always set Access-Control-Allow-Methods "GET, POST, PUT, DELETE, PATCH, OPTIONS"
        Header always set Access-Control-Allow-Headers "Content-Type, Authorization, X-Requested-With, Accept, Origin"
        Header always set Access-Control-Allow-Credentials "true"
        Header always set Access-Control-Max-Age "86400"

        # Handle preflight requests
        RewriteEngine On
        RewriteCond %{REQUEST_METHOD} OPTIONS
        RewriteRule ^(.*)$ $1 [R=204,L]
    </IfModule>

    # Proxy to backend
    ProxyPreserveHost On
    ProxyPass / http://localhost:8080/
    ProxyPassReverse / http://localhost:8080/
</VirtualHost>
EOF
        echo ""
        echo -e "${YELLOW}⚠️  After updating:${NC}"
        echo "  sudo a2enmod headers              # Enable headers module"
        echo "  sudo a2enmod proxy                # Enable proxy module"
        echo "  sudo a2enmod proxy_http           # Enable HTTP proxy"
        echo "  sudo apache2ctl configtest        # Test configuration"
        echo "  sudo systemctl reload apache2     # Apply changes"
        echo ""
        ;;
        
    4)
        echo ""
        echo -e "${GREEN}📝 Manual CORS Configuration${NC}"
        echo "=============================="
        echo ""
        echo "Required CORS headers for your backend:"
        echo ""
        echo "  Access-Control-Allow-Origin: https://yoraa.in"
        echo "  Access-Control-Allow-Methods: GET, POST, PUT, DELETE, PATCH, OPTIONS"
        echo "  Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With"
        echo "  Access-Control-Allow-Credentials: true"
        echo "  Access-Control-Max-Age: 86400"
        echo ""
        echo "For OPTIONS (preflight) requests:"
        echo "  - Return status 204 (No Content)"
        echo "  - Include all Access-Control-* headers"
        echo "  - Don't require authentication"
        echo ""
        ;;
        
    *)
        echo -e "${RED}❌ Invalid choice${NC}"
        exit 1
        ;;
esac

echo ""
echo -e "${BLUE}🧪 Testing CORS Configuration${NC}"
echo "================================"
echo ""
echo "After making changes, test with these commands:"
echo ""
echo "# Test preflight request:"
cat << 'EOF'
curl -I -X OPTIONS https://api.yoraa.in.net/api/categories \
  -H "Origin: https://yoraa.in" \
  -H "Access-Control-Request-Method: GET" \
  -H "Access-Control-Request-Headers: Content-Type, Authorization"
EOF
echo ""
echo "# Test actual request:"
echo "curl -i https://api.yoraa.in.net/api/categories \\"
echo "  -H \"Origin: https://yoraa.in\""
echo ""
echo -e "${GREEN}Expected response headers:${NC}"
echo "  Access-Control-Allow-Origin: https://yoraa.in"
echo "  Access-Control-Allow-Methods: GET, POST, PUT, DELETE, PATCH, OPTIONS"
echo "  Access-Control-Allow-Credentials: true"
echo ""

echo -e "${BLUE}📚 Additional Resources${NC}"
echo "======================="
echo ""
echo "  📄 Full guide: PRODUCTION_CORS_FIX.md"
echo "  🧪 Test page: test-production-cors.html"
echo "  🔧 Firebase setup: FIREBASE_PRODUCTION_SETUP.md"
echo ""

echo -e "${GREEN}✅ Configuration guide complete!${NC}"
echo ""
echo -e "${YELLOW}Next steps:${NC}"
echo "  1. Apply the configuration shown above"
echo "  2. Restart your backend service"
echo "  3. Test with curl commands"
echo "  4. Test in browser at https://yoraa.in"
echo ""
