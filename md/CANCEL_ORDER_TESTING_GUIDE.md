# Cancel Order Feature - Testing Guide

## Quick Reference

### How to Test

1. **Navigate to Orders Page**
   - Go to `localhost:5173/orders` (or your dev URL)
   - Make sure you're logged in

2. **Find Cancellable Order**
   - Look for orders with status: "Order Pending" or "Order Confirmed"
   - These orders will have a "Cancel Request" button

3. **Test Cancel Flow**
   - Click "Cancel Request" button
   - Confirm you see the modal with order details
   - Click "Cancel Order" to confirm
   - Watch the loading state
   - Success message should appear
   - Order list refreshes automatically

### Expected Behavior

#### Success Flow:
1. ✅ Modal opens with order number and item details
2. ✅ User confirms cancellation
3. ✅ Loading spinner shows with "Cancelling Order..." message
4. ✅ API call to `PUT /orders/:id/cancel` succeeds
5. ✅ Success screen shows "Order Cancelled Successfully"
6. ✅ After 2 seconds, modal auto-closes
7. ✅ Order list refreshes showing cancelled status
8. ✅ Order now shows "Cancelled" badge

#### Error Flow:
1. ❌ API call fails
2. ❌ Error modal shows with specific error message
3. ❌ User can click "Try Again" to retry
4. ❌ User can click "Close" to dismiss modal

### API Endpoint

```
PUT http://localhost:3776/orders/:orderId/cancel
Headers: Authorization: Bearer <token>
```

### Console Logs to Watch

```javascript
// When cancelling:
🔄 Cancelling order: <orderId>

// On success:
✅ Order cancelled successfully: <response>

// On error:
❌ Failed to cancel order: <error>
```

### Testing Checklist

- [ ] Modal opens when clicking "Cancel Request"
- [ ] Order details display correctly (number, item, image, price)
- [ ] "Go Back" button closes modal
- [ ] "Cancel Order" button triggers API call
- [ ] Loading state shows during API call
- [ ] Success state shows after cancellation
- [ ] Error state shows on failure
- [ ] "Try Again" works on error
- [ ] Order list refreshes after success
- [ ] Cancelled orders show correct status
- [ ] Cancel button only shows for pending/confirmed orders

### Common Issues & Solutions

#### Issue: "Cancel Request" button not showing
**Solution**: Check order status - only pending/confirmed orders can be cancelled

#### Issue: API call fails with 401
**Solution**: Check authentication token is valid

#### Issue: API call fails with 404
**Solution**: Check order ID exists and endpoint is correct

#### Issue: Orders don't refresh after cancellation
**Solution**: Check `onSuccess` callback is being called

#### Issue: Modal shows "Invalid order data"
**Solution**: Check orderData has _id field

### Backend Verification

Make sure backend has:
1. ✅ `PUT /orders/:id/cancel` endpoint implemented
2. ✅ Updates order status to 'cancelled'
3. ✅ Returns success response
4. ✅ Proper error handling for invalid orders

### Files to Check

- `/src/components/CancelOrderModal.jsx` - Modal component
- `/src/pages/Order.jsx` - Orders page
- `/src/services/orderService.js` - API service
- `/src/services/apiEndpoints.js` - Endpoint definitions

## Browser DevTools

### Network Tab
1. Look for `PUT` request to `/orders/:id/cancel`
2. Check request headers include Authorization
3. Check response status (200 = success)

### Console Tab
1. Look for console logs with 🔄, ✅, or ❌ emojis
2. Check for any error messages
3. Verify order refresh logs

## Expected Results

After successful cancellation:
- Order status changes to "Cancelled"
- Refund message shows in modal
- Order list updates automatically
- No page reload required
- User can close modal and see updated status
