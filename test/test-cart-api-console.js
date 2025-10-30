// Quick test script - Paste this in browser console to test cart API

const testCartAPI = async () => {
  console.log('🧪 Starting Cart API Test...');
  
  // Get auth token
  const token = localStorage.getItem('userToken');
  if (!token) {
    console.error('❌ No auth token found! Please login first.');
    return;
  }
  
  console.log('✅ Token found:', token.substring(0, 20) + '...');
  
  const baseURL = 'http://185.193.19.244:8080/api';
  
  // Test 1: Get cart (current state)
  console.log('\n📝 Test 1: Fetching current cart...');
  try {
    const response = await fetch(`${baseURL}/cart/user`, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });
    const data = await response.json();
    console.log('Current cart:', data);
    console.log('Items count:', data.data?.length || 0);
  } catch (err) {
    console.error('❌ Get cart failed:', err);
  }
  
  // Test 2: Try adding an item with MINIMAL data
  console.log('\n📝 Test 2: Adding item with minimal data...');
  try {
    const addData = {
      itemId: "68e04e4bee87b8be7009bd0d", // Replace with actual product ID
      quantity: 1,
      size: "M" // Using size string first
    };
    
    console.log('Sending data:', addData);
    
    const response = await fetch(`${baseURL}/cart/add`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(addData)
    });
    
    const data = await response.json();
    console.log('Add response:', data);
    
    if (response.ok) {
      console.log('✅ Add successful!');
    } else {
      console.error('❌ Add failed:', data);
    }
  } catch (err) {
    console.error('❌ Add request failed:', err);
  }
  
  // Test 3: Get cart again to verify
  console.log('\n📝 Test 3: Fetching cart after add...');
  try {
    const response = await fetch(`${baseURL}/cart/user`, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });
    const data = await response.json();
    console.log('Cart after add:', data);
    console.log('Items count:', data.data?.length || 0);
    
    if (data.data && data.data.length > 0) {
      console.log('✅ SUCCESS! Item was added to cart!');
      console.log('Cart items:', data.data);
    } else {
      console.log('⚠️ Cart is still empty. Item was not saved.');
    }
  } catch (err) {
    console.error('❌ Get cart failed:', err);
  }
  
  // Test 4: Try with sizeId instead
  console.log('\n📝 Test 4: Adding item with sizeId...');
  try {
    const addData = {
      itemId: "68e04e4bee87b8be7009bd0d", // Replace with actual product ID
      sizeId: "ACTUAL_SIZE_ID_HERE", // Replace with actual size MongoDB _id
      quantity: 1,
      size: "M",
      sku: "TEST-SKU"
    };
    
    console.log('Sending data with sizeId:', addData);
    
    const response = await fetch(`${baseURL}/cart/add`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(addData)
    });
    
    const data = await response.json();
    console.log('Add response (with sizeId):', data);
  } catch (err) {
    console.error('❌ Add with sizeId failed:', err);
  }
  
  // Test 5: Final cart check
  console.log('\n📝 Test 5: Final cart check...');
  try {
    const response = await fetch(`${baseURL}/cart/user`, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });
    const data = await response.json();
    console.log('Final cart state:', data);
    console.log('Items count:', data.data?.length || 0);
  } catch (err) {
    console.error('❌ Get cart failed:', err);
  }
  
  console.log('\n✅ Test complete!');
};

// Run the test
testCartAPI();
