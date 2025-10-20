# 🚨 URGENT: CORS Configuration Required

## Hi Backend Team! 👋

The frontend (running on `http://localhost:5173`) cannot connect to the backend API due to CORS restrictions.

---

## ⚡ Quick Fix (5 minutes)

Update your backend CORS configuration to include `http://localhost:5173`:

```javascript
const cors = require('cors');

app.use(cors({
  origin: [
    'http://localhost:3001',
    'http://localhost:5173',  // ← ADD THIS LINE
    'http://localhost:3000'
  ],
  credentials: true
}));
```

**Then restart your backend server.**

---

## 📚 Full Documentation

See **[BACKEND_CORS_FIX.md](./BACKEND_CORS_FIX.md)** for:
- Complete implementation guide
- Multiple solution options
- Environment variable setup
- Production configuration
- Troubleshooting steps

---

## 🧪 Test the Fix

After implementing, open in browser:
```
http://localhost:5173/test-cors.html
```

This will automatically test all API endpoints and show if CORS is working.

---

## 📞 Current Issue

**Error in browser console:**
```
Access to XMLHttpRequest at 'http://localhost:8001/api/categories' 
from origin 'http://localhost:5173' has been blocked by CORS policy: 
The 'Access-Control-Allow-Origin' header has a value 
'http://localhost:3001' that is not equal to the supplied origin.
```

**Translation:** Backend only allows requests from port 3001, but Vite runs on port 5173.

---

## ✅ Success Criteria

After fix:
- ✅ No red CORS errors in browser console
- ✅ API calls return data successfully
- ✅ Test page shows all green checkmarks
- ✅ Frontend can fetch categories, subcategories, wishlist

---

## ⏰ Priority: HIGH
This blocks **all** frontend functionality. Please implement ASAP.

**Estimated time:** 5-10 minutes  
**Required action:** Add one CORS origin + restart server

Thank you! 🙏
