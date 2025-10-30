# 🎯 CORS Fix Applied - Ready for Production

## ✅ What Was Fixed

### 1. Frontend Code Fixed (`src/services/api.js`)

**Changed:**
```javascript
withCredentials: false, // ❌ OLD
```

**To:**
```javascript
withCredentials: true, // ✅ FIXED - Enable credentials for CORS
```

This allows your frontend to send cookies and authorization headers with cross-origin requests.

---

## 🚀 How to Deploy

### Option 1: Auto-Deploy Script (Recommended)

Run this from your local machine:

```bash
./deploy-to-contabo.sh
```

This script will:
- ✅ Connect to your Contabo server (185.193.19.244)
- ✅ Find your backend directory
- ✅ Install CORS package if needed
- ✅ Update .env.production with correct settings
- ✅ Restart backend with `NODE_ENV=production`
- ✅ Test CORS headers
- ✅ Show you the results

### Option 2: Manual Deploy on Server

SSH into your Contabo server and run:

```bash
# Upload the script
scp quick-cors-fix.sh root@185.193.19.244:/tmp/

# SSH into server
ssh root@185.193.19.244

# Run the fix
bash /tmp/quick-cors-fix.sh
```

---

## 📋 What the Scripts Do

### `deploy-to-contabo.sh`
- Connects to your Contabo server via SSH
- Automatically finds your backend directory
- Installs CORS package
- Creates/updates `.env.production`
- Restarts backend with production settings
- Tests CORS configuration

### `quick-cors-fix.sh`
- Run this **ON the server** (after SSH)
- Finds backend directory automatically
- Installs CORS if missing
- Updates environment variables
- Restarts PM2/systemd
- Tests CORS locally and externally
- Shows logs and status

---

## 🔧 Backend Requirements

Your backend needs this CORS configuration (the scripts will help add it):

```javascript
const cors = require('cors');

const corsOptions = {
  origin: [
    'https://yoraa.in',
    'https://www.yoraa.in',
    'https://api.yoraa.in.net',
    'https://www.yoraa.in.net'
  ],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With']
};

app.use(cors(corsOptions));
app.options('*', cors(corsOptions));
```

---

## ✅ Verification Steps

### 1. Test CORS Headers

```bash
curl -I -X OPTIONS https://api.yoraa.in.net/api/categories \
  -H "Origin: https://yoraa.in" \
  -H "Access-Control-Request-Method: GET"
```

**Expected output:**
```
access-control-allow-origin: https://yoraa.in
access-control-allow-credentials: true
access-control-allow-methods: GET, POST, PUT, DELETE, PATCH, OPTIONS
```

### 2. Test in Browser

1. Go to `https://yoraa.in`
2. Open DevTools (F12) → Console
3. Run:
```javascript
fetch('https://api.yoraa.in.net/api/categories')
  .then(r => r.json())
  .then(d => console.log('✅ Success:', d))
  .catch(e => console.error('❌ Error:', e));
```

4. Should see data, **NO CORS errors**!

### 3. Test Login

1. Go to `https://yoraa.in`
2. Click "Sign in with Google"
3. Login should work without errors
4. Check console - no CORS blocks

---

## 📊 File Changes Summary

| File | Change | Status |
|------|--------|--------|
| `src/services/api.js` | `withCredentials: true` | ✅ Fixed |
| `.env.production` | Already correct | ✅ No change needed |
| Backend `.env.production` | Will be updated by script | ⏳ Pending deployment |
| Backend CORS config | May need to be added | ⏳ Check with script |

---

## 🎬 Quick Start Guide

### For You (Frontend Developer)

1. **Deploy frontend:**
   ```bash
   npm run build
   # Upload dist/ to your hosting (already done if on yoraa.in)
   ```

2. **Deploy backend fix:**
   ```bash
   ./deploy-to-contabo.sh
   ```

3. **Test:**
   - Open https://yoraa.in
   - Try logging in
   - Check console for errors

### For Backend Team

1. **Run the fix on server:**
   ```bash
   ssh root@185.193.19.244
   # Upload quick-cors-fix.sh first, then:
   bash quick-cors-fix.sh
   ```

2. **Verify:**
   ```bash
   pm2 logs yoraa-backend
   curl -I https://api.yoraa.in.net/api/categories -H "Origin: https://yoraa.in"
   ```

---

## 🆘 Troubleshooting

### Issue: "CORS errors still appear"

**Solution:**
1. Clear browser cache (Ctrl+Shift+Delete)
2. Hard refresh (Ctrl+Shift+R)
3. Try incognito mode
4. Verify backend restarted: `ssh root@185.193.19.244 'pm2 list'`

### Issue: "Cannot connect to server"

**Solution:**
1. Check SSH access: `ssh root@185.193.19.244`
2. Verify server is online
3. Check firewall settings
4. Try manual deployment

### Issue: "CORS package not found"

**Solution:**
```bash
ssh root@185.193.19.244
cd /path/to/backend
npm install cors --save
pm2 restart all
```

### Issue: "Backend not restarting"

**Solution:**
```bash
ssh root@185.193.19.244
pm2 delete yoraa-backend
NODE_ENV=production pm2 start index.js --name yoraa-backend
pm2 save
```

---

## 📞 Support Commands

### Check Backend Status
```bash
ssh root@185.193.19.244 'pm2 list'
```

### View Backend Logs
```bash
ssh root@185.193.19.244 'pm2 logs yoraa-backend --lines 50'
```

### Test API
```bash
curl https://api.yoraa.in.net/health
```

### Test CORS
```bash
curl -I https://api.yoraa.in.net/api/categories \
  -H "Origin: https://yoraa.in"
```

---

## 🎉 Expected Result

After deployment:

```
✅ No CORS errors in browser console
✅ Login with Google/Firebase works
✅ Categories load on homepage
✅ Cart functionality works
✅ Wishlist functionality works
✅ All API calls succeed
✅ Happy users! 🎊
```

---

## 📚 Files Created

- ✅ `deploy-to-contabo.sh` - Automated deployment script
- ✅ `quick-cors-fix.sh` - Quick fix for server
- ✅ `backend-cors-config.js` - CORS config template
- ✅ This README

---

## 🔐 Security Notes

- ✅ Only specific origins are allowed (not `*`)
- ✅ Credentials are enabled for authentication
- ✅ HTTPS is enforced in production
- ✅ Environment variables are used for configuration

---

## ⏱️ Timeline

1. **Run deployment script**: 5 minutes
2. **Backend restarts**: 30 seconds
3. **Test in browser**: 2 minutes
4. **Total**: ~8 minutes to complete fix

---

**Ready to deploy?** Run `./deploy-to-contabo.sh` now! 🚀
