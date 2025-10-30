# 🚨 URGENT: Fix Production CORS for yoraa.in → api.yoraa.in.net

## Current Problem
Your frontend at **https://yoraa.in** cannot access your backend at **https://api.yoraa.in.net** due to missing CORS headers.

### Errors in Console:
```
❌ Access to XMLHttpRequest at 'https://api.yoraa.in.net/api/auth/login/firebase' 
   from origin 'https://yoraa.in' has been blocked by CORS policy: 
   No 'Access-Control-Allow-Origin' header is present on the requested resource.
```

---

## 🔧 QUICK FIX (5 Minutes)

### Step 1: SSH into Your Backend Server

```bash
ssh root@185.193.19.244
# Enter your password when prompted
```

### Step 2: Locate Your Backend Code

```bash
# Try these common locations:
cd /var/www/yoraa-backend
# OR
cd ~/yoraa-backend
# OR
cd /opt/yoraa-backend
# OR
find / -name "server.js" 2>/dev/null | grep yoraa
```

### Step 3: Check Your Backend Framework

```bash
# Check if it's Node.js/Express
cat package.json
# Check if there's an app.js or server.js
ls -la *.js
```

---

## 🎯 Solution 1: Fix Node.js/Express Backend

### A. Install CORS Package (if not already installed)

```bash
npm install cors
# or if using yarn:
yarn add cors
```

### B. Update Your Main Server File

Find your main server file (`server.js`, `app.js`, or `index.js`) and add this **BEFORE** your routes:

```javascript
const express = require('express');
const cors = require('cors');
const app = express();

// ✅ CORS Configuration - ADD THIS
const corsOptions = {
  origin: function (origin, callback) {
    const allowedOrigins = [
      'https://yoraa.in',           // ✅ Your production frontend
      'https://www.yoraa.in',       // ✅ www version
      'http://localhost:5173',       // Development (Vite)
      'http://localhost:3000'        // Development (alternative)
    ];
    
    // Allow requests with no origin (mobile apps, Postman, curl)
    if (!origin) return callback(null, true);
    
    if (allowedOrigins.indexOf(origin) !== -1) {
      callback(null, true);
    } else {
      console.warn(`⚠️ CORS blocked origin: ${origin}`);
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: [
    'Content-Type',
    'Authorization',
    'X-Requested-With',
    'Accept',
    'Origin'
  ],
  maxAge: 86400 // 24 hours
};

// ✅ Apply CORS globally
app.use(cors(corsOptions));

// ✅ Handle preflight OPTIONS requests
app.options('*', cors(corsOptions));

// ✅ Your existing middleware and routes come AFTER
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Your routes...
app.post('/api/auth/login/firebase', ...);
app.get('/api/categories', ...);
// etc.
```

### C. Restart Your Backend Server

```bash
# If using PM2:
pm2 restart all
pm2 logs

# If using systemd:
sudo systemctl restart yoraa-backend

# If running directly:
# Stop the current process (Ctrl+C) and restart:
node server.js
# or
npm start
```

---

## 🎯 Solution 2: Fix Nginx Reverse Proxy (Alternative/Additional)

If you're using Nginx as a reverse proxy (common setup), add CORS headers there:

### A. Edit Nginx Configuration

```bash
sudo nano /etc/nginx/sites-available/yoraa-api
# or
sudo nano /etc/nginx/sites-available/default
```

### B. Add CORS Headers

```nginx
server {
    listen 443 ssl http2;
    server_name api.yoraa.in.net;

    # SSL configuration...
    ssl_certificate /path/to/cert.pem;
    ssl_certificate_key /path/to/key.pem;

    location / {
        # Proxy to your backend
        proxy_pass http://localhost:3000; # Adjust port as needed
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        
        # ✅ ADD CORS HEADERS
        add_header 'Access-Control-Allow-Origin' 'https://yoraa.in' always;
        add_header 'Access-Control-Allow-Methods' 'GET, POST, PUT, DELETE, PATCH, OPTIONS' always;
        add_header 'Access-Control-Allow-Headers' 'Content-Type, Authorization, X-Requested-With, Accept, Origin' always;
        add_header 'Access-Control-Allow-Credentials' 'true' always;
        add_header 'Access-Control-Max-Age' '86400' always;

        # ✅ Handle preflight OPTIONS requests
        if ($request_method = 'OPTIONS') {
            add_header 'Access-Control-Allow-Origin' 'https://yoraa.in' always;
            add_header 'Access-Control-Allow-Methods' 'GET, POST, PUT, DELETE, PATCH, OPTIONS' always;
            add_header 'Access-Control-Allow-Headers' 'Content-Type, Authorization, X-Requested-With, Accept, Origin' always;
            add_header 'Access-Control-Allow-Credentials' 'true' always;
            add_header 'Access-Control-Max-Age' '86400' always;
            add_header 'Content-Type' 'text/plain; charset=utf-8';
            add_header 'Content-Length' 0;
            return 204;
        }
    }
}
```

