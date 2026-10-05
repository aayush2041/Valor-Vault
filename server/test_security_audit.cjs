const crypto = require('crypto');

const BASE_URL = 'http://localhost:5000';
const PAYMENT_GATEWAY_SECRET = process.env.PAYMENT_GATEWAY_SECRET || 'vv_pg_secret_webhook_key_2026';

async function req(url, options = {}) {
  const res = await fetch(`${BASE_URL}${url}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {})
    }
  });
  let data;
  try {
    data = await res.json();
  } catch {
    data = null;
  }
  return { status: res.status, headers: res.headers, data };
}

let passed = 0;
let failed = 0;

function assert(condition, testName) {
  if (condition) {
    console.log(`  [PASS] ${testName}`);
    passed++;
  } else {
    console.error(`  [FAIL] ${testName}`);
    failed++;
  }
}

async function runSecurityTests() {
  console.log('\n--- 1. AUTHENTICATION & PASSWORD HARDENING ---');

  // Test 1: Register with invalid email
  const badEmailRes = await req('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify({ name: 'Hacker', email: 'not-an-email', password: 'password123' })
  });
  assert(badEmailRes.status === 400 && badEmailRes.data.error.includes('valid email'), 'Registration rejects invalid email format');

  // Test 2: Register with short password
  const shortPassRes = await req('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify({ name: 'Hacker', email: 'valid@test.com', password: '123' })
  });
  assert(shortPassRes.status === 400 && shortPassRes.data.error.includes('6 characters'), 'Registration rejects password < 6 characters');

  // Test 3: Register valid customer Alice
  const aliceEmail = `alice_${Date.now()}@example.com`;
  const aliceReg = await req('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify({ name: 'Alice Test', email: aliceEmail, phone: '+91 9876543210', password: 'SecurePassword123!' })
  });
  assert(aliceReg.status === 201 && aliceReg.data.user?.token, 'Customer Alice registered successfully');
  const aliceToken = aliceReg.data.user.token;
  const aliceId = aliceReg.data.user.id;

  // Test 4: Register valid customer Bob
  const bobEmail = `bob_${Date.now()}@example.com`;
  const bobReg = await req('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify({ name: 'Bob Test', email: bobEmail, phone: '+91 9123456789', password: 'BobPassword123!' })
  });
  assert(bobReg.status === 201 && bobReg.data.user?.token, 'Customer Bob registered successfully');
  const bobToken = bobReg.data.user.token;
  const bobId = bobReg.data.user.id;

  // Test 5: Login with incorrect password
  const wrongLogin = await req('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email: aliceEmail, password: 'WrongPassword' })
  });
  assert(wrongLogin.status === 401, 'Login rejects incorrect password with 401 Unauthorized');

  // Test 6: Login with correct password
  const goodLogin = await req('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email: aliceEmail, password: 'SecurePassword123!' })
  });
  assert(goodLogin.status === 200 && goodLogin.data.user?.token, 'Login succeeds with valid password');

  // Test 7: Customer password update requires valid current password
  const badPwdChange = await req('/api/auth/password', {
    method: 'PUT',
    headers: { Authorization: `Bearer ${aliceToken}` },
    body: JSON.stringify({ current_password: 'WrongPassword', new_password: 'NewSecurePassword123!' })
  });
  assert(badPwdChange.status === 400, 'Password update rejects incorrect current password');

  const goodPwdChange = await req('/api/auth/password', {
    method: 'PUT',
    headers: { Authorization: `Bearer ${aliceToken}` },
    body: JSON.stringify({ current_password: 'SecurePassword123!', new_password: 'NewSecurePassword123!' })
  });
  assert(goodPwdChange.status === 200 && goodPwdChange.data.success, 'Password update succeeds with valid current password');

  // Test 8: Login with old password fails, new password succeeds
  const oldLoginFail = await req('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email: aliceEmail, password: 'SecurePassword123!' })
  });
  const newLoginSuccess = await req('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email: aliceEmail, password: 'NewSecurePassword123!' })
  });
  assert(oldLoginFail.status === 401 && newLoginSuccess.status === 200, 'Old password revoked and new password active');

  console.log('\n--- 2. AUTHORIZATION & IDOR PROTECTION ---');

  // Create an order for Alice
  const productsRes = await req('/api/products?status=active');
  const product = productsRes.data.products.find(p => p.stock > 0 && p.status === 'active') || productsRes.data.products[0];

  const orderRes = await req('/api/orders', {
    method: 'POST',
    headers: { Authorization: `Bearer ${aliceToken}` },
    body: JSON.stringify({
      user_id: aliceId,
      customer_name: 'Alice Test',
      customer_email: aliceEmail,
      customer_phone: '+91 9876543210',
      items: [{ product_id: product.id, quantity: 1, price: product.price }],
      payment_method: 'UPI'
    })
  });
  assert(orderRes.status === 201 && orderRes.data.order?.id, 'Order created for Alice');
  const aliceOrderId = orderRes.data.order.id;
  const aliceOrderNumber = orderRes.data.order.order_number;

  // Test 9: Bob tries to access Alice's order (IDOR Prevention)
  const bobAccessAliceOrder = await req(`/api/orders/${aliceOrderId}`, {
    headers: { Authorization: `Bearer ${bobToken}` }
  });
  assert(bobAccessAliceOrder.status === 403, 'Bob cannot access Alice’s order (IDOR prevented with 403 Forbidden)');

  // Test 10: Bob tries to access Alice's digital delivery vault credentials
  const bobAccessAliceDelivery = await req(`/api/orders/${aliceOrderId}/delivery`, {
    headers: { Authorization: `Bearer ${bobToken}` }
  });
  assert(bobAccessAliceDelivery.status === 403, 'Bob cannot access Alice’s delivery credentials (403 Forbidden)');

  // Test 11: Unauthenticated guest tracks Alice's order -> PII is masked and credentials sealed
  const guestTrackOrder = await req(`/api/orders/${aliceOrderNumber}`);
  assert(
    guestTrackOrder.status === 200 &&
    guestTrackOrder.data.order.customer_email.includes('***') &&
    guestTrackOrder.data.order.user_id === null,
    'Guest tracking masks customer email and sanitizes user ID'
  );

  // Test 12: Bob tries to submit payment proof for Alice's order
  const bobPayAliceOrder = await req(`/api/orders/${aliceOrderId}/payment`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${bobToken}` },
    body: JSON.stringify({ utr: 'UTR123456789', method: 'UPI', screenshot_url: '/uploads/fake.png' })
  });
  assert(bobPayAliceOrder.status === 403, 'Bob cannot submit payment proof for Alice’s order (403 Forbidden)');

  // Test 13: Bob tries to acknowledge delivery on Alice's order
  const bobAckAliceDelivery = await req(`/api/orders/${aliceOrderId}/acknowledge-delivery`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${bobToken}` },
    body: JSON.stringify({})
  });
  assert(bobAckAliceDelivery.status === 403, 'Bob cannot acknowledge delivery for Alice’s order (403 Forbidden)');

  // Test 14: Bob tries to request refund on Alice's order
  const bobRefundAliceOrder = await req(`/api/orders/${aliceOrderId}/refund-request`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${bobToken}` },
    body: JSON.stringify({ reason: 'Give me money' })
  });
  assert(bobRefundAliceOrder.status === 403, 'Bob cannot request refund on Alice’s order (403 Forbidden)');

  console.log('\n--- 3. PAYMENT GATEWAY VERIFICATION & WEBHOOK SECURITY ---');

  // Test 15: Payment initiation generates session token
  const initRes = await req('/api/payments/initiate', {
    method: 'POST',
    body: JSON.stringify({ order_id: aliceOrderId, gateway: 'UPI' })
  });
  assert(initRes.status === 200 && initRes.data.session_token, 'Payment session initiated with cryptographic HMAC token');
  const gatewayOrderId = initRes.data.gateway_order_id;

  // Test 16: Verify payment with fake/tampered signature
  const fakeVerify = await req('/api/payments/verify', {
    method: 'POST',
    body: JSON.stringify({
      order_id: aliceOrderId,
      gateway_order_id: gatewayOrderId,
      gateway_payment_id: 'pay_test_123',
      gateway_signature: 'invalid_tampered_signature_999'
    })
  });
  assert(fakeVerify.status === 400 && fakeVerify.data.error.includes('signature verification failed'), 'Payment verification rejects forged HMAC signature');

  // Test 17: Verify payment with authentic cryptographic signature
  const gatewayPaymentId = `pay_live_${Date.now()}`;
  const validSig = crypto
    .createHmac('sha256', PAYMENT_GATEWAY_SECRET)
    .update(`${gatewayOrderId}|${gatewayPaymentId}`)
    .digest('hex');

  const validVerify = await req('/api/payments/verify', {
    method: 'POST',
    body: JSON.stringify({
      order_id: aliceOrderId,
      gateway_order_id: gatewayOrderId,
      gateway_payment_id: gatewayPaymentId,
      gateway_signature: validSig
    })
  });
  assert(validVerify.status === 200 && validVerify.data.order_status === 'DELIVERED', 'Payment verification succeeds with valid HMAC signature and delivers assets');

  // Test 18: Payment verification idempotency (replaying same verification does not re-deduct or double-spend)
  const replayVerify = await req('/api/payments/verify', {
    method: 'POST',
    body: JSON.stringify({
      order_id: aliceOrderId,
      gateway_order_id: gatewayOrderId,
      gateway_payment_id: gatewayPaymentId,
      gateway_signature: validSig
    })
  });
  assert(replayVerify.status === 200 && replayVerify.data.message.includes('already verified'), 'Payment verification is idempotent upon replay');

  // Test 19: Webhook without signature is REJECTED (mandatory signature enforcement)
  const unsignedWebhook = await req('/api/payments/webhook', {
    method: 'POST',
    body: JSON.stringify({
      event_type: 'payment.captured',
      order_id: aliceOrderId
    })
  });
  assert(unsignedWebhook.status === 401, 'Unsigned webhook is rejected with 401 Unauthorized');

  // Test 20: Webhook with forged signature is REJECTED
  const forgedWebhook = await req('/api/payments/webhook', {
    method: 'POST',
    headers: { 'x-webhook-signature': 'forged_fake_sig' },
    body: JSON.stringify({
      event_type: 'payment.captured',
      order_id: aliceOrderId
    })
  });
  assert(forgedWebhook.status === 400, 'Webhook with forged signature is rejected with 400 Bad Request');

  // Test 21: Webhook with authentic HMAC signature is processed
  const eventId = `evt_test_${Date.now()}`;
  const webhookBody = {
    event_id: eventId,
    event_type: 'payment.captured',
    order_id: aliceOrderId,
    gateway_order_id: gatewayOrderId
  };
  const validWebhookSig = crypto
    .createHmac('sha256', PAYMENT_GATEWAY_SECRET)
    .update(`${eventId}|${aliceOrderId}`)
    .digest('hex');

  const validWebhook = await req('/api/payments/webhook', {
    method: 'POST',
    headers: { 'x-webhook-signature': validWebhookSig },
    body: JSON.stringify(webhookBody)
  });
  assert(validWebhook.status === 200 && validWebhook.data.success, 'Webhook with authentic HMAC signature is accepted');

  // Test 22: Webhook duplicate event is deduplicated idempotently
  const duplicateWebhook = await req('/api/payments/webhook', {
    method: 'POST',
    headers: { 'x-webhook-signature': validWebhookSig },
    body: JSON.stringify(webhookBody)
  });
  assert(duplicateWebhook.status === 200 && duplicateWebhook.data.message.includes('already processed'), 'Duplicate webhook event is skipped idempotently');

  console.log('\n--- 4. INPUT VALIDATION & REVIEW / TICKET HARDENING ---');

  // Test 23: Review with invalid rating (> 5)
  const badReviewHigh = await req('/api/reviews', {
    method: 'POST',
    body: JSON.stringify({
      product_id: product.id,
      customer_name: 'Tester',
      rating: 6,
      comment: 'Great'
    })
  });
  assert(badReviewHigh.status === 400 && badReviewHigh.data.error.includes('integer between 1 and 5'), 'Review rejects rating > 5');

  // Test 24: Review with invalid rating (< 1)
  const badReviewLow = await req('/api/reviews', {
    method: 'POST',
    body: JSON.stringify({
      product_id: product.id,
      customer_name: 'Tester',
      rating: 0,
      comment: 'Bad'
    })
  });
  assert(badReviewLow.status === 400 && badReviewLow.data.error.includes('integer between 1 and 5'), 'Review rejects rating < 1');

  // Test 25: Review for non-existent product
  const badReviewProd = await req('/api/reviews', {
    method: 'POST',
    body: JSON.stringify({
      product_id: 'non_existent_product_9999',
      customer_name: 'Tester',
      rating: 5,
      comment: 'Fake product review'
    })
  });
  assert(badReviewProd.status === 404, 'Review rejects non-existent product ID with 404');

  // Test 26: Valid review succeeds
  const goodReview = await req('/api/reviews', {
    method: 'POST',
    body: JSON.stringify({
      product_id: product.id,
      customer_name: 'Verified Buyer',
      rating: 5,
      comment: 'Excellent account and instant delivery!'
    })
  });
  assert(goodReview.status === 201 && goodReview.data.success, 'Valid review posted successfully');

  // Test 27: Support ticket with invalid email format
  const badTicketEmail = await req('/api/tickets', {
    method: 'POST',
    body: JSON.stringify({
      customer_name: 'Alice',
      customer_email: 'notanemail',
      issue_type: 'Order',
      subject: 'Help',
      message: 'My issue'
    })
  });
  assert(badTicketEmail.status === 400 && badTicketEmail.data.error.includes('valid email'), 'Support ticket rejects invalid email format');

  // Test 28: Support ticket with whitespace only
  const badTicketWhitespace = await req('/api/tickets', {
    method: 'POST',
    body: JSON.stringify({
      customer_name: '   ',
      customer_email: 'alice@example.com',
      issue_type: 'Order',
      subject: '   ',
      message: '   '
    })
  });
  assert(badTicketWhitespace.status === 400, 'Support ticket rejects whitespace-only inputs');

  // Test 29: Valid support ticket succeeds
  const goodTicket = await req('/api/tickets', {
    method: 'POST',
    body: JSON.stringify({
      customer_name: 'Alice Test',
      customer_email: aliceEmail,
      issue_type: 'Order Issue',
      subject: 'Need help with email verification OTP',
      message: 'Can you please check the recovery email?'
    })
  });
  assert(goodTicket.status === 201 && goodTicket.data.ticketNumber, 'Valid support ticket created with tracking number');

  console.log('\n--- 5. SECURITY HEADERS & FILE UPLOAD AUDIT ---');

  // Test 30: Security headers present on responses
  const headersRes = await req('/api/settings');
  const nosniff = headersRes.headers.get('x-content-type-options');
  const frameOptions = headersRes.headers.get('x-frame-options');
  assert(nosniff === 'nosniff' && frameOptions === 'SAMEORIGIN', 'Security headers (X-Content-Type-Options & X-Frame-Options) properly set');

  // Test 31: Malicious file upload rejected (.exe file)
  const form = new FormData();
  form.append('screenshot', new Blob(['evil payload'], { type: 'application/x-msdownload' }), 'malware.exe');
  form.append('utr', 'UTR123456');
  const uploadRes = await fetch(`${BASE_URL}/api/orders/${aliceOrderId}/payment`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${aliceToken}` },
    body: form
  });
  const uploadData = await uploadRes.json();
  assert(uploadRes.status === 400 && uploadData.error.includes('Only PNG, JPG, WEBP, and GIF images'), 'File upload strictly rejects non-image files (.exe) with 400');

  // Test 32: Customer self-service profile update
  const profileRes = await req('/api/auth/profile', {
    method: 'PUT',
    headers: { Authorization: `Bearer ${aliceToken}` },
    body: JSON.stringify({ name: 'Alice Hardened', phone: '+91 9999988888' })
  });
  assert(profileRes.status === 200 && profileRes.data.user?.name === 'Alice Hardened', 'Customer self-service profile update succeeds for owner');

  console.log('\n=============================================');
  console.log(`TOTAL SECURITY AUDIT TESTS: ${passed + failed}`);
  console.log(`PASSED: ${passed}`);
  console.log(`FAILED: ${failed}`);
  console.log('=============================================\n');

  if (failed > 0) {
    process.exit(1);
  }
}

runSecurityTests().catch(err => {
  console.error('Test suite failed with unexpected error:', err);
  process.exit(1);
});
