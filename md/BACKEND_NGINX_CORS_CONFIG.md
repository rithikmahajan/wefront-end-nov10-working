# 🔧 Nginx Reverse Proxy CORS Configuration

## 📋 Document Overview

**Purpose**: Configure CORS headers in Nginx reverse proxy for the Yoraa backend API.

**Audience**: DevOps/Backend engineers managing Nginx configuration on Contabo server.

**Use Case**: When Nginx sits in front of the Node.js backend and needs to handle CORS.

---

## 🎯 When to Use This Guide

Use this configuration if:
- ✅ Nginx is used as a reverse proxy in front of your Node.js backend
- ✅ You want centralized CORS management at the proxy level
- ✅ You're handling SSL termination in Nginx
- ✅ You have multiple backend services behind Nginx

**Note**: If you're only running Node.js/Express without Nginx, use `BACKEND_CORS_SETUP_GUIDE.md` instead.

---

## 🏗️ Architecture Overview

```
Browser (https://yoraa.in)
    ↓
    ↓ HTTPS Request
    ↓
Nginx (Port 443) - ADDS CORS HEADERS
    ↓
    ↓ Proxy Pass
    ↓
Node.js Backend (Port 8080)
    ↓
    ↓ Response
    ↓
Nginx - FORWARDS WITH CORS HEADERS
    ↓
Browser (receives data with CORS headers)
```

---

## 📁 Nginx Configuration Files

### Locate Your Configuration

```bash
# Common Nginx config locations
/etc/nginx/sites-available/yoraa-api
/etc/nginx/sites-enabled/yoraa-api
/etc/nginx/conf.d/yoraa-api.conf
/etc/nginx/nginx.conf

# Find your specific config
sudo find /etc/nginx -name "*yoraa*" -o -name "*api*"

# Or check enabled sites
ls -la /etc/nginx/sites-enabled/
```

---

## 🔧 Complete Nginx CORS Configuration

### Full Server Block Configuration

Edit your Nginx configuration file:

```bash
sudo nano /etc/nginx/sites-available/yoraa-api
```

Replace or update with this configuration:

