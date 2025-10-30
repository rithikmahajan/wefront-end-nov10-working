# 🚨 Backend API Issue: Recommendation Endpoints Returning 404

## Issue Summary
The frontend application is making requests to recommendation endpoints that are returning **404 Not Found** errors in production. This is causing the homepage and product pages to fail loading recommended products.

---

## Environment
- **Frontend URL**: https://yoraa.in
- **Backend API**: https://api.yoraa.in.net/api
- **Date Reported**: October 29, 2025
- **Severity**: HIGH (Affects user experience on homepage)

---

## Missing Endpoints

### 1. For You Recommendations
```
GET https://api.yoraa.in.net/api/items/recommendations/for-you?limit=10
```
**Status**: 404 Not Found  
**Expected**: Returns personalized product recommendations for the user  
**Request Headers**:
```
Authorization: Bearer <token> (optional, for logged-in users)
```
**Expected Response**:
```json
{
  "success": true,
  "data": [
    {
      "id": "product_id",
      "name": "Product Name",
      "price": 999,
      "images": ["image_url"],
      "category": "Category Name",
      "discount": 10,
      // ... other product fields
    }
  ]
}
```

---

### 2. Trending Products
```
GET https://api.yoraa.in.net/api/items/recommendations/trending?limit=10
```
**Status**: 404 Not Found  
**Expected**: Returns currently trending/popular products  
**Expected Response**:
```json
{
  "success": true,
  "data": [
    {
      "id": "product_id",
      "name": "Product Name",
      "price": 999,
      "images": ["image_url"],
      "category": "Category Name",
      // ... other product fields
    }
  ]
}
```

---

### 3. Frequently Bought Together
```
GET https://api.yoraa.in.net/api/items/recommendations/frequently-bought?limit=10
```
**Status**: 404 Not Found  
**Expected**: Returns products that are frequently purchased together  
**Expected Response**:
```json
{
  "success": true,
  "data": [
    {
      "id": "product_id",
      "name": "Product Name",
      "price": 999,
      "images": ["image_url"],
      "category": "Category Name",
      // ... other product fields
    }
  ]
}
```

---

## Frontend Code References

### Where These APIs Are Called:
1. **File**: `src/hooks/useRecommendations.js`
   - Lines: 18-70
   - Function: `fetchRecommendations()`

2. **File**: `src/pages/Home.jsx`
   - Uses the `useRecommendations` hook to display:
     - "For You" section
     - "Trending Now" section
     - "Frequently Bought Together" section

3. **File**: `src/services/apiEndpoints.js`
   - Lines: 70-72
   - Endpoint definitions

---

## Current Impact

### User Experience Issues:
1. ❌ Homepage shows empty recommendation sections
2. ❌ Console errors visible in browser DevTools (looks unprofessional)
3. ❌ Personalized shopping experience is not working
4. ❌ Reduces product discovery and potential sales

### Browser Console Errors:
```
Failed to load resource: the server responded with a status of 404 ()
api.yoraa.in.net/api/items/recommendations/for-you?limit=10:1

Failed to load resource: the server responded with a status of 404 ()
api.yoraa.in.net/api/items/recommendations/trending?limit=10:1

Failed to load resource: the server responded with a status of 404 ()
api.yoraa.in.net/api/items/recommendations/frequently-bought?limit=10:1
```

---

## Temporary Frontend Workaround

The frontend currently has no fallback, so these sections appear empty. We need one of the following:

### Option 1: Implement Backend Endpoints (RECOMMENDED)
Backend team implements the three recommendation endpoints as specified above.

### Option 2: Provide Alternative Endpoint
If recommendation engine is not ready, provide an alternative:
```
GET /api/items?limit=10&sort=popular
GET /api/items?limit=10&sort=newest
GET /api/items?limit=10&featured=true
```

### Option 3: Frontend Fallback (TEMPORARY)
Frontend can temporarily fall back to regular product listings, but this reduces personalization.

---

## Backend Implementation Requirements

### Recommendation Algorithm (Suggestions):

#### 1. For You (Personalized)
- **Logged-in users**: Based on browsing history, past purchases, wishlist
- **Guest users**: Based on trending products or category-based suggestions
- **Data needed**: User purchase history, viewed products, categories

#### 2. Trending Products
- **Logic**: Most viewed/purchased in last 7-30 days
- **Can be cached**: Yes (update every 1-6 hours)
- **Query example**: 
  ```sql
  SELECT * FROM products 
  ORDER BY view_count DESC, purchase_count DESC 
  LIMIT 10
  ```

#### 3. Frequently Bought Together
- **Logic**: Products often purchased in same order
- **Can be cached**: Yes (update daily)
- **Query example**:
  ```sql
  SELECT p.* FROM products p
  JOIN order_items oi1 ON p.id = oi1.product_id
  JOIN order_items oi2 ON oi1.order_id = oi2.order_id
  GROUP BY p.id
  ORDER BY COUNT(*) DESC
  LIMIT 10
  ```

---

## Required Backend Response Format

All recommendation endpoints should return:

```json
{
  "success": true,
  "data": [
    {
      "id": "string",
      "name": "string",
      "price": "number",
      "discountPrice": "number (optional)",
      "discount": "number (optional)",
      "images": ["string"],
      "category": "string",
      "brand": "string (optional)",
      "rating": "number (optional)",
      "reviewCount": "number (optional)",
      "inStock": "boolean",
      "slug": "string (optional)"
    }
  ],
  "count": "number",
  "message": "string (optional)"
}
```

### Error Response Format:
```json
{
  "success": false,
  "message": "Error description",
  "error": "Technical error details (optional)"
}
```

---

## Testing Checklist

Once implemented, please verify:

- [ ] All three endpoints return 200 OK
- [ ] Response matches the expected JSON format
- [ ] Returns empty array `[]` when no recommendations (not 404)
- [ ] CORS headers are properly configured for https://yoraa.in
- [ ] Endpoints work with and without authentication token
- [ ] Limit parameter works correctly (default: 10, max: 50)
- [ ] Response time is < 1 second
- [ ] Data is properly paginated if needed

---

## CORS Configuration Required

Ensure backend allows requests from:
```
Access-Control-Allow-Origin: https://yoraa.in
Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS
Access-Control-Allow-Headers: Content-Type, Authorization
Access-Control-Allow-Credentials: true
```

---

## Priority & Timeline

**Priority**: HIGH  
**Requested Completion**: Within 3-5 business days  
**Reason**: Core feature for user engagement and sales conversion

---

## Contact Information

**Frontend Team**:
- Repository: yoraa-web-main-oct-19
- Files affected: `useRecommendations.js`, `Home.jsx`, `apiEndpoints.js`

**Questions?**
Please reach out to the frontend team for clarification on expected data format or behavior.

---

## Additional Notes

1. If recommendation engine is complex, consider implementing simple version first:
   - For You → Show newest products
   - Trending → Show most viewed products
   - Frequently Bought → Show products from same categories

2. These endpoints can be cached aggressively (5-15 minutes) to improve performance

3. Consider implementing proper logging for these endpoints to track usage and performance

---

**Generated**: October 29, 2025  
**Status**: 🔴 OPEN - Awaiting Backend Implementation
