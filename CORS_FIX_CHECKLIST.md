# ✅ CORS Fix Checklist

Use this to track progress with the backend team.

---

## 📋 Backend Team Tasks

- [ ] **Step 1:** Install CORS package (if not already installed)
  ```bash
  npm install cors
  ```

- [ ] **Step 2:** Update CORS configuration in backend
  - File to edit: Usually `server.js`, `app.js`, or `index.js`
  - Add `http://localhost:5173` to allowed origins
  - See `BACKEND_CORS_FIX.md` for code examples

- [ ] **Step 3:** Restart backend server
  ```bash
  npm restart
  # or
  ctrl+C then npm start
  ```

- [ ] **Step 4:** Verify in backend console
  - Should see "Server running on port 8001" or similar
  - No error messages on startup

---

## 🧪 Frontend Testing Tasks

- [ ] **Step 1:** Open test page
  ```
  http://localhost:5173/test-cors.html
  ```

- [ ] **Step 2:** Check backend status
  - Should show: "✅ CORS Configured" (green)
  - If red: backend not configured yet

- [ ] **Step 3:** Run "Test All Endpoints" button
  - All tests should pass (green checkmarks)
  - No red CORS errors in browser console

- [ ] **Step 4:** Test actual application
  - Go to: `http://localhost:5173`
  - Hover over "Men", "Women", "Kids"
  - Should see subcategories dropdown
  - No errors in console

- [ ] **Step 5:** Test wishlist page
  - Go to: `http://localhost:5173/wishlist`
  - Should load wishlist items (or show empty state)
  - No CORS errors

---

## ✅ Success Indicators

When everything is working:

- [ ] ✅ No red CORS errors in browser console
- [ ] ✅ Backend status shows green "CORS Configured"
- [ ] ✅ All test endpoints return 200 OK
- [ ] ✅ Categories dropdown shows subcategories
- [ ] ✅ Wishlist page loads successfully
- [ ] ✅ API requests complete in < 500ms

---

## ❌ If Still Not Working

### Check These:

1. **Backend actually restarted?**
   - Kill all node processes: `killall node`
   - Start fresh: `npm start`

2. **Correct port?**
   - Backend should be on: `http://localhost:8001`
   - Frontend should be on: `http://localhost:5173`

3. **CORS middleware before routes?**
   ```javascript
   app.use(cors(corsOptions)); // Must be BEFORE routes
   app.use('/api', routes);
   ```

4. **Cleared browser cache?**
   - Close all browser tabs
   - Open in incognito/private mode
   - Try again

5. **Check backend logs**
   - Look for CORS-related errors
   - Look for "OPTIONS" preflight requests

---

## 📞 Need Help?

### For Backend Team:
- Read: `BACKEND_CORS_FIX.md` (detailed guide)
- Test with: Postman (should work)
- Check: Express CORS documentation

### For Frontend Team:
- Test with: `test-cors.html` page
- Check: Browser console (F12)
- Monitor: Network tab for failed requests

---

## 🎯 Quick Reference

**What backend needs to do:**
```javascript
// Add this to backend
const cors = require('cors');
app.use(cors({
  origin: ['http://localhost:3001', 'http://localhost:5173'],
  credentials: true
}));
```

**How to verify:**
```
Open: http://localhost:5173/test-cors.html
Expected: All green ✅
```

---

**Status:** [ ] Not Started | [ ] In Progress | [ ] Complete

**Last Updated:** October 19, 2025  
**Updated By:** _________________  
**Time to Complete:** _________ minutes