```nginx
# Upstream definition - your Node.js backend
upstream yoraa_backend {
    server 127.0.0.1:8080;
    keepalive 64;
}

# Map to determine allowed origin
map $http_origin $cors_origin {
    default "";
    "~^https://yoraa\.in$" $http_origin;
    "~^https://www\.yoraa\.in$" $http_origin;
    "~^http://localhost:5173$" $http_origin;
    "~^http://localhost:3000$" $http_origin;
}

# Rate limiting zone (optional but recommended)
limit_req_zone $binary_remote_addr zone=api_limit:10m rate=10r/s;

# HTTP to HTTPS redirect
server {
    listen 80;
    listen [::]:80;
    server_name api.yoraa.in.net;
    
    return 301 https://$server_name$request_uri;
}

# Main HTTPS server block
server {
    listen 443 ssl http2;
    listen [::]:443 ssl http2;
    server_name api.yoraa.in.net;

    # SSL Configuration
    ssl_certificate /etc/letsencrypt/live/api.yoraa.in.net/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/api.yoraa.in.net/privkey.pem;
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers HIGH:!aNULL:!MD5;
    ssl_prefer_server_ciphers on;
    ssl_session_cache shared:SSL:10m;
    ssl_session_timeout 10m;

    # Security headers
    add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-XSS-Protection "1; mode=block" always;

    # Access and error logs
    access_log /var/log/nginx/yoraa-api-access.log;
    error_log /var/log/nginx/yoraa-api-error.log;

    # Max request size
    client_max_body_size 10M;

    # Health check endpoint (no CORS needed)
    location /health {
        access_log off;
        return 200 "OK\n";
        add_header Content-Type text/plain;
    }

    # Main API location with CORS
    location / {
        # ============================================
        # CORS CONFIGURATION
        # ============================================

        # Set CORS origin if allowed
        set $cors 'false';
        if ($cors_origin != '') {
            set $cors 'true';
        }

        # Handle preflight OPTIONS requests
        if ($request_method = 'OPTIONS') {
            add_header 'Access-Control-Allow-Origin' $cors_origin always;
            add_header 'Access-Control-Allow-Methods' 'GET, POST, PUT, DELETE, PATCH, OPTIONS' always;
            add_header 'Access-Control-Allow-Headers' 'Content-Type, Authorization, X-Requested-With, Accept, Origin, Cache-Control, X-Auth-Token' always;
            add_header 'Access-Control-Allow-Credentials' 'true' always;
            add_header 'Access-Control-Max-Age' '86400' always;
            add_header 'Content-Type' 'text/plain; charset=utf-8';
            add_header 'Content-Length' '0';
            return 204;
        }

        # Add CORS headers to all responses
        add_header 'Access-Control-Allow-Origin' $cors_origin always;
        add_header 'Access-Control-Allow-Methods' 'GET, POST, PUT, DELETE, PATCH, OPTIONS' always;
        add_header 'Access-Control-Allow-Headers' 'Content-Type, Authorization, X-Requested-With, Accept, Origin, Cache-Control, X-Auth-Token' always;
        add_header 'Access-Control-Allow-Credentials' 'true' always;
        add_header 'Access-Control-Expose-Headers' 'Content-Length, Content-Range, X-Total-Count' always;

        # Rate limiting (optional)
        limit_req zone=api_limit burst=20 nodelay;

        # ============================================
        # PROXY CONFIGURATION
        # ============================================

        proxy_pass http://yoraa_backend;
        proxy_http_version 1.1;

        # WebSocket support
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';

        # Standard proxy headers
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_set_header X-Forwarded-Host $host;
        proxy_set_header X-Forwarded-Port $server_port;

        # Timeouts
        proxy_connect_timeout 60s;
        proxy_send_timeout 60s;
        proxy_read_timeout 60s;

        # Buffering
        proxy_buffering on;
        proxy_buffer_size 4k;
        proxy_buffers 8 4k;
        proxy_busy_buffers_size 8k;

        # Cache bypass
        proxy_cache_bypass $http_upgrade;

        # Don't pass certain headers to backend
        proxy_hide_header X-Powered-By;
    }

    # API documentation endpoint (optional)
    location /api/docs {
        alias /var/www/yoraa-api-docs;
        index index.html;
        
        # CORS for docs
        add_header 'Access-Control-Allow-Origin' $cors_origin always;
    }
}
```

---

## 🚀 Deployment Steps

### Step 1: Backup Current Configuration

```bash
# Backup existing config
sudo cp /etc/nginx/sites-available/yoraa-api /etc/nginx/sites-available/yoraa-api.backup.$(date +%Y%m%d_%H%M%S)

# Verify backup
ls -lh /etc/nginx/sites-available/*.backup*
```

### Step 2: Update Configuration

```bash
# Edit the configuration file
sudo nano /etc/nginx/sites-available/yoraa-api

# Paste the configuration from above
```

### Step 3: Test Configuration

```bash
# Test Nginx configuration for syntax errors
sudo nginx -t
```

**Expected output:**
```
nginx: the configuration file /etc/nginx/nginx.conf syntax is ok
nginx: configuration file /etc/nginx/nginx.conf test is successful
```

### Step 4: Reload Nginx

```bash
# Reload Nginx to apply changes (no downtime)
sudo systemctl reload nginx

# Or restart if reload doesn't work
sudo systemctl restart nginx

# Check status
sudo systemctl status nginx
```

### Step 5: Verify Nginx is Running

```bash
# Check if Nginx is active
sudo systemctl is-active nginx

# Check for any errors
sudo journalctl -u nginx -n 50 --no-pager

# Check listening ports
sudo ss -tlnp | grep nginx
```

