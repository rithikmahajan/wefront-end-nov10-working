# Cancel Order - Visual Flow Diagram

## Complete User Journey

```
┌─────────────────────────────────────────────────────────────────┐
│                        ORDERS PAGE                               │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  Order #68f6ca06                    [Cancel Request]     │  │
│  │  ├─ Status: Order Pending                                │  │
│  │  ├─ Item: Blue T-Shirt                                   │  │
│  │  ├─ Size: M                                              │  │
│  │  └─ Total: ₹ 0.00                                       │  │
│  └──────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
                              │
                              │ User clicks "Cancel Request"
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                    CONFIRMATION MODAL                            │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │                                                           │  │
│  │       Want to cancel your order?                         │  │
│  │                                                           │  │
│  │       Order #68f6ca06                                    │  │
│  │                                                           │  │
│  │       You can cancel orders for a short time after       │  │
│  │       they are placed - free of charge.                  │  │
│  │                                                           │  │
│  │       [   Go Back   ]    [  Cancel Order  ]             │  │
│  │                                                           │  │
│  └──────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
                              │
                              │ User clicks "Cancel Order"
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                    LOADING STATE                                 │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │                                                           │  │
│  │       Cancelling Order #68f6ca06...                      │  │
│  │                                                           │  │
│  │   ┌────────┐                                             │  │
│  │   │ [IMG]  │  Blue T-Shirt                               │  │
│  │   │        │  Qty: 1                                     │  │
│  │   └────────┘  Size: M                                    │  │
│  │               ₹ 0.00                                     │  │
│  │                                                           │  │
│  │               ⏳ [Spinner Animation]                      │  │
│  │                                                           │  │
│  │               Please wait...                             │  │
│  │                                                           │  │
│  └──────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
                              │
                 API Call: PUT /orders/:id/cancel
                              │
            ┌─────────────────┴──────────────────┐
            │                                    │
         SUCCESS                               ERROR
            │                                    │
            ▼                                    ▼
┌─────────────────────────────┐    ┌──────────────────────────────┐
│      SUCCESS STATE          │    │       ERROR STATE            │
│  ┌─────────────────────┐   │    │  ┌──────────────────────┐   │
│  │                     │   │    │  │                      │   │
│  │    ✅ (Green)       │   │    │  │    ❌ (Red)          │   │
│  │                     │   │    │  │                      │   │
│  │  Order Cancelled    │   │    │  │  Failed to Cancel    │   │
│  │    Successfully     │   │    │  │      Order           │   │
│  │                     │   │    │  │                      │   │
│  │  Order #68f6ca06   │   │    │  │  [Error Message]     │   │
│  │                     │   │    │  │                      │   │
│  │  You will receive   │   │    │  │  [  Close  ]         │   │
│  │  a full refund      │   │    │  │  [ Try Again ]       │   │
│  │  within 3-5 days    │   │    │  │                      │   │
│  │                     │   │    │  └──────────────────────┘   │
│  │      [ Done ]       │   │    └──────────────────────────────┘
│  │                     │   │                    │
│  └─────────────────────┘   │                    │ User clicks "Try Again"
└─────────────────────────────┘                    │ (loops back to API call)
            │                                      │
            │ Auto-close after 2s                  │ User clicks "Close"
            ▼                                      ▼
┌─────────────────────────────────────────────────────────────────┐
│                   ORDERS PAGE (REFRESHED)                        │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  Order #68f6ca06                                         │  │
│  │  ├─ Status: ❌ Cancelled                                 │  │
│  │  ├─ Item: Blue T-Shirt                                   │  │
│  │  ├─ Size: M                                              │  │
│  │  └─ Total: ₹ 0.00                                       │  │
│  │                                                           │  │
│  │  No "Cancel Request" button (order is cancelled)         │  │
│  └──────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
```

## API Flow

