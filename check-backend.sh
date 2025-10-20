#!/bin/bash
echo "Checking backend endpoints..."
curl -s -X GET http://localhost:8001/api/promocodes/available 2>&1 | head -20
echo ""
echo "---"
curl -s -X GET http://localhost:8001/api/payment/razorpay-key 2>&1 | head -20
