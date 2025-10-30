// Quick Wishlist API Test Script
// Run this in the browser console when on the wishlist page

(async function testWishlistAPI() {
  console.log('🔍 Testing Wishlist API...\n');
  
  const token = localStorage.getItem('authToken');
  if (!token) {
    console.error('❌ No auth token found!');
    return;
  }
  
  try {
    const response = await fetch('http://localhost:5000/api/wishlist', {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });
    
    const data = await response.json();
    
    console.log('✅ API Response:', data);
    console.log('\n📊 Data Structure Analysis:');
    
    // Find the items array
    let items = [];
    if (data?.data?.wishlist) {
      items = data.data.wishlist;
      console.log('✅ Items found at: data.data.wishlist');
    } else if (Array.isArray(data?.data)) {
      items = data.data;
      console.log('✅ Items found at: data.data');
    } else if (data?.wishlist) {
      items = data.wishlist;
      console.log('✅ Items found at: data.wishlist');
    } else if (Array.isArray(data)) {
      items = data;
      console.log('✅ Items found at: data');
    }
    
    console.log(`\n📦 Total items: ${items.length}\n`);
    
    if (items.length > 0) {
      items.forEach((item, index) => {
        console.log(`\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━`);
        console.log(`ITEM #${index + 1}`);
        console.log(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━`);
        console.log('Item ID:', item._id);
        console.log('Item Keys:', Object.keys(item).join(', '));
        
        if (item.itemId) {
          const product = item.itemId;
          console.log('\n✅ itemId is POPULATED');
          console.log('Product ID:', product._id);
          console.log('Product Keys:', Object.keys(product).join(', '));
          
          // Name
          console.log('\n📝 NAME:');
          console.log('  itemName:', product.itemName || '❌');
          console.log('  name:', product.name || '❌');
          
          // Images
          console.log('\n🖼️ IMAGES:');
          if (Array.isArray(product.images)) {
            console.log(`  images array (${product.images.length} items):`);
            product.images.forEach((img, i) => {
              if (typeof img === 'string') {
                console.log(`    [${i}]:`, img);
              } else if (img?.url) {
                console.log(`    [${i}].url:`, img.url);
              } else {
                console.log(`    [${i}]:`, img);
              }
            });
          } else {
            console.log('  images:', product.images || '❌');
          }
          console.log('  image:', product.image || '❌');
          
          // Pricing
          console.log('\n💰 PRICING:');
          if (product.pricing) {
            console.log('  pricing object exists:');
            console.log('    salePrice:', product.pricing.salePrice || '❌');
            console.log('    regularPrice:', product.pricing.regularPrice || '❌');
            console.log('    price:', product.pricing.price || '❌');
          } else {
            console.log('  pricing object: ❌');
          }
          console.log('  salePrice:', product.salePrice || '❌');
          console.log('  regularPrice:', product.regularPrice || '❌');
          console.log('  price:', product.price || '❌');
          
          // Sizes
          console.log('\n📏 SIZES:');
          if (Array.isArray(product.sizes) && product.sizes.length > 0) {
            console.log(`  sizes array (${product.sizes.length} items):`);
            const firstSize = product.sizes[0];
            console.log('  First size keys:', Object.keys(firstSize).join(', '));
            if (firstSize.pricing) {
              console.log('    pricing.salePrice:', firstSize.pricing.salePrice || '❌');
              console.log('    pricing.regularPrice:', firstSize.pricing.regularPrice || '❌');
            }
            console.log('    salePrice:', firstSize.salePrice || '❌');
            console.log('    regularPrice:', firstSize.regularPrice || '❌');
          } else {
            console.log('  sizes: ❌');
          }
          
          console.log('\n📦 FULL PRODUCT OBJECT:');
          console.log(product);
        } else {
          console.log('\n❌ itemId is NOT POPULATED (only ID)');
          console.log('itemId value:', item.itemId);
        }
      });
      
      console.log('\n\n✅ Test Complete! Check the logs above for data structure details.');
    } else {
      console.log('⚠️ No items in wishlist');
    }
    
  } catch (error) {
    console.error('❌ Error:', error);
  }
})();
