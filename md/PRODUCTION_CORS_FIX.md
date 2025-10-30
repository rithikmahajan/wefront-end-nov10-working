# 🔧 Production CORS Fix for Contabo Backend

## Problem
Your backend API at `https://api.yoraa.in.net` is blocking requests from your production frontend at `https://yoraa.in` due to missing CORS headers.

## Errors You're Seeing
```
Access to XMLHttpRequest at 'https://api.yoraa.in.net/api/categories' from origin 'https://yoraa.in' 
has been blocked by CORS policy: No 'Access-Control-Allow-Origin' header is present on the requested resource.

Access to XMLHttpRequest at 'https://api.yoraa.in.net/api/auth/login/firebase' from origin 'https://yoraa.in' 
has been blocked by CORS policy: Response to preflight request doesn't pass access control check
```

---

## Solution: Update Backend CORS Configuration

### Step 1: SSH into Your Contabo Server

```bash
ssh root@185.193.19.244
# or
ssh your-username@185.193.19.244
```

### Step 2: Locate Your Backend Application

Navigate to your backend directory (adjust path as needed):
```bash
cd /path/to/your/backend
# Common locations:
# cd /var/www/yoraa-backend
# cd ~/yoraa-backend
# cd /opt/yoraa-backend
```

### Step 3: Update CORS Configuration

Your backend needs to allow these origins:
- `https://yoraa.in` (production)
- `https://www.yoraa.in` (if you use www)
- `http://localhost:5173` (development - optional)
- `http://localhost:3000` (development - optional)

#### Option A: If Using Express.js (Node.js)

Update your `server.js` or `app.js`:

```javascript
const cors = require('cors');

// CORS configuration
const corsOptions = {
  origin: [
    'https://yoraa.in',
    'https://www.yoraa.in',
    'http://localhost:5173',
    'http://localhost:3000'
  ],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
  exposedHeaders: ['Content-Range', 'X-Content-Range'],
  maxAge: 86400 // 24 hours
};

app.use(cors(corsOptions));

// Handle preflight requests
app.options('*', cors(corsOptions));
```

#### Option B: If Using Nginx as Reverse Proxy

Edit your Nginx configuration:

```bash
sudo nano /etc/nginx/sites-available/yoraa-api
```

Add these headers inside your server block:

```nginx
server {
    listen 443 ssl;
    server_name api.yoraa.in.net;

    # ... your SSL config ...

    location / {
        # CORS Headers
        add_header 'Access-Control-Allow-Origin' 'https://yoraa.in' always;
        add_header 'Access-Control-Allow-Methods' 'GET, POST, PUT, DELETE, PATCH, OPTIONS' always;
        add_header 'Access-Control-Allow-Headers' 'Content-Type, Authorization, X-Requested-With' always;
        add_header 'Access-Control-Allow-Credentials' 'true' always;
        add_header 'Access-Control-Max-Age' '86400' always;

        # Handle preflight requests
        if ($request_method = 'OPTIONS') {
            add_header 'Access-Control-Allow-Origin' 'https://yoraa.in' always;
            add_header 'Access-Control-Allow-Methods' 'GET, POST, PUT, DELETE, PATCH, OPTIONS' always;
            add_header 'Access-Control-Allow-Headers' 'Content-Type, Authorization, X-Requested-With' always;
            add_header 'Access-Control-Allow-Credentials' 'true' always;
            add_header 'Access-Control-Max-Age' '86400' always;
            add_header 'Content-Length' '0';
            add_header 'Content-Type' 'text/plain';
            return 204;
        }

        # Your proxy_pass or other config
        proxy_pass http://localhost:8080;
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
```

Test and reload Nginx:
```bash
sudo nginx -t
sudo systemctl reload nginx
```

#### Option C: If Using Apache as Reverse Proxy

Edit your Apache configuration:

```bash
sudo nano /etc/apache2/sites-available/yoraa-api.conf
```

Add these headers:

```apache
<VirtualHost *:443>
    ServerName api.yoraa.in.net

    # ... your SSL config ...

    <Location />
        Header always set Access-Control-Allow-Origin "https://yoraa.in"
        Header always set Access-Control-Allow-Methods "GET, POST, PUT, DELETE, PATCH, OPTIONS"
        Header always set Access-Control-Allow-Headers "Content-Type, Authorization, X-Requested-With"
        Header always set Access-Control-Allow-Credentials "true"
        Header always set Access-Control-Max-Age "86400"
    </Location>

    # Your proxy config
    ProxyPass / http://localhost:8080/
    ProxyPassReverse / http://localhost:8080/
</VirtualHost>
```

