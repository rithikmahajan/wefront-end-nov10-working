# Troubleshooting: Browse More Products Not Showing

## Problem
Products were not displaying on the Browse pages (New Arrivals, Trending, For You, Frequently Bought).

## Root Cause Analysis
The issue was in the `useRecommendations` hook not properly extracting the products array from the API response.

## Fixes Applied

### 1. Updated `useRecommendations` Hook (`src/hooks/useRecommendations.js`)
**Problem**: The hook was setting the entire response data instead of extracting the products array.

**Solution**: Added comprehensive response structure handling:
```javascript
// Try different response structures
if (response.data?.success && response.data?.data?.products) {
  products = response.data.data.products;
} else if (response.data?.data?.products) {
  products = response.data.data.products;
} else if (response.data?.products) {
  products = response.data.products;
} else if (response.data?.success && Array.isArray(response.data?.data)) {
  products = response.data.data;
} else if (Array.isArray(response.data?.data)) {
  products = response.data.data;
} else if (Array.isArray(response.data)) {
  products = response.data;
}
```

### 2. Added Debugging Console Logs
Added console.log statements to track:
- API response structure
- Extracted products data
- Error details with response status

### 3. Improved Error Handling
- Better error messages showing backend response
- Fallback to empty array instead of null
- Retry button on error page

### 4. Enhanced Browse Page (`src/pages/Browse.jsx`)
- Added Array.isArray() check before rendering
- Better "No products found" message
- Debug logging for products state

## How to Debug

### Check Browser Console
Open the browser developer console (F12) and look for these logs:

1. **API Response**: 
   ```
   API Response for new-arrivals: { ... }
   ```

2. **Extracted Products**:
   ```
   Extracted products for new-arrivals: [ ... ]
   ```

3. **Browse Page Debug**:
   ```
   Browse page debug: { type, config, products, loading, error }
   ```

4. **Final Render Check**:
   ```
   Final render check: { products: [...], productsLength: X }
   ```

### Check Network Tab
1. Open Network tab in browser dev tools
2. Filter by "Fetch/XHR"
3. Look for requests to `/items/recommendations/...`
4. Check:
   - Status code (should be 200)
   - Response data structure
   - Any error messages

### Common Issues & Solutions

#### Issue 1: Backend Not Running
**Symptoms**: 
- Network errors in console
- "Failed to fetch" errors
- Request timeout

**Solution**: 
- Check if backend server is running on `http://localhost:8001` (development) or `https://api.yoraa.in.net` (production)
- Verify in `src/services/api.js` that the API_URL is correct

#### Issue 2: Empty Response from Backend
**Symptoms**:
- No error messages
- "No products found" displayed
- Empty array in console logs

**Solution**:
- Backend might not have recommendation data yet
- Check backend logs
- Verify recommendation endpoints are returning data:
  ```
  GET /api/items/recommendations/new-arrivals?limit=50
  GET /api/items/recommendations/trending?limit=50
  GET /api/items/recommendations/for-you?limit=50
  GET /api/items/recommendations/frequently-bought?limit=50
  ```

#### Issue 3: CORS Errors
**Symptoms**:
- CORS policy errors in console
- Request blocked by browser

**Solution**:
- Backend needs to allow requests from frontend domain
- Check backend CORS configuration
- Verify `withCredentials: true` is set in `api.js`

#### Issue 4: Wrong Response Structure
**Symptoms**:
- Console shows "No products found in response"
- Response exists but products array not extracted

**Solution**:
- Check actual response structure in Network tab
- Update the response parsing logic in `useRecommendations` hook
- Common structures:
  - `response.data.data.products`
  - `response.data.products`
  - `response.data.data` (if data itself is array)

## Testing Checklist

✅ Open browser console (F12)
✅ Navigate to Browse More > New Arrivals
✅ Check console for API response logs
✅ Verify products array is populated
✅ Check that products are rendering on page
✅ Test all 4 recommendation types:
   - New Arrivals
   - Trending Now
   - For You
   - Frequently Bought

## Expected Behavior

When working correctly:
1. Click "Browse More" dropdown in header
2. Select any recommendation type
3. See loading spinner briefly
4. Products grid appears with recommendation items
5. Console shows successful API response and extracted products

## Backend Requirements

The backend must implement these endpoints:

```
GET /api/items/recommendations/new-arrivals?limit=50
GET /api/items/recommendations/trending?limit=50
GET /api/items/recommendations/for-you?limit=50
GET /api/items/recommendations/frequently-bought?limit=50
```

Expected response structure (one of these formats):
```json
{
  "success": true,
  "data": {
    "products": [ /* array of products */ ]
  }
}

// OR

{
  "data": {
    "products": [ /* array of products */ ]
  }
}

// OR

{
  "products": [ /* array of products */ ]
}

// OR

{
  "data": [ /* array of products */ ]
}
```

## Next Steps

1. Refresh the browser to see the fixes
2. Check console for debug logs
3. If still not working, check backend endpoints
4. Once working, you can remove the console.log statements for production
