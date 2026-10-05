const http = require('http');
const crypto = require('crypto');

const BASE_URL = 'http://localhost:5000';
const PAYMENT_GATEWAY_SECRET = 'vv_pg_secret_webhook_key_2026';

async function req(endpoint, options = {}) {
  const url = new URL(endpoint, BASE_URL);
  const headers = options.headers || {};
  if (options.body && typeof options.body === 'object') {
    headers['Content-Type'] = 'application/json';
    options.body = JSON.stringify(options.body);
  }

  const res = await fetch(url.toString(), {
    method: options.method || 'GET',
    headers,
    body: options.body
  });

  const contentType = res.headers.get('content-type') || '';
  let data;
  if (contentType.includes('application/json')) {
    data = await res.json();
  } else {
    data = await res.text();
  }

  return { status: res.status, headers: res.headers, data };
}

let passedCount = 0;
let failedCount = 0;
const failures = [];

function assert(condition, message, detail = '') {
  if (condition) {
    passedCount++;
    console.log(`  [PASS] ${message}`);
  } else {
    failedCount++;
    console.error(`  [FAIL] ${message} - ${detail}`);
    failures.push({ message, detail });
  }
}

async function runQASuite() {
  console.log('====================================================');
  console.log('🔍 VALORVAULT COMPREHENSIVE QA AUTOMATION SUITE');
  console.log('====================================================\n');

  const randSuffix = Date.now().toString().slice(-6);
  const customerEmail = `customer_${randSuffix}@test.com`;
  const customerPassword = 'Password123!';
  let customerToken = '';
  let customerId = '';
  let testProductId = '';
  let testProductPrice = 0;
  let testOrderNumber = '';
  let testOrderId = '';

  // --------------------------------------------------------------------------
  // PART 1: CUSTOMER JOURNEY (HAPPY PATH)
  // --------------------------------------------------------------------------
  console.log('--- 1. CUSTOMER JOURNEY: REGISTER TO LOGOUT ---');

  // 1.1 Register
  const regRes = await req('/api/auth/register', {
    method: 'POST',
    body: {
      name: 'QA Real Customer',
      email: customerEmail,
      phone: '+91 9876543210',
      password: customerPassword
    }
  });
  assert(regRes.status === 201 && regRes.data.success, 'Register creates new account', JSON.stringify(regRes.data));
  customerToken = regRes.data.token || regRes.data.user?.token;
  customerId = regRes.data.user.id;

  // 1.2 Login
  const loginRes = await req('/api/auth/login', {
    method: 'POST',
    body: {
      email: customerEmail,
      password: customerPassword
    }
  });
  customerToken = loginRes.data.token || loginRes.data.user?.token;
  assert(loginRes.status === 200 && loginRes.data.success && Boolean(customerToken), 'Login succeeds and issues JWT token', JSON.stringify(loginRes.data));

  // 1.3 Browse Products & Categories
  const catRes = await req('/api/categories');
  assert(catRes.status === 200 && (catRes.data.categories || Array.isArray(catRes.data)), 'Browse categories returns categories list');

  const prodsRes = await req('/api/products');
  const prodsList = prodsRes.data.products || (Array.isArray(prodsRes.data) ? prodsRes.data : []);
  assert(prodsRes.status === 200 && prodsList.length > 0, `Browse products returns active catalog (${prodsList.length} items)`);

  const activeInStock = prodsList.find(p => p.stock > 1 && p.status === 'active');
  assert(Boolean(activeInStock), 'Active in-stock product available for purchase test');
  testProductId = activeInStock.id;
  testProductPrice = Number(activeInStock.price);

  // 1.4 Search
  const searchKeyword = activeInStock.name.split(' ')[0];
  const searchRes = await req(`/api/products?search=${encodeURIComponent(searchKeyword)}`);
  const searchList = searchRes.data.products || (Array.isArray(searchRes.data) ? searchRes.data : []);
  assert(searchRes.status === 200 && searchList.some(p => p.id === testProductId), `Search for "${searchKeyword}" returns matching product`);

  // 1.5 Filter
  const filterCatRes = await req(`/api/products?category=${activeInStock.category_id || activeInStock.category}`);
  const filterList = filterCatRes.data.products || (Array.isArray(filterCatRes.data) ? filterCatRes.data : []);
  assert(filterCatRes.status === 200 && filterList.length > 0, 'Filter by category returns matching listings');

  // 1.6 Sort
  const sortRes = await req('/api/products?sort=price-low');
  const sortList = sortRes.data.products || (Array.isArray(sortRes.data) ? sortRes.data : []);
  let isSorted = true;
  for (let i = 0; i < sortList.length - 1; i++) {
    if (Number(sortList[i].price) > Number(sortList[i + 1].price)) {
      isSorted = false;
      break;
    }
  }
  assert(sortRes.status === 200 && isSorted, 'Sort by price-low returns ascending price order');

  // 1.7 Open Product Details
  const detailRes = await req(`/api/products/${testProductId}`);
  assert(detailRes.status === 200 && detailRes.data.success && detailRes.data.product, 'Open product detail loads full specifications and media');

  // 1.8 Wishlist: Add, List, Remove
  const addWishRes = await req('/api/wishlist', {
    method: 'POST',
    headers: { Authorization: `Bearer ${customerToken}` },
    body: { product_id: testProductId }
  });
  assert(addWishRes.status === 200 && addWishRes.data.success, 'Wishlist: Add item to wishlist succeeds');

  const listWishRes = await req('/api/wishlist', {
    headers: { Authorization: `Bearer ${customerToken}` }
  });
  const wishItems = listWishRes.data.wishlist || [];
  assert(listWishRes.status === 200 && wishItems.some(w => w.product_id === testProductId || w.id === testProductId), 'Wishlist: View wishlist shows added product');

  const removeWishRes = await req(`/api/wishlist/${testProductId}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${customerToken}` }
  });
  assert(removeWishRes.status === 200 && removeWishRes.data.success, 'Wishlist: Remove item from wishlist succeeds');

  // 1.9 Coupon Validation
  const couponRes = await req('/api/coupons/validate', {
    method: 'POST',
    headers: { Authorization: `Bearer ${customerToken}` },
    body: { code: 'FIRST50', order_amount: 1000, category_id: activeInStock.category_id }
  });
  assert(couponRes.status === 200 && couponRes.data.success && (couponRes.data.discount > 0 || couponRes.data.coupon?.calculated_discount > 0), 'Apply coupon FIRST50 validates and calculates discount');

  // 1.10 Checkout Order Creation
  const initialStock = Number(activeInStock.stock);
  const checkoutRes = await req('/api/orders', {
    method: 'POST',
    headers: { Authorization: `Bearer ${customerToken}` },
    body: {
      customer_name: 'QA Real Customer',
      customer_email: customerEmail,
      customer_phone: '+91 9876543210',
      items: [{
        id: testProductId,
        quantity: 1,
        price: testProductPrice
      }],
      coupon_code: 'FIRST50'
    }
  });
  assert((checkoutRes.status === 200 || checkoutRes.status === 201) && checkoutRes.data.success && checkoutRes.data.order, 'Checkout creates order successfully', JSON.stringify(checkoutRes.data));
  testOrderId = checkoutRes.data.order.id;
  testOrderNumber = checkoutRes.data.order.order_number;

  // Verify stock was atomically decremented upon checkout
  const checkStockRes = await req(`/api/products/${testProductId}`);
  const stockAfterCheckout = Number(checkStockRes.data.product.stock);
  assert(stockAfterCheckout === initialStock - 1, `Atomic inventory deduction: stock changed from ${initialStock} to ${stockAfterCheckout}`);

  // 1.11 Payment Initiation
  const payInitRes = await req('/api/payments/initiate', {
    method: 'POST',
    headers: { Authorization: `Bearer ${customerToken}` },
    body: { order_id: testOrderId, gateway: 'UPI' }
  });
  assert(payInitRes.status === 200 && payInitRes.data.success && payInitRes.data.session_token, 'Payment initiation generates cryptographic gateway session token');
  const gatewayOrderId = payInitRes.data.gateway_order_id;

  // 1.12 Payment Verification (Valid HMAC Signature)
  const gatewayPaymentId = `pay_${Date.now()}`;
  const validSignature = crypto.createHmac('sha256', PAYMENT_GATEWAY_SECRET).update(`${gatewayOrderId}|${gatewayPaymentId}`).digest('hex');

  const payVerifyRes = await req('/api/payments/verify', {
    method: 'POST',
    headers: { Authorization: `Bearer ${customerToken}` },
    body: {
      order_id: testOrderId,
      gateway_order_id: gatewayOrderId,
      gateway_payment_id: gatewayPaymentId,
      gateway_signature: validSignature,
      amount: checkoutRes.data.order.total_amount
    }
  });
  assert(payVerifyRes.status === 200 && payVerifyRes.data.success && (payVerifyRes.data.order_status === 'DELIVERED' || payVerifyRes.data.status === 'DELIVERED'), 'Payment verification succeeds with authentic HMAC and transitions order to DELIVERED');

  // 1.13 Digital Delivery Access
  const deliveryRes = await req(`/api/orders/${testOrderId}/delivery`, {
    headers: { Authorization: `Bearer ${customerToken}` }
  });
  assert(deliveryRes.status === 200 && deliveryRes.data.success && deliveryRes.data.delivery?.data, 'Digital product delivery: unsealed credentials accessible by owner');

  // 1.14 Order History
  const historyRes = await req('/api/orders/my-orders', {
    headers: { Authorization: `Bearer ${customerToken}` }
  });
  const myOrders = historyRes.data.orders || [];
  assert(historyRes.status === 200 && myOrders.some(o => o.id === testOrderId && o.status === 'DELIVERED'), 'Order history lists completed order with DELIVERED status');

  // 1.15 Customer Account Profile Update
  const updateProfileRes = await req('/api/users/profile', {
    method: 'PUT',
    headers: { Authorization: `Bearer ${customerToken}` },
    body: {
      name: 'QA Real Customer Updated',
      phone: '+91 9999988888'
    }
  });
  assert(updateProfileRes.status === 200 && updateProfileRes.data.success, 'Account profile update succeeds');

  // --------------------------------------------------------------------------
  // PART 2: NEGATIVE TESTS
  // --------------------------------------------------------------------------
  console.log('\n--- 2. NEGATIVE EDGE CASE TESTS ---');

  // 2.1 Wrong password
  const badLoginRes = await req('/api/auth/login', {
    method: 'POST',
    body: { email: customerEmail, password: 'WrongPassword999!' }
  });
  assert(badLoginRes.status === 401 && !badLoginRes.data.success, 'Negative: Wrong password rejected with HTTP 401');

  // 2.2 Invalid email format
  const badRegRes = await req('/api/auth/register', {
    method: 'POST',
    body: { name: 'Bad User', email: 'not-an-email', password: 'Password123!' }
  });
  assert(badRegRes.status === 400 && !badRegRes.data.success, 'Negative: Invalid email rejected with HTTP 400');

  // 2.3 Expired coupon
  const expCouponRes = await req('/api/coupons/validate', {
    method: 'POST',
    headers: { Authorization: `Bearer ${customerToken}` },
    body: { code: 'EXPIRED50', order_amount: 1000 }
  });
  assert(expCouponRes.status === 400 && !expCouponRes.data.success, 'Negative: Expired coupon rejected with HTTP 400');

  // 2.4 Invalid coupon
  const fakeCouponRes = await req('/api/coupons/validate', {
    method: 'POST',
    headers: { Authorization: `Bearer ${customerToken}` },
    body: { code: 'FAKE_COUPON_XYZ', order_amount: 1000 }
  });
  assert(fakeCouponRes.status === 404 && !fakeCouponRes.data.success, 'Negative: Non-existent coupon code rejected with HTTP 404');

  // 2.5 Empty cart checkout
  const emptyCartRes = await req('/api/orders', {
    method: 'POST',
    headers: { Authorization: `Bearer ${customerToken}` },
    body: { customer_name: 'QA Customer', customer_email: customerEmail, customer_phone: '+91 9876543210', items: [] }
  });
  assert(emptyCartRes.status === 400 && !emptyCartRes.data.success, 'Negative: Empty cart checkout rejected with HTTP 400');

  // 2.6 Out of stock checkout attempt
  const outOfStockRes = await req('/api/orders', {
    method: 'POST',
    headers: { Authorization: `Bearer ${customerToken}` },
    body: {
      customer_name: 'QA Customer',
      customer_email: customerEmail,
      customer_phone: '+91 9876543210',
      items: [{ id: testProductId, quantity: 99999, price: testProductPrice }]
    }
  });
  assert(outOfStockRes.status === 400 && !outOfStockRes.data.success, 'Negative: Exorbitant quantity exceeding stock rejected with HTTP 400');

  // 2.7 Price tampering attempt
  const tamperedCheckoutRes = await req('/api/orders', {
    method: 'POST',
    headers: { Authorization: `Bearer ${customerToken}` },
    body: {
      customer_name: 'QA Customer',
      customer_email: customerEmail,
      customer_phone: '+91 9876543210',
      items: [{ id: testProductId, quantity: 1, price: 1.00 }] // tampered client price
    }
  });
  assert(
    (tamperedCheckoutRes.status === 200 || tamperedCheckoutRes.status === 201) && tamperedCheckoutRes.data.order?.subtotal_amount >= testProductPrice,
    `Zero-Trust: Tampered client price (₹1.00) overridden by authoritative DB price (₹${tamperedCheckoutRes.data.order?.subtotal_amount})`
  );

  // 2.8 Payment failure releases reserved stock
  const allProdsNow = (await req('/api/products')).data.products || [];
  const multiStockProd = allProdsNow.find(p => p.stock >= 2) || allProdsNow[0];
  const failProdId = multiStockProd.id;
  const failProdPrice = Number(multiStockProd.price);
  const failOrderStockBefore = Number(multiStockProd.stock);

  const failOrderCheckout = await req('/api/orders', {
    method: 'POST',
    headers: { Authorization: `Bearer ${customerToken}` },
    body: {
      customer_name: 'QA Customer',
      customer_email: customerEmail,
      customer_phone: '+91 9876543210',
      items: [{ id: failProdId, quantity: 1, price: failProdPrice }]
    }
  });
  const failOrderId = failOrderCheckout.data.order?.id;

  // Webhook: payment.failed
  const failWebhookPayload = {
    event_id: `evt_fail_${Date.now()}`,
    event_type: 'payment.failed',
    order_id: failOrderId,
    reason: 'Insufficient bank balance'
  };
  const failSig = crypto.createHmac('sha256', PAYMENT_GATEWAY_SECRET).update(JSON.stringify(failWebhookPayload)).digest('hex');
  const failHookRes = await req('/api/payments/webhook', {
    method: 'POST',
    headers: { 'x-webhook-signature': failSig },
    body: failWebhookPayload
  });
  assert(failHookRes.status === 200 && failHookRes.data.success, 'Negative: payment.failed webhook processed successfully');

  const failOrderStockAfter = Number((await req(`/api/products/${failProdId}`)).data.product.stock);
  assert(failOrderStockAfter === failOrderStockBefore, `Inventory rollback: Reserved stock restored upon payment failure (${failOrderStockBefore} === ${failOrderStockAfter})`);

  // 2.9 Duplicate webhook idempotency
  const dupWebhookRes = await req('/api/payments/webhook', {
    method: 'POST',
    headers: { 'x-webhook-signature': failSig },
    body: failWebhookPayload
  });
  assert(dupWebhookRes.status === 200 && dupWebhookRes.data.message?.includes('already processed'), 'Negative: Duplicate webhook safely skipped idempotently');

  // 2.10 Forged payment signature rejected
  const forgeVerifyRes = await req('/api/payments/verify', {
    method: 'POST',
    headers: { Authorization: `Bearer ${customerToken}` },
    body: {
      order_id: testOrderId,
      gateway_order_id: gatewayOrderId,
      gateway_payment_id: 'pay_fake',
      gateway_signature: 'fake_signature_1234567890abcdef'
    }
  });
  assert(forgeVerifyRes.status === 400 && !forgeVerifyRes.data.success, 'Negative: Forged gateway signature rejected with HTTP 400');

  // 2.11 IDOR Unauthorized Order Access (Alice order accessed by Bob)
  const bobEmail = `bob_${randSuffix}@test.com`;
  const bobReg = await req('/api/auth/register', {
    method: 'POST',
    body: { name: 'Bob Unauthorized', email: bobEmail, password: customerPassword }
  });
  const bobToken = bobReg.data.token || bobReg.data.user?.token;

  const idorOrderRes = await req(`/api/orders/${testOrderId}`, {
    headers: { Authorization: `Bearer ${bobToken}` }
  });
  assert(idorOrderRes.status === 403 && !idorOrderRes.data.success, 'IDOR Protection: User B received HTTP 403 Forbidden attempting to access User A order');

  const idorDeliveryRes = await req(`/api/orders/${testOrderId}/delivery`, {
    headers: { Authorization: `Bearer ${bobToken}` }
  });
  assert(idorDeliveryRes.status === 403 && !idorDeliveryRes.data.success, 'IDOR Protection: User B received HTTP 403 Forbidden attempting to access User A credentials');

  // 2.12 Unauthorized API Access (Customer calling Admin API)
  const adminEndpoints = [
    { method: 'GET', path: '/api/admin/stats' },
    { method: 'GET', path: '/api/admin/payments/queue' },
    { method: 'GET', path: '/api/admin/customers' },
    { method: 'POST', path: '/api/products', body: { name: 'Hacked Item' } },
    { method: 'POST', path: '/api/coupons', body: { code: 'HACK99' } }
  ];

  let allBlocked = true;
  for (const ep of adminEndpoints) {
    const res = await req(ep.path, {
      method: ep.method,
      headers: { Authorization: `Bearer ${customerToken}` },
      body: ep.body
    });
    if (res.status !== 403 && res.status !== 401) {
      allBlocked = false;
      console.error(`Admin leak on ${ep.path}: got ${res.status}`);
    }
  }
  assert(allBlocked, 'Zero-Trust: Customer blocked with HTTP 403 from all admin endpoints');

  // --------------------------------------------------------------------------
  // PART 3: ADMIN WORKFLOWS
  // --------------------------------------------------------------------------
  console.log('\n--- 3. ADMIN WORKFLOWS & MANAGEMENT ---');

  // 3.1 Admin Login
  const adminLoginRes = await req('/api/admin/login', {
    method: 'POST',
    body: {
      email: 'bixxstoreshopify@gmail.com',
      password: 'qaZwsX@12'
    }
  });
  const adminToken = adminLoginRes.data.token || adminLoginRes.data.user?.token;
  assert(adminLoginRes.status === 200 && adminLoginRes.data.success && Boolean(adminToken), 'Admin login succeeds with master credentials');

  // 3.2 Admin Dashboard Stats
  const statsRes = await req('/api/admin/stats', {
    headers: { Authorization: `Bearer ${adminToken}` }
  });
  assert(statsRes.status === 200 && statsRes.data.success && statsRes.data.stats?.revenue, 'Admin dashboard loads revenue, order counts, and analytics');

  // 3.3 Create Product
  const newProductRes = await req('/api/products', {
    method: 'POST',
    headers: { Authorization: `Bearer ${adminToken}` },
    body: {
      name: `QA Test Diamond Account ${randSuffix}`,
      category_id: 'cat_val',
      price: 2499,
      original_price: 3999,
      stock: 5,
      delivery_type: 'instant',
      description: 'QA Test verified account',
      short_desc: 'QA item with instant release',
      specs: JSON.stringify({ Rank: 'Diamond 2', Region: 'AP' }),
      images: JSON.stringify(['/shopify_assets/hero.png'])
    }
  });
  assert(newProductRes.status === 201 && newProductRes.data.success && newProductRes.data.product, 'Admin creates product listing with specifications and stock');
  const createdProdId = newProductRes.data.product.id;

  // 3.4 Edit Product
  const editProdRes = await req(`/api/products/${createdProdId}`, {
    method: 'PUT',
    headers: { Authorization: `Bearer ${adminToken}` },
    body: {
      name: `QA Test Diamond Account ${randSuffix} Updated`,
      price: 2199
    }
  });
  assert(editProdRes.status === 200 && editProdRes.data.success, 'Admin updates product pricing and details');

  // 3.5 Inventory Stock Adjustment
  const adjustStockRes = await req(`/api/products/${createdProdId}/stock-adjustment`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${adminToken}` },
    body: {
      adjustment_type: 'INCREASE',
      quantity_changed: 3,
      reason: 'QA Stock Re-supply'
    }
  });
  assert(adjustStockRes.status === 200 && adjustStockRes.data.success && adjustStockRes.data.stock_after === 8, 'Admin stock adjustment increases inventory to 8 with audit log');

  // 3.6 Customers List & Detail
  const custListRes = await req('/api/admin/customers', {
    headers: { Authorization: `Bearer ${adminToken}` }
  });
  assert(custListRes.status === 200 && custListRes.data.customers?.length > 0, 'Admin retrieves customer directory');

  const custDetailRes = await req(`/api/admin/customers/${customerId}`, {
    headers: { Authorization: `Bearer ${adminToken}` }
  });
  assert(
    custDetailRes.status === 200 && custDetailRes.data.customer?.email === customerEmail && !custDetailRes.data.customer.password,
    'Admin retrieves individual customer details without password hash exposure'
  );

  // 3.7 Coupon Management (Create, Edit, Disable, Delete)
  const newCpnCode = `QA${randSuffix.slice(-4)}`;
  const createCpnRes = await req('/api/coupons', {
    method: 'POST',
    headers: { Authorization: `Bearer ${adminToken}` },
    body: {
      code: newCpnCode,
      discount_type: 'percentage',
      discount_value: 20,
      min_order_value: 500,
      max_uses: 50,
      expiry_date: '2028-12-31'
    }
  });
  assert(createCpnRes.status === 201 && createCpnRes.data.success, `Admin creates coupon ${newCpnCode}`);
  const createdCpnId = createCpnRes.data.coupon?.id || createCpnRes.data.id;

  const toggleCpnRes = await req(`/api/coupons/${createdCpnId}/status`, {
    method: 'PATCH',
    headers: { Authorization: `Bearer ${adminToken}` },
    body: { is_active: false }
  });
  assert(toggleCpnRes.status === 200 && toggleCpnRes.data.success, 'Admin disables coupon status');

  const deleteCpnRes = await req(`/api/coupons/${createdCpnId}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${adminToken}` }
  });
  assert(deleteCpnRes.status === 200 && deleteCpnRes.data.success, 'Admin deletes coupon permanently');

  // 3.8 Deactivate Product
  const deactivateProdRes = await req(`/api/products/${createdProdId}`, {
    method: 'PUT',
    headers: { Authorization: `Bearer ${adminToken}` },
    body: { status: 'inactive' }
  });
  assert(deactivateProdRes.status === 200 && deactivateProdRes.data.success, 'Admin deactivates product listing');

  // Verify deactivated product is not returned in public catalog
  const catalogCheckRes = await req('/api/products');
  const activeCatalog = catalogCheckRes.data.products || [];
  assert(!activeCatalog.some(p => p.id === createdProdId), 'Deactivated product omitted from public customer catalog');

  // --------------------------------------------------------------------------
  // PART 4: TECHNICAL AUDIT (ROBOTS, SITEMAP, ASSET CACHING, SECURITY HEADERS)
  // --------------------------------------------------------------------------
  console.log('\n--- 4. TECHNICAL AUDIT ---');

  const robotsRes = await req('/robots.txt');
  assert(robotsRes.status === 200 && robotsRes.data.includes('User-agent: *') && robotsRes.data.includes('Sitemap:'), 'Technical: /robots.txt serves valid rules');

  const sitemapRes = await req('/sitemap.xml');
  assert(sitemapRes.status === 200 && sitemapRes.data.includes('<?xml') && sitemapRes.data.includes('<urlset'), 'Technical: /sitemap.xml serves valid XML sitemap');

  const secHeaderRes = await req('/api/products');
  const nosniff = secHeaderRes.headers.get('x-content-type-options');
  const xframe = secHeaderRes.headers.get('x-frame-options');
  assert(nosniff === 'nosniff' && xframe === 'SAMEORIGIN', 'Technical: Security headers X-Content-Type-Options and X-Frame-Options present');

  console.log('\n====================================================');
  console.log(`TOTAL TESTS: ${passedCount + failedCount}`);
  console.log(`PASSED: ${passedCount}`);
  console.log(`FAILED: ${failedCount}`);
  console.log('====================================================');

  if (failedCount > 0) {
    console.error('\nFAILURES SUMMARY:');
    failures.forEach((f, idx) => {
      console.error(`${idx + 1}. ${f.message}: ${f.detail}`);
    });
    process.exit(1);
  } else {
    console.log('\n✅ ALL QA TESTS PASSED CLEANLY WITH 0 FAILURES!');
  }
}

runQASuite().catch(err => {
  console.error('Unhandled test suite error:', err);
  process.exit(1);
});
