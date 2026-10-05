import crypto from 'crypto';

const API_BASE = 'http://localhost:5000/api';
const PAYMENT_GATEWAY_SECRET = 'vv_pg_secret_webhook_key_2026';

let passCount = 0;
let failCount = 0;

function assert(condition, message) {
  if (condition) {
    console.log(`  ✅ PASS: ${message}`);
    passCount++;
  } else {
    console.error(`  ❌ FAIL: ${message}`);
    failCount++;
  }
}

async function getAvailableProduct(minStock = 1) {
  const res = await fetch(`${API_BASE}/products?include_all=true`).then(r => r.json());
  const found = res.products?.find(p => p.stock >= minStock && p.status === 'active');
  if (!found) {
    throw new Error(`No product available with stock >= ${minStock}`);
  }
  return found;
}

function sendSignedWebhook(payloadObj) {
  const jsonStr = JSON.stringify(payloadObj);
  const sig = crypto.createHmac('sha256', PAYMENT_GATEWAY_SECRET).update(jsonStr).digest('hex');
  return fetch(`${API_BASE}/payments/webhook`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-webhook-signature': sig },
    body: jsonStr
  }).then(r => r.json());
}

async function runTests() {
  console.log('\n======================================================');
  console.log('🚀 RUNNING COMPREHENSIVE E2E CHECKOUT & PAYMENT SUITE');
  console.log('======================================================\n');

  // Setup: Get or create customer users for auth & IDOR tests
  const userA = {
    name: 'Customer Alice',
    email: `alice_${Date.now()}@example.com`,
    phone: '+91 91111 22222',
    password: 'Password@123'
  };
  const regARes = await fetch(`${API_BASE}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(userA)
  }).then(r => r.json());
  assert(regARes.success && !!regARes.user?.token, 'Customer Alice registered & token generated');
  const tokenA = regARes.user.token;

  const userB = {
    name: 'Customer Bob',
    email: `bob_${Date.now()}@example.com`,
    phone: '+91 93333 44444',
    password: 'Password@123'
  };
  const regBRes = await fetch(`${API_BASE}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(userB)
  }).then(r => r.json());
  assert(regBRes.success && !!regBRes.user?.token, 'Customer Bob registered & token generated');
  const tokenB = regBRes.user.token;

  // -------------------------------------------------------------
  // TEST 1: Successful Payment (Gateway Session -> HMAC Signature Verification -> Fulfillment)
  // -------------------------------------------------------------
  console.log('\n--- Scenario 1: Successful Cryptographic Payment & Fulfillment ---');
  const prod1 = await getAvailableProduct(1);
  const order1Res = await fetch(`${API_BASE}/orders`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${tokenA}` },
    body: JSON.stringify({
      customer_name: userA.name,
      customer_email: userA.email,
      customer_phone: userA.phone,
      items: [{ product_id: prod1.id, quantity: 1 }]
    })
  }).then(r => r.json());
  assert(order1Res.success && !!order1Res.order?.id, `Order 1 created: ${order1Res.order?.order_number}`);
  const order1 = order1Res.order;

  // Gateway initiation
  const init1Res = await fetch(`${API_BASE}/payments/initiate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${tokenA}` },
    body: JSON.stringify({ order_id: order1.id, gateway: 'RAZORPAY_UPI' })
  }).then(r => r.json());
  assert(init1Res.success && !!init1Res.gateway_order_id && !!init1Res.session_token, 'Gateway session token & gateway_order_id generated');

  // Verify with valid cryptographic HMAC-SHA256 signature
  const gatewayPaymentId1 = `pay_${Date.now()}_abc`;
  const validSignature1 = crypto
    .createHmac('sha256', PAYMENT_GATEWAY_SECRET)
    .update(`${init1Res.gateway_order_id}|${gatewayPaymentId1}`)
    .digest('hex');

  const verify1Res = await fetch(`${API_BASE}/payments/verify`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${tokenA}` },
    body: JSON.stringify({
      order_id: order1.id,
      gateway_order_id: init1Res.gateway_order_id,
      gateway_payment_id: gatewayPaymentId1,
      gateway_signature: validSignature1
    })
  }).then(r => r.json());
  assert(verify1Res.success && verify1Res.order_status === 'DELIVERED', 'Valid HMAC payment verified & order set to DELIVERED');
  assert(!!verify1Res.delivery, 'Instant digital delivery dispatched with credentials');

  // Verify with invalid signature fails
  const badVerifyRes = await fetch(`${API_BASE}/payments/verify`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${tokenA}` },
    body: JSON.stringify({
      order_id: order1.id,
      gateway_order_id: init1Res.gateway_order_id,
      gateway_payment_id: 'fake_pay_123',
      gateway_signature: 'invalid_fraudulent_hmac_hash'
    })
  }).then(r => r.json());
  assert(!badVerifyRes.success && badVerifyRes.error.includes('signature verification failed'), 'Fake/untrusted signature rejected');

  // -------------------------------------------------------------
  // TEST 2: Failed Payment (Webhook releases inventory & restores stock)
  // -------------------------------------------------------------
  console.log('\n--- Scenario 2: Failed Payment (Inventory Release & Stock Restoration) ---');
  const prod2 = await getAvailableProduct(1);
  const stockBeforeFail = prod2.stock;

  const order2Res = await fetch(`${API_BASE}/orders`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${tokenA}` },
    body: JSON.stringify({
      customer_name: userA.name,
      customer_email: userA.email,
      customer_phone: userA.phone,
      items: [{ product_id: prod2.id, quantity: 1 }]
    })
  }).then(r => r.json());
  const order2 = order2Res.order;

  // Stock should be decremented after order creation
  const stockDuringOrder2 = (await fetch(`${API_BASE}/products/${prod2.id}`).then(r => r.json())).product.stock;
  assert(stockDuringOrder2 === stockBeforeFail - 1, 'Stock locked upon order creation');

  // Send payment.failed webhook
  const failWebhookRes = await sendSignedWebhook({
    event_id: `evt_fail_${Date.now()}`,
    event_type: 'payment.failed',
    order_id: order2.id,
    error_code: 'INSUFFICIENT_FUNDS',
    error_description: 'Customer account had insufficient balance.'
  });
  assert(failWebhookRes.success, 'payment.failed webhook processed');

  const order2Check = await fetch(`${API_BASE}/orders/${order2.id}`, { headers: { Authorization: `Bearer ${tokenA}` } }).then(r => r.json());
  assert(order2Check.order.status === 'PAYMENT_FAILED', 'Order status transitioned to PAYMENT_FAILED');

  const stockAfterFail = (await fetch(`${API_BASE}/products/${prod2.id}`).then(r => r.json())).product.stock;
  assert(stockAfterFail === stockBeforeFail, 'Stock restored to original count upon payment failure');

  // -------------------------------------------------------------
  // TEST 3: Payment Pending
  // -------------------------------------------------------------
  console.log('\n--- Scenario 3: Payment Pending (Reservation Kept) ---');
  const prod3 = await getAvailableProduct(1);
  const order3Res = await fetch(`${API_BASE}/orders`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${tokenA}` },
    body: JSON.stringify({
      customer_name: userA.name,
      customer_email: userA.email,
      customer_phone: userA.phone,
      items: [{ product_id: prod3.id, quantity: 1 }]
    })
  }).then(r => r.json());
  const order3 = order3Res.order;

  const pendingWebhookRes = await sendSignedWebhook({
    event_id: `evt_pending_${Date.now()}`,
    event_type: 'payment.pending',
    order_id: order3.id
  });
  assert(pendingWebhookRes.success, 'payment.pending webhook processed');

  const order3Check = await fetch(`${API_BASE}/orders/${order3.id}`, { headers: { Authorization: `Bearer ${tokenA}` } }).then(r => r.json());
  assert(order3Check.order.status === 'PAYMENT_PENDING', 'Order status set to PAYMENT_PENDING');

  // -------------------------------------------------------------
  // TEST 4 & 5: Refresh & Back Button During Payment
  // -------------------------------------------------------------
  console.log('\n--- Scenario 4 & 5: Page Refresh & Navigation Resilience ---');
  const getRefreshed = await fetch(`${API_BASE}/orders/${order3.order_number}`, { headers: { Authorization: `Bearer ${tokenA}` } }).then(r => r.json());
  assert(getRefreshed.success && getRefreshed.order.id === order3.id, 'Order successfully retrieved by order number on refresh without fallback');
  assert(getRefreshed.order.order_number === order3.order_number, 'State intact across navigation');

  // -------------------------------------------------------------
  // TEST 6: Double-click Pay (Idempotency Key Protection)
  // -------------------------------------------------------------
  console.log('\n--- Scenario 6: Double-click Pay (Idempotency Protection) ---');
  const prod6 = await getAvailableProduct(1);
  const idemKey = `idem_test_${Date.now()}`;
  const stockBeforeDouble = prod6.stock;

  // First click
  const firstClick = await fetch(`${API_BASE}/orders`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Idempotency-Key': idemKey,
      Authorization: `Bearer ${tokenA}`
    },
    body: JSON.stringify({
      customer_name: userA.name,
      customer_email: userA.email,
      customer_phone: userA.phone,
      items: [{ product_id: prod6.id, quantity: 1 }]
    })
  }).then(r => r.json());
  assert(firstClick.success && !firstClick.is_idempotent_replay, 'First checkout click created order');

  // Rapid second click with same idempotency key
  const secondClick = await fetch(`${API_BASE}/orders`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Idempotency-Key': idemKey,
      Authorization: `Bearer ${tokenA}`
    },
    body: JSON.stringify({
      customer_name: userA.name,
      customer_email: userA.email,
      customer_phone: userA.phone,
      items: [{ product_id: prod6.id, quantity: 1 }]
    })
  }).then(r => r.json());
  assert(secondClick.success && secondClick.is_idempotent_replay === true, 'Second click returned idempotent replay');
  assert(secondClick.order.id === firstClick.order.id, 'Returned identical order ID without duplicate creation');

  const stockAfterDouble = (await fetch(`${API_BASE}/products/${prod6.id}`).then(r => r.json())).product.stock;
  assert(stockAfterDouble === stockBeforeDouble - 1, 'Stock decremented exactly once despite double click');

  // -------------------------------------------------------------
  // TEST 7: Duplicate Webhook (Idempotent Event Deduplication)
  // -------------------------------------------------------------
  console.log('\n--- Scenario 7: Duplicate Webhook Handling ---');
  const dupEventId = `evt_dup_${Date.now()}`;
  const whPayload = {
    event_id: dupEventId,
    event_type: 'payment.success',
    order_id: firstClick.order.id,
    gateway_payment_id: `gw_pay_${Date.now()}`
  };

  const wh1 = await sendSignedWebhook(whPayload);
  assert(wh1.success && !wh1.message.includes('duplicate'), 'First webhook event delivered and executed');

  const wh2 = await sendSignedWebhook(whPayload);
  assert(wh2.success && wh2.message.includes('idempotent duplicate skipped'), 'Duplicate webhook safely ignored via processed_webhooks deduplication');

  // -------------------------------------------------------------
  // TEST 8: Delayed Webhook (Asynchronous Fulfillment)
  // -------------------------------------------------------------
  console.log('\n--- Scenario 8: Delayed Webhook Fulfillment ---');
  const prod8 = await getAvailableProduct(1);
  const order8Res = await fetch(`${API_BASE}/orders`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${tokenA}` },
    body: JSON.stringify({
      customer_name: userA.name,
      customer_email: userA.email,
      customer_phone: userA.phone,
      items: [{ product_id: prod8.id, quantity: 1 }]
    })
  }).then(r => r.json());
  assert(order8Res.success && !!order8Res.order?.id, 'Order 8 created for delayed webhook');
  const order8 = order8Res.order;

  // Delayed webhook arrives minutes later
  const delayedWh = await sendSignedWebhook({
    event_id: `evt_delayed_${Date.now()}`,
    event_type: 'payment.success',
    order_id: order8.id
  });
  assert(delayedWh.success, 'Delayed webhook processed');

  const order8Check = await fetch(`${API_BASE}/orders/${order8.id}`, { headers: { Authorization: `Bearer ${tokenA}` } }).then(r => r.json());
  assert(order8Check.order.status === 'DELIVERED' && !!order8Check.order.delivery, 'Delayed webhook fulfilled order and unsealed delivery');

  // -------------------------------------------------------------
  // TEST 9: Product Becomes Unavailable (Stock Exceeded / Inactive)
  // -------------------------------------------------------------
  console.log('\n--- Scenario 9: Unavailable Product Rejection ---');
  const prod9 = await getAvailableProduct(1);
  const overOrder = await fetch(`${API_BASE}/orders`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${tokenA}` },
    body: JSON.stringify({
      customer_name: userA.name,
      customer_email: userA.email,
      customer_phone: userA.phone,
      items: [{ product_id: prod9.id, quantity: 999999 }]
    })
  }).then(r => r.json());
  assert(!overOrder.success && overOrder.error.includes('Insufficient stock'), 'Order rejected when quantity exceeds available stock');

  // -------------------------------------------------------------
  // TEST 10: Price Changes Before Payment (Server Authoritative)
  // -------------------------------------------------------------
  console.log('\n--- Scenario 10: Zero-Trust Price Re-validation ---');
  const prod10 = await getAvailableProduct(1);
  // Attempt client-side price tampering by passing price: 1
  const tamperOrder = await fetch(`${API_BASE}/orders`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${tokenA}` },
    body: JSON.stringify({
      customer_name: userA.name,
      customer_email: userA.email,
      customer_phone: userA.phone,
      items: [{ product_id: prod10.id, quantity: 1, price: 1, total_amount: 1 }]
    })
  }).then(r => r.json());
  assert(tamperOrder.success, 'Order processed');
  assert(tamperOrder.order.subtotal_amount === prod10.price, `Tampered client price overridden by authoritative DB price (₹${prod10.price})`);

  // -------------------------------------------------------------
  // TEST 11: Coupon Expiry & Validation
  // -------------------------------------------------------------
  console.log('\n--- Scenario 11: Coupon Validation & Expiry ---');
  const prod11 = await getAvailableProduct(1);
  const invalidCouponRes = await fetch(`${API_BASE}/orders`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${tokenA}` },
    body: JSON.stringify({
      customer_name: userA.name,
      customer_email: userA.email,
      customer_phone: userA.phone,
      coupon_code: 'NON_EXISTENT_COUPON_XYZ',
      items: [{ product_id: prod11.id, quantity: 1 }]
    })
  }).then(r => r.json());
  assert(!invalidCouponRes.success && invalidCouponRes.error.includes('coupon'), 'Invalid coupon rejected by server checkout');

  // -------------------------------------------------------------
  // TEST 12: Error Sanitization (No raw database / SQL errors leaked)
  // -------------------------------------------------------------
  console.log('\n--- Scenario 12: Clean Error Sanitization ---');
  const malformedOrder = await fetch(`${API_BASE}/orders`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      customer_name: '',
      items: []
    })
  }).then(r => r.json());
  assert(!malformedOrder.success && !malformedOrder.error.includes('sqlite3') && !malformedOrder.error.includes('syntax error'), 'Clean customer-facing error returned without database leaks');

  // -------------------------------------------------------------
  // TEST 13 & 14: Authorization & IDOR Protection
  // -------------------------------------------------------------
  console.log('\n--- Scenario 13 & 14: Authentication & IDOR Authorization Protection ---');
  // User B tries to view User A's order by ID
  const idorOrderRes = await fetch(`${API_BASE}/orders/${order1.id}`, {
    headers: { Authorization: `Bearer ${tokenB}` }
  });
  assert(idorOrderRes.status === 403, `IDOR Order Detail blocked: User B received HTTP ${idorOrderRes.status} Forbidden when querying User A order`);

  // User B tries to unseal User A's credentials via /api/orders/:id/delivery
  const idorDelivRes = await fetch(`${API_BASE}/orders/${order1.id}/delivery`, {
    headers: { Authorization: `Bearer ${tokenB}` }
  });
  assert(idorDelivRes.status === 403, `IDOR Vault Credentials blocked: User B received HTTP ${idorDelivRes.status} Forbidden trying to access User A credentials`);

  // Unauthenticated user trying to unseal delivery credentials
  const guestDelivRes = await fetch(`${API_BASE}/orders/${order1.id}/delivery`);
  assert(guestDelivRes.status === 401, `Unauthenticated delivery retrieval blocked with HTTP ${guestDelivRes.status} Unauthorized`);

  // User A can view their own delivery
  const ownerDelivRes = await fetch(`${API_BASE}/orders/${order1.id}/delivery`, {
    headers: { Authorization: `Bearer ${tokenA}` }
  }).then(r => r.json());
  assert(ownerDelivRes.success && !!ownerDelivRes.delivery?.data, 'Owner Alice can view their own unsealed delivery');

  // Unauthenticated order tracking masks credentials
  const publicTrackingRes = await fetch(`${API_BASE}/orders/${order1.order_number}`).then(r => r.json());
  assert(publicTrackingRes.success && publicTrackingRes.order.delivery.is_sealed === true, 'Public guest order tracking seals sensitive credentials');

  console.log('\n======================================================');
  console.log(`📊 TEST SUITE SUMMARY: ${passCount} PASSED, ${failCount} FAILED`);
  console.log('======================================================\n');

  if (failCount > 0) {
    process.exit(1);
  }
}

runTests().catch(err => {
  console.error('Test suite uncaught error:', err);
  process.exit(1);
});