```
┌─────────────────┐
│  React Frontend │
└────────┬────────┘
         │
         │ 1. User clicks "Cancel Order"
         │
         ▼
┌─────────────────────────────────┐
│  CancelOrderModal.jsx           │
│  ├─ handleCancelOrder()         │
│  └─ setModalState('cancelling') │
└────────┬────────────────────────┘
         │
         │ 2. Call API service
         │
         ▼
┌─────────────────────────────────┐
│  orderService.js                │
│  └─ cancelOrder(orderId, reason)│
└────────┬────────────────────────┘
         │
         │ 3. Make HTTP request
         │
         ▼
┌─────────────────────────────────┐
│  apiEndpoints.js                │
│  └─ orderAPI.cancel(id)         │
└────────┬────────────────────────┘
         │
         │ 4. PUT /orders/:id/cancel
         │    Headers: { Authorization: Bearer <token> }
         │
         ▼
┌─────────────────────────────────┐
│  Backend API (Node.js/Express)  │
│  ├─ Verify token                │
│  ├─ Find order                  │
│  ├─ Update status to 'cancelled'│
│  └─ Return response             │
└────────┬────────────────────────┘
         │
         │ 5. Response
         │
         ▼
┌─────────────────────────────────┐
│  Response Handling              │
│  ├─ Success: 200 OK             │
│  │   └─ Show success modal      │
│  │                               │
│  └─ Error: 4xx/5xx              │
│      └─ Show error modal        │
└────────┬────────────────────────┘
         │
         │ 6. Update UI
         │
         ▼
┌─────────────────────────────────┐
│  Order.jsx                      │
│  ├─ handleCancelSuccess()       │
│  ├─ setRefreshTrigger()         │
│  └─ Re-fetch orders             │
└────────┬────────────────────────┘
         │
         │ 7. Display updated orders
         │
         ▼
┌─────────────────────────────────┐
│  User sees cancelled order      │
│  with updated status badge      │
└─────────────────────────────────┘
```

## State Machine

```
┌──────────────────────────────────────────────────────────────┐
│                     Modal States                             │
└──────────────────────────────────────────────────────────────┘

    [CLOSED]
        │
        │ isOpen = true
        ▼
    ┌─────────┐
    │ CONFIRM │ ◄──── Initial state when modal opens
    └────┬────┘
         │
         │ User clicks "Cancel Order"
         ▼
    ┌──────────┐
    │CANCELLING│ ◄──── Loading state (API call in progress)
    └────┬─────┘
         │
         ├────────────┬────────────┐
         │            │            │
    ┌────▼────┐  ┌───▼────┐  ┌───▼───┐
    │CANCELLED│  │ ERROR  │  │TIMEOUT│
    └────┬────┘  └───┬────┘  └───┬───┘
         │            │            │
         │            │            │
    Success      Retry or      Error
    (Auto-close) Close       handling
         │            │            │
         └────────────┴────────────┘
                     │
                     ▼
                 [CLOSED]
```

## Component Communication

```
┌────────────────────────────────────────────────────────────┐
│                        Order.jsx                            │
│  ┌──────────────────────────────────────────────────────┐  │
│  │  State:                                              │  │
│  │  ├─ orders: []                                       │  │
│  │  ├─ cancellingOrderId: null                          │  │
│  │  └─ refreshTrigger: 0                                │  │
│  │                                                       │  │
│  │  Functions:                                          │  │
│  │  ├─ handleCancelSuccess() → increment refreshTrigger│  │
│  │  └─ setCancellingOrderId(id) → open modal           │  │
│  └──────────────────────────────────────────────────────┘  │
│                            │                                │
│                            │ Props                          │
│                            ▼                                │
│  ┌──────────────────────────────────────────────────────┐  │
│  │          <CancelOrderModal                           │  │
│  │            isOpen={cancellingOrderId !== null}       │  │
│  │            orderData={orders.find(...)}              │  │
│  │            onClose={() => setCancellingOrderId(null)}│  │
│  │            onSuccess={handleCancelSuccess}           │  │
│  │          />                                          │  │
│  └──────────────────────────────────────────────────────┘  │
└────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌────────────────────────────────────────────────────────────┐
│                  CancelOrderModal.jsx                       │
│  ┌──────────────────────────────────────────────────────┐  │
│  │  Props:                                              │  │
│  │  ├─ isOpen: boolean                                  │  │
│  │  ├─ orderData: { _id, items, totalAmount, ... }     │  │
│  │  ├─ onClose: () => void                              │  │
│  │  └─ onSuccess: () => void                            │  │
│  │                                                       │  │
│  │  Actions:                                            │  │
│  │  ├─ Call cancelOrder(orderId, reason)                │  │
│  │  ├─ Show loading/success/error states                │  │
│  │  └─ Call onSuccess() on successful cancellation      │  │
│  └──────────────────────────────────────────────────────┘  │
└────────────────────────────────────────────────────────────┘
```

## Data Flow

```
Order Data Structure:
{
  _id: "68f6ca06...",
  orderNumber: "68f6ca06",
  orderStatus: "pending",
  items: [
    {
      name: "Blue T-Shirt",
      image: "https://...",
      quantity: 1,
      size: "M",
      sku: "TS-001-M"
    }
  ],
  totalAmount: 4895.00,
  awb_code: "AWB123456"
}

Cancel Request Body:
{
  // No body required - orderId in URL
}

Cancel Response (Success):
{
  success: true,
  message: "Order cancelled successfully",
  data: {
    _id: "68f6ca06...",
    orderStatus: "cancelled",
    ...
  }
}

Cancel Response (Error):
{
  success: false,
  message: "Cannot cancel order - already shipped",
  statusCode: 400
}
```