---

## ✅ Testing & Verification

### Test 1: Preflight OPTIONS Request

```bash
curl -I -X OPTIONS https://api.yoraa.in.net/api/categories \
  -H "Origin: https://yoraa.in" \
  -H "Access-Control-Request-Method: GET" \
  -H "Access-Control-Request-Headers: Content-Type, Authorization"
```

**Expected Response:**
```http
HTTP/2 204
access-control-allow-origin: https://yoraa.in
access-control-allow-methods: GET, POST, PUT, DELETE, PATCH, OPTIONS
access-control-allow-headers: Content-Type, Authorization, X-Requested-With, Accept, Origin, Cache-Control, X-Auth-Token
access-control-allow-credentials: true
access-control-max-age: 86400
content-length: 0
```

### Test 2: GET Request with CORS

```bash
curl -I https://api.yoraa.in.net/api/categories \
  -H "Origin: https://yoraa.in"
```

**Expected Response:**
```http
HTTP/2 200
access-control-allow-origin: https://yoraa.in
access-control-allow-credentials: true
access-control-expose-headers: Content-Length, Content-Range, X-Total-Count
content-type: application/json
```

### Test 3: Blocked Origin (Security Test)

```bash
curl -I https://api.yoraa.in.net/api/categories \
  -H "Origin: https://malicious-site.com"
```

**Expected Response:**
```http
HTTP/2 200
# NO access-control-allow-origin header should be present
content-type: application/json
```

### Test 4: Multiple Allowed Origins

```bash
# Test yoraa.in
curl -I https://api.yoraa.in.net/api/categories -H "Origin: https://yoraa.in"

# Test www.yoraa.in
curl -I https://api.yoraa.in.net/api/categories -H "Origin: https://www.yoraa.in"

# Both should return access-control-allow-origin header
```

---

## 🐛 Troubleshooting

### Issue 1: "nginx -t" Shows Syntax Error

**Error Message:**
```
nginx: [emerg] unexpected "}" in /etc/nginx/sites-available/yoraa-api:45
```

**Solution:**
- Check for missing semicolons
- Verify all brackets are closed
- Ensure no typos in directives
- Use `sudo nginx -t` to see exact line number

### Issue 2: Nginx Won't Reload

**Symptoms**: `sudo systemctl reload nginx` fails

**Solutions:**
```bash
# Check what's wrong
sudo nginx -t

# View detailed error logs
sudo journalctl -u nginx -n 100 --no-pager

# Check if another process is using port 443
sudo lsof -i :443

# Force restart if needed
sudo systemctl restart nginx
```

### Issue 3: CORS Headers Still Missing

**Possible Causes:**
1. Wrong configuration file being loaded
2. Nginx cache not cleared
3. Wrong server block being used

**Solutions:**
```bash
# Verify which config is loaded
sudo nginx -T | grep -A 10 "server_name api.yoraa.in.net"

# Check if symlink exists
ls -la /etc/nginx/sites-enabled/ | grep yoraa

# Create symlink if missing
sudo ln -s /etc/nginx/sites-available/yoraa-api /etc/nginx/sites-enabled/

# Reload again
sudo systemctl reload nginx
```

### Issue 4: OPTIONS Requests Return 404

**Cause**: OPTIONS handling not working in Nginx

**Solution:**
```nginx
# Make sure this is in your location block
if ($request_method = 'OPTIONS') {
    add_header 'Access-Control-Allow-Origin' $cors_origin always;
    # ... other headers
    return 204;
}
```

### Issue 5: Credentials Not Working

**Symptoms**: `credentials: true` not being respected

**Solution:**
- Ensure `add_header` directives have `always` flag
- Check that `$cors_origin` is set (not empty string)
- Verify origin is in the map

---

## 📊 Monitoring & Logs

### View Access Logs

