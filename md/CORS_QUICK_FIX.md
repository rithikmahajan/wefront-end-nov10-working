# 🚨 PRODUCTION CORS ERROR - QUICK FIX GUIDE

## ⚡ The Problem

```
❌ Access to XMLHttpRequest at 'https://api.yoraa.in.net/api/categories' 
   from origin 'https://yoraa.in' has been blocked by CORS policy
```

**This happens because your backend on Contabo is NOT allowing requests from your production domain.**

---

## ✅ The Solution (Step by Step)

### 1️⃣ SSH into Your Contabo Server

```bash
ssh root@185.193.19.244
```

### 2️⃣ Find Your Backend Directory

```bash
# Common locations:
cd /var/www/yoraa-backend
# or
cd ~/yoraa-backend
# or
cd /opt/yoraa-backend

# List files to confirm
ls -la
```

### 3️⃣ Install CORS Package (if using Node.js)

```bash
npm install cors
```

### 4️⃣ Update Your Backend Code

Edit your main server file (e.g., `server.js`, `app.js`, or `index.js`):

```bash
nano server.js
# or
nano app.js
# or
nano index.js
```

Add this code **BEFORE** your routes:

```javascript
const cors = require('cors');

const corsOptions = {
  origin: ['https://yoraa.in', 'https://www.yoraa.in'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With']
};

app.use(cors(corsOptions));
app.options('*', cors(corsOptions));
```

**Save the file**: `Ctrl + X`, then `Y`, then `Enter`

### 5️⃣ Restart Your Backend

```bash
# If using PM2:
pm2 restart all

# If using systemd:
sudo systemctl restart yoraa-backend

# If using Docker:
docker-compose restart

# If manual process:
# Kill the old process and start again
pkill -f node
npm start
```

### 6️⃣ Test It Works

```bash
curl -I -X OPTIONS https://api.yoraa.in.net/api/categories \
  -H "Origin: https://yoraa.in" \
  -H "Access-Control-Request-Method: GET"
```

**Look for these headers in the response:**
```
Access-Control-Allow-Origin: https://yoraa.in
Access-Control-Allow-Methods: GET, POST, PUT, DELETE, PATCH, OPTIONS
Access-Control-Allow-Credentials: true
```

### 7️⃣ Test in Browser

1. Go to https://yoraa.in
2. Open browser console (F12)
3. Try to login
4. **No CORS errors should appear!** ✅

---

## 🆘 If Using Nginx (Reverse Proxy)

If you're using Nginx in front of your Node.js backend:

```bash
# Edit Nginx config
sudo nano /etc/nginx/sites-available/yoraa-api
```

Add this inside your `location /` block:

```nginx
location / {
    # CORS headers
    add_header 'Access-Control-Allow-Origin' 'https://yoraa.in' always;
    add_header 'Access-Control-Allow-Methods' 'GET, POST, PUT, DELETE, PATCH, OPTIONS' always;
    add_header 'Access-Control-Allow-Headers' 'Content-Type, Authorization, X-Requested-With' always;
    add_header 'Access-Control-Allow-Credentials' 'true' always;

    # Handle preflight
    if ($request_method = 'OPTIONS') {
        add_header 'Access-Control-Allow-Origin' 'https://yoraa.in' always;
        add_header 'Access-Control-Allow-Methods' 'GET, POST, PUT, DELETE, PATCH, OPTIONS' always;
        add_header 'Access-Control-Allow-Headers' 'Content-Type, Authorization, X-Requested-With' always;
        add_header 'Access-Control-Allow-Credentials' 'true' always;
        add_header 'Content-Length' '0';
        add_header 'Content-Type' 'text/plain';
        return 204;
    }

    # Your existing proxy_pass config
    proxy_pass http://localhost:8080;
    # ... rest of your config
}
```

Test and reload:
```bash
sudo nginx -t
sudo systemctl reload nginx
```

---

## 📋 Checklist

- [ ] SSH into Contabo server (185.193.19.244)
- [ ] Navigate to backend directory
- [ ] Install cors package (`npm install cors`)
- [ ] Add CORS configuration to server file
- [ ] Restart backend service
- [ ] Test with curl command
- [ ] Test at https://yoraa.in
- [ ] Verify no CORS errors in browser console
- [ ] Test login with Google/Firebase
- [ ] Test cart and wishlist APIs

---

## 🔍 How to Verify Backend Type

```bash
# Check if using PM2
pm2 list

# Check if using Node.js
ps aux | grep node

# Check if using Nginx
sudo systemctl status nginx

# Check backend logs
pm2 logs
# or
sudo journalctl -u yoraa-backend -f
```

---

## 🎯 Common Mistakes to Avoid

❌ **DON'T** use `origin: '*'` - This doesn't work with credentials
❌ **DON'T** forget to restart the backend after changes
❌ **DON'T** add CORS middleware AFTER your routes
❌ **DON'T** require authentication for OPTIONS requests

✅ **DO** use specific origins: `'https://yoraa.in'`
✅ **DO** set `credentials: true`
✅ **DO** handle OPTIONS (preflight) requests
✅ **DO** restart the backend and clear browser cache

---

## 🆘 Still Not Working?

### Check Backend Logs
```bash
# PM2 logs
pm2 logs

# System logs
sudo journalctl -u yoraa-backend -f

# Nginx logs
sudo tail -f /var/log/nginx/error.log
```

### Check if Backend is Running
```bash
# Check port 8080 (or your backend port)
sudo lsof -i :8080

# Or
sudo netstat -tlnp | grep 8080
```

### Test Backend Directly
```bash
# From server
curl http://localhost:8080/api/categories

# From local machine
curl https://api.yoraa.in.net/api/categories
```

---

## 📞 Quick Reference

| Item | Value |
|------|-------|
| Frontend | https://yoraa.in |
| Backend API | https://api.yoraa.in.net |
| Server IP | 185.193.19.244 |
| Firebase Project | yoraa-android-ios |

---

## 📚 Full Documentation

- **PRODUCTION_CORS_FIX.md** - Complete CORS fix guide
- **test-production-cors.html** - Browser testing tool
- **configure-backend-cors.sh** - Auto-configuration script
- **FIREBASE_PRODUCTION_SETUP.md** - Firebase setup guide

---

## ⚡ One-Line Fix Commands

```bash
# SSH + Navigate + Show guide
ssh root@185.193.19.244 'cd /var/www/yoraa-backend && cat server.js | grep -i cors'

# Check if PM2 is running
ssh root@185.193.19.244 'pm2 list'

# Restart backend
ssh root@185.193.19.244 'pm2 restart all'

# Check backend logs
ssh root@185.193.19.244 'pm2 logs --lines 50'
```

---

**🎉 Once fixed, your Firebase SSO authentication will work perfectly in production!**
