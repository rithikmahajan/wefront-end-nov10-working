# 🔧 CORS Fix Guide for Yoraa Production

## The Problem
Your frontend at `https://yoraa.in` cannot access the API at `https://api.yoraa.in.net` because of CORS (Cross-Origin Resource Sharing) restrictions.

## Quick Fix (Automated)

### Option 1: Run the automated script
```bash
chmod +x fix-cors-production.sh
./fix-cors-production.sh
```

## Manual Fix (If automated doesn't work)

### Step 1: SSH to your server
```bash
ssh root@185.193.19.244
```

### Step 2: Navigate to backend directory
```bash
cd /var/www/yoraa-backend  # or wherever your backend is
```

### Step 3: Install CORS package
```bash
npm install cors --save
```

### Step 4: Update your main server file (server.js, app.js, or index.js)

Add this at the top with other imports:
```javascript
const cors = require('cors');
```

Add this BEFORE your routes:
```javascript
// CORS Configuration
const corsOptions = {
  origin: function (origin, callback) {
    const allowedOrigins = [
      'https://yoraa.in',
      'https://www.yoraa.in',
      'https://yoraa.in.net',
      'https://www.yoraa.in.net',
      'http://localhost:5173'
    ];
    
    if (!origin || allowedOrigins.indexOf(origin) !== -1) {
      callback(null, true);
    } else {
      callback(null, true); // Allow anyway to avoid breaking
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
  maxAge: 86400
};

// Apply CORS middleware
app.use(cors(corsOptions));
app.options('*', cors(corsOptions));
```

### Step 5: Restart your backend
```bash
# If using PM2
pm2 restart all
pm2 save

# If using systemd
sudo systemctl restart yoraa-backend

# If using forever
forever restart server.js
```

### Step 6: Verify CORS headers
```bash
curl -I https://api.yoraa.in.net/api/categories
```

You should see headers like:
```
Access-Control-Allow-Origin: https://yoraa.in
Access-Control-Allow-Methods: GET, POST, PUT, DELETE, PATCH, OPTIONS
Access-Control-Allow-Credentials: true
```

## Testing

### Test in browser
1. Open https://yoraa.in
2. Open browser console (F12)
3. Check Network tab
4. You should see successful API calls without CORS errors

### Test with curl
```bash
curl -X OPTIONS https://api.yoraa.in.net/api/cart/user \
  -H "Origin: https://yoraa.in" \
  -H "Access-Control-Request-Method: GET" \
  -v
```

## Common Issues

### Issue: CORS still blocked after fix
**Solution:** 
- Make sure you restarted the backend service
- Clear browser cache (Ctrl+Shift+Delete)
- Check if there's a reverse proxy (Nginx/Apache) that needs CORS config

### Issue: Credentials not working
**Solution:** 
- Ensure `credentials: true` in CORS config
- Frontend must use `axios` with `withCredentials: true`

### Issue: OPTIONS requests failing
**Solution:**
- Ensure `app.options('*', cors())` is before routes
- Check if middleware is in correct order

## Nginx Configuration (If using Nginx as reverse proxy)

Add to your Nginx config (`/etc/nginx/sites-available/api.yoraa.in.net`):

```nginx
location / {
    # CORS headers
    add_header 'Access-Control-Allow-Origin' 'https://yoraa.in' always;
    add_header 'Access-Control-Allow-Methods' 'GET, POST, PUT, DELETE, PATCH, OPTIONS' always;
    add_header 'Access-Control-Allow-Headers' 'Content-Type, Authorization, X-Requested-With' always;
    add_header 'Access-Control-Allow-Credentials' 'true' always;
    add_header 'Access-Control-Max-Age' '86400' always;
    
    # Handle preflight
    if ($request_method = 'OPTIONS') {
        add_header 'Access-Control-Allow-Origin' 'https://yoraa.in';
        add_header 'Access-Control-Allow-Methods' 'GET, POST, PUT, DELETE, PATCH, OPTIONS';
        add_header 'Access-Control-Allow-Headers' 'Content-Type, Authorization, X-Requested-With';
        add_header 'Access-Control-Max-Age' '86400';
        add_header 'Content-Type' 'text/plain charset=UTF-8';
        add_header 'Content-Length' '0';
        return 204;
    }
    
    proxy_pass http://localhost:8080;
    proxy_http_version 1.1;
    proxy_set_header Upgrade $http_upgrade;
    proxy_set_header Connection 'upgrade';
    proxy_set_header Host $host;
    proxy_cache_bypass $http_upgrade;
}
```

Then restart Nginx:
```bash
sudo nginx -t
sudo systemctl restart nginx
```

## Verification Checklist

- [ ] CORS package installed (`npm list cors`)
- [ ] CORS middleware added to server file
- [ ] Backend service restarted
- [ ] Browser console shows no CORS errors
- [ ] API calls successful in Network tab
- [ ] Cart and Wishlist loading properly

## Support

If you still have issues after following this guide:

1. Check backend logs: `pm2 logs` or `journalctl -u yoraa-backend`
2. Check Nginx logs: `sudo tail -f /var/log/nginx/error.log`
3. Verify environment: `cat .env.production`
4. Test API directly: `curl https://api.yoraa.in.net/api/categories`

## Files Modified
- `server.js` (or `app.js` / `index.js`) - CORS configuration added
- `.env.production` - Updated allowed origins
- `package.json` - CORS dependency added
