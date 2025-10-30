#!/bin/bash

# Fix Nginx configuration to properly handle CORS and HTTPS

set -e

echo "🔧 Fixing Nginx CORS Configuration for api.yoraa.in.net"

ssh root@185.193.19.244 'bash -s' << 'ENDSSH'

# Backup existing configuration
cp /etc/nginx/sites-available/yoraa-backend /etc/nginx/sites-available/yoraa-backend.backup

# Create new configuration with CORS headers
cat > /etc/nginx/sites-available/yoraa-backend << 'EOFNGINX'
# Nginx configuration for api.yoraa.in.net with CORS support
map $http_origin $cors_origin {
    default "";
    "~^https?://(www\.)?yoraa\.in$" $http_origin;
    "~^https?://(www\.)?yoraa\.in\.net$" $http_origin;
    "~^http://localhost:[0-9]+$" $http_origin;
}

server {
    listen 80;
    listen [::]:80;
    server_name api.yoraa.in.net;

    location / {
        # Handle preflight OPTIONS requests
        if ($request_method = 'OPTIONS') {
            add_header 'Access-Control-Allow-Origin' $cors_origin always;
            add_header 'Access-Control-Allow-Methods' 'GET, POST, PUT, DELETE, PATCH, OPTIONS' always;
            add_header 'Access-Control-Allow-Headers' 'Content-Type, Authorization, X-Requested-With, Accept, Origin, X-Auth-Token, Cache-Control' always;
            add_header 'Access-Control-Allow-Credentials' 'true' always;
            add_header 'Access-Control-Max-Age' '86400' always;
            add_header 'Content-Type' 'text/plain charset=UTF-8';
            add_header 'Content-Length' '0';
            return 204;
        }

        # CORS Headers for actual requests
        add_header 'Access-Control-Allow-Origin' $cors_origin always;
        add_header 'Access-Control-Allow-Credentials' 'true' always;
        add_header 'Access-Control-Allow-Methods' 'GET, POST, PUT, DELETE, PATCH, OPTIONS' always;
        add_header 'Access-Control-Allow-Headers' 'Content-Type, Authorization, X-Requested-With, Accept, Origin, X-Auth-Token' always;

        # Proxy to backend
        proxy_pass http://localhost:8000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
        
        # Timeouts
        proxy_connect_timeout 60s;
        proxy_send_timeout 60s;
        proxy_read_timeout 60s;
    }
}

# HTTPS configuration (uncomment when SSL is set up)
# server {
#     listen 443 ssl http2;
#     listen [::]:443 ssl http2;
#     server_name api.yoraa.in.net;
#
#     ssl_certificate /etc/letsencrypt/live/api.yoraa.in.net/fullchain.pem;
#     ssl_certificate_key /etc/letsencrypt/live/api.yoraa.in.net/privkey.pem;
#
#     location / {
#         # Same configuration as HTTP above
#     }
# }
EOFNGINX

echo "✅ Nginx configuration updated"

# Test configuration
echo "Testing Nginx configuration..."
nginx -t

if [ $? -eq 0 ]; then
    echo "✅ Configuration is valid"
    echo "Reloading Nginx..."
    systemctl reload nginx
    echo "✅ Nginx reloaded successfully"
else
    echo "❌ Configuration error - restoring backup"
    cp /etc/nginx/sites-available/yoraa-backend.backup /etc/nginx/sites-available/yoraa-backend
    exit 1
fi

echo ""
echo "✅ Nginx CORS configuration complete!"
echo ""
echo "Testing API endpoint..."
curl -I http://localhost:8000/api/categories

ENDSSH

echo ""
echo "🎉 Done! Now test your frontend at https://yoraa.in"
echo ""
echo "If you still see CORS errors:"
echo "1. Clear Cloudflare cache in your Cloudflare dashboard"
echo "2. Wait 1-2 minutes for DNS/proxy changes to propagate"
echo "3. Hard refresh your browser (Ctrl+Shift+R)"