### C. Test and Restart Nginx

```bash
# Test configuration
sudo nginx -t

# Restart Nginx
sudo systemctl restart nginx

# Check status
sudo systemctl status nginx
```

---

## 🎯 Solution 3: Environment Variable Method

If your backend uses environment variables for CORS:

```bash
# Find your .env file
cd /path/to/backend
nano .env.production
# or
nano .env
```

Add or update:
```bash
ALLOWED_ORIGINS=https://yoraa.in,https://www.yoraa.in,http://localhost:5173,http://localhost:3000
CORS_ENABLED=true
```

Then restart your backend.

---

## ✅ Verification Steps

### 1. Test CORS Headers from Terminal

```bash
# Test preflight OPTIONS request
curl -I -X OPTIONS https://api.yoraa.in.net/api/categories \
  -H "Origin: https://yoraa.in" \
  -H "Access-Control-Request-Method: GET"

# Should return:
# Access-Control-Allow-Origin: https://yoraa.in
# Access-Control-Allow-Methods: GET, POST, PUT, DELETE, PATCH, OPTIONS
# Access-Control-Allow-Credentials: true
```

### 2. Test Actual Request

```bash
curl -i https://api.yoraa.in.net/api/categories \
  -H "Origin: https://yoraa.in"

# Should return:
# Access-Control-Allow-Origin: https://yoraa.in
# ...plus your data
```

### 3. Test from Browser

1. Go to **https://yoraa.in**
2. Open DevTools Console (F12)
3. Run:
   ```javascript
   fetch('https://api.yoraa.in.net/api/categories', {
     headers: { 'Origin': 'https://yoraa.in' }
   })
   .then(r => r.json())
   .then(d => console.log('✅ CORS fixed!', d))
   .catch(e => console.error('❌ CORS still broken:', e));
   ```

### 4. Test Firebase Auth Login

1. Go to **https://yoraa.in**
2. Try to login with Google/Phone
3. Check Console - should see no CORS errors
4. Should see: `✅ Firebase login successful`

---

## 🐛 Troubleshooting

### Issue: Still getting CORS errors after changes

**Fix:**
```bash
# Clear all caches
pm2 restart all
sudo systemctl restart nginx
# Clear browser cache or test in incognito mode
```

### Issue: CORS works in curl but not in browser

**Fix:** Browser sends preflight OPTIONS request. Make sure you handle it:
```javascript
app.options('*', cors(corsOptions));
```

### Issue: "Cross-Origin-Opener-Policy policy would block the window.closed call"

**Fix:** Add these headers to Nginx or Express:
```javascript
res.setHeader('Cross-Origin-Opener-Policy', 'same-origin-allow-popups');
res.setHeader('Cross-Origin-Embedder-Policy', 'unsafe-none');
```

### Issue: Credentials are not being sent

**Fix:** Make sure both frontend and backend have:
- Backend: `credentials: true` in CORS config
- Frontend: `withCredentials: true` in axios/fetch config

---

## 📋 Quick Checklist

- [ ] SSH into backend server (185.193.19.244)
- [ ] Locate backend code directory
- [ ] Install `cors` package (if Node.js/Express)
- [ ] Add CORS configuration with `https://yoraa.in` as allowed origin
- [ ] Handle OPTIONS preflight requests
- [ ] Restart backend service
- [ ] Test with curl
- [ ] Test from browser at https://yoraa.in
- [ ] Verify login works
- [ ] Verify API calls work (categories, cart, wishlist)

---

## 🆘 If You Need Help

If you're not sure about your backend setup:

1. **Check what's running:**
   ```bash
   ps aux | grep node
   pm2 list
   sudo systemctl list-units | grep yoraa
   ```

2. **Check listening ports:**
   ```bash
   sudo netstat -tulpn | grep LISTEN
   ```

3. **Check logs:**
   ```bash
   pm2 logs
   sudo journalctl -u yoraa-backend -f
   tail -f /var/log/nginx/error.log
   ```

4. **Find configuration files:**
   ```bash
   find /etc/nginx -name "*.conf"
   find ~ -name ".env*"
   ```

---

## 🎯 Expected Result

After applying the fix:

✅ **https://yoraa.in** can make requests to **https://api.yoraa.in.net**
✅ Google Sign-In works
✅ Phone Auth works  
✅ Categories load
✅ Cart operations work
✅ Wishlist operations work
✅ No CORS errors in console

---

## 📞 Contact

If you're stuck, please provide:
- Your backend framework (Express, Fastify, Django, etc.)
- Output of `pm2 list` or equivalent
- Last 50 lines of backend logs
- Nginx configuration (if using)

Then I can provide more specific instructions!
