/**
 * Cart API Test Script - Browser Console
 * Copy and paste this into your browser console to test cart operations
 * Updated: October 20, 2025 - Uses size and sku (NOT sizeId)
 */

// Configuration
const API_BASE = 'http://185.193.19.244:8080/api';
const TEST_PRODUCT_ID = '68e04e4bee87b8be7009bd0d'; // Replace with actual product ID
const TEST_SIZE = 'M';
const TEST_SKU = 'YORAA-M-001'; // Replace with actual SKU

// Helper function to get auth token
const getAuthToken = () => localStorage.getItem('authToken');

// Helper function to get or create guest session
const getGuestSession = () => {
  let sessionId = localStorage.getItem('cart_session_id');
  if (!sessionId) {
    sessionId = `guest_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    localStorage.setItem('cart_session_id', sessionId);
    console.log('🔑 Created guest session:', sessionId);
  }
  return sessionId;
};

// Test 1: Add item to cart
async function testAddToCart() {
  console.log('🧪 TEST 1: Add item to cart');
  
  const authToken = getAuthToken();
  const sessionId = getGuestSession();
  
  const body = {
    itemId: TEST_PRODUCT_ID,
    size: TEST_SIZE,      // ✅ Size string
    sku: TEST_SKU,        // ✅ SKU code
    quantity: 1
  };
  
  // Add sessionId for guest users
  if (!authToken) {
    body.sessionId = sessionId;
  }
  
  const headers = {
    'Content-Type': 'application/json'
  };
  
  if (authToken) {
    headers['Authorization'] = `Bearer ${authToken}`;
  }
  
  try {
    const response = await fetch(`${API_BASE}/cart/add`, {
      method: 'POST',
      headers,
      body: JSON.stringify(body)
    });
    
    const data = await response.json();
    
    console.log('📤 Request:', body);
    console.log('📥 Response:', response.status, data);
    
    if (response.ok) {
      console.log('✅ TEST 1 PASSED: Item added successfully');
      console.log('📦 Response data:', data.data);
      return true;
    } else {
      console.error('❌ TEST 1 FAILED:', data.message);
      return false;
    }
  } catch (err) {
    console.error('❌ TEST 1 ERROR:', err);
    return false;
  }
}

// Test 2: Get cart items
async function testGetCart() {
  console.log('🧪 TEST 2: Get cart items');
  
  const authToken = getAuthToken();
  const sessionId = getGuestSession();
  
  let url;
  const headers = {};
  
  if (authToken) {
    // Authenticated user
    url = `${API_BASE}/cart/user`;
    headers['Authorization'] = `Bearer ${authToken}`;
    console.log('👤 Getting cart for authenticated user');
  } else {
    // Guest user
    url = `${API_BASE}/cart/guest?sessionId=${sessionId}`;
    console.log('👥 Getting cart for guest user');
  }
  
  try {
    const response = await fetch(url, { headers });
    const data = await response.json();
    
    console.log('📥 Response:', response.status, data);
    
    if (response.ok) {
      const items = data.data || [];
      console.log('✅ TEST 2 PASSED: Cart fetched successfully');
      console.log(`📦 Cart has ${items.length} item(s)`);
      console.log('📦 Items:', items);
      return true;
    } else {
      console.error('❌ TEST 2 FAILED:', data.message);
      return false;
    }
  } catch (err) {
    console.error('❌ TEST 2 ERROR:', err);
    return false;
  }
}

// Test 3: Update cart item quantity
async function testUpdateQuantity(newQuantity = 2) {
  console.log('🧪 TEST 3: Update cart item quantity');
  
  const authToken = getAuthToken();
  const sessionId = getGuestSession();
  
  const body = {
    itemId: TEST_PRODUCT_ID,
    size: TEST_SIZE,      // ✅ Size string
    sku: TEST_SKU,        // ✅ SKU code
    quantity: newQuantity
  };
  
  if (!authToken) {
    body.sessionId = sessionId;
  }
  
  const headers = {
    'Content-Type': 'application/json'
  };
  
  if (authToken) {
    headers['Authorization'] = `Bearer ${authToken}`;
  }
  
  try {
    const response = await fetch(`${API_BASE}/cart/update`, {
      method: 'PUT',
      headers,
      body: JSON.stringify(body)
    });
    
    const data = await response.json();
    
    console.log('📤 Request:', body);
    console.log('📥 Response:', response.status, data);
    
    if (response.ok) {
      console.log('✅ TEST 3 PASSED: Quantity updated successfully');
      return true;
    } else {
      console.error('❌ TEST 3 FAILED:', data.message);
      return false;
    }
  } catch (err) {
    console.error('❌ TEST 3 ERROR:', err);
    return false;
  }
}

// Test 4: Remove item from cart
async function testRemoveItem() {
  console.log('🧪 TEST 4: Remove item from cart');
  
  const authToken = getAuthToken();
  const sessionId = getGuestSession();
  
  const body = {
    itemId: TEST_PRODUCT_ID,
    size: TEST_SIZE,      // ✅ Size string
    sku: TEST_SKU         // ✅ SKU code
  };
  
  if (!authToken) {
    body.sessionId = sessionId;
  }
  
  const headers = {
    'Content-Type': 'application/json'
  };
  
  if (authToken) {
    headers['Authorization'] = `Bearer ${authToken}`;
  }
  
  try {
    const response = await fetch(`${API_BASE}/cart/remove`, {
      method: 'DELETE',
      headers,
      body: JSON.stringify(body)
    });
    
    const data = await response.json();
    
    console.log('📤 Request:', body);
    console.log('📥 Response:', response.status, data);
    
    if (response.ok) {
      console.log('✅ TEST 4 PASSED: Item removed successfully');
      return true;
    } else {
      console.error('❌ TEST 4 FAILED:', data.message);
      return false;
    }
  } catch (err) {
    console.error('❌ TEST 4 ERROR:', err);
    return false;
  }
}

// Run all tests
async function runAllTests() {
  console.log('🚀 Starting Cart API Tests...\n');
  console.log('⚙️  Configuration:');
  console.log('   API Base:', API_BASE);
  console.log('   Product ID:', TEST_PRODUCT_ID);
  console.log('   Size:', TEST_SIZE);
  console.log('   SKU:', TEST_SKU);
  console.log('   Auth Token:', getAuthToken() ? '✅ Present' : '❌ Not logged in (guest mode)');
  console.log('   Guest Session:', !getAuthToken() ? getGuestSession() : 'N/A');
  console.log('\n');
  
  const results = {
    addToCart: await testAddToCart(),
    getCart: await testGetCart(),
    updateQuantity: await testUpdateQuantity(),
    removeItem: await testRemoveItem(),
    getFinalCart: await testGetCart()
  };
  
  console.log('\n📊 Test Results:');
  console.log('   Add to Cart:', results.addToCart ? '✅ PASS' : '❌ FAIL');
  console.log('   Get Cart:', results.getCart ? '✅ PASS' : '❌ FAIL');
  console.log('   Update Quantity:', results.updateQuantity ? '✅ PASS' : '❌ FAIL');
  console.log('   Remove Item:', results.removeItem ? '✅ PASS' : '❌ FAIL');
  console.log('   Final Cart Check:', results.getFinalCart ? '✅ PASS' : '❌ FAIL');
  
  const passed = Object.values(results).filter(r => r).length;
  const total = Object.keys(results).length;
  
  console.log(`\n🎯 Overall: ${passed}/${total} tests passed`);
  
  if (passed === total) {
    console.log('✅ ALL TESTS PASSED! Cart API is working correctly.');
  } else {
    console.log('⚠️  Some tests failed. Check the errors above.');
  }
}

// Quick test - just add and get
async function quickTest() {
  console.log('⚡ Quick Test: Add item and verify\n');
  
  console.log('Step 1: Adding item to cart...');
  const added = await testAddToCart();
  
  if (!added) {
    console.log('❌ Quick test failed at Step 1');
    return;
  }
  
  console.log('\nStep 2: Fetching cart...');
  const fetched = await testGetCart();
  
  if (!fetched) {
    console.log('❌ Quick test failed at Step 2');
    return;
  }
  
  console.log('\n✅ QUICK TEST PASSED! Cart is working.');
}

// Export functions to window for easy access
window.cartTests = {
  runAll: runAllTests,
  quick: quickTest,
  add: testAddToCart,
  get: testGetCart,
  update: testUpdateQuantity,
  remove: testRemoveItem
};

console.log('✅ Cart test functions loaded!');
console.log('');
console.log('Usage:');
console.log('  cartTests.quick()      - Quick test (add + get)');
console.log('  cartTests.runAll()     - Run all tests');
console.log('  cartTests.add()        - Test add to cart');
console.log('  cartTests.get()        - Test get cart');
console.log('  cartTests.update()     - Test update quantity');
console.log('  cartTests.remove()     - Test remove item');
console.log('');
console.log('⚠️  IMPORTANT: Update TEST_PRODUCT_ID and TEST_SKU at the top of this script');
console.log('   with actual values from your database before running tests!');
console.log('');
console.log('🚀 Ready to test! Run: cartTests.quick()');
