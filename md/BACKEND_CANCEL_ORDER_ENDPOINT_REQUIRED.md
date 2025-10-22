# 🚨 URGENT: Cancel Order Endpoint Missing (404 Error)

**Date:** 22 October 2025  
**Priority:** HIGH  
**Status:** ❌ Not Implemented

---

## 📋 Issue Summary

The frontend is attempting to call the **Cancel Order API endpoint**, but receiving a **404 (Not Found)** error because the endpoint doesn't exist on the backend.

### Error Details
```
Failed to load resource: the server responded with a status of 404 (Not Found)
URL: http://localhost:8001/api/orders/68f6c8c36709d7cf90db3b55/cancel
```

---

## 🔧 Required Backend Implementation

### Endpoint Specification

| Property | Value |
|----------|-------|
| **HTTP Method** | `PUT` |
| **Route** | `/api/orders/:id/cancel` |
| **Full URL** | `http://localhost:8001/api/orders/:id/cancel` |
| **Authentication** | Required (Bearer Token) |

### Request Details

**Headers:**
```javascript
{
  "Authorization": "Bearer <JWT_TOKEN>",
  "Content-Type": "application/json"
}
```

**URL Parameters:**
```javascript
{
  "id": "string" // Order ID (e.g., "68f6c8c36709d7cf90db3b55")
}
```

**Request Body:**
```json
{
  "reason": "string" // Optional: Cancellation reason
}
```

### Expected Response

**Success Response (200 OK):**
```json
{
  "success": true,
  "message": "Order cancelled successfully",
  "data": {
    "orderId": "68f6c8c36709d7cf90db3b55",
    "status": "cancelled",
    "cancelledAt": "2025-10-22T10:30:00.000Z"
  }
}
```

**Error Responses:**

**Order Not Found (404):**
```json
{
  "success": false,
  "message": "Order not found",
  "error": "ORDER_NOT_FOUND"
}
```

**Order Already Cancelled (400):**
```json
{
  "success": false,
  "message": "Order is already cancelled",
  "error": "ORDER_ALREADY_CANCELLED"
}
```

**Unauthorized (401):**
```json
{
  "success": false,
  "message": "Authentication required",
  "error": "UNAUTHORIZED"
}
```

**Cannot Cancel (403):**
```json
{
  "success": false,
  "message": "This order cannot be cancelled (already shipped/delivered)",
  "error": "CANNOT_CANCEL_ORDER"
}
```

---

## 📝 Business Logic Requirements

### Cancellation Rules

1. **User Authorization:**
   - Only the user who placed the order can cancel it
   - Admin users should also be able to cancel orders

2. **Cancellable Statuses:**
   - ✅ `pending`
   - ✅ `confirmed`
   - ✅ `processing`
   - ❌ `shipped` (depends on business logic)
   - ❌ `delivered`
   - ❌ `cancelled`
   - ❌ `returned`

3. **Post-Cancellation Actions:**
   - Update order status to `cancelled`
   - Set `cancelledAt` timestamp
   - Process refund if payment was completed
   - Restore product inventory/stock
   - Send cancellation email notification
   - Update order history/logs

---

## 🔍 Current Frontend Implementation

The frontend is already calling this endpoint from:

**File:** `src/services/orderService.js`

```javascript
export const cancelOrder = async (orderId) => {
  try {
    const response = await apiClient.put(
      API_ENDPOINTS.CANCEL_ORDER(orderId)
    );
    return response.data;
  } catch (error) {
    console.error("Cancel order error:", error);
    throw error;
  }
};
```

**API Endpoint Configuration:** `src/services/apiEndpoints.js`
```javascript
CANCEL_ORDER: (id) => `/orders/${id}/cancel`,
```

---

## 🧪 Testing Checklist

Once implemented, please verify:

- [ ] Endpoint returns 200 for valid cancellation
- [ ] Endpoint returns 404 for non-existent orders
- [ ] Endpoint returns 401 for unauthorized requests
- [ ] Endpoint returns 403 for orders that cannot be cancelled
- [ ] Order status is updated to "cancelled" in database
- [ ] Stock/inventory is restored after cancellation
- [ ] Refund process is triggered (if applicable)
- [ ] User receives cancellation confirmation email
- [ ] Order history logs the cancellation event

---

## 📊 Sample Test Cases

### Test Case 1: Successful Cancellation
```bash
curl -X PUT http://localhost:8001/api/orders/68f6c8c36709d7cf90db3b55/cancel \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIs..." \
  -H "Content-Type: application/json"
```

**Expected:** 200 OK with success response

### Test Case 2: Order Not Found
```bash
curl -X PUT http://localhost:8001/api/orders/invalid-order-id/cancel \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIs..." \
  -H "Content-Type: application/json"
```

**Expected:** 404 Not Found

### Test Case 3: Already Cancelled Order
```bash
# Try to cancel an already cancelled order
curl -X PUT http://localhost:8001/api/orders/{cancelled-order-id}/cancel \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIs..." \
  -H "Content-Type: application/json"
```

**Expected:** 400 Bad Request with "ORDER_ALREADY_CANCELLED"

---

## 🔗 Related Endpoints (For Reference)

These endpoints are already working:

- `GET /orders` - Get all orders for user
- `GET /orders/:id` - Get single order details
- `POST /orders` - Create new order

---

## 📞 Contact Information

**Frontend Developer:** Rithik Mahajan  
**Issue Date:** 22 October 2025  
**Repository:** yoraa-web-main-oct-19  

---

## ⚡ Priority Justification

This is a **HIGH PRIORITY** issue because:

1. Users cannot cancel their orders (critical functionality)
2. Frontend implementation is complete and waiting for backend
3. This affects user experience and trust
4. Order management is a core e-commerce feature

---

## 💡 Additional Notes

- The frontend is currently configured to call `PUT /orders/:id/cancel`
- If you prefer a different HTTP method (e.g., POST), please let us know
- If you need any additional parameters or have questions, please reach out
- We can adjust the frontend implementation if needed to match your API structure

---

## ✅ Action Items for Backend Team

1. [ ] Implement `PUT /api/orders/:id/cancel` endpoint
2. [ ] Add authentication middleware
3. [ ] Implement order status validation
4. [ ] Add inventory restoration logic
5. [ ] Implement refund processing (if applicable)
6. [ ] Add email notification trigger
7. [ ] Test all scenarios (success, errors)
8. [ ] Update API documentation
9. [ ] Notify frontend team when complete
10. [ ] Deploy to development environment

---

**Please confirm once this endpoint is implemented and deployed. Thank you!** 🙏
