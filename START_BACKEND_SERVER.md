# 🚨 BACKEND SERVER NOT RUNNING - ERR_CONNECTION_REFUSED

## 📅 Error Date: October 29, 2025

---

## 🔴 **The Problem**

You're seeing this error in your browser console:

```
GET http://localhost:8001/api/promocode/user/available net::ERR_CONNECTION_REFUSED
GET http://localhost:8001/api/address/user net::ERR_CONNECTION_REFUSED
GET http://localhost:8001/api/cart/user net::ERR_CONNECTION_REFUSED
GET http://localhost:8001/api/wishlist net::ERR_CONNECTION_REFUSED
POST http://localhost:8001/api/orders/calculate-summary net::ERR_CONNECTION_REFUSED
```

### What This Means:
- ❌ Your **backend server is NOT running**
- ❌ Frontend cannot connect to `http://localhost:8001`
- ❌ All API calls are failing
- ❌ Application cannot function properly

---

## ✅ **The Solution**

You need to **START YOUR BACKEND SERVER** on port 8001.

---

## 🚀 **How to Start Backend Server**

### Option 1: If Backend is in `oct-7-backend-admin-main` folder

```bash
# Navigate to your Desktop (or wherever backend is located)
cd ~/Desktop/oct-7-backend-admin-main

# Install dependencies (first time only)
npm install

# Start the backend server
npm start
```

The backend should start on `http://localhost:8001`

### Option 2: If Backend is in a Different Folder

```bash
# Find your backend folder
cd ~/Desktop

# List all folders
ls -la

# Look for folders like:
# - yoraa-backend
# - backend
# - oct-7-backend-admin-main
# - api-server
# - server

# Once found, navigate to it
cd <your-backend-folder-name>

# Install dependencies (if not done)
npm install

# Start the server
npm start
```

### Option 3: If Backend is Running on Port 8000 Instead of 8001

If your backend runs on port **8000**, you need to update the frontend config:

**Update `.env.development`:**
```bash
# Change this line:
VITE_API_URL=http://localhost:8001/api

# To this:
VITE_API_URL=http://localhost:8000/api
```

Then **restart your frontend dev server**:
```bash
# Stop current server (Ctrl + C)
# Then restart:
npm run dev
```

---

## 🧪 **Verify Backend is Running**

### Test 1: Check if Backend Responds

Open your browser and visit:
```
http://localhost:8001/
```

**Expected**: You should see a response (not "This site can't be reached")

### Test 2: Test API Endpoint

```bash
curl http://localhost:8001/api/config/razorpay
```

**Expected Response**:
```json
{
  "success": true,
  "key": "rzp_live_..."
}
```

### Test 3: Check Terminal

In your backend terminal, you should see:
```
✅ Server running on port 8001
✅ Database connected
✅ CORS enabled
```

---

## 📋 **Checklist Before Proceeding**

- [ ] Backend server is running (`npm start` in backend folder)
- [ ] Backend is listening on port **8001** (check terminal output)
- [ ] No errors in backend terminal
- [ ] Test API endpoint returns data (curl test above)
- [ ] Frontend `.env.development` has correct `VITE_API_URL`
- [ ] Frontend dev server restarted after any `.env` changes

---

## 🔧 **Common Issues**

### Issue 1: "Cannot find module" Error in Backend

**Solution:**
```bash
cd ~/Desktop/oct-7-backend-admin-main
rm -rf node_modules package-lock.json
npm install
npm start
```

### Issue 2: Port 8001 Already in Use

**Solution:**
```bash
# Find what's using port 8001
lsof -ti:8001

# Kill the process
kill -9 $(lsof -ti:8001)

# Start backend again
npm start
```

### Issue 3: Backend Starts on Port 8000 Instead of 8001

**Solution:**
Either:
1. Change backend to use port 8001, OR
2. Update frontend `.env.development` to use port 8000

### Issue 4: Backend Folder Not Found

**Possible locations:**
```bash
# Check Desktop
ls ~/Desktop | grep -i backend

# Check Documents
ls ~/Documents | grep -i backend

# Check current directory
ls .. | grep -i backend
```

---

## 🎯 **Quick Fix Command**

**If backend is in `~/Desktop/oct-7-backend-admin-main`:**

```bash
# Open a new terminal and run:
cd ~/Desktop/oct-7-backend-admin-main && npm start
```

**Keep this terminal running!** Do not close it.

---

## 📊 **What Should Happen**

### Before Starting Backend:
```
❌ Frontend: "ERR_CONNECTION_REFUSED"
❌ Backend: Not running
❌ Application: Broken
```

### After Starting Backend:
```
✅ Frontend: Making successful API calls
✅ Backend: Responding with data
✅ Application: Working properly
```

---

## 🔗 **Backend Documentation**

- Backend folder (expected): `~/Desktop/oct-7-backend-admin-main`
- Backend port: `8001`
- API base URL: `http://localhost:8001/api`
- Frontend config: `.env.development`

---

## 💡 **Important Notes**

1. **Two Terminals Required:**
   - Terminal 1: Frontend (`npm run dev`) ← Already running
   - Terminal 2: Backend (`npm start`) ← **NEED TO START THIS**

2. **Keep Backend Running:**
   - Don't close the backend terminal
   - If you close it, all API calls will fail

3. **Environment Variables:**
   - If you change `.env.development`, restart frontend dev server

4. **Database Connection:**
   - Backend also needs database connection
   - Check backend `.env` file for database config

---

## ✅ **Next Steps**

1. **Start Backend Server:**
   ```bash
   cd ~/Desktop/oct-7-backend-admin-main
   npm start
   ```

2. **Verify It's Running:**
   ```bash
   curl http://localhost:8001/api/config/razorpay
   ```

3. **Refresh Frontend:**
   - Reload your browser (Cmd + R)
   - All errors should be gone
   - Application should work

4. **Test Features:**
   - Cart should load
   - Wishlist should load
   - Address page should work
   - Promo codes should appear

---

## 🆘 **Still Having Issues?**

If backend still won't start:

1. Check backend package.json for start script
2. Check backend terminal for error messages
3. Verify database is running (MongoDB/PostgreSQL)
4. Check backend `.env` file exists and is configured
5. Try: `npm install` then `npm start` again

---

## 📞 **Summary**

**Problem:** Backend server not running  
**Solution:** Start backend with `npm start`  
**Location:** `~/Desktop/oct-7-backend-admin-main`  
**Port:** 8001  
**Status:** ⏳ WAITING FOR BACKEND TO START  

Once backend is running, all your frontend errors will disappear! 🎉