```bash
# Tail live access logs
sudo tail -f /var/log/nginx/yoraa-api-access.log

# Search for CORS requests
sudo grep "OPTIONS" /var/log/nginx/yoraa-api-access.log

# View last 100 entries
sudo tail -n 100 /var/log/nginx/yoraa-api-access.log
```

### View Error Logs

```bash
# Tail live error logs
sudo tail -f /var/log/nginx/yoraa-api-error.log

# Search for CORS errors
sudo grep -i "cors" /var/log/nginx/yoraa-api-error.log

# View recent errors
sudo tail -n 50 /var/log/nginx/yoraa-api-error.log
```

### Custom Log Format for CORS Debugging

Add to your nginx.conf or server block:

```nginx
log_format cors_debug '$remote_addr - $remote_user [$time_local] '
                      '"$request" $status $body_bytes_sent '
                      '"$http_origin" "$cors_origin" '
                      '"$http_user_agent"';

access_log /var/log/nginx/yoraa-api-cors-debug.log cors_debug;
```

---

## 🔒 Security Best Practices

### ✅ Implemented Security Measures

1. **Origin Whitelist**: Using map to strictly control allowed origins
2. **HTTPS Only**: Force redirect from HTTP to HTTPS
3. **Rate Limiting**: Prevent abuse with request limits
4. **Security Headers**: HSTS, X-Frame-Options, etc.
5. **SSL Configuration**: Modern TLS protocols only

### Additional Recommendations

```nginx
# Add to your server block

# Hide Nginx version
server_tokens off;

# Limit request methods
if ($request_method !~ ^(GET|POST|PUT|DELETE|PATCH|OPTIONS)$ ) {
    return 405;
}

# Block common exploits
location ~* (\.php|\.asp|\.aspx|\.jsp)$ {
    return 404;
}

# Prevent access to hidden files
location ~ /\. {
    deny all;
    access_log off;
    log_not_found off;
}
```

---

## 🔄 Alternative: Simpler Configuration

If you need a simpler configuration (less features):

```nginx
server {
    listen 443 ssl http2;
    server_name api.yoraa.in.net;

    # SSL config here...

    location / {
        # Simple CORS
        if ($request_method = 'OPTIONS') {
            add_header 'Access-Control-Allow-Origin' 'https://yoraa.in' always;
            add_header 'Access-Control-Allow-Methods' 'GET, POST, PUT, DELETE, PATCH, OPTIONS' always;
            add_header 'Access-Control-Allow-Headers' 'Content-Type, Authorization' always;
            add_header 'Access-Control-Allow-Credentials' 'true' always;
            add_header 'Content-Length' '0';
            return 204;
        }

        add_header 'Access-Control-Allow-Origin' 'https://yoraa.in' always;
        add_header 'Access-Control-Allow-Credentials' 'true' always;

        proxy_pass http://127.0.0.1:8080;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

---

## 📋 Deployment Checklist

- [ ] Current Nginx config backed up
- [ ] New configuration file created/updated
- [ ] `sudo nginx -t` passes without errors
- [ ] Nginx reloaded/restarted successfully
- [ ] Nginx is running (`systemctl is-active nginx`)
- [ ] OPTIONS preflight test passes
- [ ] GET request test passes
- [ ] POST request test passes
- [ ] Blocked origin test passes (no CORS header)
- [ ] Production frontend works (https://yoraa.in)
- [ ] Error logs checked for issues
- [ ] SSL certificate is valid
- [ ] Rate limiting works (optional test)

---

## 📚 Related Documentation

- `BACKEND_CORS_SETUP_GUIDE.md` - Express.js CORS setup
- `BACKEND_CORS_TESTING.md` - Comprehensive testing guide
- `BACKEND_TROUBLESHOOTING.md` - Detailed troubleshooting
- `BACKEND_DEPLOYMENT_CHECKLIST.md` - Pre-deployment verification

---

**Last Updated**: October 23, 2025  
**Version**: 1.0  
**Document Owner**: DevOps Team