Enable headers module and reload:
```bash
sudo a2enmod headers
sudo systemctl reload apache2
```

### Step 4: Restart Your Backend Application

```bash
# If using PM2
pm2 restart yoraa-backend

# If using systemd
sudo systemctl restart yoraa-backend

# If using Docker
docker-compose restart

# Or manual restart
# Kill the process and restart
```

### Step 5: Verify CORS Headers

Test from your local machine:

```bash
curl -I -X OPTIONS https://api.yoraa.in.net/api/categories \
  -H "Origin: https://yoraa.in" \
  -H "Access-Control-Request-Method: GET"
```

You should see these headers in the response:
```
Access-Control-Allow-Origin: https://yoraa.in
Access-Control-Allow-Methods: GET, POST, PUT, DELETE, PATCH, OPTIONS
Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With
Access-Control-Allow-Credentials: true
```

---

## Testing After Fix

1. **Clear Browser Cache**: Press `Ctrl+Shift+Delete` (or `Cmd+Shift+Delete` on Mac)
2. **Hard Reload**: Press `Ctrl+Shift+R` (or `Cmd+Shift+R` on Mac)
3. **Test Login**: Try logging in with Google/Firebase SSO
4. **Check Console**: No CORS errors should appear

---

## Environment Variables to Check on Contabo

Make sure your backend has these environment variables set:

```bash
# Check current environment
cat .env

# Should include:
ALLOWED_ORIGINS=https://yoraa.in,https://www.yoraa.in
NODE_ENV=production
PORT=8080
```

---

## Quick Fix Script for Node.js Backend

If you have SSH access, create this file on the server:

```bash
nano fix-cors.js
```

```javascript
// fix-cors.js - Quick CORS configuration check
const allowedOrigins = [
  'https://yoraa.in',
  'https://www.yoraa.in',
  'http://localhost:5173',
  'http://localhost:3000'
];

console.log('✅ Add these origins to your CORS config:');
allowedOrigins.forEach(origin => console.log(`  - ${origin}`));

console.log('\n📋 Express.js CORS Config:');
console.log(`
const cors = require('cors');
app.use(cors({
  origin: ${JSON.stringify(allowedOrigins, null, 2)},
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With']
}));
`);
```

Run it:
```bash
node fix-cors.js
```

---

## Common Issues After Fix

### Issue 1: Still Getting CORS Errors
- **Solution**: Hard refresh browser (Ctrl+Shift+R)
- **Solution**: Clear browser cache completely
- **Solution**: Check if reverse proxy (Nginx/Apache) is overriding headers

### Issue 2: Credentials Not Working
- **Solution**: Ensure `credentials: true` is set in both backend and frontend
- **Solution**: Use `withCredentials: true` in axios/fetch requests

### Issue 3: Preflight Requests Failing
- **Solution**: Make sure OPTIONS requests return 200/204 status
- **Solution**: Don't require authentication for OPTIONS requests

---

## Frontend Configuration (Already Correct)

Your frontend axios configuration should include:

```javascript
// src/services/api.js
const api = axios.create({
  baseURL: 'https://api.yoraa.in.net/api',
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json'
  }
});
```

---

## Security Checklist

- ✅ Only allow specific origins (not `*`)
- ✅ Use HTTPS for production
- ✅ Set `credentials: true` for cookies/auth
- ✅ Limit allowed methods to what you need
- ✅ Set appropriate `maxAge` for preflight caching
- ✅ Don't expose sensitive headers

---

## Next Steps

1. **SSH into Contabo server** ✓
2. **Update CORS configuration** (based on your backend type)
3. **Restart backend service** ✓
4. **Test with curl command** ✓
5. **Test in browser** ✓
6. **Monitor logs for any issues** ✓

---

## Need Help?

If you're unsure about your backend setup, run this on your Contabo server:

```bash
# Check if Node.js backend
ps aux | grep node

# Check if using Nginx
sudo systemctl status nginx

# Check if using Apache
sudo systemctl status apache2

# Check backend logs
pm2 logs yoraa-backend
# or
sudo journalctl -u yoraa-backend -f
```

Share the output if you need more specific guidance!

---

## Contact Information

- **Backend API**: https://api.yoraa.in.net
- **Frontend**: https://yoraa.in
- **Server IP**: 185.193.19.244
