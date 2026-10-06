const http = require('http');

function request(options, data) {
  return new Promise((resolve, reject) => {
    const req = http.request(options, (res) => {
      let body = '';
      res.on('data', (chunk) => body += chunk);
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, data: JSON.parse(body) });
        } catch {
          resolve({ status: res.statusCode, raw: body });
        }
      });
    });
    req.on('error', reject);
    if (data) {
      req.write(typeof data === 'string' ? data : JSON.stringify(data));
    }
    req.end();
  });
}

async function runTests() {
  console.log('--- STARTING PRODUCT EDITOR VERIFICATION TESTS ---');

  // 1. Login as Admin
  console.log('\n[TEST 1] Logging in as Admin...');
  const loginRes = await request({
    hostname: '127.0.0.1',
    port: 5000,
    path: '/api/auth/login',
    method: 'POST',
    headers: { 'Content-Type': 'application/json' }
  }, { email: 'bixxstoreshopify@gmail.com', password: 'qaZwsX@12' });

  const token = loginRes.data.token || loginRes.data.user?.token;
  if (loginRes.status !== 200 || !token) {
    throw new Error('Admin login failed: ' + JSON.stringify(loginRes.data));
  }
  console.log('✓ Admin login successful. Token acquired.');

  const adminHeaders = {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`
  };

  // 2. Create Product with Custom Cover, Specs, Highlights, and Auto SKU
  console.log('\n[TEST 2] Creating Product with Explicit Cover, Specs, Highlights & Auto SKU...');
  const createPayload = {
    name: 'Test QA Valorant Champion Account 2026',
    category_id: 'cat_val',
    product_type: 'account',
    price: 4999,
    original_price: 7999,
    stock: 3,
    images: [
      'https://example.com/asset-1.jpg',
      'https://example.com/asset-2-cover.jpg',
      'https://example.com/asset-3.jpg'
    ],
    cover_image: 'https://example.com/asset-2-cover.jpg',
    specs: {
      Rank: 'Radiant #42',
      Region: 'AP / Mumbai',
      Level: '240'
    },
    highlights: [
      'Full Access Original Email',
      'Zero Competitive Bans',
      'Champion 2024 Bundle Maxed'
    ],
    short_desc: 'Radiant AP Account with Champion 2024 Bundle',
    description: 'Detailed description of Radiant account...',
    whats_included: ['Credentials', 'Email', 'Warranty']
  };

  const createRes = await request({
    hostname: '127.0.0.1',
    port: 5000,
    path: '/api/products',
    method: 'POST',
    headers: adminHeaders
  }, createPayload);

  if (createRes.status !== 201 || !createRes.data.success) {
    throw new Error('Create product failed: ' + JSON.stringify(createRes.data));
  }

  const createdId = createRes.data.id;
  const createdProd = createRes.data.product;
  console.log(`✓ Product created successfully! ID: ${createdId}`);
  console.log(`  SKU auto-generated: ${createdProd.sku}`);
  if (!createdProd.sku.startsWith('VV-')) throw new Error('Auto SKU should start with VV-');
  if (createdProd.cover_image !== 'https://example.com/asset-2-cover.jpg') {
    throw new Error(`Cover image mismatch: expected asset-2-cover.jpg, got ${createdProd.cover_image}`);
  }
  console.log('✓ Explicit cover_image correctly persisted.');

  // 3. Read Product by ID
  console.log('\n[TEST 3] Fetching Created Product from API...');
  const getRes = await request({
    hostname: '127.0.0.1',
    port: 5000,
    path: `/api/products/${createdId}`,
    method: 'GET'
  });

  if (getRes.status !== 200 || !getRes.data.success) {
    throw new Error('Fetch product failed: ' + JSON.stringify(getRes.data));
  }
  const fetched = getRes.data.product;
  if (fetched.cover_image !== 'https://example.com/asset-2-cover.jpg') {
    throw new Error('Fetched cover_image did not match');
  }
  if (fetched.specs?.Rank !== 'Radiant #42') {
    throw new Error('Fetched specs did not match');
  }
  if (!fetched.highlights || fetched.highlights.length !== 3) {
    throw new Error('Fetched highlights did not match');
  }
  console.log('✓ Product fetched with exact cover_image, specs, and highlights.');

  // 4. Update Product - Change Cover Image & Add Specs
  console.log('\n[TEST 4] Updating Product Cover Image and Specifications...');
  const updatePayload = {
    cover_image: 'https://example.com/asset-3.jpg',
    specs: {
      Rank: 'Radiant #42',
      Region: 'AP / Mumbai',
      Level: '245',
      'Peak RR': '680'
    },
    highlights: [
      'Full Access Original Email',
      'Zero Competitive Bans',
      'Champion 2024 Bundle Maxed',
      'Peak 680 RR'
    ]
  };

  const updateRes = await request({
    hostname: '127.0.0.1',
    port: 5000,
    path: `/api/products/${createdId}`,
    method: 'PUT',
    headers: adminHeaders
  }, updatePayload);

  if (updateRes.status !== 200 || !updateRes.data.success) {
    throw new Error('Update product failed: ' + JSON.stringify(updateRes.data));
  }

  const getRes2 = await request({
    hostname: '127.0.0.1',
    port: 5000,
    path: `/api/products/${createdId}`,
    method: 'GET'
  });
  const updatedProd = getRes2.data.product;
  if (updatedProd.cover_image !== 'https://example.com/asset-3.jpg') {
    throw new Error('Updated cover_image did not match: ' + updatedProd.cover_image);
  }
  if (updatedProd.specs['Peak RR'] !== '680') {
    throw new Error('Updated spec Peak RR missing');
  }
  if (updatedProd.highlights.length !== 4) {
    throw new Error('Updated highlights count mismatch');
  }
  console.log('✓ Updated cover_image, specs, and highlights confirmed.');

  // 5. Update Product - Delete Cover & Auto-Promote
  console.log('\n[TEST 5] Deleting Cover Image and Testing Auto-Promotion...');
  const deleteCoverPayload = {
    // Remove asset-3 which was the cover
    images: [
      'https://example.com/asset-1.jpg',
      'https://example.com/asset-2-cover.jpg'
    ],
    cover_image: '' // empty, should auto-promote asset-1
  };

  const updateRes2 = await request({
    hostname: '127.0.0.1',
    port: 5000,
    path: `/api/products/${createdId}`,
    method: 'PUT',
    headers: adminHeaders
  }, deleteCoverPayload);

  if (updateRes2.status !== 200 || !updateRes2.data.success) {
    throw new Error('Update failed: ' + JSON.stringify(updateRes2.data));
  }

  const getRes3 = await request({
    hostname: '127.0.0.1',
    port: 5000,
    path: `/api/products/${createdId}`,
    method: 'GET'
  });
  const autoPromotedProd = getRes3.data.product;
  if (autoPromotedProd.cover_image !== 'https://example.com/asset-1.jpg') {
    throw new Error('Auto-promotion failed: expected asset-1.jpg, got ' + autoPromotedProd.cover_image);
  }
  console.log(`✓ Auto-promotion successful: cover_image became ${autoPromotedProd.cover_image}`);

  // 6. Delete Specs - Verify old keys are deleted (no COALESCE bug)
  console.log('\n[TEST 6] Deleting Specification Keys (verifying no COALESCE retention bug)...');
  const deleteSpecsPayload = {
    specs: {
      Rank: 'Immortal 1'
    }
  };

  await request({
    hostname: '127.0.0.1',
    port: 5000,
    path: `/api/products/${createdId}`,
    method: 'PUT',
    headers: adminHeaders
  }, deleteSpecsPayload);

  const getRes4 = await request({
    hostname: '127.0.0.1',
    port: 5000,
    path: `/api/products/${createdId}`,
    method: 'GET'
  });
  const trimmedSpecsProd = getRes4.data.product;
  if (trimmedSpecsProd.specs.Region || trimmedSpecsProd.specs.Level || trimmedSpecsProd.specs['Peak RR']) {
    throw new Error('Specification deletion failed: old keys still present: ' + JSON.stringify(trimmedSpecsProd.specs));
  }
  if (trimmedSpecsProd.specs.Rank !== 'Immortal 1') {
    throw new Error('Updated spec value mismatch');
  }
  console.log('✓ Specs properly replaced; deleted keys removed cleanly.');

  // 7. Storefront Catalog Search Test
  console.log('\n[TEST 7] Testing Storefront Catalog Query...');
  const catRes = await request({
    hostname: '127.0.0.1',
    port: 5000,
    path: '/api/products?search=Champion+Account',
    method: 'GET'
  });

  if (catRes.status !== 200 || !catRes.data.success) {
    throw new Error('Catalog query failed');
  }
  const match = catRes.data.products.find(p => p.id === createdId);
  if (!match) throw new Error('Created product not returned in storefront catalog search');
  if (match.cover_image !== 'https://example.com/asset-1.jpg') {
    throw new Error('Catalog item cover_image mismatch');
  }
  console.log('✓ Storefront catalog accurately serves product with correct cover_image and specs.');

  // 8. Delete Test Product
  console.log('\n[TEST 8] Cleaning up: Deleting Test Product...');
  const deleteRes = await request({
    hostname: '127.0.0.1',
    port: 5000,
    path: `/api/products/${createdId}`,
    method: 'DELETE',
    headers: adminHeaders
  });

  if (deleteRes.status !== 200 || !deleteRes.data.success) {
    throw new Error('Delete product failed: ' + JSON.stringify(deleteRes.data));
  }
  console.log('✓ Test product deleted successfully.');

  console.log('\n======================================================');
  console.log(' ALL 8 PRODUCT EDITOR VERIFICATION TESTS PASSED 100%! ');
  console.log('======================================================');
}

runTests().catch(err => {
  console.error('\n❌ TEST FAILED:', err.message);
  process.exit(1);
});
